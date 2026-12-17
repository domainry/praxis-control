package githubgov

import (
	"fmt"
	"testing"
)

func TestAuditTraceAndCursor(t *testing.T) {
	s := Scope{Tenant: "one", RepoID: 41, OwnerID: 12, Version: 2, Host: "github.com"}
	events := []Event{
		{ID: "start", Kind: "publishing", Subject: "task-12", Agent: "bot", Workspace: "ws", AppID: 22},
		{ID: "hook", Kind: "invalidate"},
		{ID: "result-start", Kind: "published", Subject: "17"},
		{ID: "approval", Kind: "executing", Operation: "review", Actor: "reviewer", Change: &Change{Evidence: Evidence{Kind: "pull", Number: 17, Head: "abc"}}},
		{ID: "result-approval", Kind: "review", Actor: "reviewer", ReviewID: 101},
		{ID: "merge", Kind: "executing", Operation: "merge", Actor: "alice", AppID: 88, Change: &Change{Reviewers: []string{"reviewer"}, Evidence: Evidence{Kind: "pull", Number: 17, Head: "abc", Base: "def", Requester: Identity{User: "alice"}}}},
		{ID: "result-merge", Kind: "merged", Actor: "reconciliation", Subject: "final"},
	}
	for i := 0; i < 150; i++ {
		events = append(events, Event{ID: fmt.Sprint(i), Kind: "invalidate"})
	}
	for i := range events {
		events[i].Sequence = int64(i + 1)
		events[i].Scope = s
	}
	q := AuditQuery{Repository: 41, Task: "task-12", Pull: 17}
	page, err := Audit(s, "org/repo", events, q)
	if err != nil || len(page.Entries) != 6 {
		t.Fatal(err, len(page.Entries))
	}
	merged := page.Entries[0]
	if merged.MergeSHA != "final" || merged.AppID != 88 || merged.Requester != "alice" || merged.Agent != "bot" || merged.Workspace != "ws" || merged.Head != "abc" || merged.Reviewers[0] != "reviewer" || page.Entries[2].ReviewID != 101 {
		t.Fatal(page)
	}
	q = AuditQuery{Repository: 41}
	first, err := Audit(s, "org/repo", events, q)
	if err != nil || len(first.Entries) != 100 || first.Next != 58 {
		t.Fatal(err, first.Next)
	}
	q.Before = first.Next
	second, err := Audit(s, "org/repo", append(events, Event{ID: "latest", Scope: s, Sequence: 158}), q)
	if err != nil || len(second.Entries) != 57 || second.Next != 0 || second.Entries[0].Sequence != 57 {
		t.Fatal(err, second.Next)
	}
	events[0].Scope.Tenant = "another"
	if _, err := Audit(s, "org/repo", events, q); err != ErrDenied {
		t.Fatal("scope leak")
	}
}
