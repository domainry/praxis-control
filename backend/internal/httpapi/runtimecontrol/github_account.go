package runtimecontrol

import (
	"context"
	"errors"
	"net/http"

	sdk "github.com/domainry/domainry-identity-sdk"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type GitHubAccounts interface {
	Account(context.Context, string, string) (gov.AccountStatus, error)
	DiscoverAccount(context.Context, string, string, string, string) (gov.AccountCandidate, error)
	ChangeAccount(context.Context, string, string, string, gov.Command, gov.AccountCandidate) (gov.AccountStatus, error)
}

func (h *managementHandler) githubAccount(w http.ResponseWriter, r *http.Request) {
	policy := h.policiesByID[policyAccount]
	if r.Method == http.MethodPost {
		policy = h.policiesByID[policyAccountChange]
	}
	ctx := r.Context()
	p, ok := sdk.PrincipalFromContext(ctx)
	if !ok || p.Workload != nil {
		h.reject(w, r, policy, 403, "forbidden", "permission_denied")
		return
	}
	if !h.allowRate(w, r, policy, p) {
		return
	}
	if h.gitHubAccounts == nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	v, err := h.gitHubAccounts.Account(ctx, p.TenantID, p.UserID)
	if err != nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	if r.Method == http.MethodGet {
		writeJSON(w, 200, v)
		return
	}
	var in githubInput
	if managementhttp.DecodeStrictJSON(r, policy.ManagementEndpointSecurityPolicy, &in) != nil || in.Repository != "" || in.Reason != "" || in.Subject != "" || !in.ChangesAccount() {
		h.reject(w, r, policy, 400, "invalid_request", "request_body_invalid")
		return
	}
	if in.Revision != v.Revision || v.Active != (in.Action == "unlink") {
		writeError(w, 409, "conflict")
		return
	}
	if in.Action == "link" && in.Assurance == "begin" {
		if in.ID != "" || in.Login != "" || in.State != "" || in.Provider != "" {
			writeError(w, 400, "invalid_request")
			return
		}
		in.AccountCandidate, err = h.gitHubAccounts.DiscoverAccount(ctx, p.TenantID, p.UserID, in.Code, in.Verifier)
		in.Code, in.Verifier = "", ""
		if err != nil {
			h.reject(w, r, policy, 403, "account_unverified", "permission_denied")
			return
		}
	} else if in.Action == "unlink" && (in.ID != "" || in.Login != "") {
		writeError(w, 400, "invalid_request")
		return
	}
	if !h.verifyGitHubAction(w, r, policy, &in) {
		return
	}
	result, err := h.gitHubAccounts.ChangeAccount(ctx, p.TenantID, p.UserID, r.Header.Get("Idempotency-Key"), in.Command, in.AccountCandidate)
	if errors.Is(err, gov.ErrStale) {
		writeError(w, 409, "conflict")
		return
	}
	if err != nil {
		h.reject(w, r, policy, 403, "account_unverified", "permission_denied")
		return
	}
	writeJSON(w, 200, result)
}
