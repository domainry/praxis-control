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
