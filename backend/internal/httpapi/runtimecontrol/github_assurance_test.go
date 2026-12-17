package runtimecontrol

import (
	"context"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	sdk "github.com/domainry/domainry-identity-sdk"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type otpStub struct {
	sdk.ActionAssurance
	id, intent, user string
	verifications    int
}

func (o *otpStub) SaveGitHubChallenge(_ context.Context, id, intent string, _ time.Time) error {
	o.id = id
	o.intent = intent
	return nil
}
func (o *otpStub) ConsumeGitHubChallenge(_ context.Context, id, intent string) error {
	if o.id != id || o.intent != intent {
		return gov.ErrDenied
	}
	o.id = ""
	return nil
}
func (o *otpStub) BeginActionAssurance(_ context.Context, v sdk.BeginActionAssuranceRequest) (sdk.ProviderChallenge, error) {
	if v.AccessToken != "human-access-token" || v.TenantID != "tenant-a" {
		return sdk.ProviderChallenge{}, gov.ErrDenied
	}
	return sdk.ProviderChallenge{State: "challenge-state-1234", Provider: "totp", Status: sdk.ChallengeStatusActive, Purpose: "action_assurance", ExpiresAt: time.Now().Add(time.Minute).Format(time.RFC3339Nano)}, nil
}
func (o *otpStub) VerifyActionAssurance(_ context.Context, v sdk.VerifyActionAssuranceRequest) (sdk.ActionAssuranceReceipt, error) {
	o.verifications++
	if v.Code != "123456" || v.State != "challenge-state-1234" || v.AccessToken != "human-access-token" || v.TenantID != "tenant-a" || v.Provider != "totp" {
		return sdk.ActionAssuranceReceipt{}, gov.ErrDenied
	}
	return sdk.ActionAssuranceReceipt{TenantID: "tenant-a", SubjectID: sdk.SubjectID(o.user), Methods: []string{"otp"}, Token: "private-receipt", ExpiresAt: time.Now().Add(time.Minute).Format(time.RFC3339Nano)}, nil
}
func TestGitHubOTPBoundToIntent(t *testing.T) {
	for _, action := range []string{"approve", "merge"} {
		t.Run(action, func(t *testing.T) {
			permission, path := PermissionRepositoryConnectionManage, "changes"
			if action == "merge" {
				permission, path = PermissionRepositoryRead, "reviews"
			}
			calls := 0
			otp := &otpStub{user: "user-a"}
			h, err := NewManagementHandler(Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot, GitHubAssurance: otp, GitHubChallenges: otp,
				GitHubCommand: func(_ context.Context, tenant, user, key string, c gov.Command) (gov.Event, error) {
					if !c.VerifiedUntil.After(time.Now()) || c.Action != action || c.Subject != "8-abc-def" || c.Reason != "ok" || tenant != "tenant-a" || user != "user-a" {
						t.Fatal(c)
					}
					calls++
					return gov.Event{Kind: "ok"}, nil
				}}, &authenticatorStub{principal: managementPrincipalFor(permission)}, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: &managementQueriesStub{}}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
			if err != nil {
				t.Fatal(err)
			}
			send := func(phase, why, key string, want bool) {
				t.Helper()
				body := map[string]string{"repository_id": "7", "subject": "8-abc-def", "action": action, "revision": "1-0", "reason": why}
				if phase != "" {
					body["assurance"] = phase
				}
				if phase != "" && phase != "begin" {
					body["challenge_state"] = "challenge-state-1234"
					body["challenge_provider"] = "totp"
				}
				raw, _ := json.Marshal(body)
				req := httptest.NewRequest("POST", ManagementBasePath+"/github/"+path, strings.NewReader(string(raw)))
				req.Header.Set("Authorization", "Bearer human-access-token")
				req.Header.Set("Origin", "https://console.example.com")
				req.Header.Set("Content-Type", "application/json")
				req.Header.Set("Idempotency-Key", key)
				w := httptest.NewRecorder()
				h.ServeHTTP(w, req)
				if (w.Code == 200) != want || strings.Contains(w.Body.String(), "private-receipt") || strings.Contains(w.Body.String(), "123456") {
					t.Fatalf("%s %d %s", phase, w.Code, w.Body.String())
				}
			}
			send("", "ok", "otp-request", false)
			send("begin", "ok", "otp-request", true)
			send("123456", "other", "otp-request", false)
			send("123456", "ok", "otp-other", false)
			send("123456", "ok", "otp-request", true)
			send("123456", "ok", "otp-request", false)
			send("begin", "ok", "otp-request", true)
			otp.user = "wrong"
			send("123456", "ok", "otp-request", false)
			send("begin", "ok", "otp-request", true)
			send("555555", "ok", "otp-request", false)
			send("123456", "ok", "otp-request", false)
			if calls != 1 || otp.verifications != 3 {
				t.Fatal(calls, otp.verifications)
			}
		})
	}
}
