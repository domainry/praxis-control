package githubgov

import (
	"strconv"
	"strings"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

// Only use signed body fields. In particular, a commit author or a pusher
// name is not evidence of the App which performed the update.
func (n notice) classifyPush(m Managed, history []gov.Event, e *gov.Event) bool {
	branch, ok := strings.CutPrefix(n.Ref, "refs/heads/")
	if !ok || n.Repository.ID != m.Scope.RepoID || m.Protection == nil || (n.Before == "" && n.After == "") {
		return false
	}
	state := gov.Project(m.Scope, history, e.At)
	trusted := m.trustedHead(state)
	if branch != trusted.Branch && branch != n.Repository.DefaultBranch {
		return false
	}
	for _, old := range history {
		if old.Operation == "push" && old.Digest == e.Digest {
			return false
		}
	}
	detail := &gov.PushDetails{Forced: n.Forced != nil && *n.Forced, Created: n.Created != nil && *n.Created, Deleted: n.Deleted != nil && *n.Deleted}
	if (gov.BranchHead{Branch: branch, SHA: trusted.SHA}).Valid() {
		detail.Branch = branch
	}
	if commitPattern.MatchString(n.Before) {
		detail.Before = n.Before
	}
	fact := &gov.MergeNotice{Push: detail, ActorID: strconv.FormatInt(n.Sender.ID, 10)}
	if commitPattern.MatchString(n.After) {
		fact.SHA = n.After
	}
	e.Notice = fact
	e.Operation = "push"
	e.Kind = "external-push"
	e.Actor = "github-user-" + fact.ActorID
	e.Subject = fact.SHA
	if n.Repository.Owner.ID != m.Scope.OwnerID || branch != n.Repository.DefaultBranch || branch != trusted.Branch || n.Sender.ID <= 0 || n.Sender.ID != m.MergeBotID || n.Sender.Type != "Bot" {
		return true
	}
	if n.Forced == nil || n.Created == nil || n.Deleted == nil || detail.Forced || detail.Created || detail.Deleted || detail.Before == "" || fact.SHA == "" || fact.SHA == detail.Before {
		return true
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
		if proof.Kind != "pull" || proof.Branch != branch || proof.Base != n.Before {
			continue
		}
		result, done := results["result-"+old.ID]
		if done && (result.Kind != "merged" || result.Subject != fact.SHA) {
			continue
		}
		if !done && trusted.SHA != n.Before {
			continue
		}
		fact.Attempt = old.ID
		fact.Pull = proof.Number
		e.Kind = "push-pending"
		if done {
			e.Kind = "push-confirmed"
		}
		break
	}
	return true
}
