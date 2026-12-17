package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func (repository *SQLRepository) VerifyWorkspaceOwnership(
	ctx context.Context,
	tenantID string,
	userID string,
	workspaceID domain.WorkspaceID,
) error {
	if repository == nil || ctx == nil || !validTenant(tenantID) || !validTenant(userID) || workspaceID.Validate() != nil {
		return domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, workspaceTable).Alias("w").Projections(
		qualified("w", "workspace_id"),
	).Join(ownerWorkspaceJoin("w", "o")).Where(query.And(
		query.EqualValue(query.QualifiedColumn("w", "tenant_id"), tenantID),
		query.EqualValue(query.QualifiedColumn("w", "workspace_id"), string(workspaceID)),
		query.EqualValue(query.QualifiedColumn("o", "user_id"), userID),
		query.NotEqualValue(query.QualifiedColumn("w", "desired_state"), string(domain.WorkspaceDesiredDeleted)),
		query.NotEqualValue(query.QualifiedColumn("w", "state"), string(domain.WorkspaceDeleting)),
	)).Limit(2).Build()
	if err != nil {
		return err
	}
	rows, err := repository.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return err
	}
	defer rows.Close()
	if !rows.Next() {
		if err := rows.Err(); err != nil {
			return err
		}
		return domain.ErrNotFound
	}
	var storedWorkspaceID string
	if err := rows.Scan(&storedWorkspaceID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return domain.ErrNotFound
		}
		return err
	}
	if storedWorkspaceID != string(workspaceID) || rows.Next() {
		return domain.ErrObservationDrift
	}
	if err := rows.Err(); err != nil {
		return err
	}
	return repository.authorizeWorkspaceGit(ctx, tenantID, userID, workspaceID)
}

var _ handlers.VerifyWorkspaceOwnershipCapabilities = (*SQLRepository)(nil)

func (repository *SQLRepository) authorizeWorkspaceGit(ctx context.Context, tenantID, userID string, workspaceID domain.WorkspaceID) error {
	p, err := repository.projectState(ctx, tenantID)
	if err != nil {
		return err
	}
	if p.Departed(userID) {
		return domain.ErrNotFound
	}
	if repository.AuthorizeGit == nil && len(p.Packages) == 0 {
		return nil
	}
	item, err := repository.GetWorkspaceForUser(ctx, tenantID, userID, workspaceID)
	if err != nil {
		return err
	}
	if item.Spec.RepositoryBindingID == "" {
		return nil
	}
	_, err = repository.WorkspaceBindingForUser(ctx, tenantID, userID, item.Spec.RepositoryBindingID)
	return err
}
