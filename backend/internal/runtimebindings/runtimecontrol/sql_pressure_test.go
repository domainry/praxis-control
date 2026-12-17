package runtimecontrol

import (
	"crypto/sha256"
	"errors"
	"fmt"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestVolumeLockIsMemberScopedAcrossNodesAndWorkspaces(t *testing.T) {
	ctx := t.Context()
	r := newSQLiteRepository(t)
	const id = "pool-0123456789abcdef0123456789abcdef"
	const tenant = "tenant-a"
	now := time.Now().UTC()
	insertMonitoringNode(t, r, id, "online", now)
	if _, err := r.database.ExecContext(ctx, "INSERT INTO praxis_pool_bindings(node_id,tenant_id,registered_at_ms) VALUES(?,?,?)", id, tenant, now.UnixMilli()); err != nil {
		t.Fatal(err)
	}
	spec := reserveReadyRemoteRuntime(t, r, tenant, "alice", "runtime-a", "owner-a", id)
	for _, name := range []domain.WorkspaceID{"alpha", "beta"} {
		w, err := newTestWorkspace(tenant, name, spec.OwnerKey, now)
		if err != nil {
			t.Fatal(err)
		}
		if err = r.CreateWorkspace(ctx, w); err != nil {
			t.Fatal(err)
		}
	}
	report := domain.VolumePressureReport{NodeID: id, Issued: now.UnixMilli(), Signature: strings.Repeat("a", 86), Event: domain.VolumePressureEvent{Sequence: 1, EventID: "vpe_" + strings.Repeat("b", 32), RuntimeID: spec.RuntimeID, Owner: spec.OwnerKey, Fence: int64(spec.FencingRevision), Volume: fmt.Sprintf("praxis-owner-%x-data", sha256.Sum256([]byte(spec.OwnerKey))), Level: 100, Created: now.Unix(), InodesFree: 500}}
	if err := r.CommitVolumePressure(ctx, report, "other-key", now); !errors.Is(err, domain.ErrObservationDrift) {
		t.Fatalf("wrong key %v", err)
	}
	if err := r.CommitVolumePressure(ctx, report, "public-key", now); err != nil {
		t.Fatal(err)
	}
	owner := domain.Owner{TenantID: tenant, UserID: "alice", ExecutionProfile: "standard"}
	other := spec
	other.NodeID = "node-other"
	if _, err := r.Reserve(ctx, owner, other); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("replacement allowed %v", err)
	}
	if err := requestRuntimeStart(ctx, r.database, r.renderer, spec, domain.StateFailed, now); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("start allowed %v", err)
	}
	// Missing observation normally causes re-issuance of a lease on a rejoining node.
	missing, err := r.CommitNodeHeartbeat(ctx, domain.NodeHeartbeatCommit{NodeID: id, Sequence: 2, ExpectedSequence: 1, Status: "online", ObservedAt: now, CapabilitiesJSON: []byte("{}")})
	if err != nil || len(missing) > 0 {
		t.Fatalf("unexpected recovery %+v %v", missing, err)
	}
	reserveReadyRemoteRuntime(t, r, tenant, "bob", "runtime-b", "owner-b", id)
	reserveReadyRemoteRuntime(t, r, "tenant-b", "alice", "runtime-c", "owner-c", "node-other")
	report.Event.Sequence++
	report.Event.EventID = "vpe_" + strings.Repeat("c", 32)
	report.Event.Previous = 100
	report.Event.Level = 0
	report.Event.BytesFree = spec.Resources.VolumeBytes
	report.Event.InodesFree = spec.Resources.VolumeBytes / 4096
	if err := r.CommitVolumePressure(ctx, report, "public-key", now); err != nil {
		t.Fatal(err)
	}
	if err := requestRuntimeStart(ctx, r.database, r.renderer, spec, domain.StateFailed, now); err != nil {
		t.Fatalf("start after recovery %v", err)
	}
}
