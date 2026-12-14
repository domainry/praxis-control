package composition

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func workspaceApplicationCommand(command protocol.WorkspaceCommand) (domain.WorkspaceApplicationCommand, error) {
	content, err := json.Marshal(command)
	if err != nil || len(content) == 0 || len(content) > 64<<10 {
		return domain.WorkspaceApplicationCommand{}, domain.ErrInvalid
	}
	digest := sha256.Sum256(content)
	input := domain.WorkspaceApplicationCommand{Kind: domain.WorkspaceRequestKind(command.Command()), RequestDigest: "sha256:" + hex.EncodeToString(digest[:])}
	switch value := command.Params().(type) {
	case protocol.CreateWorkspaceCommand:
		input.CommandID, input.WorkspaceID = string(value.CommandID), domain.WorkspaceID(value.WorkspaceID)
		input.Spec = domain.WorkspaceSpec{
			DisplayName: value.Spec.DisplayName, CodingAgentProvider: value.Spec.CodingAgentProvider,
			CodingAgentMode: domain.CodingAgentMode(value.Spec.CodingAgentMode), ExecutionProfile: value.Spec.ExecutionProfile,
			WorkspaceDiskBytes: value.Spec.WorkspaceDiskBytes,
		}
		if value.Spec.RequestedModelID != nil {
			input.Spec.RequestedModelID, input.RequestedModelSpecified = *value.Spec.RequestedModelID, true
		}
		if value.Spec.RepositoryBindingID != nil {
			input.Spec.RepositoryBindingID, input.RepositoryBindingSpecified = string(*value.Spec.RepositoryBindingID), true
		}
		if value.Spec.EnvironmentID != nil {
			input.Spec.EnvironmentID, input.EnvironmentSpecified = string(*value.Spec.EnvironmentID), true
		}
		if value.PreferredNodeID != nil {
			input.PreferredNodeID = domain.NodeID(*value.PreferredNodeID)
		}
		if value.Spec.BudgetID != nil {
			input.BudgetID = *value.Spec.BudgetID
		}
	case protocol.WorkspaceIdentityCommand:
		input.CommandID, input.WorkspaceID = string(value.CommandID), domain.WorkspaceID(value.WorkspaceID)
	case protocol.DeleteWorkspaceCommand:
		input.CommandID, input.WorkspaceID, input.DeleteData = string(value.CommandID), domain.WorkspaceID(value.WorkspaceID), value.DeleteData
	case protocol.GetWorkspaceRequest:
		input.WorkspaceID = domain.WorkspaceID(value.WorkspaceID)
	case protocol.ListWorkspacesRequest:
		input.Limit = value.Limit
		if value.Cursor != nil {
			cursor := domain.WorkspaceID(*value.Cursor)
			input.Cursor = &cursor
		}
	default:
		return domain.WorkspaceApplicationCommand{}, domain.ErrInvalid
	}
	return input, nil
}

func workspaceProtocolResult(result domain.WorkspaceApplicationResult) (protocol.WorkspaceCommandResult, error) {
	switch result.Kind {
	case domain.WorkspaceResultAccepted:
		return protocol.NewWorkspaceAcceptedResult(protocol.WorkspaceCommandAccepted{
			CommandID: protocol.CommandID(result.Accepted.CommandID), WorkspaceID: protocol.WorkspaceID(result.Accepted.WorkspaceID),
			ObservedStatus: protocol.WorkspaceStatus(result.Accepted.State),
		}), nil
	case domain.WorkspaceResultSingle:
		return protocol.NewWorkspaceResult(workspaceProtocolView(result.Workspace)), nil
	case domain.WorkspaceResultList:
		items := make([]protocol.Workspace, len(result.Workspaces.Items))
		for index, item := range result.Workspaces.Items {
			items[index] = workspaceProtocolView(item)
		}
		var next *string
		if result.Workspaces.NextCursor != nil {
			value := string(*result.Workspaces.NextCursor)
			next = &value
		}
		return protocol.NewWorkspaceListResult(protocol.WorkspaceList{Items: items, NextCursor: next}), nil
	default:
		return protocol.WorkspaceCommandResult{}, domain.ErrInvalid
	}
}

func workspaceProtocolView(value domain.WorkspaceView) protocol.Workspace {
	var model *string
	if value.Spec.RequestedModelID != "" {
		item := value.Spec.RequestedModelID
		model = &item
	}
	var repository *protocol.RepositoryBindingID
	if value.Spec.RepositoryBindingID != "" {
		item := protocol.RepositoryBindingID(value.Spec.RepositoryBindingID)
		repository = &item
	}
	var environment *protocol.EnvironmentID
	if value.Spec.EnvironmentID != "" {
		item := protocol.EnvironmentID(value.Spec.EnvironmentID)
		environment = &item
	}
	var node *protocol.NodeID
	if value.AssignedNodeID != "" {
		item := protocol.NodeID(value.AssignedNodeID)
		node = &item
	}
	runtimeID := protocol.RuntimeID(value.RuntimeID)
	return protocol.Workspace{
		WorkspaceID: protocol.WorkspaceID(value.WorkspaceID), RuntimeOwnerKey: protocol.RuntimeOwnerKey(value.OwnerKey),
		Spec: protocol.WorkspaceSpec{
			DisplayName: value.Spec.DisplayName, CodingAgentProvider: value.Spec.CodingAgentProvider,
			CodingAgentMode: protocol.CodingAgentMode(value.Spec.CodingAgentMode), RequestedModelID: model,
			ExecutionProfile: value.Spec.ExecutionProfile, WorkspaceDiskBytes: value.Spec.WorkspaceDiskBytes,
			RepositoryBindingID: repository, EnvironmentID: environment,
		},
		Status: protocol.WorkspaceStatus(value.State), AssignedNodeID: node, ActiveRuntimeID: &runtimeID,
		CreatedAt: protocol.UnixMillis(value.CreatedAt.UnixMilli()), UpdatedAt: protocol.UnixMillis(value.UpdatedAt.UnixMilli()),
	}
}
