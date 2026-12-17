package runtimecontrol

import (
	"context"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

var environmentManagementTestNow = time.Date(2026, 12, 11, 12, 0, 0, 0, time.UTC)

func TestCreateEnvironmentBlueprintPinsRepositoryRevisionAndPrincipal(t *testing.T) {
	binding, err := domain.NewRepositoryBinding("tenant-a", "binding-a", "connection-a", "acme/repository", "main", domain.RepositoryReadOnly, true)
	if err != nil {
		t.Fatal(err)
	}
	capabilities := &environmentManagementStub{binding: binding}
	value, replayed, err := CreateEnvironmentBlueprint(context.Background(), capabilities, workspacePolicyStub{}, CreateEnvironmentBlueprintRequest{
		Principal:   EnvironmentManagementPrincipal{TenantID: "tenant-a", UserID: "user-a", AuthorizationRevision: "revision-a"},
		BlueprintID: "blueprint-a", Version: 1, DisplayName: "Standard", RepositoryBindingID: "binding-a",
		ExecutionProfile: "standard", WorkspaceDiskBytes: 1 << 30, CodingAgentProvider: "codex-acp",
		CodingAgentMode: domain.CodingAgentSmartApprove, IdempotencyKey: "blueprint-create-a", EventID: "event-a", OccurredAt: environmentManagementTestNow,
	})
	if err != nil || replayed {
		t.Fatalf("replayed=%v error=%v", replayed, err)
	}
	if value.TenantID != "tenant-a" || value.CreatedByUserID != "user-a" || value.RepositoryBindingRevision != binding.Revision ||
		capabilities.blueprintMutation.AuthorizationRevision != "revision-a" {
		t.Fatalf("blueprint=%+v mutation=%+v", value, capabilities.blueprintMutation)
	}
}

func TestCreateEnvironmentDerivesOwnerAndRejectsBlueprintDependencyDrift(t *testing.T) {
	binding, err := domain.NewRepositoryBinding("tenant-a", "binding-a", "connection-a", "acme/repository", "main", domain.RepositoryReadOnly, true)
	if err != nil {
		t.Fatal(err)
	}
	blueprint, err := domain.NewEnvironmentBlueprint(
		"tenant-a", "blueprint-a", 2, "Standard", "binding-a", binding.Revision, "standard", 1<<30,
		"codex-acp", domain.CodingAgentSmartApprove, "", "admin-a", true, environmentManagementTestNow,
	)
	if err != nil {
		t.Fatal(err)
	}
	capabilities := &environmentManagementStub{binding: binding, blueprint: blueprint}
	value, replayed, err := CreateEnvironment(context.Background(), capabilities, workspacePolicyStub{}, CreateEnvironmentRequest{
		Principal:     EnvironmentManagementPrincipal{TenantID: "tenant-a", UserID: "user-a", AuthorizationRevision: "revision-a"},
		EnvironmentID: "environment-a", DisplayName: "Primary", BlueprintID: "blueprint-a", BlueprintVersion: 2,
		IdempotencyKey: "environment-create-a", EventID: "event-a", OccurredAt: environmentManagementTestNow,
	})
	if err != nil || replayed || value.OwnerUserID != "user-a" || capabilities.environment.OwnerUserID != "user-a" {
		t.Fatalf("environment=%+v replayed=%v error=%v", value, replayed, err)
	}

	capabilities.binding.Revision = "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
	if _, _, err := CreateEnvironment(context.Background(), capabilities, workspacePolicyStub{}, CreateEnvironmentRequest{
		Principal:     EnvironmentManagementPrincipal{TenantID: "tenant-a", UserID: "user-a", AuthorizationRevision: "revision-a"},
		EnvironmentID: "environment-b", DisplayName: "Drift", BlueprintID: "blueprint-a", BlueprintVersion: 2,
		IdempotencyKey: "environment-create-b", EventID: "event-b", OccurredAt: environmentManagementTestNow,
	}); err == nil {
		t.Fatal("environment accepted a repository binding revision drift")
	}
}

type environmentManagementStub struct {
	binding             domain.RepositoryBinding
	blueprint           domain.EnvironmentBlueprint
	blueprintMutation   EnvironmentMutation
	environment         domain.Environment
	environmentMutation EnvironmentMutation
}

func (stub *environmentManagementStub) WorkspaceBindingForUser(context.Context, string, string, string) (domain.RepositoryBinding, error) {
	return stub.binding, nil
}

func (stub *environmentManagementStub) EnvironmentBlueprint(context.Context, string, string, uint64) (domain.EnvironmentBlueprint, error) {
	return stub.blueprint, nil
}

func (stub *environmentManagementStub) CreateEnvironmentBlueprint(
	_ context.Context,
	value domain.EnvironmentBlueprint,
	mutation EnvironmentMutation,
) (domain.EnvironmentBlueprint, bool, error) {
	stub.blueprint, stub.blueprintMutation = value, mutation
	return value, false, nil
}

func (stub *environmentManagementStub) CreateEnvironment(
	_ context.Context,
	value domain.Environment,
	mutation EnvironmentMutation,
) (domain.Environment, bool, error) {
	stub.environment, stub.environmentMutation = value, mutation
	return value, false, nil
}
