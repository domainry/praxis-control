package runtimecontrol

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func TestGitHubEndpointBoundaries(t *testing.T) {
	principal := managementPrincipalFor(PermissionRepositoryRead)
	calls := 0
	handler, err := NewManagementHandler(Config{
		AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
		GitHubSources: func(context.Context, string, string, int64, int64) (any, error) {
			t.Fatal("non-admin accessed sources")
			return nil, nil
		},
		GitHubReadiness: func(_ context.Context, tenant, user string, id, n int64) (any, error) {
			if tenant != "tenant-a" || user != "user-a" || id != 7 || n != 11 {
				t.Fatal("readiness scope")
			}
			return map[string]int{"Number": 11}, nil
		},
		GitHubDashboard: func(_ context.Context, tenant, user string, id int64, admin bool) (any, error) {
			if tenant != "tenant-a" || user != "user-a" || id != 7 || admin {
				t.Fatal("scope")
			}
			return []string{"ok"}, nil
		},
		GitHubCommand: func(_ context.Context, tenant, user, key string, c gov.Command) (gov.Event, error) {
			if tenant != "tenant-a" || user != "user-a" || key != "review-request" || !((c.Code == "secretcode" && c.Action == "review") || (c.Code == "" && c.Action == "request-read" && c.Subject == "self")) {
				t.Fatal("command")
			}
			calls++
			return gov.Event{Kind: "review"}, nil
		},
	}, &authenticatorStub{principal: principal}, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: &managementQueriesStub{}}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
	if err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		path, action string
		ok           bool
	}{{"sources?repository_id=7&member_id=4", "", false}, {"inventory?repository_id=7", "", true}, {"readiness?repository_id=7&pull=11", "", true}, {"readiness?repository_id=7&pull=0", "", false}, {"readiness?repository_id=7&pull=11&pull=12", "", false}, {"reviews", "freeze", false}, {"changes", "freeze", false}, {"reviews", "review", true}, {"access-requests", "request-read", true}, {"access-requests", "approve", false}, {"access-requests", "freeze", false}, {"reviews", "request-read", false}} {
		method := "POST"
		body := `{"repository_id":"7","subject":"8-abc-def","revision":"1-0","reason":"review test","action":"` + tc.action + `","github_code":"secretcode","github_verifier":"` + strings.Repeat("x", 43) + `"}`
		if tc.path == "access-requests" {
			body = `{"repository_id":"7","subject":"self","revision":"1-0","reason":"test","action":"` + tc.action + `"}`
		}
		if tc.action == "" {
			method = "GET"
			body = ""
		}
		req := httptest.NewRequest(method, ManagementBasePath+"/github/"+tc.path, strings.NewReader(body))
		if method == "GET" {
			req = httptest.NewRequest(method, ManagementBasePath+"/github/"+tc.path, nil)
		}
		req.Header.Set("Authorization", "Bearer human-access-token")
		req.Header.Set("Origin", "https://console.example.com")
		if method == "POST" {
			req.Header.Set("Content-Type", "application/json")
			req.Header.Set("Idempotency-Key", "review-request")
		}
		w := httptest.NewRecorder()
		handler.ServeHTTP(w, req)
		if (w.Code == http.StatusOK) != tc.ok || strings.Contains(w.Body.String(), "secretcode") {
			t.Fatal(tc, w.Code, w.Body.String())
		}
	}
	if calls != 2 {
		t.Fatal(calls)
	}
}

func TestAuditHTTPConsentAndFilters(t *testing.T) {
	for _, permission := range []string{PermissionRepositoryConnectionManage, PermissionRepositoryRead} {
		calls := 0
		handler, err := NewManagementHandler(Config{
			AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
			GitHubAudit: func(_ context.Context, tenant, user string, q gov.AuditQuery) (gov.AuditPage, error) {
				calls++
				if user != "user-a" || tenant != "tenant-a" || q.Repository != 9 || q.Before != 10 || q.Pull != 8 || q.Task != "task-42" {
					t.Fatal(q)
				}
				return gov.AuditPage{Repository: 9}, nil
			},
		}, &authenticatorStub{principal: managementPrincipalFor(permission)}, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: &managementQueriesStub{}}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
		if err != nil {
			t.Fatal(err)
		}
		for _, query := range []string{"repository_id=9&pull=8&before=10&task=task-42", "repository_id=9&before=-1", "repository_id=9&task=bad%2Ftask", "repository_id=9&repository_id=10", "pull=8", "repository_id=9&other=x"} {
			req := httptest.NewRequest("GET", ManagementBasePath+"/github/audit?"+query, nil)
			req.Header.Set("Authorization", "Bearer human-access-token")
			req.Header.Set("Origin", "https://console.example.com")
			w := httptest.NewRecorder()
			handler.ServeHTTP(w, req)
			allowed := permission == PermissionRepositoryConnectionManage && strings.Contains(query, "task-42")
			if (w.Code == 200) != allowed || allowed && w.Header().Get("Cache-Control") != "no-store" {
				t.Fatal(permission, query, w.Code, w.Body.String())
			}
		}
		if permission == PermissionRepositoryConnectionManage && calls != 1 || permission == PermissionRepositoryRead && calls != 0 {
			t.Fatal(calls)
		}
	}
}
func TestSourceHTTPConsentAndFilters(t *testing.T) {
	for _, permission := range []string{PermissionRepositoryConnectionManage, PermissionRepositoryRead} {
		calls := 0
		handler, err := NewManagementHandler(Config{
			AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
			GitHubSources: func(_ context.Context, tenant, user string, id, member int64) (any, error) {
				calls++
				if user != "user-a" || tenant != "tenant-a" || id != 9 || member != 8 {
					t.Fatal(id, member)
				}
				return map[string]int{"Member": 8}, nil
			},
		}, &authenticatorStub{principal: managementPrincipalFor(permission)}, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: &managementQueriesStub{}}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
		if err != nil {
			t.Fatal(err)
		}
		for _, query := range []string{"repository_id=9&member_id=8", "repository_id=9&member_id=0", "repository_id=9&member_id=8&member_id=7", "member_id=8", "repository_id=9&member_id=8&unexpected=x"} {
			req := httptest.NewRequest("GET", ManagementBasePath+"/github/sources?"+query, nil)
			req.Header.Set("Authorization", "Bearer human-access-token")
			req.Header.Set("Origin", "https://console.example.com")
			w := httptest.NewRecorder()
			handler.ServeHTTP(w, req)
			allowed := permission == PermissionRepositoryConnectionManage && query == "repository_id=9&member_id=8"
			if (w.Code == 200) != allowed || allowed && w.Header().Get("Cache-Control") != "no-store" {
				t.Fatal(permission, query, w.Code, w.Body.String())
			}
		}
		if permission == PermissionRepositoryConnectionManage && calls != 1 || permission == PermissionRepositoryRead && calls != 0 {
			t.Fatal(calls)
		}
	}
}
