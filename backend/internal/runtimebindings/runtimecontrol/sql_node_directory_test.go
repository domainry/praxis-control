package runtimecontrol

import (
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestSelectRuntimeNodeRequiresHardQuotaWithoutExposingStorageLabel(t *testing.T) {
	now := time.Now().UTC()
	resources := domain.RuntimeResourceRequest{CPUMillis: 1000, MemoryBytes: 1 << 30, VolumeBytes: 1 << 30, PIDsLimit: 256}
	withoutQuota := protocol.NodeSummary{
		NodeID: "fast-without-quota", Status: protocol.NodeOnline, LastSeenAt: protocol.UnixMillis(now.UnixMilli()),
		Capabilities: protocol.NodeCapabilities{
			SupportsEncryptedRelay: true, SupportsPersistentVolumes: true,
			RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker},
			Resources:      protocol.NodeResources{CPUAvailableMillis: 4000, MemoryAvailableBytes: 4 << 30, DiskAvailableBytes: 4 << 30},
			Labels:         map[string]string{domain.RuntimeMessageAdmissionLabel: domain.SignedArtifactAdmissionV1},
		},
	}
	withQuota := withoutQuota
	withQuota.NodeID = "node-with-quota"
	withQuota.Capabilities.Resources.CPUAvailableMillis = 2000
	withQuota.Capabilities.Labels = map[string]string{
		domain.RuntimeMessageAdmissionLabel: domain.SignedArtifactAdmissionV1,
		domain.RuntimeVolumeHardQuotaLabel:  "true",
	}
	if _, err := selectRuntimeNode([]protocol.NodeSummary{withoutQuota}, resources, now); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("expected no eligible Runtime node, got %v", err)
	}
	selected, err := selectRuntimeNode([]protocol.NodeSummary{withoutQuota, withQuota}, resources, now)
	if err != nil || string(selected) != string(withQuota.NodeID) {
		t.Fatalf("selected node %q, error %v", selected, err)
	}
	public := publicNodeLabels(withQuota.Capabilities.Labels)
	if len(public) != 1 || public[domain.RuntimeMessageAdmissionLabel] != domain.SignedArtifactAdmissionV1 {
		t.Fatalf("unexpected public Node labels: %v", public)
	}
}

func TestProjectHostPlacement(t *testing.T) {
	now := time.Now()
	resources := domain.RuntimeResourceRequest{CPUMillis: 1000, MemoryBytes: 1 << 30, VolumeBytes: 1 << 30, PIDsLimit: 256}
	host := protocol.NodeSummary{NodeID: "a", Status: protocol.NodeOnline, LastSeenAt: protocol.UnixMillis(now.UnixMilli()), Capabilities: protocol.NodeCapabilities{SupportsEncryptedRelay: true, SupportsPersistentVolumes: true, RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker}, Resources: protocol.NodeResources{CPUAvailableMillis: 2000, MemoryAvailableBytes: 2 << 30, DiskAvailableBytes: 4 << 30}, Labels: map[string]string{domain.RuntimeVolumeHardQuotaLabel: "true", domain.RuntimeMessageAdmissionLabel: domain.SignedArtifactAdmissionV1}}}
	second := host
	second.NodeID = "b"
	second.Capabilities.Resources.CPUAvailableMillis = 4000
	r := SQLRepository{ProjectNodes: map[string]map[string]string{"tenant": {"a": "A", "b": "B"}}}
	plan := domain.ProjectPlan{Placements: map[string][]domain.ProjectNodeRef{"dev": {{ID: "a"}}}}
	check := func(want string) {
		t.Helper()
		got, err := r.selectProjectNode([]protocol.NodeSummary{host, second}, plan, domain.Owner{TenantID: "tenant", UserID: "dev"}, resources, now)
		if string(got) != want || (want == "") != errors.Is(err, domain.ErrNotFound) {
			t.Fatalf("want %s got %s %v", want, got, err)
		}
	}
	check("a")
	host.Capabilities.Resources.DiskAvailableBytes = 0
	check("")
	plan.Placements["dev"] = append(plan.Placements["dev"], domain.ProjectNodeRef{ID: "b"})
	check("b")
	delete(r.ProjectNodes["tenant"], "b")
	check("")
}

func TestProjectHostReadinessAndPlacement(t *testing.T) {
	now := time.Now()
	profile := domain.RuntimeResourceRequest{CPUMillis: 2000, MemoryBytes: 2 << 30, VolumeBytes: 20 << 30}
	n := protocol.NodeSummary{NodeID: "local", Status: protocol.NodeOnline, LastSeenAt: protocol.UnixMillis(now.UnixMilli()), Capabilities: protocol.NodeCapabilities{SupportsPersistentVolumes: true, SupportsEncryptedRelay: true, RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker}, Resources: protocol.NodeResources{CPUAvailableMillis: 2000, MemoryAvailableBytes: 2 << 30, DiskAvailableBytes: 20 << 30}, Labels: map[string]string{domain.RuntimeVolumeHardQuotaLabel: "true"}}}
	check := func(want string) {
		t.Helper()
		if got := projectHostBlocker(n, profile, now); got != want {
			t.Fatalf("blocker=%s want=%s", got, want)
		}
	}
	check("")
	n.Capabilities.SupportsEncryptedRelay = false
	check("isolation")
	n.Capabilities.Resources.DiskAvailableBytes--
	check("capacity")
	now = now.Add(domain.NodeHeartbeatFreshness + time.Second)
	check("offline")
	p := domain.ProjectPlan{Packages: []domain.JobPackage{{Name: "开发"}}, Seats: []domain.ProjectSeat{{Package: "开发", User: "dev"}}}
	c := domain.ProjectChange{Action: "placement", User: "dev", Nodes: []domain.ProjectNodeRef{{ID: "local"}}, Reason: "本地验证"}
	if p.Apply("dev", "k", false, c, nil, now) == nil {
		t.Fatal("employee changed placement")
	}
	if p.Apply("admin", "k", true, c, nil, now) != nil || !p.PermitsNode("dev", "local") || p.PermitsNode("dev", "other") {
		t.Fatal("placement not enforced")
	}
	p.Seats = nil
	if p.PermitsNode("dev", "other") || !p.PermitsNode("peer", "other") {
		t.Fatal("placement must follow the member only")
	}
	c.Nodes = nil
	if p.Apply("admin", "k", true, c, nil, now) == nil {
		t.Fatal("silently widened placement")
	}
}

func TestSelectRuntimeNodeBlocksSchedulingPausedAndEmptyTenantDirectory(t *testing.T) {
	now := time.Now().UTC()
	resources := domain.RuntimeResourceRequest{CPUMillis: 1000, MemoryBytes: 1 << 30, VolumeBytes: 1 << 30, PIDsLimit: 256}
	paused := protocol.NodeSummary{
		NodeID: "node-disk-90", Status: protocol.NodeOnline, LastSeenAt: protocol.UnixMillis(now.UnixMilli()),
		Capabilities: protocol.NodeCapabilities{
			SupportsEncryptedRelay: true, SupportsPersistentVolumes: true,
			RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker},
			Resources:      protocol.NodeResources{CPUAvailableMillis: 4000, MemoryAvailableBytes: 4 << 30, DiskAvailableBytes: 40 << 30},
			Labels: map[string]string{
				domain.RuntimeVolumeHardQuotaLabel:  "true",
				domain.RuntimeSchedulingPausedLabel: "true",
			},
		},
	}
	if _, err := selectRuntimeNode([]protocol.NodeSummary{paused}, resources, now); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("expected scheduling-paused node to be excluded, got %v", err)
	}
	if got := projectHostBlocker(paused, domain.RuntimeResourceRequest{CPUMillis: 1000, MemoryBytes: 1 << 30, VolumeBytes: 20 << 30}, now); got != "capacity" {
		t.Fatalf("expected capacity blocker for scheduling-paused node, got %q", got)
	}
	// Empty ProjectNodes directory must never allow any tenant placement (S01).
	emptyRepo := SQLRepository{}
	if emptyRepo.nodeInTenant("tenant-a", "node-disk-90") {
		t.Fatal("empty ProjectNodes directory must reject tenant node membership")
	}

	// S01/T22: Tenants requiring an isolated kernel must never downgrade to shared-kernel containers.
	sharedKernel := protocol.NodeSummary{
		NodeID: "node-shared", Status: protocol.NodeOnline, LastSeenAt: protocol.UnixMillis(now.UnixMilli()),
		Capabilities: protocol.NodeCapabilities{
			SupportsEncryptedRelay: true, SupportsPersistentVolumes: true,
			RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker},
			Resources:      protocol.NodeResources{CPUAvailableMillis: 8000, MemoryAvailableBytes: 16 << 30, DiskAvailableBytes: 100 << 30},
			Labels: map[string]string{
				domain.RuntimeVolumeHardQuotaLabel: "true",
				domain.RuntimeIsolationTierLabel:   domain.IsolationTierSharedKernel,
			},
		},
	}
	isolatedKernel := sharedKernel
	isolatedKernel.NodeID = "node-microvm"
	isolatedKernel.Capabilities.Resources.CPUAvailableMillis = 2000
	isolatedKernel.Capabilities.Labels = map[string]string{
		domain.RuntimeVolumeHardQuotaLabel: "true",
		domain.RuntimeIsolationTierLabel:   domain.IsolationTierIsolatedKernel,
	}
	isoReq := resources
	isoReq.RequireIsolatedKernel = true
	if _, err := selectRuntimeNode([]protocol.NodeSummary{sharedKernel}, isoReq, now); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("expected isolated-kernel request to refuse shared-kernel node, got %v", err)
	}
	chosen, err := selectRuntimeNode([]protocol.NodeSummary{sharedKernel, isolatedKernel}, isoReq, now)
	if err != nil || string(chosen) != "node-microvm" {
		t.Fatalf("expected node-microvm for isolated-kernel request, got %q err=%v", chosen, err)
	}

	// L01: Explicitly recognize Podman + crun nodes and reject mismatched OCI runtime.
	podmanCrun := protocol.NodeSummary{
		NodeID: "node-podman-crun", Status: protocol.NodeOnline, LastSeenAt: protocol.UnixMillis(now.UnixMilli()),
		Capabilities: protocol.NodeCapabilities{
			SupportsEncryptedRelay: true, SupportsPersistentVolumes: true,
			RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverPodman},
			Resources:      protocol.NodeResources{CPUAvailableMillis: 4000, MemoryAvailableBytes: 8 << 30, DiskAvailableBytes: 80 << 30},
			Labels: map[string]string{
				domain.RuntimeVolumeHardQuotaLabel: "true",
				"io.praxis.runtime-engine":         "podman-crun",
				"io.praxis.runtime-oci-runtime":    "crun",
			},
		},
	}
	if chosen, err := selectRuntimeNode([]protocol.NodeSummary{podmanCrun}, resources, now); err != nil || string(chosen) != "node-podman-crun" {
		t.Fatalf("expected podman-crun node to be selected, got %q err=%v", chosen, err)
	}
	badOci := podmanCrun
	badOci.NodeID = "node-podman-runc"
	badOci.Capabilities.Labels = map[string]string{
		domain.RuntimeVolumeHardQuotaLabel: "true",
		"io.praxis.runtime-engine":         "podman-crun",
		"io.praxis.runtime-oci-runtime":    "runc",
	}
	if _, err := selectRuntimeNode([]protocol.NodeSummary{badOci}, resources, now); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("expected non-crun podman node to be rejected, got %v", err)
	}
}
