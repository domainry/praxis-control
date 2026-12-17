package runtimecontrol

import (
	"context"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type accountHTTPStub struct {
	t      *testing.T
	writes int
}

func (a *accountHTTPStub) Account(_ context.Context, tenant, user string) (gov.AccountStatus, error) {
	if tenant != "tenant-a" || user != "user-a" {
		a.t.Fatal("incorrect actor")
	}
	return gov.AccountStatus{ClientID: "test-app", Revision: "0"}, nil
}
func (a *accountHTTPStub) DiscoverAccount(_ context.Context, tenant, user, code, verifier string) (gov.AccountCandidate, error) {
	if code != "private-code" || verifier != strings.Repeat("x", 43) || tenant != "tenant-a" || user != "user-a" {
		a.t.Fatal("unchecked exchange")
	}
	return gov.AccountCandidate{ID: "42", Login: "dev"}, nil
}
func (a *accountHTTPStub) ChangeAccount(_ context.Context, tenant, user, key string, c gov.Command, candidate gov.AccountCandidate) (gov.AccountStatus, error) {
	if c.Code != "" || c.Verifier != "" || !c.VerifiedUntil.After(time.Now()) || candidate.ID != "42" || candidate.Login != "dev" || key != "account-request" || tenant != "tenant-a" || user != "user-a" {
		a.t.Fatal("bad verification")
	}
	a.writes++
	return gov.AccountStatus{ID: "42", Login: "dev", Active: true, Revision: "1"}, nil
}
func TestGitHubAccountRequiresProof(t *testing.T) {
	a := &accountHTTPStub{t: t}
	otp := &otpStub{user: "user-a"}
	h, err := NewManagementHandler(Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot, GitHubAssurance: otp, GitHubChallenges: otp, GitHubAccounts: a}, &authenticatorStub{principal: managementPrincipalFor(PermissionRepositoryRead)}, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: &managementQueriesStub{}}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
	if err != nil {
		t.Fatal(err)
	}
	send := func(method string, body map[string]string, expect bool) string {
		t.Helper()
		var data []byte
		if body != nil {
			data, _ = json.Marshal(body)
		}
		req := httptest.NewRequest(method, ManagementBasePath+"/github/account", strings.NewReader(string(data)))
		if body == nil {
			req = httptest.NewRequest(method, ManagementBasePath+"/github/account", nil)
		}
		req.Header.Set("Authorization", "Bearer human-access-token")
		req.Header.Set("Origin", "https://console.example.com")
		if body != nil {
			req.Header.Set("Content-Type", "application/json")
			req.Header.Set("Idempotency-Key", "account-request")
		}
		w := httptest.NewRecorder()
		h.ServeHTTP(w, req)
		if (w.Code == 200) != expect || strings.Contains(w.Body.String(), "private-code") || strings.Contains(w.Body.String(), "private-receipt") {
			t.Fatal(w.Code, w.Body.String())
		}
		return w.Body.String()
	}
	if !strings.Contains(send("GET", nil, true), "test-app") {
		t.Fatal("no app")
	}
	begin := map[string]string{"revision": "0", "action": "link", "assurance": "begin", "github_code": "private-code", "github_verifier": strings.Repeat("x", 43), "github_id": "42"}
	send("POST", begin, false)
	delete(begin, "github_id")
	if !strings.Contains(send("POST", begin, true), `"github_login":"dev"`) {
		t.Fatal("no verified login")
	}
	verify := map[string]string{"revision": "0", "action": "link", "assurance": "123456", "challenge_provider": "totp", "challenge_state": "challenge-state-1234", "github_id": "43", "github_login": "dev"}
	send("POST", verify, false)
	verify["github_id"] = "42"
	send("POST", verify, true)
	send("POST", verify, false)
	if a.writes != 1 || otp.verifications != 1 {
		t.Fatal(a.writes, otp.verifications)
	}
}
