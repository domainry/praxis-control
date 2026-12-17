package githubgov

import (
	"testing"
	"time"
)

var scope = Scope{"tenant", "github.com", 11, 22, 1}
var now = time.Unix(1700000000, 0)

const head = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
const base = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

func actor(name string, id int64) Access {
	a := Access{Scope: scope, Actor: Identity{"tenant", name, id}, Verified: true, Native: map[Action]bool{}}
	for _, op := range []Action{Read, Publish, Review, Merge, Manage} {
		a.Native[op] = true
		a.Grants = append(a.Grants, Grant{Scope: scope, User: name, Action: op})
	}
	return a
}
func TestIntersection(t *testing.T) {
	a := actor("dev", 1)
	a.Teams = map[int64]bool{3: true}
	a.Grants = append(a.Grants, Grant{Scope: scope, TeamID: 3, Action: Read, Deny: true, Until: now.Add(time.Minute)})
	if a.Allows(scope, Read, now) || !a.Allows(scope, Read, now.Add(time.Minute)) {
		t.Fatal("deny expiry")
	}
	delete(a.Native, Publish)
	if a.Allows(scope, Publish, now) {
		t.Fatal("missing native")
	}
	other := scope
	other.Tenant = "b"
	if a.Allows(other, Merge, now) {
		t.Fatal("tenant")
	}
	a.Frozen = true
	if a.Allows(scope, Review, now) {
		t.Fatal("freeze")
	}
}
func TestApproval(t *testing.T) {
	e := Evidence{Scope: scope, Kind: "pull", Requester: actor("req", 1).Actor, AuthorID: 2, LastPusherID: 3, Number: 7, SourceID: 22, Head: head, Base: base, Branch: "main", Digest: "files", Snapshot: "rules", Expires: now.Add(time.Minute)}
	v := Vote{e.Key(), actor("owner", 4), true, false, true}
	w := Vote{e.Key(), actor("sec", 5), false, true, true}
	if err := e.Approve(now, []Vote{v, w}, 2, true); err != nil {
		t.Fatal(err)
	}
	for _, id := range []int64{1, 2, 3, 4} {
		bad := w
		bad.Reviewer = actor("other", id)
		if e.Approve(now, []Vote{v, bad}, 2, true) == nil {
			t.Fatal(id)
		}
	}
	for _, change := range []func(*Evidence){func(x *Evidence) { x.Base = head }, func(x *Evidence) { x.Head = base }, func(x *Evidence) { x.Scope.Version++ }, func(x *Evidence) { x.SourceID++ }, func(x *Evidence) { x.Number++ }, func(x *Evidence) { x.Branch = "other" }, func(x *Evidence) { x.Digest = "other" }, func(x *Evidence) { x.Snapshot = "other" }} {
		moved := e
		change(&moved)
		if moved.Approve(now, []Vote{v, w}, 2, true) == nil {
			t.Fatal("stale")
		}
	}
	w.Reviewer.Verified = false
	if e.Approve(now, []Vote{v, w}, 2, true) == nil {
		t.Fatal("revoked")
	}
}
func TestJob(t *testing.T) {
	a := actor("dev", 1)
	j := Job{scope, a.Actor, "bot", "ws", "job", base, now.Add(time.Minute), map[Action]bool{Publish: true}}
	for _, path := range []string{"../x", ".github/workflows/a", "docs/CODEOWNERS", "x/.git/config", ".praxis/a", "", "foo\\bar"} {
		if _, err := j.PublishRef(a, "bot", "ws", "job", base, []string{path}, now); err == nil {
			t.Fatal(path)
		}
	}
	if ref, err := j.PublishRef(a, "bot", "ws", "job", base, []string{"main.go"}, now); err != nil || ref != "refs/heads/praxis/job" {
		t.Fatal(ref, err)
	}
	if _, err := j.PublishRef(a, "bot", "ws", "other", base, []string{"main.go"}, now); err == nil {
		t.Fatal("task")
	}
}
func TestSplitRules(t *testing.T) {
	p := Protection{Reviews: 2, Branches: []string{"release/*"}, CI: []Check{{"build", 12}}}
	sets, err := p.Rulesets(13)
	if err != nil || len(sets) != 2 || len(sets[1].Bypass) != 0 || len(sets[0].Rules) != 1 || sets[0].Bypass[0] != (Bypass{"Integration", 13, "pull_request"}) {
		t.Fatal(sets, err)
	}
	if sets[0].Rules[0].Parameters["update_allows_fetch_and_merge"] != false || sets[1].Rules[3].Parameters["do_not_enforce_on_create"] != false {
		t.Fatal("unexpected exception", sets)
	}
	methods := sets[1].Rules[2].Parameters["allowed_merge_methods"].([]string)
	if len(methods) != 1 || methods[0] != "squash" {
		t.Fatal(methods)
	}
	checks := sets[1].Rules[3].Parameters["required_status_checks"].([]Check)
	if checks[0] != (Check{ApprovalCheck, 13}) {
		t.Fatal(checks)
	}
	if _, err := p.Rulesets(12); err == nil {
		t.Fatal("confused app")
	}
}
