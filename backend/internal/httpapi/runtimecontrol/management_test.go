package runtimecontrol

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

var managementTestNow = time.Date(2026, 12, 9, 12, 0, 0, 0, time.UTC)

func TestManagementPoliciesUsePublishedSecurityContract(t *testing.T) {
	policies, err := buildManagementEndpointPolicies([]string{"https://console.example.com"})
	if err != nil || len(policies) != 34 {
		t.Fatalf("policies=%d error=%v", len(policies), err)
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(policies))
	for index, policy := range policies {
		securityPolicies[index] = policy.ManagementEndpointSecurityPolicy
		if policy.ContractVersion != protocol.ManagementEndpointSecurityContractVersion || policy.Audience != managementAudience ||
			len(policy.CORS.AllowedOrigins) != 1 || policy.CORS.AllowedOrigins[0] != "https://console.example.com" {
			t.Fatalf("policy[%d]=%+v", index, policy)
		}
	}
	if err := (protocol.ManagementSecurityAPISchema{Policies: securityPolicies}).Validate(); err != nil {
		t.Fatal(err)
	}
	for _, policy := range policies {
		if policy.Kind == protocol.ManagementEndpointRead {
			continue
		}
		if !policy.Assurance.ReauthorizationRequired || policy.Idempotency != protocol.ManagementIdempotencyRequired || !policy.CORS.RequireOrigin {
			t.Fatalf("mutation policy is incomplete: %+v", policy)
		}
	}
}

func TestManagementMutationRequiresOnlineReauthorization(t *testing.T) {
	authenticator := &authenticatorStub{principal: managementPrincipalFor(PermissionRepositoryConnectionManage)}
	authorization := &authorizationStub{}
	queries := &managementQueriesStub{}
	handler, err := NewManagementHandler(Config{
		AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
	}, authenticator, authorization, managementApplicationTestAdapter{queries: queries}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
	if err != nil {
		t.Fatal(err)
	}
	request := httptest.NewRequest(http.MethodPost, ManagementBasePath+"/git-connections", strings.NewReader(
		`{"connection_id":"connection-a","provider":"public","upstream_origin":"https://github.com","credential_secret_id":"","credential_grant_id":"","active":true}`,
	))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Origin", "https://console.example.com")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "connection-create-a")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusForbidden || authorization.calls != 1 || queries.connectionCalls != 0 {
		t.Fatalf("status=%d authorization=%d mutations=%d", response.Code, authorization.calls, queries.connectionCalls)
	}
}

func TestManagementRuntimeListDerivesTenantAndOmitsInternalEndpoint(t *testing.T) {
	application := newManagementTestApplication(t, identitysdk.DataScopeAll)
	response := performManagementRequest(application.handler, ManagementBasePath+"/runtimes?page=1&page_size=25")
	if response.Code != http.StatusOK {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
	if application.queries.runtimeQuery.TenantID != "tenant-a" || application.queries.runtimeQuery.Page.Size != 25 {
		t.Fatalf("query was not derived from principal: %+v", application.queries.runtimeQuery)
	}
	body := response.Body.String()
	for _, forbidden := range []string{"tenant-a", "owner-key", "runtime.internal", "access-token", "authorization_revision"} {
		if strings.Contains(body, forbidden) {
			t.Fatalf("response contains %q: %s", forbidden, body)
		}
	}
	if response.Header().Get("Cache-Control") != "no-store" || response.Header().Get("Access-Control-Allow-Credentials") != "" {
		t.Fatalf("unsafe response headers: %#v", response.Header())
	}
}

func TestManagementRejectsSelfReportedTenantBeforeAuthentication(t *testing.T) {
	application := newManagementTestApplication(t, identitysdk.DataScopeAll)
	response := performManagementRequest(application.handler, ManagementBasePath+"/runtimes?tenant_id=tenant-b")
	if response.Code != http.StatusBadRequest || application.authenticator.calls != 0 || application.queries.runtimeCalls != 0 {
		t.Fatalf("status=%d auth=%d queries=%d body=%s", response.Code, application.authenticator.calls, application.queries.runtimeCalls, response.Body.String())
	}
}

func TestManagementWorkspaceRuntimeFilterRemainsPrincipalTenantBound(t *testing.T) {
	application := newManagementTestApplication(t, identitysdk.DataScopeAll)
	response := performManagementRequest(application.handler, ManagementBasePath+"/workspaces?runtime_id=runtime-a")
	if response.Code != http.StatusOK || application.queries.workspaceQuery.TenantID != "tenant-a" || application.queries.workspaceQuery.RuntimeID != "runtime-a" {
		t.Fatalf("status=%d query=%+v body=%s", response.Code, application.queries.workspaceQuery, response.Body.String())
	}
	response = performManagementRequest(application.handler, ManagementBasePath+"/workspaces?runtime_id=../../tenant-b")
	if response.Code != http.StatusBadRequest {
		t.Fatalf("invalid runtime filter status=%d body=%s", response.Code, response.Body.String())
	}
}

func TestManagementInfrastructureStatusDerivesTenantAndOmitsSharedTopology(t *testing.T) {
	application := newManagementReadTestApplication(t, PermissionInfrastructureRead)
	response := performManagementRequest(application.handler, ManagementBasePath+"/infrastructure-status?driver=remote_docker&user_id=user-a")
	if response.Code != http.StatusOK || application.queries.infrastructureQuery.TenantID != "tenant-a" ||
		application.queries.infrastructureQuery.Driver != domain.DriverRemoteDocker || application.queries.infrastructureQuery.UserID != "user-a" {
		t.Fatalf("status=%d query=%+v body=%s", response.Code, application.queries.infrastructureQuery, response.Body.String())
	}
	for _, forbidden := range []string{"tenant-a", "node-a", "public_key", "endpoint", "ticket", "token", "capabilities"} {
		if strings.Contains(response.Body.String(), forbidden) {
			t.Fatalf("infrastructure response contains %q: %s", forbidden, response.Body.String())
		}
	}
}

func TestManagementRepositoryListsDeriveTenantAndOmitCredentialReferences(t *testing.T) {
	application := newManagementReadTestApplication(t, PermissionRepositoryRead)
	connections := performManagementRequest(application.handler, ManagementBasePath+"/git-connections?provider=github&active=true")
	if connections.Code != http.StatusOK || application.queries.gitConnectionQuery.TenantID != "tenant-a" || application.queries.gitConnectionQuery.Provider != domain.GitProviderGitHub {
		t.Fatalf("status=%d query=%+v body=%s", connections.Code, application.queries.gitConnectionQuery, connections.Body.String())
	}
	for _, forbidden := range []string{"credential_secret_id", "credential_grant_id", "secret-a", "grant-a", "tenant-a"} {
		if strings.Contains(connections.Body.String(), forbidden) {
			t.Fatalf("connection response contains %q: %s", forbidden, connections.Body.String())
		}
	}

	bindings := performManagementRequest(application.handler, ManagementBasePath+"/repository-bindings?connection_id=connection-a&access=read_only")
	if bindings.Code != http.StatusOK || application.queries.repositoryBindingQuery.TenantID != "tenant-a" || application.queries.repositoryBindingQuery.ConnectionID != "connection-a" {
		t.Fatalf("status=%d query=%+v body=%s", bindings.Code, application.queries.repositoryBindingQuery, bindings.Body.String())
	}
	if strings.Contains(bindings.Body.String(), "tenant-a") {
		t.Fatalf("binding response leaked tenant: %s", bindings.Body.String())
	}
}

func TestManagementEnvironmentListDefaultsToPrincipalOwnerAndOmitsAuthority(t *testing.T) {
	application := newManagementReadTestApplication(t, PermissionEnvironmentRead)
	response := performManagementRequest(application.handler, ManagementBasePath+"/environments?page=1&page_size=25")
	if response.Code != http.StatusOK || application.queries.environmentQuery.TenantID != "tenant-a" ||
		application.queries.environmentQuery.OwnerUserID != "user-a" {
		t.Fatalf("status=%d query=%+v body=%s", response.Code, application.queries.environmentQuery, response.Body.String())
	}
	for _, forbidden := range []string{"tenant-a", "authorization_revision", "secret", "grant", "token", "runtime_owner", "node_id", "endpoint"} {
		if strings.Contains(strings.ToLower(response.Body.String()), forbidden) {
			t.Fatalf("environment response contains %q: %s", forbidden, response.Body.String())
		}
	}
}

func TestManagementSessionLocatorDerivesTenantAndReturnsOnlyLowSensitiveBindings(t *testing.T) {
	application := newManagementReadTestApplication(t, PermissionSessionRead)
	response := performManagementRequest(application.handler, ManagementBasePath+"/session-locator?session_id=session-a&workspace_id=workspace-a&user_id=user-a")
	if response.Code != http.StatusOK || application.queries.sessionQuery.TenantID != "tenant-a" ||
		application.queries.sessionQuery.SessionID != "session-a" || application.queries.sessionQuery.WorkspaceID != "workspace-a" ||
		application.queries.sessionQuery.UserID != "user-a" {
		t.Fatalf("status=%d query=%+v body=%s", response.Code, application.queries.sessionQuery, response.Body.String())
	}
	for _, forbidden := range []string{"tenant-a", "prompt", "summary", "message", "run_id", "tool", "token", "secret", "endpoint", "node_id", "runtime_id"} {
		if strings.Contains(strings.ToLower(response.Body.String()), forbidden) {
			t.Fatalf("session locator response contains %q: %s", forbidden, response.Body.String())
		}
	}
}

func TestManagementEnvironmentCreateRejectsSelfReportedOwnerAndSecretFields(t *testing.T) {
	for name, field := range map[string]string{
		"owner":  `"owner_user_id":"user-b",`,
		"tenant": `"tenant_id":"tenant-b",`,
		"secret": `"secret_id":"secret-a",`,
		"token":  `"provider_token":"token-a",`,
	} {
		t.Run(name, func(t *testing.T) {
			application := newManagementMutationTestApplication(t, PermissionEnvironmentManage)
			request := httptest.NewRequest(http.MethodPost, ManagementBasePath+"/environments", strings.NewReader(
				`{`+field+`"environment_id":"environment-a","display_name":"Primary","blueprint_id":"blueprint-a","blueprint_version":1}`,
			))
			request.Header.Set("Authorization", "Bearer human-access-token")
			request.Header.Set("Origin", "https://console.example.com")
			request.Header.Set("Content-Type", "application/json")
			request.Header.Set("Idempotency-Key", "environment-create-a")
			response := httptest.NewRecorder()
			application.handler.ServeHTTP(response, request)
			if response.Code != http.StatusBadRequest || application.queries.environmentCalls != 0 {
				t.Fatalf("status=%d calls=%d body=%s", response.Code, application.queries.environmentCalls, response.Body.String())
			}
		})
	}
}

func TestManagementRejectsRepeatedRepositoryQueryBeforeDatabase(t *testing.T) {
	application := newManagementReadTestApplication(t, PermissionRepositoryRead)
	response := performManagementRequest(application.handler, ManagementBasePath+"/git-connections?page=1&page=2")
	if response.Code != http.StatusBadRequest || application.queries.gitConnectionCalls != 0 {
		t.Fatalf("status=%d calls=%d body=%s", response.Code, application.queries.gitConnectionCalls, response.Body.String())
	}
}

func TestManagementRequiresTenantWideDataScope(t *testing.T) {
	application := newManagementTestApplication(t, identitysdk.DataScopeOwner)
	response := performManagementRequest(application.handler, ManagementBasePath+"/runtimes")
	if response.Code != http.StatusForbidden || application.queries.runtimeCalls != 0 {
		t.Fatalf("status=%d queries=%d body=%s", response.Code, application.queries.runtimeCalls, response.Body.String())
	}
}

func TestManagementRejectsDuplicateBearerCookieAndUntrustedOrigin(t *testing.T) {
	application := newManagementTestApplication(t, identitysdk.DataScopeAll)
	request := httptest.NewRequest(http.MethodGet, ManagementBasePath+"/workspaces", nil)
	request.Header.Add("Authorization", "Bearer first")
	request.Header.Add("Authorization", "Bearer second")
	response := httptest.NewRecorder()
	application.handler.ServeHTTP(response, request)
	if response.Code != http.StatusUnauthorized || application.authenticator.calls != 0 {
		t.Fatalf("duplicate bearer status=%d auth=%d", response.Code, application.authenticator.calls)
	}

	request = httptest.NewRequest(http.MethodGet, ManagementBasePath+"/workspaces", nil)
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Cookie", "session=ambient")
	response = httptest.NewRecorder()
	application.handler.ServeHTTP(response, request)
	if response.Code != http.StatusUnauthorized {
		t.Fatalf("cookie status=%d", response.Code)
	}

	request = httptest.NewRequest(http.MethodGet, ManagementBasePath+"/workspaces", nil)
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Origin", "https://evil.example")
	response = httptest.NewRecorder()
	application.handler.ServeHTTP(response, request)
	if response.Code != http.StatusForbidden || response.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatalf("origin status=%d headers=%#v", response.Code, response.Header())
	}
}

func TestManagementPreflightAllowsOnlyAuthorization(t *testing.T) {
	application := newManagementTestApplication(t, identitysdk.DataScopeAll)
	request := httptest.NewRequest(http.MethodOptions, ManagementBasePath+"/runtimes", nil)
	request.Header.Set("Origin", "https://console.example.com")
	request.Header.Set("Access-Control-Request-Method", http.MethodGet)
	request.Header.Set("Access-Control-Request-Headers", "Authorization")
	response := httptest.NewRecorder()
	application.handler.ServeHTTP(response, request)
	if response.Code != http.StatusNoContent || response.Header().Get("Access-Control-Allow-Origin") != "https://console.example.com" ||
		response.Header().Get("Access-Control-Allow-Credentials") != "" || application.authenticator.calls != 0 {
		t.Fatalf("status=%d headers=%#v auth=%d", response.Code, response.Header(), application.authenticator.calls)
	}

	request = httptest.NewRequest(http.MethodOptions, ManagementBasePath+"/runtimes", nil)
	request.Header.Set("Origin", "https://console.example.com")
	request.Header.Set("Access-Control-Request-Method", http.MethodGet)
	request.Header.Set("Access-Control-Request-Headers", "Authorization, X-Tenant-ID")
	response = httptest.NewRecorder()
	application.handler.ServeHTTP(response, request)
	if response.Code != http.StatusForbidden {
		t.Fatalf("unsafe preflight status=%d", response.Code)
	}
}

func TestManagementCreatesTenantConnectionWithoutReturningCredentialReferences(t *testing.T) {
	application := newManagementMutationTestApplication(t, PermissionRepositoryConnectionManage)
	body := `{"connection_id":"connection-a","provider":"github","upstream_origin":"https://github.com","credential_secret_id":"secret-a","credential_grant_id":"grant-a","active":true}`
	request := httptest.NewRequest(http.MethodPost, ManagementBasePath+"/git-connections", strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Origin", "https://console.example.com")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "connection-create-a")
	response := httptest.NewRecorder()
	application.handler.ServeHTTP(response, request)
	if response.Code != http.StatusCreated || strings.Contains(response.Body.String(), "secret-a") || strings.Contains(response.Body.String(), "grant-a") {
		t.Fatalf("status=%d body=%q", response.Code, response.Body.String())
	}
	if application.queries.connectionCalls != 1 || application.queries.connection.TenantID != "tenant-a" ||
		application.queries.connectionMutation.TenantID != "tenant-a" || application.queries.connectionMutation.UserID != "user-a" {
		t.Fatalf("connection=%+v mutation=%+v", application.queries.connection, application.queries.connectionMutation)
	}
}

func TestManagementRejectsSelfDeclaredTenantAndDuplicateJSONBeforeMutation(t *testing.T) {
	for name, body := range map[string]string{
		"tenant":    `{"tenant_id":"tenant-b","connection_id":"connection-a","provider":"public","upstream_origin":"https://github.com","credential_secret_id":"","credential_grant_id":"","active":true}`,
		"duplicate": `{"connection_id":"connection-a","connection_id":"connection-b","provider":"public","upstream_origin":"https://github.com","credential_secret_id":"","credential_grant_id":"","active":true}`,
	} {
		t.Run(name, func(t *testing.T) {
			application := newManagementMutationTestApplication(t, PermissionRepositoryConnectionManage)
			request := httptest.NewRequest(http.MethodPost, ManagementBasePath+"/git-connections", strings.NewReader(body))
			request.Header.Set("Authorization", "Bearer human-access-token")
			request.Header.Set("Origin", "https://console.example.com")
			request.Header.Set("Content-Type", "application/json")
			request.Header.Set("Idempotency-Key", "connection-create-a")
			response := httptest.NewRecorder()
			application.handler.ServeHTTP(response, request)
			if response.Code != http.StatusBadRequest || application.queries.connectionCalls != 0 {
				t.Fatalf("status=%d calls=%d", response.Code, application.queries.connectionCalls)
			}
		})
	}
}

func TestManagementSnapshotUsesPrincipalTenantAndExactIdempotencyKey(t *testing.T) {
	authenticator := &authenticatorStub{principal: managementPrincipalFor(PermissionRuntimeSnapshotManage)}
	queries := &managementQueriesStub{}
	snapshots := &snapshotRequestStub{}
	handler, err := NewManagementHandler(Config{
		AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: snapshots.Request,
	}, authenticator, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: queries}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
	if err != nil {
		t.Fatal(err)
	}

	request := httptest.NewRequest(http.MethodPost, ManagementBasePath+"/runtime-snapshots", strings.NewReader(
		`{"command_id":"command-a","runtime_id":"runtime-a","snapshot_id":"snapshot-a"}`,
	))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Origin", "https://console.example.com")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "command-b")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusBadRequest || snapshots.calls != 0 {
		t.Fatalf("mismatched idempotency status=%d calls=%d", response.Code, snapshots.calls)
	}

	request = httptest.NewRequest(http.MethodPost, ManagementBasePath+"/runtime-snapshots", strings.NewReader(
		`{"tenant_id":"tenant-b","command_id":"command-a","runtime_id":"runtime-a","snapshot_id":"snapshot-a"}`,
	))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Origin", "https://console.example.com")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "command-a")
	response = httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusBadRequest || snapshots.calls != 0 {
		t.Fatalf("self-reported tenant status=%d calls=%d", response.Code, snapshots.calls)
	}

	request = httptest.NewRequest(http.MethodPost, ManagementBasePath+"/runtime-snapshots", strings.NewReader(
		`{"command_id":"command-a","runtime_id":"runtime-a","snapshot_id":"snapshot-a"}`,
	))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Origin", "https://console.example.com")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "command-a")
	response = httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusAccepted || snapshots.calls != 1 || snapshots.tenantID != "tenant-a" {
		t.Fatalf("valid snapshot status=%d calls=%d tenant=%q body=%s", response.Code, snapshots.calls, snapshots.tenantID, response.Body.String())
	}
}

func TestManagementMutationRequiresOriginBeforeAuthentication(t *testing.T) {
	application := newManagementMutationTestApplication(t, PermissionRepositoryConnectionManage)
	request := httptest.NewRequest(http.MethodPost, ManagementBasePath+"/git-connections", strings.NewReader(
		`{"connection_id":"connection-a","provider":"public","upstream_origin":"https://github.com","credential_secret_id":"","credential_grant_id":"","active":true}`,
	))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "connection-create-a")
	response := httptest.NewRecorder()
	application.handler.ServeHTTP(response, request)
	if response.Code != http.StatusForbidden || application.authenticator.calls != 0 || application.queries.connectionCalls != 0 {
		t.Fatalf("status=%d authentication=%d mutations=%d", response.Code, application.authenticator.calls, application.queries.connectionCalls)
	}
}

func TestManagementRejectsPlainTextMarkupBeforeMutation(t *testing.T) {
	application := newManagementMutationTestApplication(t, PermissionRepositoryBindingManage)
	request := httptest.NewRequest(http.MethodPost, ManagementBasePath+"/repository-bindings", strings.NewReader(
		`{"repository_binding_id":"binding-a","connection_id":"connection-a","repository_path":"<script>alert(1)</script>","default_branch":"main","access":"read_only","active":true}`,
	))
	request.Header.Set("Authorization", "Bearer human-access-token")
	request.Header.Set("Origin", "https://console.example.com")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "binding-create-a")
	response := httptest.NewRecorder()
	application.handler.ServeHTTP(response, request)
	if response.Code != http.StatusBadRequest || application.queries.bindingCalls != 0 {
		t.Fatalf("status=%d mutations=%d", response.Code, application.queries.bindingCalls)
	}
}

type managementTestApplication struct {
	handler       http.Handler
	authenticator *authenticatorStub
	queries       *managementQueriesStub
	rateLimiter   *rateLimiterStub
	security      *securityRecorderStub
}

func newManagementTestApplication(t *testing.T, scope identitysdk.DataScope) managementTestApplication {
	t.Helper()
	authenticator := &authenticatorStub{principal: managementPrincipal(scope)}
	queries := &managementQueriesStub{}
	rateLimiter := &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}
	security := &securityRecorderStub{}
	handler, err := NewManagementHandler(Config{
		AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
	}, authenticator, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: queries}, rateLimiter, security)
	if err != nil {
		t.Fatal(err)
	}
	return managementTestApplication{handler: handler, authenticator: authenticator, queries: queries, rateLimiter: rateLimiter, security: security}
}

func newManagementMutationTestApplication(t *testing.T, permission string) managementTestApplication {
	t.Helper()
	authenticator := &authenticatorStub{principal: managementPrincipalFor(permission)}
	queries := &managementQueriesStub{}
	rateLimiter := &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}
	security := &securityRecorderStub{}
	handler, err := NewManagementHandler(Config{
		AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
	}, authenticator, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: queries}, rateLimiter, security)
	if err != nil {
		t.Fatal(err)
	}
	return managementTestApplication{handler: handler, authenticator: authenticator, queries: queries, rateLimiter: rateLimiter, security: security}
}

func newManagementReadTestApplication(t *testing.T, permission string) managementTestApplication {
	t.Helper()
	authenticator := &authenticatorStub{principal: managementPrincipalFor(permission)}
	queries := &managementQueriesStub{}
	rateLimiter := &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}
	security := &securityRecorderStub{}
	handler, err := NewManagementHandler(Config{
		AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
	}, authenticator, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: queries}, rateLimiter, security)
	if err != nil {
		t.Fatal(err)
	}
	return managementTestApplication{handler: handler, authenticator: authenticator, queries: queries, rateLimiter: rateLimiter, security: security}
}

func managementPrincipalFor(permission string) identitysdk.Principal {
	separator := strings.LastIndexByte(permission, '.')
	resource, action := identitysdk.ResourceType(permission[:separator]), identitysdk.Action(permission[separator+1:])
	bundle := &identitysdk.AccessBundle{
		ContractVersion: identitysdk.CurrentPolicyBundleVersion, AuthorizationRevision: "revision-a", ExpiresAt: managementTestNow.Add(time.Hour),
		Subject:        identitysdk.Subject{TenantID: "tenant-a", SubjectID: "user-a"},
		FunctionGrants: []identitysdk.FunctionGrant{{Resource: resource, Action: action, Effect: identitysdk.EffectAllow}},
		DataPolicies: []identitysdk.DataPolicy{{
			Key: "management-access", Resource: resource, Action: action, Effect: identitysdk.EffectAllow,
			DataScopes: []identitysdk.DataScope{identitysdk.DataScopeAll},
		}},
	}
	return identitysdk.Principal{
		ContractVersion: identitysdk.PrincipalContextContractVersion, Known: true, TenantID: "tenant-a", UserID: "user-a",
		AuthorizationRevision: "revision-a", AccessBundle: bundle,
	}
}

func managementPrincipal(scope identitysdk.DataScope) identitysdk.Principal {
	resource, action := identitysdk.ResourceType("code.control_resources"), identitysdk.Action("read")
	predicate := identitysdk.Predicate{}
	if scope == identitysdk.DataScopeOwner {
		predicate = identitysdk.Predicate{Fact: "owner_user_id", Operator: identitysdk.OperatorEqual, Value: "$subject.id"}
	}
	bundle := &identitysdk.AccessBundle{
		ContractVersion: identitysdk.CurrentPolicyBundleVersion, AuthorizationRevision: "revision-a", ExpiresAt: managementTestNow.Add(time.Hour),
		Subject:        identitysdk.Subject{TenantID: "tenant-a", SubjectID: "user-a"},
		FunctionGrants: []identitysdk.FunctionGrant{{Resource: resource, Action: action, Effect: identitysdk.EffectAllow}},
		DataPolicies:   []identitysdk.DataPolicy{{Key: "control-resources-read", Resource: resource, Action: action, Effect: identitysdk.EffectAllow, DataScopes: []identitysdk.DataScope{scope}, Predicate: predicate}},
	}
	return identitysdk.Principal{
		ContractVersion: identitysdk.PrincipalContextContractVersion, Known: true, TenantID: "tenant-a", UserID: "user-a",
		AuthorizationRevision: "revision-a", AccessBundle: bundle,
	}
}

func performManagementRequest(handler http.Handler, target string) *httptest.ResponseRecorder {
	request := httptest.NewRequest(http.MethodGet, target, nil)
	request.Header.Set("Authorization", "Bearer human-access-token")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	return response
}

type authenticatorStub struct {
	principal identitysdk.Principal
	calls     int
}

type authorizationStub struct {
	allowed bool
	calls   int
}

func (stub *authorizationStub) ResolveAccess(context.Context, identitysdk.AccessBundleRequest) (identitysdk.AccessBundle, error) {
	return identitysdk.AccessBundle{}, errors.New("not implemented")
}

func (stub *authorizationStub) Reauthorize(_ context.Context, request identitysdk.DecisionRequest) (identitysdk.AccessDecision, error) {
	stub.calls++
	if request.Facts["tenant_id"] != request.Identity.Principal.TenantID || request.Facts["user_id"] != request.Identity.Principal.UserID || request.Facts["endpoint_policy"] == nil {
		return identitysdk.AccessDecision{}, errors.New("missing management resource facts")
	}
	return identitysdk.AccessDecision{
		UserID: request.Identity.Principal.UserID, ObjectKey: request.Access.ObjectKey, Action: request.Access.Action,
		Allowed: stub.allowed, AuthorizationRevision: request.Identity.Principal.AuthorizationRevision,
	}, nil
}

func (stub *authenticatorStub) Authenticate(context.Context, string) (identitysdk.Principal, error) {
	stub.calls++
	return stub.principal, nil
}

type managementQueriesStub struct {
	runtimeQuery           handlers.RuntimeManagementQuery
	workspaceQuery         handlers.WorkspaceManagementQuery
	infrastructureQuery    handlers.InfrastructureStatusQuery
	gitConnectionQuery     handlers.GitConnectionManagementQuery
	repositoryBindingQuery handlers.RepositoryBindingManagementQuery
	environmentQuery       handlers.EnvironmentManagementQuery
	blueprintQuery         handlers.EnvironmentBlueprintManagementQuery
	sessionQuery           handlers.SessionLocatorQuery
	runtimeCalls           int
	infrastructureCalls    int
	gitConnectionCalls     int
	repositoryBindingCalls int
	connection             domain.GitProviderConnection
	connectionMutation     handlers.RepositoryMutation
	connectionCalls        int
	bindingCalls           int
	environmentCalls       int
	sessionCalls           int
}

type managementApplicationTestAdapter struct{ queries *managementQueriesStub }

func (adapter managementApplicationTestAdapter) ListRuntimes(ctx context.Context, query domain.RuntimeManagementQuery) (domain.RuntimeManagementPage, error) {
	return handlers.ListRuntimeManagement(ctx, adapter.queries, query)
}

func (adapter managementApplicationTestAdapter) ListWorkspaces(ctx context.Context, query domain.WorkspaceManagementQuery) (domain.WorkspaceManagementPage, error) {
	return handlers.ListWorkspaceManagement(ctx, adapter.queries, query)
}

func (adapter managementApplicationTestAdapter) ListInfrastructureStatus(ctx context.Context, query domain.InfrastructureStatusQuery, gateway bool, now time.Time) (domain.InfrastructureStatusPage, error) {
	return handlers.ListInfrastructureStatus(ctx, adapter.queries, query, gateway, now)
}

func (adapter managementApplicationTestAdapter) ListGitConnections(ctx context.Context, query domain.GitConnectionManagementQuery) (domain.GitConnectionManagementPage, error) {
	return handlers.ListGitConnectionManagement(ctx, adapter.queries, query)
}

func (adapter managementApplicationTestAdapter) ListRepositoryBindings(ctx context.Context, query domain.RepositoryBindingManagementQuery) (domain.RepositoryBindingManagementPage, error) {
	return handlers.ListRepositoryBindingManagement(ctx, adapter.queries, query)
}

func (adapter managementApplicationTestAdapter) ListEnvironmentBlueprints(ctx context.Context, query domain.EnvironmentBlueprintManagementQuery) (domain.EnvironmentBlueprintManagementPage, error) {
	return handlers.ListEnvironmentBlueprintManagement(ctx, adapter.queries, query)
}

func (adapter managementApplicationTestAdapter) ListEnvironments(ctx context.Context, query domain.EnvironmentManagementQuery) (domain.EnvironmentManagementPage, error) {
	return handlers.ListEnvironmentManagement(ctx, adapter.queries, query)
}

func (adapter managementApplicationTestAdapter) ListSessionLocators(ctx context.Context, query domain.SessionLocatorQuery) (domain.SessionLocatorPage, error) {
	return handlers.ListSessionLocator(ctx, adapter.queries, query)
}

func (adapter managementApplicationTestAdapter) CreateGitConnection(ctx context.Context, request domain.CreateGitConnectionRequest) (domain.GitProviderConnection, bool, error) {
	return handlers.CreateGitConnection(ctx, adapter.queries, request)
}

func (adapter managementApplicationTestAdapter) CreateRepositoryBinding(ctx context.Context, request domain.CreateRepositoryBindingRequest) (domain.RepositoryBinding, bool, error) {
	return handlers.CreateRepositoryBindingResource(ctx, adapter.queries, request)
}

func (adapter managementApplicationTestAdapter) CreateEnvironmentBlueprint(ctx context.Context, request domain.CreateEnvironmentBlueprintRequest) (domain.EnvironmentBlueprint, bool, error) {
	return handlers.CreateEnvironmentBlueprint(ctx, adapter.queries, environmentPolicyStub{}, request)
}

func (adapter managementApplicationTestAdapter) CreateEnvironment(ctx context.Context, request domain.CreateEnvironmentRequest) (domain.Environment, bool, error) {
	return handlers.CreateEnvironment(ctx, adapter.queries, environmentPolicyStub{}, request)
}

func (adapter managementApplicationTestAdapter) GetManagedToolPolicy(ctx context.Context, tenantID string, now time.Time) (domain.ToolPolicy, error) {
	return handlers.GetManagedToolPolicy(ctx, adapter.queries, testClock{now}, tenantID)
}

func (adapter managementApplicationTestAdapter) PutManagedToolPolicy(ctx context.Context, request domain.PutManagedToolPolicyInput, now time.Time) (domain.ToolPolicy, bool, error) {
	return handlers.PutManagedToolPolicy(ctx, adapter.queries, testClock{now}, request)
}

type testClock struct{ now time.Time }

func (clock testClock) Now() time.Time { return clock.now }

type environmentPolicyStub struct{}

func (environmentPolicyStub) Profile(name string) (protocol.RuntimeProfile, bool) {
	idle := uint32(3600)
	return protocol.RuntimeProfile{
		ExecutionProfile:   name,
		Resources:          protocol.RuntimeResources{CPUMillis: 2000, MemoryBytes: 4 << 30, VolumeBytes: 20 << 30, PIDsLimit: 1024},
		IdleTimeoutSeconds: &idle,
	}, name == "standard"
}

func (environmentPolicyStub) AllowsAgent(provider string, mode protocol.CodingAgentMode) bool {
	return provider == "codex-acp" && mode == protocol.CodingAgentSmartApprove
}

func (environmentPolicyStub) WorkspaceDiskLimit(name string) (uint64, bool) {
	return 20 << 30, name == "standard"
}

func (environmentPolicyStub) AllowsCodingAgent(provider string, mode domain.CodingAgentMode) bool {
	return provider == "codex-acp" && mode == domain.CodingAgentSmartApprove
}

func (stub *managementQueriesStub) GetToolPolicy(_ context.Context, _ string) (domain.ToolPolicy, error) {
	return domain.ToolPolicy{}, domain.ErrNotFound
}

func (stub *managementQueriesStub) PutToolPolicy(
	_ context.Context,
	policy domain.ToolPolicy,
	_ string,
	_ handlers.ManagedToolPolicyMutation,
) (domain.ToolPolicy, bool, error) {
	return policy, false, nil
}

type snapshotRequestStub struct {
	calls                 int
	tenantID              string
	userID                string
	authorizationRevision string
}

func (stub *snapshotRequestStub) Request(
	_ context.Context,
	principal domain.SnapshotRequestPrincipal,
	request protocol.CreateRuntimeSnapshotRequest,
	_ time.Time,
) (protocol.SnapshotCommandAccepted, error) {
	stub.calls++
	stub.tenantID = principal.TenantID
	stub.userID = principal.UserID
	stub.authorizationRevision = principal.AuthorizationRevision
	return protocol.SnapshotCommandAccepted{
		CommandID: request.CommandID, RuntimeID: request.RuntimeID, SnapshotID: request.SnapshotID, ObservedStatus: protocol.SnapshotCreating,
	}, nil
}

func unavailableSnapshot(context.Context, domain.SnapshotRequestPrincipal, protocol.CreateRuntimeSnapshotRequest, time.Time) (protocol.SnapshotCommandAccepted, error) {
	return protocol.SnapshotCommandAccepted{}, domain.ErrNotFound
}

func (stub *managementQueriesStub) CreateGitProviderConnection(
	_ context.Context,
	value domain.GitProviderConnection,
	mutation handlers.RepositoryMutation,
) (domain.GitProviderConnection, bool, error) {
	stub.connectionCalls++
	stub.connection = value
	stub.connectionMutation = mutation
	return value, false, nil
}

func (stub *managementQueriesStub) CreateRepositoryBinding(
	_ context.Context,
	value domain.RepositoryBinding,
	_ handlers.RepositoryMutation,
) (domain.RepositoryBinding, bool, error) {
	stub.bindingCalls++
	return value, false, nil
}

func (stub *managementQueriesStub) WorkspaceBindingForUser(context.Context, string, string, string) (domain.RepositoryBinding, error) {
	return domain.NewRepositoryBinding("tenant-a", "binding-a", "connection-a", "acme/repository", "main", domain.RepositoryReadOnly, true)
}

func (stub *managementQueriesStub) EnvironmentBlueprint(context.Context, string, string, uint64) (domain.EnvironmentBlueprint, error) {
	return domain.NewEnvironmentBlueprint(
		"tenant-a", "blueprint-a", 1, "Standard", "binding-a",
		"sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "standard", 1<<30,
		"codex-acp", domain.CodingAgentSmartApprove, "", "user-a", true, managementTestNow,
	)
}

func (stub *managementQueriesStub) CreateEnvironmentBlueprint(
	_ context.Context,
	value domain.EnvironmentBlueprint,
	_ handlers.EnvironmentMutation,
) (domain.EnvironmentBlueprint, bool, error) {
	return value, false, nil
}

func (stub *managementQueriesStub) CreateEnvironment(
	_ context.Context,
	value domain.Environment,
	_ handlers.EnvironmentMutation,
) (domain.Environment, bool, error) {
	stub.environmentCalls++
	return value, false, nil
}

func (stub *managementQueriesStub) ListRuntimeManagement(_ context.Context, input handlers.RuntimeManagementQuery) (handlers.RuntimeManagementPage, error) {
	stub.runtimeCalls++
	stub.runtimeQuery = input
	now := managementTestNow
	return handlers.RuntimeManagementPage{Page: input.Page, Total: 1, Items: []handlers.RuntimeManagementItem{{
		RuntimeID: "runtime-a", UserID: "user-a", ExecutionProfile: "standard", Driver: domain.DriverKubernetes,
		ImageReference: "registry.example.com/praxis/runtime:3", ImageDigest: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
		CPUCount: 4, MemoryBytes: 8 << 30, VolumeBytes: 100 << 30, PIDLimit: 2048, IdleTimeout: time.Hour, ReadOnlyRootFS: true,
		SecurityProfileRevision: "security-v1", NetworkPolicyRevision: "network-v1", FencingRevision: 1, State: domain.StateReady,
		ObservedAt: now, CreatedAt: now, UpdatedAt: now,
	}}}, nil
}

func (stub *managementQueriesStub) ListWorkspaceManagement(_ context.Context, input handlers.WorkspaceManagementQuery) (handlers.WorkspaceManagementPage, error) {
	stub.workspaceQuery = input
	now := managementTestNow
	return handlers.WorkspaceManagementPage{Page: input.Page, Total: 1, Items: []handlers.WorkspaceManagementItem{{
		WorkspaceID: "workspace-a", RuntimeID: "runtime-a", UserID: "user-a", ExecutionProfile: "standard", RelativePath: "/workspaces/workspace-a",
		State: domain.WorkspaceReady, CreatedAt: now, UpdatedAt: now,
	}}}, nil
}

func (stub *managementQueriesStub) ListInfrastructureObservations(_ context.Context, input handlers.InfrastructureStatusQuery) (handlers.InfrastructureObservationPage, error) {
	stub.infrastructureCalls++
	stub.infrastructureQuery = input
	return handlers.InfrastructureObservationPage{Page: input.Page, Total: 1, Items: []handlers.InfrastructureObservation{{
		RuntimeID: "runtime-a", UserID: "user-a", ExecutionProfile: "standard", Driver: domain.DriverRemoteDocker,
		RuntimeState: domain.StateReady, NodeID: "node-a", NodeRegistered: true, NodeState: handlers.InfrastructureNodeOnline,
		NodeLastSeenAt: managementTestNow.Add(-time.Second), SupportsEncryptedRelay: true, UpdatedAt: managementTestNow,
	}}}, nil
}

func (stub *managementQueriesStub) ListGitConnectionManagement(_ context.Context, input handlers.GitConnectionManagementQuery) (handlers.GitConnectionManagementPage, error) {
	stub.gitConnectionCalls++
	stub.gitConnectionQuery = input
	return handlers.GitConnectionManagementPage{Page: input.Page, Total: 1, Items: []handlers.GitConnectionManagementItem{{
		ConnectionID: "connection-a", Provider: domain.GitProviderGitHub, UpstreamOrigin: "https://github.com", CredentialConfigured: true,
		Revision: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", Active: true,
		CreatedAt: managementTestNow, UpdatedAt: managementTestNow,
	}}}, nil
}

func (stub *managementQueriesStub) ListRepositoryBindingManagement(_ context.Context, input handlers.RepositoryBindingManagementQuery) (handlers.RepositoryBindingManagementPage, error) {
	stub.repositoryBindingCalls++
	stub.repositoryBindingQuery = input
	value, err := domain.NewRepositoryBinding("tenant-a", "binding-a", "connection-a", "acme/repository", "main", domain.RepositoryReadOnly, true)
	if err != nil {
		return handlers.RepositoryBindingManagementPage{}, err
	}
	return handlers.RepositoryBindingManagementPage{Page: input.Page, Total: 1, Items: []handlers.RepositoryBindingManagementItem{{
		RepositoryBindingID: value.RepositoryBindingID, ConnectionID: value.ConnectionID, RepositoryPath: value.RepositoryPath,
		DefaultBranch: value.DefaultBranch, Access: value.Access, Revision: value.Revision, Active: value.Active,
		CreatedAt: managementTestNow, UpdatedAt: managementTestNow,
	}}}, nil
}

func (stub *managementQueriesStub) ListEnvironmentBlueprintManagement(
	_ context.Context,
	input handlers.EnvironmentBlueprintManagementQuery,
) (handlers.EnvironmentBlueprintManagementPage, error) {
	stub.blueprintQuery = input
	return handlers.EnvironmentBlueprintManagementPage{Page: input.Page}, nil
}

func (stub *managementQueriesStub) ListEnvironmentManagement(
	_ context.Context,
	input handlers.EnvironmentManagementQuery,
) (handlers.EnvironmentManagementPage, error) {
	stub.environmentQuery = input
	return handlers.EnvironmentManagementPage{Page: input.Page}, nil
}

func (stub *managementQueriesStub) ListSessionLocator(
	_ context.Context,
	input handlers.SessionLocatorQuery,
) (handlers.SessionLocatorPage, error) {
	stub.sessionCalls++
	stub.sessionQuery = input
	return handlers.SessionLocatorPage{Page: input.Page, Total: 1, Items: []domain.SessionLocatorRecord{{
		TenantID: "tenant-a", SessionID: "session-a", WorkspaceID: "workspace-a", UserID: "user-a",
		FirstObservedAt: managementTestNow.Add(-time.Hour), LastObservedAt: managementTestNow,
	}}}, nil
}

type rateLimiterStub struct {
	decision ManagementRateLimitDecision
	request  ManagementRateLimitRequest
}

func (stub *rateLimiterStub) AllowManagementRequest(_ context.Context, request ManagementRateLimitRequest) (ManagementRateLimitDecision, error) {
	stub.request = request
	return stub.decision, nil
}

type securityRecorderStub struct{ events []SecurityEvent }

func (stub *securityRecorderStub) RecordManagementSecurityEvent(_ context.Context, event SecurityEvent) error {
	stub.events = append(stub.events, event)
	return nil
}

type fixedClock struct{}

func (fixedClock) Now() time.Time { return managementTestNow }

func decodeJSON[T any](t *testing.T, response *httptest.ResponseRecorder) T {
	t.Helper()
	var value T
	if err := json.Unmarshal(response.Body.Bytes(), &value); err != nil {
		t.Fatal(err)
	}
	return value
}

func TestRuntimeActionTargetsOnlyAuthenticatedOwner(t *testing.T) {
	principal := managementPrincipalFor(PermissionWorkspaceManage)
	auth := &authenticatorStub{principal: principal}
	called := 0
	handler, err := NewManagementHandler(Config{
		AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}, RequestSnapshot: unavailableSnapshot,
		ApplyRuntimeAction: func(_ context.Context, a domain.RuntimeAction, m domain.RepositoryMutation) (bool, error) {
			called++
			if m.TenantID != "tenant-a" || m.UserID != "user-a" || m.IdempotencyKey != "runtime-stop" || m.RequestDigest != a.Digest() || a.Fence != 1 || a.ID != "runtime-a" {
				t.Fatalf("invalid operation %+v", m)
			}
			return false, nil
		},
	}, auth, &authorizationStub{allowed: true}, managementApplicationTestAdapter{queries: &managementQueriesStub{}}, &rateLimiterStub{decision: ManagementRateLimitDecision{Allowed: true}}, &securityRecorderStub{})
	if err != nil {
		t.Fatal(err)
	}
	send := func(extra string, status int) {
		body := `{"runtime_id":"runtime-a","execution_profile":"standard","fencing_revision":1,"action":"stop"` + extra + "}"
		req := httptest.NewRequest(http.MethodPost, ManagementBasePath+"/runtimes/action", strings.NewReader(body))
		req.Header.Set("Authorization", "Bearer human-access-token")
		req.Header.Set("Origin", "https://console.example.com")
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Idempotency-Key", "runtime-stop")
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		if res.Code != status {
			t.Fatalf("got %d want %d: %s", res.Code, status, res.Body)
		}
	}
	send("", 403)
	for _, p := range []string{PermissionWorkspaceRead, PermissionControlResourceRead} {
		grant := managementPrincipalFor(p).AccessBundle
		grant.DataPolicies[0].Key = p
		principal.AccessBundle.DataPolicies = append(principal.AccessBundle.DataPolicies, grant.DataPolicies...)
		principal.AccessBundle.FunctionGrants = append(principal.AccessBundle.FunctionGrants, grant.FunctionGrants...)
	}
	principal.AccessBundle.DataPolicies[0].DataScopes = []identitysdk.DataScope{identitysdk.DataScopeOwner}
	principal.AccessBundle.DataPolicies[0].Predicate = identitysdk.Predicate{Fact: "owner_user_id", Operator: identitysdk.OperatorEqual, Value: "$subject.id"}
	send(`,"user_id":"other"`, 400)
	send("", 202)
	if called != 1 {
		t.Fatal(called)
	}
}
