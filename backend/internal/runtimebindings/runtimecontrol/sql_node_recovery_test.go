package runtimecontrol

import (
	"crypto/ed25519"
	"encoding/base64"
	"encoding/json"
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestRejoiningNodeRecoversOnlyCurrentSharedRuntime(t *testing.T) {
	repository := newSQLiteRepository(t)
	heartbeatReq := registerRecoveryNode(t, repository)
	nodeID, now := heartbeatReq.NodeID, heartbeatReq.SentAt
	repository.ProjectNodes = map[string]map[string]string{
		"tenant-a": {string(nodeID): "Rejoin Host"},
	}
	authority := &traceCapturingAuthority{}
	spec := reserveReadyRemoteRuntime(t, repository, "tenant-a", "user-a", "runtime-a", "owner-a", string(nodeID))
	for _, id := range []domain.WorkspaceID{"ws-alpha", "ws-beta"} {
		ws, err := newTestWorkspace(spec.TenantID, id, spec.OwnerKey, now)
		if err != nil {
			t.Fatal(err)
		}
		if err = repository.CreateWorkspace(t.Context(), ws); err != nil {
			t.Fatal(err)
		}
	}
	// A reassigned runtime, a stopped workspace and an orphan must stay untouched.
	other := reserveReadyRemoteRuntime(t, repository, "tenant-b", "user-b", "runtime-b", "owner-b", "node-other")
	stopped := reserveReadyRemoteRuntime(t, repository, "tenant-c", "user-c", "runtime-c", "owner-c", string(nodeID))
	reserveReadyRemoteRuntime(t, repository, "tenant-d", "user-d", "runtime-d", "owner-d", string(nodeID))
	for _, inactive := range []domain.RuntimeSpec{other, stopped} {
		ws, err := newTestWorkspace(inactive.TenantID, domain.WorkspaceID("ws-"+string(inactive.RuntimeID)), inactive.OwnerKey, now)
		if err != nil {
			t.Fatal(err)
		}
		if inactive.RuntimeID == stopped.RuntimeID {
			ws.State, ws.DesiredState = domain.WorkspaceStopped, domain.WorkspaceDesiredStopped
		}
		if err := repository.CreateWorkspace(t.Context(), ws); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := repository.database.ExecContext(t.Context(), "UPDATE praxis_runtime_commands SET status = ?", string(domain.CommandCompleted)); err != nil {
		t.Fatal(err)
	}
	send := func() (domain.NodeHeartbeatResult, error) {
		return handlers.ProcessNodeHeartbeat(t.Context(), repository, authority, noopConnectionPublisher{}, noopRelayCommands{}, alwaysValidNodeProof{}, heartbeatReq, heartbeatReq.SentAt)
	}
	result, err := send()
	if err != nil || len(result.Commands) != 1 || result.Commands[0].Runtime.Action != domain.RuntimeNodeRenew {
		t.Fatalf("expected one renewal for two workspaces, commands=%d err=%v", len(result.Commands), err)
	}
	lease := result.Commands[0].Runtime.Lease
	if lease.RuntimeID != spec.RuntimeID || lease.NodeID != nodeID || lease.OwnerKey != spec.OwnerKey || lease.FencingRevision != spec.FencingRevision || !lease.IsValidForHeartbeat(nodeID, now) {
		t.Fatal("renewal changed assignment or was expired")
	}
	heartbeatReq.Sequence++
	heartbeatReq.ActiveLeases = []domain.RuntimeLease{lease}
	heartbeatReq.ObservedRuntimes = []domain.NodeRuntimeObservation{{
		RuntimeID: spec.RuntimeID, OwnerKey: spec.OwnerKey, NodeID: nodeID, ImageDigest: spec.Image.Digest, Status: domain.NodeRuntimeStopped, Lease: lease,
	}}
	heartbeatReq.SentAt = lease.ExpiresAt
	if _, err := send(); !errors.Is(err, domain.ErrObservationDrift) {
		t.Fatalf("expired lease accepted: %v", err)
	}
	heartbeatReq.SentAt = now.Add(time.Second)
	if _, err := send(); err != nil {
		t.Fatal(err)
	}
	heartbeatReq.Sequence++
	heartbeatReq.SentAt = now.Add(2 * time.Second)
	start, err := send()
	if err != nil || len(start.Commands) != 1 || start.Commands[0].Runtime.Action != domain.RuntimeNodeStart || start.Commands[0].Runtime.Lease.RuntimeID != spec.RuntimeID {
		t.Fatalf("expected one authenticated start, commands=%d err=%v", len(start.Commands), err)
	}
	heartbeatReq.Sequence++
	heartbeatReq.SentAt = now.Add(3 * time.Second)
	retry, err := send()
	if err != nil || len(retry.Commands) != 1 || retry.Commands[0].Runtime.CommandID != start.Commands[0].Runtime.CommandID {
		t.Fatalf("duplicate start queued: n=%d err=%v", len(retry.Commands), err)
	}
	// S01: Once the node is removed from the tenant directory, pending start/create commands must not be delivered.
	delete(repository.ProjectNodes["tenant-a"], string(nodeID))
	heartbeatReq.Sequence++
	heartbeatReq.SentAt = now.Add(4 * time.Second)
	revoked, err := send()
	if err != nil {
		t.Fatalf("revoked node heartbeat failed: %v", err)
	}
	for _, cmd := range revoked.Commands {
		if cmd.Runtime.Action == domain.RuntimeNodeCreate || cmd.Runtime.Action == domain.RuntimeNodeStart {
			t.Fatalf("revoked node received %s command", cmd.Runtime.Action)
		}
	}
}

func registerRecoveryNode(t *testing.T, repository *SQLRepository) domain.NodeHeartbeatRequest {
	t.Helper()
	nodeID := domain.NodeID("node-rejoin")
	pub, _, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Millisecond)
	capabilities := protocol.NodeCapabilities{Labels: map[string]string{
		domain.RuntimeMessageAdmissionLabel: domain.SignedArtifactAdmissionV1,
	}}
	descriptor, err := json.Marshal(protocol.RegisterNodeRequest{
		NodeID: protocol.NodeID(nodeID), DisplayName: string(nodeID), PublicKey: base64.RawURLEncoding.EncodeToString(pub),
		Capabilities: capabilities, ProtocolVersion: protocol.CurrentProtocolVersion(),
	})
	if err != nil {
		t.Fatal(err)
	}
	if err := repository.RegisterNode(t.Context(), domain.NodeRegistration{
		NodeID: nodeID, PublicKey: base64.RawURLEncoding.EncodeToString(pub), RegistrationIssuedAt: now,
	}, nil, descriptor); err != nil {
		t.Fatal(err)
	}

	capJSON, _ := json.Marshal(capabilities)

	return domain.NodeHeartbeatRequest{
		NodeID: nodeID, Sequence: 1, Status: domain.NodeOnline,
		Capabilities: domain.NodeCapabilities{
			OperatingSystem: "linux",
			Architecture:    "x86_64",
			RuntimeDrivers:  []string{"docker"},
			Resources: domain.NodeResources{
				CPUTotalMillis:       8000,
				CPUAvailableMillis:   4000,
				MemoryTotalBytes:     16 << 30,
				MemoryAvailableBytes: 8 << 30,
				DiskTotalBytes:       100 << 30,
				DiskAvailableBytes:   50 << 30,
			},
			MaxActiveRuntimes: 16,
			Labels:            capabilities.Labels,
		},
		CapabilitiesJSON: capJSON,
		SentAt:           now,
	}

}

func exerciseSupersededStop(t *testing.T, repository *SQLRepository) {
	req := registerRecoveryNode(t, repository)
	spec := integrationSpec("tenant-roll", "runtime-roll", "owner-roll")
	spec.Driver, spec.NodeID, spec.FencingRevision = domain.DriverRemoteDocker, req.NodeID, 2
	owner := domain.Owner{TenantID: spec.TenantID, UserID: "user-roll", ExecutionProfile: "standard"}
	if _, err := repository.Reserve(t.Context(), owner, spec); err != nil {
		t.Fatal(err)
	}
	send := func(revision uint64, status domain.NodeRuntimeStatus) (domain.NodeHeartbeatResult, error) {
		lease := domain.RuntimeLease{LeaseID: "lease_old", RuntimeID: spec.RuntimeID, OwnerKey: spec.OwnerKey, NodeID: req.NodeID, FencingRevision: revision, IssuedAt: req.SentAt.Add(-time.Minute), ExpiresAt: req.SentAt.Add(30 * time.Second)}
		req.ActiveLeases = []domain.RuntimeLease{lease}
		req.ObservedRuntimes = []domain.NodeRuntimeObservation{{RuntimeID: spec.RuntimeID, OwnerKey: spec.OwnerKey, NodeID: req.NodeID, Lease: lease, Status: status, ImageDigest: spec.Image.Digest}}
		return handlers.ProcessNodeHeartbeat(t.Context(), repository, &traceCapturingAuthority{}, noopConnectionPublisher{}, noopRelayCommands{}, alwaysValidNodeProof{}, req, req.SentAt)
	}
	if _, err := send(3, domain.NodeRuntimeStopped); !errors.Is(err, domain.ErrObservationDrift) {
		t.Fatalf("future revision: %v", err)
	}
	if _, err := send(1, domain.NodeRuntimeStarting); !errors.Is(err, domain.ErrObservationDrift) {
		t.Fatalf("stale start: %v", err)
	}
	result, err := send(1, domain.NodeRuntimeStopped)
	if err != nil || result.AcknowledgedSequence != req.Sequence {
		t.Fatalf("stale stop blocked heartbeat: %v", err)
	}
	if len(result.Commands) != 2 {
		t.Fatalf("expected create and start on first heartbeat, got %d", len(result.Commands))
	}
	for _, cmd := range result.Commands {
		if cmd.Kind == domain.NodeCommandRuntime && cmd.Runtime.Lease.FencingRevision != spec.FencingRevision {
			t.Fatal("superseded lease issued")
		}
	}
}
