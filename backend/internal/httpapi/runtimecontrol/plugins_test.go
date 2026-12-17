package runtimecontrol

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestWorkspacePluginDelivery(t *testing.T) {
	ops := workspaceHTTPOperations(&workspaceHTTPStub{})
	calls := 0
	ops.Plugins = func(_ context.Context, tenant, user string, req PluginRequest) (json.RawMessage, error) {
		calls++
		if tenant != "tenant-a" || user != "user-a" || req.Workspace != "ws-ui" || req.Runtime != "runtime-a" {
			t.Fatal("unexpected owner or target")
		}
		return json.RawMessage(`{"clients":[]}`), nil
	}
	h, err := NewWorkspaceHandler(Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}}, &authenticatorStub{principal: workspacePrincipal(PermissionWorkspaceRead)}, ops)
	if err != nil {
		t.Fatal(err)
	}
	for extra, want := range map[string]int{"": 200, `,"ticket":"` + strings.Repeat("f", 64) + `"`: 200, `,"ticket":"short"`: 400, `,"plan":{}`: 400, `,"user":"other"`: 400, `,"path":"file"`: 400} {
		req := httptest.NewRequest("POST", CodeBasePath+"/workspaces/plugins", strings.NewReader(`{"workspace":"ws-ui","runtime":"runtime-a"`+extra+"}"))
		req.Header.Set("Authorization", "Bearer human-access-token")
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		h.ServeHTTP(w, req)
		if w.Code != want || (want == http.StatusOK && strings.TrimSpace(w.Body.String()) != `{"clients":[]}`) {
			t.Errorf("field %s got %d %q", extra, w.Code, w.Body.String())
		}
	}
	if calls != 2 {
		t.Fatal(calls)
	}
}
