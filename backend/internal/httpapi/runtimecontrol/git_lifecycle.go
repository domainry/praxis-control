package runtimecontrol

import (
	"context"
	"net/http"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type GitLifecycle interface {
	GitImpact(context.Context, string, string) (domain.GitImpact, error)
	ChangeGitConnection(context.Context, domain.GitChange, domain.RepositoryMutation) (bool, error)
}

func (h *managementHandler) gitConnectionImpact(w http.ResponseWriter, r *http.Request) {
	policy := h.policiesByID[policyGitImpact]
	principal, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok {
		h.reject(w, r, policy, 401, "unauthorized", "principal_missing")
		return
	}
	if !h.allowRate(w, r, policy, principal) {
		return
	}
	if h.gitLifecycle == nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	ids := r.URL.Query()["connection_id"]
	if len(ids) != 1 || !domain.ValidScopeIdentifier(ids[0]) {
		h.reject(w, r, policy, 400, "invalid_request", "query_invalid")
		return
	}
	impact, err := h.gitLifecycle.GitImpact(r.Context(), principal.TenantID, ids[0])
	if err != nil {
		h.writeManagementMutationError(w, r, policy, err)
		return
	}
	if !principal.HasPermission(PermissionEnvironmentRead) {
		for i := range impact.Environments {
			impact.Environments[i].Name = ""
		}
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, 200, impact)
}

func (h *managementHandler) changeGitConnection(w http.ResponseWriter, r *http.Request) {
	policy := h.policiesByID[policyGitChange]
	principal, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok {
		h.reject(w, r, policy, 401, "unauthorized", "principal_missing")
		return
	}
	if !h.allowRate(w, r, policy, principal) {
		return
	}
	if h.gitLifecycle == nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	var input domain.GitChange
	if managementhttp.DecodeStrictJSON(r, policy.ManagementEndpointSecurityPolicy, &input) != nil || input.Validate() != nil {
		h.reject(w, r, policy, 400, "invalid_request", "request_body_invalid")
		return
	}
	if len(input.Grants) > 0 && !principal.HasPermission(PermissionRepositoryBindingManage) {
		h.reject(w, r, policy, 403, "forbidden", "permission_denied")
		return
	}
	event, ok := randomManagementEventID()
	if !ok {
		writeError(w, 503, "control_unavailable")
		return
	}
	replay, err := h.gitLifecycle.ChangeGitConnection(r.Context(), input, domain.RepositoryMutation{
		TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
		Operation: "git_connection." + input.Action, ResourceID: input.ID, ResourceRevision: input.Fingerprint,
		RequestDigest: input.Digest(), IdempotencyKey: r.Header.Get("Idempotency-Key"), EventID: event, OccurredAt: h.clock.Now().UTC(),
	})
	if err != nil {
		h.writeManagementMutationError(w, r, policy, err)
		return
	}
	if replay {
		w.Header().Set("Idempotency-Replayed", "true")
	}
	writeJSON(w, 200, map[string]string{"connection_id": input.ID, "action": input.Action})
}
