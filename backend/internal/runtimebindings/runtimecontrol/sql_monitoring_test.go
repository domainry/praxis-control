package runtimecontrol

import (
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestControlMonitoringSnapshotIsTenantBound(t *testing.T) {
	repository := newSQLiteRepository(t)
	now := time.Now().UTC()
	insertMonitoringNode(t, repository, "node-a", "online", now)
	insertMonitoringNode(t, repository, "node-b", "offline", now.Add(-time.Minute))
	if _, err := repository.Reserve(
		t.Context(),
		domain.Owner{TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard"},
		monitoringRemoteSpec("tenant-a", "runtime-a", "owner-a", "node-a"),
	); err != nil {
		t.Fatal(err)
	}
	if _, err := repository.Reserve(
		t.Context(),
		domain.Owner{TenantID: "tenant-b", UserID: "user-b", ExecutionProfile: "standard"},
		monitoringRemoteSpec("tenant-b", "runtime-b", "owner-b", "node-b"),
	); err != nil {
		t.Fatal(err)
	}

	tenantA, err := repository.ReadControlMonitoring(t.Context(), "tenant-a", now.Add(time.Second))
	if err != nil {
		t.Fatal(err)
	}
	if tenantA.Runtimes.Active != 1 || tenantA.Runtimes.RemoteAssigned != 1 || tenantA.Runtimes.RemoteFresh != 1 ||
		tenantA.Runtimes.RemoteStale != 0 || tenantA.ProvisionQueue.Depth != 2 {
		t.Fatalf("unexpected tenant A snapshot: %+v", tenantA)
	}
	tenantB, err := repository.ReadControlMonitoring(t.Context(), "tenant-b", now.Add(time.Second))
	if err != nil {
		t.Fatal(err)
	}
	if tenantB.Runtimes.Active != 1 || tenantB.Runtimes.RemoteAssigned != 1 || tenantB.Runtimes.RemoteFresh != 0 ||
		tenantB.Runtimes.RemoteStale != 1 || tenantB.ProvisionQueue.Depth != 2 {
		t.Fatalf("unexpected tenant B snapshot: %+v", tenantB)
	}
	empty, err := repository.ReadControlMonitoring(t.Context(), "tenant-c", now.Add(time.Second))
	if err != nil {
		t.Fatal(err)
	}
	if empty.Runtimes.Active != 0 || empty.ProvisionQueue.Depth != 0 || empty.StopQueue.Depth != 0 || empty.RemoveQueue.Depth != 0 {
		t.Fatalf("empty tenant received another tenant's facts: %+v", empty)
	}
	installation, err := repository.ReadControlInstallationMonitoring(t.Context(), now.Add(time.Second))
	if err != nil {
		t.Fatal(err)
	}
	if installation.Runtimes.Active != 2 || installation.Runtimes.RemoteAssigned != 2 || installation.Runtimes.RemoteFresh != 1 ||
		installation.Runtimes.RemoteStale != 1 || installation.ProvisionQueue.Depth != 4 {
		t.Fatalf("unexpected installation snapshot: %+v", installation)
	}
}

func TestControlMonitoringExcludesFutureCommands(t *testing.T) {
	repository := newSQLiteRepository(t)
	observedAt := time.Now().UTC()
	insertMonitoringNode(t, repository, "node-a", "online", observedAt)
	if _, err := repository.Reserve(
		t.Context(),
		domain.Owner{TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard"},
		monitoringRemoteSpec("tenant-a", "runtime-a", "owner-a", "node-a"),
	); err != nil {
		t.Fatal(err)
	}
	if _, err := repository.database.ExecContext(
		t.Context(),
		"UPDATE praxis_runtime_commands SET created_at_ms = ? WHERE tenant_id = ?",
		observedAt.Add(time.Minute).UnixMilli(),
		"tenant-a",
	); err != nil {
		t.Fatal(err)
	}

	tenant, err := repository.ReadControlMonitoring(t.Context(), "tenant-a", observedAt)
	if err != nil {
		t.Fatal(err)
	}
	installation, err := repository.ReadControlInstallationMonitoring(t.Context(), observedAt)
	if err != nil {
		t.Fatal(err)
	}
	if tenant.ProvisionQueue.Depth != 0 || tenant.ProvisionQueue.Arrivals != 0 ||
		installation.ProvisionQueue.Depth != 0 || installation.ProvisionQueue.Arrivals != 0 {
		t.Fatalf("future commands entered current window: tenant=%+v installation=%+v", tenant.ProvisionQueue, installation.ProvisionQueue)
	}
}

func TestRuntimeCommandCompletionCannotCrossTenant(t *testing.T) {
	repository := newSQLiteRepository(t)
	now := time.Now().UTC()
	insertMonitoringNode(t, repository, "node-shared", "online", now)
	for _, tenantID := range []string{"tenant-a", "tenant-b"} {
		if _, err := repository.Reserve(
			t.Context(),
			domain.Owner{TenantID: tenantID, UserID: "same-user", ExecutionProfile: "standard"},
			monitoringRemoteSpec(tenantID, "same-runtime", "same-owner", "node-shared"),
		); err != nil {
			t.Fatal(err)
		}
	}
	observation := domain.RuntimeCommandObservation{
		TenantID: "tenant-a", RuntimeID: "same-runtime", OwnerKey: "same-owner", FencingRevision: 1, Status: "ready",
	}
	if err := repository.ReconcileNodeCommands(t.Context(), "node-shared", []domain.RuntimeCommandObservation{observation}, now.Add(time.Second)); err != nil {
		t.Fatal(err)
	}
	for tenantID, expectedPending := range map[string]int{"tenant-a": 0, "tenant-b": 2} {
		var pending int
		if err := repository.database.QueryRowContext(
			t.Context(),
			"SELECT COUNT(*) FROM praxis_runtime_commands WHERE tenant_id = ? AND status = ?",
			tenantID,
			string(domain.CommandPending),
		).Scan(&pending); err != nil {
			t.Fatal(err)
		}
		if pending != expectedPending {
			t.Fatalf("tenant %s pending commands=%d, want %d", tenantID, pending, expectedPending)
		}
	}
}

func monitoringRemoteSpec(tenantID, runtimeID, ownerKey, nodeID string) domain.RuntimeSpec {
	spec := integrationSpec(tenantID, runtimeID, ownerKey)
	spec.Driver = domain.DriverRemoteDocker
	spec.NodeID = domain.NodeID(nodeID)
	return spec
}

func insertMonitoringNode(t *testing.T, repository *SQLRepository, nodeID, status string, lastSeenAt time.Time) {
	t.Helper()
	_, err := repository.database.ExecContext(
		t.Context(),
		"INSERT INTO praxis_control_nodes (node_id, public_key, registration_issued_at_ms, heartbeat_sequence, status, descriptor_json, capabilities_json, last_seen_at_ms, created_at_ms, updated_at_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
		nodeID, "public-key", lastSeenAt.UnixMilli(), int64(1), status, "{}", "{}", lastSeenAt.UnixMilli(), lastSeenAt.UnixMilli(), lastSeenAt.UnixMilli(),
	)
	if err != nil {
		t.Fatal(err)
	}
}
