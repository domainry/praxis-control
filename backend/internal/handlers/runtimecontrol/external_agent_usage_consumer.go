package runtimecontrol

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

const (
	defaultUsageBatchLimit = uint32(200)
	maximumUsageBatchLimit = uint32(1000)
)

type ExternalAgentUsageConsumptionCapabilities interface {
	ResolveRuntimeWorkspaceOwner(context.Context, string, domain.RuntimeID, domain.WorkspaceID) (domain.RuntimeWorkspaceOwner, error)
	GetExternalAgentUsageCursor(context.Context, string, domain.WorkspaceID) (uint64, error)
	FetchExternalAgentUsageObservations(context.Context, time.Time, string, string, string, *uint64, uint32) (domain.ExternalAgentUsageObservationBatch, error)
	ForwardAdvisoryExternalAgentUsage(context.Context, domain.AdvisoryExternalAgentUsage) (domain.AdvisoryExternalAgentUsageReceipt, error)
	AdvanceExternalAgentUsageCursor(context.Context, string, domain.WorkspaceID, uint64, time.Time) error
}

type ExternalAgentUsageConsumptionResult struct {
	WorkspaceID      domain.WorkspaceID
	PreviousSequence uint64
	LastSequence     uint64
	ForwardedCount   int
	ReplayedCount    int
	HasMore          bool
	Traceparent      string
	Attempt          uint32
	QueueWaitMs      int64
}

func ConsumeExternalAgentUsageOutbox(
	ctx context.Context,
	caps ExternalAgentUsageConsumptionCapabilities,
	tenantID string,
	runtimeID domain.RuntimeID,
	workspaceID domain.WorkspaceID,
	limit uint32,
	now time.Time,
) (ExternalAgentUsageConsumptionResult, error) {
	now = now.UTC()
	if ctx == nil || caps == nil || now.IsZero() {
		return ExternalAgentUsageConsumptionResult{}, domain.ErrInvalid
	}
	if !ValidTenantID(tenantID) || runtimeID.Validate() != nil || workspaceID.Validate() != nil {
		return ExternalAgentUsageConsumptionResult{}, domain.ErrInvalid
	}
	if limit == 0 {
		limit = defaultUsageBatchLimit
	}
	if limit > maximumUsageBatchLimit {
		limit = maximumUsageBatchLimit
	}

	owner, err := caps.ResolveRuntimeWorkspaceOwner(ctx, tenantID, runtimeID, workspaceID)
	if err != nil {
		return ExternalAgentUsageConsumptionResult{}, err
	}
	if owner.Validate() != nil || !owner.MatchesTarget(tenantID, runtimeID, workspaceID) {
		return ExternalAgentUsageConsumptionResult{}, domain.ErrObservationDrift
	}

	cursor, err := caps.GetExternalAgentUsageCursor(ctx, owner.TenantID, owner.WorkspaceID)
	if err != nil {
		return ExternalAgentUsageConsumptionResult{}, err
	}
	var after *uint64
	if cursor > 0 {
		value := cursor
		after = &value
	}

	batch, err := caps.FetchExternalAgentUsageObservations(ctx, now, owner.TenantID, string(owner.RuntimeID), string(owner.WorkspaceID), after, limit)
	if err != nil {
		return ExternalAgentUsageConsumptionResult{}, err
	}
	if batch.WorkspaceID != owner.WorkspaceID {
		return ExternalAgentUsageConsumptionResult{}, domain.ErrObservationDrift
	}

	traceparent := domain.TraceparentFromContext(ctx)
	advisories := make([]domain.AdvisoryExternalAgentUsage, 0, len(batch.Observations))
	expectedMin := cursor
	var maxQueueWaitMs int64
	for _, observation := range batch.Observations {
		if observation.SourceSequence <= expectedMin {
			return ExternalAgentUsageConsumptionResult{}, domain.ErrConflict
		}
		advisory, bindErr := domain.BindExternalAgentUsageObservation(owner, observation, now)
		if bindErr != nil {
			return ExternalAgentUsageConsumptionResult{}, bindErr
		}
		waitMs := max(int64(0), now.Sub(advisory.ObservedAt.UTC()).Milliseconds())
		if waitMs > maxQueueWaitMs {
			maxQueueWaitMs = waitMs
		}
		advisories = append(advisories, advisory)
		expectedMin = observation.SourceSequence
	}
	nextSequence := expectedMin
	if len(advisories) == 0 {
		if batch.LastSequence < cursor {
			return ExternalAgentUsageConsumptionResult{}, domain.ErrConflict
		}
		return ExternalAgentUsageConsumptionResult{
			WorkspaceID:      owner.WorkspaceID,
			PreviousSequence: cursor,
			LastSequence:     cursor,
			HasMore:          false,
			Traceparent:      traceparent,
			Attempt:          1,
			QueueWaitMs:      0,
		}, nil
	}
	if batch.LastSequence < nextSequence {
		return ExternalAgentUsageConsumptionResult{}, domain.ErrConflict
	}

	forwarded := 0
	replayed := 0
	for _, advisory := range advisories {
		forwardCtx, _ := domain.WithDerivedTraceparent(ctx, traceparent)
		receipt, forwardErr := caps.ForwardAdvisoryExternalAgentUsage(forwardCtx, advisory)
		if forwardErr != nil {
			return ExternalAgentUsageConsumptionResult{}, forwardErr
		}
		if receipt.Validate() != nil || receipt.ObservationID != advisory.ObservationID {
			return ExternalAgentUsageConsumptionResult{}, domain.ErrObservationDrift
		}
		forwarded++
		if receipt.Replayed {
			replayed++
		}
	}

	if err := caps.AdvanceExternalAgentUsageCursor(ctx, owner.TenantID, owner.WorkspaceID, nextSequence, now); err != nil {
		return ExternalAgentUsageConsumptionResult{}, err
	}
	return ExternalAgentUsageConsumptionResult{
		WorkspaceID:      owner.WorkspaceID,
		PreviousSequence: cursor,
		LastSequence:     nextSequence,
		ForwardedCount:   forwarded,
		ReplayedCount:    replayed,
		HasMore:          batch.HasMore,
		Traceparent:      traceparent,
		Attempt:          1,
		QueueWaitMs:      maxQueueWaitMs,
	}, nil
}
