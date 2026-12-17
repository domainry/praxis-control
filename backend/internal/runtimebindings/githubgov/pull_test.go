package githubgov

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/json"
	"encoding/pem"
	"errors"
	"fmt"
	"maps"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
	"strings"
	"testing"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func TestControlledMerge(t *testing.T) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	path := t.TempDir() + "/key"
	if err = os.WriteFile(path, pem.EncodeToMemory(&pem.Block{Type: "RSA PRIVATE KEY", Bytes: x509.MarshalPKCS1PrivateKey(key)}), 0600); err != nil {
		t.Fatal(err)
	}
	s := gov.Scope{Tenant: "tenant", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}
	m := Managed{InitialHead: gov.BranchHead{Branch: "main", SHA: strings.Repeat("b", 40)}, Scope: s, FullName: "org/repo", Accounts: map[string]int64{"alice": 1, "bob": 2, "eve": 3, "dev": 4}, Admin: Installation{AppID: 7, InstallationID: 7, KeyFile: path}, Merge: Installation{AppID: 9, InstallationID: 9, KeyFile: path}, MergeAppID: 9, MergeBotID: 99, Protection: &gov.Protection{Reviews: 1, CI: []gov.Check{{Context: "ci", AppID: 10}}}, Grants: []gov.Grant{{Scope: s, User: "alice", Action: gov.Merge}, {Scope: s, User: "bob", Action: gov.Review}}}
	for _, user := range []string{"alice", "bob", "eve"} {
		m.Grants = append(m.Grants, gov.Grant{Scope: s, User: user, Action: gov.Manage})
	}
	m.ReviewApp = ReviewApp{ClientID: "github-app", ClientSecretFile: path + ".secret", Callback: "https://console.example.com/"}
	if err := os.WriteFile(m.ReviewApp.ClientSecretFile, []byte("client-secret"), 0600); err != nil {
		t.Fatal(err)
	}
	sets, _ := m.Protection.Rulesets(9)
	head, base, merged := strings.Repeat("a", 40), strings.Repeat("b", 40), strings.Repeat("c", 40)
	for _, scenario := range []string{"installation-loss", "head-audit", "head-unreadable", "head-moves", "head-before-write", "wrong-parent", "success", "org-pass", "org-removed", "org-swapped", "org-renamed", "org-denied", "org-wrong-owner", "sensitive", "same-role", "superseded", "changed", "incident-at-check", "withdraw-failed", "revoked", "forged", "timeout", "wrong-user", "outside", "self", "access", "freeze", "second-incident", "rules", "team", "publish", "publish-workspace-revoked", "publish-wrong-bot", "publish-access-revoked", "invite"} {
		t.Run(scenario, func(t *testing.T) {
			m := m
			m.Accounts = maps.Clone(m.Accounts)
			s := s
			organization := strings.HasPrefix(scenario, "org-")
			sensitive := organization || scenario == "sensitive" || scenario == "same-role"
			reviewerID := int64(2)
			if sensitive {
				protection := *m.Protection
				protection.SensitivePaths = []string{"auth/**"}
				m.Protection = &protection
				m.OwnerReviewers = []string{"bob"}
				m.SecurityReviewers = []string{"bob", "eve"}
				if organization {
					m.OwnerReviewers = nil
					m.SecurityReviewers = nil
					m.OwnerTeam = &ReviewTeam{ID: 44, Slug: "owners"}
					m.SecurityTeam = &ReviewTeam{ID: 45, Slug: "security"}
				}
				if scenario == "same-role" {
					m.SecurityReviewers = []string{"bob", "dev"}
				}
				m.Grants = append(m.Grants, gov.Grant{Scope: s, User: "eve", Action: gov.Review})
			}
			m.SelfServiceRead = scenario == "self"
			if scenario == "rules" {
				m.Template = "standard-v1"
			}
			pub, priv, _ := ed25519.GenerateKey(rand.Reader)
			if strings.HasPrefix(scenario, "publish") {
				m.Agents = map[string]bool{"agent": true}
				m.Auditors = map[string]bool{"alice": true}
				m.Grants = append(m.Grants, gov.Grant{Scope: s, User: "dev", Action: gov.Review}, gov.Grant{Scope: s, User: "dev", Action: gov.Merge})
				m.PublisherKey = pub
				m.CodeBotID = 222
				m.Code = Installation{AppID: 12, InstallationID: 12, KeyFile: path}
				for _, op := range []gov.Action{gov.Read, gov.Publish} {
					m.Grants = append(m.Grants, gov.Grant{Scope: s, User: "dev", Action: op})
				}
			}
			invited := false
			teamRole := ""
			if scenario == "team" {
				m.Teams = map[int64]string{88: "devs"}
			}
			blockedCode := false
			if scenario == "installation-loss" {
				m.Code = Installation{AppID: 12, InstallationID: 12, KeyFile: path}
			}
			var log journal
			r := Registry{Entries: []Managed{m}, Journal: &log}
			writes := 0
			remoteHead := base
			if scenario == "head-before-write" {
				remoteHead = head
			}
			check := false
			var issued checkRun
			withdrawn := false
			ruleCount := 2
			sets := append([]gov.Ruleset(nil), sets...)
			putCount := 0
			raceRepair := false
			if scenario == "rules" {
				ruleCount = 0
			}
			r.Transport = transport(func(req *http.Request) (*http.Response, error) {
				w := httptest.NewRecorder()
				respond := func(data any) (*http.Response, error) {
					if err := json.NewEncoder(w).Encode(data); err != nil {
						t.Fatal(err)
					}
					return w.Result(), nil
				}
				if req.URL.Path == "/login/oauth/access_token" {
					return respond(map[string]string{"token_type": "bearer", "access_token": "ghu_example"})
				}
				if req.URL.Path == "/user" {
					if scenario == "wrong-user" {
						return respond(User{ID: 33, Type: "User"})
					}
					return respond(User{ID: reviewerID, Type: "User"})
				}
				if req.URL.Path == "/repositories/22/pulls/8/reviews" && req.Method == "POST" {
					if req.Header.Get("Authorization") != "Bearer ghu_example" {
						t.Fatal("user identity")
					}
					return respond(nativeReview{ID: 3 + reviewerID, User: User{Type: "User", ID: reviewerID}, State: "APPROVED", Commit: head})
				}
				if strings.HasPrefix(req.URL.Path, "/app/installations/") {
					id, _ := strconv.Atoi(strings.Split(req.URL.Path, "/")[3])
					if id == 12 && blockedCode {
						w.WriteHeader(403)
						return w.Result(), nil
					}
					if req.Method == "GET" {
						return respond(map[string]any{"id": id, "app_id": id, "account": User{ID: 11}, "suspended_at": nil})
					}
					var body map[string]any
					if json.NewDecoder(req.Body).Decode(&body) != nil {
						t.Fatal("body")
					}
					if id == 12 && scenario == "installation-loss" && body["permissions"].(map[string]any)["contents"] != "read" {
						t.Fatal("unfreeze requested write access")
					}
					token := strconv.Itoa(id)
					if id == 9 || id == 12 {
						perms := body["permissions"].(map[string]any)
						if len(perms) != 1 {
							t.Fatal("combined app permissions", perms)
						}
						for name, level := range perms {
							token += "-" + name + "-" + level.(string)
						}
					}
					return respond(map[string]any{"token": token, "permissions": body["permissions"], "repositories": []Repository{{ID: 22}}, "expires_at": time.Now().Add(time.Hour)})
				}
				switch req.URL.Path {
				case "/graphql":
					if scenario != "team" || req.Method != "POST" || req.Header.Get("Authorization") != "Bearer 7" {
						t.Fatal("source query")
					}
					var q struct{ Variables map[string]string }
					if json.NewDecoder(req.Body).Decode(&q) != nil || q.Variables["login"] != "dev" {
						t.Fatal(q)
					}
					return respond(map[string]any{"errors": []string{"insufficient scope"}})
				case "/user/4":
					return respond(User{ID: 4, Login: "dev", Type: "User"})
				case "/repositories/22/collaborators/dev":
					if req.Method != "PUT" || invited {
						t.Fatal(req.Method)
					}
					invited = true
					return w.Result(), nil
				case "/repositories/22/invitations":
					if invited {
						return respond([]invitation{{ID: 48, Invitee: User{ID: 4}, Permissions: "read"}})
					}
					return respond([]invitation{})
				case "/repositories/22/invitations/48":
					if req.Method != "DELETE" {
						t.Fatal(req.Method)
					}
					invited = false
					return w.Result(), nil
				case "/orgs/org/teams/owners", "/orgs/org/teams/security":
					if req.Method != "GET" || req.Header.Get("Authorization") != "Bearer 7" {
						t.Fatal("review team client")
					}
					id, slug, org := 44, "owners", 11
					if strings.HasSuffix(req.URL.Path, "security") {
						id, slug = 45, "security"
					}
					if check {
						switch scenario {
						case "org-swapped":
							id = 46
						case "org-renamed":
							slug = "renamed"
						case "org-wrong-owner":
							org = 1
						}
					}
					return respond(map[string]any{"id": id, "slug": slug, "organization": User{ID: int64(org)}})
				case "/organizations/11/team/44/members":
					return respond([]User{{ID: 2, Type: "User"}, {ID: 1, Type: "User"}, {ID: 5, Type: "Bot"}})
				case "/organizations/11/team/45/members":
					if check && scenario == "org-denied" {
						w.WriteHeader(403)
						return w.Result(), nil
					}
					if check && scenario == "org-removed" {
						return respond([]User{{ID: 2, Type: "User"}})
					}
					return respond([]User{{ID: 2, Type: "User"}, {ID: 3, Type: "User"}, {ID: 6, Type: "User"}})
				case "/orgs/org/teams/devs":
					return respond(map[string]any{"id": 88, "slug": "devs", "organization": User{ID: 11}})
				case "/organizations/11/team/88/members", "/orgs/org/teams/devs/members":
					return respond([]User{{ID: 4, Type: "User"}})
				case "/orgs/org/teams/devs/repos/org/repo":
					if req.Header.Get("Authorization") != "Bearer 7" {
						t.Fatal("team app")
					}
					if req.Method == "PUT" {
						teamRole = "push"
					} else if req.Method == "DELETE" {
						teamRole = ""
					} else {
						t.Fatal(req.Method)
					}
					return w.Result(), nil
				}
				p := strings.TrimPrefix(req.URL.Path, "/repositories/22")
				auth := req.Header.Get("Authorization")
				if auth == "Bearer 9-contents-read" {
					if req.Method != "GET" {
						t.Fatal("unexpected write")
					}
					switch p {
					case "/git/ref/heads/main":
						if scenario == "head-unreadable" {
							w.WriteHeader(403)
							return w.Result(), nil
						}
						return respond(map[string]any{"ref": "refs/heads/main", "object": map[string]string{"type": "commit", "sha": remoteHead}})
					case "/git/commits/" + merged:
						parent := base
						if scenario == "wrong-parent" {
							parent = head
						}
						return respond(map[string]any{"sha": merged, "parents": []map[string]string{{"sha": parent}}})
					default:
						t.Fatal(p)
					}
				}
				if strings.HasPrefix(auth, "Bearer 12-") {
					if p == "/pulls" && auth != "Bearer 12-pull_requests-write" || p != "/pulls" && auth != "Bearer 12-contents-write" {
						t.Fatal("wrong worker permission", p, auth)
					}
					switch p {
					case "/branches/main":
						return respond(map[string]any{"commit": map[string]string{"sha": base}})
					case "/git/commits/" + base:
						return respond(map[string]any{"sha": base, "tree": map[string]string{"sha": head}})
					case "/git/trees/" + head:
						return respond(map[string]any{"sha": head, "truncated": false, "tree": []map[string]string{{"path": "src", "type": "tree", "mode": "040000", "sha": base}}})
					case "/git/trees/" + base:
						return respond(map[string]any{"sha": base, "truncated": false, "tree": []map[string]string{{"path": "main.go", "type": "blob", "mode": "100755", "sha": head}}})
					case "/git/trees":
						var tree struct{ Tree []gitEntry }
						if json.NewDecoder(req.Body).Decode(&tree) != nil || len(tree.Tree) != 1 || tree.Tree[0].Mode != "100755" {
							t.Fatal("executable mode lost")
						}
						return respond(map[string]string{"sha": merged})
					case "/git/commits":
						return respond(map[string]string{"sha": head})
					case "/git/refs":
						var b map[string]string
						if req.Method != "POST" || json.NewDecoder(req.Body).Decode(&b) != nil || b["ref"] != "refs/heads/praxis/t42" || b["sha"] != head {
							t.Fatal(b)
						}
						writes++
						return respond(map[string]any{"ref": b["ref"], "object": map[string]string{"sha": head}})
					case "/pulls":
						if scenario == "publish-workspace-revoked" {
							t.Fatal("opened PR after workspace revocation")
						}
						var pull Pull
						pull.Number = 8
						pull.User = User{ID: 222, Type: "Bot"}
						if scenario == "publish-wrong-bot" {
							pull.User.ID = 223
						}
						pull.Head.Ref = "praxis/t42"
						pull.Base.Ref = "main"
						pull.Head.SHA = head
						pull.Base.SHA = base
						pull.Base.Repo.ID = 22
						pull.Head.Repo.ID = 22
						return respond(pull)
					default:
						t.Fatal(p)
					}
				}
				if req.Method == "PUT" && p == "/rulesets/2" && scenario == "rules" && auth == "Bearer 7" {
					var patch map[string]any
					if json.NewDecoder(req.Body).Decode(&patch) != nil || len(patch) != 1 || patch["enforcement"] != "active" {
						t.Fatal("unexpected repair body", patch)
					}
					putCount++
					sets[1].Enforcement = "active"
					return respond(map[string]int{"id": 2})
				}
				if req.Method != "GET" && p != "/rulesets" && !((p == "/check-runs" || p == "/check-runs/55") && auth == "Bearer 9-checks-write" || p == "/pulls/8/merge" && auth == "Bearer 9-contents-write") {
					t.Fatal("wrong merge identity")
				}
				switch p {
				case "/teams":
					if teamRole == "" {
						return respond([]Team{})
					}
					return respond([]Team{{ID: 88, Slug: "devs", Permission: teamRole}})
				case "":
					if organization || scenario == "team" || scenario == "invite" {
						return respond(Repository{ID: 22, Owner: User{ID: 11, Type: "Organization"}, FullName: m.FullName, DefaultBranch: "main", AllowSquash: new(true)})
					}
					return respond(Repository{ID: 22, FullName: m.FullName, Owner: User{ID: 11}, DefaultBranch: "main", AllowSquash: new(true)})
				case "/collaborators":
					var people []Collaborator
					for i := 1; i <= 4; i++ {
						if (scenario == "invite" || check && scenario == "publish-access-revoked") && i == 4 {
							continue
						}
						login := ""
						if scenario == "team" && i == 4 {
							login = "dev"
						}
						people = append(people, Collaborator{User: User{ID: int64(i), Type: "User", Login: login}, Permissions: map[string]bool{"pull": true, "admin": i <= 3, "push": true}})
					}
					return respond(people)
				case "/rules/branches/main":
					active := []EffectiveRule{}
					for i, set := range sets[:ruleCount] {
						for _, rule := range set.Rules {
							active = append(active, EffectiveRule{Rule: rule, ID: int64(i + 1), SourceType: "Repository", Source: m.FullName})
						}
					}
					return respond(active)
				case "/rulesets":
					if req.Method == "POST" {
						if req.Header.Get("Authorization") != "Bearer 7" {
							t.Fatal("wrong app")
						}
						ruleCount++
						return respond(map[string]int{"id": ruleCount})
					}
					rows := []map[string]int{}
					for i := 1; i <= ruleCount; i++ {
						rows = append(rows, map[string]int{"id": i})
					}
					return respond(rows)
				case "/rulesets/1", "/rulesets/2":
					id, _ := strconv.Atoi(strings.TrimPrefix(p, "/rulesets/"))
					if raceRepair && id == 2 && req.URL.RawQuery == "" {
						sets[1].Enforcement = "evaluate"
					}
					return respond(remoteSet{Ruleset: sets[id-1], ID: int64(id), Source: m.FullName, SourceType: "Repository"})
				case "/pulls":
					return respond([]Pull{})
				case "/pulls/8":
					yes := true
					pr := pullDetails{State: "open", Mergeable: &yes, MergeableState: "clean", ChangedFiles: 1}
					pr.User.ID = 4
					pr.User.Type = "User"
					if strings.HasPrefix(scenario, "publish") {
						pr.User = User{Type: "Bot", ID: 222}
						pr.Head.Ref = "praxis/t42"
					}
					pr.Number = 8
					pr.Base.Ref = "main"
					pr.Head.SHA = head
					pr.Base.SHA = base
					pr.Head.Repo.ID = 22
					pr.Base.Repo.ID = 22
					if writes > 0 {
						pr.Merged = true
						pr.MergedBy.ID = 99
						pr.MergeSHA = merged
					}
					if check && scenario == "changed" {
						pr.Base.SHA = merged
					}
					return respond(pr)
				case "/pulls/8/files":
					if sensitive {
						return respond([]changedFile{{Filename: "src/login.go", Previous: "auth/login.go", Status: "renamed", SHA: head}})
					}
					return respond([]changedFile{{Filename: "src/file.go", SHA: head}})
				case "/pulls/8/reviews":
					state := "APPROVED"
					if check && (scenario == "revoked" || scenario == "withdraw-failed") {
						state = "DISMISSED"
					}
					votes := []nativeReview{{ID: 5, User: User{Type: "User", ID: 2}, State: state, Commit: head}}
					if sensitive && reviewerID == 3 {
						votes = append(votes, nativeReview{ID: 6, User: User{Type: "User", ID: 3}, State: "APPROVED", Commit: head})
					}
					if scenario == "superseded" {
						votes = append(votes, nativeReview{ID: 7, User: User{Type: "User", ID: 2}, State: "APPROVED", Commit: head})
					}
					return respond(votes)
				case "/commits/" + head + "/check-runs":
					ci := checkRun{ID: 44, Name: "ci", Head: head, Status: "completed", Conclusion: "success"}
					ci.App.ID = 10
					if scenario == "forged" {
						ci.App.ID = 11
					}
					runs := []checkRun{ci}
					if check {
						if scenario == "incident-at-check" {
							if err := log.Append(req.Context(), gov.Event{Scope: m.Scope, ID: "incident", Kind: "external-merge", Sequence: int64(len(log) + 1), At: time.Now(), Actor: "github-user-55", Digest: "digest", Notice: &gov.MergeNotice{Pull: 55}}); err != nil {
								t.Fatal(err)
							}
						}
						approval := ci
						approval.ID = 55
						approval.Name = gov.ApprovalCheck
						approval.App.ID = 9
						runs = append(runs, approval)
					}
					return respond(map[string]any{"check_runs": runs, "total_count": len(runs)})
				case "/check-runs":
					check = true
					if json.NewDecoder(req.Body).Decode(&issued) != nil || issued.External == "" {
						t.Fatal("check request")
					}
					issued.ID = 55
					issued.App.ID = 9
					return respond(issued)
				case "/check-runs/55":
					var update checkRun
					if req.Method != "PATCH" || json.NewDecoder(req.Body).Decode(&update) != nil || update.Conclusion != "failure" || withdrawn {
						t.Fatal("withdrawal", update)
					}
					withdrawn = true
					if scenario == "withdraw-failed" {
						w.WriteHeader(403)
						return w.Result(), nil
					}
					issued.Conclusion = update.Conclusion
					return respond(issued)
				case "/pulls/8/merge":
					var input map[string]string
					if json.NewDecoder(req.Body).Decode(&input) != nil || input["sha"] != head || input["merge_method"] != "squash" {
						t.Fatal(input)
					}
					writes++
					remoteHead = merged
					if scenario == "timeout" {
						return nil, errors.New("timeout")
					}
					return respond(map[string]any{"merged": true, "sha": merged})
				default:
					t.Fatal(req.URL)
				}
				return nil, nil
			})
			ctx := t.Context()
			if strings.HasPrefix(scenario, "publish") {
				input := Publication{Job: gov.Job{Scope: s, Initiator: m.identity("dev"), Agent: "agent", Workspace: "ws", Task: "t42", BaseSHA: base, Until: time.Now().Add(time.Minute), Operations: map[gov.Action]bool{gov.Read: true, gov.Publish: true}}, Runtime: "runtime", Revision: "revision", Binding: "binding", Files: map[string]string{"src/main.go": "package main"}}
				raw, _ := json.Marshal(input)
				envelope := SignedPublication{Payload: raw, Signature: ed25519.Sign(priv, raw)}
				checkWorkspace := func(context.Context, Publication, Managed) error {
					if writes > 0 && scenario == "publish-workspace-revoked" {
						return gov.ErrDenied
					}
					return nil
				}
				wrong := envelope
				wrong.Payload = append(append([]byte{}, raw...), ' ')
				if _, err := r.Publish(ctx, wrong, checkWorkspace); err == nil {
					t.Fatal("unsigned")
				}
				for range 2 {
					event, err := r.Publish(ctx, envelope, checkWorkspace)
					if scenario == "publish-wrong-bot" || scenario == "publish-workspace-revoked" {
						if err != nil || event.Kind != "unverified" || writes != 1 || event.Change != nil {
							t.Fatal("untrusted receipt", event, err)
						}
						return
					}
					if err != nil || event.Kind != "published" || writes != 1 {
						t.Fatal(err, event, writes)
					}
				}
				var snapshot pullSnapshot
				snapshot.Inventory.People = []Collaborator{{User: User{ID: 4, Type: "User"}, Permissions: map[string]bool{"pull": true, "push": true}}}
				snapshot.Pull.Head.Repo.ID = 22
				snapshot.Pull.Base.Repo.ID = 22
				snapshot.Pull.Number = 8
				snapshot.Pull.User = User{ID: 222, Type: "Bot"}
				snapshot.Pull.Head.Ref = "praxis/t42"
				snapshot.Pull.Base.Ref = "main"
				snapshot.Pull.Head.SHA = head
				snapshot.Pull.Base.SHA = base
				if snapshot.independent(m, log, "dev") || !snapshot.independent(m, log, "bob") || snapshot.independent(m, nil, "bob") {
					t.Fatal("task independence")
				}
				if origin := snapshot.taskOrigin(m, log); origin == nil || origin.Task != "t42" || origin.Initiator != "dev" || origin.Workspace != "ws" || origin.Agent != "agent" {
					t.Fatal("missing provenance", origin)
				}
				if snapshot.independent(m, append(log, log[1]), "bob") {
					t.Fatal("ambiguous publication")
				}
				revoked := m
				revoked.Agents = nil
				if snapshot.independent(revoked, log, "bob") {
					t.Fatal("agent revoked")
				}
				revoked = m
				revoked.Grants = append(append([]gov.Grant{}, m.Grants...), gov.Grant{Scope: s, User: "dev", Action: gov.Publish, Deny: true})
				if snapshot.independent(revoked, log, "bob") {
					t.Fatal("publication grant revoked")
				}
				snapshot.Inventory.People[0].Permissions["push"] = false
				if snapshot.independent(m, log, "bob") {
					t.Fatal("native permission revoked")
				}
				snapshot.Inventory.People[0].Permissions["push"] = true
				snapshot.Pull.Head.SHA = merged
				if snapshot.independent(m, log, "bob") {
					t.Fatal("changed publication")
				}
				writes = 0
				run := func(user, action string) (gov.Event, error) {
					cmd := gov.Command{VerifiedUntil: time.Now().Add(time.Minute), Repository: "22", Action: action, Subject: "8-" + head + "-" + base, Revision: fmt.Sprintf("1-%d", len(log)), Reason: "audit verification"}
					if action == "review" {
						cmd.Code = "testcode"
						cmd.Verifier = strings.Repeat("x", 43)
					}
					return r.Execute(ctx, "tenant", user, user+action, cmd)
				}
				for _, action := range []string{"review", "merge"} {
					if _, err := run("dev", action); err != gov.ErrDenied {
						t.Fatalf("AI initiator %s: %v", action, err)
					}
				}
				if vote, err := run("bob", "review"); err != nil || vote.Kind != "review" {
					t.Fatal(vote, err)
				}
				if scenario == "publish-access-revoked" {
					outcome, err := run("alice", "merge")
					if err != nil || outcome.Kind != "unverified" || writes != 0 || !check || !withdrawn || outcome.CheckState != "withdrawn" {
						t.Fatal("merged after losing author access", outcome, err, writes)
					}
					return
				}
				if outcome, err := run("alice", "merge"); err != nil || outcome.Kind != "merged" || writes != 1 {
					t.Fatal(outcome, err, writes)
				}
				audit, err := r.Audit(ctx, "tenant", "alice", gov.AuditQuery{Repository: 22, Task: "t42"})
				if err != nil || len(audit.Entries) != 6 {
					t.Fatal(err, audit)
				}
				final := audit.Entries[0]
				if !final.OTPVerified || audit.Entries[2].OTPVerified || final.MergeSHA != merged || final.AppID != 9 || final.Pull != 8 || final.Workspace != "ws" || final.Reviewers[0] != "bob" || audit.Entries[2].ReviewID != 5 {
					t.Fatal(audit)
				}
				redacted, _ := json.Marshal(audit)
				if strings.Contains(string(redacted), "testcode") || strings.Contains(string(redacted), "package main") {
					t.Fatal("audit data leak")
				}
				return
			}
			send := func(actor, action, subject string) (gov.Event, error) {
				if action == "approve" {
					ticket := gov.Project(s, log, time.Now()).Tickets[subject]
					if ticket != nil && ticket.WorkflowRun == "" {
						log = append(log, gov.Event{Scope: s, ID: "workflow-" + subject, Subject: subject, Kind: "workflow-approved", Actor: "reviewer", Sequence: int64(len(log) + 1), At: time.Now()})
					}
				}
				return r.Execute(ctx, "tenant", actor, fmt.Sprint(len(log), actor), gov.Command{VerifiedUntil: time.Now().Add(time.Minute), Repository: "22", Action: action, Subject: subject, Reason: "test", Revision: fmt.Sprintf("1-%d", len(log))})
			}
			if scenario == "installation-loss" {
				log = append(log, gov.Event{Scope: s, ID: "hook", Kind: "installation-loss", Sequence: 1, Installation: &gov.InstallationIncident{Role: "code", InstallationID: "12", Reason: "removed"}})
				blockedCode = true
				if _, err := send("alice", "unfreeze", "22"); err != gov.ErrStale {
					t.Fatal("unavailable installation", err)
				}
				blockedCode = false
				req, err := send("alice", "unfreeze", "22")
				if err != nil {
					t.Fatal(err)
				}
				if _, err := send("bob", "approve", req.ID); err != nil {
					t.Fatal(err)
				}
				blockedCode = true
				if _, err := send("eve", "approve", req.ID); err != gov.ErrStale || !gov.Project(s, log, time.Now()).Frozen {
					t.Fatal("access lost during approval", err)
				}
				blockedCode = false
				if _, err := send("eve", "approve", req.ID); err != nil {
					t.Fatal(err)
				}
				state := gov.Project(s, log, time.Now())
				if state.Frozen || len(state.Installations) > 0 {
					t.Fatal("still frozen", state)
				}
				return
			}
			if scenario == "head-audit" || scenario == "head-unreadable" || scenario == "head-moves" {
				now := time.Now()
				if err := r.auditHead(ctx, m, now); scenario == "head-unreadable" {
					if err == nil || len(log) != 1 || log[0].Kind != "head-unverified" || !gov.Project(s, log, now).Frozen {
						t.Fatal("missing freeze", err, log)
					}
					if _, err := send("alice", "unfreeze", "22"); err == nil {
						t.Fatal("accepted unknown head")
					}
					return
				} else if err != nil || len(log) != 1 || log[0].Kind != "head-baseline" {
					t.Fatal(err, log)
				}
				remoteHead = head
				m.InitialHead.SHA = head // changing config must not silently trust an external push
				for range 2 {
					if err := r.auditHead(ctx, m, now); err != nil {
						t.Fatal(err)
					}
				}
				state := gov.Project(s, log, now)
				if len(log) != 2 || !state.Frozen || state.HeadIncident == nil || state.HeadIncident.Actual.SHA != head || state.TrustedHead.SHA != base {
					t.Fatal(state, log)
				}
				if err := r.Authorize(ctx, "tenant", "dev", "https://github.com", "org/repo", "fetch"); err == nil {
					t.Fatal("frozen repository")
				}
				req, err := send("alice", "unfreeze", "22")
				if err != nil || req.Change.Evidence.Head != head {
					t.Fatal(req, err)
				}
				if _, err = send("bob", "approve", req.ID); err != nil {
					t.Fatal(err)
				}
				if scenario == "head-moves" {
					remoteHead = merged
				}
				result, err := send("eve", "approve", req.ID)
				if scenario == "head-moves" {
					if err != gov.ErrStale || !gov.Project(s, log, now).Frozen {
						t.Fatal("approved changed SHA", err)
					}
					return
				}
				if err != nil || result.Kind != "restored" {
					t.Fatal(result, err)
				}
				s.Version++
				m.Scope = s
				if err := r.auditHead(ctx, m, now); err != nil {
					t.Fatal(err)
				}
				state = gov.Project(s, log, now)
				if state.Frozen || state.HeadIncident != nil || state.TrustedHead.SHA != head || len(log) != 6 {
					t.Fatal("lost accepted branch", state, log)
				}
				return
			}
			if scenario == "self" {
				view := func(status string) {
					rows, err := r.View(ctx, "tenant", "dev", 22, false)
					if err != nil || len(rows.([]Summary)) != 1 {
						t.Fatal(rows, err)
					}
					row := rows.([]Summary)[0]
					if row.SelfRead == nil || row.SelfRead.Status != status || row.Pulls != nil || row.Plan != nil || row.Accounts != nil || len(row.State.Tickets) != 0 || row.CanAudit {
						t.Fatal(row)
					}
				}
				view("available")
				if _, err := send("dev", "request-read", "alice"); err == nil {
					t.Fatal("impersonation")
				}
				first, err := send("dev", "request-read", "self")
				if err != nil {
					t.Fatal(err)
				}
				view("pending")
				if _, err := send("dev", "request-read", "self"); err == nil {
					t.Fatal("duplicate")
				}
				if _, err := send("dev", "approve", first.ID); err == nil {
					t.Fatal("self vote")
				}
				if _, err := send("alice", "cancel-read", first.ID); err == nil {
					t.Fatal("wrong requester")
				}
				if _, err := send("dev", "cancel-read", first.ID); err != nil {
					t.Fatal(err)
				}
				view("available")
				second, err := send("dev", "request-read", "self")
				if err != nil {
					t.Fatal(err)
				}
				if _, err := send("bob", "approve", second.ID); err != nil {
					t.Fatal(err)
				}
				view("active")
				if err := r.Authorize(ctx, "tenant", "dev", "https://github.com", "org/repo", "fetch"); err != nil {
					t.Fatal(err)
				}
				if r.Authorize(ctx, "tenant", "dev", "https://github.com", "org/repo", "push") == nil {
					t.Fatal("write")
				}
				state := gov.Project(s, log, second.Change.Until)
				if state.Tickets[second.ID].State != "expired" {
					t.Fatal("expired")
				}
				access := m.access("dev", []Collaborator{{User: User{ID: 4, Type: "User"}, Permissions: map[string]bool{"pull": true}}})
				access.Grants = append(access.Grants, state.Grants...)
				if access.Allows(s, gov.Read, second.Change.Until) {
					t.Fatal("expired grant allowed")
				}
				if _, err := send("bob", "revoke", second.ID); err != nil {
					t.Fatal(err)
				}
				view("available")
				if r.Authorize(ctx, "tenant", "dev", "https://github.com", "org/repo", "fetch") == nil {
					t.Fatal("revoked grant allowed")
				}
				return
			}
			if scenario == "access" || (scenario == "freeze" || scenario == "second-incident") || scenario == "rules" || scenario == "team" || scenario == "invite" {
				action, subject, want := "read", "dev", "granted"
				if scenario == "invite" {
					action, subject, want = "member-read", "dev", "invited"
				}
				if scenario == "team" {
					action, subject, want = "team-write", "88", "applied"
				}
				if scenario == "freeze" || scenario == "second-incident" {
					if _, err := send("alice", "freeze", "22"); err != nil {
						t.Fatal(err)
					}
					action, subject, want = "unfreeze", "22", "restored"
				}
				if scenario == "rules" {
					rows, err := r.Dashboard(ctx, "tenant", 22)
					if err != nil {
						t.Fatal(err)
					}
					action, subject, want = "rules", rows.([]Summary)[0].Plan.Fingerprint, "applied"
				}
				request, err := send("alice", action, subject)
				if err != nil {
					t.Fatal(err)
				}
				if scenario == "rules" {
					if request.Change.Template != "standard-v1" {
						t.Fatal("missing template")
					}
					if _, err := send("eve", "rules", subject); err != gov.ErrStale {
						t.Fatalf("duplicate request: %v", err)
					}
				}
				if _, err := send("alice", "approve", request.ID); err == nil {
					t.Fatal("self vote")
				}
				result, err := send("bob", "approve", request.ID)
				if err != nil {
					t.Fatal(err)
				}
				if scenario != "access" {
					if result.Kind != "approve" {
						t.Fatal(result)
					}
					if _, err := send("bob", "approve", request.ID); err == nil {
						t.Fatal("repeat vote")
					}
					if scenario == "second-incident" {
						if err := log.Append(ctx, gov.Event{Scope: m.Scope, ID: "new-incident", Kind: "external-merge", Sequence: int64(len(log) + 1), At: time.Now(), Actor: "github-user-55", Digest: "digest", Notice: &gov.MergeNotice{Pull: 55}}); err != nil {
							t.Fatal(err)
						}
						if _, err := send("eve", "approve", request.ID); err != gov.ErrStale {
							t.Fatal("old thaw request survived a later incident", err)
						}
						return
					}
					result, err = send("eve", "approve", request.ID)
				}
				if err != nil || result.Kind != want {
					t.Fatal(err, result)
				}
				if scenario == "rules" {
					if len(result.CreatedRules) != 2 {
						t.Fatal("creation receipts missing", result)
					}
					preview := func() *Plan {
						rows, err := r.Dashboard(ctx, "tenant", 22)
						if err != nil {
							t.Fatal(err)
						}
						return rows.([]Summary)[0].Plan
					}
					if !preview().Current {
						t.Fatal("missing initial rules")
					}
					sets[1].Enforcement = "disabled"
					for range 2 {
						if err := r.auditDrift(ctx, m, time.Now()); err != nil {
							t.Fatal(err)
						}
					}
					if log[len(log)-1].Kind != "drift" || len(log[len(log)-1].Inspection.Repairs) != 1 || log[len(log)-2].Kind == "drift" {
						t.Fatal("missing or repeated drift notice")
					}
					sets[0].Enforcement = "evaluate"
					if err := r.auditDrift(ctx, m, time.Now()); err != nil || len(log[len(log)-1].Inspection.Repairs) != 2 {
						t.Fatal("changed drift details missing", err)
					}
					sets[0].Enforcement = "active"
					if _, err := send("alice", "merge", "8-"+head+"-"+base); err == nil {
						t.Fatal("merged through disabled rule")
					}
					plan := preview()
					if plan.Current || !plan.Conflict || len(plan.Repairs) != 1 || plan.Repairs[0].ID != 2 || plan.Repairs[0].Changes[0] != "activate" {
						t.Fatal(plan)
					}
					change, err := send("alice", "rules", plan.Fingerprint)
					if err != nil || len(change.Change.Repairs) != 1 {
						t.Fatal(change, err)
					}
					if _, err = send("bob", "approve", change.ID); err != nil {
						t.Fatal(err)
					}
					sets[1].Enforcement = "evaluate"
					if _, err = send("eve", "approve", change.ID); err != gov.ErrStale || putCount != 0 {
						t.Fatal("stale preview accepted", err)
					}
					if _, err = send("alice", "withdraw", change.ID); err != nil {
						t.Fatal(err)
					}
					for _, race := range []bool{true, false} {
						sets[1].Enforcement = "disabled"
						change, err = send("alice", "rules", preview().Fingerprint)
						if err != nil {
							t.Fatal(err)
						}
						if _, err = send("bob", "approve", change.ID); err != nil {
							t.Fatal(err)
						}
						raceRepair = race
						result, err = send("eve", "approve", change.ID)
						if err != nil {
							t.Fatal(err)
						}
						if race {
							if result.Kind != "unverified" || putCount != 0 {
								t.Fatal("corrupted concurrent update", result)
							}
						} else if result.Kind != "applied" || putCount != 1 || !preview().Current {
							t.Fatal(result, putCount)
						}
					}
					page, err := gov.Audit(s, m.FullName, log, gov.AuditQuery{Repository: 22})
					if err != nil || len(page.Entries[0].Repairs) != 1 {
						t.Fatal("repair audit", err)
					}
					return
				}
				if scenario == "team" {
					if teamRole != "push" {
						t.Fatal("missing team grant")
					}
					for _, caller := range []string{"", "dev", "unmapped"} {
						if _, err := r.Sources(ctx, "tenant", caller, 22, 4); err != gov.ErrDenied {
							t.Fatal("access leaked", caller, err)
						}
					}
					if _, err := r.Sources(ctx, "other", "alice", 22, 4); err != gov.ErrDenied {
						t.Fatal("cross-tenant report")
					}
					raw, err := r.Sources(ctx, "tenant", "alice", 22, 4)
					if err != nil {
						t.Fatal(err)
					}
					report := raw.(AccessReport)
					if !report.Partial || len(report.Sources) != 1 || report.Sources[0].ID != 88 || len(report.Allowed) != 1 || report.Allowed[0] != gov.Read || len(report.Grants) != 1 || report.Grants[0].ReadWithout || report.Grants[0].TeamID != 88 {
						t.Fatal(report)
					}
					for _, role := range []string{"push", "pull", "", "push"} {
						teamRole = role
						err := r.Authorize(ctx, "tenant", "dev", "https://github.com", "org/repo", "fetch")
						if (err == nil) != (role == "push") {
							t.Fatal("team read after role change", role, err)
						}
					}
					if err := r.expire(ctx, m, time.Now().Add(25*time.Hour)); err != nil || teamRole != "" || log[len(log)-1].Kind != "residual" {
						t.Fatal(err, teamRole, log)
					}
				}
				if scenario == "invite" {
					if !invited || result.InvitationID != 48 {
						t.Fatal("invite")
					}
					// Unlinking must not strand an outstanding GitHub invitation.
					delete(r.Entries[0].Accounts, "dev")
					removed, err := send("alice", "revoke", request.ID)
					if err != nil || invited || removed.Kind != "revoked" {
						t.Fatal(err, removed)
					}
				}
				if scenario == "access" && r.Authorize(ctx, "tenant", "dev", "https://github.com", "org/repo", "fetch") != nil {
					t.Fatal("read")
				}
				return
			}
			if scenario != "outside" {
				vote, err := r.Execute(ctx, "tenant", "bob", "vote", gov.Command{Action: "review", Repository: "22", Subject: "8-" + head + "-" + base, Revision: "1-0", Reason: "approved", Code: "testcode", Verifier: strings.Repeat("x", 43)})
				if err != nil || scenario != "wrong-user" && vote.Kind != "review" {
					t.Fatal(vote, err)
				}
				raw, _ := json.Marshal(log)
				if strings.Contains(string(raw), "ghu_example") || strings.Contains(string(raw), "testcode") {
					t.Fatal("secret persisted")
				}
			}
			if sensitive {
				if _, err := send("alice", "merge", "8-"+head+"-"+base); err != gov.ErrDenied || writes != 0 || check {
					t.Fatal("single reviewer filled two slots", err)
				}
				raw, err := r.Readiness(ctx, "tenant", "alice", 22, 8)
				if err != nil {
					t.Fatal(err)
				}
				status := raw.(PullReadiness)
				if status.ChangedFiles != 1 || len(status.Files) != 1 || !status.Files[0].Sensitive || status.Files[0].Previous != "auth/login.go" || status.Files[0].Filename != "src/login.go" {
					t.Fatal("missing sensitive rename", status)
				}
				if organization && (status.OwnerCandidates != 1 || status.SecurityCandidates != 2 || !status.CanFillBothRoles) {
					t.Fatal("eligibility", status)
				}
				if !status.Sensitive || status.Required != 2 || status.Accepted != 1 || status.IndependentRoles || !status.ChecksVerified {
					t.Fatal(status)
				}
				if _, err := r.Readiness(ctx, "tenant", "dev", 22, 8); err != gov.ErrDenied {
					t.Fatal("unauthorized detail")
				}
				reviewerID = 3
				vote, err := r.Execute(ctx, "tenant", "eve", "second-vote", gov.Command{Action: "review", Repository: "22", Subject: "8-" + head + "-" + base, Revision: "1-2", Reason: "approved", Code: "testcode", Verifier: strings.Repeat("x", 43)})
				if err != nil || vote.Kind != "review" {
					t.Fatal(err, vote)
				}
			}
			result, err := send("alice", "merge", "8-"+head+"-"+base)
			if scenario == "outside" || scenario == "wrong-user" || scenario == "same-role" || scenario == "superseded" {
				if err != gov.ErrDenied || writes != 0 || check {
					t.Fatal("unverified vote accepted", err, writes)
				}
				return
			}
			if err != nil {
				t.Fatal(err)
			}
			if scenario == "org-pass" || scenario == "sensitive" {
				page, err := gov.Audit(s, m.FullName, log, gov.AuditQuery{Repository: 22, Pull: 8})
				if err != nil || len(page.Entries) == 0 || page.Entries[0].Kind != "merged" {
					t.Fatal(page, err)
				}
				o, sec := page.Entries[0].OwnerVote, page.Entries[0].SecurityVote
				if o == nil || sec == nil || o.User != "bob" || sec.User != "eve" || o.GitHubID != 2 || sec.GitHubID != 3 || o.ReviewID <= 0 || sec.ReviewID <= 0 || o.ReviewID == sec.ReviewID {
					t.Fatal(o, sec)
				}
				if organization && (o.TeamID != 44 || sec.TeamID != 45) || !organization && (o.TeamID != 0 || sec.TeamID != 0) {
					t.Fatal(o, sec)
				}
			}
			if scenario == "wrong-parent" || scenario == "head-before-write" || scenario == "success" {
				if err := r.auditHead(ctx, m, time.Now()); err != nil {
					t.Fatal(err)
				}
				state := gov.Project(s, log, time.Now())
				if scenario == "success" {
					if state.Frozen || state.TrustedHead.SHA != merged {
						t.Fatal("legitimate squash frozen", state)
					}
				} else {
					if !state.Frozen || result.Kind != "unverified" || (scenario == "wrong-parent") != (writes == 1) {
						t.Fatal("unexpected base accepted", state, writes)
					}
					return
				}
			}
			if scenario == "withdraw-failed" {
				if !withdrawn || writes != 0 || result.Kind != "unverified" || result.CheckState != "withdrawal-unconfirmed" || result.CheckID != 55 {
					t.Fatal("lost failed withdrawal", result)
				}
				audit, err := gov.Audit(s, m.FullName, log, gov.AuditQuery{Repository: 22, Pull: 8})
				if err != nil || len(audit.Entries) == 0 || audit.Entries[0].CheckID != 55 || audit.Entries[0].CheckState != result.CheckState {
					t.Fatal(err, audit)
				}
				return
			}
			if scenario == "success" || scenario == "timeout" || scenario == "sensitive" || scenario == "org-pass" {
				if result.Kind != "merged" || result.Subject != merged || writes != 1 || withdrawn || result.CheckID != 55 || result.CheckState != "success" {
					t.Fatal(result, writes)
				}
			} else if writes != 0 || result.Kind != "unverified" || check && (!withdrawn || result.CheckState != "withdrawn") {
				t.Fatal(result, writes)
			}
		})
	}
}

func TestSensitivePathOperations(t *testing.T) {
	m := Managed{Protection: &gov.Protection{SensitivePaths: []string{"auth/**"}}}
	for _, tc := range []struct {
		file      changedFile
		sensitive bool
	}{
		{changedFile{Filename: "auth/token.go", Status: "removed"}, true},
		{changedFile{Filename: "auth/token.go", Status: "added"}, true},
		{changedFile{Filename: "auth/token.go", Previous: "pkg/token.go", Status: "renamed"}, true},
		{changedFile{Filename: "pkg/token.go", Previous: "auth/token.go", Status: "renamed"}, true},
		{changedFile{Filename: "authlib/token.go", Status: "modified"}, false},
	} {
		x := pullSnapshot{Files: []changedFile{tc.file}}
		if x.sensitive(m) != tc.sensitive {
			t.Fatal(tc.file)
		}
	}
}
