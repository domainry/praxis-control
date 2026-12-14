package composition

import (
	"context"
	"time"

	"github.com/domainry/praxis-control/internal/composition/runtimeconfiguration"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	runtimebinding "github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol"
)

type controlManagementApplication struct {
	repository *runtimebinding.SQLRepository
	policy     runtimeconfiguration.Config
}

func (application controlManagementApplication) ListRuntimes(ctx context.Context, query domain.RuntimeManagementQuery) (domain.RuntimeManagementPage, error) {
	return handlers.ListRuntimeManagement(ctx, application.repository, query)
}

func (application controlManagementApplication) ListWorkspaces(ctx context.Context, query domain.WorkspaceManagementQuery) (domain.WorkspaceManagementPage, error) {
	return handlers.ListWorkspaceManagement(ctx, application.repository, query)
}

func (application controlManagementApplication) ListInfrastructureStatus(ctx context.Context, query domain.InfrastructureStatusQuery, runtimeGatewayConfigured bool, now time.Time) (domain.InfrastructureStatusPage, error) {
	return handlers.ListInfrastructureStatus(ctx, application.repository, query, runtimeGatewayConfigured, now)
}

func (application controlManagementApplication) ListGitConnections(ctx context.Context, query domain.GitConnectionManagementQuery) (domain.GitConnectionManagementPage, error) {
	return handlers.ListGitConnectionManagement(ctx, application.repository, query)
}

func (application controlManagementApplication) ListRepositoryBindings(ctx context.Context, query domain.RepositoryBindingManagementQuery) (domain.RepositoryBindingManagementPage, error) {
	return handlers.ListRepositoryBindingManagement(ctx, application.repository, query)
}

func (application controlManagementApplication) ListEnvironmentBlueprints(ctx context.Context, query domain.EnvironmentBlueprintManagementQuery) (domain.EnvironmentBlueprintManagementPage, error) {
	return handlers.ListEnvironmentBlueprintManagement(ctx, application.repository, query)
}

func (application controlManagementApplication) ListEnvironments(ctx context.Context, query domain.EnvironmentManagementQuery) (domain.EnvironmentManagementPage, error) {
	return handlers.ListEnvironmentManagement(ctx, application.repository, query)
}

func (application controlManagementApplication) ListSessionLocators(ctx context.Context, query domain.SessionLocatorQuery) (domain.SessionLocatorPage, error) {
	return handlers.ListSessionLocator(ctx, application.repository, query)
}

func (application controlManagementApplication) CreateGitConnection(ctx context.Context, request domain.CreateGitConnectionRequest) (domain.GitProviderConnection, bool, error) {
	return handlers.CreateGitConnection(ctx, application.repository, request)
}

func (application controlManagementApplication) CreateRepositoryBinding(ctx context.Context, request domain.CreateRepositoryBindingRequest) (domain.RepositoryBinding, bool, error) {
	return handlers.CreateRepositoryBindingResource(ctx, application.repository, request)
}

func (application controlManagementApplication) CreateEnvironmentBlueprint(ctx context.Context, request domain.CreateEnvironmentBlueprintRequest) (domain.EnvironmentBlueprint, bool, error) {
	return handlers.CreateEnvironmentBlueprint(ctx, application.repository, application.policy, request)
}

func (application controlManagementApplication) CreateEnvironment(ctx context.Context, request domain.CreateEnvironmentRequest) (domain.Environment, bool, error) {
	return handlers.CreateEnvironment(ctx, application.repository, application.policy, request)
}

func (application controlManagementApplication) GetManagedToolPolicy(ctx context.Context, tenantID string, now time.Time) (domain.ToolPolicy, error) {
	return handlers.GetManagedToolPolicy(ctx, application.repository, fixedClock{now: now}, tenantID)
}

func (application controlManagementApplication) PutManagedToolPolicy(ctx context.Context, request domain.PutManagedToolPolicyInput, now time.Time) (domain.ToolPolicy, bool, error) {
	return handlers.PutManagedToolPolicy(ctx, application.repository, fixedClock{now: now}, request)
}

type fixedClock struct{ now time.Time }

func (clock fixedClock) Now() time.Time { return clock.now }
