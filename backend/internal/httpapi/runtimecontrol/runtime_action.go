package runtimecontrol

import (
	"context"
	"net/http"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type runtimeActionFunc func(context.Context, domain.RuntimeAction, domain.RepositoryMutation) (bool, error)

func (h *managementHandler) runtimeAction(w http.ResponseWriter, r *http.Request) {
	policy := h.policiesByID[policyRuntimeAction]
	actor, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || !actor.HasPermission(PermissionControlResourceRead) || !actor.HasPermission(PermissionWorkspaceRead) {
		h.reject(w, r, policy, 403, "forbidden", "permission_denied")
		return
	}
	if !h.allowRate(w, r, policy, actor) {
		return
	}
	var a domain.RuntimeAction
	if managementhttp.DecodeStrictJSON(r, policy.ManagementEndpointSecurityPolicy, &a) != nil || a.Validate() != nil {
		h.reject(w, r, policy, 400, "invalid_request", "request_body_invalid")
		return
	}
	event, ok := randomManagementEventID()
	if !ok || h.applyRuntimeAction == nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	replay, err := h.applyRuntimeAction(r.Context(), a, domain.RepositoryMutation{TenantID: actor.TenantID, UserID: actor.UserID, AuthorizationRevision: actor.AuthorizationRevision, IdempotencyKey: r.Header.Get("Idempotency-Key"), RequestDigest: a.Digest(), ResourceRevision: a.Digest(), EventID: event, Operation: "runtime." + a.Action, ResourceID: string(a.ID), OccurredAt: h.clock.Now().UTC()})
	if err != nil {
		h.writeManagementMutationError(w, r, policy, err)
		return
	}
	if replay {
		w.Header().Set("Idempotency-Replayed", "true")
	}
	writeJSON(w, 202, map[string]string{"runtime_id": string(a.ID), "action": a.Action})
}
