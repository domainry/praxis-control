package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"time"
)

const pressureTable = "praxis_member_volume_pressure"

type pressureReader interface {
	QueryRowContext(context.Context, string, ...any) *sql.Row
}

func ensureSpace(ctx context.Context, db pressureReader, renderer query.Renderer, tenant, field, id string) error {
	stmt, args, err := query.NewSelectBuilder(renderer, pressureTable).Columns("pressure_level").Where(query.And(query.Equal("tenant_id", tenant), query.Equal(field, id), query.Equal("pressure_level", int64(100)))).Build()
	if err != nil {
		return err
	}
	var level int64
	err = db.QueryRowContext(ctx, stmt, args...).Scan(&level)
	if errors.Is(err, sql.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	return domain.ErrConflict
}

func (r *SQLRepository) CommitVolumePressure(ctx context.Context, report domain.VolumePressureReport, public string, now time.Time) error {
	if err := report.Validate(now); err != nil {
		return err
	}
	e := report.Event
	tx, err := r.profile.BeginWrite(ctx, r.database)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	tenant, user, size, err := r.memberAssignment(ctx, tx, report.NodeID, e.RuntimeID, e.Owner, e.Fence, public)
	if err != nil {
		return err
	}
	if size <= 0 || e.BytesFree > size || e.InodesFree > size/4096 {
		return domain.ErrInvalid
	}
	scope := query.And(query.Equal("tenant_id", tenant), query.Equal("user_id", user))
	stmt, args, err := query.NewSelectBuilder(r.renderer, pressureTable).Columns("node_id", "runtime_id", "event_id", "event_seq", "pressure_level", "fencing_revision").Where(scope).Build()
	if err != nil {
		return err
	}
	var node, runtime, event string
	var seq, old, fence int64
	err = tx.QueryRowContext(ctx, stmt, args...).Scan(&node, &runtime, &event, &seq, &old, &fence)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return err
	}
	if err == nil {
		same := node == string(report.NodeID) && runtime == string(e.RuntimeID)
		if same && seq == e.Sequence && event == e.EventID && fence == e.Fence && old == e.Level {
			return nil
		}
		if same && seq >= e.Sequence || !same && old == 100 {
			return domain.ErrObservationDrift
		}
		stmt, args, err = query.NewDeleteBuilder(r.renderer, pressureTable).Where(query.And(scope, query.Equal("event_id", event))).Build()
		if err != nil {
			return err
		}
		if err = oneRuntimeChange(ctx, tx, stmt, args); err != nil {
			return err
		}
	}
	if old == 100 && e.Level != 100 && (e.BytesFree <= size/20 || e.InodesFree <= size/4096/20 || e.BytesFree < min(int64(64<<20), size/2) || e.InodesFree < min(int64(128), size/8192)) {
		return domain.ErrObservationDrift
	}
	if e.Level != 100 && (e.BytesFree == 0 || e.InodesFree == 0) {
		return domain.ErrInvalid
	}
	stmt, args, err = query.NewInsertBuilder(r.renderer, pressureTable).Columns("tenant_id", "user_id", "owner_key", "node_id", "runtime_id", "fencing_revision", "event_id", "event_seq", "pressure_level", "bytes_free", "inodes_free", "changed_at").Values(tenant, user, string(e.Owner), string(report.NodeID), string(e.RuntimeID), e.Fence, e.EventID, e.Sequence, e.Level, e.BytesFree, e.InodesFree, e.Created).Build()
	if err != nil {
		return err
	}
	if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
		return err
	}
	if e.Level == 100 {
		if err := r.invalidateMemberLaunch(ctx, tx, tenant, report.NodeID, e.RuntimeID, e.Owner, e.Fence, "volume_full", now); err != nil {
			return err
		}
	}
	return tx.Commit(ctx)
}

// Use only the already scoped machine list. A personal request never reads another user's usage.
func (r *SQLRepository) projectPressure(ctx context.Context, tenant, user string, admin bool, p *domain.ProjectPlan) error {
	predicate := query.Equal("tenant_id", tenant)
	if !admin {
		predicate = query.And(predicate, query.Equal("user_id", user))
	}
	stmt, args, err := query.NewSelectBuilder(r.renderer, pressureTable).Columns("user_id", "pressure_level", "bytes_free", "inodes_free", "changed_at").Where(predicate).Build()
	if err != nil {
		return err
	}
	rows, err := r.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var id string
		var level, free, inodes, changed int64
		if err = rows.Scan(&id, &level, &free, &inodes, &changed); err != nil {
			return err
		}
		m, ok := p.Machines[id]
		if !ok {
			continue
		}
		used := max(int64(0), m.VolumeBytes-free)
		m.DiskUsedBytes = &used
		m.DiskPressureLevel = level
		m.DiskInodesFree = &inodes
		m.DiskMeasuredAtMS = changed * 1000
		p.Machines[id] = m
	}
	return rows.Err()
}

func (r *SQLRepository) memberAssignment(ctx context.Context, tx pressureReader, node domain.NodeID, runtime domain.RuntimeID, owner domain.OwnerKey, fence int64, public string) (string, string, int64, error) {
	// Resolve the tenant and member from the current registered assignment, never from client input.
	stmt, args, err := query.NewSelectBuilder(r.renderer, runtimeTable).Alias("r").Projections(qualified("r", "tenant_id"), qualified("o", "user_id"), qualified("r", "volume_bytes")).
		Join(ownerRuntimeJoin("r", "o"), query.InnerJoin(poolBindingTable, "b", query.And(query.EqualExpressions(query.QualifiedColumn("b", "tenant_id"), query.QualifiedColumn("r", "tenant_id")), query.EqualExpressions(query.QualifiedColumn("b", "node_id"), query.QualifiedColumn("r", "node_id")))), query.InnerJoin(nodeTable, "n", query.EqualExpressions(query.QualifiedColumn("n", "node_id"), query.QualifiedColumn("r", "node_id")))).
		Where(query.And(query.EqualValue(query.QualifiedColumn("r", "node_id"), string(node)), query.EqualValue(query.QualifiedColumn("n", "public_key"), public),
			query.EqualValue(query.QualifiedColumn("r", "driver"), string(domain.DriverRemoteDocker)), query.EqualValue(query.QualifiedColumn("r", "owner_key"), string(owner)),
			query.EqualValue(query.QualifiedColumn("r", "runtime_id"), string(runtime)), query.EqualValue(query.QualifiedColumn("r", "fencing_revision"), fence))).Build()
	if err != nil {
		return "", "", 0, err
	}
	var tenant, user string
	var size int64
	err = tx.QueryRowContext(ctx, stmt, args...).Scan(&tenant, &user, &size)
	if errors.Is(err, sql.ErrNoRows) {
		return "", "", 0, domain.ErrObservationDrift
	}
	if err != nil {
		return "", "", 0, err
	}
	return tenant, user, size, nil
}

const limitTable = "praxis_member_limit_alert"

func (r *SQLRepository) CommitMemberLimit(ctx context.Context, report domain.MemberLimitReport, public string, now time.Time) error {
	if err := report.Validate(now); err != nil {
		return err
	}
	tx, err := r.profile.BeginWrite(ctx, r.database)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	e := report.Event
	tenant, _, _, err := r.memberAssignment(ctx, tx, report.NodeID, e.RuntimeID, e.Owner, e.Fence, public)
	if err != nil {
		return err
	}
	scope := query.And(query.Equal("tenant_id", tenant), query.Equal("runtime_id", string(e.RuntimeID)))
	stmt, args, err := query.NewSelectBuilder(r.renderer, limitTable).Columns("node_id", "owner_key", "fencing_revision", "event_seq", "event_id", "alert_at_ms").Where(scope).Build()
	if err != nil {
		return err
	}
	var node, owner, id string
	var fence, seq, at int64
	err = tx.QueryRowContext(ctx, stmt, args...).Scan(&node, &owner, &fence, &seq, &id, &at)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return err
	}
	alert := int64(0)
	if e.Active {
		alert = e.Created * 1000
	}
	if err == nil {
		if node == string(report.NodeID) && owner == string(e.Owner) && fence == e.Fence {
			if seq == e.Sequence && id == e.EventID && at == alert {
				return nil
			}
			if seq >= e.Sequence || id == e.EventID {
				return domain.ErrObservationDrift
			}
		}
		stmt, args, err = query.NewDeleteBuilder(r.renderer, limitTable).Where(query.And(scope, query.Equal("event_id", id))).Build()
		if err != nil {
			return err
		}
		if err = oneRuntimeChange(ctx, tx, stmt, args); err != nil {
			return err
		}
	}
	stmt, args, err = query.NewInsertBuilder(r.renderer, limitTable).Columns("tenant_id", "runtime_id", "node_id", "owner_key", "fencing_revision", "event_seq", "event_id", "alert_at_ms").Values(tenant, string(e.RuntimeID), string(report.NodeID), string(e.Owner), e.Fence, e.Sequence, e.EventID, alert).Build()
	if err != nil {
		return err
	}
	if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
		return err
	}
	if e.Active {
		if err := r.invalidateMemberLaunch(ctx, tx, tenant, report.NodeID, e.RuntimeID, e.Owner, e.Fence, "member_limit_unverified", now); err != nil {
			return err
		}
	}
	return tx.Commit(ctx)
}

func (r *SQLRepository) projectLimits(ctx context.Context, tenant, user string, admin bool, p *domain.ProjectPlan) error {
	same := func(col string) query.Predicate {
		return query.EqualExpressions(query.QualifiedColumn("a", col), query.QualifiedColumn("r", col))
	}
	scope := query.EqualValue(query.QualifiedColumn("r", "tenant_id"), tenant)
	if !admin {
		scope = query.And(scope, query.EqualValue(query.QualifiedColumn("o", "user_id"), user))
	}
	stmt, args, err := query.NewSelectBuilder(r.renderer, runtimeTable).Alias("r").Projections(qualified("o", "user_id"), qualified("a", "alert_at_ms")).Join(ownerRuntimeJoin("r", "o"), query.InnerJoin(limitTable, "a", query.And(same("tenant_id"), same("runtime_id"), same("node_id"), same("owner_key"), same("fencing_revision")))).Where(scope).Build()
	if err != nil {
		return err
	}
	rows, err := r.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var id string
		var at int64
		if err = rows.Scan(&id, &at); err != nil {
			return err
		}
		if m, ok := p.Machines[id]; ok {
			m.LimitAlertAtMS = at
			p.Machines[id] = m
		}
	}
	return rows.Err()
}

func (r *SQLRepository) invalidateMemberLaunch(ctx context.Context, tx commandExecutor, tenant string, node domain.NodeID, runtime domain.RuntimeID, owner domain.OwnerKey, fence int64, reason string, now time.Time) error {
	target := query.And(query.Equal("tenant_id", tenant), query.Equal("runtime_id", string(runtime)), query.Equal("node_id", string(node)), query.Equal("owner_key", string(owner)), query.Equal("fencing_revision", fence))
	// Invalidate the previous endpoint. Only the Node can confirm Stopped.
	stmt, args, err := query.NewUpdateBuilder(r.renderer, runtimeTable).Set("state", string(domain.StateFailed)).Set("endpoint", "").Set("updated_at_ms", now.UnixMilli()).Where(query.And(target, query.In("state", string(domain.StateProvisioning), string(domain.StateReady)))).Build()
	if err != nil {
		return err
	}
	if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
		return err
	}
	stmt, args, err = query.NewUpdateBuilder(r.renderer, commandTable).Set("status", string(domain.CommandFailed)).Set("error_code", reason).Set("completed_at_ms", now.UnixMilli()).Where(query.And(target, query.In("command_type", string(domain.CommandStart), string(domain.CommandCreate)), query.In("status", string(domain.CommandPending), string(domain.CommandDelivered)))).Build()
	if err != nil {
		return err
	}
	if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
		return err
	}
	return nil
}
