package runtimeconnections

import (
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strconv"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestResolveVerifiedBindsAccessTokenToExpectedRuntime(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if request.Method != http.MethodGet || request.URL.Path != runtimeIdentityPath || request.Header.Get("X-Secret-Key") != "runtime-access" ||
			request.Header.Get("Origin") != "" || request.Header.Get("Cookie") != "" {
			t.Fatalf("unexpected Runtime identity request: method=%s path=%s", request.Method, request.URL.Path)
		}
		response.Header().Set("Content-Type", "application/json")
		_, _ = response.Write([]byte(`{"runtimeId":"runtime-a"}`))
	}))
	defer server.Close()
	endpoint, _ := url.Parse(server.URL)
	port, _ := strconv.ParseUint(endpoint.Port(), 10, 16)
	policyJSON := fmt.Sprintf(`{"nodes":[{"node_id":"node-a","scheme":"http","host":"127.0.0.1","port_min":%d,"port_max":%d}]}`, port, port)
	policy, err := ParsePolicy([]byte(policyJSON), true)
	if err != nil {
		t.Fatal(err)
	}
	registry, _ := NewRegistry(policy)
	now := time.Now().UTC()
	connection := Connection{
		Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard", RuntimeID: "runtime-a", NodeID: "node-a", Endpoint: server.URL,
		AccessToken: "runtime-access", AccessExpiresAt: now.Add(time.Minute), PrincipalAccessToken: "principal-access", PrincipalExpiresAt: now.Add(5 * time.Minute), ControlToken: "control-access",
		ControlExpiresAt: now.Add(time.Minute), FencingRevision: 3, AuthorizationRevision: "revision-a",
	}
	if err := registry.ValidateNodeConnections("node-a", []Connection{connection}, now); err != nil {
		t.Fatal(err)
	}
	registry.ReplaceNodeConnections("node-a", []Connection{connection})
	resolved, err := registry.ResolveVerified(t.Context(), now, "tenant-a", "runtime-a")
	if err != nil || resolved.RuntimeID != "runtime-a" {
		t.Fatalf("resolved=%v err=%v", resolved, err)
	}
}

func TestResolveVerifiedAcceptsDevelopmentLocalDockerEndpoint(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if request.Method != http.MethodGet || request.URL.Path != runtimeIdentityPath || request.Header.Get("X-Secret-Key") != "runtime-access" {
			t.Fatalf("unexpected Runtime identity request: method=%s path=%s", request.Method, request.URL.Path)
		}
		response.Header().Set("Content-Type", "application/json")
		_, _ = response.Write([]byte(`{"runtimeId":"runtime-a"}`))
	}))
	defer server.Close()
	registry, err := NewRegistry(&Policy{development: true})
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	connection := Connection{
		Driver: domain.DriverLocalDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard",
		RuntimeID: "runtime-a", Endpoint: server.URL, AccessToken: "runtime-access", AccessExpiresAt: now.Add(time.Minute), FencingRevision: 3,
	}
	registry.connections[connectionKey(connection.TenantID, connection.RuntimeID)] = connection
	resolved, err := registry.ResolveVerified(t.Context(), now, "tenant-a", "runtime-a")
	if err != nil || resolved.Driver != domain.DriverLocalDocker {
		t.Fatalf("resolved=%v err=%v", resolved, err)
	}
}

func TestResolveVerifiedRejectsRuntimeIdentityMismatch(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		_, _ = response.Write([]byte(`{"runtimeId":"runtime-b"}`))
	}))
	defer server.Close()
	endpoint, _ := url.Parse(server.URL)
	port, _ := strconv.ParseUint(endpoint.Port(), 10, 16)
	policy, _ := ParsePolicy([]byte(fmt.Sprintf(`{"nodes":[{"node_id":"node-a","scheme":"http","host":"127.0.0.1","port_min":%d,"port_max":%d}]}`, port, port)), true)
	registry, _ := NewRegistry(policy)
	now := time.Now().UTC()
	connection := Connection{
		Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard", RuntimeID: "runtime-a", NodeID: "node-a", Endpoint: server.URL,
		AccessToken: "runtime-access", AccessExpiresAt: now.Add(time.Minute), PrincipalAccessToken: "principal-access", PrincipalExpiresAt: now.Add(5 * time.Minute), ControlToken: "control-access",
		ControlExpiresAt: now.Add(time.Minute), FencingRevision: 3, AuthorizationRevision: "revision-a",
	}
	if err := registry.ValidateNodeConnections("node-a", []Connection{connection}, now); err != nil {
		t.Fatal(err)
	}
	registry.ReplaceNodeConnections("node-a", []Connection{connection})
	if _, err := registry.ResolveVerified(t.Context(), now, "tenant-a", "runtime-a"); !errors.Is(err, ErrRuntimeConnectionUnavailable) {
		t.Fatalf("mismatched Runtime identity was accepted: %v", err)
	}
	if _, found := registry.resolve(now, "tenant-a", "runtime-a"); found {
		t.Fatal("mismatched Runtime connection remained cached")
	}
}

func TestRuntimeRequestsReuseOnlyUnchangedConnection(t *testing.T) {
	peers := make(chan string, 8)
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		peers <- r.RemoteAddr
		if r.URL.Path == runtimeIdentityPath {
			if r.Header.Get("X-Secret-Key") != "access" || r.Header.Get("X-Praxis-Control-Token") != "" {
				t.Error("identity authority changed")
			}
		} else if r.Header.Get("X-Praxis-Control-Token") != "control" || r.Header.Get("X-Secret-Key") != "" {
			t.Error("command authority changed")
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"runtimeId":"runtime-a"}`))
	}))
	defer server.Close()
	registry, err := NewRegistry(&Policy{development: true})
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	c := Connection{Driver: domain.DriverLocalDocker, TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a", Endpoint: server.URL, AccessToken: "access", ControlToken: "control", AccessExpiresAt: now.Add(time.Minute), FencingRevision: 3}
	verify := func() string {
		t.Helper()
		if _, err := registry.ResolveVerified(t.Context(), now, c.TenantID, c.RuntimeID); err != nil {
			t.Fatal(err)
		}
		return <-peers
	}
	registry.ReplaceNodeConnections("", []Connection{c})
	first := verify()
	var result struct {
		RuntimeID string `json:"runtimeId"`
	}
	if _, err := registry.runtimeControlRequest(t.Context(), c, http.MethodPost, "/praxis/v1/runtime/workspaces/command", nil, http.StatusOK, &result); err != nil {
		t.Fatal(err)
	}
	if <-peers != first || result.RuntimeID != c.RuntimeID {
		t.Fatal("command opened a second connection")
	}
	registry.ReplaceNodeConnections("", []Connection{c})
	if verify() != first {
		t.Fatal("unchanged publication dropped connection")
	}
	c.FencingRevision++
	registry.ReplaceNodeConnections("", []Connection{c})
	second := verify()
	if second == first {
		t.Fatal("connection survived fencing change")
	}
	registry.invalidate(c)
	registry.ReplaceNodeConnections("", []Connection{c})
	if verify() == second {
		t.Fatal("invalidated connection was reused")
	}
}
