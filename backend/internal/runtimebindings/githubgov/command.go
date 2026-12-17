package githubgov

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"strconv"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func digest(value any) string {
	data, err := json.Marshal(value)
	if err != nil {
		return ""
	}
	h := sha256.Sum256(data)
	return hex.EncodeToString(h[:])
}
func (m Managed) identity(user string) gov.Identity {
	return gov.Identity{Tenant: m.Scope.Tenant, User: user, GitHubID: m.Accounts[user]}
}
func (m Managed) access(user string, people []Collaborator) gov.Access {
	a := gov.Access{Scope: m.Scope, Actor: m.identity(user), Grants: m.Grants, Native: map[gov.Action]bool{}}
	for _, p := range people {
		if p.ID == a.Actor.GitHubID && p.Type == "User" {
			a.Verified = true
			a.Native[gov.Read] = p.Permissions["pull"]
			a.Native[gov.Manage] = p.Permissions["admin"]
			a.Native[gov.Review] = p.Permissions["push"]
			a.Native[gov.Merge] = p.Permissions["push"]
			a.Native[gov.Publish] = p.Permissions["push"]
		}
	}
	return a
}
func (r Registry) Execute(ctx context.Context, tenant, user, key string, cmd gov.Command) (gov.Event, error) {
	if key == "" || r.Journal == nil || strings.TrimSpace(cmd.Reason) == "" || len(cmd.Reason) > 512 {
		return gov.Event{}, gov.ErrInvalid
	}
	for _, m := range r.Entries {
		if m.Scope.Tenant != tenant || strconv.FormatInt(m.Scope.RepoID, 10) != cmd.Repository {
			continue
		}
		if cmd.Action != "freeze" {
			linked, err := r.Linked(ctx, m)
			if err != nil || linked.Accounts[user] <= 0 {
				return gov.Event{}, gov.ErrDenied
			}
			m = linked
		}
		events, err := r.Journal.Events(ctx, tenant, m.Scope.RepoID)
		if err != nil {
			return gov.Event{}, err
		}
		now := time.Now().UTC()
		safe := cmd
		safe.Code = ""
		safe.Verifier = ""
		e := gov.Event{Operation: cmd.Action, Scope: m.Scope, ID: digest([]string{tenant, user, key}), Actor: user, Sequence: int64(len(events) + 1), Digest: digest(safe), Subject: cmd.Subject, Reason: cmd.Reason, At: now}
		for _, old := range events {
			if old.ID == e.ID {
				if old.Digest != e.Digest {
					return gov.Event{}, gov.ErrStale
				}
				for _, result := range events {
					if result.ID == "result-"+old.ID {
						return result, nil
					}
				}
				return old, nil
			}
		}
		state := gov.Project(m.Scope, events, now)
		if cmd.Action != "freeze" && len(pendingCommands(events)) != 0 {
			return gov.Event{}, gov.ErrStale
		}
		if cmd.Revision != state.Revision {
			return gov.Event{}, gov.ErrStale
		}
		if cmd.RequiresOTP() {
			if !cmd.VerifiedUntil.After(now) || cmd.VerifiedUntil.After(now.Add(2*time.Minute)) {
				return gov.Event{}, gov.ErrDenied
			}
			e.OTPVerified = true
		}
		if err := r.decide(ctx, m, state, cmd, &e); err != nil {
			return gov.Event{}, err
		}
		if e.Kind == "request" {
			e.Manager = cmd.Manager
			e.ApplicantName = cmd.ApplicantName
		}
		if e.Kind == "executing" || e.Kind == "revoking" {
			switch cmd.Action {
			case "merge":
				e.AppID = m.Merge.AppID
			case "review", "changes": // User authorization, not an installation.
			default:
				e.AppID = m.Admin.AppID
			}
		}
		if cmd.RequiresOTP() && !cmd.VerifiedUntil.After(time.Now()) {
			return gov.Event{}, gov.ErrDenied
		}
		if cmd.Action != "freeze" && !r.unchanged(ctx, m) {
			return gov.Event{}, gov.ErrStale
		}
		if err := r.Journal.Append(ctx, e); err != nil {
			return gov.Event{}, err
		}
		if e.Kind == "revoking" {
			if err := r.finishRemoval(ctx, m, state.Tickets[e.Subject], e); err != nil {
				return gov.Event{}, err
			}
			updated, err := r.Journal.Events(ctx, tenant, m.Scope.RepoID)
			if err != nil {
				return gov.Event{}, err
			}
			for _, result := range updated {
				if result.ID == "result-"+e.ID {
					return result, nil
				}
			}
			return gov.Event{}, gov.ErrStale
		}
		if e.Kind == "executing" {
			ticket := state.Tickets[e.Subject]
			result := gov.Event{Scope: m.Scope, ID: "result-" + e.ID, Actor: user, Sequence: e.Sequence + 1, Digest: e.Digest, Subject: e.Subject, At: time.Now().UTC(), Kind: "unverified"}
			if cmd.Action == "review" || cmd.Action == "changes" {
				if reviewID, err := r.review(ctx, m, e, cmd); err == nil {
					result.Kind = cmd.Action
					result.ReviewID = reviewID
					result.Change = e.Change
				}
			} else if cmd.Action == "merge" {
				proof := e.Change.Evidence
				if sha, err := r.merge(ctx, m, user, proof.Number, proof.Snapshot, e.Sequence, &result); err == nil {
					result.Kind = "merged"
					result.Subject = sha
					result.HeadCheck = mergeHeadCheck(proof, sha)
				}
			} else if ticket.Request.Evidence.Kind == "member" {
				if kind, id, err := r.grantMember(ctx, m, ticket.Request); err == nil {
					result.Kind = kind
					result.InvitationID = id
				}
			} else if ticket.Request.Evidence.Kind == "team" {
				if r.grantTeam(ctx, m, ticket.Request) == nil {
					result.Kind = "applied"
				}
			} else if r.publishRules(ctx, m, ticket.Request.Evidence.Branch, &result) == nil {
				result.Kind = "applied"
			}
			result.At = time.Now().UTC()
			for attempt := 0; attempt < 4; attempt++ {
				events, err := r.Journal.Events(ctx, tenant, m.Scope.RepoID)
				if err != nil {
					return gov.Event{}, err
				}
				result.Sequence = int64(len(events) + 1)
				if err = r.appendResult(ctx, events, result); err == nil {
					return result, nil
				}
			}
			return gov.Event{}, gov.ErrStale
		}
		return e, nil
	}
	return gov.Event{}, gov.ErrDenied
}
func (r Registry) decide(ctx context.Context, m Managed, state gov.State, cmd gov.Command, e *gov.Event) error {
	user, now := e.Actor, e.At
	if cmd.Action == "freeze" {
		// Emergency denial must work even when GitHub cannot be reached.
		if state.Frozen {
			return gov.ErrStale
		}
		e.Kind = "freeze"
		return nil
	}
	if m.Frozen || m.Accounts[user] <= 0 {
		return gov.ErrDenied
	}
	ticket := state.Tickets[cmd.Subject]
	if cmd.Action == "cancel-read" {
		if ticket == nil || ticket.Request.Evidence.Kind != "access" || ticket.Request.Login != user {
			return gov.ErrDenied
		}
	}
	if cmd.Action == "withdraw" || cmd.Action == "cancel-read" {
		if ticket == nil || ticket.State != "pending" || ticket.Request.Evidence.Requester != m.identity(user) {
			return gov.ErrDenied
		}
		e.Kind = "withdraw"
		return nil
	}
	api, err := r.reader(ctx, m)
	if err != nil {
		return err
	}
	repoInfo, err := api.Inspect(ctx, m.Scope)
	if err != nil || !strings.EqualFold(repoInfo.FullName, m.FullName) {
		return gov.ErrStale
	}
	people, err := list[Collaborator](ctx, api, m.Scope, Governance, repo(m.Scope)+"/collaborators")
	if err != nil {
		return err
	}
	actor := m.access(user, people)
	if cmd.Action == "merge" || cmd.Action == "review" || cmd.Action == "changes" {
		op := gov.Merge
		if cmd.Action != "merge" {
			op = gov.Review
		}
		if state.Frozen || !actor.Allows(m.Scope, op, now) {
			return gov.ErrDenied
		}
		parts := strings.Split(cmd.Subject, "-")
		if len(parts) != 3 {
			return gov.ErrInvalid
		}
		number, err := strconv.ParseInt(parts[0], 10, 64)
		if err != nil {
			return gov.ErrInvalid
		}
		x, err := api.pullSnapshot(ctx, m, number)
		if err != nil {
			return err
		}
		if m.trustedHead(state) != (gov.BranchHead{Branch: x.Pull.Base.Ref, SHA: x.Pull.Base.SHA}) || x.Pull.Head.SHA != parts[1] || x.Pull.Base.SHA != parts[2] {
			return gov.ErrStale
		}
		history, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
		if err != nil || !x.independent(m, history, user) {
			return gov.ErrDenied
		}
		var decision ApprovalStatus
		if op == gov.Merge {
			decision = x.approval(m, user, history, now)
			if !decision.ready() {
				return gov.ErrDenied
			}

		} else if m.Accounts[user] == x.Pull.User.ID || m.ReviewApp.ClientID == "" || cmd.Code == "" || cmd.Verifier == "" {
			return gov.ErrDenied
		}
		e.Kind = "executing"
		e.Change = &gov.Change{Evidence: gov.Evidence{Kind: "pull", Scope: m.Scope, Requester: m.identity(user), AuthorID: x.Pull.User.ID, Number: number, SourceID: x.Pull.Head.Repo.ID, Head: x.Pull.Head.SHA, Base: x.Pull.Base.SHA, Branch: x.Pull.Base.Ref, Digest: digest(x.Files), Policy: x.policy(m), Snapshot: x.fingerprint(m)}, Reviewers: decision.reviewers, OwnerVote: decision.ownerVote, SecurityVote: decision.securityVote, Sensitive: x.sensitive(m)}
		return nil
	}
	if cmd.Action == "request-read" {
		own := m.selfRead(actor, state, now)
		if cmd.Subject != "self" || own == nil || own.Status != "available" {
			return gov.ErrDenied
		}
		cmd.Subject = user
		e.Subject = user
	} else if !actor.Allows(m.Scope, gov.Manage, now) {
		return gov.ErrDenied
	}
	snapshot := digest([]any{m.Scope, m.Accounts, m.epochs, m.Grants, people, state.Frozen, state.FreezeSequence, m.SelfServiceRead, m.installationIDs()})
	if cmd.Action == "unfreeze" || (cmd.Action == "approve" && ticket != nil && ticket.Request.Evidence.Kind == "unfreeze") {
		if err := r.checkInstallations(ctx, m, state); err != nil {
			return gov.ErrStale
		}
	}
	switch cmd.Action {
	case "revoke":
		if ticket != nil && ticket.State == "granted" && ticket.Request.Evidence.Kind == "access" {
			e.Kind = "revoked"
			return nil
		}
		if ticket == nil || !ticket.ExternalGrant() {
			return gov.ErrStale
		}
		e.Kind = "revoking"
		return nil
	case "member-read", "member-write":
		if state.Frozen || m.Accounts[cmd.Subject] <= 0 {
			return gov.ErrDenied
		}
		role := "pull"
		if cmd.Action == "member-write" {
			role = "push"
		}
		fp, err := api.memberPreview(ctx, m, cmd.Subject, role)
		if err != nil {
			return err
		}
		e.Kind = "request"
		e.Change = &gov.Change{Login: cmd.Subject, Permission: role, Until: now.Add(24 * time.Hour), Evidence: gov.Evidence{Scope: m.Scope, Requester: m.identity(user), Kind: "member", Snapshot: snapshot, Digest: e.Digest, BeneficiaryID: m.Accounts[cmd.Subject], Branch: fp, Expires: now.Add(time.Hour)}}
		return nil
	case "team-read", "team-write":
		if state.Frozen {
			return gov.ErrDenied
		}
		id, err := teamID(cmd.Subject)
		if err != nil {
			return err
		}
		role := "pull"
		if cmd.Action == "team-write" {
			role = "push"
		}
		fp, err := api.teamPreview(ctx, m, id, role, actor.Actor.GitHubID)
		if err != nil {
			return err
		}
		e.Kind = "request"
		e.Change = &gov.Change{Login: m.Teams[id], Permission: role, Until: now.Add(24 * time.Hour), Evidence: gov.Evidence{Scope: m.Scope, Requester: m.identity(user), Kind: "team", Snapshot: snapshot, Digest: e.Digest, Number: id, Branch: fp, Expires: now.Add(time.Hour)}}
		return nil
	case "rules":
		for _, t := range state.Tickets {
			if t.Request.Evidence.Kind == "policy" && t.State == "pending" {
				return gov.ErrStale
			}
		}
		if state.Frozen {
			return gov.ErrDenied
		}
		inv, err := api.Inventory(ctx, m.Scope)
		if err != nil {
			return err
		}
		plan, err := m.protectionPreview(inv, state)
		if err != nil || !plan.canPublish() || plan.Fingerprint != cmd.Subject {
			return gov.ErrStale
		}
		e.Kind = "request"
		e.Change = &gov.Change{Repairs: plan.Repairs, Missing: plan.Missing, Template: m.Template, Protection: m.Protection, Evidence: gov.Evidence{Scope: m.Scope, Requester: m.identity(user), Kind: "policy", Snapshot: snapshot, Digest: e.Digest, Branch: plan.Fingerprint, Expires: now.Add(time.Hour)}}
		return nil
	case "read", "request-read", "unfreeze":
		change := gov.Change{Evidence: gov.Evidence{Scope: m.Scope, Requester: m.identity(user), Kind: "unfreeze", Snapshot: snapshot, Digest: e.Digest, Expires: now.Add(time.Hour)}}
		if cmd.Action == "read" || cmd.Action == "request-read" {
			if state.Frozen || !m.access(cmd.Subject, people).Native[gov.Read] {
				return gov.ErrDenied
			}
			change.Evidence.Kind = "access"
			change.Evidence.BeneficiaryID = m.Accounts[cmd.Subject]
			change.Login = cmd.Subject
			change.Permission = "read"
			change.Until = now.Add(24 * time.Hour)
		} else if !state.Frozen {
			return gov.ErrStale
		} else if m.Protection != nil {
			current, err := r.readHead(ctx, m, repoInfo.DefaultBranch)
			if err != nil {
				return gov.ErrStale
			}
			change.Evidence.Branch = current.Branch
			change.Evidence.Head = current.SHA
			change.Evidence.Base = m.trustedHead(state).SHA
			e.HeadCheck = &gov.HeadCheck{Expected: m.trustedHead(state), Actual: current}
		}
		e.Kind = "request"
		e.Change = &change
		return nil
	case "reject":
		return gov.ErrDenied
	case "approve":
		if ticket == nil || ticket.State != "pending" {
			return gov.ErrStale
		}
		ev := ticket.Request.Evidence
		if ev.Requester.User == user || ev.BeneficiaryID == actor.Actor.GitHubID || ev.Requester.GitHubID == actor.Actor.GitHubID {
			return gov.ErrDenied
		}
		// The workflow decides the request. GitHub execution still requires
		// its own fresh identity challenge, authority and repository evidence.
		if ticket.WorkflowRun == "" {
			return gov.ErrDenied
		}
		if ev.Kind == "unfreeze" && m.Protection != nil {
			current, err := r.readHead(ctx, m, repoInfo.DefaultBranch)
			if err != nil || ev.Branch != current.Branch || ev.Head != current.SHA || ev.Base != m.trustedHead(state).SHA {
				return gov.ErrStale
			}
			e.HeadCheck = &gov.HeadCheck{Expected: m.trustedHead(state), Actual: current}
		}
		requester := m.access(ev.Requester.User, people)
		authorized := requester.Allows(m.Scope, gov.Manage, now)
		if ev.Kind == "access" && ev.Requester.GitHubID == ev.BeneficiaryID && ticket.Request.Login == ev.Requester.User {
			own := m.selfRead(requester, state, now)
			authorized = authorized || (own != nil && own.PendingID == ticket.ID)
		}
		if ev.Snapshot != snapshot || m.identity(ev.Requester.User) != ev.Requester || !authorized {
			return gov.ErrStale
		}
		votes := []gov.Vote{}
		for _, v := range ticket.Votes {
			if v == user {
				return gov.ErrDenied
			}
			votes = append(votes, gov.Vote{Key: ev.Key(), Reviewer: m.access(v, people), Owner: true})
		}
		votes = append(votes, gov.Vote{Key: ev.Key(), Reviewer: actor, Owner: true})
		if ev.Kind == "member" {
			fp, err := api.memberPreview(ctx, m, ticket.Request.Login, ticket.Request.Permission)
			if err != nil || fp != ev.Branch || state.Frozen {
				return gov.ErrStale
			}
		}
		if ev.Kind == "team" {
			fp, err := api.teamPreview(ctx, m, ev.Number, ticket.Request.Permission, actor.Actor.GitHubID)
			if err != nil || fp != ev.Branch || state.Frozen {
				return gov.ErrDenied
			}
		}
		if ev.Kind == "policy" {
			inv, err := api.Inventory(ctx, m.Scope)
			if err != nil {
				return err
			}
			plan, err := m.protectionPreview(inv, state)
			if err != nil || !plan.canPublish() || plan.Fingerprint != ev.Branch || state.Frozen {
				return gov.ErrStale
			}
		}
		if (ev.Kind == "unfreeze" || ev.Kind == "policy" || ev.Kind == "team" || ev.Kind == "member") && len(votes) < 2 {
			e.Kind = "approve"
			return nil
		}
		if err := ev.Approve(now, votes, 1, false); err != nil {
			return err
		}
		switch ev.Kind {
		case "policy", "team", "member":
			e.Kind = "executing"
		case "unfreeze":
			e.Kind = "restored"
		case "access":
			e.Kind = "granted"
		default:
			return gov.ErrInvalid
		}
		return nil
	}
	return gov.ErrInvalid
}
