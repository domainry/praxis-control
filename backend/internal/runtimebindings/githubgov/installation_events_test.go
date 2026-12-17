package githubgov

import (
	"context"
	"fmt"
	"os"
	"strings"
	"testing"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type installationHistory map[int64]*journal

func (h installationHistory) Events(ctx context.Context, tenant string, id int64) ([]gov.Event, error) {
	return h[id].Events(ctx, tenant, id)
}
func (h installationHistory) Append(ctx context.Context, e gov.Event) error {
	return h[e.Scope.RepoID].Append(ctx, e)
}

func TestInstallationDelivery(t *testing.T) {
	root := t.TempDir()
	app := func(id int64) Installation {
		path := fmt.Sprintf("%s/%d", root, id)
		if err := os.WriteFile(path, []byte(strings.Repeat(fmt.Sprint(id), 32)), 0600); err != nil {
			t.Fatal(err)
		}
		return Installation{InstallationID: id + 10, AppID: id, WebhookSecretFile: path}
	}
	one := Managed{Scope: gov.Scope{Tenant: "t", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}, Admin: app(1), Merge: app(2), Code: app(3)}
	two := one
	two.Scope.RepoID = 23
	history := installationHistory{22: new(journal), 23: new(journal)}
	r := Registry{Entries: []Managed{one, two}, Journal: history}
	send := func(app int, action, extra, id string) {
		t.Helper()
		data := fmt.Sprintf(`{"action":"%s","installation":{"id":%d,"app_id":%d,"account":{"type":"Organization","id":11}},"sender":{"id":77}%s}`, action, 10+app, app, extra)
		key := strings.Repeat(fmt.Sprint(app), 32)
		if signedDelivery(r, data, id, "bad") != 403 || signedDelivery(r, strings.Replace(data, `"id":11}`, `"id":99}`, 1), id, key) != 403 {
			t.Fatal("untrusted source")
		}
		for range 2 {
			if signedDelivery(r, data, id, key) != 202 {
				t.Fatal(id)
			}
		}
	}
	state := func(m Managed) gov.State { return gov.Project(m.Scope, *history[m.Scope.RepoID], time.Now()) }
	send(3, "removed", `,"repository_selection":"selected","repositories_removed":[{"id":22}]`, "remove")
	if !state(one).Frozen || state(two).Frozen || len(*history[22]) != 1 || len(*history[23]) != 0 {
		t.Fatal("single removal not isolated")
	}
	item := state(one).Installations["code"]
	if item.Reason != "removed" || item.InstallationID != "13" || !item.Organization {
		t.Fatal(item)
	}
	send(3, "added", `,"repositories_added":[{"id":22}]`, "added")
	if !state(one).Frozen {
		t.Fatal("addition restored access")
	}
	send(1, "deleted", `,"repository":{"id":23}`, "unrelated")
	if state(two).Frozen {
		t.Fatal("unrelated deletion")
	}
	send(2, "removed", `,"repository_selection":"selected","repositories_removed":[],"repositories_added":[{"id":22}]`, "selection")
	if state(two).Installations["merge"].Reason != "selection" || len(state(one).Installations) != 2 {
		t.Fatal("scope contraction")
	}
	send(1, "suspend", "", "suspended")
	send(1, "unsuspend", "", "re-enabled")
	send(2, "deleted", "", "uninstalled")
	for _, m := range r.Entries {
		s := state(m)
		if !s.Frozen || s.Installations["governance"].Reason != "suspend" || s.Installations["merge"].Reason != "deleted" {
			t.Fatal(s)
		}
		page, err := gov.Audit(m.Scope, "owner/repo", *history[m.Scope.RepoID], gov.AuditQuery{Repository: m.Scope.RepoID})
		if err != nil || len(page.Entries) == 0 || page.Entries[0].Installation == nil || page.Entries[0].Installation.Reason != "deleted" || page.Entries[0].Actor != "github-user-77" {
			t.Fatal(page, err)
		}
	}
}
