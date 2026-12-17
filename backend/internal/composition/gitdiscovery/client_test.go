package gitdiscovery

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type fixedConnection struct{ connection domain.GitProviderConnection }

func (f fixedConnection) DiscoveryConnection(context.Context, string, string, string) (domain.GitProviderConnection, error) {
	return f.connection, nil
}

func TestCredentialUseBoundToStoredConnection(t *testing.T) {
	conn, err := domain.NewGitProviderConnection("tenant-a", "main", domain.GitProviderGitHub, "https://github.com", "secret-a", "grant-a", true)
	if err != nil {
		t.Fatal(err)
	}
	calls := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		var body map[string]string
		if json.NewDecoder(r.Body).Decode(&body) != nil || body["connection_key"] != "main" || body["route_key"] != "main" ||
			body["connection_revision"] != conn.DiscoveryRevision() || body["route_revision"] != conn.DiscoveryRevision() ||
			body["purpose"] != "git_discovery" || body["user_id"] != "user-a" || body["secret_id"] != "secret-a" || body["grant_id"] != "grant-a" ||
			r.Header.Get("Authorization") != "Bearer service-test" || r.Header.Get("Accept") != "application/octet-stream" {
			t.Error("unexpected service request")
			w.WriteHeader(403)
			return
		}
		w.Header().Set("Content-Type", "application/octet-stream")
		_, _ = w.Write([]byte("expected-test-token"))
	}))
	defer server.Close()
	c := &Client{store: fixedConnection{conn}, endpoint: server.URL, http: server.Client(), token: func(_ context.Context, tenant string) (string, error) {
		if tenant != "tenant-a" {
			t.Fatal(tenant)
		}
		return "service-test", nil
	}}
	for _, tc := range []struct{ tenant, id, rev string }{{"tenant-b", "main", conn.Revision}, {"tenant-a", "other", conn.Revision}, {"tenant-a", "main", "stale"}} {
		if _, _, err := c.Load(t.Context(), tc.tenant, "user-a", tc.id, tc.rev); err == nil {
			t.Fatal("invalid scope accepted")
		}
	}
	got, key, err := c.Load(t.Context(), "tenant-a", "user-a", "main", conn.Revision)
	defer clear(key)
	if err != nil || got != conn || string(key) != "expected-test-token" || calls != 1 {
		t.Fatal(err, calls)
	}
	changed := conn
	changed.UpstreamOrigin = "https://different.example.com"
	if changed.DiscoveryRevision() == conn.DiscoveryRevision() {
		t.Fatal("discovery grant reusable at a different origin")
	}
}
