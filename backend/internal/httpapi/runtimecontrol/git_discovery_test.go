package runtimecontrol

import (
	"context"
	"encoding/json"
	"fmt"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"io"
	"net/http"
	"net/http/httptest"
	"net/netip"
	"strconv"
	"strings"
	"testing"
)

type discoveryTransport func(*http.Request) *http.Response

func (f discoveryTransport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r), nil }

func TestDiscoverPagedRepositories(t *testing.T) {
	for _, tc := range []struct{ provider, origin, endpoint, header, auth string }{
		{"github", "https://github.com", "api.github.com/user/repos", "Authorization", "Bearer example-token"},
		{"github", "https://git.example.com", "git.example.com/api/v3/user/repos", "Authorization", "Bearer example-token"},
		{"gitea", "https://git.example.com", "git.example.com/api/v1/user/repos", "Authorization", "token example-token"},
		{"gitlab", "https://gitlab.com", "gitlab.com/api/v4/projects", "PRIVATE-TOKEN", "example-token"},
	} {
		t.Run(tc.provider, func(t *testing.T) {
			for page := 1; page <= 2; page++ {
				result, status := discoverPage(t.Context(), discoveryInput{tc.provider, tc.origin, "example-token", page}, discoveryTransport(func(r *http.Request) *http.Response {
					if r.URL.Host+r.URL.Path != tc.endpoint || r.Header.Get(tc.header) != tc.auth || r.URL.Query().Get("page") != strconv.Itoa(page) || strings.Contains(r.URL.String(), "example-token") {
						t.Fatal("unexpected discovery request")
					}
					name := "full_name"
					if tc.provider == "gitlab" {
						name = "path_with_namespace"
					}
					rows := []map[string]any{}
					for i := (page - 1) * 100; i < page*100 && i < 101; i++ {
						rows = append(rows, map[string]any{name: fmt.Sprintf("org/repo%d", i), "private": true, "visibility": "private", "default_branch": "trunk"})
					}
					data, _ := json.Marshal(rows)
					rel := "next"
					if page == 2 {
						rel = "prev"
					}
					return &http.Response{StatusCode: 200, Header: http.Header{"Link": {fmt.Sprintf(`<https://ignored.invalid/>; rel="%s"`, rel)}}, Body: io.NopCloser(strings.NewReader(string(data)))}
				}))
				if status != 200 || result.More != (page == 1) || len(result.Items) != map[int]int{1: 100, 2: 1}[page] {
					t.Fatalf("page %d status %d count %d", page, status, len(result.Items))
				}
				if first := result.Items[0]; first.Path != fmt.Sprintf("org/repo%d", (page-1)*100) || first.DefaultBranch != "trunk" || !first.Private {
					t.Fatal(first)
				}
			}
		})
	}
}
func TestDiscoveryLimits(t *testing.T) {
	for _, ip := range []string{"127.0.0.1", "::1", "169.254.169.254", "192.168.0.1", "10.0.0.1", "100.64.0.1", "fd00::1", "::ffff:127.0.0.1"} {
		if publicIP(netip.MustParseAddr(ip).Unmap()) {
			t.Fatal(ip)
		}
	}
	for _, code := range []int{200, 301, 401, 403, 500} {
		calls := 0
		out, status := discoverPage(t.Context(), discoveryInput{"github", "https://github.com", "example-token", 1}, discoveryTransport(func(*http.Request) *http.Response {
			calls++
			return &http.Response{StatusCode: code, Header: http.Header{"Location": {"https://redirect.invalid"}}, Body: io.NopCloser(strings.NewReader(`[{"full_name":"example-token"}]`))}
		}))
		if calls != 1 || status == 200 || len(out.Items) != 0 {
			t.Fatal(code, status, calls)
		}
	}
}
func TestDiscoverManagementRejectsLocalAndInvalidOrigins(t *testing.T) {
	for _, tc := range []struct {
		origin string
		status int
	}{{"https://127.0.0.1", 502}, {"https://git.example.com:8080", 400}} {
		app := newManagementMutationTestApplication(t, PermissionRepositoryConnectionManage)
		request := httptest.NewRequest("POST", ManagementBasePath+"/git-repositories/discover", strings.NewReader(fmt.Sprintf(`{"provider":"gitea","upstream_origin":"%s","token":"example-token","page":1}`, tc.origin)))
		request.Header.Set("Authorization", "Bearer human-access-token")
		request.Header.Set("Origin", "https://console.example.com")
		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("Idempotency-Key", "git-discover-a")
		response := httptest.NewRecorder()
		app.handler.ServeHTTP(response, request)
		if response.Code != tc.status || strings.Contains(response.Body.String(), "example-token") {
			t.Fatal(response.Code, response.Body.String())
		}
	}
}

func TestManagedSyncPinsStoredOriginAndClearsPAT(t *testing.T) {
	app := newManagementMutationTestApplication(t, PermissionRepositoryConnectionManage)
	h := app.handler.(*managementHandler)
	connection, err := domain.NewGitProviderConnection("tenant-a", "main", domain.GitProviderGitHub, "https://github.com", "secret-a", "grant-a", true)
	if err != nil {
		t.Fatal(err)
	}
	key := []byte("test-discovery-token")
	loads := 0
	h.gitDiscovery = func(ctx context.Context, tenant, user, id, rev string) (domain.GitProviderConnection, []byte, error) {
		loads++
		if tenant != "tenant-a" || user != "user-a" || id != "main" || rev != connection.Revision {
			t.Fatal("unexpected scope")
		}
		return connection, key, nil
	}
	h.discoveryTransport = discoveryTransport(func(r *http.Request) *http.Response {
		if r.URL.Host != "api.github.com" || r.Header.Get("Authorization") != "Bearer test-discovery-token" || r.URL.Query().Get("page") != "2" {
			t.Fatal("upstream mismatch")
		}
		return &http.Response{StatusCode: 200, Body: io.NopCloser(strings.NewReader(`[{"full_name":"org/one","private":true,"default_branch":"trunk","unwanted":"test-discovery-token"}]`))}
	})
	for _, extra := range []string{`,"upstream_origin":"https://other.example.com"`, `,"token":"injected"`, `,"expected_secret":"secret-a"`, ""} {
		req := httptest.NewRequest("POST", ManagementBasePath+"/git-repositories/sync", strings.NewReader(fmt.Sprintf(`{"connection_id":"main","revision":"%s","page":2%s}`, connection.Revision, extra)))
		req.Header.Set("Authorization", "Bearer human-access-token")
		req.Header.Set("Origin", "https://console.example.com")
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Idempotency-Key", "sync-test")
		res := httptest.NewRecorder()
		app.handler.ServeHTTP(res, req)
		if extra != "" {
			if res.Code != 400 || loads != 0 {
				t.Fatal(res.Code, loads)
			}
			continue
		}
		if res.Code != 200 || !strings.Contains(res.Body.String(), "org/one") || strings.Contains(res.Body.String(), "test-discovery-token") || loads != 1 {
			t.Fatal(res.Code, loads, res.Body.String())
		}
		if strings.Trim(string(key), "\x00") != "" {
			t.Fatal("credential retained")
		}
	}
	req := httptest.NewRequest("POST", ManagementBasePath+"/git-repositories/sync", strings.NewReader(fmt.Sprintf(`{"connection_id":"main","revision":"%s","page":2,"expected_secret":"wrong","expected_grant":"grant-a"}`, connection.Revision)))
	req.Header.Set("Authorization", "Bearer human-access-token")
	req.Header.Set("Origin", "https://console.example.com")
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Idempotency-Key", "sync-mismatch")
	res := httptest.NewRecorder()
	app.handler.ServeHTTP(res, req)
	if res.Code != 409 {
		t.Fatal(res.Code, res.Body.String())
	}
}

func TestPublicConnectionCheckUsesNoCredential(t *testing.T) {
	app := newManagementMutationTestApplication(t, PermissionRepositoryConnectionManage)
	h := app.handler.(*managementHandler)
	connection, err := domain.NewGitProviderConnection("tenant-a", "main", domain.GitProviderPublic, "https://github.com", "", "", true)
	if err != nil {
		t.Fatal(err)
	}
	h.gitDiscovery = func(context.Context, string, string, string, string) (domain.GitProviderConnection, []byte, error) {
		return connection, nil, nil
	}
	for _, tc := range []struct{ upstream, want int }{{200, 200}, {503, 502}} {
		called := false
		h.discoveryTransport = discoveryTransport(func(r *http.Request) *http.Response {
			called = true
			if r.Method != "HEAD" || r.URL.String() != "https://github.com/" || r.Header.Get("Authorization") != "" {
				t.Fatal("unexpected public probe")
			}
			return &http.Response{StatusCode: tc.upstream, Body: http.NoBody}
		})
		req := httptest.NewRequest("POST", ManagementBasePath+"/git-repositories/sync", strings.NewReader(fmt.Sprintf(`{"connection_id":"main","revision":"%s","page":1}`, connection.Revision)))
		req.Header.Set("Authorization", "Bearer human-access-token")
		req.Header.Set("Origin", "https://console.example.com")
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Idempotency-Key", fmt.Sprintf("probe-%d", tc.upstream))
		res := httptest.NewRecorder()
		app.handler.ServeHTTP(res, req)
		if !called || res.Code != tc.want {
			t.Fatal(res.Code, res.Body.String())
		}
	}
}
