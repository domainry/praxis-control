package githubgov

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type journal []gov.Event

func (j *journal) Events(context.Context, string, int64) ([]gov.Event, error) { return *j, nil }
func (j *journal) Append(_ context.Context, e gov.Event) error {
	if int64(len(*j))+1 != e.Sequence || !e.Valid() {
		return gov.ErrInvalid
	}
	*j = append(*j, e)
	return nil
}
func TestFrozenAndReplay(t *testing.T) {
	s := gov.Scope{Tenant: "a", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}
	var events journal
	r := Registry{Journal: &events, Entries: []Managed{{Scope: s, FullName: "acme/repo", Accounts: map[string]int64{"dev": 7}}}}
	ctx := t.Context()
	cmd := gov.Command{Action: "freeze", Revision: "1-0", Reason: "incident", Subject: "22", Repository: "22"}
	for range 2 {
		if _, err := r.Execute(ctx, "a", "admin", "key", cmd); err != nil {
			t.Fatal(err)
		}
	}
	if len(events) != 1 {
		t.Fatal(events)
	}
	cmd.Reason = "changed"
	if _, err := r.Execute(ctx, "a", "admin", "key", cmd); err != gov.ErrStale {
		t.Fatal(err)
	}
	if _, err := r.Execute(ctx, "b", "admin", "key", cmd); err != gov.ErrDenied {
		t.Fatal(err)
	}
	if err := r.Authorize(ctx, "a", "dev", "https://github.com", "acme/repo", "fetch"); err == nil {
		t.Fatal("frozen")
	}
}
func TestDelivery(t *testing.T) {
	path := t.TempDir() + "/secret"
	secret := strings.Repeat("x", 32)
	if err := os.WriteFile(path, []byte(secret), 0600); err != nil {
		t.Fatal(err)
	}
	var events journal
	r := Registry{Journal: &events, Entries: []Managed{{Scope: gov.Scope{Tenant: "a", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}, Admin: Installation{AppID: 7, InstallationID: 44, WebhookSecretFile: path}}}}
	deliver := func(body, key string) int {
		req := httptest.NewRequest("POST", "/api/github/v1/webhook", strings.NewReader(body))
		mac := hmac.New(sha256.New, []byte(key))
		mac.Write([]byte(body))
		req.Header.Set("X-Hub-Signature-256", "sha256="+hex.EncodeToString(mac.Sum(nil)))
		req.Header.Set("X-GitHub-Delivery", "same-id")
		w := httptest.NewRecorder()
		r.Webhook(w, req)
		return w.Code
	}
	body := `{"installation":{"id":44},"repository":{"id":22}}`
	if deliver(body, "fake") != 403 || deliver(strings.Replace(body, "22", "77", 1), secret) != 403 || deliver(body, secret) != 202 || deliver(body, secret) != 202 || deliver(body+" ", secret) != 409 || len(events) != 1 {
		t.Fatal(events)
	}
}
func TestRuleDrift(t *testing.T) {
	m := Managed{Scope: gov.Scope{RepoID: 22, OwnerID: 11}, FullName: "acme/repo", MergeAppID: 66, Protection: &gov.Protection{Reviews: 1, CI: []gov.Check{{Context: "build", AppID: 3}}}}
	inv := Inventory{Repository: Repository{ID: 22, Owner: User{ID: 11}, FullName: m.FullName, DefaultBranch: "main", AllowSquash: new(true)}, Effective: []EffectiveRule{}, Rules: []json.RawMessage{}}
	plan, err := m.plan(inv)
	if err != nil || plan.Current || plan.Conflict || len(plan.Missing) != 2 {
		t.Fatal(plan, err)
	}
	changed := m
	changed.Template = "strict-v2"
	next, err := changed.plan(inv)
	if err != nil || next.Fingerprint == plan.Fingerprint {
		t.Fatal("template change did not invalidate preview")
	}
	for i, set := range plan.Sets {
		raw, _ := json.Marshal(remoteSet{Ruleset: set, ID: int64(i + 1), Source: m.FullName, SourceType: "Repository"})
		inv.Rules = append(inv.Rules, raw)
		for _, rule := range set.Rules {
			inv.Effective = append(inv.Effective, EffectiveRule{Rule: rule, ID: int64(i + 1), Source: m.FullName, SourceType: "Repository"})
		}
	}
	plan, err = m.plan(inv)
	if err != nil || !plan.Current || plan.Conflict || len(plan.Missing) != 0 {
		t.Fatal(plan, err)
	}
	base := plan.Fingerprint
	inv.Rules = append(inv.Rules, json.RawMessage(`{"id":3,"name":"Parent policy","source_type":"Organization","source":"acme","enforcement":"active","conditions":{"repository_id":{"repository_ids":[22]}}}`))
	inv.Effective = append(inv.Effective, EffectiveRule{ID: 3, SourceType: "Organization", Source: "acme", Rule: gov.Rule{Type: "deletion"}})
	if next, err := m.plan(inv); err != nil || !next.Current || next.Fingerprint == base {
		t.Fatal("inherited policy", next, err)
	}
	for _, tc := range []struct {
		enabled *bool
		extra   gov.Rule
		reason  string
	}{
		{nil, gov.Rule{}, "unverified"}, {new(false), gov.Rule{}, "disabled"},
		{new(true), gov.Rule{Type: "merge_queue"}, "queue"},
		{new(true), gov.Rule{Type: "pull_request", Parameters: map[string]any{"allowed_merge_methods": []string{"merge", "rebase"}}}, "restricted"},
	} {
		check := inv
		check.Repository.AllowSquash = tc.enabled
		if tc.extra.Type != "" {
			check.Effective = append(check.Effective, EffectiveRule{Rule: tc.extra, ID: 3, Source: "acme", SourceType: "Organization"})
		}
		if next, err := m.plan(check); err != nil || next.Current || !next.Conflict || next.MergeBlock != tc.reason {
			t.Fatal(tc.reason, next, err)
		}
	}
	first := inv.Effective[0]
	inv.Effective[0].SourceType = "Organization"
	if next, err := m.plan(inv); err != nil || next.Current || !next.Conflict || len(next.Inactive) != 1 {
		t.Fatal("substituted source", next, err)
	}
	inv.Effective[0] = first
	before := inv.Rules[1]
	inv.Rules[1] = json.RawMessage(strings.Replace(string(before), `"bypass_actors":[]`, `"bypass_actors":null`, 1))
	if next, err := m.plan(inv); err != nil || next.Current || !next.Conflict || len(next.HiddenBypass) != 1 || len(next.Conflicts) != 0 {
		t.Fatal("missing exception data", next, err)
	}
	inv.Rules[1] = before
	inv.Rules[1] = json.RawMessage(strings.Replace(string(inv.Rules[1]), "active", "disabled", 1))
	plan, err = m.plan(inv)
	if err != nil || plan.Current || !plan.Conflict || len(plan.Conflicts) != 1 || plan.Conflicts[0] != "Praxis / Quality" {
		t.Fatal(plan, err)
	}
}

func TestRecoveryDoesNotReplay(t *testing.T) {
	s := gov.Scope{Tenant: "tenant", Host: "github.com", OwnerID: 7, RepoID: 3, Version: 1}
	now := time.Now().UTC()
	events := journal{{Scope: s, ID: "order", Actor: "user", Digest: "hash", Sequence: 1, Kind: "executing", At: now}}
	r := Registry{Journal: &events}
	m := Managed{Scope: s}
	if err := r.recover(t.Context(), m, now.Add(time.Minute)); err != nil || len(events) != 1 {
		t.Fatal(err)
	}
	for range 2 {
		if err := r.recover(t.Context(), m, now.Add(6*time.Minute)); err != nil {
			t.Fatal(err)
		}
	}
	if len(events) != 2 || events[1].Kind != "unverified" || len(pendingCommands(events)) != 0 {
		t.Fatal(events)
	}
}

func TestAuditAccess(t *testing.T) {
	s := gov.Scope{Tenant: "tenant", Host: "github.com", RepoID: 5, OwnerID: 12, Version: 1}
	var j journal
	r := Registry{Journal: &j, Entries: []Managed{{Scope: s, Auditors: map[string]bool{"auditor": true}}}}
	q := gov.AuditQuery{Repository: 5}
	if _, err := r.Audit(t.Context(), "tenant", "auditor", q); err != nil {
		t.Fatal(err)
	}
	if _, err := r.Audit(t.Context(), "other", "auditor", q); err != gov.ErrDenied {
		t.Fatal(err)
	}
	if _, err := r.Audit(t.Context(), "tenant", "admin", q); err != gov.ErrDenied {
		t.Fatal(err)
	}
}

func TestHighRiskCommandsRequireLiveVerification(t *testing.T) {
	var log journal
	r := Registry{Journal: &log, Entries: []Managed{{Scope: gov.Scope{Tenant: "tenant", Host: "github.com", OwnerID: 1, RepoID: 2, Version: 1}}}}
	for _, action := range []string{"approve", "merge"} {
		for _, expiry := range []time.Time{{}, time.Now().Add(-time.Second), time.Now().Add(time.Hour)} {
			cmd := gov.Command{Action: action, Repository: "2", Revision: "1-0", Subject: "ticket", Reason: "test", VerifiedUntil: expiry}
			if _, err := r.Execute(t.Context(), "tenant", "alice", "unique", cmd); err != gov.ErrDenied || len(log) != 0 {
				t.Fatal(action, expiry, err)
			}
		}
	}
}
