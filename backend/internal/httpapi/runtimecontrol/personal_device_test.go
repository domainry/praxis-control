package runtimecontrol

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestPersonalDeviceGrantHTTPFlow(t *testing.T) {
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
	w = post("/personal-devices/grants/revoke", `{"grantId":"`+issued.GrantID+`","reason":"logout"}`)
	if w.Code != http.StatusOK {
		t.Fatalf("revoke got %d %s", w.Code, w.Body.String())
	}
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
