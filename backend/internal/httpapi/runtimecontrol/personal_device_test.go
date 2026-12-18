package runtimecontrol

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestPersonalDeviceGrantHTTPFlow(t *testing.T) {
	t.Setenv("PRAXIS_ALLOW_LOCAL_EXECUTION", "true")
	ops := workspaceHTTPOperations(&workspaceHTTPStub{})
	h, err := NewWorkspaceHandler(
		Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}},
		&authenticatorStub{principal: workspacePrincipal(PermissionWorkspaceRead)},
		ops,
	)
	if err != nil {
		t.Fatal(err)
	}
	post := func(path, body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodPost, CodeBasePath+path, strings.NewReader(body))
		req.Header.Set("Authorization", "Bearer human-access-token")
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		h.ServeHTTP(w, req)
		return w
	}

	// 1. Issue grant without creating any cloud runtime or node.
	w := post("/personal-devices/grants", `{"deviceId":"mac-01","deviceOs":"darwin","boundProjectPaths":["/work/app"],"authorizedModelRoutes":["gpt-5"],"ttlSeconds":3600}`)
	if w.Code != http.StatusOK {
		t.Fatalf("issue got %d %s", w.Code, w.Body.String())
	}
	var issued struct {
		GrantID string `json:"GrantID"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &issued); err != nil || issued.GrantID == "" {
		t.Fatalf("unexpected issue body: %s", w.Body.String())
	}

	// 2. Verify valid admission succeeds.
	w = post("/personal-devices/grants/verify", `{"grantId":"`+issued.GrantID+`","deviceId":"mac-01","projectPath":"/work/app","modelRoute":"gpt-5"}`)
	if w.Code != http.StatusOK {
		t.Fatalf("verify valid got %d %s", w.Code, w.Body.String())
	}

	// 3. Unauthorized route rejected (403).
	w = post("/personal-devices/grants/verify", `{"grantId":"`+issued.GrantID+`","deviceId":"mac-01","projectPath":"/work/app","modelRoute":"bad-route"}`)
	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for bad route, got %d", w.Code)
	}

	// 4. Open & attach session, then revoke -> subsequent verify rejected (403).
	w = post("/personal-devices/sessions/attach", `{"sessionId":"sess-1","grantId":"`+issued.GrantID+`","deviceId":"mac-01","openNew":true}`)
	if w.Code != http.StatusOK {
		t.Fatalf("attach got %d %s", w.Code, w.Body.String())
	}
	t.Setenv("PRAXIS_ALLOW_LOCAL_EXECUTION", "false")
	for _, path := range []string{"/personal-devices/grants", "/personal-devices/grants/verify", "/personal-devices/grants/renew", "/personal-devices/sessions/attach"} {
		if denied := post(path, `{"grantId":"`+issued.GrantID+`","deviceId":"mac-01"}`); denied.Code != http.StatusForbidden {
			t.Fatalf("disabled local policy allowed %s: %d", path, denied.Code)
		}
	}
	w = post("/personal-devices/grants/revoke", `{"grantId":"`+issued.GrantID+`","reason":"logout"}`)
	if w.Code != http.StatusOK {
		t.Fatalf("revoke got %d %s", w.Code, w.Body.String())
	}
	t.Setenv("PRAXIS_ALLOW_LOCAL_EXECUTION", "true")
	w = post("/personal-devices/grants/verify", `{"grantId":"`+issued.GrantID+`","deviceId":"mac-01","projectPath":"/work/app","modelRoute":"gpt-5"}`)
	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403 after revoke, got %d", w.Code)
	}

	// 5. Execution placement returns enterprise decision (B01/C01).
	req := httptest.NewRequest(http.MethodGet, CodeBasePath+"/execution-placement", nil)
	req.Header.Set("Authorization", "Bearer human-access-token")
	wPlace := httptest.NewRecorder()
	h.ServeHTTP(wPlace, req)
	if wPlace.Code != http.StatusOK || !strings.Contains(wPlace.Body.String(), `"allowLocal":true`) {
		t.Fatalf("execution-placement got %d %s", wPlace.Code, wPlace.Body.String())
	}
}

func TestExecutionPlacement(t *testing.T) {
	for _, tc := range []struct {
		name, query, local, mode, state string
		failure                         error
		status                          int
	}{
		{"local", "", "true", "local", "", nil, 200},
		{"blocked", "", "false", "blocked", "", nil, 200},
		{"ready", "/project-a", "false", "cloud", "ready", nil, 200},
		{"unreachable", "", "true", "cloud", "unavailable", nil, 200},
		{"sleeping", "", "true", "cloud", "sleeping", nil, 200},
		{"binding denied", "/project-a", "true", "", "", domain.ErrProjectDenied, 403},
		{"unknown", "/project-a", "true", "", "", domain.ErrNotFound, 403},
		{"storage error", "", "true", "", "", errors.New("db"), 503},
		{"invalid", "/bad%2Fpath", "true", "", "", nil, 400},
		{"ambiguous", "?workspaceId=first&workspaceId=second", "true", "", "", nil, 400},
	} {
		t.Run(tc.name, func(t *testing.T) {
			t.Setenv("PRAXIS_ALLOW_LOCAL_EXECUTION", tc.local)
			ops := workspaceHTTPOperations(&workspaceHTTPStub{})
			ops.Placement = func(_ context.Context, tenant, user string, id domain.WorkspaceID, _ time.Time) (domain.ExecutionPlacement, error) {
				if tenant != "tenant-a" || user != "user-a" || tc.status == 400 || (tc.query != "" && id != "project-a") {
					t.Fatalf("unexpected scope %s %s %s", tenant, user, id)
				}
				if tc.state != "" {
					id = "project-a"
				}
				return domain.ExecutionPlacement{WorkspaceID: id, State: tc.state}, tc.failure
			}
			h, err := NewWorkspaceHandler(Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}}, &authenticatorStub{principal: workspacePrincipal(PermissionWorkspaceRead)}, ops)
			if err != nil {
				t.Fatal(err)
			}
			req := httptest.NewRequest(http.MethodGet, CodeBasePath+"/execution-placement"+tc.query, nil)
			req.Header.Set("Authorization", "Bearer human-access-token")
			w := httptest.NewRecorder()
			h.ServeHTTP(w, req)
			if w.Code != tc.status {
				t.Fatalf("unexpected %d %s", w.Code, w.Body.String())
			}
			var got struct {
				Mode, CloudState, WorkspaceID string
				HasCloudRuntime               bool
			}
			if json.Unmarshal(w.Body.Bytes(), &got) != nil || got.Mode != tc.mode || got.CloudState != tc.state || got.HasCloudRuntime != (tc.state != "") || (tc.state != "" && got.WorkspaceID != "project-a") {
				t.Fatal(w.Body.String())
			}
		})
	}
}
