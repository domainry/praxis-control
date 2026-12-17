package runtimecontrol

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

const idleRuntimeBatchSize = 256

type IdleRuntimeCapabilities interface {
	ListIdleRuntimeCandidates(context.Context, domain.DriverKind, uint16) ([]RuntimeReconciliation, error)
	RequestRemoteRuntimeIdleStop(context.Context, RuntimeReconciliation, time.Time) error
	RecordObservation(context.Context, domain.Observation) error
}

type RuntimeActivityCapabilities interface {
	RuntimeActivity(context.Context, time.Time, string, string) (domain.RuntimeActivity, error)
	QuiesceRuntime(context.Context, time.Time, string, string) (domain.RuntimeActivity, error)
	ResumeRuntime(context.Context, time.Time, string, string) (domain.RuntimeActivity, error)
}

func ReconcileIdleRuntimes(
	ctx context.Context,
	capabilities IdleRuntimeCapabilities,
	runtimes RuntimeActivityCapabilities,
	driver RuntimeDriverCapabilities,
	driverKind domain.DriverKind,
	now time.Time,
) error {
	if ctx == nil || capabilities == nil || runtimes == nil {
		return domain.ErrInvalid
	}
	if now.IsZero() || driverKind.Validate() != nil {
		return domain.ErrInvalid
	}
	if (driverKind == domain.DriverRemoteDocker) != (driver == nil) {
		return domain.ErrInvalid
	}
	items, err := capabilities.ListIdleRuntimeCandidates(ctx, driverKind, idleRuntimeBatchSize)
	if err != nil {
		return err
	}
	var first error
	for _, item := range items {
		itemContext, cancel := context.WithTimeout(ctx, 90*time.Second)
		err := reconcileIdleRuntime(itemContext, capabilities, runtimes, driver, driverKind, item, now.UTC())
		cancel()
		if err != nil && first == nil {
			first = err
		}
	}
	return first
}

func reconcileIdleRuntime(
	ctx context.Context,
	capabilities IdleRuntimeCapabilities,
	runtimes RuntimeActivityCapabilities,
	driver RuntimeDriverCapabilities,
	driverKind domain.DriverKind,
	item RuntimeReconciliation,
	now time.Time,
) error {
	if item.Validate() != nil || item.Spec.Driver != driverKind {
		return domain.ErrObservationDrift
	}
	// A disabled user cannot obtain bootstrap credentials. Node verifies zero
	// active runs and a safe checkpoint for every sleep command.
	if item.Retiring && driverKind == domain.DriverRemoteDocker {
		return capabilities.RequestRemoteRuntimeIdleStop(ctx, item, now)
	}
	if item.State != domain.StateReady {
		return domain.ErrObservationDrift
	}
	eligible := func(activity domain.RuntimeActivity) bool {
		if item.Retiring {
			return activity.IsIdleAt(now)
		}
		return activity.HasReachedIdleThreshold(item.Spec.Resources.IdleTimeout, now)
	}
	activity, err := runtimes.RuntimeActivity(ctx, now, item.Spec.TenantID, string(item.Spec.RuntimeID))
	if err != nil || !eligible(activity) {
		return err
	}
	quiesced, err := runtimes.QuiesceRuntime(ctx, now, item.Spec.TenantID, string(item.Spec.RuntimeID))
	if err != nil {
		return err
	}
	if !eligible(quiesced) || quiesced.SafeCheckpoint == nil {
		_, resumeErr := runtimes.ResumeRuntime(ctx, now, item.Spec.TenantID, string(item.Spec.RuntimeID))
		if resumeErr != nil {
			return resumeErr
		}
		return nil
	}
	if driverKind == domain.DriverRemoteDocker {
		if err := capabilities.RequestRemoteRuntimeIdleStop(ctx, item, now); err != nil {
			_, _ = runtimes.ResumeRuntime(ctx, now, item.Spec.TenantID, string(item.Spec.RuntimeID))
			return err
		}
		return nil
	}
	observation, err := driver.Stop(ctx, item.Spec.Identity())
	if err != nil {
		_, _ = runtimes.ResumeRuntime(ctx, now, item.Spec.TenantID, string(item.Spec.RuntimeID))
		return err
	}
	if item.Spec.Accepts(observation) != nil || observation.State != domain.StateStopped {
		_, _ = runtimes.ResumeRuntime(ctx, now, item.Spec.TenantID, string(item.Spec.RuntimeID))
		return domain.ErrObservationDrift
	}
	if err := capabilities.RecordObservation(ctx, observation); err != nil {
		return err
	}
	return nil
}
