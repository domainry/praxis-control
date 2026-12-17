package runtimecontrol

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	"github.com/domainry/domainry-orm/query"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	gh "github.com/domainry/praxis-control/internal/runtimebindings/githubgov"
)

type enterpriseGitHub func(*http.Request) (*http.Response, error)

func (f enterpriseGitHub) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

// Use the same PostgreSQL journal, private bindings and workspace as the broker resolution contract.
// Only GitHub's installation and collaborator endpoints are fixtures.
func exerciseEnterpriseAccess(t *testing.T, db *SQLRepository, input domain.RepositoryResolutionRequest) {
	ctx := t.Context()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	file := t.TempDir() + "/app.pem"
	if err = os.WriteFile(file, pem.EncodeToMemory(&pem.Block{Type: "RSA PRIVATE KEY", Bytes: x509.MarshalPKCS1PrivateKey(key)}), 0600); err != nil {
		t.Fatal(err)
	}
	scope := gov.Scope{Tenant: input.TenantID, Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}
	dev := input.UserID
	m := gh.Managed{Scope: scope, FullName: "org/one", SelfServiceRead: true, Accounts: map[string]int64{"lead": 1, "owner": 2, dev: 3, "peer": 4}, Admin: gh.Installation{AppID: 7, InstallationID: 7, KeyFile: file}}
	for _, user := range []string{"lead", "owner"} {
		m.Grants = append(m.Grants, gov.Grant{Scope: scope, User: user, Action: gov.Manage})
	}
	native := true
	upstream := enterpriseGitHub(func(req *http.Request) (*http.Response, error) {
		w := httptest.NewRecorder()
		var data any
		switch req.URL.Path {
		case "/app/installations/7":
			data = map[string]any{"id": 7, "app_id": 7, "suspended_at": nil, "account": gh.User{ID: 11}}
		case "/app/installations/7/access_tokens":
			var body map[string]any
			if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
				t.Fatal(err)
			}
			data = map[string]any{"token": "fixture", "permissions": body["permissions"], "repositories": []gh.Repository{{ID: 22}}, "expires_at": time.Now().Add(time.Hour)}
		case "/repositories/22":
			data = gh.Repository{ID: 22, FullName: m.FullName, Owner: gh.User{ID: 11, Type: "Organization"}, DefaultBranch: "main"}
		case "/repositories/22/collaborators":
			var people []gh.Collaborator
			for i := int64(1); i <= 4; i++ {
				people = append(people, gh.Collaborator{User: gh.User{ID: i, Type: "User"}, Permissions: map[string]bool{"pull": i != 3 || native, "admin": i < 3}})
			}
			data = people
		default:
			t.Fatalf("unexpected GitHub call %s", req.URL.Path)
		}
		if err := json.NewEncoder(w).Encode(data); err != nil {
			t.Fatal(err)
		}
		return w.Result(), nil
	})
	registry := gh.Registry{Entries: []gh.Managed{m}, Transport: upstream, Journal: db}
	old := db.AuthorizeGit
	defer func() { db.AuthorizeGit = old }()
	db.AuthorizeGit = registry.Authorize
	send := func(t *testing.T, who, action, target string, ok bool) gov.Event {
		t.Helper()
		events, err := db.Events(ctx, input.TenantID, 22)
		if err != nil {
			t.Fatal(err)
		}
		e, err := registry.Execute(ctx, input.TenantID, who, rand.Text(), gov.Command{Repository: "22", Action: action, Subject: target, Reason: "joining payments team", Revision: fmt.Sprintf("1-%d", len(events)), VerifiedUntil: time.Now().Add(time.Minute)})
		if (err == nil) != ok {
			t.Fatalf("%s %s want success=%v: %v", who, action, ok, err)
		}
		return e
	}
	workflow := func(t *testing.T, req gov.Event, kind string) {
		t.Helper()
		events, err := db.Events(ctx, input.TenantID, 22)
		if err != nil {
			t.Fatal(err)
		}
		if err = db.Append(ctx, gov.Event{ID: "workflow-" + req.ID, Scope: scope, Operation: "workflow", Subject: req.ID, Kind: kind, Digest: req.Digest, Actor: "reviewer", Sequence: int64(len(events) + 1), At: time.Now().UTC()}); err != nil {
			t.Fatal(err)
		}
	}
	check := func(t *testing.T, want bool) {
		t.Helper()
		_, err := db.ResolveRepository(ctx, input)
		if (err == nil) != want {
			t.Fatalf("fetch want %v: %v", want, err)
		}
		_, err = db.WorkspaceBindingForUser(ctx, input.TenantID, dev, "one")
		if (err == nil) != want {
			t.Fatalf("binding want %v: %v", want, err)
		}
		if _, err = db.WorkspaceBindingForUser(ctx, input.TenantID, "peer", "one"); err == nil {
			t.Fatal("shared with peer")
		}
		if _, err = db.WorkspaceBindingForUser(ctx, input.TenantID, dev, "two"); err == nil {
			t.Fatal("unmanaged repository exposed")
		}
		push := input
		push.Operation = domain.RepositoryPush
		if _, err = db.ResolveRepository(ctx, push); err == nil {
			t.Fatal("write enabled")
		}
	}
	check(t, false)
	native = false
	send(t, dev, "request-read", "self", false)
	native = true
	for _, flow := range []struct{ who, action, target string }{{"lead", "read", dev}, {dev, "request-read", "self"}} {
		t.Run(flow.action, func(t *testing.T) {
			req := send(t, flow.who, flow.action, flow.target, true)
			check(t, false)
			send(t, flow.who, "approve", req.ID, false)
			send(t, "owner", "reject", req.ID, false)
			workflow(t, req, "reject")
			check(t, false)
			req = send(t, flow.who, flow.action, flow.target, true)
			send(t, "owner", "approve", req.ID, false)
			workflow(t, req, "workflow-approved")
			check(t, false)
			send(t, "owner", "approve", req.ID, true)
			check(t, true)
			native = false
			check(t, false)
			native = true
			send(t, "owner", "revoke", req.ID, true)
			check(t, false)
		})
	}
}

func exerciseProjectDelivery(t *testing.T, db *SQLRepository, in domain.RepositoryResolutionRequest) {
	ctx := t.Context()
	tenant, dev := in.TenantID, in.UserID
	// This isolated fixture tenant is reused by the connection rotation contract.
	t.Cleanup(func() {
		stmt, args, err := query.NewDeleteBuilder(db.renderer, projectTable).Where(query.Equal("tenant_id", tenant)).Build()
		if err != nil {
			t.Fatal(err)
		}
		if _, err = db.database.Exec(stmt, args...); err != nil {
			t.Fatal(err)
		}
	})
	seq := 0
	apply := func(user string, admin bool, c domain.ProjectChange, ok bool) domain.ProjectPlan {
		t.Helper()
		c.Revision = fmt.Sprint(seq)
		c.Reason = "企业项目交付联调"
		p, err := db.ProjectPlan(ctx, tenant, user, admin, rand.Text(), &c)
		if (err == nil) != ok {
			t.Fatalf("%s %v expected success %v", c.Action, err, ok)
		}
		if ok {
			seq++
			if p.Revision != int64(seq) {
				t.Fatal("stale")
			}
		}
		return p
	}
	check := func(want bool) {
		t.Helper()
		_, err := db.ResolveRepository(ctx, in)
		if (err == nil) != want {
			t.Fatalf("broker resolve want %v: %v", want, err)
		}
		_, err = db.WorkspaceBindingForUser(ctx, tenant, dev, "two")
		if (err == nil) != want {
			t.Fatalf("workspace want %v: %v", want, err)
		}
	}
	push := func(allowed bool) {
		t.Helper()
		c := in
		c.Operation = domain.RepositoryPush
		_, err := db.ResolveRepository(ctx, c)
		if (err == nil) != allowed {
			t.Fatalf("push allowed=%v: %v", allowed, err)
		}
	}
	org := "engineering"
	disabled := false
	prev := db.Department
	defer func() { db.Department = prev }()
	db.Department = func(_ context.Context, scope, user string) (string, error) {
		if scope != tenant {
			t.Fatal("wrong scope")
		}
		if user == dev {
			if disabled {
				return "", domain.ErrMemberInactive
			}
			return org, nil
		}
		return "", nil
	}
	give := domain.ProjectChange{Action: "grant_repository", User: dev, Repos: []domain.ProjectTarget{{ID: "one"}, {ID: "two"}}}
	apply(dev, false, give, false)
	apply("admin", true, give, true)
	if _, _, err := db.StackBindingForUser(ctx, tenant, "admin", "one"); err != domain.ErrProjectDenied {
		t.Fatalf("managing grants must not confer repository read access: %v", err)
	}
	if _, _, err := db.StackBindingForUser(ctx, tenant, dev, "one"); err != nil {
		t.Fatalf("granted member cannot inspect the repository: %v", err)
	}
	check(true)
	push(false)
	give.Repos = []domain.ProjectTarget{{ID: "one", Access: "read_write"}}
	apply("admin", true, give, false)
	give.Repos = []domain.ProjectTarget{{ID: "two", Access: "read_write"}}
	apply("admin", true, give, true)
	push(true)
	give.Action = "revoke_repository"
	apply("admin", true, give, true)
	push(false)
	check(false)
	if _, err := db.WorkspaceBindingForUser(ctx, tenant, dev, "one"); err != nil {
		t.Fatal(err)
	}
	rule := domain.ProjectChange{Action: "grant_repository", Source: "engineering", Repos: give.Repos}
	apply(dev, false, rule, false)
	apply("admin", true, rule, true)
	push(true)
	check(true)
	org = "sales"
	push(false)
	check(false)
	rule.Action = "revoke_repository"
	apply("admin", true, rule, true)
	org = "engineering"
	check(false)
	ask := domain.ProjectChange{Action: "request", Source: "two"}
	plan := apply(dev, false, ask, true)
	check(false)
	approve := domain.ProjectChange{Action: "approve", Source: plan.Requests[0].ID}
	apply(dev, true, approve, false)
	apply("admin", true, approve, true)
	push(false)
	check(true)
	view, err := db.ProjectPlan(ctx, tenant, "peer", false, "", nil)
	if err != nil || len(view.Seats) != 0 || len(view.Requests) != 0 {
		t.Fatal("peer exposure", err)
	}
	write := domain.ProjectChange{Action: "request", Source: "two", Access: "read_write", Days: 7}
	plan = apply(dev, false, write, true)
	push(false)
	upgrade := domain.ProjectChange{Action: "approve", Source: plan.Requests[len(plan.Requests)-1].ID}
	apply("admin", true, upgrade, true)
	push(true)
	upgrade.Action = "revoke"
	apply("admin", true, upgrade, true)
	push(false)
	check(true)
	exit := domain.ProjectChange{Action: "exit", User: dev, Source: "owner"}
	apply("admin", true, exit, false)
	disabled = true
	apply("admin", true, exit, true)
	check(false)
	if _, err := db.WorkspaceBindingForUser(ctx, tenant, dev, "one"); err == nil {
		t.Fatal("residual permissions")
	}
	apply(dev, false, ask, false)
}
