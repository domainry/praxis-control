package runtimecontrol

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	identityhttp "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-identity-sdk/serviceidentity"
)

const ResourceDelegationWorkspaceOwnershipPath = "/api/control-service/v1/resource-delegations/workspace-ownership/verify"

var resourceDelegationWorkspaceOwnershipGrant = serviceidentity.Grant{Resource: "resource_delegation_workspace", Action: "verify"}

type resourceDelegationWorkspaceOwnershipHandler struct {
	verifier WorkspaceResolutionVerifier
	resolver WorkspaceOwnershipVerifier
	now      func() time.Time
}

type WorkspaceOwnershipVerifier interface {
	VerifyWorkspaceOwnership(context.Context, string, string, domain.WorkspaceID) error
}

type WorkspaceOwnershipVerifierFunc func(context.Context, string, string, domain.WorkspaceID) error

func (function WorkspaceOwnershipVerifierFunc) VerifyWorkspaceOwnership(ctx context.Context, tenantID, userID string, workspaceID domain.WorkspaceID) error {
	return function(ctx, tenantID, userID, workspaceID)
}

type resourceDelegationWorkspaceOwnershipRequest struct {
	UserID      string `json:"user_id"`
	WorkspaceID string `json:"workspace_id"`
}

func NewResourceDelegationWorkspaceOwnershipHandler(
	verifier WorkspaceResolutionVerifier,
	resolver WorkspaceOwnershipVerifier,
) (http.Handler, error) {
	if verifier == nil || resolver == nil {
		return nil, errors.New("resource delegation Workspace ownership dependencies are required")
	}
	return &resourceDelegationWorkspaceOwnershipHandler{
		verifier: verifier,
		resolver: resolver,
		now:      func() time.Time { return time.Now().UTC() },
	}, nil
}

func (handler *resourceDelegationWorkspaceOwnershipHandler) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setWorkspaceResolutionHeaders(response)
	if request == nil || request.Method != http.MethodPost || request.URL.Path != ResourceDelegationWorkspaceOwnershipPath ||
		request.URL.RawQuery != "" || request.URL.RawPath != "" || request.ContentLength < 0 ||
		request.ContentLength > workspaceResolutionLimit || len(request.TransferEncoding) != 0 ||
		hasWorkspaceResolutionBrowserOrIdentityHeaders(request) {
		writeWorkspaceResolutionError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	contentTypes := request.Header.Values("Content-Type")
	accepts := request.Header.Values("Accept")
	if len(contentTypes) != 1 || strings.ToLower(strings.TrimSpace(contentTypes[0])) != "application/json" ||
		len(accepts) != 1 || strings.ToLower(strings.TrimSpace(accepts[0])) != "application/json" {
		writeWorkspaceResolutionError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	authorization := request.Header.Values("Authorization")
	token, ok := identityhttp.BearerToken(request)
	if len(authorization) != 1 || strings.Contains(authorization[0], ",") || !ok {
		response.Header().Set("WWW-Authenticate", "Bearer")
		writeWorkspaceResolutionError(response, http.StatusUnauthorized, "unauthorized")
		return
	}
	now := handler.now().UTC()
	principal, err := handler.verifier.Verify(token, workspaceResolutionAudience, resourceDelegationWorkspaceOwnershipGrant, now)
	if err != nil || principal.ApplicationKey != "praxis-identity" || principal.Assurance != serviceidentity.WorkloadKeyAssurance ||
		principal.Subject != "service:praxis-identity" || principal.Audience != workspaceResolutionAudience || principal.TenantID == "" ||
		principal.AuthorizationRevision == "" || len(principal.Grants) != 1 ||
		principal.Grants[0] != resourceDelegationWorkspaceOwnershipGrant || principal.ExpiresAt.After(now.Add(maximumServiceTokenLifetime)) {
		writeWorkspaceResolutionError(response, http.StatusForbidden, "forbidden")
		return
	}
	var input resourceDelegationWorkspaceOwnershipRequest
	if decodeWorkspaceResolutionRequest(response, request, &input) != nil ||
		!domain.ValidScopeIdentifier(strings.TrimSpace(input.UserID)) ||
		domain.WorkspaceID(strings.TrimSpace(input.WorkspaceID)).Validate() != nil {
		writeWorkspaceResolutionError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := handler.resolver.VerifyWorkspaceOwnership(
		request.Context(), principal.TenantID, strings.TrimSpace(input.UserID),
		domain.WorkspaceID(strings.TrimSpace(input.WorkspaceID)),
	); err != nil {
		writeWorkspaceResolutionError(response, http.StatusForbidden, "workspace_unavailable")
		return
	}
	response.WriteHeader(http.StatusNoContent)
}
