package runtimecontrol

import (
	"context"
	"log/slog"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-control/internal/observability"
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
	batchStart := time.Now()
	items, err := list.ListRuntimeReconciliation(ctx, driverKind, runtimeReconciliationBatchSize)
	if err != nil {
		observability.LogBizEvent(ctx, nil, slog.LevelError, "praxis-control", "runtime.reconcile.list_failed", map[string]any{
			"driver":      string(driverKind),
			"stage":       "list_reconciliation",
			"error_code":  err.Error(),
			"duration_ms": time.Since(batchStart).Milliseconds(),
			"retryable":   true,
		})
		return err
	}
	var first error
	failedCount := 0
	for _, item := range items {
		itemStart := time.Now()
		if item.Validate() != nil || item.Spec.Driver != driverKind {
			failedCount++
			observability.LogBizEvent(ctx, nil, slog.LevelWarn, "praxis-control", "runtime.reconcile.failed", map[string]any{
				"tenant_id":   item.Owner.TenantID,
				"user_id":     item.Owner.UserID,
				"driver":      string(driverKind),
				"stage":       "validate_spec",
				"error_code":  domain.ErrObservationDrift.Error(),
				"duration_ms": time.Since(itemStart).Milliseconds(),
				"retryable":   false,
			})
			if first == nil {
				first = domain.ErrObservationDrift
			}
			continue
		}
		itemContext, cancel := context.WithTimeout(ctx, 90*time.Second)
		stage := "ensure_runtime"
		observation, reconcileErr := EnsureRuntime(
			itemContext, persistence, bootstrap, driver,
			EnsureRuntimeInput{Owner: item.Owner, Desired: item.Spec},
		)
		if reconcileErr == nil && observation.State == domain.StateReady {
			stage = "bind_connection"
			reconcileErr = connections.BindRuntimeConnection(itemContext, item.Owner, item.Spec, observation, now.UTC())
		}
		cancel()
		if reconcileErr != nil {
			failedCount++
			observability.LogBizEvent(ctx, nil, slog.LevelError, "praxis-control", "runtime.reconcile.failed", map[string]any{
				"tenant_id":   item.Owner.TenantID,
				"user_id":     item.Owner.UserID,
				"runtime_id":  string(observation.RuntimeID),
				"driver":      string(driverKind),
				"stage":       stage,
				"error_code":  reconcileErr.Error(),
				"duration_ms": time.Since(itemStart).Milliseconds(),
				"retryable":   true,
			})
			if first == nil {
				first = reconcileErr
			}
		}
	}
	if failedCount > 0 {
		observability.LogBizEvent(ctx, nil, slog.LevelWarn, "praxis-control", "runtime.reconcile.batch_completed", map[string]any{
			"driver":       string(driverKind),
			"batch_size":   len(items),
			"failed_count": failedCount,
			"duration_ms":  time.Since(batchStart).Milliseconds(),
		})
	}
	return first
}
