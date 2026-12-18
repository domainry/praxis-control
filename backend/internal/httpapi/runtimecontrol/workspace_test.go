package runtimecontrol

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestWorkspaceCommandBindsIdempotencyHeaderToCommandID(t *testing.T) {
	stub := &workspaceHTTPStub{}
	authenticator := &authenticatorStub{principal: workspacePrincipal(PermissionWorkspaceManage)}
	handler, err := NewWorkspaceHandler(Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}}, authenticator, workspaceHTTPOperations(stub))
	if err != nil {
		t.Fatal(err)
	}
	body := `{"command":"delete","params":{"commandId":"delete-a","workspaceId":"workspace-a","deleteData":false}}`
	request := httptest.NewRequest(http.MethodPost, CodeBasePath+"/workspaces/command", strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "delete-b")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)

	if response.Code != http.StatusBadRequest || stub.calls != 0 {
		t.Fatalf("status=%d calls=%d body=%s", response.Code, stub.calls, response.Body.String())
	}

	request = httptest.NewRequest(http.MethodPost, CodeBasePath+"/workspaces/command", strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "delete-a")
	response = httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK || stub.calls != 1 || stub.tenantID != "tenant-a" || stub.userID != "user-a" {
		t.Fatalf("status=%d calls=%d tenant=%q user=%q body=%s", response.Code, stub.calls, stub.tenantID, stub.userID, response.Body.String())
	}
}

func TestWorkspaceReadRejectsSelfReportedIdentityBeforeAuthentication(t *testing.T) {
	stub := &workspaceHTTPStub{}
	authenticator := &authenticatorStub{principal: workspacePrincipal(PermissionWorkspaceRead)}
	handler, err := NewWorkspaceHandler(Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}}, authenticator, workspaceHTTPOperations(stub))
	if err != nil {
		t.Fatal(err)
	}
	request := httptest.NewRequest(http.MethodGet, CodeBasePath+"/config", nil)
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("X-Tenant-ID", "tenant-b")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)

	if response.Code != http.StatusBadRequest || authenticator.calls != 0 || stub.calls != 0 {
		t.Fatalf("status=%d auth=%d calls=%d body=%s", response.Code, authenticator.calls, stub.calls, response.Body.String())
	}
}

func TestWorkspaceNodeDirectoryUsesAuthenticatedTenantAndUser(t *testing.T) {
	stub := &workspaceHTTPStub{}
	authenticator := &authenticatorStub{principal: workspacePrincipal(PermissionWorkspaceRead)}
	handler, err := NewWorkspaceHandler(Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}}, authenticator, workspaceHTTPOperations(stub))
	if err != nil {
		t.Fatal(err)
	}
	request := httptest.NewRequest(http.MethodGet, CodeBasePath+"/nodes", nil)
	request.Header.Set("Authorization", "Bearer human-access-token")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK || stub.calls != 1 || stub.tenantID != "tenant-a" || stub.userID != "user-a" {
		t.Fatalf("status=%d calls=%d tenant=%q user=%q", response.Code, stub.calls, stub.tenantID, stub.userID)
	}
}

func TestWorkspaceProfileConflictHasStableHTTPResponse(t *testing.T) {
	response := httptest.NewRecorder()
	writeWorkspaceCommandError(response, domain.ErrRuntimeProfileConflict)
	if response.Code != http.StatusConflict || !strings.Contains(response.Body.String(), `"runtime_profile_conflict"`) {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
}

func TestWorkspaceListRejectsTransportIdempotencyKey(t *testing.T) {
	stub := &workspaceHTTPStub{}
	authenticator := &authenticatorStub{principal: workspacePrincipal(PermissionWorkspaceRead)}
	handler, err := NewWorkspaceHandler(Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}}, authenticator, workspaceHTTPOperations(stub))
	if err != nil {
		t.Fatal(err)
	}
	body := `{"command":"list","params":{"cursor":null,"limit":25}}`
	request := httptest.NewRequest(http.MethodPost, CodeBasePath+"/workspaces/command", strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "unrelated")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)

	if response.Code != http.StatusBadRequest || stub.calls != 0 {
		t.Fatalf("status=%d calls=%d body=%s", response.Code, stub.calls, response.Body.String())
	}
}

type workspaceHTTPStub struct {
	calls    int
	tenantID string
	userID   string
}

func (stub *workspaceHTTPStub) Configuration() protocol.ControlConfiguration {
	stub.calls++
	return protocol.ControlConfiguration{ProtocolVersion: protocol.CurrentProtocolVersion()}
}

func (stub *workspaceHTTPStub) Nodes(_ context.Context, tenantID, userID string) (protocol.NodeList, error) {
	stub.calls++
	stub.tenantID, stub.userID = tenantID, userID
	return protocol.NodeList{Items: []protocol.NodeSummary{}}, nil
}

func (stub *workspaceHTTPStub) Execute(_ context.Context, tenantID, userID string, command protocol.WorkspaceCommand, _ time.Time) (protocol.WorkspaceCommandResult, error) {
	stub.calls++
	stub.tenantID, stub.userID = tenantID, userID
	input := command.Params().(protocol.DeleteWorkspaceCommand)
	return protocol.NewWorkspaceAcceptedResult(protocol.WorkspaceCommandAccepted{
		CommandID: input.CommandID, WorkspaceID: input.WorkspaceID, ObservedStatus: protocol.WorkspaceDeleting,
	}), nil
}

func workspaceHTTPOperations(stub *workspaceHTTPStub) WorkspaceOperations {
	return WorkspaceOperations{Placement: func(context.Context, string, string, domain.WorkspaceID, time.Time) (domain.ExecutionPlacement, error) {
		return domain.ExecutionPlacement{}, nil
	}, Configuration: stub.Configuration, Nodes: stub.Nodes, Execute: stub.Execute}
}

func workspacePrincipal(permission string) identitysdk.Principal {
	resource, action := identitysdk.ResourceType("code.workspaces"), identitysdk.Action("read")
	if permission == PermissionWorkspaceManage {
		resource, action = identitysdk.ResourceType("code.workspaces"), identitysdk.Action("manage")
	}
	bundle := &identitysdk.AccessBundle{
		ContractVersion: identitysdk.CurrentPolicyBundleVersion, AuthorizationRevision: "revision-a", ExpiresAt: managementTestNow.Add(time.Hour),
		Subject:        identitysdk.Subject{TenantID: "tenant-a", SubjectID: "user-a"},
		FunctionGrants: []identitysdk.FunctionGrant{{Resource: resource, Action: action, Effect: identitysdk.EffectAllow}},
		DataPolicies:   []identitysdk.DataPolicy{{Key: "workspace-access", Resource: resource, Action: action, Effect: identitysdk.EffectAllow, DataScopes: []identitysdk.DataScope{identitysdk.DataScopeOwner}}},
	}
	return identitysdk.Principal{
		ContractVersion: identitysdk.PrincipalContextContractVersion, Known: true, TenantID: "tenant-a", UserID: "user-a",
		AuthorizationRevision: "revision-a", AccessBundle: bundle,
	}
}
