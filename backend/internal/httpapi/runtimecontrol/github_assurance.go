package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"regexp"
	"slices"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type GitHubChallengeStore interface {
	SaveGitHubChallenge(context.Context, string, string, time.Time) error
	ConsumeGitHubChallenge(context.Context, string, string) error
}

type githubInput struct {
	gov.AccountCandidate
	gov.Command
	Assurance string `json:"assurance,omitempty"`
	Provider  string `json:"challenge_provider,omitempty"`
	State     string `json:"challenge_state,omitempty"`
}

var providerID = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,190}$`)
var challengeState = regexp.MustCompile(`^[a-zA-Z0-9_.:-]+$`)
var otpCode = regexp.MustCompile(`^[0-9]{6}$`)

func validChallenge(provider, state string) bool {
	return providerID.MatchString(provider) && len(state) >= 16 && len(state) <= 2048 && challengeState.MatchString(state)
}
func intentHash(parts ...any) string {
	raw, _ := json.Marshal(parts)
	sum := sha256.Sum256(raw)
	return hex.EncodeToString(sum[:])
}

// A challenge never authorizes a command by itself. After a successful OTP,
// the command still goes through all live repository and approval checks.
func (h *managementHandler) verifyGitHubAction(w http.ResponseWriter, r *http.Request, policy ManagementEndpointPolicy, in *githubInput) bool {
	deny := func() bool { h.reject(w, r, policy, 403, "verification_required", "permission_denied"); return false }
	if !in.RequiresOTP() {
		if in.Assurance != "" || in.Provider != "" || in.State != "" {
			return deny()
		}
		return true
	}
	ctx := r.Context()
	identity, ok := identitysdk.RequestIdentityFromContext(ctx)
	p := identity.Principal
	if !ok || identity.AccessToken == "" || p.Workload != nil || in.Code != "" || in.Verifier != "" {
		return deny()
	}
	if h.gitHubAssurance == nil || h.gitHubChallenges == nil {
		writeError(w, 503, "verification_unavailable")
		return false
	}
	tenant := identitysdk.TenantID(p.TenantID)
	binding := intentHash("github-action-v1", p.TenantID, p.UserID, identity.AccessToken, policy.ID, r.Header.Get("Idempotency-Key"), in.Command, in.AccountCandidate)
	if in.Assurance == "begin" && in.State == "" && in.Provider == "" {
		c, err := h.gitHubAssurance.BeginActionAssurance(ctx, identitysdk.BeginActionAssuranceRequest{AccessToken: identity.AccessToken, TenantID: tenant})
		expires, parseErr := time.Parse(time.RFC3339Nano, c.ExpiresAt)
		now := time.Now()
		if err != nil || parseErr != nil || !expires.After(now) || expires.After(now.Add(11*time.Minute)) || c.Status != identitysdk.ChallengeStatusActive || c.Purpose != "action_assurance" || c.Code != "" || c.AuthURL != "" || !validChallenge(c.Provider, c.State) {
			return deny()
		}
		if h.gitHubChallenges.SaveGitHubChallenge(ctx, intentHash(c.Provider, c.State), binding, expires) != nil {
			writeError(w, 503, "verification_unavailable")
			return false
		}
		w.Header().Set("Cache-Control", "no-store")
		out := map[string]string{"provider": c.Provider, "state": c.State, "expires_at": c.ExpiresAt, "destination": c.MaskedDestination}
		if in.Action == "link" {
			out["github_id"] = in.ID
			out["github_login"] = in.Login
		}
		writeJSON(w, 200, out)
		return false
	}
	if !otpCode.MatchString(in.Assurance) || !validChallenge(in.Provider, in.State) || h.gitHubChallenges.ConsumeGitHubChallenge(ctx, intentHash(in.Provider, in.State), binding) != nil {
		return deny()
	}
	receipt, err := h.gitHubAssurance.VerifyActionAssurance(ctx, identitysdk.VerifyActionAssuranceRequest{TenantID: tenant, AccessToken: identity.AccessToken, Provider: in.Provider, State: in.State, Code: in.Assurance})
	until, parseErr := time.Parse(time.RFC3339Nano, receipt.ExpiresAt)
	now := time.Now()
	if err != nil || parseErr != nil || !until.After(now) || until.After(now.Add(2*time.Minute)) || receipt.TenantID != tenant || string(receipt.SubjectID) != p.UserID || receipt.Token == "" || !slices.Equal(receipt.Methods, []string{"otp"}) {
		return deny()
	}
	in.VerifiedUntil = until
	return true
}
