package runtimecontrol

import (
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"strings"
	"testing"
	"time"
)

func TestGitHubJournal(t *testing.T) {
	r := newSQLiteRepository(t)
	ctx := t.Context()
	e := gov.Event{Scope: gov.Scope{Tenant: "tenant", Host: "github.com", OwnerID: 5, RepoID: 7, Version: 1}, Sequence: 1, ID: "a", Actor: "owner", Kind: "request", Digest: "hash", At: time.Now().UTC()}
	if err := r.Append(ctx, e); err != nil {
		t.Fatal(err)
	}
	e.ID = "b"
	if r.Append(ctx, e) == nil {
		t.Fatal("racing event")
	}
	e.Sequence = 2
	e.ID = "a"
	if r.Append(ctx, e) == nil {
		t.Fatal("duplicate")
	}
	e.ID = "b"
	if err := r.Append(ctx, e); err != nil {
		t.Fatal(err)
	}
	got, err := r.Events(ctx, "tenant", 7)
	if err != nil || len(got) != 2 || !got[1].Equal(e) {
		t.Fatal(err, got)
	}
	got, err = r.Events(ctx, "other", 7)
	if err != nil || len(got) != 0 {
		t.Fatal(err, got)
	}
}

func TestGitHubChallengeSingleUse(t *testing.T) {
	r := newSQLiteRepository(t)
	ctx := t.Context()
	if err := r.SaveGitHubChallenge(ctx, "first", "action", time.Now().Add(time.Minute)); err != nil {
		t.Fatal(err)
	}
	if r.ConsumeGitHubChallenge(ctx, "first", "changed") == nil {
		t.Fatal("changed intent")
	}
	if err := r.ConsumeGitHubChallenge(ctx, "first", "action"); err != nil {
		t.Fatal(err)
	}
	if r.ConsumeGitHubChallenge(ctx, "first", "action") == nil {
		t.Fatal("replayed")
	}
	if err := r.SaveGitHubChallenge(ctx, "old", "action", time.Now().Add(-time.Minute)); err != nil {
		t.Fatal(err)
	}
	if r.ConsumeGitHubChallenge(ctx, "old", "action") == nil {
		t.Fatal("expired")
	}
}

func TestGitHubChallengeCompetingRequests(t *testing.T) {
	r := newSQLiteRepository(t)
	ctx := t.Context()
	if err := r.SaveGitHubChallenge(ctx, "once", "cmd", time.Now().Add(time.Minute)); err != nil {
		t.Fatal(err)
	}
	start := make(chan struct{})
	results := make(chan error, 8)
	for range 8 {
		go func() { <-start; results <- r.ConsumeGitHubChallenge(ctx, "once", "cmd") }()
	}
	close(start)
	var n int
	for range 8 {
		if err := <-results; err == nil {
			n++
		} else if err != gov.ErrDenied {
			t.Fatal(err)
		}
	}
	if n != 1 {
		t.Fatal(n)
	}
}

func TestGitHubAccountReservation(t *testing.T) {
	r := newSQLiteRepository(t)
	ctx := t.Context()
	record := gov.AccountLink{User: "user", ID: 42, Revision: 1, Login: "dev", At: 1, Request: strings.Repeat("a", 64)}
	if err := r.AppendGitHubLink(ctx, "tenant", record); err != nil {
		t.Fatal(err)
	}
	other := record
	other.User = "other"
	other.Request = strings.Repeat("b", 64)
	if err := r.AppendGitHubLink(ctx, "tenant", other); err == nil {
		t.Fatal("same GitHub ID")
	}
	if err := r.AppendGitHubLink(ctx, "other-tenant", other); err != nil {
		t.Fatal(err)
	}
	record.Revision++
	record.Request = strings.Repeat("c", 64)
	if err := r.AppendGitHubLink(ctx, "tenant", record); err != nil {
		t.Fatal(err)
	}
	other.Request = strings.Repeat("d", 64)
	if err := r.AppendGitHubLink(ctx, "tenant", other); err == nil {
		t.Fatal("reserved id released")
	}
	record.Revision++
	record.ID = 77
	record.Request = strings.Repeat("e", 64)
	if err := r.AppendGitHubLink(ctx, "tenant", record); err == nil {
		t.Fatal("different GitHub user")
	}
	record.ID = 42
	if err := r.AppendGitHubLink(ctx, "tenant", record); err != nil {
		t.Fatal(err)
	}
	links, err := r.GitHubLinks(ctx, "tenant")
	if err != nil || len(links) != 1 || links["user"] != record {
		t.Fatal(err, links)
	}
}
