package runtimecontrol

import (
	"context"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func (repository *SQLRepository) ListGitConnectionManagement(
	ctx context.Context,
	input handlers.GitConnectionManagementQuery,
) (handlers.GitConnectionManagementPage, error) {
	if repository == nil || ctx == nil || input.Validate() != nil {
		return handlers.GitConnectionManagementPage{}, domain.ErrInvalid
	}
	predicate := gitConnectionManagementPredicate(input)
	totalStatement, totalArguments, err := buildManagementCount(repository.renderer, gitConnectionTable, "c", nil, predicate)
	if err != nil {
		return handlers.GitConnectionManagementPage{}, err
	}
	total, err := scanManagementCount(repository.database.QueryRowContext(ctx, totalStatement, totalArguments...))
	if err != nil {
		return handlers.GitConnectionManagementPage{}, err
	}
	statement, arguments, err := buildGitConnectionManagementSelect(repository.renderer, input, predicate)
	if err != nil {
		return handlers.GitConnectionManagementPage{}, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return handlers.GitConnectionManagementPage{}, err
	}
	defer rows.Close()
	items := make([]handlers.GitConnectionManagementItem, 0, input.Page.Size)
	for rows.Next() {
		var item handlers.GitConnectionManagementItem
		var provider, credentialConfigured string
		var createdAt, updatedAt int64
		if err := rows.Scan(
			&item.ConnectionID, &provider, &item.UpstreamOrigin, &credentialConfigured, &item.Revision, &item.Active, &createdAt, &updatedAt,
		); err != nil {
			return handlers.GitConnectionManagementPage{}, err
		}
		item.CredentialConfigured = credentialConfigured == "1"
		if createdAt <= 0 || updatedAt <= 0 {
			return handlers.GitConnectionManagementPage{}, errors.New("git connection management row is invalid")
		}
		item.Provider = domain.GitProvider(provider)
		item.CreatedAt, item.UpdatedAt = time.UnixMilli(createdAt).UTC(), time.UnixMilli(updatedAt).UTC()
		if item.Validate() != nil {
			return handlers.GitConnectionManagementPage{}, errors.New("git connection management row is invalid")
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return handlers.GitConnectionManagementPage{}, err
	}
	return handlers.GitConnectionManagementPage{Items: items, Page: input.Page, Total: total}, nil
}

func buildGitConnectionManagementSelect(renderer query.Renderer, input handlers.GitConnectionManagementQuery, predicate query.Predicate) (string, []any, error) {
	return query.NewSelectBuilder(renderer, gitConnectionTable).Alias("c").Projections(
		qualified("c", "connection_id"), qualified("c", "provider"), qualified("c", "upstream_origin"),
		query.ProjectAs(query.CaseWhen(query.And(
			query.NotEqualValue(query.QualifiedColumn("c", "credential_secret_id"), ""),
			query.NotEqualValue(query.QualifiedColumn("c", "credential_grant_id"), ""),
		), "1").Else("0"), "credential_configured"),
		qualified("c", "revision"), qualified("c", "active"), qualified("c", "created_at_ms"), qualified("c", "updated_at_ms"),
	).Where(predicate).OrderBy(gitConnectionManagementOrder(input.Sort)...).Limit(input.Page.Size).Offset(input.Page.Offset()).Build()
}

func (repository *SQLRepository) ListRepositoryBindingManagement(
	ctx context.Context,
	input handlers.RepositoryBindingManagementQuery,
) (handlers.RepositoryBindingManagementPage, error) {
	if repository == nil || ctx == nil || input.Validate() != nil {
		return handlers.RepositoryBindingManagementPage{}, domain.ErrInvalid
	}
	predicate := repositoryBindingManagementPredicate(input)
	totalStatement, totalArguments, err := buildManagementCount(repository.renderer, repositoryBindingTable, "b", nil, predicate)
	if err != nil {
		return handlers.RepositoryBindingManagementPage{}, err
	}
	total, err := scanManagementCount(repository.database.QueryRowContext(ctx, totalStatement, totalArguments...))
	if err != nil {
		return handlers.RepositoryBindingManagementPage{}, err
	}
	statement, arguments, err := buildRepositoryBindingManagementSelect(repository.renderer, input, predicate)
	if err != nil {
		return handlers.RepositoryBindingManagementPage{}, err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return handlers.RepositoryBindingManagementPage{}, err
	}
	defer rows.Close()
	items := make([]handlers.RepositoryBindingManagementItem, 0, input.Page.Size)
	for rows.Next() {
		var item handlers.RepositoryBindingManagementItem
		var access string
		var createdAt, updatedAt int64
		if err := rows.Scan(
			&item.RepositoryBindingID, &item.ConnectionID, &item.RepositoryPath, &item.DefaultBranch, &access, &item.Revision,
			&item.Active, &createdAt, &updatedAt,
		); err != nil {
			return handlers.RepositoryBindingManagementPage{}, err
		}
		if createdAt <= 0 || updatedAt <= 0 {
			return handlers.RepositoryBindingManagementPage{}, errors.New("repository binding management row is invalid")
		}
		item.Access = domain.RepositoryAccess(access)
		item.CreatedAt, item.UpdatedAt = time.UnixMilli(createdAt).UTC(), time.UnixMilli(updatedAt).UTC()
		if item.Validate() != nil {
			return handlers.RepositoryBindingManagementPage{}, errors.New("repository binding management row is invalid")
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return handlers.RepositoryBindingManagementPage{}, err
	}
	return handlers.RepositoryBindingManagementPage{Items: items, Page: input.Page, Total: total}, nil
}

func buildRepositoryBindingManagementSelect(renderer query.Renderer, input handlers.RepositoryBindingManagementQuery, predicate query.Predicate) (string, []any, error) {
	return query.NewSelectBuilder(renderer, repositoryBindingTable).Alias("b").Projections(
		qualified("b", "repository_binding_id"), qualified("b", "connection_id"), qualified("b", "repository_path"),
		qualified("b", "default_branch"), qualified("b", "access"), qualified("b", "revision"), qualified("b", "active"),
		qualified("b", "created_at_ms"), qualified("b", "updated_at_ms"),
	).Where(predicate).OrderBy(repositoryBindingManagementOrder(input.Sort)...).Limit(input.Page.Size).Offset(input.Page.Offset()).Build()
}

func gitConnectionManagementPredicate(input handlers.GitConnectionManagementQuery) query.Predicate {
	predicates := []query.Predicate{query.EqualValue(query.QualifiedColumn("c", "tenant_id"), input.TenantID), query.EqualValue(query.QualifiedColumn("c", "deleted"), false)}
	if input.Provider != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("c", "provider"), string(input.Provider)))
	}
	if input.Active != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("c", "active"), input.Active.Active()))
	}
	return query.And(predicates...)
}

func repositoryBindingManagementPredicate(input handlers.RepositoryBindingManagementQuery) query.Predicate {
	predicates := []query.Predicate{query.EqualValue(query.QualifiedColumn("b", "tenant_id"), input.TenantID)}
	if input.ConnectionID != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("b", "connection_id"), input.ConnectionID))
	}
	if input.Access != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("b", "access"), string(input.Access)))
	}
	if input.Active != "" {
		predicates = append(predicates, query.EqualValue(query.QualifiedColumn("b", "active"), input.Active.Active()))
	}
	return query.And(predicates...)
}

func gitConnectionManagementOrder(sort handlers.ManagementSort) []query.Order {
	column := map[string]string{
		"updated_at": "updated_at_ms", "created_at": "created_at_ms", "connection_id": "connection_id", "provider": "provider",
	}[sort.Field]
	return []query.Order{
		managementOrder(query.QualifiedColumn("c", column), sort.Direction),
		query.AscendingExpression(query.QualifiedColumn("c", "connection_id")),
	}
}

func repositoryBindingManagementOrder(sort handlers.ManagementSort) []query.Order {
	column := map[string]string{
		"updated_at": "updated_at_ms", "created_at": "created_at_ms", "repository_binding_id": "repository_binding_id",
		"repository_path": "repository_path", "access": "access",
	}[sort.Field]
	return []query.Order{
		managementOrder(query.QualifiedColumn("b", column), sort.Direction),
		query.AscendingExpression(query.QualifiedColumn("b", "repository_binding_id")),
	}
}

var _ handlers.ListGitConnectionManagementCapabilities = (*SQLRepository)(nil)
var _ handlers.ListRepositoryBindingManagementCapabilities = (*SQLRepository)(nil)
