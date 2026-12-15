package httpapi

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	conversationhttp "github.com/domainry/praxis-control/internal/httpapi/conversation"
	"github.com/domainry/praxis-control/internal/httpapi/frontendmodule"
	runtimehttp "github.com/domainry/praxis-control/internal/httpapi/runtimecontrol"
)

func TestRouterPublishesManagementAndFrontendOnOneHandler(t *testing.T) {
	frontend, err := frontendmodule.NewRoutes()
	if err != nil {
		t.Fatal(err)
	}
	management := http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if request.URL.Path != runtimehttp.ManagementBasePath+"/runtimes" {
			t.Fatalf("path=%q", request.URL.Path)
		}
		response.Header().Set("Content-Type", "application/json")
		_, _ = response.Write([]byte(`{"items":[]}`))
	})
	nodes := http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.WriteHeader(http.StatusOK)
	})
	conversations := http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.WriteHeader(http.StatusAccepted)
	})
	ok := http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) { response.WriteHeader(http.StatusOK) })
	router, err := NewRouter(RouterDependencies{
		Health: ok, Management: management, Nodes: nodes, Coding: conversations,
		Frontend: frontend, BrowserIdentity: ok, WorkspaceResolution: ok,
		ResourceDelegationWorkspaceOwnership: ok, DelegatedWorkspace: ok, RepositoryResolution: ok,
		ArtifactUploads: ok, Monitoring: ok,
	})
	if err != nil {
		t.Fatal(err)
	}
	for name, target := range map[string]string{
		"management":   runtimehttp.ManagementBasePath + "/runtimes",
		"nodes":        runtimehttp.NodeBasePath + "/heartbeat",
		"conversation": conversationhttp.BasePath + "/workspaces/workspace-a/sessions/session-a/runs",
		"descriptor":   frontendmodule.ModuleBasePath + "/module.json",
		"asset":        frontendmodule.ModuleBasePath + "/praxis-control-module.v0.5.12.js",
	} {
		t.Run(name, func(t *testing.T) {
			response := httptest.NewRecorder()
			router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, target, nil))
			expected := http.StatusOK
			if name == "conversation" {
				expected = http.StatusAccepted
			}
			if response.Code != expected {
				t.Fatalf("status=%d body=%q", response.Code, response.Body.String())
			}
		})
	}
	unknown := httptest.NewRecorder()
	router.ServeHTTP(unknown, httptest.NewRequest(http.MethodGet, "/internal", nil))
	if unknown.Code != http.StatusNotFound || unknown.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("status=%d headers=%v", unknown.Code, unknown.Header())
	}
}

func TestHealthHandlerUsesStableLowSensitivityResponses(t *testing.T) {
	tests := []struct {
		name   string
		check  ReadinessCheck
		status int
	}{
		{name: "live", status: http.StatusNoContent},
		{name: "ready", check: func(context.Context) error { return nil }, status: http.StatusNoContent},
		{name: "unavailable", check: func(context.Context) error { return errors.New("sensitive database detail") }, status: http.StatusServiceUnavailable},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			path := "/ready"
			if test.name == "live" {
				path = "/live"
			}
			response := httptest.NewRecorder()
			NewHealthHandler(test.check).ServeHTTP(response, httptest.NewRequest(http.MethodGet, path, nil))
			if response.Code != test.status || strings.Contains(response.Body.String(), "sensitive database detail") {
				t.Fatalf("status=%d body=%q", response.Code, response.Body.String())
			}
		})
	}
}
