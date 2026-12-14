package runtimecontrol

import (
	"context"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func (repository *SQLRepository) ListEnvironmentBlueprintManagement(
	ctx context.Context,
	input handlers.EnvironmentBlueprintManagementQuery,
) (handlers.EnvironmentBlueprintManagementPage, error) {
	if repository == nil || ctx == nil || input.Validate() != nil {
		return handlers.EnvironmentBlueprintManagementPage{}, domain.ErrInvalid
	}
	predicate := environmentBlueprintManagementPredicate(input)
	totalStatement, totalArguments, err := buildManagementCount(repository.renderer, environmentBlueprintTable, "b", nil, predicate)
	if err != nil {
		return handlers.EnvironmentBlueprintManagementPage{}, err
	}
	total, err := scanManagementCount(repository.database.QueryRowContext(ctx, totalStatement, totalArguments...))
	if err != nil {
		return handlers.EnvironmentBlueprintManagementPage{}, err
	}
	statement, arguments, err := buildEnvironmentBlueprintManagementSelect(repository.renderer, input, predicate)
	if err != nil {
		return handlers.EnvironmentBlueprintManagementPage{}, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return handlers.EnvironmentBlueprintManagementPage{}, err
	}
	defer rows.Close()
	items := make([]handlers.EnvironmentBlueprintManagementItem, 0, input.Page.Size)
	for rows.Next() {
		var item handlers.EnvironmentBlueprintManagementItem
		var version, diskBytes, createdAt, updatedAt int64
		var mode string
		if err := rows.Scan(
			&item.BlueprintID, &version, &item.DisplayName, &item.RepositoryBindingID, &item.RepositoryBindingRevision,
			&item.ExecutionProfile, &diskBytes, &item.CodingAgentProvider, &mode, &item.RequestedModelID,
			&item.Revision, &item.Active, &item.CreatedByUserID, &createdAt, &updatedAt,
		); err != nil {
			return handlers.EnvironmentBlueprintManagementPage{}, err
		}
		if version <= 0 || diskBytes <= 0 || createdAt <= 0 || updatedAt <= 0 {
			return handlers.EnvironmentBlueprintManagementPage{}, errors.New("environment blueprint management row is invalid")
		}
		item.Version, item.WorkspaceDiskBytes = uint64(version), uint64(diskBytes)
		item.CodingAgentMode = domain.CodingAgentMode(mode)
		item.CreatedAt, item.UpdatedAt = time.UnixMilli(createdAt).UTC(), time.UnixMilli(updatedAt).UTC()
		if item.Validate() != nil {
			return handlers.EnvironmentBlueprintManagementPage{}, errors.New("environment blueprint management row is invalid")
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return handlers.EnvironmentBlueprintManagementPage{}, err
	}
	return handlers.EnvironmentBlueprintManagementPage{Items: items, Page: input.Page, Total: total}, nil
}

func buildEnvironmentBlueprintManagementSelect(
	renderer query.Renderer,
	input handlers.EnvironmentBlueprintManagementQuery,
	predicate query.Predicate,
) (string, []any, error) {
	return query.NewSelectBuilder(renderer, environmentBlueprintTable).Alias("b").Projections(
		qualified("b", "blueprint_id"), qualified("b", "version"), qualified("b", "display_name"),
		qualified("b", "repository_binding_id"), qualified("b", "repository_binding_revision"),
		qualified("b", "execution_profile"), qualified("b", "workspace_disk_bytes"), qualified("b", "coding_agent_provider"),
		qualified("b", "coding_agent_mode"), qualified("b", "requested_model_id"), qualified("b", "revision"),
		qualified("b", "active"), qualified("b", "created_by_user_id"), qualified("b", "created_at_ms"), qualified("b", "updated_at_ms"),
	).Where(predicate).OrderBy(environmentBlueprintManagementOrder(input.Sort)...).Limit(input.Page.Size).Offset(input.Page.Offset()).Build()
}

func (repository *SQLRepository) ListEnvironmentManagement(
	ctx context.Context,
	input handlers.EnvironmentManagementQuery,
) (handlers.EnvironmentManagementPage, error) {
	if repository == nil || ctx == nil || input.Validate() != nil {
		return handlers.EnvironmentManagementPage{}, domain.ErrInvalid
	}
	predicate := environmentManagementPredicate(input)
	totalStatement, totalArguments, err := buildManagementCount(repository.renderer, environmentTable, "e", nil, predicate)
	if err != nil {
		return handlers.EnvironmentManagementPage{}, err
	}
	total, err := scanManagementCount(repository.database.QueryRowContext(ctx, totalStatement, totalArguments...))
	if err != nil {
		return handlers.EnvironmentManagementPage{}, err
	}
	statement, arguments, err := buildEnvironmentManagementSelect(repository.renderer, input, predicate)
	if err != nil {
		return handlers.EnvironmentManagementPage{}, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return handlers.EnvironmentManagementPage{}, err
	}
	defer rows.Close()
	items := make([]handlers.EnvironmentManagementItem, 0, input.Page.Size)
	for rows.Next() {
		var item handlers.EnvironmentManagementItem
		var version, createdAt, updatedAt int64
		if err := rows.Scan(
			&item.EnvironmentID, &item.OwnerUserID, &item.DisplayName, &item.BlueprintID, &version,
			&item.BlueprintRevision, &item.Revision, &item.Active, &createdAt, &updatedAt,
		); err != nil {
			return handlers.EnvironmentManagementPage{}, err
		}
		if version <= 0 || createdAt <= 0 || updatedAt <= 0 {
			return handlers.EnvironmentManagementPage{}, errors.New("environment management row is invalid")
		}
		item.BlueprintVersion = uint64(version)
		item.CreatedAt, item.UpdatedAt = time.UnixMilli(createdAt).UTC(), time.UnixMilli(updatedAt).UTC()
		if item.Validate() != nil {
			return handlers.EnvironmentManagementPage{}, errors.New("environment management row is invalid")
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return handlers.EnvironmentManagementPage{}, err
	}
	return handlers.EnvironmentManagementPage{Items: items, Page: input.Page, Total: total}, nil
}

func buildEnvironmentManagementSelect(
	renderer query.Renderer,
	input handlers.EnvironmentManagementQuery,
	predicate query.Predicate,
) (string, []any, error) {
	return query.NewSelectBuilder(renderer, environmentTable).Alias("e").Projections(
		qualified("e", "environment_id"), qualified("e", "owner_user_id"), qualified("e", "display_name"),
		qualified("e", "blueprint_id"), qualified("e", "blueprint_version"), qualified("e", "blueprint_revision"),
		qualified("e", "revision"), qualified("e", "active"), qualified("e", "created_at_ms"), qualified("e", "updated_at_ms"),
	).Where(predicate).OrderBy(environmentManagementOrder(input.Sort)...).Limit(input.Page.Size).Offset(input.Page.Offset()).Build()
}

func environmentBlueprintManagementPredicate(input handlers.EnvironmentBlueprintManagementQuery) query.Predicate {
	predicates := []query.Predicate{query.EqualValue(query.QualifiedColumn("b", "tenant_id"), input.TenantID)}
	if input.ExecutionProfile != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("b", "execution_profile"), input.ExecutionProfile))
	}
	if input.CodingAgentProvider != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("b", "coding_agent_provider"), input.CodingAgentProvider))
	}
	if input.Active != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("b", "active"), input.Active.Active()))
	}
	return query.And(predicates...)
}

func environmentManagementPredicate(input handlers.EnvironmentManagementQuery) query.Predicate {
	predicates := []query.Predicate{query.EqualValue(query.QualifiedColumn("e", "tenant_id"), input.TenantID)}
	if input.OwnerUserID != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("e", "owner_user_id"), input.OwnerUserID))
	}
	if input.BlueprintID != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("e", "blueprint_id"), input.BlueprintID))
	}
	if input.Active != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("e", "active"), input.Active.Active()))
	}
	return query.And(predicates...)
}

func environmentBlueprintManagementOrder(sort handlers.ManagementSort) []query.Order {
	column := map[string]string{
		"updated_at": "updated_at_ms", "created_at": "created_at_ms", "blueprint_id": "blueprint_id",
		"display_name": "display_name", "execution_profile": "execution_profile",
	}[sort.Field]
	return []query.Order{
		managementOrder(query.QualifiedColumn("b", column), sort.Direction),
		query.AscendingExpression(query.QualifiedColumn("b", "blueprint_id")),
		query.DescendingExpression(query.QualifiedColumn("b", "version")),
	}
}

func environmentManagementOrder(sort handlers.ManagementSort) []query.Order {
	column := map[string]string{
		"updated_at": "updated_at_ms", "created_at": "created_at_ms", "environment_id": "environment_id",
		"display_name": "display_name", "owner_user_id": "owner_user_id",
	}[sort.Field]
	return []query.Order{
		managementOrder(query.QualifiedColumn("e", column), sort.Direction),
		query.AscendingExpression(query.QualifiedColumn("e", "environment_id")),
	}
}

var _ handlers.ListEnvironmentBlueprintManagementCapabilities = (*SQLRepository)(nil)
var _ handlers.ListEnvironmentManagementCapabilities = (*SQLRepository)(nil)
