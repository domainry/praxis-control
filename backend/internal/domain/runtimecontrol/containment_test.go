package runtimecontrol

import (
	"errors"
	"testing"
	"time"
)

func TestContainmentFreezeRegistryAndIncidentRecovery(t *testing.T) {
	now := time.Now().UTC()
	reg := NewContainmentFreezeRegistry()

	if err := reg.CheckAuthorization("tenant-a", "node-1", "alice", "task-1"); err != nil {
		t.Fatalf("expected initial auth allowed, got %v", err)
	}

	// Freeze single task only affects that task.
	if err := reg.Freeze(FreezeScopeTask, "task-1", "suspicious egress", "secops", now); err != nil {
		t.Fatal(err)
	}
	if err := reg.CheckAuthorization("tenant-a", "node-1", "alice", "task-1"); !errors.Is(err, ErrFrozen) {
		t.Fatalf("expected frozen task, got %v", err)
	}
	if err := reg.CheckAuthorization("tenant-a", "node-1", "alice", "task-2"); err != nil {
		t.Fatalf("unrelated task should remain allowed, got %v", err)
	}

	// Freeze tenant blocks all users/nodes in that tenant but leaves other tenants intact.
	if err := reg.Freeze(FreezeScopeTenant, "tenant-a", "compromise containment", "secops", now); err != nil {
		t.Fatal(err)
	}
	if err := reg.CheckAuthorization("tenant-a", "node-1", "bob", "task-9"); !errors.Is(err, ErrFrozen) {
		t.Fatalf("expected frozen tenant, got %v", err)
	}
	if err := reg.CheckAuthorization("tenant-b", "node-2", "carol", "task-3"); err != nil {
		t.Fatalf("other tenant must not be affected, got %v", err)
	}

	// Control plane outage fails closed for all new authorizations.
	reg.SetControlPlaneHealthy(false)
	if err := reg.CheckAuthorization("tenant-b", "node-2", "carol", "task-3"); !errors.Is(err, ErrControlPlaneOffline) {
		t.Fatalf("expected fail-closed offline error, got %v", err)
	}

	// Incident cannot mark recovered before verifying old identity is dead.
	inc := ContainmentIncident{
		IncidentID: "inc-01",
		DetectedAt: now,
		IsolatedAt: now.Add(5 * time.Second),
		RevokedAt:  now.Add(10 * time.Second),
	}
	if err := inc.MarkRecovered(now.Add(20 * time.Second)); !errors.Is(err, ErrOldIdentityActive) {
		t.Fatalf("expected ErrOldIdentityActive, got %v", err)
	}
	inc.OldIdentityVerified = true
	if err := inc.MarkRecovered(now.Add(20 * time.Second)); err != nil {
		t.Fatalf("expected recovery after old identity verified dead, got %v", err)
	}
}
