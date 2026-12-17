package runtimecontrol

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestWorkspaceCreateRejectsClientPlacementBeforeRepositoryAccess(t *testing.T) {
	repository := &workspaceRepositoryStub{}
	command := validCreateWorkspaceCommand("create-a", "workspace-a")
	command.PreferredNodeID = "node-attacker"

	if _, err := executeWorkspaceCommandTest(t.Context(), repository, command); !errors.Is(err, domain.ErrInvalid) {
		t.Fatalf("error=%v", err)
	}
	if repository.calls != 0 {
		t.Fatalf("repository calls=%d", repository.calls)
	}
}

func TestRuntimeWorkspacePolicyContainsOnlyCredentialFreeRepositoryRoute(t *testing.T) {
	binding, err := domain.NewRepositoryBinding(
		"tenant-a", "repository-a", "connection-a", "domainry/praxis-code.git", "main", domain.RepositoryReadOnly, true,
	)
	if err != nil {
		t.Fatal(err)
	}
	repository := &workspaceRepositoryStub{binding: binding}
	workspace, err := domain.NewWorkspace("tenant-a", "workspace-a", "owner-a", domain.WorkspaceSpec{
		DisplayName: "Workspace", CodingAgentProvider: "codex-acp", CodingAgentMode: domain.CodingAgentSmartApprove,
		ExecutionProfile: "standard", WorkspaceDiskBytes: 1 << 30, RepositoryBindingID: "repository-a",
	}, "create-a", workspaceCommandTestNow)
	if err != nil {
		t.Fatal(err)
	}
	command, err := runtimeWorkspaceCommand(t.Context(), repository, workspacePolicyStub{}, workspace, "user-a")
	if err != nil {
		t.Fatal(err)
	}
	encoded, err := json.Marshal(command)
	if err != nil {
		t.Fatal(err)
	}
	text := string(encoded)
	for _, required := range []string{"https://git.example.com", "repository-a", binding.Revision, "read_only"} {
		if !strings.Contains(text, required) {
			t.Fatalf("route missing %q: %s", required, text)
		}
	}
	for _, forbidden := range []string{"connection-a", "domainry/praxis-code.git", "secret", "grant", "github.com"} {
		if strings.Contains(text, forbidden) {
			t.Fatalf("route leaked %q: %s", forbidden, text)
		}
	}
}

func TestWorkspaceCreateIdempotencyConflictCannotReserveRuntime(t *testing.T) {
	command := validCreateWorkspaceCommand("create-a", "workspace-a")
	repository := &workspaceRepositoryStub{
		commandFound: true,
		command: domain.WorkspaceCommandRecord{
			TenantID: "tenant-a", UserID: "user-a", CommandID: "create-a", WorkspaceID: "workspace-other",
			Kind: domain.WorkspaceCommandCreate, RequestDigest: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
			ObservedState: domain.WorkspacePending, CreatedAt: workspaceCommandTestNow, UpdatedAt: workspaceCommandTestNow,
		},
	}
	if _, err := executeWorkspaceCommandTest(t.Context(), repository, command); !errors.Is(err, domain.ErrIdempotencyConflict) {
		t.Fatalf("error=%v", err)
	}
	if repository.runtimeLookups != 0 || repository.nodeSelections != 0 || repository.reservations != 0 {
		t.Fatalf("runtime lookup=%d node selections=%d reservations=%d", repository.runtimeLookups, repository.nodeSelections, repository.reservations)
	}
}

func TestWorkspaceCreateReplayReturnsExistingStateWithoutRuntimeSideEffect(t *testing.T) {
	command := validCreateWorkspaceCommand("create-a", "workspace-a")
	digest := command.RequestDigest
	repository := &workspaceRepositoryStub{
		commandFound: true,
		command: domain.WorkspaceCommandRecord{
			TenantID: "tenant-a", UserID: "user-a", CommandID: "create-a", WorkspaceID: "workspace-a",
			Kind: domain.WorkspaceCommandCreate, RequestDigest: digest, ObservedState: domain.WorkspaceStarting,
			CreatedAt: workspaceCommandTestNow, UpdatedAt: workspaceCommandTestNow,
		},
		workspace: domain.Workspace{State: domain.WorkspaceStarting},
	}
	result, err := executeWorkspaceCommandTest(t.Context(), repository, command)
	if err != nil {
		t.Fatal(err)
	}
	if result.Kind != domain.WorkspaceResultAccepted || result.Accepted.State != domain.WorkspaceStarting {
		t.Fatalf("result=%#v", result)
	}
	if repository.runtimeLookups != 0 || repository.nodeSelections != 0 || repository.reservations != 0 {
		t.Fatalf("runtime lookup=%d node selections=%d reservations=%d", repository.runtimeLookups, repository.nodeSelections, repository.reservations)
	}
}

func TestWorkspaceEnvironmentDerivesPolicyAndRejectsClientOverride(t *testing.T) {
	binding, err := domain.NewRepositoryBinding("tenant-a", "binding-a", "connection-a", "acme/repository", "main", domain.RepositoryReadOnly, true)
	if err != nil {
		t.Fatal(err)
	}
	blueprint, err := domain.NewEnvironmentBlueprint(
		"tenant-a", "blueprint-a", 1, "Standard", "binding-a", binding.Revision, "standard", 1<<30,
		"codex-acp", domain.CodingAgentSmartApprove, "model-a", "admin-a", true, workspaceCommandTestNow,
	)
	if err != nil {
		t.Fatal(err)
	}
	environment, err := domain.NewEnvironment(
		"tenant-a", "environment-a", "user-a", "Primary", "blueprint-a", 1, blueprint.Revision, true, workspaceCommandTestNow,
	)
	if err != nil {
		t.Fatal(err)
	}
	repository := &workspaceRepositoryStub{binding: binding, blueprint: blueprint, environment: environment}
	input := domain.WorkspaceApplicationCommand{
		Kind: domain.WorkspaceRequestCreate, EnvironmentSpecified: true,
		Spec: domain.WorkspaceSpec{DisplayName: "Workspace", EnvironmentID: "environment-a"},
	}
	spec, err := workspaceSpecFromEnvironment(
		context.Background(), repository, workspacePolicyStub{}, "tenant-a", "user-a", input,
	)
	if err != nil {
		t.Fatal(err)
	}
	if spec.EnvironmentID != "environment-a" || spec.RepositoryBindingID != "binding-a" || spec.ExecutionProfile != "standard" ||
		spec.CodingAgentProvider != "codex-acp" || spec.CodingAgentMode != domain.CodingAgentSmartApprove ||
		spec.RequestedModelID != "model-a" || spec.WorkspaceDiskBytes != 1<<30 {
		t.Fatalf("derived spec=%+v", spec)
	}

	input.Spec.CodingAgentProvider = "attacker-agent"
	if _, err := workspaceSpecFromEnvironment(
		context.Background(), repository, workspacePolicyStub{}, "tenant-a", "user-a", input,
	); err == nil {
		t.Fatal("environment path accepted a client provider override")
	}

	repository.environmentErr = domain.ErrNotFound
	input.Spec.CodingAgentProvider = ""
	if _, err := workspaceSpecFromEnvironment(
		context.Background(), repository, workspacePolicyStub{}, "tenant-a", "user-b", input,
	); err == nil {
		t.Fatal("environment path accepted an environment unavailable to the principal user")
	}
}

var workspaceCommandTestNow = time.Date(2026, 12, 9, 15, 0, 0, 0, time.UTC)

func validCreateWorkspaceCommand(commandID, workspaceID string) domain.WorkspaceApplicationCommand {
	return domain.WorkspaceApplicationCommand{
		Kind: domain.WorkspaceRequestCreate, CommandID: commandID, WorkspaceID: domain.WorkspaceID(workspaceID),
		Spec: domain.WorkspaceSpec{
			DisplayName: "Workspace", CodingAgentProvider: "codex-acp", CodingAgentMode: domain.CodingAgentSmartApprove,
			ExecutionProfile: "standard", WorkspaceDiskBytes: 1 << 30,
		},
		RequestDigest: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
	}
}

func executeWorkspaceCommandTest(ctx context.Context, capabilities WorkspaceCommandCapabilities, command domain.WorkspaceApplicationCommand) (domain.WorkspaceApplicationResult, error) {
	return ExecuteWorkspaceCommand(
		ctx, capabilities, workspacePolicyStub{}, workspaceRuntimeStub{},
		"tenant-a", "user-a", command, workspaceCommandTestNow,
	)
}

type workspaceRepositoryStub struct {
	calls          int
	commandFound   bool
	command        domain.WorkspaceCommandRecord
	workspace      domain.Workspace
	runtimeLookups int
	nodeSelections int
	reservations   int
	binding        domain.RepositoryBinding
	bindingErr     error
	environment    domain.Environment
	blueprint      domain.EnvironmentBlueprint
	environmentErr error
}

func (*workspaceRepositoryStub) GenerateWorkspaceIdentity(_ context.Context, prefix string) (string, error) {
	return prefix + "_test-identity", nil
}

func (stub *workspaceRepositoryStub) Reserve(context.Context, domain.Owner, domain.RuntimeSpec) (domain.RuntimeSpec, error) {
	stub.calls++
	stub.reservations++
	return domain.RuntimeSpec{}, domain.ErrInvalid
}

func (stub *workspaceRepositoryStub) RuntimeForOwner(context.Context, domain.Owner) (domain.RuntimeSpec, domain.RuntimeState, error) {
	stub.calls++
	stub.runtimeLookups++
	return domain.RuntimeSpec{}, "", domain.ErrNotFound
}

func (stub *workspaceRepositoryStub) SelectRuntimeNode(context.Context, domain.Owner, domain.RuntimeResourceRequest, time.Time) (domain.NodeID, error) {
	stub.calls++
	stub.nodeSelections++
	return "node-a", nil
}

func (stub *workspaceRepositoryStub) FindWorkspaceCommand(context.Context, string, string, string) (domain.WorkspaceCommandRecord, bool, error) {
	stub.calls++
	return stub.command, stub.commandFound, nil
}

func (stub *workspaceRepositoryStub) CreateWorkspaceCommand(context.Context, domain.Owner, domain.Workspace, domain.WorkspaceCommandRecord) (domain.Workspace, bool, error) {
	stub.calls++
	return domain.Workspace{}, false, domain.ErrInvalid
}

func (stub *workspaceRepositoryStub) RequestWorkspaceState(context.Context, string, string, domain.WorkspaceID, domain.WorkspaceCommandRecord, domain.WorkspaceDesiredState, domain.WorkspaceState, bool, time.Time) (domain.Workspace, bool, error) {
	stub.calls++
	return domain.Workspace{}, false, domain.ErrInvalid
}

func (stub *workspaceRepositoryStub) GetWorkspaceForUser(context.Context, string, string, domain.WorkspaceID) (domain.Workspace, error) {
	stub.calls++
	return stub.workspace, nil
}

func (stub *workspaceRepositoryStub) ListWorkspacesForUser(context.Context, string, string, *domain.WorkspaceID, uint32) ([]domain.Workspace, *domain.WorkspaceID, error) {
	stub.calls++
	return nil, nil, nil
}

func (stub *workspaceRepositoryStub) ListWorkspacesForReconciliation(context.Context, uint16) ([]domain.WorkspaceReconciliation, error) {
	stub.calls++
	return nil, nil
}

func (stub *workspaceRepositoryStub) ApplyWorkspaceObservation(context.Context, string, domain.Workspace, uint64, bool) error {
	stub.calls++
	return nil
}

func (stub *workspaceRepositoryStub) WorkspaceBindingForUser(context.Context, string, string, string) (domain.RepositoryBinding, error) {
	stub.calls++
	if stub.bindingErr != nil {
		return domain.RepositoryBinding{}, stub.bindingErr
	}
	if stub.binding.Validate() != nil {
		return domain.RepositoryBinding{}, domain.ErrNotFound
	}
	return stub.binding, nil
}

func (stub *workspaceRepositoryStub) EnvironmentForUser(context.Context, string, string, string) (domain.Environment, domain.EnvironmentBlueprint, error) {
	stub.calls++
	if stub.environmentErr != nil {
		return domain.Environment{}, domain.EnvironmentBlueprint{}, stub.environmentErr
	}
	return stub.environment, stub.blueprint, nil
}

type workspacePolicyStub struct{}

func (workspacePolicyStub) RuntimeDriverCapabilities() domain.DriverKind {
	return domain.DriverRemoteDocker
}

func (workspacePolicyStub) WorkspaceDiskLimit(string) (uint64, bool) { return 20 << 30, true }

func (workspacePolicyStub) RuntimeResources(string) (domain.RuntimeResourceRequest, bool) {
	return domain.RuntimeResourceRequest{CPUMillis: 2000, MemoryBytes: 4 << 30, VolumeBytes: 20 << 30, PIDsLimit: 1024}, true
}

func (workspacePolicyStub) AllowsCodingAgent(provider string, mode domain.CodingAgentMode) bool {
	return provider == "codex-acp" && mode == domain.CodingAgentSmartApprove
}

func (workspacePolicyStub) GitRepositoryBrokerOrigin() string {
	return "https://git.example.com"
}

func (workspacePolicyStub) RuntimeSpec(string, domain.RuntimeID, domain.OwnerKey, domain.NodeID, string) (domain.RuntimeSpec, error) {
	return domain.RuntimeSpec{}, domain.ErrInvalid
}

type workspaceRuntimeStub struct{}

func (workspaceRuntimeStub) ExecuteWorkspaceCommand(context.Context, time.Time, string, string, domain.RuntimeWorkspaceCommand) (domain.RuntimeWorkspaceCommandResult, error) {
	return domain.RuntimeWorkspaceCommandResult{}, ErrWorkspaceRuntimeUnavailable
}
