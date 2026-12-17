package githubgov

import (
	"context"
	"slices"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type ApprovalStatus struct {
	ownerVote, securityVote                            *gov.RoleVote
	Sensitive, IndependentRoles, HasOwner, HasSecurity bool
	Required, Accepted                                 int
	ChangesRequested, Mergeable                        bool
	reviewers                                          []string
}

func (a ApprovalStatus) ready() bool {
	return a.Mergeable && !a.ChangesRequested && a.Accepted >= a.Required && (!a.Sensitive || a.IndependentRoles)
}

func (x pullSnapshot) sensitive(m Managed) bool {
	for _, file := range x.Files {
		if m.Protection.Sensitive(file.Filename) || m.Protection.Sensitive(file.Previous) {
			return true
		}
	}
	return false
}

// Only the current non-comment review can be matched to a Praxis receipt.
// A subsequent native approval must not revive an older, superseded vote.
func (x pullSnapshot) approval(m Managed, requester string, events []gov.Event, now time.Time) ApprovalStatus {
	a := ApprovalStatus{Required: m.Protection.Reviews, Sensitive: x.sensitive(m)}
	a.Mergeable = x.Pull.Mergeable != nil && *x.Pull.Mergeable && x.Pull.MergeableState != "dirty" && x.Pull.MergeableState != "behind"
	if a.Sensitive {
		a.Required = max(a.Required, 2)
	}
	latest := map[int64]nativeReview{}
	for _, v := range x.Reviews {
		if v.State != "COMMENTED" && v.State != "PENDING" {
			latest[v.User.ID] = v
		}
	}
	for _, v := range latest {
		if v.State == "CHANGES_REQUESTED" {
			a.ChangesRequested = true
		}
	}
	accepted := map[int64]string{}
	var owners, security []int64
	policy, files := x.policy(m), digest(x.Files)
	for _, event := range events {
		if event.Scope != m.Scope || event.Kind != "review" || event.Change == nil || event.ReviewID <= 0 || event.At.After(now) || !now.Before(event.At.Add(24*time.Hour)) {
			continue
		}
		proof := event.Change.Evidence
		if proof.Kind != "pull" || proof.Scope != m.Scope || proof.Requester != m.identity(event.Actor) || proof.Number != x.Pull.Number || proof.Base != x.Pull.Base.SHA || proof.Branch != x.Pull.Base.Ref || proof.Head != x.Pull.Head.SHA || proof.SourceID != x.Pull.Head.Repo.ID || proof.Digest != files || proof.Policy != policy {
			continue
		}
		user, id := event.Actor, proof.Requester.GitHubID
		v := latest[id]
		if accepted[id] != "" || user == requester || v.ID != event.ReviewID || v.User.Type != "User" || v.Commit != proof.Head || v.State != "APPROVED" {
			continue
		}
		if !x.independent(m, events, user) || !m.access(user, x.Inventory.People).Allows(m.Scope, gov.Review, now) {
			continue
		}
		accepted[id] = user
		a.reviewers = append(a.reviewers, user)
		if slices.Contains(x.Roles.Owners, id) {
			owners = append(owners, id)
		}
		if slices.Contains(x.Roles.Security, id) {
			security = append(security, id)
		}
	}
	slices.Sort(a.reviewers)
	a.Accepted = len(accepted)
	a.HasOwner = len(owners) > 0
	a.HasSecurity = len(security) > 0
	slices.Sort(owners)
	slices.Sort(security)
	ownerID, securityID, ok := gov.ReviewerPair(owners, security)
	a.IndependentRoles = ok
	if ok && a.Sensitive {
		proof := func(id int64, team *ReviewTeam) *gov.RoleVote {
			vote := &gov.RoleVote{User: accepted[id], GitHubID: id, ReviewID: latest[id].ID}
			if team != nil {
				vote.TeamID = team.ID
			}
			return vote
		}
		a.ownerVote = proof(ownerID, m.OwnerTeam)
		a.securityVote = proof(securityID, m.SecurityTeam)
	}
	return a
}

type FileSummary struct {
	Filename, Previous, Status string
	Sensitive                  bool
}

type PullReadiness struct {
	Files                               []FileSummary
	ChangedFiles                        int
	OwnerCandidates, SecurityCandidates int
	CanFillBothRoles                    bool
	ApprovalStatus
	Repository, Number int64
	Head, Base         string
	ChecksVerified     bool
	FailedChecks       []string
	Independent        bool
}

func (r Registry) Readiness(ctx context.Context, tenant, user string, id, number int64) (any, error) {
	if r.Journal == nil || user == "" || number <= 0 {
		return nil, gov.ErrDenied
	}
	for _, m := range r.Entries {
		if m.Scope.Tenant != tenant || m.Scope.RepoID != id {
			continue
		}
		m, err := r.Linked(ctx, m)
		if err != nil {
			return nil, err
		}
		if m.Frozen || m.Accounts[user] <= 0 {
			continue
		}
		events, err := r.Journal.Events(ctx, tenant, id)
		state := gov.Project(m.Scope, events, time.Now())
		if err != nil || state.Frozen {
			return nil, gov.ErrDenied
		}
		if !m.mayInspectPull(user, time.Now()) {
			return nil, gov.ErrDenied
		}
		reader, err := r.reader(ctx, m)
		if err != nil {
			return nil, err
		}
		snap, err := reader.pullSnapshot(ctx, m, number)
		if err != nil {
			return nil, err
		}
		if m.trustedHead(state) != (gov.BranchHead{Branch: snap.Pull.Base.Ref, SHA: snap.Pull.Base.SHA}) {
			return nil, gov.ErrStale
		}
		current := m.access(user, snap.Inventory.People)
		if !current.Allows(m.Scope, gov.Review, time.Now()) && !current.Allows(m.Scope, gov.Merge, time.Now()) {
			return nil, gov.ErrDenied
		}
		status := PullReadiness{Repository: id, Number: number, Head: snap.Pull.Head.SHA, Base: snap.Pull.Base.SHA, Independent: snap.independent(m, events, user)}
		status.ChangedFiles = len(snap.Files)
		// Keep the report bounded and put sensitive files first. All files, including
		// those not displayed, are still part of the signed-off snapshot.
		for _, sensitive := range []bool{true, false} {
			for _, file := range snap.Files {
				if len(status.Files) >= 20 {
					break
				}
				if (m.Protection.Sensitive(file.Filename) || m.Protection.Sensitive(file.Previous)) == sensitive {
					status.Files = append(status.Files, FileSummary{Filename: file.Filename, Previous: file.Previous, Status: file.Status, Sensitive: sensitive})
				}
			}
		}
		// A merge operator cannot also supply one of the required reviews.
		operator := ""
		if current.Allows(m.Scope, gov.Merge, time.Now()) {
			operator = user
		}
		eligible := func(ids []int64) []int64 {
			var result []int64
			for user, id := range m.Accounts {
				if user != operator && slices.Contains(ids, id) && snap.independent(m, events, user) {
					result = append(result, id)
				}
			}
			return result
		}
		owners, security := eligible(snap.Roles.Owners), eligible(snap.Roles.Security)
		status.OwnerCandidates = len(owners)
		status.SecurityCandidates = len(security)
		status.CanFillBothRoles = gov.IndependentReviewers(owners, security)
		status.ApprovalStatus = snap.approval(m, operator, events, time.Now())
		checks, err := m.Merge.scoped(ctx, m.Scope, Merger, r.Transport, map[string]string{"checks": "read"})
		if err == nil {
			status.FailedChecks, err = checks.failedChecks(ctx, m, status.Head, 0)
			status.ChecksVerified = err == nil
		}
		latest, err := r.Journal.Events(ctx, tenant, id)
		if err != nil || gov.Project(m.Scope, latest, time.Now()).Frozen {
			return nil, gov.ErrDenied
		}
		if len(latest) != len(events) {
			return nil, gov.ErrStale
		}
		return status, nil
	}
	return nil, gov.ErrDenied
}

// Pre-filter only. Every returned snapshot still requires live GitHub access.
func (m Managed) mayInspectPull(user string, now time.Time) bool {
	local := gov.Access{Scope: m.Scope, Actor: m.identity(user), Verified: true, Grants: m.Grants, Native: map[gov.Action]bool{gov.Review: true, gov.Merge: true}}
	return local.Allows(m.Scope, gov.Review, now) || local.Allows(m.Scope, gov.Merge, now)
}
