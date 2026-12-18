package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"math"
	"strings"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

var _ handlers.NodeRegistrationCapabilities = (*SQLRepository)(nil)

func (repository *SQLRepository) LoadNodeRegistration(ctx context.Context, nodeID domain.NodeID) (domain.NodeRegistration, error) {
	if repository == nil || ctx == nil || nodeID == "" || nodeID.Validate() != nil {
		return domain.NodeRegistration{}, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, nodeTable).Columns(
		"node_id", "public_key", "registration_issued_at_ms", "heartbeat_sequence", "last_seen_at_ms",
	).Where(query.Equal("node_id", string(nodeID))).Build()
	if err != nil {
		return domain.NodeRegistration{}, err
	}
	var value domain.NodeRegistration
	var storedNodeID string
	var registrationIssuedAt, heartbeatSequence, lastSeenAt int64
	err = repository.database.QueryRowContext(ctx, statement, arguments...).Scan(
		&storedNodeID, &value.PublicKey, &registrationIssuedAt, &heartbeatSequence, &lastSeenAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.NodeRegistration{}, handlers.ErrNodeNotFound
	}
	if err != nil {
		return domain.NodeRegistration{}, err
	}
	if registrationIssuedAt <= 0 || heartbeatSequence < 0 || lastSeenAt < 0 {
		return domain.NodeRegistration{}, errors.New("node registration row is invalid")
	}
	value.NodeID = domain.NodeID(storedNodeID)
	value.RegistrationIssuedAt = time.UnixMilli(registrationIssuedAt).UTC()
	value.HeartbeatSequence = uint64(heartbeatSequence)
	if lastSeenAt > 0 {
		value.LastSeenAt = time.UnixMilli(lastSeenAt).UTC()
	}
	if value.Validate() != nil {
		return domain.NodeRegistration{}, errors.New("node registration row is invalid")
	}
	return value, nil
}

func (repository *SQLRepository) RegisterNode(
	ctx context.Context,
	registration domain.NodeRegistration,
	previousIssuedAt *time.Time,
	descriptorJSON []byte,
) (returnedErr error) {
	if repository == nil || ctx == nil || registration.Validate() != nil || registration.HeartbeatSequence != 0 || !registration.LastSeenAt.IsZero() ||
		len(descriptorJSON) == 0 || len(descriptorJSON) > 256<<10 {
		return domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return err
	}
	defer func() {
		if returnedErr != nil {
			_ = transaction.Rollback(ctx)
		}
	}()
	now := time.Now().UTC().UnixMilli()
	// Serialize registration with removal on the binding row.
	if strings.HasPrefix(string(registration.NodeID), "pool-") {
		stmt, args, e := query.NewUpdateBuilder(repository.renderer, poolBindingTable).Set("registered_at_ms", registration.RegistrationIssuedAt.UnixMilli()).Where(query.Equal("node_id", string(registration.NodeID))).Build()
		if e != nil {
			return e
		}
		result, e := transaction.ExecContext(ctx, stmt, args...)
		if e != nil {
			return e
		}
		if count, e := result.RowsAffected(); e != nil || count != 1 {
			return handlers.ErrNodeAuthentication
		}
	}
	if previousIssuedAt == nil {
		statement, arguments, err := query.NewInsertBuilder(repository.renderer, nodeTable).Columns(
			"node_id", "public_key", "registration_issued_at_ms", "heartbeat_sequence", "status", "descriptor_json", "capabilities_json",
			"last_seen_at_ms", "created_at_ms", "updated_at_ms",
		).Values(
			string(registration.NodeID), registration.PublicKey, registration.RegistrationIssuedAt.UnixMilli(), int64(0), "online", string(descriptorJSON), "{}",
			int64(0), now, now,
		).Build()
		if err != nil {
			return err
		}
		if _, err := transaction.ExecContext(ctx, statement, arguments...); err != nil {
			return handlers.ErrNodeAuthentication
		}
	} else {
		expected := previousIssuedAt.UTC().UnixMilli()
		statement, arguments, err := query.NewUpdateBuilder(repository.renderer, nodeTable).
			Set("public_key", registration.PublicKey).Set("registration_issued_at_ms", registration.RegistrationIssuedAt.UnixMilli()).
			Set("heartbeat_sequence", int64(0)).Set("status", "online").Set("descriptor_json", string(descriptorJSON)).
			Set("capabilities_json", "{}").Set("last_seen_at_ms", int64(0)).Set("updated_at_ms", now).
			Where(query.And(query.Equal("node_id", string(registration.NodeID)), query.Equal("registration_issued_at_ms", expected))).Build()
		if err != nil {
			return err
		}
		result, err := transaction.ExecContext(ctx, statement, arguments...)
		if err != nil {
			return err
		}
		changed, err := result.RowsAffected()
		if err != nil || changed != 1 {
			return handlers.ErrNodeAuthentication
		}
	}
	return transaction.Commit(ctx)
}

func (repository *SQLRepository) CommitNodeHeartbeat(ctx context.Context, value domain.NodeHeartbeatCommit) (missing []domain.RuntimeSpec, returnedErr error) {
	if repository == nil || ctx == nil || value.Validate() != nil || value.Sequence > math.MaxInt64 || value.ExpectedSequence > math.MaxInt64 {
		return nil, domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return nil, err
	}
	defer func() {
		if returnedErr != nil {
			_ = transaction.Rollback(ctx)
		}
	}()
	deleteStatement, deleteArguments, err := query.NewDeleteBuilder(repository.renderer, launchReceiptTable).
		Where(query.Equal("node_id", string(value.NodeID))).Build()
	if err != nil {
		return nil, err
	}
	if _, err := transaction.ExecContext(ctx, deleteStatement, deleteArguments...); err != nil {
		return nil, err
	}
	for _, receipt := range value.LaunchReceipts {
		statement, arguments, err := query.NewInsertBuilder(repository.renderer, launchReceiptTable).Columns(
			"tenant_id", "runtime_id", "owner_key", "node_id", "driver", "image_digest", "security_profile_revision", "network_policy_revision",
			"fencing_revision", "workload_id", "volume_id", "network_id", "launched_at_ms", "observed_at_ms",
		).Values(
			receipt.TenantID, string(receipt.RuntimeID), string(receipt.OwnerKey), string(receipt.NodeID), string(receipt.Driver), receipt.ImageDigest,
			receipt.SecurityProfileRevision, receipt.NetworkPolicyRevision, int64(receipt.FencingRevision), receipt.WorkloadID, receipt.VolumeID,
			receipt.NetworkID, receipt.LaunchedAt.UTC().UnixMilli(), receipt.ObservedAt.UTC().UnixMilli(),
		).Build()
		if err != nil {
			return nil, err
		}
		if _, err := transaction.ExecContext(ctx, statement, arguments...); err != nil {
			return nil, err
		}
	}
	if err := repository.confirmNodeRemovals(ctx, transaction, value); err != nil {
		return nil, err
	}
	candidates, err := nodeRecoveryCandidates(ctx, transaction, repository.renderer, value)
	if err != nil {
		return nil, err
	}
	for _, observation := range value.RuntimeObservations {
		if observation.State == domain.StateReady || observation.State == domain.StateProvisioning {
			if err := ensureSpace(ctx, transaction, repository.renderer, observation.TenantID, "owner_key", string(observation.OwnerKey)); err != nil {
				return nil, domain.ErrObservationDrift
			}
		}
		spec, recoverable := candidates[observation.RuntimeID]
		delete(candidates, observation.RuntimeID)
		deleting, err := outstandingRuntimeCommand(ctx, transaction, repository.renderer, observation, domain.CommandDelete)
		if err != nil {
			return nil, err
		}
		if deleting && observation.State != domain.StateFailed {
			continue
		}
		var supersededBy domain.RuntimeCommandKind
		switch observation.State {
		case domain.StateReady:
			supersededBy = domain.CommandStop
		case domain.StateStopped:
			supersededBy = domain.CommandStart
		}
		if supersededBy != "" {
			outstanding, err := outstandingRuntimeCommand(ctx, transaction, repository.renderer, observation, supersededBy)
			if err != nil {
				return nil, err
			}
			if outstanding {
				continue
			}
		}
		if recoverable && observation.State == domain.StateStopped {
			if spec.Accepts(observation) != nil {
				return nil, domain.ErrObservationDrift
			}
			if err := requestRuntimeStart(ctx, transaction, repository.renderer, spec, domain.StateReady, value.ObservedAt); err != nil {
				return nil, err
			}
			continue
		}
		statement, arguments, err := buildObservationUpdate(repository.renderer, observation)
		if err != nil {
			return nil, err
		}
		result, err := transaction.ExecContext(ctx, statement, arguments...)
		if err != nil {
			return nil, err
		}
		changed, err := result.RowsAffected()
		if err != nil || changed != 1 {
			return nil, domain.ErrObservationDrift
		}
	}
	statement, arguments, err := query.NewUpdateBuilder(repository.renderer, nodeTable).
		Set("heartbeat_sequence", int64(value.Sequence)).Set("status", value.Status).Set("capabilities_json", string(value.CapabilitiesJSON)).
		Set("last_seen_at_ms", value.ObservedAt.UTC().UnixMilli()).Set("updated_at_ms", value.ObservedAt.UTC().UnixMilli()).
		Where(query.And(query.Equal("node_id", string(value.NodeID)), query.Equal("heartbeat_sequence", int64(value.ExpectedSequence)))).Build()
	if err != nil {
		return nil, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return nil, err
	}
	changed, err := result.RowsAffected()
	if err != nil || changed != 1 {
		return nil, handlers.ErrNodeAuthentication
	}
	const missingRuntimeReconcileWindow = 10 * time.Minute
	staleCutoffMs := value.ObservedAt.UTC().Add(-missingRuntimeReconcileWindow).UnixMilli()
	for id, spec := range candidates {
		staleStmt, staleArgs, err := query.NewUpdateBuilder(repository.renderer, runtimeTable).
			Set("state", string(domain.StateFailed)).
			Set("updated_at_ms", value.ObservedAt.UTC().UnixMilli()).
			Where(query.And(
				query.Equal("tenant_id", spec.TenantID),
				query.Equal("runtime_id", string(spec.RuntimeID)),
				query.Equal("node_id", string(value.NodeID)),
				query.Equal("state", string(domain.StateReady)),
				query.LessThanOrEqual("observed_at_ms", staleCutoffMs),
			)).Build()
		if err != nil {
			return nil, err
		}
		staleRes, err := transaction.ExecContext(ctx, staleStmt, staleArgs...)
		if err != nil {
			return nil, err
		}
		if staleChanged, _ := staleRes.RowsAffected(); staleChanged > 0 {
			delete(candidates, id)
		}
	}
	if err := transaction.Commit(ctx); err != nil {
		return nil, err
	}
	for _, spec := range candidates {
		missing = append(missing, spec)
	}
	return missing, nil
}

// A signed heartbeat can omit expired leases. Only Control's current assignments
// with a workspace requesting service may be recovered. EXISTS keeps shared
// runtimes independent of the number of workspaces.
func nodeRecoveryCandidates(ctx context.Context, tx interface {
	QueryContext(context.Context, string, ...any) (*sql.Rows, error)
}, renderer query.Renderer, heartbeat domain.NodeHeartbeatCommit) (map[domain.RuntimeID]domain.RuntimeSpec, error) {
	conditions := []query.Predicate{
		query.Equal("node_id", string(heartbeat.NodeID)),
		query.Equal("driver", string(domain.DriverRemoteDocker)),
		query.Equal("state", string(domain.StateReady)),
		query.Exists(workspaceTable, query.And(
			query.EqualExpressions(query.QualifiedColumn(workspaceTable, "tenant_id"), query.QualifiedColumn(runtimeTable, "tenant_id")),
			query.EqualExpressions(query.QualifiedColumn(workspaceTable, "owner_key"), query.QualifiedColumn(runtimeTable, "owner_key")),
			query.EqualValue(query.QualifiedColumn(workspaceTable, "desired_state"), string(domain.WorkspaceDesiredReady)),
		)),
	}
	observed := make([]any, 0, len(heartbeat.RuntimeObservations))
	for _, observation := range heartbeat.RuntimeObservations {
		if observation.State != domain.StateStopped {
			observed = append(observed, string(observation.RuntimeID))
		}
	}
	if len(observed) != 0 {
		conditions = append(conditions, query.NotIn("runtime_id", observed...))
	}
	statement, args, err := query.NewSelectBuilder(renderer, runtimeTable).Columns(runtimeColumns...).Where(query.And(conditions...)).Build()
	if err != nil {
		return nil, err
	}
	rows, err := tx.QueryContext(ctx, statement, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	candidates := make(map[domain.RuntimeID]domain.RuntimeSpec)
	for rows.Next() {
		spec, _, err := scanRuntime(rows)
		if err != nil {
			return nil, err
		}
		candidates[spec.RuntimeID] = spec
	}
	return candidates, rows.Err()
}

func outstandingRuntimeCommand(
	ctx context.Context,
	executor interface {
		QueryRowContext(context.Context, string, ...any) *sql.Row
	},
	renderer query.Renderer,
	observation domain.Observation,
	kind domain.RuntimeCommandKind,
) (bool, error) {
	statement, arguments, err := query.NewSelectBuilder(renderer, commandTable).Projections(query.Project(query.CountAll())).Where(query.And(
		query.Equal("tenant_id", observation.TenantID), query.Equal("runtime_id", string(observation.RuntimeID)),
		query.Equal("owner_key", string(observation.OwnerKey)), query.Equal("node_id", string(observation.NodeID)),
		query.Equal("fencing_revision", int64(observation.FencingRevision)), query.Equal("command_type", string(kind)),
		query.Or(query.Equal("status", string(domain.CommandPending)), query.Equal("status", string(domain.CommandDelivered))),
	)).Build()
	if err != nil {
		return false, err
	}
	var count int64
	if err := executor.QueryRowContext(ctx, statement, arguments...).Scan(&count); err != nil {
		return false, err
	}
	return count > 0, nil
}
