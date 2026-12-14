package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func (repository *SQLRepository) ResolveRuntimeWorkspaceOwner(
	ctx context.Context,
	tenantID string,
	runtimeID domain.RuntimeID,
	workspaceID domain.WorkspaceID,
) (domain.RuntimeWorkspaceOwner, error) {
	if repository == nil || ctx == nil || tenantID == "" || runtimeID.Validate() != nil || workspaceID.Validate() != nil {
		return domain.RuntimeWorkspaceOwner{}, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, workspaceTable).Alias("w").Projections(
		qualified("w", "tenant_id"), qualified("o", "user_id"), qualified("r", "runtime_id"),
		qualified("w", "workspace_id"), qualified("o", "execution_profile"),
	).Join(ownerWorkspaceJoin("w", "o"), runtimeWorkspaceJoin("w", "r")).Where(query.And(
		query.EqualValue(query.QualifiedColumn("w", "tenant_id"), tenantID),
		query.EqualValue(query.QualifiedColumn("w", "workspace_id"), string(workspaceID)),
		query.EqualValue(query.QualifiedColumn("r", "runtime_id"), string(runtimeID)),
	)).Limit(2).Build()
	if err != nil {
		return domain.RuntimeWorkspaceOwner{}, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return domain.RuntimeWorkspaceOwner{}, err
	}
	defer rows.Close()
	if !rows.Next() {
		if err := rows.Err(); err != nil {
			return domain.RuntimeWorkspaceOwner{}, err
		}
		return domain.RuntimeWorkspaceOwner{}, domain.ErrNotFound
	}
	var resolved domain.RuntimeWorkspaceOwner
	var runtimeValue, workspaceValue string
	if err := rows.Scan(&resolved.TenantID, &resolved.UserID, &runtimeValue, &workspaceValue, &resolved.ExecutionProfile); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return domain.RuntimeWorkspaceOwner{}, domain.ErrNotFound
		}
		return domain.RuntimeWorkspaceOwner{}, err
	}
	resolved.RuntimeID = domain.RuntimeID(runtimeValue)
	resolved.WorkspaceID = domain.WorkspaceID(workspaceValue)
	if rows.Next() || resolved.Validate() != nil || resolved.TenantID != tenantID ||
		resolved.RuntimeID != runtimeID || resolved.WorkspaceID != workspaceID {
		return domain.RuntimeWorkspaceOwner{}, domain.ErrObservationDrift
	}
	if err := rows.Err(); err != nil {
		return domain.RuntimeWorkspaceOwner{}, err
	}
	return resolved, nil
}

func (repository *SQLRepository) GetExternalAgentUsageCursor(
	ctx context.Context,
	tenantID string,
	workspaceID domain.WorkspaceID,
) (uint64, error) {
	if repository == nil || ctx == nil || tenantID == "" || workspaceID.Validate() != nil {
		return 0, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, externalAgentUsageCursorTable).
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
		return 0, errors.New("stored external agent usage cursor is invalid")
	}
	return uint64(lastSequence), nil
}

func (repository *SQLRepository) AdvanceExternalAgentUsageCursor(
	ctx context.Context,
	tenantID string,
	workspaceID domain.WorkspaceID,
	nextSequence uint64,
	now time.Time,
) error {
	now = now.UTC()
	if repository == nil || ctx == nil || tenantID == "" || workspaceID.Validate() != nil || nextSequence == 0 || now.IsZero() {
		return domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return err
	}
	defer transaction.Rollback(ctx)

	selectBuilder := query.NewSelectBuilder(repository.renderer, externalAgentUsageCursorTable).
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

	if !hasCursor {
		stmt, args, buildErr := query.NewInsertBuilder(repository.renderer, externalAgentUsageCursorTable).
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
		stmt, args, buildErr := query.NewUpdateBuilder(repository.renderer, externalAgentUsageCursorTable).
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
