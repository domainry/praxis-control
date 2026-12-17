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

func TestSignedMerge(t *testing.T) {
	secret := strings.Repeat("k", 32)
	path := t.TempDir() + "/secret"
	if err := os.WriteFile(path, []byte(secret), 0600); err != nil {
		t.Fatal(err)
	}
	s := gov.Scope{Tenant: "tenant", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}
	m := Managed{Scope: s, FullName: "org/repo", Protection: &gov.Protection{}, MergeBotID: 77, Merge: Installation{AppID: 8}, Admin: Installation{AppID: 7, InstallationID: 44, WebhookSecretFile: path}}
	head, base, sha := strings.Repeat("a", 40), strings.Repeat("b", 40), strings.Repeat("c", 40)
	body := `{"action":"closed","installation":{"id":44},"repository":{"id":22,"owner":{"id":11},"default_branch":"main"},"pull_request":{"number":9,"merged":true,"merged_by":{"id":77},"merge_commit_sha":"` + sha + `","body":"secret-title","base":{"ref":"main","sha":"` + base + `","repo":{"id":22}},"head":{"sha":"` + head + `","repo":{"id":22}}}}`
	now := time.Now()
	attempt := gov.Event{ID: "command", Kind: "executing", Operation: "merge", OTPVerified: true, Scope: s, AppID: 8, Sequence: 1, Change: &gov.Change{Evidence: gov.Evidence{Kind: "pull", Number: 9, Head: head, Base: base, Branch: "main"}}}
	result := gov.Event{ID: "result-command", Scope: s, Kind: "merged", Subject: sha, Sequence: 2}
	for _, mode := range []string{"normal", "early", "no-command", "wrong-user", "wrong-head", "wrong-commit", "other-ref", "closed-only", "early-mismatch", "early-unverified", "replay"} {
		t.Run(mode, func(t *testing.T) {
			history := journal{attempt, result}
			r := Registry{Entries: []Managed{m}, Journal: &history}
			data := body
			want := "external-merge"
			switch mode {
			case "normal":
				want = "merge-confirmed"
			case "early", "early-mismatch", "early-unverified":
				history = history[:1]
				want = "merge-pending"
			case "no-command", "replay":
				history = nil
			case "wrong-user":
				data = strings.Replace(data, "77", "78", 1)
			case "wrong-head":
				data = strings.Replace(data, head, base, 1)
			case "wrong-commit":
				data = strings.Replace(data, sha, base, 1)
			case "other-ref":
				data = strings.Replace(data, `"ref":"main"`, `"ref":"release"`, 1)
				want = "invalidate"
			case "closed-only":
				data = strings.Replace(data, "true", "false", 1)
				want = "invalidate"
			}
			send := func(delivery, key string) int { return signedDelivery(r, data, delivery, key) }
			before := len(history)
			if send("d", "fake") != 403 || len(history) != before || send("d", secret) != 202 || send("d", secret) != 202 || len(history) != before+1 || history[before].Kind != want {
				t.Fatalf("%s %+v", want, history)
			}
			if want == "invalidate" {
				return
			}
			if want == "merge-pending" {
				if gov.Project(s, history, now).Frozen {
					t.Fatal("premature freeze")
				}
				done := result
				done.Sequence = 3
				if mode == "early-mismatch" {
					done.Subject = head
				}
				if mode == "early-unverified" {
					done.Kind = "unverified"
				}
				history = append(history, done)
				want = "merge-confirmed"
				if mode != "early" {
					want = "external-merge"
				}
			}
			state := gov.Project(s, history, now)
			if state.Frozen != (want == "external-merge") || state.Frozen != (state.UnexpectedMerge != nil) {
				t.Fatal(state)
			}
			page, err := gov.Audit(s, m.FullName, history, gov.AuditQuery{Repository: 22, Pull: 9})
			if err != nil {
				t.Fatal(err)
			}
			found := false
			for _, entry := range page.Entries {
				if entry.Kind == want && entry.MergeSHA == history[before].Notice.SHA && strings.HasPrefix(entry.Actor, "github-user-") {
					found = true
				}
			}
			raw, _ := json.Marshal(history)
			if !found || strings.Contains(string(raw), "secret-title") {
				t.Fatal(page)
			}
			if mode == "replay" {
				if r.Authorize(context.Background(), "tenant", "alice", "https://github.com", "org/repo", "fetch") == nil {
					t.Fatal("frozen access")
				}
				history = append(history, gov.Event{Scope: s, Kind: "restored", Sequence: 2, ID: "restore"})
				if send("new-delivery", secret) != 202 || gov.Project(s, history, now).Frozen {
					t.Fatal("duplicate refroze repo")
				}
				data = strings.Replace(data, `"number":9`, `"number":10`, 1)
				if send("next", secret) != 202 || gov.Project(s, history, now).FreezeSequence != 4 {
					t.Fatal(history)
				}
			}
		})
	}
}

func signedDelivery(r Registry, data, delivery, key string) int {
	req := httptest.NewRequest("POST", "/api/github/v1/webhook", strings.NewReader(data))
	mac := hmac.New(sha256.New, []byte(key))
	mac.Write([]byte(data))
	req.Header.Set("X-Hub-Signature-256", "sha256="+hex.EncodeToString(mac.Sum(nil)))
	req.Header.Set("X-GitHub-Delivery", delivery)
	w := httptest.NewRecorder()
	r.Webhook(w, req)
	return w.Code
}

func TestPushDelivery(t *testing.T) {
	admin, merge := strings.Repeat("a", 32), strings.Repeat("m", 32)
	root := t.TempDir()
	for path, secret := range map[string]string{"admin": admin, "merge": merge} {
		if err := os.WriteFile(root+"/"+path, []byte(secret), 0600); err != nil {
			t.Fatal(err)
		}
	}
	s := gov.Scope{Tenant: "tenant", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}
	base, sha, other := strings.Repeat("a", 40), strings.Repeat("b", 40), strings.Repeat("c", 40)
	m := Managed{Scope: s, FullName: "org/repo", Protection: &gov.Protection{}, InitialHead: gov.BranchHead{Branch: "main", SHA: base}, MergeBotID: 77,
		Admin: Installation{AppID: 7, InstallationID: 44, WebhookSecretFile: root + "/admin"}, Merge: Installation{AppID: 8, InstallationID: 55, WebhookSecretFile: root + "/merge"}}
	body := `{"installation":{"id":55},"repository":{"id":22,"owner":{"id":11},"default_branch":"main"},"ref":"refs/heads/main","before":"` + base + `","after":"` + sha + `","forced":false,"created":false,"deleted":false,"sender":{"id":77,"type":"Bot"},"commits":[{"message":"private-code"}]}`
	attempt := gov.Event{ID: "command", Kind: "executing", Operation: "merge", OTPVerified: true, Scope: s, AppID: 8, Sequence: 1, Change: &gov.Change{Evidence: gov.Evidence{Kind: "pull", Number: 9, Head: other, Base: base, Branch: "main"}}}
	result := gov.Event{ID: "result-command", Scope: s, Kind: "merged", Subject: sha, Sequence: 2, HeadCheck: mergeHeadCheck(attempt.Change.Evidence, sha)}
	pull := `{"action":"closed","installation":{"id":44},"repository":{"id":22,"owner":{"id":11},"default_branch":"main"},"pull_request":{"number":9,"merged":true,"merged_by":{"id":77},"merge_commit_sha":"` + sha + `","base":{"ref":"main","sha":"` + base + `","repo":{"id":22}},"head":{"sha":"` + other + `","repo":{"id":22}}}}`
	for _, mode := range []string{"ok", "early", "early-false", "unexpected", "wrong-sha", "wrong-base", "forced", "delete", "branch", "tag", "push-revert", "missing-flags", "wrong-sender", "unverified-command"} {
		t.Run(mode, func(t *testing.T) {
			history := journal{attempt, result}
			r := Registry{Entries: []Managed{m}, Journal: &history}
			data := body
			frozen := true
			switch mode {
			case "ok":
				frozen = false
			case "early", "early-false":
				history = history[:1]
				frozen = mode == "early-false"
				if frozen {
					data = strings.Replace(data, sha, other, 1)
				}
			case "unexpected":
				history = nil
			case "wrong-sha":
				data = strings.Replace(data, sha, other, 1)
			case "wrong-base":
				data = strings.Replace(data, base, other, 1)
			case "forced":
				data = strings.Replace(data, "false", "true", 1)
			case "delete":
				data = strings.NewReplacer(sha, strings.Repeat("0", 40), `"deleted":false`, `"deleted":true`).Replace(data)
			case "branch":
				data = strings.Replace(data, "refs/heads/main", "refs/heads/topic", 1)
			case "tag":
				data = strings.Replace(data, "refs/heads/main", "refs/tags/main", 1)
			case "push-revert":
				history = nil
				data = strings.Replace(data, `77,"type":"Bot"`, `88,"type":"User"`, 1)
			case "missing-flags":
				data = strings.Replace(data, `"forced":false,`, "", 1)
			case "wrong-sender":
				data = strings.Replace(data, "77", "88", 1)
			case "unverified-command":
				history[0].OTPVerified = false
			}
			before := len(history)
			if signedDelivery(r, data, "push", admin) != 403 || signedDelivery(r, strings.Replace(data, `"id":22`, `"id":23`, 1), "push", merge) != 403 || len(history) != before {
				t.Fatal("unauthenticated delivery")
			}
			for _, id := range []string{"push", "push", "redelivery"} {
				if signedDelivery(r, data, id, merge) != 202 {
					t.Fatal(id)
				}
			}
			if mode == "branch" || mode == "tag" {
				if len(history) != before {
					t.Fatal("unmanaged ref affected repository")
				}
				return
			}
			if len(history) != before+1 {
				t.Fatal("duplicate delivery", history)
			}
			if strings.HasPrefix(mode, "early") {
				if signedDelivery(r, pull, "closed", admin) != 202 || history[1].Kind != "push-pending" || history[2].Kind != "merge-pending" || gov.Project(s, history, time.Now()).Frozen {
					t.Fatal("wrong pending state", history)
				}
				done := result
				done.Sequence = 4
				done.At = time.Now()
				done.Digest = "merge"
				done.Actor = "alice"
				if err := r.appendResult(t.Context(), history, done); err != nil {
					t.Fatal(err)
				}
			}
			if mode == "push-revert" {
				revert := strings.NewReplacer(sha, base, base, sha, `"forced":false`, `"forced":true`).Replace(data)
				if signedDelivery(r, revert, "rollback", merge) != 202 || len(history) != 2 {
					t.Fatal("revert")
				}
				state := gov.Project(s, history, time.Now())
				if state.UnexpectedPush == nil || !state.UnexpectedPush.Push.Forced || state.UnexpectedPush.SHA != base || state.FreezeSequence != 2 {
					t.Fatal("reversion concealed the incident")
				}
			}
			state := gov.Project(s, history, time.Now())
			if state.Frozen != frozen || (state.UnexpectedPush != nil) != frozen || state.UnexpectedMerge != nil {
				t.Fatal(state)
			}
			page, err := gov.Audit(s, m.FullName, history, gov.AuditQuery{Repository: 22})
			if err != nil {
				t.Fatal(err)
			}
			want := "push-confirmed"
			if frozen {
				want = "external-push"
			}
			found := false
			for _, row := range page.Entries {
				if row.Push != nil && row.Kind == want && row.Push.Branch == "main" && row.Head != "" && row.Base != "" && row.AppID == 8 {
					found = true
				}
			}
			raw, _ := json.Marshal(history)
			if !found || strings.Contains(string(raw), "private-code") {
				t.Fatal(page)
			}
		})
	}
}
