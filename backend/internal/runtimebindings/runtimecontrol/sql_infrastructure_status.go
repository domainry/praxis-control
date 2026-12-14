package runtimecontrol

import (
	"context"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func (repository *SQLRepository) ListInfrastructureObservations(
	ctx context.Context,
	input handlers.InfrastructureStatusQuery,
) (handlers.InfrastructureObservationPage, error) {
	if repository == nil || ctx == nil || input.Validate() != nil {
		return handlers.InfrastructureObservationPage{}, domain.ErrInvalid
	}
	predicate := infrastructureStatusPredicate(input)
	totalStatement, totalArguments, err := buildManagementCount(repository.renderer, runtimeTable, "r", []query.Join{ownerRuntimeJoin("r", "o")}, predicate)
	if err != nil {
		return handlers.InfrastructureObservationPage{}, err
	}
	total, err := scanManagementCount(repository.database.QueryRowContext(ctx, totalStatement, totalArguments...))
	if err != nil {
		return handlers.InfrastructureObservationPage{}, err
	}
	statement, arguments, err := buildInfrastructureStatusSelect(repository.renderer, input, predicate)
	if err != nil {
		return handlers.InfrastructureObservationPage{}, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return handlers.InfrastructureObservationPage{}, err
	}
	defer rows.Close()
	items := make([]handlers.InfrastructureObservation, 0, input.Page.Size)
	for rows.Next() {
		item, err := scanInfrastructureObservation(rows)
		if err != nil {
			return handlers.InfrastructureObservationPage{}, err
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return handlers.InfrastructureObservationPage{}, err
	}
	return handlers.InfrastructureObservationPage{Items: items, Page: input.Page, Total: total}, nil
}

func buildInfrastructureStatusSelect(
	renderer query.Renderer,
	input handlers.InfrastructureStatusQuery,
	predicate query.Predicate,
) (string, []any, error) {
	return query.NewSelectBuilder(renderer, runtimeTable).Alias("r").Projections(
		qualified("r", "runtime_id"), qualified("o", "user_id"), qualified("o", "execution_profile"), qualified("r", "driver"),
		qualified("r", "state"), qualified("r", "node_id"),
		query.Project(query.Coalesce(query.QualifiedColumn("n", "status"), query.Value(""))),
		query.Project(query.Coalesce(query.QualifiedColumn("n", "capabilities_json"), query.Value(""))),
		query.Project(query.Coalesce(query.QualifiedColumn("n", "last_seen_at_ms"), query.Value(int64(0)))),
		qualified("r", "updated_at_ms"),
	).Join(
		ownerRuntimeJoin("r", "o"),
		query.LeftJoin(nodeTable, "n", query.EqualExpressions(query.QualifiedColumn("r", "node_id"), query.QualifiedColumn("n", "node_id"))),
	).Where(predicate).OrderBy(infrastructureStatusOrder(input.Sort)...).Limit(input.Page.Size).Offset(input.Page.Offset()).Build()
}

func infrastructureStatusPredicate(input handlers.InfrastructureStatusQuery) query.Predicate {
	predicates := []query.Predicate{query.EqualValue(query.QualifiedColumn("r", "tenant_id"), input.TenantID)}
	if input.Driver != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("r", "driver"), string(input.Driver)))
	}
	if input.UserID != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("o", "user_id"), input.UserID))
	}
	if input.ExecutionProfile != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("o", "execution_profile"), input.ExecutionProfile))
	}
	return query.And(predicates...)
}

func infrastructureStatusOrder(sort handlers.ManagementSort) []query.Order {
	column := map[string]string{"updated_at": "updated_at_ms", "state": "state", "user_id": "user_id"}[sort.Field]
	qualifier := "r"
	if sort.Field == "user_id" {
		qualifier = "o"
	}
	return []query.Order{
		managementOrder(query.QualifiedColumn(qualifier, column), sort.Direction),
		query.AscendingExpression(query.QualifiedColumn("r", "runtime_id")),
	}
}

func scanInfrastructureObservation(row managementRowScanner) (handlers.InfrastructureObservation, error) {
	var item handlers.InfrastructureObservation
	var runtimeID, driver, runtimeState, nodeID, nodeState, capabilitiesJSON string
	var nodeLastSeenAt, updatedAt int64
	if err := row.Scan(
		&runtimeID, &item.UserID, &item.ExecutionProfile, &driver, &runtimeState, &nodeID,
		&nodeState, &capabilitiesJSON, &nodeLastSeenAt, &updatedAt,
	); err != nil {
		return handlers.InfrastructureObservation{}, err
	}
	if nodeLastSeenAt < 0 || updatedAt <= 0 {
		return handlers.InfrastructureObservation{}, errors.New("infrastructure status row is invalid")
	}
	item.RuntimeID = domain.RuntimeID(runtimeID)
	item.Driver = domain.DriverKind(driver)
	item.RuntimeState = domain.RuntimeState(runtimeState)
	item.NodeID = domain.NodeID(nodeID)
	item.UpdatedAt = time.UnixMilli(updatedAt).UTC()
	if item.Driver != domain.DriverRemoteDocker {
		item.NodeState = handlers.InfrastructureNodeNotApplicable
	} else if nodeState == "" || nodeLastSeenAt == 0 {
		item.NodeState = handlers.InfrastructureNodeUnknown
	} else {
		item.NodeRegistered = true
		item.NodeLastSeenAt = time.UnixMilli(nodeLastSeenAt).UTC()
		switch protocol.NodeStatus(nodeState) {
		case protocol.NodeOnline:
			item.NodeState = handlers.InfrastructureNodeOnline
		case protocol.NodeBusy:
			item.NodeState = handlers.InfrastructureNodeBusy
		case protocol.NodeSleeping:
			item.NodeState = handlers.InfrastructureNodeSleeping
		case protocol.NodeOffline:
			item.NodeState = handlers.InfrastructureNodeOffline
		default:
			return handlers.InfrastructureObservation{}, errors.New("infrastructure status row is invalid")
		}
		var capabilities protocol.NodeCapabilities
		if protocol.DecodeStrict([]byte(capabilitiesJSON), &capabilities) != nil {
			return handlers.InfrastructureObservation{}, errors.New("infrastructure status row is invalid")
		}
		item.SupportsEncryptedRelay = capabilities.SupportsEncryptedRelay
	}
	if item.Validate() != nil {
		return handlers.InfrastructureObservation{}, errors.New("infrastructure status row is invalid")
	}
	return item, nil
}

var _ handlers.ListInfrastructureObservationCapabilities = (*SQLRepository)(nil)
