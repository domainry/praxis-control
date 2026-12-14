package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func (repository *SQLRepository) ObserveSessionLocator(ctx context.Context, observation domain.SessionLocatorObservation) error {
	if repository == nil || ctx == nil || observation.Validate() != nil {
		return domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return err
	}
	defer transaction.Rollback(ctx)

	observedAt := observation.ObservedAt.UTC().UnixMilli()
	statement, arguments, err := query.NewInsertBuilder(repository.renderer, sessionLocatorTable).Columns(
		"tenant_id", "session_id", "workspace_id", "user_id", "first_observed_at_ms", "last_observed_at_ms",
	).Values(
		observation.TenantID, observation.SessionID, string(observation.WorkspaceID), observation.UserID, observedAt, observedAt,
	).OnConflictDoNothing("tenant_id", "session_id").Build()
	if err != nil {
		return err
	}
	if _, err := transaction.ExecContext(ctx, statement, arguments...); err != nil {
		return err
	}

	record, err := loadSessionLocatorRecord(ctx, transaction, repository.renderer, observation.TenantID, observation.SessionID)
	if err != nil {
		return err
	}
	if record.UserID != observation.UserID || record.WorkspaceID != observation.WorkspaceID {
		return domain.ErrObservationDrift
	}
	if observation.ObservedAt.After(record.LastObservedAt) {
		statement, arguments, err = query.NewUpdateBuilder(repository.renderer, sessionLocatorTable).
			Set("last_observed_at_ms", observedAt).
			Where(query.And(
				query.Equal("tenant_id", observation.TenantID), query.Equal("session_id", observation.SessionID),
				query.Equal("workspace_id", string(observation.WorkspaceID)), query.Equal("user_id", observation.UserID),
				query.LessThan("last_observed_at_ms", observedAt),
			)).Build()
		if err != nil {
			return err
		}
		if _, err := transaction.ExecContext(ctx, statement, arguments...); err != nil {
			return err
		}
	}
	return transaction.Commit(ctx)
}

func (repository *SQLRepository) ListSessionLocator(ctx context.Context, input handlers.SessionLocatorQuery) (handlers.SessionLocatorPage, error) {
	if repository == nil || ctx == nil || input.Validate() != nil {
		return handlers.SessionLocatorPage{}, domain.ErrInvalid
	}
	predicate := sessionLocatorPredicate(input)
	countStatement, countArguments, err := buildManagementCount(repository.renderer, sessionLocatorTable, "s", nil, predicate)
	if err != nil {
		return handlers.SessionLocatorPage{}, err
	}
	total, err := scanManagementCount(repository.database.QueryRowContext(ctx, countStatement, countArguments...))
	if err != nil {
		return handlers.SessionLocatorPage{}, err
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, sessionLocatorTable).Alias("s").Projections(
		qualified("s", "tenant_id"), qualified("s", "session_id"), qualified("s", "workspace_id"), qualified("s", "user_id"),
		qualified("s", "first_observed_at_ms"), qualified("s", "last_observed_at_ms"),
	).Where(predicate).OrderBy(sessionLocatorOrder(input.Sort)...).Limit(input.Page.Size).Offset(input.Page.Offset()).Build()
	if err != nil {
		return handlers.SessionLocatorPage{}, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return handlers.SessionLocatorPage{}, err
	}
	defer rows.Close()
	items := make([]domain.SessionLocatorRecord, 0, input.Page.Size)
	for rows.Next() {
		record, err := scanSessionLocatorRecord(rows)
		if err != nil {
			return handlers.SessionLocatorPage{}, err
		}
		items = append(items, record)
	}
	if err := rows.Err(); err != nil {
		return handlers.SessionLocatorPage{}, err
	}
	return handlers.SessionLocatorPage{Items: items, Page: input.Page, Total: total}, nil
}

func loadSessionLocatorRecord(ctx context.Context, database managementQueryRower, renderer query.Renderer, tenantID, sessionID string) (domain.SessionLocatorRecord, error) {
	statement, arguments, err := query.NewSelectBuilder(renderer, sessionLocatorTable).Projections(
		query.Project(query.Column("tenant_id")), query.Project(query.Column("session_id")), query.Project(query.Column("workspace_id")),
		query.Project(query.Column("user_id")), query.Project(query.Column("first_observed_at_ms")), query.Project(query.Column("last_observed_at_ms")),
	).Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("session_id", sessionID))).Limit(1).Build()
	if err != nil {
		return domain.SessionLocatorRecord{}, err
	}
	return scanSessionLocatorRecord(database.QueryRowContext(ctx, statement, arguments...))
}

func scanSessionLocatorRecord(row managementRowScanner) (domain.SessionLocatorRecord, error) {
	var record domain.SessionLocatorRecord
	var workspaceID string
	var firstObservedAt, lastObservedAt int64
	if err := row.Scan(&record.TenantID, &record.SessionID, &workspaceID, &record.UserID, &firstObservedAt, &lastObservedAt); err != nil {
		return domain.SessionLocatorRecord{}, err
	}
	if firstObservedAt <= 0 || lastObservedAt < firstObservedAt {
		return domain.SessionLocatorRecord{}, errors.New("session locator row is invalid")
	}
	record.WorkspaceID = domain.WorkspaceID(workspaceID)
	record.FirstObservedAt, record.LastObservedAt = time.UnixMilli(firstObservedAt).UTC(), time.UnixMilli(lastObservedAt).UTC()
	if record.Validate() != nil {
		return domain.SessionLocatorRecord{}, errors.New("session locator row is invalid")
	}
	return record, nil
}

func sessionLocatorPredicate(input handlers.SessionLocatorQuery) query.Predicate {
	predicates := []query.Predicate{query.EqualValue(query.QualifiedColumn("s", "tenant_id"), input.TenantID)}
	if input.SessionID != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("s", "session_id"), input.SessionID))
	}
	if input.WorkspaceID != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("s", "workspace_id"), string(input.WorkspaceID)))
	}
	if input.UserID != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("s", "user_id"), input.UserID))
	}
	return query.And(predicates...)
}

func sessionLocatorOrder(sort handlers.ManagementSort) []query.Order {
	column := map[string]string{
		"last_observed_at": "last_observed_at_ms", "first_observed_at": "first_observed_at_ms", "user_id": "user_id",
	}[sort.Field]
	orders := []query.Order{managementOrder(query.QualifiedColumn("s", column), sort.Direction)}
	return append(orders, query.AscendingExpression(query.QualifiedColumn("s", "session_id")))
}

type managementQueryRower interface {
	QueryRowContext(context.Context, string, ...any) *sql.Row
}

var _ handlers.ObserveSessionLocatorCapabilities = (*SQLRepository)(nil)
var _ handlers.ListSessionLocatorCapabilities = (*SQLRepository)(nil)
