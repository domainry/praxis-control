package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"time"

	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

type environmentManagementCommand struct {
	AuthorizationRevision string
	Operation             string
	ResourceID            string
	RequestDigest         string
	ResourceRevision      string
}

func (repository *SQLRepository) EnvironmentBlueprint(
	ctx context.Context,
	tenantID string,
	blueprintID string,
	version uint64,
) (domain.EnvironmentBlueprint, error) {
	if repository == nil || ctx == nil || !handlers.ValidTenantID(tenantID) || !handlers.ValidScopeIdentifier(blueprintID) || version == 0 {
		return domain.EnvironmentBlueprint{}, domain.ErrInvalid
	}
	return repository.loadEnvironmentBlueprint(ctx, repository.database, tenantID, blueprintID, version)
}

func (repository *SQLRepository) EnvironmentForUser(
	ctx context.Context,
	tenantID string,
	userID string,
	environmentID string,
) (domain.Environment, domain.EnvironmentBlueprint, error) {
	if repository == nil || ctx == nil || !handlers.ValidTenantID(tenantID) || !handlers.ValidScopeIdentifier(userID) ||
		!handlers.ValidScopeIdentifier(environmentID) {
		return domain.Environment{}, domain.EnvironmentBlueprint{}, domain.ErrInvalid
	}
	environment, err := repository.loadEnvironmentForUser(ctx, repository.database, tenantID, userID, environmentID)
	if err != nil {
		return domain.Environment{}, domain.EnvironmentBlueprint{}, err
	}
	blueprint, err := repository.loadEnvironmentBlueprint(
		ctx, repository.database, tenantID, environment.BlueprintID, environment.BlueprintVersion,
	)
	if err != nil {
		return domain.Environment{}, domain.EnvironmentBlueprint{}, err
	}
	if environment.BlueprintRevision != blueprint.Revision {
		return domain.Environment{}, domain.EnvironmentBlueprint{}, domain.ErrObservationDrift
	}
	return environment, blueprint, nil
}

func (repository *SQLRepository) CreateEnvironmentBlueprint(
	ctx context.Context,
	value domain.EnvironmentBlueprint,
	mutation handlers.EnvironmentMutation,
) (domain.EnvironmentBlueprint, bool, error) {
	if repository == nil || ctx == nil || value.Validate() != nil || mutation.Validate() != nil ||
		value.TenantID != mutation.TenantID || value.BlueprintID != mutation.ResourceID ||
		value.Revision != mutation.ResourceRevision || mutation.Operation != "environment_blueprint.created" {
		return domain.EnvironmentBlueprint{}, false, domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return domain.EnvironmentBlueprint{}, false, err
	}
	defer transaction.Rollback(ctx)
	replayed, err := repository.environmentCommandReplay(ctx, transaction, mutation)
	if err != nil {
		return domain.EnvironmentBlueprint{}, false, err
	}
	if replayed {
		existing, loadErr := repository.loadEnvironmentBlueprint(ctx, transaction, value.TenantID, value.BlueprintID, value.Version)
		return existing, true, loadErr
	}
	binding, err := repository.loadRepositoryBinding(ctx, transaction, value.TenantID, value.RepositoryBindingID)
	if err != nil || !binding.Active || binding.Revision != value.RepositoryBindingRevision {
		if errors.Is(err, domain.ErrNotFound) || err == nil {
			return domain.EnvironmentBlueprint{}, false, domain.ErrConflict
		}
		return domain.EnvironmentBlueprint{}, false, err
	}
	connection, err := repository.loadGitProviderConnection(ctx, transaction, value.TenantID, binding.ConnectionID)
	if err != nil || !connection.Active {
		if errors.Is(err, domain.ErrNotFound) || err == nil {
			return domain.EnvironmentBlueprint{}, false, domain.ErrConflict
		}
		return domain.EnvironmentBlueprint{}, false, err
	}
	statement, arguments, err := query.NewInsertBuilder(repository.renderer, environmentBlueprintTable).Columns(
		"tenant_id", "blueprint_id", "version", "display_name", "repository_binding_id", "repository_binding_revision",
		"execution_profile", "workspace_disk_bytes", "coding_agent_provider", "coding_agent_mode", "requested_model_id",
		"revision", "active", "created_by_user_id", "created_at_ms", "updated_at_ms",
	).Values(
		value.TenantID, value.BlueprintID, value.Version, value.DisplayName, value.RepositoryBindingID, value.RepositoryBindingRevision,
		value.ExecutionProfile, value.WorkspaceDiskBytes, value.CodingAgentProvider, string(value.CodingAgentMode), value.RequestedModelID,
		value.Revision, value.Active, value.CreatedByUserID, value.CreatedAt.UnixMilli(), value.UpdatedAt.UnixMilli(),
	).Build()
	if err != nil {
		return domain.EnvironmentBlueprint{}, false, err
	}
	if _, err := transaction.ExecContext(ctx, statement, arguments...); err != nil {
		if repository.profile.ClassifyError(err) == ormdriver.ErrorConstraintViolation {
			return domain.EnvironmentBlueprint{}, false, domain.ErrConflict
		}
		return domain.EnvironmentBlueprint{}, false, err
	}
	if err := repository.insertEnvironmentMutation(ctx, transaction, mutation); err != nil {
		return domain.EnvironmentBlueprint{}, false, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.EnvironmentBlueprint{}, false, err
	}
	return value, false, nil
}

func (repository *SQLRepository) CreateEnvironment(
	ctx context.Context,
	value domain.Environment,
	mutation handlers.EnvironmentMutation,
) (domain.Environment, bool, error) {
	if repository == nil || ctx == nil || value.Validate() != nil || mutation.Validate() != nil ||
		value.TenantID != mutation.TenantID || value.OwnerUserID != mutation.UserID || value.EnvironmentID != mutation.ResourceID ||
		value.Revision != mutation.ResourceRevision || mutation.Operation != "environment.created" {
		return domain.Environment{}, false, domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return domain.Environment{}, false, err
	}
	defer transaction.Rollback(ctx)
	replayed, err := repository.environmentCommandReplay(ctx, transaction, mutation)
	if err != nil {
		return domain.Environment{}, false, err
	}
	if replayed {
		existing, loadErr := repository.loadEnvironmentForUser(ctx, transaction, value.TenantID, value.OwnerUserID, value.EnvironmentID)
		return existing, true, loadErr
	}
	blueprint, err := repository.loadEnvironmentBlueprint(ctx, transaction, value.TenantID, value.BlueprintID, value.BlueprintVersion)
	if err != nil || !blueprint.Active || blueprint.Revision != value.BlueprintRevision {
		if errors.Is(err, domain.ErrNotFound) || err == nil {
			return domain.Environment{}, false, domain.ErrConflict
		}
		return domain.Environment{}, false, err
	}
	binding, err := repository.loadRepositoryBinding(ctx, transaction, value.TenantID, blueprint.RepositoryBindingID)
	if err != nil || !binding.Active || binding.Revision != blueprint.RepositoryBindingRevision {
		if errors.Is(err, domain.ErrNotFound) || err == nil {
			return domain.Environment{}, false, domain.ErrConflict
		}
		return domain.Environment{}, false, err
	}
	connection, err := repository.loadGitProviderConnection(ctx, transaction, value.TenantID, binding.ConnectionID)
	if err != nil || !connection.Active {
		if errors.Is(err, domain.ErrNotFound) || err == nil {
			return domain.Environment{}, false, domain.ErrConflict
		}
		return domain.Environment{}, false, err
	}
	statement, arguments, err := query.NewInsertBuilder(repository.renderer, environmentTable).Columns(
		"tenant_id", "environment_id", "owner_user_id", "display_name", "blueprint_id", "blueprint_version",
		"blueprint_revision", "revision", "active", "created_at_ms", "updated_at_ms",
	).Values(
		value.TenantID, value.EnvironmentID, value.OwnerUserID, value.DisplayName, value.BlueprintID, value.BlueprintVersion,
		value.BlueprintRevision, value.Revision, value.Active, value.CreatedAt.UnixMilli(), value.UpdatedAt.UnixMilli(),
	).Build()
	if err != nil {
		return domain.Environment{}, false, err
	}
	if _, err := transaction.ExecContext(ctx, statement, arguments...); err != nil {
		if repository.profile.ClassifyError(err) == ormdriver.ErrorConstraintViolation {
			return domain.Environment{}, false, domain.ErrConflict
		}
		return domain.Environment{}, false, err
	}
	if err := repository.insertEnvironmentMutation(ctx, transaction, mutation); err != nil {
		return domain.Environment{}, false, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.Environment{}, false, err
	}
	return value, false, nil
}

func (repository *SQLRepository) environmentCommandReplay(
	ctx context.Context,
	database sqlhost.DBTX,
	mutation handlers.EnvironmentMutation,
) (bool, error) {
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, environmentCommandTable).
		Columns("authorization_revision", "operation", "resource_id", "request_digest", "resource_revision").Where(query.And(
		query.Equal("tenant_id", mutation.TenantID), query.Equal("user_id", mutation.UserID), query.Equal("command_id", mutation.IdempotencyKey),
	)).Build()
	if err != nil {
		return false, err
	}
	var existing environmentManagementCommand
	err = database.QueryRowContext(ctx, statement, arguments...).Scan(
		&existing.AuthorizationRevision, &existing.Operation, &existing.ResourceID, &existing.RequestDigest, &existing.ResourceRevision,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	if existing.AuthorizationRevision != mutation.AuthorizationRevision || existing.Operation != mutation.Operation ||
		existing.ResourceID != mutation.ResourceID || existing.RequestDigest != mutation.RequestDigest ||
		existing.ResourceRevision != mutation.ResourceRevision {
		return false, domain.ErrIdempotencyConflict
	}
	return true, nil
}

func (repository *SQLRepository) insertEnvironmentMutation(
	ctx context.Context,
	database sqlhost.DBTX,
	mutation handlers.EnvironmentMutation,
) error {
	statement, arguments, err := query.NewInsertBuilder(repository.renderer, environmentCommandTable).Columns(
		"tenant_id", "user_id", "authorization_revision", "command_id", "operation", "resource_id", "request_digest", "resource_revision", "traceparent", "created_at_ms",
	).Values(
		mutation.TenantID, mutation.UserID, mutation.AuthorizationRevision, mutation.IdempotencyKey, mutation.Operation,
		mutation.ResourceID, mutation.RequestDigest, mutation.ResourceRevision, extractValidatedTraceparent(ctx), mutation.OccurredAt.UnixMilli(),
	).Build()
	if err != nil {
		return err
	}
	if _, err := database.ExecContext(ctx, statement, arguments...); err != nil {
		return err
	}
	statement, arguments, err = query.NewInsertBuilder(repository.renderer, environmentAuditTable).Columns(
		"event_id", "tenant_id", "user_id", "authorization_revision", "operation", "resource_id", "resource_revision", "occurred_at_ms",
	).Values(
		mutation.EventID, mutation.TenantID, mutation.UserID, mutation.AuthorizationRevision, mutation.Operation,
		mutation.ResourceID, mutation.ResourceRevision, mutation.OccurredAt.UnixMilli(),
	).Build()
	if err != nil {
		return err
	}
	_, err = database.ExecContext(ctx, statement, arguments...)
	return err
}

func (repository *SQLRepository) loadEnvironmentBlueprint(
	ctx context.Context,
	database sqlhost.DBTX,
	tenantID string,
	blueprintID string,
	version uint64,
) (domain.EnvironmentBlueprint, error) {
	statement, arguments, err := buildEnvironmentBlueprintLookupQuery(repository.renderer, tenantID, blueprintID, version)
	if err != nil {
		return domain.EnvironmentBlueprint{}, err
	}
	var value domain.EnvironmentBlueprint
	var storedVersion, diskBytes, createdAt, updatedAt int64
	var mode string
	err = database.QueryRowContext(ctx, statement, arguments...).Scan(
		&value.TenantID, &value.BlueprintID, &storedVersion, &value.DisplayName, &value.RepositoryBindingID,
		&value.RepositoryBindingRevision, &value.ExecutionProfile, &diskBytes, &value.CodingAgentProvider, &mode,
		&value.RequestedModelID, &value.Revision, &value.Active, &value.CreatedByUserID, &createdAt, &updatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.EnvironmentBlueprint{}, domain.ErrNotFound
	}
	if err != nil {
		return domain.EnvironmentBlueprint{}, err
	}
	if storedVersion <= 0 || diskBytes <= 0 || createdAt <= 0 || updatedAt <= 0 {
		return domain.EnvironmentBlueprint{}, domain.ErrObservationDrift
	}
	value.Version, value.WorkspaceDiskBytes = uint64(storedVersion), uint64(diskBytes)
	value.CodingAgentMode = domain.CodingAgentMode(mode)
	value.CreatedAt, value.UpdatedAt = time.UnixMilli(createdAt).UTC(), time.UnixMilli(updatedAt).UTC()
	if value.Validate() != nil || value.TenantID != tenantID || value.BlueprintID != blueprintID || value.Version != version {
		return domain.EnvironmentBlueprint{}, domain.ErrObservationDrift
	}
	return value, nil
}

func buildEnvironmentBlueprintLookupQuery(
	renderer query.Renderer,
	tenantID string,
	blueprintID string,
	version uint64,
) (string, []any, error) {
	return query.NewSelectBuilder(renderer, environmentBlueprintTable).Columns(
		"tenant_id", "blueprint_id", "version", "display_name", "repository_binding_id", "repository_binding_revision",
		"execution_profile", "workspace_disk_bytes", "coding_agent_provider", "coding_agent_mode", "requested_model_id",
		"revision", "active", "created_by_user_id", "created_at_ms", "updated_at_ms",
	).Where(query.And(
		query.Equal("tenant_id", tenantID), query.Equal("blueprint_id", blueprintID), query.Equal("version", version),
	)).Build()
}

func (repository *SQLRepository) loadEnvironmentForUser(
	ctx context.Context,
	database sqlhost.DBTX,
	tenantID string,
	userID string,
	environmentID string,
) (domain.Environment, error) {
	statement, arguments, err := buildEnvironmentForUserQuery(repository.renderer, tenantID, userID, environmentID)
	if err != nil {
		return domain.Environment{}, err
	}
	var value domain.Environment
	var version, createdAt, updatedAt int64
	err = database.QueryRowContext(ctx, statement, arguments...).Scan(
		&value.TenantID, &value.EnvironmentID, &value.OwnerUserID, &value.DisplayName, &value.BlueprintID, &version,
		&value.BlueprintRevision, &value.Revision, &value.Active, &createdAt, &updatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.Environment{}, domain.ErrNotFound
	}
	if err != nil {
		return domain.Environment{}, err
	}
	if version <= 0 || createdAt <= 0 || updatedAt <= 0 {
		return domain.Environment{}, domain.ErrObservationDrift
	}
	value.BlueprintVersion = uint64(version)
	value.CreatedAt, value.UpdatedAt = time.UnixMilli(createdAt).UTC(), time.UnixMilli(updatedAt).UTC()
	if value.Validate() != nil || value.TenantID != tenantID || value.OwnerUserID != userID || value.EnvironmentID != environmentID {
		return domain.Environment{}, domain.ErrObservationDrift
	}
	return value, nil
}

func buildEnvironmentForUserQuery(
	renderer query.Renderer,
	tenantID string,
	userID string,
	environmentID string,
) (string, []any, error) {
	return query.NewSelectBuilder(renderer, environmentTable).Columns(
		"tenant_id", "environment_id", "owner_user_id", "display_name", "blueprint_id", "blueprint_version",
		"blueprint_revision", "revision", "active", "created_at_ms", "updated_at_ms",
	).Where(query.And(
		query.Equal("tenant_id", tenantID), query.Equal("owner_user_id", userID), query.Equal("environment_id", environmentID),
	)).Build()
}

var _ handlers.CreateEnvironmentBlueprintCapabilities = (*SQLRepository)(nil)
var _ handlers.CreateEnvironmentCapabilities = (*SQLRepository)(nil)
