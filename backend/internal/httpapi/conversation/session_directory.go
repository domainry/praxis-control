package conversation

import (
	"context"
	"net/http"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

type directoryRequest struct {
	WorkspaceIDs       []domain.WorkspaceID `json:"workspaceIds"`
	ProofKeyThumbprint string               `json:"proofKeyThumbprint"`
}

type directoryResponse struct {
	Connection protocol.WorkspaceConnection `json:"connection"`
	Accesses   []protocol.WorkspaceAccess   `json:"accesses"`
}

func (h *handler) directoryRuntime(ctx context.Context, tenant, user string, ids []domain.WorkspaceID) (domain.RuntimeID, error) {
	if len(ids) == 0 || len(ids) > 100 || !validIdentifier(tenant) || !validIdentifier(user) {
		return "", domain.ErrInvalid
	}
	seen := make(map[domain.WorkspaceID]bool, len(ids))
	for _, id := range ids {
		if id.Validate() != nil || !validIdentifier(string(id)) || seen[id] {
			return "", domain.ErrInvalid
		}
		seen[id] = true
	}
	var runtime domain.RuntimeID
	for _, id := range ids {
		resolved, err := h.resolver.ResolveConversationRuntime(ctx, tenant, user, id)
		if err != nil {
			return "", err
		}
		if resolved.Validate() != nil || !resolved.MatchesScope(tenant, user, id) || (runtime != "" && runtime != resolved.RuntimeID) {
			return "", ErrConversationRuntimeNotFound
		}
		runtime = resolved.RuntimeID
	}
	return runtime, nil
}

func (h *handler) sessionDirectory(w http.ResponseWriter, r *http.Request) {
	var input directoryRequest
	identity, ok := identitysdk.RequestIdentityFromContext(r.Context())
	if !ok || decodeRequest(w, r, &input) != nil || !validProofKeyThumbprint(input.ProofKeyThumbprint) {
		writeError(w, http.StatusBadRequest, "invalid_request", false)
		return
	}
	tenant, user := identity.Principal.TenantID, identity.Principal.UserID
	runtime, err := h.directoryRuntime(r.Context(), tenant, user, input.WorkspaceIDs)
	if err != nil {
		h.writeWorkspaceConnectionResult(w, protocol.WorkspaceConnection{}, err)
		return
	}
	connection, accesses, err := h.relay.IssueSessionDirectory(r.Context(), h.clock.Now().UTC(), tenant, user, input.WorkspaceIDs, runtime, input.ProofKeyThumbprint)
	if err != nil {
		h.writeWorkspaceConnectionResult(w, protocol.WorkspaceConnection{}, err)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, http.StatusOK, directoryResponse{Connection: connection, Accesses: accesses})
}
