package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func (repository *SQLRepository) GetRuntimeFactCursor(
	ctx context.Context,
	tenantID string,
	workspaceID domain.WorkspaceID,
) (uint64, error) {
	if repository == nil || ctx == nil || tenantID == "" || workspaceID.Validate() != nil {
		return 0, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, runtimeFactCursorTable).
		Columns("last_sequence").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("workspace_id", string(workspaceID)))).
		Build()
	if err != nil {
		return 0, err
	}
	var lastSequence int64
	err = repository.database.QueryRowContext(ctx, statement, arguments...).Scan(&lastSequence)
	if errors.Is(err, sql.ErrNoRows) {
		return 0, nil
	}
	if err != nil {
		return 0, err
	}
	if lastSequence < 0 {
		return 0, errors.New("stored Runtime fact cursor is invalid")
	}
	return uint64(lastSequence), nil
}

func (repository *SQLRepository) CommitRuntimeFactBatch(
	ctx context.Context,
	tenantID string,
	workspaceID domain.WorkspaceID,
	nextSequence uint64,
	projections []domain.ConsoleLifecycleProjection,
	notifications []domain.NotificationEvent,
	now time.Time,
) error {
	now = now.UTC()
	if repository == nil || ctx == nil || tenantID == "" || workspaceID.Validate() != nil || nextSequence == 0 || now.IsZero() {
		return domain.ErrInvalid
	}
	for _, projection := range projections {
		if projection.Validate() != nil || projection.TenantID != tenantID || projection.WorkspaceID != workspaceID {
			return domain.ErrInvalid
		}
	}
	for _, notification := range notifications {
		if notification.Validate() != nil || notification.TenantID != tenantID || notification.WorkspaceID != workspaceID {
			return domain.ErrInvalid
		}
	}

	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return err
	}
	defer transaction.Rollback(ctx)

	selectBuilder := query.NewSelectBuilder(repository.renderer, runtimeFactCursorTable).
		Columns("last_sequence").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("workspace_id", string(workspaceID))))
	selectBuilder, err = repository.profile.ApplyClaimLock(selectBuilder, false)
	if err != nil {
		return err
	}
	selectSQL, selectArgs, err := selectBuilder.Build()
	if err != nil {
		return err
	}
	var currentSequence int64
	err = transaction.QueryRowContext(ctx, selectSQL, selectArgs...).Scan(&currentSequence)
	hasCursor := true
	if errors.Is(err, sql.ErrNoRows) {
		hasCursor = false
		currentSequence = 0
	} else if err != nil {
		return err
	}
	if currentSequence < 0 || nextSequence < uint64(currentSequence) {
		return domain.ErrConflict
	}

	fallbackTraceparent := extractValidatedTraceparent(ctx)
	for _, projection := range projections {
		traceparent := domain.NormalizeTraceparent(projection.Traceparent)
		if traceparent == "" {
			traceparent = fallbackTraceparent
		}
		stmt, args, buildErr := query.NewInsertBuilder(repository.renderer, consoleLifecycleProjectionTable).
			Columns(
				"tenant_id", "workspace_id", "source_sequence", "source_event_id", "session_id",
				"fact_kind", "runtime_id", "run_id", "approval_id", "previous_status", "current_status",
				"occurred_at_ms", "traceparent", "queue_wait_ms",
			).
			Values(
				projection.TenantID, string(projection.WorkspaceID), int64(projection.SourceSequence),
				projection.SourceEventID, projection.SessionID, string(projection.FactKind),
				projection.RuntimeID, projection.RunID, projection.ApprovalID,
				projection.PreviousStatus, projection.CurrentStatus, projection.OccurredAt.UTC().UnixMilli(),
				traceparent, projection.QueueWaitMs,
			).
			OnConflictDoNothing("tenant_id", "workspace_id", "source_sequence").
			Build()
		if buildErr != nil {
			return buildErr
		}
		if _, execErr := transaction.ExecContext(ctx, stmt, args...); execErr != nil {
			return execErr
		}
	}

	for _, notification := range notifications {
		traceparent := domain.NormalizeTraceparent(notification.Traceparent)
		if traceparent == "" {
			traceparent = fallbackTraceparent
		}
		stmt, args, buildErr := query.NewInsertBuilder(repository.renderer, businessNotificationTable).
			Columns(
				"tenant_id", "workspace_id", "source_sequence", "source_event_id", "session_id",
				"notification_kind", "run_id", "approval_id", "status", "occurred_at_ms",
				"traceparent", "queue_wait_ms",
			).
			Values(
				notification.TenantID, string(notification.WorkspaceID), int64(notification.SourceSequence),
				notification.SourceEventID, notification.SessionID, string(notification.Kind),
				notification.RunID, notification.ApprovalID, notification.Status,
				notification.OccurredAt.UTC().UnixMilli(), traceparent, notification.QueueWaitMs,
			).
			OnConflictDoNothing("tenant_id", "workspace_id", "source_sequence").
			Build()
		if buildErr != nil {
			return buildErr
		}
		if _, execErr := transaction.ExecContext(ctx, stmt, args...); execErr != nil {
			return execErr
		}
	}

	if !hasCursor {
		stmt, args, buildErr := query.NewInsertBuilder(repository.renderer, runtimeFactCursorTable).
			Columns("tenant_id", "workspace_id", "last_sequence", "updated_at_ms").
			Values(tenantID, string(workspaceID), int64(nextSequence), now.UnixMilli()).
			Build()
		if buildErr != nil {
			return buildErr
		}
		if _, execErr := transaction.ExecContext(ctx, stmt, args...); execErr != nil {
			return execErr
		}
	} else {
		stmt, args, buildErr := query.NewUpdateBuilder(repository.renderer, runtimeFactCursorTable).
			Set("last_sequence", int64(nextSequence)).
			Set("updated_at_ms", now.UnixMilli()).
			Where(query.And(
				query.Equal("tenant_id", tenantID),
				query.Equal("workspace_id", string(workspaceID)),
				query.Equal("last_sequence", currentSequence),
			)).
			Build()
		if buildErr != nil {
			return buildErr
		}
		res, execErr := transaction.ExecContext(ctx, stmt, args...)
		if execErr != nil {
			return execErr
		}
		changed, rowsErr := res.RowsAffected()
		if rowsErr != nil || changed != 1 {
			return domain.ErrConflict
		}
	}

	return transaction.Commit(ctx)
}

func (repository *SQLRepository) ListConsoleLifecycleProjections(
	ctx context.Context,
	tenantID string,
	workspaceID domain.WorkspaceID,
) ([]domain.ConsoleLifecycleProjection, error) {
	if repository == nil || ctx == nil || tenantID == "" || workspaceID.Validate() != nil {
		return nil, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, consoleLifecycleProjectionTable).
		Columns(
			"tenant_id", "workspace_id", "source_sequence", "source_event_id", "session_id",
			"fact_kind", "runtime_id", "run_id", "approval_id", "previous_status", "current_status",
			"occurred_at_ms", "traceparent", "queue_wait_ms",
		).
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("workspace_id", string(workspaceID)))).
		OrderBy(query.Ascending("source_sequence")).
		Build()
	if err != nil {
		return nil, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]domain.ConsoleLifecycleProjection, 0)
	for rows.Next() {
		var item domain.ConsoleLifecycleProjection
		var workspace, factKind, traceparent string
		var seq, occurredAt, queueWaitMs int64
		if scanErr := rows.Scan(
			&item.TenantID, &workspace, &seq, &item.SourceEventID, &item.SessionID,
			&factKind, &item.RuntimeID, &item.RunID, &item.ApprovalID,
			&item.PreviousStatus, &item.CurrentStatus, &occurredAt, &traceparent, &queueWaitMs,
		); scanErr != nil {
			return nil, scanErr
		}
		if seq <= 0 || queueWaitMs < 0 {
			return nil, errors.New("stored Console lifecycle projection is invalid")
		}
		item.WorkspaceID = domain.WorkspaceID(workspace)
		item.SourceSequence = uint64(seq)
		item.FactKind = domain.RuntimeFactKind(factKind)
		item.OccurredAt = time.UnixMilli(occurredAt).UTC()
		item.Traceparent = domain.NormalizeTraceparent(traceparent)
		item.QueueWaitMs = queueWaitMs
		if item.Validate() != nil {
			return nil, errors.New("stored Console lifecycle projection is invalid")
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

func (repository *SQLRepository) ListBusinessNotifications(
	ctx context.Context,
	tenantID string,
	workspaceID domain.WorkspaceID,
) ([]domain.NotificationEvent, error) {
	if repository == nil || ctx == nil || tenantID == "" || workspaceID.Validate() != nil {
		return nil, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, businessNotificationTable).
		Columns(
			"tenant_id", "workspace_id", "source_sequence", "source_event_id", "session_id",
			"notification_kind", "run_id", "approval_id", "status", "occurred_at_ms",
			"traceparent", "queue_wait_ms",
		).
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("workspace_id", string(workspaceID)))).
		OrderBy(query.Ascending("source_sequence")).
		Build()
	if err != nil {
		return nil, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]domain.NotificationEvent, 0)
	for rows.Next() {
		var item domain.NotificationEvent
		var workspace, kind, traceparent string
		var seq, occurredAt, queueWaitMs int64
		if scanErr := rows.Scan(
			&item.TenantID, &workspace, &seq, &item.SourceEventID, &item.SessionID,
			&kind, &item.RunID, &item.ApprovalID, &item.Status, &occurredAt,
			&traceparent, &queueWaitMs,
		); scanErr != nil {
			return nil, scanErr
		}
		if seq <= 0 || queueWaitMs < 0 {
			return nil, errors.New("stored business notification is invalid")
		}
		item.WorkspaceID = domain.WorkspaceID(workspace)
		item.SourceSequence = uint64(seq)
		item.Kind = domain.NotificationKind(kind)
		item.OccurredAt = time.UnixMilli(occurredAt).UTC()
		item.Traceparent = domain.NormalizeTraceparent(traceparent)
		item.QueueWaitMs = queueWaitMs
		if item.Validate() != nil {
			return nil, errors.New("stored business notification is invalid")
		}
		items = append(items, item)
	}
	return items, rows.Err()
}
