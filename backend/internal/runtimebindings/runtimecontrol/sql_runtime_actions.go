package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func (r *SQLRepository) RuntimeActionReplay(ctx context.Context, m domain.RepositoryMutation) (bool, error) {
	return r.repositoryCommandReplay(ctx, r.database, m)
}

func (r *SQLRepository) QueueRuntimeAction(ctx context.Context, a domain.RuntimeAction, m domain.RepositoryMutation) (bool, error) {
	owner := domain.Owner{TenantID: m.TenantID, UserID: m.UserID, ExecutionProfile: a.Profile}
	if owner.Validate() != nil || a.Validate() != nil || m.RequestDigest != a.Digest() || m.ResourceID != string(a.ID) || m.Operation != "runtime."+a.Action || m.IdempotencyKey == "" || m.OccurredAt.IsZero() {
		return false, domain.ErrInvalid
	}
	tx, err := r.profile.BeginWrite(ctx, r.database)
	if err != nil {
		return false, err
	}
	defer tx.Rollback(ctx)
	if replay, err := r.repositoryCommandReplay(ctx, tx, m); err != nil || replay {
		return replay, err
	}
	stmt, args, err := buildOwnerQuery(r.renderer, owner)
	if err != nil {
		return false, err
	}
	var key, profile string
	if err = tx.QueryRowContext(ctx, stmt, args...).Scan(&key, &profile); err != nil || profile != a.Profile {
		return false, domain.ErrConflict
	}
	stmt, args, err = buildRuntimeByOwnerQuery(r.renderer, m.TenantID, domain.OwnerKey(key))
	if err != nil {
		return false, err
	}
	spec, state, err := scanRuntime(tx.QueryRowContext(ctx, stmt, args...))
	if err != nil || spec.RuntimeID != a.ID || spec.FencingRevision != a.Fence {
		return false, domain.ErrConflict
	}
	if a.Action == "start" {
		if state != domain.StateStopped && state != domain.StateFailed {
			return false, domain.ErrConflict
		}
		if err = requestRuntimeStart(ctx, tx, r.renderer, spec, state, m.OccurredAt); err != nil {
			return false, err
		}
	} else {
		kind, reason, order := domain.CommandStop, "manual_stop", uint16(3)
		if a.Action == "delete" {
			if state != domain.StateStopped {
				return false, domain.ErrConflict
			}
			kind, reason, order = domain.CommandDelete, "", 4
		} else if state != domain.StateReady {
			return false, domain.ErrConflict
		}
		stmt, args, err = query.NewUpdateBuilder(r.renderer, runtimeTable).Set("state", string(domain.StateStopping)).Set("endpoint", "").Set("updated_at_ms", m.OccurredAt.UnixMilli()).Where(query.And(query.Equal("tenant_id", m.TenantID), query.Equal("runtime_id", string(a.ID)), query.Equal("owner_key", key), query.Equal("state", string(state)), query.Equal("fencing_revision", int64(a.Fence)))).Build()
		if err != nil {
			return false, err
		}
		if err = oneRuntimeChange(ctx, tx, stmt, args); err != nil {
			return false, err
		}
		predicates := []query.Predicate{query.Equal("tenant_id", m.TenantID), query.Equal("owner_key", key)}
		if kind == domain.CommandStop {
			predicates = append(predicates, query.NotIn("state", string(domain.WorkspaceStopped), string(domain.WorkspaceSleeping)))
		}
		stmt, args, err = query.NewSelectBuilder(r.renderer, workspaceTable).Projections(query.Project(query.CountAll())).Where(query.And(predicates...)).Build()
		if err != nil {
			return false, err
		}
		var blocked int64
		if err = tx.QueryRowContext(ctx, stmt, args...).Scan(&blocked); err != nil {
			return false, err
		}
		if blocked != 0 {
			return false, domain.ErrConflict
		}
		stmt, args, err = query.NewDeleteBuilder(r.renderer, commandTable).Where(query.And(runtimeCommandScope(spec, kind), query.Or(query.Equal("status", string(domain.CommandCompleted)), query.Equal("status", string(domain.CommandFailed))))).Build()
		if err != nil {
			return false, err
		}
		if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
			return false, err
		}
		if err = enqueueRuntimeCommand(ctx, tx, r.renderer, spec, kind, reason, false, order, m.OccurredAt.UnixMilli()); err != nil {
			return false, err
		}
	}
	if err = r.insertRepositoryMutation(ctx, tx, m); err != nil {
		return false, err
	}
	return false, tx.Commit(ctx)
}

func oneRuntimeChange(ctx context.Context, tx commandExecutor, stmt string, args []any) error {
	res, err := tx.ExecContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil || n != 1 {
		return domain.ErrConflict
	}
	return nil
}
func runtimeCommandScope(s domain.RuntimeSpec, kind domain.RuntimeCommandKind) query.Predicate {
	return query.And(query.Equal("tenant_id", s.TenantID), query.Equal("runtime_id", string(s.RuntimeID)), query.Equal("owner_key", string(s.OwnerKey)), query.Equal("fencing_revision", int64(s.FencingRevision)), query.Equal("command_type", string(kind)))
}

// Commands remain pending across a Control restart. Remote drivers use the signed node queue.
func (r *SQLRepository) PendingRuntimeActions(ctx context.Context, driver domain.DriverKind) ([]domain.RuntimeActionJob, error) {
	if driver == domain.DriverRemoteDocker || driver.Validate() != nil {
		return nil, domain.ErrInvalid
	}
	stmt, args, err := query.NewSelectBuilder(r.renderer, runtimeTable).Columns(runtimeColumns...).Where(query.And(query.Equal("driver", string(driver)), query.Equal("state", string(domain.StateStopping)))).Limit(256).Build()
	if err != nil {
		return nil, err
	}
	rows, err := r.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var jobs []domain.RuntimeActionJob
	for rows.Next() {
		spec, _, err := scanRuntime(rows)
		if err != nil {
			return nil, err
		}
		jobs = append(jobs, domain.RuntimeActionJob{Spec: spec})
	}
	if err = rows.Err(); err != nil {
		return nil, err
	}
	rows.Close()
	out := make([]domain.RuntimeActionJob, 0, len(jobs))
	for _, job := range jobs {
		s := job.Spec
		stmt, args, err = query.NewSelectBuilder(r.renderer, commandTable).Columns("command_type").Where(query.And(query.Equal("status", string(domain.CommandPending)), query.Or(runtimeCommandScope(s, domain.CommandDelete), runtimeCommandScope(s, domain.CommandStop)))).Build()
		if err != nil {
			return nil, err
		}
		var kind string
		err = r.database.QueryRowContext(ctx, stmt, args...).Scan(&kind)
		if errors.Is(err, sql.ErrNoRows) {
			continue
		}
		if err != nil {
			return nil, err
		}
		job.Kind = domain.RuntimeCommandKind(kind)
		out = append(out, job)
	}
	return out, nil
}
func (r *SQLRepository) CompleteRuntimeAction(ctx context.Context, job domain.RuntimeActionJob, now time.Time) error {
	if job.Spec.Driver == domain.DriverRemoteDocker {
		return domain.ErrInvalid
	}
	tx, err := r.profile.BeginWrite(ctx, r.database)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if err = r.finishRuntimeAction(ctx, tx, job, domain.CommandPending, now); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
func (r *SQLRepository) finishRuntimeAction(ctx context.Context, tx sqlhost.DBTX, job domain.RuntimeActionJob, status domain.RuntimeCommandStatus, now time.Time) error {
	s := job.Spec
	if s.Validate() != nil || now.IsZero() || (job.Kind != domain.CommandStop && job.Kind != domain.CommandDelete) {
		return domain.ErrInvalid
	}
	stmt, args, err := query.NewUpdateBuilder(r.renderer, commandTable).Set("status", string(domain.CommandCompleted)).Set("completed_at_ms", now.UnixMilli()).Where(query.And(runtimeCommandScope(s, job.Kind), query.Equal("status", string(status)))).Build()
	if err != nil {
		return err
	}
	if err = oneRuntimeChange(ctx, tx, stmt, args); err != nil {
		return err
	}
	match := query.And(query.Equal("tenant_id", s.TenantID), query.Equal("runtime_id", string(s.RuntimeID)), query.Equal("owner_key", string(s.OwnerKey)), query.Equal("fencing_revision", int64(s.FencingRevision)), query.Equal("state", string(domain.StateStopping)))
	if job.Kind == domain.CommandStop {
		stmt, args, err = query.NewUpdateBuilder(r.renderer, runtimeTable).Set("state", string(domain.StateStopped)).Set("endpoint", "").Set("observed_at_ms", now.UnixMilli()).Set("updated_at_ms", now.UnixMilli()).Where(match).Build()
	} else {
		for _, table := range []string{launchReceiptTable, kubernetesReceiptTable} {
			stmt, args, err = query.NewDeleteBuilder(r.renderer, table).Where(query.And(query.Equal("tenant_id", s.TenantID), query.Equal("runtime_id", string(s.RuntimeID)))).Build()
			if err != nil {
				return err
			}
			if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
				return err
			}
		}
		stmt, args, err = query.NewDeleteBuilder(r.renderer, runtimeTable).Where(match).Build()
	}
	if err != nil {
		return err
	}
	return oneRuntimeChange(ctx, tx, stmt, args)
}

// Node deletes local records after executing a delete. Only a subsequent signed
// inventory from that same node can acknowledge an already delivered command.
func (r *SQLRepository) confirmNodeRemovals(ctx context.Context, tx sqlhost.DBTX, heartbeat domain.NodeHeartbeatCommit) error {
	predicates := []query.Predicate{query.Equal("node_id", string(heartbeat.NodeID)), query.Equal("driver", string(domain.DriverRemoteDocker)), query.Equal("state", string(domain.StateStopping))}
	observed := make(map[domain.RuntimeID]bool)
	for _, o := range heartbeat.RuntimeObservations {
		observed[o.RuntimeID] = true
	}
	stmt, args, err := query.NewSelectBuilder(r.renderer, runtimeTable).Columns(runtimeColumns...).Where(query.And(predicates...)).Build()
	if err != nil {
		return err
	}
	rows, err := tx.QueryContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	defer rows.Close()
	var missing []domain.RuntimeSpec
	for rows.Next() {
		spec, _, err := scanRuntime(rows)
		if err != nil {
			return err
		}
		if !observed[spec.RuntimeID] {
			missing = append(missing, spec)
		}
	}
	if err = rows.Err(); err != nil {
		return err
	}
	rows.Close()
	for _, s := range missing {
		stmt, args, err = query.NewSelectBuilder(r.renderer, commandTable).Projections(query.Project(query.CountAll())).Where(query.And(runtimeCommandScope(s, domain.CommandDelete), query.Equal("node_id", string(heartbeat.NodeID)), query.Equal("status", string(domain.CommandDelivered)))).Build()
		if err != nil {
			return err
		}
		var count int
		if err = tx.QueryRowContext(ctx, stmt, args...).Scan(&count); err != nil {
			return err
		}
		if count == 1 {
			if err = r.finishRuntimeAction(ctx, tx, domain.RuntimeActionJob{Spec: s, Kind: domain.CommandDelete}, domain.CommandDelivered, heartbeat.ObservedAt); err != nil {
				return err
			}
		}
	}
	return nil
}
