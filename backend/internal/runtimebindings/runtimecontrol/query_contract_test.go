package runtimecontrol

import (
	"strings"
	"testing"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func TestRuntimeQueriesCarryCompleteTenantAndOwnerPredicatesAcrossDialects(t *testing.T) {
	tests := []struct{ name, driver, schema string }{
		{name: "sqlite", driver: "sqlite"},
		{name: "postgres", driver: "postgres", schema: "control"},
		{name: "mysql", driver: "mysql"},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			renderer, err := ormdialect.ParseRenderer(test.driver, test.schema, "")
			if err != nil {
				t.Fatal(err)
			}
			ownerSQL, ownerArgs, err := buildOwnerQuery(renderer, domain.Owner{TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard"})
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, ownerSQL, ownerArgs, []string{"tenant_id", "user_id"}, []any{"tenant-a", "user-a"})

			runtimeSQL, runtimeArgs, err := buildRuntimeByOwnerQuery(renderer, "tenant-a", "owner-a")
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, runtimeSQL, runtimeArgs, []string{"tenant_id", "owner_key"}, []any{"tenant-a", "owner-a"})

			observation := integrationObservation(integrationSpec("tenant-a", "runtime-a", "owner-a"))
			updateSQL, updateArgs, err := buildObservationUpdate(renderer, observation)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, updateSQL, updateArgs,
				[]string{"tenant_id", "runtime_id", "owner_key", "driver", "image_digest", "security_profile_revision", "network_policy_revision", "fencing_revision"},
				[]any{"tenant-a", "runtime-a", "owner-a"})
		})
	}
}

func TestManagementQueriesCarryPrincipalTenantAcrossDialects(t *testing.T) {
	tests := []struct{ name, driver, schema string }{
		{name: "sqlite", driver: "sqlite"},
		{name: "postgres", driver: "postgres", schema: "control"},
		{name: "mysql", driver: "mysql"},
		{name: "tidb", driver: "mysql"},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			renderer, err := ormdialect.ParseRenderer(test.driver, test.schema, "")
			if err != nil {
				t.Fatal(err)
			}
			runtimeInput := handlers.RuntimeManagementQuery{
				TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 2, Size: 25},
				Sort: handlers.ManagementSort{Field: "updated_at", Direction: "desc"}, State: domain.StateReady,
			}
			runtimePredicate := runtimeManagementPredicate(runtimeInput)
			runtimeSQL, runtimeArguments, err := buildRuntimeManagementSelect(renderer, runtimeInput, runtimePredicate)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, runtimeSQL, runtimeArguments, []string{"tenant_id", "runtime_id", "user_id", "state", "limit", "offset"}, []any{"tenant-a", string(domain.StateReady)})
			if strings.Contains(strings.ToLower(runtimeSQL), "endpoint") {
				t.Fatalf("runtime management query projects internal endpoint: %s", runtimeSQL)
			}

			workspaceInput := handlers.WorkspaceManagementQuery{
				TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 1, Size: 50},
				Sort: handlers.ManagementSort{Field: "user_id", Direction: "asc"}, RuntimeID: "runtime-a", UserID: "user-a",
			}
			joins := []query.Join{ownerWorkspaceJoin("w", "o"), runtimeWorkspaceJoin("w", "r")}
			workspacePredicate := workspaceManagementPredicate(workspaceInput)
			workspaceSQL, workspaceArguments, err := buildWorkspaceManagementSelect(renderer, workspaceInput, joins, workspacePredicate)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, workspaceSQL, workspaceArguments, []string{"tenant_id", "workspace_id", "runtime_id", "user_id", "limit"}, []any{"tenant-a", "runtime-a", "user-a"})

			infrastructureInput := handlers.InfrastructureStatusQuery{
				TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 1, Size: 25},
				Sort: handlers.ManagementSort{Field: "updated_at", Direction: "desc"}, Driver: domain.DriverRemoteDocker,
			}
			infrastructurePredicate := infrastructureStatusPredicate(infrastructureInput)
			infrastructureSQL, infrastructureArguments, err := buildInfrastructureStatusSelect(renderer, infrastructureInput, infrastructurePredicate)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, infrastructureSQL, infrastructureArguments,
				[]string{"tenant_id", "runtime_id", "user_id", "node_id", "capabilities_json", "last_seen_at_ms", "limit"},
				[]any{"tenant-a", string(domain.DriverRemoteDocker)},
			)
			lowerInfrastructureSQL := strings.ToLower(infrastructureSQL)
			for _, forbidden := range []string{"endpoint", "public_key", "descriptor_json"} {
				if strings.Contains(lowerInfrastructureSQL, forbidden) {
					t.Fatalf("infrastructure status query projects %s: %s", forbidden, infrastructureSQL)
				}
			}

			connectionInput := handlers.GitConnectionManagementQuery{
				TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 1, Size: 25},
				Sort: handlers.ManagementSort{Field: "provider", Direction: "asc"}, Provider: domain.GitProviderGitHub,
				Active: handlers.ManagementActiveOnly,
			}
			connectionPredicate := gitConnectionManagementPredicate(connectionInput)
			connectionSQL, connectionArguments, err := buildGitConnectionManagementSelect(renderer, connectionInput, connectionPredicate)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, connectionSQL, connectionArguments,
				[]string{"tenant_id", "connection_id", "provider", "credential_configured", "limit"},
				[]any{"tenant-a", string(domain.GitProviderGitHub), true},
			)

			bindingInput := handlers.RepositoryBindingManagementQuery{
				TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 2, Size: 50},
				Sort: handlers.ManagementSort{Field: "repository_path", Direction: "desc"}, ConnectionID: "connection-a",
				Access: domain.RepositoryReadOnly, Active: handlers.ManagementInactiveOnly,
			}
			bindingPredicate := repositoryBindingManagementPredicate(bindingInput)
			bindingSQL, bindingArguments, err := buildRepositoryBindingManagementSelect(renderer, bindingInput, bindingPredicate)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, bindingSQL, bindingArguments,
				[]string{"tenant_id", "repository_binding_id", "connection_id", "repository_path", "access", "limit", "offset"},
				[]any{"tenant-a", "connection-a", string(domain.RepositoryReadOnly), false},
			)

			blueprintInput := handlers.EnvironmentBlueprintManagementQuery{
				TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 1, Size: 25},
				Sort:             handlers.ManagementSort{Field: "execution_profile", Direction: "asc"},
				ExecutionProfile: "standard", CodingAgentProvider: "codex-acp", Active: handlers.ManagementActiveOnly,
			}
			blueprintPredicate := environmentBlueprintManagementPredicate(blueprintInput)
			blueprintSQL, blueprintArguments, err := buildEnvironmentBlueprintManagementSelect(renderer, blueprintInput, blueprintPredicate)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, blueprintSQL, blueprintArguments,
				[]string{"tenant_id", "blueprint_id", "repository_binding_revision", "execution_profile", "coding_agent_provider", "limit"},
				[]any{"tenant-a", "standard", "codex-acp", true},
			)

			environmentInput := handlers.EnvironmentManagementQuery{
				TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 1, Size: 25},
				Sort:        handlers.ManagementSort{Field: "owner_user_id", Direction: "asc"},
				OwnerUserID: "user-a", BlueprintID: "blueprint-a", Active: handlers.ManagementActiveOnly,
			}
			environmentPredicate := environmentManagementPredicate(environmentInput)
			environmentSQL, environmentArguments, err := buildEnvironmentManagementSelect(renderer, environmentInput, environmentPredicate)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, environmentSQL, environmentArguments,
				[]string{"tenant_id", "environment_id", "owner_user_id", "blueprint_id", "blueprint_revision", "limit"},
				[]any{"tenant-a", "user-a", "blueprint-a", true},
			)

			ownerSQL, ownerArguments, err := buildEnvironmentForUserQuery(renderer, "tenant-a", "user-a", "environment-a")
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, ownerSQL, ownerArguments,
				[]string{"tenant_id", "owner_user_id", "environment_id", "blueprint_revision"},
				[]any{"tenant-a", "user-a", "environment-a"},
			)

			lookupSQL, lookupArguments, err := buildEnvironmentBlueprintLookupQuery(renderer, "tenant-a", "blueprint-a", 3)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, lookupSQL, lookupArguments,
				[]string{"tenant_id", "blueprint_id", "version", "repository_binding_revision"},
				[]any{"tenant-a", "blueprint-a", uint64(3)},
			)
			for _, statement := range []string{blueprintSQL, environmentSQL, ownerSQL, lookupSQL} {
				lower := strings.ToLower(statement)
				for _, forbidden := range []string{"secret", "grant", "credential", "token", "endpoint", "runtime_owner", "prompt", "tool_payload"} {
					if strings.Contains(lower, forbidden) {
						t.Fatalf("environment query projects %s: %s", forbidden, statement)
					}
				}
			}

			sessionInput := handlers.SessionLocatorQuery{
				TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 2, Size: 25},
				Sort:      handlers.ManagementSort{Field: "last_observed_at", Direction: "desc"},
				SessionID: "session-a", WorkspaceID: "workspace-a", UserID: "user-a",
			}
			sessionPredicate := sessionLocatorPredicate(sessionInput)
			sessionSQL, sessionArguments, err := query.NewSelectBuilder(renderer, sessionLocatorTable).Alias("s").Projections(
				qualified("s", "tenant_id"), qualified("s", "session_id"), qualified("s", "workspace_id"), qualified("s", "user_id"),
				qualified("s", "first_observed_at_ms"), qualified("s", "last_observed_at_ms"),
			).Where(sessionPredicate).OrderBy(sessionLocatorOrder(sessionInput.Sort)...).Limit(sessionInput.Page.Size).Offset(sessionInput.Page.Offset()).Build()
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, sessionSQL, sessionArguments,
				[]string{"tenant_id", "session_id", "workspace_id", "user_id", "first_observed_at_ms", "last_observed_at_ms", "limit", "offset"},
				[]any{"tenant-a", "session-a", "workspace-a", "user-a"},
			)
			lowerSessionSQL := strings.ToLower(sessionSQL)
			for _, forbidden := range []string{"prompt", "summary", "message", "run_id", "tool", "trace", "token", "secret", "endpoint", "node_id", "runtime_id", "context"} {
				if strings.Contains(lowerSessionSQL, forbidden) {
					t.Fatalf("session locator query projects %s: %s", forbidden, sessionSQL)
				}
			}
		})
	}
}

func TestManagementSecurityQueriesArePortableAcrossDialects(t *testing.T) {
	request := handlers.ManagementRateLimitRequest{
		TenantID: "tenant-a", UserID: "user-a", PolicyID: "control.runtime.list", Limit: 120, Window: time.Minute, Now: time.Now().UTC(),
	}
	event := handlers.ManagementSecurityEvent{
		EventID: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", PolicyID: request.PolicyID, Method: "GET", Reason: "rate_limited",
		TenantID: request.TenantID, UserID: request.UserID, AuthorizationRevision: "revision-a", OccurredAt: request.Now,
	}
	for _, test := range []struct{ name, driver, schema string }{
		{name: "sqlite", driver: "sqlite"}, {name: "postgres", driver: "postgres", schema: "control"},
		{name: "mysql", driver: "mysql"}, {name: "tidb", driver: "mysql"},
	} {
		t.Run(test.name, func(t *testing.T) {
			renderer, err := ormdialect.ParseRenderer(test.driver, test.schema, "")
			if err != nil {
				t.Fatal(err)
			}
			selectSQL, selectArgs, err := buildManagementRateLimitBucketSelect(renderer, request)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, selectSQL, selectArgs, []string{"tenant_id", "user_id", "endpoint_policy"}, []any{"tenant-a", "user-a", "control.runtime.list"})
			advanceSQL, advanceArgs, err := buildManagementRateLimitBucketAdvance(renderer, request, 1, request.Now, 2, request.Now)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, advanceSQL, advanceArgs, []string{"tenant_id", "user_id", "endpoint_policy", "revision"}, []any{"tenant-a", "user-a", int64(1)})
			eventSQL, eventArgs, err := buildManagementSecurityEventInsert(renderer, event)
			if err != nil {
				t.Fatal(err)
			}
			assertQueryContract(t, eventSQL, eventArgs, []string{"event_id", "tenant_id", "endpoint_policy", "reason"}, []any{event.EventID, "tenant-a", "rate_limited"})
		})
	}
}

func assertQueryContract(t *testing.T, statement string, arguments []any, requiredColumns []string, requiredArguments []any) {
	t.Helper()
	lower := strings.ToLower(statement)
	for _, column := range requiredColumns {
		if !strings.Contains(lower, column) {
			t.Fatalf("query missing %q: %s", column, statement)
		}
	}
	for _, expected := range requiredArguments {
		found := false
		for _, argument := range arguments {
			if argument == expected {
				found = true
				break
			}
		}
		if !found {
			t.Fatalf("query arguments %#v do not contain %#v", arguments, expected)
		}
	}
}
