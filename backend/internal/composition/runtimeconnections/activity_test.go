package runtimeconnections

import (
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestRuntimeActivityAcceptsBoundedAuthoritativeFact(t *testing.T) {
	now := time.Date(2026, 12, 10, 12, 0, 0, 0, time.UTC)
	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		assertRuntimeAuthorityHeaders(t, request)
		response.Header().Set("Content-Type", "application/json")
		switch request.URL.Path {
		case runtimeIdentityPath:
			_, _ = response.Write([]byte(`{"runtimeId":"runtime-a"}`))
		case "/praxis/v1/activity":
			_, _ = response.Write([]byte(`{"activeRuns":0,"lastActivityAt":` + timeValue(now.Add(-time.Hour)) + `}`))
		default:
			response.WriteHeader(http.StatusNotFound)
		}
	}))
	defer server.Close()
	registry, _ := NewRegistry(&Policy{development: true})
	connection := Connection{
		Driver: domain.DriverLocalDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard",
		RuntimeID: "runtime-a", Endpoint: server.URL, AccessToken: "runtime-access", AccessExpiresAt: now.Add(time.Minute),
		ControlToken: "control-access", ControlExpiresAt: now.Add(time.Minute), FencingRevision: 1,
	}
	registry.connections[connectionKey(connection.TenantID, connection.RuntimeID)] = connection
	activity, err := registry.RuntimeActivity(t.Context(), now, "tenant-a", "runtime-a")
	if err != nil || activity.ActiveRuns != 0 || !activity.LastActivityAt.Equal(now.Add(-time.Hour)) {
		t.Fatalf("activity=%+v err=%v", activity, err)
	}
}

func TestRuntimeActivityRejectsFutureFact(t *testing.T) {
	now := time.Date(2026, 12, 10, 12, 0, 0, 0, time.UTC)
	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		assertRuntimeAuthorityHeaders(t, request)
		response.Header().Set("Content-Type", "application/json")
		if request.URL.Path == runtimeIdentityPath {
			_, _ = response.Write([]byte(`{"runtimeId":"runtime-a"}`))
			return
		}
		_, _ = response.Write([]byte(`{"activeRuns":0,"lastActivityAt":` + timeValue(now.Add(time.Hour)) + `}`))
	}))
	defer server.Close()
	registry, _ := NewRegistry(&Policy{development: true})
	connection := Connection{
		Driver: domain.DriverLocalDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard",
		RuntimeID: "runtime-a", Endpoint: server.URL, AccessToken: "runtime-access", AccessExpiresAt: now.Add(time.Minute),
		ControlToken: "control-access", ControlExpiresAt: now.Add(time.Minute), FencingRevision: 1,
	}
	registry.connections[connectionKey(connection.TenantID, connection.RuntimeID)] = connection
	if _, err := registry.RuntimeActivity(t.Context(), now, "tenant-a", "runtime-a"); err == nil {
		t.Fatal("future Runtime activity fact was accepted")
	}
}

func timeValue(value time.Time) string {
	return strconv.FormatInt(value.UTC().UnixMilli(), 10)
}

func assertRuntimeAuthorityHeaders(t *testing.T, request *http.Request) {
	t.Helper()
	if request.URL.Path == runtimeIdentityPath {
		if request.Header.Get("X-Secret-Key") != "runtime-access" || request.Header.Get("X-Praxis-Control-Token") != "" {
			t.Fatalf("unexpected Runtime identity authority headers")
		}
		return
	}
	if request.Header.Get("X-Praxis-Control-Token") != "control-access" || request.Header.Get("X-Secret-Key") != "" {
		t.Fatalf("unexpected Runtime control authority headers")
	}
}
