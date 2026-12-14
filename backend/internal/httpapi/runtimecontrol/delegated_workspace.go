package runtimecontrol

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	identityhttp "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-identity-sdk/delegatedaccess"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const DelegatedWorkspacePath = "/api/control-service/v1/resource-delegations/workspaces/{workspaceID}/commands"

type DelegatedWorkspaceVerifier interface {
	Verify(string, delegatedaccess.Requirement, time.Time) (delegatedaccess.Principal, error)
}

type DelegationIntrospector interface {
	IntrospectDelegatedAccess(context.Context, string, string, string, string) error
}

type WorkspaceCommandExecutor func(context.Context, string, string, protocol.WorkspaceCommand, time.Time) (protocol.WorkspaceCommandResult, error)

type delegatedWorkspaceRequest struct {
	Purpose string                    `json:"purpose"`
	Command protocol.WorkspaceCommand `json:"command"`
}

func NewDelegatedWorkspaceHandler(tokens DelegatedWorkspaceVerifier, introspection DelegationIntrospector, ownership WorkspaceOwnershipVerifier, execute WorkspaceCommandExecutor) (http.Handler, error) {
	if tokens == nil || introspection == nil || ownership == nil || execute == nil {
		return nil, errors.New("delegated Workspace capabilities are required")
	}
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		setWorkspaceResolutionHeaders(response)
		if request.Method != http.MethodPost || request.URL.RawPath != "" || request.URL.RawQuery != "" ||
			request.ContentLength <= 0 || request.ContentLength > workspaceResolutionLimit || len(request.TransferEncoding) != 0 ||
			hasWorkspaceResolutionBrowserOrIdentityHeaders(request) ||
			!exactDelegatedJSONHeader(request.Header.Values("Accept")) || !exactDelegatedJSONHeader(request.Header.Values("Content-Type")) {
			writeWorkspaceResolutionError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		workspaceID := domain.WorkspaceID(request.PathValue("workspaceID"))
		var input delegatedWorkspaceRequest
		if workspaceID.Validate() != nil || decodeWorkspaceResolutionRequest(response, request, &input) != nil ||
			!delegatedCommandMatches(input, workspaceID) {
			writeWorkspaceResolutionError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		token, ok := identityhttp.BearerToken(request)
		if !ok || len(request.Header.Values("Authorization")) != 1 {
			writeWorkspaceResolutionError(response, http.StatusUnauthorized, "unauthorized")
			return
		}
		now := time.Now().UTC()
		principal, err := tokens.Verify(token, delegatedaccess.Requirement{
			Audience: "praxis-control", WorkspaceID: string(workspaceID), Resource: "runtime_workspace", Action: "operate", Purpose: input.Purpose,
		}, now)
		if err != nil || introspection.IntrospectDelegatedAccess(request.Context(), principal.TenantID, string(workspaceID), input.Purpose, token) != nil ||
			ownership.VerifyWorkspaceOwnership(request.Context(), principal.TenantID, principal.UserID, workspaceID) != nil {
			writeWorkspaceResolutionError(response, http.StatusForbidden, "delegation_invalid")
			return
		}
		result, err := execute(request.Context(), principal.TenantID, principal.UserID, input.Command, now)
		if err != nil {
			writeWorkspaceCommandError(response, err)
			return
		}
		writeWorkspaceResolutionJSON(response, http.StatusOK, result)
	}), nil
}

func delegatedCommandMatches(input delegatedWorkspaceRequest, workspaceID domain.WorkspaceID) bool {
	switch input.Purpose {
	case "agent_execution", "automation_execution", "integration_execution":
	default:
		return false
	}
	switch input.Command.Command() {
	case "get":
		query, ok := input.Command.Params().(protocol.GetWorkspaceRequest)
		return ok && string(query.WorkspaceID) == string(workspaceID)
	case "start", "stop", "sleep", "resume":
		command, ok := input.Command.Params().(protocol.WorkspaceIdentityCommand)
		return ok && string(command.WorkspaceID) == string(workspaceID) && domain.ValidScopeIdentifier(string(command.CommandID))
	default:
		return false
	}
}

func exactDelegatedJSONHeader(values []string) bool {
	return len(values) == 1 && strings.EqualFold(values[0], "application/json")
}
