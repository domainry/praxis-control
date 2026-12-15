package runtimeconnections

import (
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func runtimeWorkspaceProtocolCommand(command domain.RuntimeWorkspaceCommand, nativeModels NativeModelResolver) (protocol.RuntimeWorkspaceCommand, error) {
	commandID := protocol.CommandID(command.CommandID)
	workspaceID := protocol.WorkspaceID(command.WorkspaceID)
	if commandID == "" || workspaceID == "" {
		return protocol.RuntimeWorkspaceCommand{}, domain.ErrInvalid
	}
	switch command.Kind {
	case domain.RuntimeWorkspaceEnsure:
		var model *string
		if command.Policy.RequestedModelID != "" {
			value := command.Policy.RequestedModelID
			model = &value
		}
		var repository *protocol.RuntimeRepositoryRoute
		if command.Policy.Repository != nil {
			access := protocol.RuntimeRepositoryReadOnly
			if command.Policy.Repository.Access == domain.RepositoryReadWrite {
				access = protocol.RuntimeRepositoryReadWrite
			}
			var checkout *string
			if command.Policy.Repository.CheckoutRevision != "" {
				value := command.Policy.Repository.CheckoutRevision
				checkout = &value
			}
			repository = &protocol.RuntimeRepositoryRoute{
				BrokerOrigin:        command.Policy.Repository.BrokerOrigin,
				RepositoryBindingID: protocol.RepositoryBindingID(command.Policy.Repository.RepositoryBindingID),
				BindingRevision:     command.Policy.Repository.BindingRevision, CheckoutRevision: checkout, Access: access,
			}
		}
		var execution protocol.RuntimeExecutionRoute
		if command.Policy.CodingAgentProvider == "praxis-llm-gateway" {
			if nativeModels == nil {
				return protocol.RuntimeWorkspaceCommand{}, domain.ErrInvalid
			}
			route, ok := nativeModels(command.Policy.RequestedModelID, protocol.CodingAgentMode(command.Policy.CodingAgentMode))
			if !ok {
				return protocol.RuntimeWorkspaceCommand{}, domain.ErrInvalid
			}
			execution = protocol.NewRuntimeNativeModelRoute(route)
		} else {
			execution = protocol.NewRuntimeExternalAgentRoute(protocol.RuntimeCodingAgentRoute{
				Provider: command.Policy.CodingAgentProvider, Mode: protocol.CodingAgentMode(command.Policy.CodingAgentMode), Model: model,
			})
		}
		policy := protocol.RuntimeWorkspacePolicy{
			Execution:  execution,
			Repository: repository, WorkspaceDiskBytes: command.Policy.WorkspaceDiskBytes,
		}
		return protocol.NewEnsureRuntimeWorkspaceCommand(protocol.EnsureRuntimeWorkspaceCommand{
			CommandID: commandID, WorkspaceID: workspaceID, PolicyRevision: command.PolicyRevision, Policy: policy,
		}), nil
	case domain.RuntimeWorkspaceResume:
		return protocol.NewResumeRuntimeWorkspaceCommand(protocol.RuntimeWorkspaceIdentityCommand{CommandID: commandID, WorkspaceID: workspaceID}), nil
	case domain.RuntimeWorkspaceQuiesce:
		return protocol.NewQuiesceRuntimeWorkspaceCommand(protocol.RuntimeWorkspaceIdentityCommand{CommandID: commandID, WorkspaceID: workspaceID}), nil
	case domain.RuntimeWorkspaceDelete:
		return protocol.NewDeleteRuntimeWorkspaceCommand(protocol.DeleteRuntimeWorkspaceCommand{
			CommandID: commandID, WorkspaceID: workspaceID, DeleteData: command.DeleteData,
		}), nil
	default:
		return protocol.RuntimeWorkspaceCommand{}, domain.ErrInvalid
	}
}
