package runtimecontrol

import (
	"strings"
	"testing"
	"time"
)

func TestHeartbeatCommitRejectsDuplicateLaunchResources(t *testing.T) {
	now := time.UnixMilli(1_800_000_000_000).UTC()
	receipt := RuntimeLaunchReceipt{
		TenantID: "tenant-a", RuntimeID: "runtime-a", OwnerKey: "owner-a", NodeID: "node-a", Driver: DriverRemoteDocker,
		ImageDigest: "sha256:" + strings.Repeat("a", 64), SecurityProfileRevision: "runtime-security-v1",
		NetworkPolicyRevision: "runtime-network-v1", FencingRevision: 1, WorkloadID: strings.Repeat("b", 64),
		VolumeID: "praxis-owner-a-data", NetworkID: strings.Repeat("c", 64), LaunchedAt: now.Add(-time.Second), ObservedAt: now,
	}
	commit := NodeHeartbeatCommit{
		NodeID: "node-a", Sequence: 1, Status: "online", CapabilitiesJSON: []byte("{}"), LaunchReceipts: []RuntimeLaunchReceipt{receipt}, ObservedAt: now,
		RuntimeObservations: []Observation{{TenantID: receipt.TenantID, RuntimeID: receipt.RuntimeID, OwnerKey: receipt.OwnerKey,
			NodeID: receipt.NodeID, Driver: receipt.Driver, State: StateReady, Endpoint: "http://runtime-a:31890",
			ImageDigest: receipt.ImageDigest, SecurityProfileRevision: receipt.SecurityProfileRevision,
			NetworkPolicyRevision: receipt.NetworkPolicyRevision, FencingRevision: receipt.FencingRevision, ObservedAt: now}},
	}
	if commit.Validate() != nil {
		t.Fatal("valid Launch Receipt commit was rejected")
	}
	duplicate := receipt
	duplicate.RuntimeID = "runtime-b"
	duplicate.OwnerKey = "owner-b"
	commit.LaunchReceipts = append(commit.LaunchReceipts, duplicate)
	secondObservation := commit.RuntimeObservations[0]
	secondObservation.RuntimeID, secondObservation.OwnerKey = duplicate.RuntimeID, duplicate.OwnerKey
	commit.RuntimeObservations = append(commit.RuntimeObservations, secondObservation)
	if commit.Validate() == nil {
		t.Fatal("duplicate workload, volume, and network resources were accepted")
	}
}
