package runtimecontrol

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-identity-sdk/serviceidentity"
)

type resourceDelegationWorkspaceRepositoryStub struct {
	tenantID    string
	userID      string
	workspaceID domain.WorkspaceID
	calls       int
	err         error
}

func (stub *resourceDelegationWorkspaceRepositoryStub) VerifyWorkspaceOwnership(
	_ context.Context,
	tenantID string,
	userID string,
	workspaceID domain.WorkspaceID,
) error {
	stub.calls++
	stub.tenantID, stub.userID, stub.workspaceID = tenantID, userID, workspaceID
	return stub.err
}

func TestResourceDelegationWorkspaceOwnershipUsesServiceTenantAndReturnsNoResourceData(t *testing.T) {
	repository := &resourceDelegationWorkspaceRepositoryStub{}
	handler := resourceDelegationWorkspaceTestHandler(t, repository, "praxis-identity")
	response := httptest.NewRecorder()

	handler.ServeHTTP(response, resourceDelegationWorkspaceRequest(`{"user_id":"user-a","workspace_id":"workspace-a"}`))

	if response.Code != http.StatusNoContent || response.Body.Len() != 0 || repository.calls != 1 ||
		repository.tenantID != "tenant-a" || repository.userID != "user-a" || repository.workspaceID != "workspace-a" {
		t.Fatalf("status=%d calls=%d tenant=%q user=%q workspace=%q body=%q", response.Code, repository.calls, repository.tenantID, repository.userID, repository.workspaceID, response.Body.String())
	}
}

func TestResourceDelegationWorkspaceOwnershipRejectsEveryOtherService(t *testing.T) {
	repository := &resourceDelegationWorkspaceRepositoryStub{}
	handler := resourceDelegationWorkspaceTestHandler(t, repository, "praxis-secret")
	response := httptest.NewRecorder()

	handler.ServeHTTP(response, resourceDelegationWorkspaceRequest(`{"user_id":"user-a","workspace_id":"workspace-a"}`))

	if response.Code != http.StatusForbidden || repository.calls != 0 {
		t.Fatalf("status=%d calls=%d", response.Code, repository.calls)
	}
}

func TestResourceDelegationWorkspaceOwnershipRejectsDuplicateIdentityFields(t *testing.T) {
	repository := &resourceDelegationWorkspaceRepositoryStub{}
	handler := resourceDelegationWorkspaceTestHandler(t, repository, "praxis-identity")
	response := httptest.NewRecorder()

	handler.ServeHTTP(response, resourceDelegationWorkspaceRequest(`{"user_id":"user-a","user_id":"user-b","workspace_id":"workspace-a"}`))

	if response.Code != http.StatusBadRequest || repository.calls != 0 {
		t.Fatalf("status=%d calls=%d", response.Code, repository.calls)
	}
}

func resourceDelegationWorkspaceTestHandler(
	t *testing.T,
	repository *resourceDelegationWorkspaceRepositoryStub,
	applicationKey string,
) http.Handler {
	t.Helper()
	principal := serviceidentity.Principal{
		Subject: "service:" + applicationKey, Audience: workspaceResolutionAudience,
		TenantID: "tenant-a", ApplicationKey: applicationKey, WorkloadKeyID: "workload-key",
		AuthorizationRevision: "revision-a", Grants: []serviceidentity.Grant{resourceDelegationWorkspaceOwnershipGrant},
		Assurance: serviceidentity.WorkloadKeyAssurance, IssuedAt: workspaceResolutionTestNow.Add(-time.Minute),
		ExpiresAt: workspaceResolutionTestNow.Add(time.Minute),
	}
	handler, err := NewResourceDelegationWorkspaceOwnershipHandler(workspaceResolutionVerifierStub{principal: principal}, repository)
	if err != nil {
		t.Fatal(err)
	}
	concrete := handler.(*resourceDelegationWorkspaceOwnershipHandler)
	concrete.now = func() time.Time { return workspaceResolutionTestNow }
	return concrete
}

func resourceDelegationWorkspaceRequest(body string) *http.Request {
	request := httptest.NewRequest(http.MethodPost, ResourceDelegationWorkspaceOwnershipPath, strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer service-token")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Accept", "application/json")
	return request
}
