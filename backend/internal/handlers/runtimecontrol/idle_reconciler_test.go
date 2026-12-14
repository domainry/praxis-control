package runtimecontrol

import (
	"context"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type idleRepositoryStub struct {
	items        []RuntimeReconciliation
	remoteStops  int
	observations []domain.Observation
}

func (stub *idleRepositoryStub) ListIdleRuntimeCandidates(_ context.Context, _ domain.DriverKind, limit uint16) ([]RuntimeReconciliation, error) {
	if limit != idleRuntimeBatchSize {
		return nil, domain.ErrInvalid
	}
	return stub.items, nil
}

func (stub *idleRepositoryStub) RequestRemoteRuntimeIdleStop(context.Context, domain.RuntimeSpec, time.Time) error {
	stub.remoteStops++
	return nil
}

func (stub *idleRepositoryStub) RecordObservation(_ context.Context, observation domain.Observation) error {
	stub.observations = append(stub.observations, observation)
	return nil
}

type idleActivityStub struct {
	activity      domain.RuntimeActivity
	quiesced      domain.RuntimeActivity
	activityCalls int
	quiesceCalls  int
	resumeCalls   int
}

func (stub *idleActivityStub) RuntimeActivity(context.Context, time.Time, string, string) (domain.RuntimeActivity, error) {
	stub.activityCalls++
	return stub.activity, nil
}

func (stub *idleActivityStub) QuiesceRuntime(context.Context, time.Time, string, string) (domain.RuntimeActivity, error) {
	stub.quiesceCalls++
	return stub.quiesced, nil
}

func (stub *idleActivityStub) ResumeRuntime(context.Context, time.Time, string, string) (domain.RuntimeActivity, error) {
	stub.resumeCalls++
	return stub.quiesced, nil
}

type idleDriverStub struct {
	observation domain.Observation
	stopCalls   int
}

func (stub *idleDriverStub) Provision(context.Context, ProvisionRequest) (domain.Observation, error) {
	return domain.Observation{}, domain.ErrInvalid
}

func (stub *idleDriverStub) Stop(context.Context, domain.Identity) (domain.Observation, error) {
	stub.stopCalls++
	return stub.observation, nil
}

func (stub *idleDriverStub) Remove(context.Context, domain.Identity) error { return domain.ErrInvalid }

func (stub *idleDriverStub) Inspect(context.Context, domain.RuntimeSpec) (domain.Observation, error) {
	return domain.Observation{}, domain.ErrInvalid
}

func TestIdleReconcilerQuiescesBeforeStoppingDirectRuntime(t *testing.T) {
	now := time.Date(2026, 12, 10, 12, 0, 0, 0, time.UTC)
	spec := handlerSpec()
	stopped := handlerObservation(spec)
	stopped.State, stopped.Endpoint, stopped.ObservedAt = domain.StateStopped, "", now
	stopped.KubernetesLaunchReceipt = nil
	repository := &idleRepositoryStub{items: []RuntimeReconciliation{{
		Owner: domain.Owner{TenantID: spec.TenantID, UserID: "user-a", ExecutionProfile: "standard"}, Spec: spec, State: domain.StateReady,
	}}}
	checkpoint := &domain.SafeCheckpoint{CheckpointID: "checkpoint-a", CreatedAt: now.Add(-time.Minute)}
	activity := domain.RuntimeActivity{ActiveRuns: 0, LastActivityAt: now.Add(-2 * time.Hour)}
	runtimes := &idleActivityStub{activity: activity, quiesced: domain.RuntimeActivity{
		ActiveRuns: 0, LastActivityAt: activity.LastActivityAt, SafeCheckpoint: checkpoint,
	}}
	driver := &idleDriverStub{observation: stopped}
	if err := ReconcileIdleRuntimes(t.Context(), repository, runtimes, driver, domain.DriverKubernetes, now); err != nil {
		t.Fatal(err)
	}
	if runtimes.quiesceCalls != 1 || runtimes.resumeCalls != 0 || driver.stopCalls != 1 || len(repository.observations) != 1 {
		t.Fatalf("quiesce=%d resume=%d stop=%d observations=%d", runtimes.quiesceCalls, runtimes.resumeCalls, driver.stopCalls, len(repository.observations))
	}
}

func TestIdleReconcilerResumesWhenActivityChangesDuringQuiesce(t *testing.T) {
	now := time.Date(2026, 12, 10, 12, 0, 0, 0, time.UTC)
	spec := handlerSpec()
	repository := &idleRepositoryStub{items: []RuntimeReconciliation{{
		Owner: domain.Owner{TenantID: spec.TenantID, UserID: "user-a", ExecutionProfile: "standard"}, Spec: spec, State: domain.StateReady,
	}}}
	runtimes := &idleActivityStub{
		activity: domain.RuntimeActivity{LastActivityAt: now.Add(-2 * time.Hour)},
		quiesced: domain.RuntimeActivity{LastActivityAt: now},
	}
	driver := &idleDriverStub{}
	if err := ReconcileIdleRuntimes(t.Context(), repository, runtimes, driver, domain.DriverKubernetes, now); err != nil {
		t.Fatal(err)
	}
	if runtimes.resumeCalls != 1 || driver.stopCalls != 0 || len(repository.observations) != 0 {
		t.Fatalf("resume=%d stop=%d observations=%d", runtimes.resumeCalls, driver.stopCalls, len(repository.observations))
	}
}
