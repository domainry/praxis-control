package runtimecontrol

import (
	"context"
	"errors"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"time"
)

type RuntimeActions interface {
	RuntimeActionReplay(context.Context, domain.RepositoryMutation) (bool, error)
	RuntimeForOwner(context.Context, domain.Owner) (domain.RuntimeSpec, domain.RuntimeState, error)
	QueueRuntimeAction(context.Context, domain.RuntimeAction, domain.RepositoryMutation) (bool, error)
	PendingRuntimeActions(context.Context, domain.DriverKind) ([]domain.RuntimeActionJob, error)
	CompleteRuntimeAction(context.Context, domain.RuntimeActionJob, time.Time) error
}

func ApplyRuntimeAction(ctx context.Context, store RuntimeActions, activity RuntimeActivityCapabilities, driver domain.DriverKind, a domain.RuntimeAction, m domain.RepositoryMutation) (bool, error) {
	if a.Validate() != nil || m.RequestDigest != a.Digest() {
		return false, domain.ErrInvalid
	}
	if replay, err := store.RuntimeActionReplay(ctx, m); err != nil || replay {
		return replay, err
	}
	spec, state, err := store.RuntimeForOwner(ctx, domain.Owner{TenantID: m.TenantID, UserID: m.UserID, ExecutionProfile: a.Profile})
	if err != nil {
		return false, domain.ErrConflict
	}
	if spec.RuntimeID != a.ID || spec.FencingRevision != a.Fence || spec.Driver != driver {
		return false, domain.ErrConflict
	}
	if a.Action != "stop" {
		return store.QueueRuntimeAction(ctx, a, m)
	}
	if state != domain.StateReady {
		return false, domain.ErrConflict
	}
	now := m.OccurredAt
	current, err := activity.RuntimeActivity(ctx, now, m.TenantID, string(a.ID))
	// Stopped workspaces already have checkpoints. Quiescing and resuming the
	// whole runtime on a conflict would unintentionally resume stopped siblings.
	if err != nil {
		return false, err
	}
	if !current.IsIdleAt(now) || current.SafeCheckpoint == nil {
		return false, domain.ErrConflict
	}
	return store.QueueRuntimeAction(ctx, a, m)
}

func ReconcileRuntimeActions(ctx context.Context, store RuntimeActions, driver RuntimeDriverCapabilities, kind domain.DriverKind, now time.Time) error {
	jobs, err := store.PendingRuntimeActions(ctx, kind)
	if err != nil {
		return err
	}
	var first error
	for _, job := range jobs {
		jobCtx, cancel := context.WithTimeout(ctx, 90*time.Second)
		err = executeRuntimeAction(jobCtx, driver, job)
		if err == nil {
			err = store.CompleteRuntimeAction(jobCtx, job, now)
		}
		cancel()
		if err != nil && first == nil {
			first = err
		}
	}
	return first
}

func executeRuntimeAction(ctx context.Context, driver RuntimeDriverCapabilities, job domain.RuntimeActionJob) error {
	s := job.Spec
	switch job.Kind {
	case domain.CommandStop:
		obs, err := driver.Stop(ctx, s.Identity())
		if err == nil {
			if obs.State != domain.StateStopped || s.Accepts(obs) != nil {
				return domain.ErrObservationDrift
			}
			return nil
		}
		if !errors.Is(err, ErrRuntimeNotFound) {
			return err
		}
	case domain.CommandDelete:
		if err := driver.Remove(ctx, s.Identity()); err != nil && !errors.Is(err, ErrRuntimeNotFound) {
			return err
		}
	default:
		return domain.ErrInvalid
	}
	if verifier, ok := driver.(interface {
		ConfirmRemoved(context.Context, domain.Identity) error
	}); ok {
		return verifier.ConfirmRemoved(ctx, s.Identity())
	}
	if _, err := driver.Inspect(ctx, s); !errors.Is(err, ErrRuntimeNotFound) {
		return domain.ErrObservationDrift
	}
	return nil
}
