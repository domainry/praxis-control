package runtimecontrol

import (
	"errors"
	"net/http"
	"strings"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type toolPolicyResponse struct {
	Revision      string                  `json:"revision"`
	DefaultAction domain.ToolPolicyAction `json:"default_action"`
	Rules         []domain.ToolPolicyRule `json:"rules"`
	UpdatedBy     string                  `json:"updated_by"`
	UpdatedAtMS   int64                   `json:"updated_at_ms"`
}

type putToolPolicyRequest struct {
	DefaultAction domain.ToolPolicyAction `json:"default_action"`
	Rules         []domain.ToolPolicyRule `json:"rules"`
}

func (handler *managementHandler) getToolPolicy(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyToolPolicyRead]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	value, err := handler.application.GetManagedToolPolicy(request.Context(), principal.TenantID, handler.clock.Now().UTC())
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	writeToolPolicy(response, http.StatusOK, value, false)
}

func (handler *managementHandler) putToolPolicy(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyToolPolicyUpdate]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	var input putToolPolicyRequest
	if managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input) != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "request_body_invalid")
		return
	}
	expectedRevision, err := expectedToolPolicyRevision(request)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "expected_revision_invalid")
		return
	}
	value, replayed, err := handler.application.PutManagedToolPolicy(request.Context(), domain.PutManagedToolPolicyInput{
		Principal: domain.ToolPolicyPrincipal{
			TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
		},
		DefaultAction: input.DefaultAction, Rules: input.Rules, ExpectedRevision: expectedRevision,
		IdempotencyKey: request.Header.Get("Idempotency-Key"),
	}, handler.clock.Now().UTC())
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrInvalid):
			handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "tool_policy_invalid")
		case errors.Is(err, domain.ErrConflict), errors.Is(err, domain.ErrIdempotencyConflict):
			handler.reject(response, request, policy, http.StatusConflict, "conflict", "tool_policy_conflict")
		default:
			writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		}
		return
	}
	writeToolPolicy(response, http.StatusOK, value, replayed)
}

func expectedToolPolicyRevision(request *http.Request) (string, error) {
	values := request.Header.Values("If-Match")
	if len(values) != 1 {
		return "", domain.ErrInvalid
	}
	value := strings.TrimSpace(values[0])
	if len(value) < 3 || value[0] != '"' || value[len(value)-1] != '"' {
		return "", domain.ErrInvalid
	}
	revision := value[1 : len(value)-1]
	if !domain.ValidScopeIdentifier(revision) {
		return "", domain.ErrInvalid
	}
	return revision, nil
}

func writeToolPolicy(response http.ResponseWriter, status int, policy domain.ToolPolicy, replayed bool) {
	response.Header().Set("ETag", `"`+policy.Revision+`"`)
	if replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	rules := make([]domain.ToolPolicyRule, len(policy.Rules))
	copy(rules, policy.Rules)
	writeJSON(response, status, toolPolicyResponse{
		Revision: policy.Revision, DefaultAction: policy.DefaultAction,
		Rules: rules, UpdatedBy: policy.UpdatedBy, UpdatedAtMS: policy.UpdatedAt.UnixMilli(),
	})
}
