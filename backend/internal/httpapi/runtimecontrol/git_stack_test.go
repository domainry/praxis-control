package runtimecontrol

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestRepositoryStack(t *testing.T) {
	for _, tc := range []struct{ provider, host, endpoint, auth, tree, want string }{
		{"github", "github.com", "api.github.com/repos/acme/api/git/trees/feature%2Fa", "Bearer key", `{"tree":[{"type":"blob","path":"go.mod"},{"type":"blob","path":"vendor/lib/package.json"}]}`, "go"},
		{"gitea", "gitea.example.com", "gitea.example.com/api/v1/repos/acme/api/git/trees/feature%2Fa", "token key", `{"tree":[{"type":"blob","path":"app/pyproject.toml"},{"type":"tree","path":"package.json"}]}`, "python"},
		{"gitlab", "gitlab.com", "gitlab.com/api/v4/projects/acme%2Fapi/repository/tree", "key", `[{"type":"blob","path":"web/package.json"}]`, "fullstack"},
		{"public", "github.com", "api.github.com/repos/acme/api/git/trees/feature%2Fa", "", `{"tree":[{"type":"blob","path":"web/tsconfig.json"}],"truncated":true}`, "nodejs"},
		{"public", "github.com", "api.github.com/repos/acme/api/git/trees/feature%2Fa", "", `{"tree":[{"type":"blob","path":"tests/fixtures/go.mod"}]}`, ""},
	} {
		t.Run(tc.provider, func(t *testing.T) {
			b := domain.RepositoryBinding{RepositoryPath: "acme/api.git", DefaultBranch: "feature/a", Access: domain.RepositoryReadOnly}
			c := domain.GitProviderConnection{Provider: domain.GitProvider(tc.provider), UpstreamOrigin: "https://" + tc.host}
			result, err := inspectTree(t.Context(), b, c, "key", discoveryTransport(func(r *http.Request) *http.Response {
				auth := r.Header.Get("Authorization") + r.Header.Get("Private-Token")
				if r.URL.Host+r.URL.EscapedPath() != tc.endpoint || auth != tc.auth || r.URL.Query().Get("recursive") == "" {
					t.Fatal("unexpected tree request")
				}
				h := http.Header{}
				body := tc.tree
				if tc.provider == "gitlab" {
					if r.URL.Query().Get("ref") != b.DefaultBranch {
						t.Fatal("wrong ref")
					}
					if r.URL.Query().Get("page") == "1" {
						h.Set("X-Next-Page", "2")
					} else {
						body = `[{"type":"blob","path":"api/go.mod"}]`
					}
				}
				return &http.Response{StatusCode: 200, Header: h, Body: io.NopCloser(strings.NewReader(body))}
			}))
			if err != nil || result.Profile != tc.want || result.Partial != strings.Contains(tc.tree, "truncated") {
				t.Fatalf("%+v %v", result, err)
			}
			for _, file := range result.Files {
				if strings.Contains(file, "/") {
					t.Fatal("leaked path")
				}
			}
		})
	}
}

func TestStackInspectionFailureStatus(t *testing.T) {
	for _, tc := range []struct {
		cause  error
		status int
		code   string
	}{
		{domain.ErrProjectDenied, 403, "repository_access_denied"},
		{domain.ErrConflict, 409, "connection_unavailable"},
		{context.DeadlineExceeded, 503, "discovery_unavailable"},
	} {
		t.Run(tc.code, func(t *testing.T) {
			principal := managementPrincipalFor(PermissionEnvironmentBlueprintManage)
			read := managementPrincipalFor(PermissionRepositoryRead)
			read.AccessBundle.DataPolicies[0].Key = "repository-read"
			principal.AccessBundle.DataPolicies = append(principal.AccessBundle.DataPolicies, read.AccessBundle.DataPolicies...)
			principal.AccessBundle.FunctionGrants = append(principal.AccessBundle.FunctionGrants, read.AccessBundle.FunctionGrants...)
			handler, err := NewManagementHandler(Config{
				AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
				StackBinding: func(context.Context, string, string, string) (domain.RepositoryBinding, domain.GitProviderConnection, error) {
					return domain.RepositoryBinding{}, domain.GitProviderConnection{}, tc.cause
				},
			}, &authenticatorStub{principal: principal}, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: &managementQueriesStub{}}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
			if err != nil {
				t.Fatal(err)
			}
			req := httptest.NewRequest("POST", ManagementBasePath+"/git-repositories/stack", strings.NewReader(`{"repository_binding_id":"repo-a"}`))
			req.Header.Set("Authorization", "Bearer human-access-token")
			req.Header.Set("Origin", "https://console.example.com")
			req.Header.Set("Content-Type", "application/json")
			req.Header.Set("Idempotency-Key", "git-stack-a")
			w := httptest.NewRecorder()
			handler.ServeHTTP(w, req)
			if w.Code != tc.status || !strings.Contains(w.Body.String(), tc.code) {
				t.Fatalf("got %d %s", w.Code, w.Body.String())
			}
		})
	}
}
