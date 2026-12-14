package runtimecontrol

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

const runtimeReconciliationBatchSize = 256

type RuntimeReconciliation = domain.RuntimeReconciliation

type ListRuntimeReconciliationCapabilities interface {
	ListRuntimeReconciliation(context.Context, domain.DriverKind, uint16) ([]RuntimeReconciliation, error)
}

type RuntimeConnectionBindingCapabilities interface {
	BindRuntimeConnection(context.Context, domain.Owner, domain.RuntimeSpec, domain.Observation, time.Time) error
}

func ReconcileRuntimes(
	ctx context.Context,
	list ListRuntimeReconciliationCapabilities,
	persistence EnsureRuntimePersistenceCapabilities,
	bootstrap RuntimeBootstrapAuthorityCapabilities,
	driver RuntimeDriverCapabilities,
	connections RuntimeConnectionBindingCapabilities,
	driverKind domain.DriverKind,
	now time.Time,
) error {
	if list == nil || persistence == nil || bootstrap == nil {
		return domain.ErrInvalid
	}
	if driver == nil || connections == nil || ctx == nil {
		return domain.ErrInvalid
	}
	if now.IsZero() || driverKind != domain.DriverKubernetes && driverKind != domain.DriverLocalDocker {
		return domain.ErrInvalid
	}
	items, err := list.ListRuntimeReconciliation(ctx, driverKind, runtimeReconciliationBatchSize)
	if err != nil {
		return err
	}
	var first error
	for _, item := range items {
		if item.Validate() != nil || item.Spec.Driver != driverKind {
			if first == nil {
				first = domain.ErrObservationDrift
			}
			continue
		}
		itemContext, cancel := context.WithTimeout(ctx, 90*time.Second)
		observation, reconcileErr := EnsureRuntime(
			itemContext, persistence, bootstrap, driver,
			EnsureRuntimeInput{Owner: item.Owner, Desired: item.Spec},
		)
		if reconcileErr == nil && observation.State == domain.StateReady {
			reconcileErr = connections.BindRuntimeConnection(itemContext, item.Owner, item.Spec, observation, now.UTC())
		}
		cancel()
		if reconcileErr != nil && first == nil {
			first = reconcileErr
		}
	}
	return first
}
