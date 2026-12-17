package githubgov

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

var deliveryPattern = regexp.MustCompile("^[a-zA-Z0-9-]{1,100}$")

type notice struct {
	Ref, Before, After       string
	Sender                   User
	Forced, Created, Deleted *bool
	Action                   string
	Pull                     *pullDetails `json:"pull_request"`
	Installation             struct {
		ID      int64
		AppID   int64 `json:"app_id"`
		Account User
	}
	Selection  string `json:"repository_selection"`
	Repository Repository
	Added      []Repository `json:"repositories_added"`
	Removed    []Repository `json:"repositories_removed"`
}

func (n notice) applies(id int64) bool {
	if n.installationLoss(id) == "selection" {
		return true
	}
	if n.Repository.ID != 0 {
		return n.Repository.ID == id
	}
	for _, items := range [][]Repository{n.Added, n.Removed} {
		for _, repo := range items {
			if repo.ID == id {
				return true
			}
		}
	}
	return len(n.Added)+len(n.Removed) == 0
}

// Signed notifications can restrict access, never grant it.
func (r Registry) Webhook(w http.ResponseWriter, req *http.Request) {
	if r.Journal == nil {
		w.WriteHeader(503)
		return
	}
	delivery := req.Header.Get("X-GitHub-Delivery")
	signature := req.Header.Get("X-Hub-Signature-256")
	if !deliveryPattern.MatchString(delivery) || !strings.HasPrefix(signature, "sha256=") || len(signature) != 71 {
		w.WriteHeader(400)
		return
	}
	sig, err := hex.DecodeString(signature[7:])
	if err != nil {
		w.WriteHeader(400)
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, req.Body, 25<<20))
	if err != nil {
		w.WriteHeader(413)
		return
	}
	var msg notice
	if json.Unmarshal(data, &msg) != nil || msg.Installation.ID <= 0 {
		w.WriteHeader(400)
		return
	}
	accepted := false
	digest := sha256.Sum256(data)
	for _, m := range r.Entries {
		source, role := m.webhookSource(msg.Installation.ID)
		if msg.Installation.ID != source.InstallationID || !msg.applies(m.Scope.RepoID) || source.WebhookSecretFile == "" {
			continue
		}
		key, err := os.ReadFile(source.WebhookSecretFile)
		if err != nil {
			w.WriteHeader(503)
			return
		}
		key = []byte(strings.TrimSpace(string(key)))
		mac := hmac.New(sha256.New, key)
		mac.Write(data)
		if len(key) < 32 || !hmac.Equal(sig, mac.Sum(nil)) {
			continue
		}
		accepted = true
		app := strconv.FormatInt(source.AppID, 10)
		e := gov.Event{Scope: m.Scope, ID: "hook-" + app + "-" + delivery, AppID: source.AppID, Kind: "invalidate", Actor: "github-app-" + app, Digest: hex.EncodeToString(digest[:]), At: time.Now().UTC()}
		if msg.Installation.AppID != 0 && msg.Installation.AppID != source.AppID || msg.Installation.Account.ID != 0 && msg.Installation.Account.ID != m.Scope.OwnerID {
			w.WriteHeader(403)
			return
		}
		if reason := msg.installationLoss(m.Scope.RepoID); reason != "" {
			e.Operation = "installation"
			e.Kind = "installation-loss"
			e.Installation = &gov.InstallationIncident{Role: string(role), InstallationID: strconv.FormatInt(source.InstallationID, 10), Reason: reason, Organization: msg.Installation.Account.Type == "Organization"}
			if msg.Sender.ID > 0 {
				e.Actor = "github-user-" + strconv.FormatInt(msg.Sender.ID, 10)
			}
		} else if role == Code {
			continue
		}
		if status := r.recordNotice(req.Context(), m, msg, e); status != 202 {
			w.WriteHeader(status)
			return
		}
	}
	if !accepted {
		w.WriteHeader(403)
		return
	}
	w.WriteHeader(202)
}

// Use the authenticated body, not the unsigned event/delivery headers.
// Only repositories with a managed protection policy govern the default ref.
func (n notice) classifyMerge(m Managed, history []gov.Event, e *gov.Event) {
	p := n.Pull
	if m.Protection == nil || n.Action != "closed" || p == nil || !p.Merged || n.Repository.ID != m.Scope.RepoID {
		return
	}
	if p.Base.Ref != "" && n.Repository.DefaultBranch != "" && p.Base.Ref != n.Repository.DefaultBranch {
		return
	}
	for _, old := range history {
		if old.Notice != nil && old.Notice.Push == nil && old.Notice.Pull == p.Number && old.Notice.SHA == p.MergeSHA {
			return
		}
	}
	fact := &gov.MergeNotice{Pull: p.Number, ActorID: strconv.FormatInt(p.MergedBy.ID, 10)}
	if commitPattern.MatchString(p.Head.SHA) {
		fact.Head = p.Head.SHA
	}
	if commitPattern.MatchString(p.MergeSHA) {
		fact.SHA = p.MergeSHA
	}
	e.Notice = fact
	e.Kind = "external-merge"
	e.Actor = "github-user-" + fact.ActorID
	e.Operation = "merge"
	e.Subject = fact.SHA
	if n.Repository.Owner.ID != m.Scope.OwnerID || n.Repository.DefaultBranch == "" || p.Number <= 0 || fact.Head == "" || !p.confirmedMerge(m, p.Number, fact.Head, n.Repository.DefaultBranch) {
		return
	}
	results := map[string]gov.Event{}
	for i := len(history) - 1; i >= 0; i-- {
		old := history[i]
		if strings.HasPrefix(old.ID, "result-") {
			results[old.ID] = old
			continue
		}
		if old.Scope != m.Scope || old.Operation != "merge" || old.Kind != "executing" || old.Change == nil || old.AppID != m.Merge.AppID || !old.OTPVerified {
			continue
		}
		proof := old.Change.Evidence
		if proof.Kind != "pull" || proof.Number != p.Number || proof.Head != fact.Head || proof.Branch != p.Base.Ref || proof.Base != p.Base.SHA {
			continue
		}
		fact.Attempt = old.ID
		result, done := results["result-"+old.ID]
		if !done {
			e.Kind = "merge-pending"
		} else if e.MatchesMerge(result) {
			e.Kind = "merge-confirmed"
		}
		return
	}
}

// Retry a concurrent journal append against the new history. A merge result
// racing the delivery can change its classification, so rebuild on each try.
func (r Registry) recordNotice(ctx context.Context, m Managed, msg notice, original gov.Event) int {
	for attempt := 0; attempt < 4; attempt++ {
		events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
		if err != nil {
			return 503
		}
		e := original
		for _, old := range events {
			if old.ID == e.ID {
				if old.Digest != e.Digest {
					return 409
				}
				return 202
			}
		}
		if e.Installation == nil && msg.Installation.ID == m.Merge.InstallationID {
			if !msg.classifyPush(m, events, &e) {
				return 202
			}
		} else if e.Installation == nil {
			msg.classifyMerge(m, events, &e)
		}
		e.Sequence = int64(len(events) + 1)
		if err = r.Journal.Append(ctx, e); err == nil {
			if e.Installation != nil {
				slog.Error("GitHub installation access lost, repository frozen", "repository_id", m.Scope.RepoID, "app_id", e.AppID, "reason", e.Installation.Reason)
			}
			if e.Kind == "external-merge" || e.Kind == "external-push" {
				alertMerge(e)
			}
			return 202
		}
		if ctx.Err() != nil {
			break
		}
	}
	return 503
}

func alertMerge(e gov.Event) {
	slog.Error("GitHub update unverified, repository frozen", "operation", e.Operation, "repository_id", e.Scope.RepoID, "pull", e.Notice.Pull, "github_id", e.Notice.ActorID, "merge_sha", e.Notice.SHA)
}

func (r Registry) appendResult(ctx context.Context, events []gov.Event, result gov.Event) error {
	if err := r.Journal.Append(ctx, result); err != nil {
		return err
	}
	for _, e := range events {
		if (e.Kind == "merge-pending" || e.Kind == "push-pending") && e.Notice != nil && result.ID == "result-"+e.Notice.Attempt && !e.MatchesMerge(result) {
			alertMerge(e)
		}
	}
	return nil
}
