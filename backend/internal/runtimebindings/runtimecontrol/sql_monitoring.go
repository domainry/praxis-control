package runtimecontrol

import (
	"context"
	"database/sql"
	"strings"
	"time"

	"github.com/domainry/domainry-orm/query"
	monitoringdomain "github.com/domainry/praxis-control/internal/domain/controlmonitoring"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func (repository *SQLRepository) ReadControlMonitoring(
	ctx context.Context,
	tenantID string,
	observedAt time.Time,
) (monitoringdomain.Snapshot, error) {
	tenantID = strings.TrimSpace(tenantID)
	if tenantID == "" ||
		(domain.Owner{TenantID: tenantID, UserID: "monitoring", ExecutionProfile: "monitoring"}).Validate() != nil {
		return monitoringdomain.Snapshot{}, monitoringdomain.ErrInvalid
	}
	return repository.readControlMonitoring(ctx, tenantID, observedAt.UTC())
}

func (repository *SQLRepository) ReadControlInstallationMonitoring(
	ctx context.Context,
	observedAt time.Time,
) (monitoringdomain.Snapshot, error) {
	return repository.readControlMonitoring(ctx, "", observedAt.UTC())
}

func (repository *SQLRepository) readControlMonitoring(
	ctx context.Context,
	tenantID string,
	observedAt time.Time,
) (monitoringdomain.Snapshot, error) {
	if repository == nil || ctx == nil || observedAt.IsZero() {
		return monitoringdomain.Snapshot{}, monitoringdomain.ErrInvalid
	}
	runtimes, err := repository.readMonitoringRuntimeFacts(ctx, tenantID, observedAt)
	if err != nil {
		return monitoringdomain.Snapshot{}, err
	}
	provision, err := repository.readMonitoringQueueFacts(ctx, tenantID, observedAt, domain.CommandCreate, domain.CommandStart)
	if err != nil {
		return monitoringdomain.Snapshot{}, err
	}
	stop, err := repository.readMonitoringQueueFacts(ctx, tenantID, observedAt, domain.CommandStop)
	if err != nil {
		return monitoringdomain.Snapshot{}, err
	}
	remove, err := repository.readMonitoringQueueFacts(ctx, tenantID, observedAt, domain.CommandDelete)
	if err != nil {
		return monitoringdomain.Snapshot{}, err
	}
	recovery, err := repository.readMonitoringOutcomes(ctx, tenantID, observedAt, domain.CommandStart)
	if err != nil {
		return monitoringdomain.Snapshot{}, err
	}
	snapshot := monitoringdomain.Snapshot{
		ObservedAt: observedAt, Runtimes: runtimes, ProvisionQueue: provision, StopQueue: stop,
		RemoveQueue: remove, RecoveryOutcomes: recovery,
	}
	if err := snapshot.Validate(); err != nil {
		return monitoringdomain.Snapshot{}, err
	}
	return snapshot, nil
}

func (repository *SQLRepository) readMonitoringRuntimeFacts(
	ctx context.Context,
	tenantID string,
	observedAt time.Time,
) (monitoringdomain.RuntimeFacts, error) {
	runtimeState := query.QualifiedColumn("r", "state")
	runtimeDriver := query.QualifiedColumn("r", "driver")
	nodeSeenAt := query.QualifiedColumn("n", "last_seen_at_ms")
	nodeStatus := query.QualifiedColumn("n", "status")
	active := query.NotEqualValue(runtimeState, string(domain.StateStopped))
	remote := query.And(active, query.EqualValue(runtimeDriver, string(domain.DriverRemoteDocker)))
	fresh := query.And(
		remote,
		query.GreaterThanOrEqualValue(nodeSeenAt, observedAt.Add(-monitoringdomain.NodeFreshness).UnixMilli()),
		query.InExpression(nodeStatus, "online", "busy"),
	)
	projections := []query.Projection{
		monitoringCount(active, "active"),
		monitoringCount(query.And(active, query.EqualValue(runtimeState, string(domain.StateReady))), "ready"),
		monitoringCount(query.And(active, query.EqualValue(runtimeState, string(domain.StateProvisioning))), "provisioning"),
		monitoringCount(query.And(active, query.EqualValue(runtimeState, string(domain.StateStopping))), "stopping"),
		monitoringCount(query.And(active, query.EqualValue(runtimeState, string(domain.StateFailed))), "failed"),
		monitoringCount(remote, "remote_assigned"),
		monitoringCount(fresh, "remote_fresh"),
	}
	builder := query.NewSelectBuilder(repository.renderer, runtimeTable).Alias("r").
		Projections(projections...).
		Join(query.LeftJoin(nodeTable, "n", query.EqualExpressions(query.QualifiedColumn("r", "node_id"), query.QualifiedColumn("n", "node_id"))))
	if tenantID != "" {
		builder.Where(query.EqualValue(query.QualifiedColumn("r", "tenant_id"), tenantID))
	}
	statement, arguments, err := builder.Build()
	if err != nil {
		return monitoringdomain.RuntimeFacts{}, err
	}
	var facts monitoringdomain.RuntimeFacts
	if err := repository.database.QueryRowContext(ctx, statement, arguments...).Scan(
		&facts.Active, &facts.Ready, &facts.Provisioning, &facts.Stopping, &facts.Failed,
		&facts.RemoteAssigned, &facts.RemoteFresh,
	); err != nil {
		return monitoringdomain.RuntimeFacts{}, err
	}
	facts.RemoteStale = facts.RemoteAssigned - facts.RemoteFresh
	if err := facts.Validate(); err != nil {
		return monitoringdomain.RuntimeFacts{}, err
	}
	return facts, nil
}

func (repository *SQLRepository) readMonitoringQueueFacts(
	ctx context.Context,
	tenantID string,
	observedAt time.Time,
	kinds ...domain.RuntimeCommandKind,
) (monitoringdomain.QueueFacts, error) {
	commandKinds := make([]any, len(kinds))
	for index, kind := range kinds {
		if kind.Validate() != nil {
			return monitoringdomain.QueueFacts{}, monitoringdomain.ErrInvalid
		}
		commandKinds[index] = string(kind)
	}
	status := query.QualifiedColumn("c", "status")
	createdAt := query.QualifiedColumn("c", "created_at_ms")
	completedAt := query.QualifiedColumn("c", "completed_at_ms")
	attempt := query.QualifiedColumn("c", "attempt")
	kindMatches := query.InExpression(query.QualifiedColumn("c", "command_type"), commandKinds...)
	queued := query.And(kindMatches, query.InExpression(status, string(domain.CommandPending), string(domain.CommandDelivered)))
	windowStart := observedAt.Add(-monitoringdomain.ObservationWindow).UnixMilli()
	windowEnd := observedAt.UnixMilli()
	queued = query.And(queued, query.LessThanOrEqualValue(createdAt, windowEnd))
	terminal := query.And(
		kindMatches,
		query.InExpression(status, string(domain.CommandCompleted), string(domain.CommandFailed)),
		query.GreaterThanOrEqualValue(completedAt, windowStart),
		query.LessThanOrEqualValue(completedAt, windowEnd),
	)
	retried := query.And(
		kindMatches,
		query.GreaterThanOrEqualValue(attempt, int64(2)),
		query.Or(
			queued,
			terminal,
		),
	)
	failedTerminal := query.And(terminal, query.EqualValue(status, string(domain.CommandFailed)))
	builder := query.NewSelectBuilder(repository.renderer, commandTable).Alias("c").Projections(
		monitoringCount(queued, "depth"),
		query.ProjectAs(query.Min(query.CaseWhen(queued, createdAt)), "oldest_created_at_ms"),
		monitoringCount(query.And(
			kindMatches,
			query.GreaterThanOrEqualValue(createdAt, windowStart),
			query.LessThanOrEqualValue(createdAt, windowEnd),
		), "arrivals"),
		monitoringCount(terminal, "completions"),
		monitoringCount(query.And(terminal, query.EqualValue(status, string(domain.CommandCompleted))), "completed_good"),
		monitoringCount(failedTerminal, "completed_bad"),
		monitoringCount(retried, "retry_count"),
		monitoringCount(failedTerminal, "dead_letter_count"),
	)
	if tenantID != "" {
		builder.Where(query.EqualValue(query.QualifiedColumn("c", "tenant_id"), tenantID))
	}
	statement, arguments, err := builder.Build()
	if err != nil {
		return monitoringdomain.QueueFacts{}, err
	}
	var facts monitoringdomain.QueueFacts
	var oldest sql.NullInt64
	if err := repository.database.QueryRowContext(ctx, statement, arguments...).Scan(
		&facts.Depth, &oldest, &facts.Arrivals, &facts.Completions, &facts.CompletedGood, &facts.CompletedBad,
		&facts.RetryCount, &facts.DeadLetterCount,
	); err != nil {
		return monitoringdomain.QueueFacts{}, err
	}
	if oldest.Valid {
		facts.OldestCreatedAt = time.UnixMilli(oldest.Int64).UTC()
	}
	if err := facts.Validate(observedAt); err != nil {
		return monitoringdomain.QueueFacts{}, err
	}
	return facts, nil
}

func (repository *SQLRepository) readMonitoringOutcomes(
	ctx context.Context,
	tenantID string,
	observedAt time.Time,
	kind domain.RuntimeCommandKind,
) (monitoringdomain.QueueFacts, error) {
	if kind.Validate() != nil {
		return monitoringdomain.QueueFacts{}, monitoringdomain.ErrInvalid
	}
	status := query.QualifiedColumn("c", "status")
	completedAt := query.QualifiedColumn("c", "completed_at_ms")
	terminal := query.And(
		query.EqualValue(query.QualifiedColumn("c", "command_type"), string(kind)),
		query.InExpression(status, string(domain.CommandCompleted), string(domain.CommandFailed)),
		query.GreaterThanOrEqualValue(completedAt, observedAt.Add(-monitoringdomain.ObservationWindow).UnixMilli()),
		query.LessThanOrEqualValue(completedAt, observedAt.UnixMilli()),
	)
	builder := query.NewSelectBuilder(repository.renderer, commandTable).Alias("c").Projections(
		monitoringCount(terminal, "completions"),
		monitoringCount(query.And(terminal, query.EqualValue(status, string(domain.CommandCompleted))), "completed_good"),
		monitoringCount(query.And(terminal, query.EqualValue(status, string(domain.CommandFailed))), "completed_bad"),
	)
	if tenantID != "" {
		builder.Where(query.EqualValue(query.QualifiedColumn("c", "tenant_id"), tenantID))
	}
	statement, arguments, err := builder.Build()
	if err != nil {
		return monitoringdomain.QueueFacts{}, err
	}
	var facts monitoringdomain.QueueFacts
	if err := repository.database.QueryRowContext(ctx, statement, arguments...).Scan(
		&facts.Completions, &facts.CompletedGood, &facts.CompletedBad,
	); err != nil {
		return monitoringdomain.QueueFacts{}, err
	}
	if err := facts.Validate(observedAt); err != nil {
		return monitoringdomain.QueueFacts{}, err
	}
	return facts, nil
}

func monitoringCount(predicate query.Predicate, alias string) query.Projection {
	matched := query.CaseWhen(predicate, "1")
	return query.ProjectAs(query.Count(matched), alias)
}
