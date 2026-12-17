package runtimecontrol

import (
	"context"
	"errors"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	"testing"
	"time"
)

type lifecycleDriver struct {
	handlers.RuntimeDriverCapabilities
	spec    domain.RuntimeSpec
	removed bool
}

func (d *lifecycleDriver) Stop(context.Context, domain.Identity) (domain.Observation, error) {
	o := integrationObservation(d.spec)
	o.State = domain.StateStopped
	o.Endpoint = ""
	o.KubernetesLaunchReceipt = nil
	return o, nil
}
func (d *lifecycleDriver) Remove(context.Context, domain.Identity) error {
	d.removed = true
	return nil
}
func (d *lifecycleDriver) Inspect(context.Context, domain.RuntimeSpec) (domain.Observation, error) {
	if d.removed {
		return domain.Observation{}, handlers.ErrRuntimeNotFound
	}
	return integrationObservation(d.spec), nil
}

type lifecycleActivity struct {
	busy    bool
	resumed bool
}

func (a *lifecycleActivity) RuntimeActivity(_ context.Context, now time.Time, _, _ string) (domain.RuntimeActivity, error) {
	current := domain.RuntimeActivity{LastActivityAt: now}
	if a.busy {
		current.ActiveRuns = 1
	} else {
		current.SafeCheckpoint = &domain.SafeCheckpoint{CheckpointID: "safe", CreatedAt: now}
	}
	return current, nil
}
func (a *lifecycleActivity) QuiesceRuntime(_ context.Context, now time.Time, _, _ string) (domain.RuntimeActivity, error) {
	return domain.RuntimeActivity{LastActivityAt: now, SafeCheckpoint: &domain.SafeCheckpoint{CheckpointID: "safe", CreatedAt: now}}, nil
}
func (a *lifecycleActivity) ResumeRuntime(context.Context, time.Time, string, string) (domain.RuntimeActivity, error) {
	a.resumed = true
	return domain.RuntimeActivity{}, nil
}
func lifecycleRequest(action, id string) (domain.RuntimeAction, domain.RepositoryMutation) {
	a := domain.RuntimeAction{ID: "runtime-lifecycle", Profile: "standard", Action: action, Fence: 1}
	return a, domain.RepositoryMutation{TenantID: "tenant-lifecycle", UserID: "user-a", AuthorizationRevision: "auth", IdempotencyKey: id, RequestDigest: a.Digest(), ResourceRevision: a.Digest(), EventID: "event-lifecycle-" + id, Operation: "runtime." + action, ResourceID: string(a.ID), OccurredAt: time.Now().UTC()}
}
func exerciseRuntimeLifecycle(t *testing.T, r *SQLRepository) {
	ctx := t.Context()
	t.Helper()
	owner := domain.Owner{TenantID: "tenant-lifecycle", UserID: "user-a", ExecutionProfile: "standard"}
	s, err := r.Reserve(ctx, owner, integrationSpec("tenant-lifecycle", "runtime-lifecycle", "owner-lifecycle"))
	if err != nil {
		t.Fatal(err)
	}
	ready := func() {
		if err := r.RecordObservation(ctx, integrationObservation(s)); err != nil {
			t.Fatal(err)
		}
	}
	ready()
	activity := &lifecycleActivity{busy: true}
	driver := &lifecycleDriver{spec: s}
	run := func(a domain.RuntimeAction, m domain.RepositoryMutation) (bool, error) {
		return handlers.ApplyRuntimeAction(ctx, r, activity, s.Driver, a, m)
	}
	a, m := lifecycleRequest("stop", "one")
	if _, err = run(a, m); !errors.Is(err, domain.ErrConflict) {
		t.Fatal("busy stop", err)
	}
	activity.busy = false
	other := m
	other.UserID = "other"
	if _, err = run(a, other); !errors.Is(err, domain.ErrConflict) {
		t.Fatal("other owner", err)
	}
	stale := a
	stale.Fence++
	other = m
	other.RequestDigest = stale.Digest()
	if _, err = run(stale, other); !errors.Is(err, domain.ErrConflict) {
		t.Fatal("stale", err)
	}
	ws, _ := newTestWorkspace("tenant-lifecycle", "ws-a", s.OwnerKey, time.Now())
	if err = r.CreateWorkspace(ctx, ws); err != nil {
		t.Fatal(err)
	}
	if _, err = run(a, m); !errors.Is(err, domain.ErrConflict) || activity.resumed {
		t.Fatal("active workspace", err)
	}
	if err = r.RemoveWorkspace(ctx, s.TenantID, s.OwnerKey, ws.WorkspaceID); err != nil {
		t.Fatal(err)
	}
	apply := func(kind, id string) {
		a, m := lifecycleRequest(kind, id)
		if replay, err := run(a, m); err != nil || replay {
			t.Fatalf("%s: %v", kind, err)
		}
		if replay, err := run(a, m); err != nil || !replay {
			t.Fatal("replay", err)
		}
		if err := handlers.ReconcileRuntimeActions(ctx, r, driver, s.Driver, time.Now().UTC()); err != nil {
			t.Fatal(err)
		}
	}
	check := func(want domain.RuntimeState) {
		_, state, err := r.RuntimeForOwner(ctx, owner)
		if err != nil || state != want {
			t.Fatal(want, state, err)
		}
	}
	apply("stop", "one")
	check(domain.StateStopped)
	apply("start", "two")
	check(domain.StateProvisioning)
	ready()
	apply("stop", "three")
	check(domain.StateStopped)
	if err = r.CreateWorkspace(ctx, ws); err != nil {
		t.Fatal(err)
	}
	if _, err = run(lifecycleRequest("delete", "four")); !errors.Is(err, domain.ErrConflict) {
		t.Fatal("delete with workspace", err)
	}
	if err = r.RemoveWorkspace(ctx, s.TenantID, s.OwnerKey, ws.WorkspaceID); err != nil {
		t.Fatal(err)
	}
	apply("delete", "four")
	if _, _, err = r.RuntimeForOwner(ctx, owner); !errors.Is(err, domain.ErrNotFound) || !driver.removed {
		t.Fatal("delete", err)
	}
}
func exerciseRemoteDeletion(t *testing.T, r *SQLRepository) {
	t.Helper()
	ctx := t.Context()
	spec := reserveReadyRemoteRuntime(t, r, "tenant-lifecycle", "user-a", "runtime-lifecycle", "owner-lifecycle", "node-lifecycle")
	obs := integrationObservation(spec)
	obs.State = domain.StateStopped
	obs.Endpoint = ""
	obs.KubernetesLaunchReceipt = nil
	if err := r.RecordObservation(ctx, obs); err != nil {
		t.Fatal(err)
	}
	a, m := lifecycleRequest("delete", "remote")
	if _, err := r.QueueRuntimeAction(ctx, a, m); err != nil {
		t.Fatal(err)
	}
	check := func(node domain.NodeID, items []domain.Observation, removed bool) {
		tx, err := r.profile.BeginWrite(ctx, r.database)
		if err != nil {
			t.Fatal(err)
		}
		defer tx.Rollback(ctx)
		if err := r.confirmNodeRemovals(ctx, tx, domain.NodeHeartbeatCommit{NodeID: node, RuntimeObservations: items, ObservedAt: time.Now().UTC()}); err != nil {
			t.Fatal(err)
		}
		if err = tx.Commit(ctx); err != nil {
			t.Fatal(err)
		}
		_, state, err := r.RuntimeForOwner(ctx, domain.Owner{TenantID: "tenant-lifecycle", UserID: "user-a", ExecutionProfile: "standard"})
		if removed && !errors.Is(err, domain.ErrNotFound) || !removed && (err != nil || state != domain.StateStopping) {
			t.Fatal(removed, state, err)
		}
	}
	check("node-lifecycle", nil, false)
	commands, err := r.ListNodeCommands(ctx, spec.NodeID, 32)
	if err != nil {
		t.Fatal(err)
	}
	for _, c := range commands {
		if c.Kind == domain.CommandDelete {
			if err = r.MarkNodeCommandsDelivered(ctx, spec.NodeID, []string{c.CommandID}, time.Now()); err != nil {
				t.Fatal(err)
			}
		}
	}
	check("node-b", nil, false)
	check("node-lifecycle", []domain.Observation{obs}, false)
	check("node-lifecycle", nil, true)
}
