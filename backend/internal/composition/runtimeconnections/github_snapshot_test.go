package runtimeconnections

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestGitSnapshotVerifiedRuntime(t *testing.T) {
	now := time.Now()
	head := strings.Repeat("a", 40)
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		if strings.HasSuffix(r.URL.Path, "/execution-evidence") {
			if r.Header.Get("X-Praxis-Control-Token") != "control-token-v1" || r.Header.Get("X-Secret-Key") != "" {
				t.Error("wrong control identity")
			}
			fmt.Fprintf(w, `{"contractVersion":"praxis-code-execution-evidence-v1","workspaceId":"workspace-1","sessionId":"session-1","runId":"run-1","runStatus":"completed","observedAt":%d,"repository":{"branch":"main","head":"%s","clean":false,"observedChangeCount":1},"pullRequest":{"provider":"github","pullRequest":null}}`, now.UnixMilli(), head)
			return
		}
		if r.Header.Get("X-Secret-Key") != "user-access-token" || r.Header.Get("X-Praxis-Control-Token") != "" {
			t.Error("wrong access identity")
		}
		switch r.URL.Path {
		case runtimeIdentityPath:
			fmt.Fprint(w, `{"runtimeId":"runtime-1"}`)
		case "/praxis/v1/workspaces/workspace-1/git":
			fmt.Fprintf(w, `{"branch":"main","head":"%s","remoteUrl":null,"changes":[{"status":" M","path":"a+b c"}]}`, head)
		case "/praxis/v1/workspaces/workspace-1/file":
			fmt.Fprintf(w, `{"path":%q,"encoding":"utf8","content":"中文","sizeBytes":6,"truncated":%t}`, r.URL.Query().Get("path"), r.URL.Query().Get("path") != "a+b c")
		default:
			w.WriteHeader(404)
		}
	}))
	defer server.Close()
	registry, err := NewRegistry(&Policy{development: true})
	if err != nil {
		t.Fatal(err)
	}
	registry.connections[connectionKey("tenant-1", "runtime-1")] = Connection{
		Driver: domain.DriverLocalDocker, TenantID: "tenant-1", UserID: "user-1", ExecutionProfile: "standard",
		RuntimeID: "runtime-1", Endpoint: server.URL,
		AccessToken: "user-access-token", AccessExpiresAt: now.Add(time.Hour),
		ControlToken: "control-token-v1", ControlExpiresAt: now.Add(time.Hour),
		PrincipalAccessToken: "principal-token", PrincipalExpiresAt: now.Add(time.Hour),
		FencingRevision: 1, AuthorizationRevision: "auth-1",
	}
	s := gov.RunSource{Tenant: "tenant-1", Runtime: "runtime-1", User: "user-1", Workspace: "workspace-1", Session: "session-1", Run: "run-1"}
	other := s
	other.User = "other"
	if _, err := registry.GitFile(t.Context(), other, "a+b c"); err == nil {
		t.Fatal("cross-user access")
	}
	snapshot, err := registry.GitSnapshot(t.Context(), s)
	if err != nil || len(snapshot.Changes) != 1 {
		t.Fatal(err)
	}
	if text, err := registry.GitFile(t.Context(), s, snapshot.Changes[0].Path); err != nil || text != "中文" {
		t.Fatal(err, text)
	}
	if _, err := registry.GitFile(t.Context(), s, "truncated"); err == nil {
		t.Fatal("truncated file accepted")
	}
}
