package runtimecontrol

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestRuntimeLaunchReceiptIsBoundToApprovedAssignment(t *testing.T) {
	now := time.UnixMilli(1_800_000_000_000).UTC()
	ownerKey := domain.OwnerKey("owner-a")
	spec := domain.RuntimeSpec{
		TenantID: "tenant-a", RuntimeID: "runtime-a", OwnerKey: ownerKey, Driver: domain.DriverRemoteDocker, NodeID: "node-a",
		Image: domain.Image{Reference: "registry.example/runtime", Digest: "sha256:" + strings.Repeat("a", 64)},
		Resources: domain.ResourceProfile{
			CPUCount: 2, MemoryBytes: 4 << 30, VolumeBytes: 20 << 30, PIDLimit: 256, IdleTimeout: time.Hour, ReadOnlyRootFS: true,
		},
		SecurityProfileRevision: "runtime-security-v1", NetworkPolicyRevision: "runtime-network-v1", FencingRevision: 7,
	}
	observation := domain.NodeRuntimeObservation{
		RuntimeID: "runtime-a", OwnerKey: "owner-a", NodeID: "node-a", CreatedAt: now.Add(-time.Minute),
	}
	valid := domain.NodeRuntimeLaunchReceipt{
		RuntimeID: "runtime-a", NodeID: "node-a", Driver: "docker", ImageDigest: spec.Image.Digest,
		SecurityProfileRevision: spec.SecurityProfileRevision, NetworkPolicyRevision: spec.NetworkPolicyRevision, FencingRevision: 7,
		WorkloadID: strings.Repeat("b", 64), VolumeID: fmt.Sprintf("praxis-owner-%x-data", sha256.Sum256([]byte(ownerKey))),
		NetworkID: strings.Repeat("c", 64), LaunchedAt: now.Add(-time.Second),
	}
	receipt, err := validateRuntimeLaunchReceipt(valid, observation, spec, now)
	if err != nil {
		t.Fatal(err)
	}
	if receipt.TenantID != spec.TenantID || receipt.OwnerKey != spec.OwnerKey {
		t.Fatal("receipt ownership was not derived from the approved assignment")
	}
	body, err := json.Marshal(valid)
	if err != nil {
		t.Fatal(err)
	}
	for _, forbidden := range []string{"tenant", "user", "token", "endpoint", "prompt", "source"} {
		if strings.Contains(strings.ToLower(string(body)), forbidden) {
			t.Fatalf("Launch Receipt exposes forbidden field %q: %s", forbidden, body)
		}
	}

	mutations := []func(*domain.NodeRuntimeLaunchReceipt){
		func(value *domain.NodeRuntimeLaunchReceipt) { value.RuntimeID = "runtime-other" },
		func(value *domain.NodeRuntimeLaunchReceipt) { value.NodeID = "node-other" },
		func(value *domain.NodeRuntimeLaunchReceipt) { value.ImageDigest = "sha256:" + strings.Repeat("d", 64) },
		func(value *domain.NodeRuntimeLaunchReceipt) { value.SecurityProfileRevision = "runtime-security-other" },
		func(value *domain.NodeRuntimeLaunchReceipt) { value.NetworkPolicyRevision = "runtime-network-other" },
		func(value *domain.NodeRuntimeLaunchReceipt) { value.FencingRevision++ },
		func(value *domain.NodeRuntimeLaunchReceipt) { value.VolumeID = "praxis-owner-other-data" },
		func(value *domain.NodeRuntimeLaunchReceipt) { value.WorkloadID = "not-a-docker-id" },
		func(value *domain.NodeRuntimeLaunchReceipt) { value.NetworkID = "not-a-docker-id" },
		func(value *domain.NodeRuntimeLaunchReceipt) {
			value.LaunchedAt = now.Add(time.Second)
		},
	}
	for _, mutate := range mutations {
		changed := valid
		mutate(&changed)
		if _, err := validateRuntimeLaunchReceipt(changed, observation, spec, now); err == nil {
			t.Fatal("drifted Launch Receipt was accepted")
		}
	}
}
