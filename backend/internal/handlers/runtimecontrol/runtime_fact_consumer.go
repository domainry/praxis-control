package runtimecontrol

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

const (
	defaultFactBatchLimit = uint32(200)
	maximumFactBatchLimit = uint32(1000)
)

type RuntimeFactConsumptionCapabilities interface {
	GetRuntimeFactCursor(context.Context, string, domain.WorkspaceID) (uint64, error)
	FetchRuntimeFacts(context.Context, time.Time, string, string, string, *uint64, uint32) (domain.RuntimeFactBatch, error)
	CommitRuntimeFactBatch(context.Context, string, domain.WorkspaceID, uint64, []domain.ConsoleLifecycleProjection, []domain.NotificationEvent, time.Time) error
}

type RuntimeFactProjectionObserverCapabilities interface {
	RecordRuntimeFactProjectionOutcome(context.Context, domain.RuntimeFactProjectionObservation)
}

type RuntimeFactConsumptionResult struct {
	WorkspaceID        domain.WorkspaceID
	PreviousSequence   uint64
	LastSequence       uint64
	ProjectedCount     int
	NotificationsCount int
	HasMore            bool
	Traceparent        string
	Attempt            uint32
	QueueWaitMs        int64
}

func ConsumeRuntimeFactOutbox(
	ctx context.Context,
	caps RuntimeFactConsumptionCapabilities,
	tenantID string,
	runtimeID domain.RuntimeID,
	workspaceID domain.WorkspaceID,
	limit uint32,
	now time.Time,
) (RuntimeFactConsumptionResult, error) {
	var observer RuntimeFactProjectionObserverCapabilities
	if candidate, ok := caps.(RuntimeFactProjectionObserverCapabilities); ok {
		observer = candidate
	}
	return ConsumeRuntimeFactOutboxWithObserver(ctx, caps, observer, tenantID, runtimeID, workspaceID, limit, now)
}

func ConsumeRuntimeFactOutboxWithObserver(
	ctx context.Context,
	caps RuntimeFactConsumptionCapabilities,
	observer RuntimeFactProjectionObserverCapabilities,
	tenantID string,
	runtimeID domain.RuntimeID,
	workspaceID domain.WorkspaceID,
	limit uint32,
	now time.Time,
) (RuntimeFactConsumptionResult, error) {
	now = now.UTC()
	if ctx == nil || caps == nil || now.IsZero() {
		return RuntimeFactConsumptionResult{}, domain.ErrInvalid
	}
	if !ValidTenantID(tenantID) || runtimeID.Validate() != nil || workspaceID.Validate() != nil {
		return RuntimeFactConsumptionResult{}, domain.ErrInvalid
	}
	if limit == 0 {
		limit = defaultFactBatchLimit
	}
	if limit > maximumFactBatchLimit {
		limit = maximumFactBatchLimit
	}
	traceparent := domain.TraceparentFromContext(ctx)
	var maxQueueWaitMs int64
	record := func(stage domain.RuntimeFactProjectionStage, prev, attempted uint64, projected, notified int, succeeded, alert bool) {
		if observer == nil {
			return
		}
		observer.RecordRuntimeFactProjectionOutcome(ctx, domain.RuntimeFactProjectionObservation{
			TenantID:           tenantID,
			RuntimeID:          runtimeID,
			WorkspaceID:        workspaceID,
			PreviousSequence:   prev,
			AttemptedSequence:  attempted,
			ProjectedCount:     projected,
			NotificationsCount: notified,
			Stage:              stage,
			Succeeded:          succeeded,
			AlertSignal:        alert,
			ObservedAt:         now,
			Traceparent:        traceparent,
			Attempt:            1,
			QueueWaitMs:        maxQueueWaitMs,
		})
	}
	cursor, err := caps.GetRuntimeFactCursor(ctx, tenantID, workspaceID)
	if err != nil {
		record(domain.ProjectionStageCursorRead, 0, 0, 0, 0, false, true)
		return RuntimeFactConsumptionResult{}, err
	}
	var after *uint64
	if cursor > 0 {
		value := cursor
		after = &value
	}
	batch, err := caps.FetchRuntimeFacts(ctx, now, tenantID, string(runtimeID), string(workspaceID), after, limit)
	if err != nil {
		record(domain.ProjectionStageFetchFacts, cursor, cursor, 0, 0, false, true)
		return RuntimeFactConsumptionResult{}, err
	}
	if batch.WorkspaceID != workspaceID {
		record(domain.ProjectionStageFetchFacts, cursor, cursor, 0, 0, false, true)
		return RuntimeFactConsumptionResult{}, domain.ErrInvalid
	}
	projections := make([]domain.ConsoleLifecycleProjection, 0, len(batch.Facts))
	notifications := make([]domain.NotificationEvent, 0)
	expectedMin := cursor
	for _, fact := range batch.Facts {
		if fact.SourceSequence <= expectedMin {
			record(domain.ProjectionStageProjectFact, cursor, fact.SourceSequence, len(projections), len(notifications), false, true)
			return RuntimeFactConsumptionResult{}, domain.ErrConflict
		}
		projection, projectErr := domain.ProjectRuntimeFact(tenantID, workspaceID, fact)
		if projectErr != nil {
			record(domain.ProjectionStageProjectFact, cursor, fact.SourceSequence, len(projections), len(notifications), false, true)
			return RuntimeFactConsumptionResult{}, projectErr
		}
		waitMs := max(int64(0), now.Sub(projection.OccurredAt.UTC()).Milliseconds())
		if waitMs > maxQueueWaitMs {
			maxQueueWaitMs = waitMs
		}
		projection.Traceparent = traceparent
		projection.QueueWaitMs = waitMs
		projections = append(projections, projection)
		if notification, notify := domain.DeriveNotificationEvent(projection); notify {
			notifications = append(notifications, notification)
		}
		expectedMin = fact.SourceSequence
	}
	nextSequence := expectedMin
	if len(batch.Facts) == 0 {
		if batch.LastSequence < cursor {
			record(domain.ProjectionStageFetchFacts, cursor, batch.LastSequence, 0, 0, false, true)
			return RuntimeFactConsumptionResult{}, domain.ErrConflict
		}
		record(domain.ProjectionStageConverged, cursor, cursor, 0, 0, true, false)
		return RuntimeFactConsumptionResult{
			WorkspaceID:        workspaceID,
			PreviousSequence:   cursor,
			LastSequence:       cursor,
			ProjectedCount:     0,
			NotificationsCount: 0,
			HasMore:            false,
			Traceparent:        traceparent,
			Attempt:            1,
			QueueWaitMs:        0,
		}, nil
	}
	if batch.LastSequence < nextSequence {
		record(domain.ProjectionStageFetchFacts, cursor, nextSequence, len(projections), len(notifications), false, true)
		return RuntimeFactConsumptionResult{}, domain.ErrConflict
	}
	if err := caps.CommitRuntimeFactBatch(ctx, tenantID, workspaceID, nextSequence, projections, notifications, now); err != nil {
		record(domain.ProjectionStageCommitBatch, cursor, nextSequence, len(projections), len(notifications), false, true)
		return RuntimeFactConsumptionResult{}, err
	}
	record(domain.ProjectionStageConverged, cursor, nextSequence, len(projections), len(notifications), true, false)
	return RuntimeFactConsumptionResult{
		WorkspaceID:        workspaceID,
		PreviousSequence:   cursor,
		LastSequence:       nextSequence,
		ProjectedCount:     len(projections),
		NotificationsCount: len(notifications),
		HasMore:            batch.HasMore,
		Traceparent:        traceparent,
		Attempt:            1,
		QueueWaitMs:        maxQueueWaitMs,
	}, nil
}
