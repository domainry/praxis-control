package runtimecontrol

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-identity-sdk/delegatedaccess"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestDelegatedWorkspaceRevalidatesBeforeEveryCommand(t *testing.T) {
	const token = "fixture-delegated-bearer"
	const validBody = `{"purpose":"agent_execution","command":{"command":"get","params":{"workspaceId":"workspace-a"}}}`
	const path = "/api/control-service/v1/resource-delegations/workspaces/workspace-a/commands"

	var calls []string
	verification := delegatedVerifierFunc(func(presented string, required delegatedaccess.Requirement, _ time.Time) (delegatedaccess.Principal, error) {
		calls = append(calls, "signature")
		if presented != token || required != (delegatedaccess.Requirement{
			Audience: "praxis-control", WorkspaceID: "workspace-a", Resource: "runtime_workspace", Action: "operate", Purpose: "agent_execution",
		}) {
			return delegatedaccess.Principal{}, errors.New("claim mismatch")
		}
		return delegatedaccess.Principal{TenantID: "tenant-a", UserID: "user-a"}, nil
	})
	var onlineErr error
	online := delegationIntrospectFunc(func(_ context.Context, tenantID, workspaceID, purpose, presented string) error {
		calls = append(calls, "online")
		if tenantID != "tenant-a" || workspaceID != "workspace-a" || purpose != "agent_execution" || presented != token {
			t.Fatal("Control introspected the wrong delegation scope")
		}
		return onlineErr
	})
	ownership := &resourceDelegationWorkspaceRepositoryStub{}
	execute := func(_ context.Context, tenantID, userID string, command protocol.WorkspaceCommand, _ time.Time) (protocol.WorkspaceCommandResult, error) {
		calls = append(calls, "command")
		if ownership.calls != 1 || ownership.tenantID != "tenant-a" || ownership.userID != "user-a" || ownership.workspaceID != "workspace-a" ||
			tenantID != "tenant-a" || userID != "user-a" || command.Command() != "get" {
			t.Fatal("delegated command ran without the current verified owner")
		}
		return protocol.NewWorkspaceResult(protocol.Workspace{WorkspaceID: "workspace-a", Status: protocol.WorkspaceReady}), nil
	}
	handler, err := NewDelegatedWorkspaceHandler(verification, online, ownership, execute)
	if err != nil {
		t.Fatal(err)
	}
	mux := http.NewServeMux()
	mux.Handle("POST "+DelegatedWorkspacePath, handler)
	request := func(body, bearer, origin string) *httptest.ResponseRecorder {
		t.Helper()
		request := httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
		request.Header.Set("Accept", "application/json")
		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("Authorization", "Bearer "+bearer)
		if origin != "" {
			request.Header.Set("Origin", origin)
		}
		response := httptest.NewRecorder()
		mux.ServeHTTP(response, request)
		if strings.Contains(response.Body.String(), token) || response.Header().Get("Cache-Control") != "no-store" {
			t.Fatal("delegation response was cacheable or exposed a bearer")
		}
		return response
	}
	if got := request(validBody, token, "").Code; got != http.StatusOK || strings.Join(calls, ",") != "signature,online,command" {
		t.Fatalf("active delegation returned %d, steps=%v", got, calls)
	}
	onlineErr = errors.New("revoked by Identity")
	calls = nil
	if got := request(validBody, token, "").Code; got != http.StatusForbidden || strings.Join(calls, ",") != "signature,online" || ownership.calls != 1 {
		t.Fatalf("revoked delegation returned %d, steps=%v", got, calls)
	}
	calls = nil
	if got := request(validBody, "wrong-bearer", "").Code; got != http.StatusForbidden || strings.Join(calls, ",") != "signature" {
		t.Fatalf("invalid signature returned %d, steps=%v", got, calls)
	}
	onlineErr = nil
	ownership.err = errors.New("this user no longer owns the workspace")
	calls = nil
	if got := request(validBody, token, "").Code; got != http.StatusForbidden || strings.Join(calls, ",") != "signature,online" || ownership.calls != 2 {
		t.Fatalf("owner mismatch returned %d, steps=%v", got, calls)
	}
	calls = nil
	for _, bad := range []struct{ body, origin string }{
		{strings.ReplaceAll(validBody, "workspace-a", "workspace-b"), ""},
		{`{"purpose":"agent_execution","command":{"command":"delete","params":{"commandId":"delete-a","workspaceId":"workspace-a","deleteData":true}}}`, ""},
		{validBody, "https://console.example.com"},
	} {
		if got := request(bad.body, token, bad.origin).Code; got != http.StatusBadRequest || len(calls) != 0 {
			t.Fatalf("out-of-scope request returned %d, steps=%v", got, calls)
		}
	}
}

type delegatedVerifierFunc func(string, delegatedaccess.Requirement, time.Time) (delegatedaccess.Principal, error)

func (fn delegatedVerifierFunc) Verify(token string, required delegatedaccess.Requirement, now time.Time) (delegatedaccess.Principal, error) {
	return fn(token, required, now)
}

type delegationIntrospectFunc func(context.Context, string, string, string, string) error

func (fn delegationIntrospectFunc) IntrospectDelegatedAccess(ctx context.Context, tenantID, workspaceID, purpose, token string) error {
	return fn(ctx, tenantID, workspaceID, purpose, token)
}
