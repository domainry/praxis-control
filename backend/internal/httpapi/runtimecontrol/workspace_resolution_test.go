package runtimecontrol

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	"github.com/domainry/praxis-identity-sdk/serviceidentity"
)

var workspaceResolutionTestNow = time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)

type workspaceResolutionVerifierStub struct {
	principal serviceidentity.Principal
	err       error
}

func (stub workspaceResolutionVerifierStub) Verify(
	_, _ string,
	_ serviceidentity.Grant,
	_ time.Time,
) (serviceidentity.Principal, error) {
	return stub.principal, stub.err
}

type workspaceResolutionRepositoryStub struct {
	resolved handlers.ConversationRuntime
	calls    int
}

func (stub *workspaceResolutionRepositoryStub) ResolveConversationRuntime(
	_ context.Context,
	tenantID string,
	userID string,
	workspaceID domain.WorkspaceID,
) (handlers.ConversationRuntime, error) {
	stub.calls++
	if stub.resolved.TenantID != tenantID || stub.resolved.UserID != userID || stub.resolved.WorkspaceID != workspaceID {
		return handlers.ConversationRuntime{}, handlers.ErrConversationRuntimeNotFound
	}
	return stub.resolved, nil
}

func TestWorkspaceResolutionUsesServicePrincipalTenantAndReadyBinding(t *testing.T) {
	repository := &workspaceResolutionRepositoryStub{resolved: handlers.ConversationRuntime{
		TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a", WorkspaceID: "workspace-a",
	}}
	handler := workspaceResolutionTestHandler(t, repository)
	request := workspaceResolutionRequestFor(`{"user_id":"user-a","runtime_id":"runtime-a","workspace_id":"workspace-a"}`)
	response := httptest.NewRecorder()

	handler.ServeHTTP(response, request)

	if response.Code != http.StatusOK || repository.calls != 1 || strings.Contains(response.Body.String(), "access_token") {
		t.Fatalf("status=%d calls=%d body=%s", response.Code, repository.calls, response.Body.String())
	}
}

func TestWorkspaceResolutionAllowsSecretBrokerToRecheckBinding(t *testing.T) {
	repository := &workspaceResolutionRepositoryStub{resolved: handlers.ConversationRuntime{
		TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a", WorkspaceID: "workspace-a",
	}}
	handler := workspaceResolutionTestHandlerForApplication(t, repository, "praxis-secret")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, workspaceResolutionRequestFor(`{"user_id":"user-a","runtime_id":"runtime-a","workspace_id":"workspace-a"}`))
	if response.Code != http.StatusOK || repository.calls != 1 {
		t.Fatalf("status=%d calls=%d body=%s", response.Code, repository.calls, response.Body.String())
	}
}

func TestWorkspaceResolutionRejectsCallerAuthoredTenantBeforeRepository(t *testing.T) {
	repository := &workspaceResolutionRepositoryStub{}
	handler := workspaceResolutionTestHandler(t, repository)
	request := workspaceResolutionRequestFor(`{"user_id":"user-a","runtime_id":"runtime-a","workspace_id":"workspace-a"}`)
	request.Header.Set("X-Praxis-Tenant-ID", "tenant-b")
	response := httptest.NewRecorder()

	handler.ServeHTTP(response, request)

	if response.Code != http.StatusBadRequest || repository.calls != 0 {
		t.Fatalf("status=%d calls=%d", response.Code, repository.calls)
	}
}

func TestWorkspaceResolutionRejectsRuntimeOutsideWorkspaceBinding(t *testing.T) {
	repository := &workspaceResolutionRepositoryStub{resolved: handlers.ConversationRuntime{
		TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a", WorkspaceID: "workspace-a",
	}}
	handler := workspaceResolutionTestHandler(t, repository)
	request := workspaceResolutionRequestFor(`{"user_id":"user-a","runtime_id":"runtime-b","workspace_id":"workspace-a"}`)
	response := httptest.NewRecorder()

	handler.ServeHTTP(response, request)

	if response.Code != http.StatusForbidden || repository.calls != 1 {
		t.Fatalf("status=%d calls=%d", response.Code, repository.calls)
	}
}

func workspaceResolutionTestHandler(t *testing.T, repository *workspaceResolutionRepositoryStub) http.Handler {
	return workspaceResolutionTestHandlerForApplication(t, repository, "praxis-llm-gateway")
}

func workspaceResolutionTestHandlerForApplication(
	t *testing.T,
	repository *workspaceResolutionRepositoryStub,
	applicationKey string,
) http.Handler {
	t.Helper()
	principal := serviceidentity.Principal{
		Subject: "service:" + applicationKey, Audience: workspaceResolutionAudience,
		TenantID: "tenant-a", ApplicationKey: applicationKey, WorkloadKeyID: "workload-key",
		AuthorizationRevision: "revision-a", Grants: []serviceidentity.Grant{workspaceResolutionGrant},
		Assurance: serviceidentity.WorkloadKeyAssurance, IssuedAt: workspaceResolutionTestNow.Add(-time.Minute),
		ExpiresAt: workspaceResolutionTestNow.Add(time.Minute),
	}
	handler, err := NewWorkspaceResolutionHandler(workspaceResolutionVerifierStub{principal: principal}, repository)
	if err != nil {
		t.Fatal(err)
	}
	concrete := handler.(*workspaceResolutionHandler)
	concrete.now = func() time.Time { return workspaceResolutionTestNow }
	return concrete
}

func workspaceResolutionRequestFor(body string) *http.Request {
	request := httptest.NewRequest(http.MethodPost, WorkspaceResolutionPath, strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer service-token")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Accept", "application/json")
	return request
}

func TestRepositoryResolutionReturnsOnlyBindingGrant(t *testing.T) {
	for _, app := range []string{"praxis-git-broker", "praxis-secret"} {
		principal := serviceidentity.Principal{
			Subject: "service:" + app, ApplicationKey: app, Audience: workspaceResolutionAudience, TenantID: "tenant-a",
			Assurance: serviceidentity.WorkloadKeyAssurance, AuthorizationRevision: "revision-a", Grants: []serviceidentity.Grant{repositoryResolutionGrant}, ExpiresAt: time.Now().Add(time.Minute),
		}
		handler, err := NewRepositoryResolutionHandler(workspaceResolutionVerifierStub{principal: principal}, RepositoryResolverFunc(func(_ context.Context, input domain.RepositoryResolutionRequest) (domain.RepositoryResolution, error) {
			return domain.RepositoryResolution{Request: input, Binding: domain.RepositoryBinding{RepositoryBindingID: input.RepositoryBindingID, CredentialGrantID: "grant-" + input.RepositoryBindingID}, Connection: domain.GitProviderConnection{CredentialGrantID: "connection-grant"}}, nil
		}))
		if err != nil {
			t.Fatal(err)
		}
		for _, id := range []string{"one", "two"} {
			req := workspaceResolutionRequestFor(`{"user_id":"user-a","runtime_id":"runtime-a","workspace_id":"workspace-a","repository_binding_id":"` + id + `","binding_revision":"sha256:` + strings.Repeat("a", 64) + `","operation":"fetch"}`)
			req.URL.Path = RepositoryResolutionPath
			res := httptest.NewRecorder()
			handler.ServeHTTP(res, req)
			if res.Code != 200 || !strings.Contains(res.Body.String(), `"credential_grant_id":"grant-`+id+`"`) || strings.Contains(res.Body.String(), "connection-grant") {
				t.Fatal(app, res.Code, res.Body.String())
			}
		}
	}
}
