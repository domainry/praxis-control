package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

var (
	ErrWorkspaceRuntimeUnavailable = errors.New("Workspace Runtime is unavailable")
	ErrWorkspaceRuntimeRejected    = errors.New("Workspace Runtime request was rejected")
)

type WorkspaceCommandCapabilities interface {
	GenerateWorkspaceIdentity(context.Context, string) (string, error)
	Reserve(context.Context, domain.Owner, domain.RuntimeSpec) (domain.RuntimeSpec, error)
	RuntimeForOwner(context.Context, domain.Owner) (domain.RuntimeSpec, domain.RuntimeState, error)
	SelectRuntimeNode(context.Context, domain.Owner, domain.RuntimeResourceRequest, time.Time) (domain.NodeID, error)
	FindWorkspaceCommand(context.Context, string, string, string) (domain.WorkspaceCommandRecord, bool, error)
	CreateWorkspaceCommand(context.Context, domain.Owner, domain.Workspace, domain.WorkspaceCommandRecord) (domain.Workspace, bool, error)
	RequestWorkspaceState(context.Context, string, string, domain.WorkspaceID, domain.WorkspaceCommandRecord, domain.WorkspaceDesiredState, domain.WorkspaceState, bool, time.Time) (domain.Workspace, bool, error)
	GetWorkspaceForUser(context.Context, string, string, domain.WorkspaceID) (domain.Workspace, error)
	ListWorkspacesForUser(context.Context, string, string, *domain.WorkspaceID, uint32) ([]domain.Workspace, *domain.WorkspaceID, error)
	WorkspaceBindingForUser(context.Context, string, string, string) (domain.RepositoryBinding, error)
	EnvironmentForUser(context.Context, string, string, string) (domain.Environment, domain.EnvironmentBlueprint, error)
}

type WorkspaceReconciliationCapabilities interface {
	ListWorkspacesForReconciliation(context.Context, uint16) ([]domain.WorkspaceReconciliation, error)
	ApplyWorkspaceObservation(context.Context, string, domain.Workspace, uint64, bool) error
	WorkspaceBindingForUser(context.Context, string, string, string) (domain.RepositoryBinding, error)
}

type WorkspaceRuntimePolicyCapabilities interface {
	RuntimeDriverCapabilities() domain.DriverKind
	RuntimeResources(string) (domain.RuntimeResourceRequest, bool)
	AllowsCodingAgent(string, domain.CodingAgentMode) bool
	GitRepositoryBrokerOrigin() string
	RuntimeSpec(string, domain.RuntimeID, domain.OwnerKey, domain.NodeID, string) (domain.RuntimeSpec, error)
}

type WorkspaceRuntimePortCapabilities interface {
	ExecuteWorkspaceCommand(context.Context, time.Time, string, string, domain.RuntimeWorkspaceCommand) (domain.RuntimeWorkspaceCommandResult, error)
}

func ExecuteWorkspaceCommand(
	ctx context.Context,
	capabilities WorkspaceCommandCapabilities,
	policy WorkspaceRuntimePolicyCapabilities,
	runtimes WorkspaceRuntimePortCapabilities,
	tenantID string,
	userID string,
	command domain.WorkspaceApplicationCommand,
	now time.Time,
) (domain.WorkspaceApplicationResult, error) {
	if ctx == nil || capabilities == nil || policy == nil {
		return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
	}
	if runtimes == nil || now.IsZero() {
		return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
	}
	if !ValidTenantID(tenantID) || !ValidScopeIdentifier(userID) {
		return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
	}
	switch command.Kind {
	case domain.WorkspaceRequestCreate:
		return createWorkspace(ctx, capabilities, policy, tenantID, userID, command, now.UTC())
	case domain.WorkspaceRequestStart, domain.WorkspaceRequestStop, domain.WorkspaceRequestSleep, domain.WorkspaceRequestResume, domain.WorkspaceRequestDelete:
		return requestWorkspaceState(ctx, capabilities, tenantID, userID, command, now.UTC())
	case domain.WorkspaceRequestGet:
		if command.WorkspaceID.Validate() != nil {
			return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
		}
		workspace, err := capabilities.GetWorkspaceForUser(ctx, tenantID, userID, command.WorkspaceID)
		if err != nil {
			return domain.WorkspaceApplicationResult{}, err
		}
		mapped, err := mapWorkspace(ctx, capabilities, tenantID, userID, workspace)
		if err != nil {
			return domain.WorkspaceApplicationResult{}, err
		}
		return domain.WorkspaceApplicationResult{Kind: domain.WorkspaceResultSingle, Workspace: mapped}, nil
	case domain.WorkspaceRequestList:
		if !command.HasValidListPagination() {
			return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
		}
		items, next, err := capabilities.ListWorkspacesForUser(ctx, tenantID, userID, command.Cursor, command.Limit)
		if err != nil {
			return domain.WorkspaceApplicationResult{}, err
		}
		mapped := make([]domain.WorkspaceView, 0, len(items))
		for _, item := range items {
			value, mapErr := mapWorkspace(ctx, capabilities, tenantID, userID, item)
			if errors.Is(mapErr, domain.ErrNotFound) {
				continue
			}
			if mapErr != nil {
				return domain.WorkspaceApplicationResult{}, mapErr
			}
			mapped = append(mapped, value)
		}
		return domain.WorkspaceApplicationResult{
			Kind: domain.WorkspaceResultList, Workspaces: domain.WorkspaceViewList{Items: mapped, NextCursor: next},
		}, nil
	default:
		return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
	}
}

func createWorkspace(
	ctx context.Context,
	capabilities WorkspaceCommandCapabilities,
	policy WorkspaceRuntimePolicyCapabilities,
	tenantID string,
	userID string,
	command domain.WorkspaceApplicationCommand,
	now time.Time,
) (domain.WorkspaceApplicationResult, error) {
	if command.PreferredNodeID != "" || command.BudgetID != "" {
		return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
	}
	spec := command.Spec
	if command.EnvironmentSpecified {
		var err error
		spec, err = workspaceSpecFromEnvironment(ctx, capabilities, policy, tenantID, userID, command)
		if err != nil {
			return domain.WorkspaceApplicationResult{}, err
		}
	} else if spec.RepositoryBindingID != "" {
		binding, err := capabilities.WorkspaceBindingForUser(ctx, tenantID, userID, spec.RepositoryBindingID)
		if err != nil || !binding.Active {
			return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
		}
	}
	resources, found := policy.RuntimeResources(spec.ExecutionProfile)
	if !command.HasValidCommandEnvelope() || spec.Validate() != nil || !found {
		return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
	}
	if spec.WorkspaceDiskBytes > resources.VolumeBytes || !policy.AllowsCodingAgent(spec.CodingAgentProvider, spec.CodingAgentMode) {
		return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
	}
	existingCommand, replayed, err := capabilities.FindWorkspaceCommand(ctx, tenantID, userID, command.CommandID)
	if err != nil {
		return domain.WorkspaceApplicationResult{}, err
	}
	if replayed {
		if existingCommand.Kind != domain.WorkspaceCommandCreate || existingCommand.WorkspaceID != command.WorkspaceID || existingCommand.RequestDigest != command.RequestDigest {
			return domain.WorkspaceApplicationResult{}, domain.ErrIdempotencyConflict
		}
		existing, loadErr := capabilities.GetWorkspaceForUser(ctx, tenantID, userID, command.WorkspaceID)
		if loadErr != nil {
			return domain.WorkspaceApplicationResult{}, domain.ErrConflict
		}
		return acceptedWorkspace(command.CommandID, command.WorkspaceID, existing.State), nil
	}
	owner := domain.Owner{TenantID: tenantID, UserID: userID, ExecutionProfile: spec.ExecutionProfile}
	runtime, _, err := capabilities.RuntimeForOwner(ctx, owner)
	if errors.Is(err, domain.ErrNotFound) {
		var nodeID domain.NodeID
		switch policy.RuntimeDriverCapabilities() {
		case domain.DriverRemoteDocker:
			nodeID, err = capabilities.SelectRuntimeNode(ctx, owner, resources, now)
			if err != nil {
				return domain.WorkspaceApplicationResult{}, err
			}
		case domain.DriverKubernetes, domain.DriverLocalDocker:
		default:
			return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
		}
		runtimeID, idErr := capabilities.GenerateWorkspaceIdentity(ctx, "runtime")
		if idErr != nil {
			return domain.WorkspaceApplicationResult{}, idErr
		}
		ownerKey, idErr := capabilities.GenerateWorkspaceIdentity(ctx, "owner")
		if idErr != nil {
			return domain.WorkspaceApplicationResult{}, idErr
		}
		runtime, err = policy.RuntimeSpec(tenantID, domain.RuntimeID(runtimeID), domain.OwnerKey(ownerKey), nodeID, spec.ExecutionProfile)
	}
	if err != nil {
		return domain.WorkspaceApplicationResult{}, err
	}
	runtime, err = capabilities.Reserve(ctx, owner, runtime)
	if err != nil {
		return domain.WorkspaceApplicationResult{}, err
	}
	workspace, err := domain.NewWorkspace(tenantID, command.WorkspaceID, runtime.OwnerKey, spec, command.CommandID, now)
	if err != nil {
		return domain.WorkspaceApplicationResult{}, err
	}
	record := domain.WorkspaceCommandRecord{
		TenantID: tenantID, UserID: userID, CommandID: command.CommandID, WorkspaceID: command.WorkspaceID, Kind: domain.WorkspaceCommandCreate,
		RequestDigest: command.RequestDigest, ObservedState: workspace.State, CreatedAt: now, UpdatedAt: now,
	}
	workspace, _, err = capabilities.CreateWorkspaceCommand(ctx, owner, workspace, record)
	if err != nil {
		return domain.WorkspaceApplicationResult{}, err
	}
	return acceptedWorkspace(command.CommandID, command.WorkspaceID, workspace.State), nil
}

func workspaceSpecFromEnvironment(
	ctx context.Context,
	capabilities WorkspaceCommandCapabilities,
	policy WorkspaceRuntimePolicyCapabilities,
	tenantID string,
	userID string,
	command domain.WorkspaceApplicationCommand,
) (domain.WorkspaceSpec, error) {
	input := command.Spec
	environment, blueprint, err := capabilities.EnvironmentForUser(ctx, tenantID, userID, input.EnvironmentID)
	if err != nil || !environment.MatchesActiveBlueprint(blueprint) {
		return domain.WorkspaceSpec{}, domain.ErrInvalid
	}
	binding, err := capabilities.WorkspaceBindingForUser(ctx, tenantID, userID, blueprint.RepositoryBindingID)
	if err != nil || !binding.Active || binding.Revision != blueprint.RepositoryBindingRevision {
		return domain.WorkspaceSpec{}, domain.ErrInvalid
	}
	resources, found := policy.RuntimeResources(blueprint.ExecutionProfile)
	if !found || blueprint.WorkspaceDiskBytes > resources.VolumeBytes ||
		!policy.AllowsCodingAgent(blueprint.CodingAgentProvider, blueprint.CodingAgentMode) {
		return domain.WorkspaceSpec{}, domain.ErrInvalid
	}
	if !command.MatchesEnvironmentBlueprint(blueprint) {
		return domain.WorkspaceSpec{}, domain.ErrInvalid
	}
	return domain.WorkspaceSpec{
		DisplayName: input.DisplayName, CodingAgentProvider: blueprint.CodingAgentProvider, CodingAgentMode: blueprint.CodingAgentMode,
		RequestedModelID: blueprint.RequestedModelID, ExecutionProfile: blueprint.ExecutionProfile,
		WorkspaceDiskBytes: blueprint.WorkspaceDiskBytes, RepositoryBindingID: blueprint.RepositoryBindingID,
		EnvironmentID: environment.EnvironmentID,
	}, nil
}

func requestWorkspaceState(
	ctx context.Context,
	capabilities WorkspaceCommandCapabilities,
	tenantID string,
	userID string,
	command domain.WorkspaceApplicationCommand,
	now time.Time,
) (domain.WorkspaceApplicationResult, error) {
	kind, desired, state, err := requestedWorkspaceState(command.Kind)
	if err != nil || !command.HasValidCommandEnvelope() {
		return domain.WorkspaceApplicationResult{}, domain.ErrInvalid
	}
	if desired == domain.WorkspaceDesiredReady {
		current, err := capabilities.GetWorkspaceForUser(ctx, tenantID, userID, command.WorkspaceID)
		if err != nil {
			return domain.WorkspaceApplicationResult{}, err
		}
		if current.Spec.RepositoryBindingID != "" {
			if _, err = capabilities.WorkspaceBindingForUser(ctx, tenantID, userID, current.Spec.RepositoryBindingID); err != nil {
				return domain.WorkspaceApplicationResult{}, err
			}
		}
	}
	record := domain.WorkspaceCommandRecord{
		TenantID: tenantID, UserID: userID, CommandID: command.CommandID, WorkspaceID: command.WorkspaceID, Kind: kind,
		RequestDigest: command.RequestDigest, ObservedState: state, CreatedAt: now, UpdatedAt: now,
	}
	workspace, _, err := capabilities.RequestWorkspaceState(ctx, tenantID, userID, command.WorkspaceID, record, desired, state, command.DeleteData, now)
	if err != nil {
		return domain.WorkspaceApplicationResult{}, err
	}
	return acceptedWorkspace(command.CommandID, command.WorkspaceID, workspace.State), nil
}

func acceptedWorkspace(commandID string, workspaceID domain.WorkspaceID, state domain.WorkspaceState) domain.WorkspaceApplicationResult {
	return domain.WorkspaceApplicationResult{
		Kind:     domain.WorkspaceResultAccepted,
		Accepted: domain.WorkspaceAcceptance{CommandID: commandID, WorkspaceID: workspaceID, State: state},
	}
}

func requestedWorkspaceState(command domain.WorkspaceRequestKind) (domain.WorkspaceCommandKind, domain.WorkspaceDesiredState, domain.WorkspaceState, error) {
	switch command {
	case domain.WorkspaceRequestStart:
		return domain.WorkspaceCommandStart, domain.WorkspaceDesiredReady, domain.WorkspaceStarting, nil
	case domain.WorkspaceRequestStop:
		return domain.WorkspaceCommandStop, domain.WorkspaceDesiredStopped, domain.WorkspaceStopping, nil
	case domain.WorkspaceRequestSleep:
		return domain.WorkspaceCommandSleep, domain.WorkspaceDesiredSleeping, domain.WorkspaceStopping, nil
	case domain.WorkspaceRequestResume:
		return domain.WorkspaceCommandResume, domain.WorkspaceDesiredReady, domain.WorkspaceStarting, nil
	case domain.WorkspaceRequestDelete:
		return domain.WorkspaceCommandDelete, domain.WorkspaceDesiredDeleted, domain.WorkspaceDeleting, nil
	default:
		return "", "", "", domain.ErrInvalid
	}
}

func mapWorkspace(ctx context.Context, capabilities WorkspaceCommandCapabilities, tenantID, userID string, value domain.Workspace) (domain.WorkspaceView, error) {
	if value.Spec.RepositoryBindingID != "" {
		if _, err := capabilities.WorkspaceBindingForUser(ctx, tenantID, userID, value.Spec.RepositoryBindingID); err != nil {
			return domain.WorkspaceView{}, err
		}
	}
	owner := domain.Owner{TenantID: tenantID, UserID: userID, ExecutionProfile: value.Spec.ExecutionProfile}
	runtime, runtimeState, err := capabilities.RuntimeForOwner(ctx, owner)
	if err != nil || runtime.OwnerKey != value.OwnerKey {
		return domain.WorkspaceView{}, domain.ErrInvalid
	}
	if value.DesiredState == domain.WorkspaceDesiredDeleted {
		value.State = domain.WorkspaceDeleting
	} else if value.State == domain.WorkspaceReady && runtimeState != domain.StateReady {
		value.State = domain.WorkspaceUnavailable
	}
	return domain.WorkspaceView{
		WorkspaceID: value.WorkspaceID, OwnerKey: value.OwnerKey, Spec: value.Spec, State: value.State,
		AssignedNodeID: runtime.NodeID, RuntimeID: runtime.RuntimeID, CreatedAt: value.CreatedAt, UpdatedAt: value.UpdatedAt,
	}, nil
}

func ReconcileWorkspaces(
	ctx context.Context,
	capabilities WorkspaceReconciliationCapabilities,
	policy WorkspaceRuntimePolicyCapabilities,
	runtimes WorkspaceRuntimePortCapabilities,
	now time.Time,
) error {
	if ctx == nil || capabilities == nil || policy == nil {
		return domain.ErrInvalid
	}
	if runtimes == nil || now.IsZero() {
		return domain.ErrInvalid
	}
	items, err := capabilities.ListWorkspacesForReconciliation(ctx, 64)
	if err != nil {
		return err
	}
	var first error
	for _, item := range items {
		itemContext, cancel := context.WithTimeout(ctx, 6*time.Second)
		err := reconcileWorkspace(itemContext, capabilities, policy, runtimes, item, now.UTC())
		cancel()
		if err != nil && !errors.Is(err, domain.ErrConflict) && first == nil {
			first = err
		}
	}
	return first
}

func reconcileWorkspace(
	ctx context.Context,
	capabilities WorkspaceReconciliationCapabilities,
	policy WorkspaceRuntimePolicyCapabilities,
	runtimes WorkspaceRuntimePortCapabilities,
	item domain.WorkspaceReconciliation,
	now time.Time,
) error {
	if item.Validate() != nil {
		return domain.ErrInvalid
	}
	workspace := item.Workspace
	revision := workspace.DesiredRevision
	if workspace.DesiredState == domain.WorkspaceDesiredDeleted && workspace.AppliedPolicyRevision == "" {
		observed, err := workspace.Observe(domain.WorkspaceDeleting, "", "", now)
		if err != nil {
			return err
		}
		return capabilities.ApplyWorkspaceObservation(ctx, item.Owner.UserID, observed, revision, true)
	}
	if item.RuntimeState != domain.StateReady {
		state := domain.WorkspaceUnavailable
		if workspace.DesiredState == domain.WorkspaceDesiredReady {
			state = domain.WorkspaceStarting
		}
		if workspace.State == state && workspace.LastErrorCode == "runtime_not_ready" {
			return nil
		}
		observed, err := workspace.Observe(state, workspace.AppliedPolicyRevision, "runtime_not_ready", now)
		if err != nil {
			return err
		}
		return capabilities.ApplyWorkspaceObservation(ctx, item.Owner.UserID, observed, revision, false)
	}
	command, err := runtimeWorkspaceCommand(ctx, capabilities, policy, workspace, item.Owner.UserID)
	if err != nil {
		return err
	}
	result, err := runtimes.ExecuteWorkspaceCommand(ctx, now, workspace.TenantID, string(item.Runtime.RuntimeID), command)
	if err != nil {
		code, state := "runtime_unavailable", domain.WorkspaceUnavailable
		if errors.Is(err, ErrWorkspaceRuntimeRejected) {
			code, state = "runtime_request_rejected", workspace.State
		}
		if workspace.State == state && workspace.LastErrorCode == code {
			return nil
		}
		observed, observeErr := workspace.Observe(state, workspace.AppliedPolicyRevision, code, now)
		if observeErr != nil {
			return observeErr
		}
		return capabilities.ApplyWorkspaceObservation(ctx, item.Owner.UserID, observed, revision, false)
	}
	if result.CommandID != command.CommandID || result.WorkspaceID != workspace.WorkspaceID {
		return domain.ErrObservationDrift
	}
	state, remove, err := observedWorkspaceState(workspace.DesiredState, result.Status)
	if err != nil {
		return err
	}
	appliedPolicy := workspace.AppliedPolicyRevision
	if workspace.DesiredState == domain.WorkspaceDesiredReady {
		appliedPolicy = result.PolicyRevision
	}
	observed, err := workspace.Observe(state, appliedPolicy, "", now)
	if err != nil {
		return err
	}
	return capabilities.ApplyWorkspaceObservation(ctx, item.Owner.UserID, observed, revision, remove)
}

func runtimeWorkspaceCommand(
	ctx context.Context,
	capabilities WorkspaceReconciliationCapabilities,
	policy WorkspaceRuntimePolicyCapabilities,
	workspace domain.Workspace, userID string,
) (domain.RuntimeWorkspaceCommand, error) {
	command := domain.RuntimeWorkspaceCommand{CommandID: reconciliationCommandID(workspace), WorkspaceID: workspace.WorkspaceID}
	switch workspace.DesiredState {
	case domain.WorkspaceDesiredReady:
		if workspace.AppliedPolicyRevision == "" || workspace.AppliedPolicyRevision != workspace.PolicyRevision {
			var repositoryRoute *domain.RuntimeRepositoryRoute
			if workspace.Spec.RepositoryBindingID != "" {
				binding, err := capabilities.WorkspaceBindingForUser(ctx, workspace.TenantID, userID, workspace.Spec.RepositoryBindingID)
				if err != nil || !binding.Active {
					return domain.RuntimeWorkspaceCommand{}, domain.ErrInvalid
				}
				repositoryRoute = &domain.RuntimeRepositoryRoute{
					BrokerOrigin: policy.GitRepositoryBrokerOrigin(), RepositoryBindingID: binding.RepositoryBindingID,
					BindingRevision: binding.Revision, CheckoutRevision: binding.DefaultBranch, Access: binding.Access,
				}
			}
			command.Kind = domain.RuntimeWorkspaceEnsure
			command.PolicyRevision = workspace.PolicyRevision
			command.Policy = domain.RuntimeWorkspacePolicy{
				CodingAgentProvider: workspace.Spec.CodingAgentProvider, CodingAgentMode: workspace.Spec.CodingAgentMode,
				RequestedModelID: workspace.Spec.RequestedModelID, Repository: repositoryRoute,
				WorkspaceDiskBytes: workspace.Spec.WorkspaceDiskBytes,
			}
			return command, nil
		}
		command.Kind = domain.RuntimeWorkspaceResume
		return command, nil
	case domain.WorkspaceDesiredStopped, domain.WorkspaceDesiredSleeping:
		command.Kind = domain.RuntimeWorkspaceQuiesce
		return command, nil
	case domain.WorkspaceDesiredDeleted:
		command.Kind, command.DeleteData = domain.RuntimeWorkspaceDelete, workspace.DeleteData
		return command, nil
	default:
		return domain.RuntimeWorkspaceCommand{}, domain.ErrInvalid
	}
}

func observedWorkspaceState(desired domain.WorkspaceDesiredState, runtime domain.RuntimeWorkspaceStatus) (domain.WorkspaceState, bool, error) {
	switch desired {
	case domain.WorkspaceDesiredReady:
		if runtime == domain.RuntimeWorkspaceReady {
			return domain.WorkspaceReady, false, nil
		}
	case domain.WorkspaceDesiredStopped:
		if runtime == domain.RuntimeWorkspaceQuiesced {
			return domain.WorkspaceStopped, false, nil
		}
	case domain.WorkspaceDesiredSleeping:
		if runtime == domain.RuntimeWorkspaceQuiesced {
			return domain.WorkspaceSleeping, false, nil
		}
	case domain.WorkspaceDesiredDeleted:
		if runtime == domain.RuntimeWorkspaceDeleting {
			return domain.WorkspaceDeleting, true, nil
		}
	}
	return "", false, domain.ErrObservationDrift
}

func reconciliationCommandID(workspace domain.Workspace) string {
	content := fmt.Sprintf("%s\x00%s\x00%d\x00%s\x00%s\x00%t", workspace.TenantID, workspace.WorkspaceID, workspace.DesiredRevision, workspace.DesiredState, workspace.PolicyRevision, workspace.DeleteData)
	digest := sha256.Sum256([]byte(content))
	return "wsc_" + hex.EncodeToString(digest[:18])
}
