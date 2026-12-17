package runtimecontrol

import (
	"context"
	"testing"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func exercisePrivateRepositoryGrants(t *testing.T, repo *SQLRepository) {
	t.Helper()
	principal := domain.RepositoryManagementPrincipal{TenantID: "tenant-private", UserID: "user-a", AuthorizationRevision: "revision-a"}
	now := time.Now().UTC().Truncate(time.Millisecond)
	conn, _, err := handlers.CreateGitConnection(t.Context(), repo, domain.CreateGitConnectionRequest{
		Principal: principal, ConnectionID: "github-main", Provider: domain.GitProviderGitHub, UpstreamOrigin: "https://github.com",
		CredentialSecretID: "secret-a", CredentialGrantID: "connection-grant", Active: true, IdempotencyKey: "create-main", EventID: "event-main", OccurredAt: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	loaded, err := repo.DiscoveryConnection(t.Context(), principal.TenantID, conn.ConnectionID, conn.Revision)
	if err != nil || loaded != conn {
		t.Fatal("discovery connection mismatch", err)
	}
	for _, tc := range []struct{ tenant, revision string }{{"tenant-b", conn.Revision}, {principal.TenantID, "old"}} {
		if _, err := repo.DiscoveryConnection(t.Context(), tc.tenant, conn.ConnectionID, tc.revision); err == nil {
			t.Fatal("stale or foreign connection accepted")
		}
	}
	for _, id := range []string{"one", "two"} {
		path := "org/" + id
		access := domain.RepositoryReadOnly
		if id == "two" {
			access = domain.RepositoryReadWrite
		}
		binding, err := domain.NewRepositoryBinding(principal.TenantID, id, conn.ConnectionID, path, "main", access, true)
		if err != nil {
			t.Fatal(err)
		}

		cmd := domain.CreateRepositoryBindingRequest{
			Principal: principal, RepositoryBindingID: id, ConnectionID: conn.ConnectionID, RepositoryPath: path, DefaultBranch: "main", Access: access, Active: true,
			CredentialGrantID: "grant-" + id, BindingRevision: binding.Revision, IdempotencyKey: "create-" + id, EventID: "event-" + id, OccurredAt: now,
		}
		for _, bad := range []string{"", conn.CredentialGrantID} {
			wrong := cmd
			wrong.CredentialGrantID = bad
			if _, _, err := handlers.CreateRepositoryBindingResource(t.Context(), repo, wrong); err == nil {
				t.Fatal("accepted unscoped grant")
			}
		}
		stale := cmd
		stale.DefaultBranch = "other"
		if _, _, err := handlers.CreateRepositoryBindingResource(t.Context(), repo, stale); err == nil {
			t.Fatal("accepted stale binding revision")
		}
		if _, _, err := handlers.CreateRepositoryBindingResource(t.Context(), repo, cmd); err != nil {
			t.Fatal(err)
		}
	}
	seedRuntimeAndWorkspace(t, repo, principal.TenantID, principal.UserID, "runtime-a", "owner-a", "workspace-a", now)
	stmt, args, err := query.NewUpdateBuilder(repo.renderer, runtimeTable).Set("state", string(domain.StateReady)).Where(query.Equal("runtime_id", "runtime-a")).Build()
	if err != nil {
		t.Fatal(err)
	}
	if _, err = repo.database.ExecContext(t.Context(), stmt, args...); err != nil {
		t.Fatal(err)
	}
	for _, id := range []string{"one", "two"} {
		b, err := repo.RepositoryBinding(t.Context(), principal.TenantID, id)
		if err != nil || b.CredentialGrantID != "grant-"+id || !b.MatchesCredentials(conn) {
			t.Fatalf("%v %+v", err, b)
		}
		stmt, args, err := query.NewUpdateBuilder(repo.renderer, workspaceTable).Set("state", string(domain.WorkspaceReady)).Set("repository_binding_id", id).Where(query.Equal("workspace_id", "workspace-a")).Build()
		if err != nil {
			t.Fatal(err)
		}
		if _, err = repo.database.ExecContext(t.Context(), stmt, args...); err != nil {
			t.Fatal(err)
		}
		scope := domain.RepositoryResolutionRequest{TenantID: principal.TenantID, UserID: principal.UserID, RuntimeID: "runtime-a", WorkspaceID: "workspace-a", RepositoryBindingID: id, BindingRevision: b.Revision, Operation: domain.RepositoryFetch}
		for _, tc := range []struct {
			state   domain.WorkspaceState
			desired domain.WorkspaceDesiredState
			applied string
			allow   bool
		}{
			{domain.WorkspacePending, domain.WorkspaceDesiredReady, "", true},
			{domain.WorkspaceStarting, domain.WorkspaceDesiredReady, "", true},
			{domain.WorkspaceUnavailable, domain.WorkspaceDesiredReady, "", true},
			{domain.WorkspaceUnavailable, domain.WorkspaceDesiredReady, "previous", false},
			{domain.WorkspaceStarting, domain.WorkspaceDesiredDeleted, "", false},
			{domain.WorkspaceStopped, domain.WorkspaceDesiredStopped, "", false},
			{domain.WorkspaceReady, domain.WorkspaceDesiredReady, "", true},
		} {
			stmt, args, err := query.NewUpdateBuilder(repo.renderer, workspaceTable).
				Set("state", string(tc.state)).Set("desired_state", string(tc.desired)).
				Set("applied_policy_revision", tc.applied).Where(query.Equal("workspace_id", "workspace-a")).Build()
			if err != nil {
				t.Fatal(err)
			}
			if _, err = repo.database.ExecContext(t.Context(), stmt, args...); err != nil {
				t.Fatal(err)
			}
			if _, err = repo.ResolveRepository(t.Context(), scope); (err == nil) != tc.allow {
				t.Fatalf("initial fetch %+v: %v", tc, err)
			}
			foreign := scope
			foreign.UserID = "other-user"
			if _, err = repo.ResolveRepository(t.Context(), foreign); err == nil {
				t.Fatal("foreign workspace allowed")
			}
		}
		target, err := repo.ResolveRepository(t.Context(), scope)
		if err != nil || target.Binding.CredentialGrantID != "grant-"+id || target.Connection.Revision != conn.Revision {
			t.Fatalf("resolve %s: %v %+v", id, err, target)
		}
		repo.AuthorizeGit = func(ctx context.Context, tenant, user, origin, path, operation string) error {
			if tenant != principal.TenantID || user != principal.UserID || origin != conn.UpstreamOrigin || path != b.RepositoryPath || operation != "fetch" {
				t.Fatal("wrong Git scope")
			}
			return domain.ErrNotFound
		}
		if _, err := repo.ResolveRepository(t.Context(), scope); err == nil {
			t.Fatal("revoked workspace fetched")
		}
		if _, err := repo.WorkspaceBindingForUser(t.Context(), scope.TenantID, scope.UserID, id); err == nil {
			t.Fatal("revoked blueprint")
		}
		if _, _, err := repo.StackBindingForUser(t.Context(), scope.TenantID, scope.UserID, id); err != domain.ErrProjectDenied {
			t.Fatalf("revoked code inspection: %v", err)
		}
		repo.AuthorizeGit = nil
		if id == "one" {
			t.Run("enterprise repository access", func(t *testing.T) { exerciseEnterpriseAccess(t, repo, scope) })
		} else {
			t.Run("project delivery", func(t *testing.T) { exerciseProjectDelivery(t, repo, scope) })
		}
		scope.Operation = domain.RepositoryPush
		if _, err := repo.ResolveRepository(t.Context(), scope); (err == nil) != (id == "two") {
			t.Fatalf("unexpected push result for %s: %v", id, err)
		}

	}
	testLifecycle(t, repo, conn, principal, now)
}
func testLifecycle(t *testing.T, repo *SQLRepository, conn domain.GitProviderConnection, principal domain.RepositoryManagementPrincipal, now time.Time) {
	ctx := t.Context()
	get := func() domain.GitImpact {
		t.Helper()
		result, err := repo.GitImpact(ctx, principal.TenantID, conn.ConnectionID)
		if err != nil {
			t.Fatal(err)
		}
		return result
	}
	mutate := func(input domain.GitChange, key string, ok bool) {
		t.Helper()
		input.ID = conn.ConnectionID
		mutation := domain.RepositoryMutation{TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision, Operation: "git_connection." + input.Action, ResourceID: input.ID, ResourceRevision: input.Fingerprint, EventID: "event-" + key, IdempotencyKey: key, RequestDigest: input.Digest(), OccurredAt: now}
		replay, err := repo.ChangeGitConnection(ctx, input, mutation)
		if (err == nil) != ok || replay {
			t.Fatalf("change %s error=%v replay=%v", key, err, replay)
		}
		if ok {
			replay, err = repo.ChangeGitConnection(ctx, input, mutation)
			if !replay || err != nil {
				t.Fatalf("retry %s failed %v", key, err)
			}
		}
	}
	preview := get()
	if len(preview.Bindings) != 2 || len(preview.Environments) != 0 {
		t.Fatal(preview)
	}
	b := preview.Bindings[1]
	scope := domain.RepositoryResolutionRequest{TenantID: principal.TenantID, UserID: principal.UserID, RuntimeID: "runtime-a", WorkspaceID: "workspace-a", RepositoryBindingID: b.ID, BindingRevision: b.Revision, Operation: domain.RepositoryFetch}
	check := func(allowed bool, grant string) {
		t.Helper()
		result, err := repo.ResolveRepository(ctx, scope)
		if (err == nil) != allowed || allowed && result.Binding.CredentialGrantID != grant {
			t.Fatalf("allowed=%v err=%v grant=%q", allowed, err, result.Binding.CredentialGrantID)
		}
	}
	stmt, args, err := query.NewInsertBuilder(repo.renderer, environmentBlueprintTable).Columns("tenant_id", "blueprint_id", "version", "display_name", "repository_binding_id", "repository_binding_revision", "execution_profile", "workspace_disk_bytes", "coding_agent_provider", "coding_agent_mode", "requested_model_id", "revision", "active", "created_by_user_id", "created_at_ms", "updated_at_ms").Values(principal.TenantID, "blueprint-a", 1, "Test", b.ID, b.Revision, "node", 1234, "test", "test", "model", conn.Revision, true, principal.UserID, now.UnixMilli(), now.UnixMilli()).Build()
	if err != nil {
		t.Fatal(err)
	}
	if _, err = repo.database.ExecContext(ctx, stmt, args...); err != nil {
		t.Fatal(err)
	}
	stmt, args, err = query.NewInsertBuilder(repo.renderer, environmentTable).Columns("tenant_id", "environment_id", "owner_user_id", "display_name", "blueprint_id", "blueprint_version", "blueprint_revision", "revision", "active", "created_at_ms", "updated_at_ms").Values(principal.TenantID, "env-a", principal.UserID, "Test environment", "blueprint-a", 1, conn.Revision, conn.Revision, true, now.UnixMilli(), now.UnixMilli()).Build()
	if err != nil {
		t.Fatal(err)
	}
	if _, err = repo.database.ExecContext(ctx, stmt, args...); err != nil {
		t.Fatal(err)
	}
	mutate(domain.GitChange{Action: "delete", Fingerprint: preview.Fingerprint}, "stale", false)
	impact := get()
	if len(impact.Environments) != 1 || impact.Environments[0].ID != "env-a" {
		t.Fatal(impact)
	}
	check(true, "grant-two")
	mutate(domain.GitChange{Action: "disable", Fingerprint: impact.Fingerprint}, "disable", true)
	check(false, "")
	if _, err = repo.DiscoveryConnection(ctx, principal.TenantID, conn.ConnectionID, conn.Revision); err == nil {
		t.Fatal("disabled connection still usable")
	}
	mutate(domain.GitChange{Action: "enable", Fingerprint: get().Fingerprint}, "enable", true)
	check(true, "grant-two")
	change := domain.GitChange{Action: "edit", Fingerprint: get().Fingerprint, Origin: "https://git.example.com", SecretID: "secret-b", GrantID: "connection-grant-b", Grants: []domain.GitBindingGrant{{ID: "one", GrantID: "scope-one"}}}
	mutate(change, "incomplete", false)
	check(true, "grant-two")
	change.Grants = append(change.Grants, domain.GitBindingGrant{ID: "two", GrantID: "scope-two"})
	mutate(change, "edit", true)
	check(true, "scope-two")
	mutate(domain.GitChange{Action: "delete", Fingerprint: get().Fingerprint}, "delete", true)
	check(false, "")
	if _, err = repo.GitImpact(ctx, principal.TenantID, conn.ConnectionID); err == nil {
		t.Fatal("deleted connection visible")
	}
	if _, err = repo.RepositoryBinding(ctx, principal.TenantID, b.ID); err == nil {
		t.Fatal("deleted connection allowed binding access")
	}
}

func TestSQLiteManagedRepositoryRevocation(t *testing.T) {
	exercisePrivateRepositoryGrants(t, newSQLiteRepository(t))
}
