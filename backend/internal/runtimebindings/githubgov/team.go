package githubgov

import (
	"context"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

var slugPattern = regexp.MustCompile("^[a-zA-Z0-9_-]{1,100}$")

func (m Managed) teamEndpoint(id int64) (string, error) {
	slug := m.Teams[id]
	if !slugPattern.MatchString(slug) || !namePattern.MatchString(m.FullName) {
		return "", gov.ErrInvalid
	}
	return "/orgs/" + strings.Split(m.FullName, "/")[0] + "/teams/" + slug, nil
}
func (c Client) teamMembers(ctx context.Context, m Managed, id int64) ([]User, error) {
	path, err := m.teamEndpoint(id)
	if err != nil {
		return nil, err
	}
	var team Team
	if err = c.call(ctx, m.Scope, Governance, 0, "GET", path, nil, &team); err != nil || team.ID != id || team.Slug != m.Teams[id] {
		return nil, gov.ErrStale
	}
	return list[User](ctx, c, m.Scope, Governance, path+"/members")
}
func (c Client) teamPreview(ctx context.Context, m Managed, id int64, role string, actor int64) (string, error) {
	if role != "pull" && role != "push" {
		return "", gov.ErrInvalid
	}
	inv, err := c.Inventory(ctx, m.Scope)
	if err != nil {
		return "", err
	}
	if inv.Repository.Owner.Type != "Organization" || !strings.EqualFold(inv.Repository.FullName, m.FullName) {
		return "", gov.ErrDenied
	}
	for _, team := range inv.Teams {
		if team.ID == id {
			return "", gov.ErrStale
		}
	}
	if role == "push" {
		plan, err := m.plan(inv)
		if err != nil || !plan.Current {
			return "", gov.ErrDenied
		}
	}
	members, err := c.teamMembers(ctx, m, id)
	if err != nil {
		return "", err
	}
	if len(members) == 0 {
		return "", gov.ErrInvalid
	}
	for _, user := range members {
		if user.ID == actor {
			return "", gov.ErrDenied
		}
	}
	return digest([]any{m.Scope, id, m.Teams[id], role, members, inv.Teams, inv.Rules, inv.Effective, inv.Repository}), nil
}
func (r Registry) teamClient(ctx context.Context, m Managed) (Client, error) {
	return m.Admin.scoped(ctx, m.Scope, Governance, r.Transport, map[string]string{"administration": "write", "members": "read", "pull_requests": "read"})
}
func (r Registry) grantTeam(ctx context.Context, m Managed, change gov.Change) error {
	id := change.Evidence.Number
	path, err := m.teamEndpoint(id)
	if err != nil {
		return err
	}
	api, err := r.teamClient(ctx, m)
	if err != nil {
		return err
	}
	reader, err := r.reader(ctx, m)
	if err != nil {
		return err
	}
	preview, err := reader.teamPreview(ctx, m, id, change.Permission, change.Evidence.Requester.GitHubID)
	if err != nil || preview != change.Evidence.Branch || !time.Now().Before(change.Until) || !r.unchanged(ctx, m) {
		return gov.ErrStale
	}
	if err := api.call(ctx, m.Scope, Governance, 0, "PUT", path+"/repos/"+m.FullName, map[string]string{"permission": change.Permission}, nil); err != nil {
		return err
	}
	teams, err := list[Team](ctx, api, m.Scope, Governance, repo(m.Scope)+"/teams")
	if err != nil {
		return err
	}
	for _, team := range teams {
		if team.ID == id && team.Permission == change.Permission {
			return nil
		}
	}
	return gov.ErrStale
}

// Only remove the exact, previously confirmed edge. A changed role is drift.
func (r Registry) removeTeam(ctx context.Context, m Managed, change gov.Change) (string, error) {
	id := change.Evidence.Number
	path, err := m.teamEndpoint(id)
	if err != nil {
		return "", err
	}
	api, err := r.teamClient(ctx, m)
	if err != nil {
		return "", err
	}
	info, err := api.Inspect(ctx, m.Scope)
	if err != nil || !strings.EqualFold(info.FullName, m.FullName) || info.Owner.Type != "Organization" {
		return "", gov.ErrStale
	}
	teams, err := list[Team](ctx, api, m.Scope, Governance, repo(m.Scope)+"/teams")
	if err != nil {
		return "", err
	}
	members, err := api.teamMembers(ctx, m, id)
	if err != nil {
		return "", err
	}
	for _, team := range teams {
		if team.ID != id {
			continue
		}
		if team.Permission != change.Permission || team.Slug != m.Teams[id] {
			return "", gov.ErrStale
		}
		if err = api.call(ctx, m.Scope, Governance, 0, "DELETE", path+"/repos/"+m.FullName, nil, nil); err != nil {
			return "", err
		}
	}
	teams, err = list[Team](ctx, api, m.Scope, Governance, repo(m.Scope)+"/teams")
	if err != nil {
		return "", err
	}
	for _, team := range teams {
		if team.ID == id {
			return "", gov.ErrStale
		}
	}
	people, err := list[Collaborator](ctx, api, m.Scope, Governance, repo(m.Scope)+"/collaborators")
	if err != nil {
		return "", err
	}
	for _, member := range members {
		for _, p := range people {
			if member.ID == p.ID && p.Permissions["pull"] {
				return "residual", nil
			}
		}
	}
	return "revoked", nil
}
func (r Registry) expire(ctx context.Context, m Managed, now time.Time) error {
	events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
	if err != nil {
		return err
	}
	if len(pendingCommands(events)) > 0 {
		return nil
	}
	state := gov.Project(m.Scope, events, now)
	for _, t := range state.Tickets {
		if !t.ExternalGrant() || now.Before(t.Request.Until) {
			continue
		}
		id := "expire-" + t.ID
		e := gov.Event{Scope: m.Scope, ID: id, Kind: "revoking", Subject: t.ID, Actor: "expiry-worker", At: now, Digest: t.Request.Evidence.Key(), Sequence: int64(len(events) + 1)}
		if err = r.Journal.Append(ctx, e); err != nil {
			return err
		}
		return r.finishRemoval(ctx, m, t, e)
	}
	return r.refreshInvitations(ctx, m, state, int64(len(events)+1), now)
}
func (r Registry) finishRemoval(ctx context.Context, m Managed, t *gov.Ticket, e gov.Event) error {
	var kind string
	var err error
	if t.Request.Evidence.Kind == "member" {
		kind, err = r.removeMember(ctx, m, t)
	} else {
		kind, err = r.removeTeam(ctx, m, t.Request)
	}
	if err != nil {
		kind = "unverified"
	}
	events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
	if err != nil {
		return err
	}
	e.ID = "result-" + e.ID
	e.Sequence = int64(len(events) + 1)
	e.At = time.Now().UTC()
	e.Kind = kind
	return r.Journal.Append(ctx, e)
}
func teamID(subject string) (int64, error) {
	id, err := strconv.ParseInt(subject, 10, 64)
	if err != nil || id <= 0 {
		return 0, gov.ErrInvalid
	}
	return id, nil
}

// A user can retain native read through another source after a team loses
// access. Only the exact live repository edge can activate its Praxis ticket.
func (c Client) addTeamReads(ctx context.Context, m Managed, state gov.State, info Repository, a *gov.Access) error {
	if info.Owner.Type != "Organization" {
		return nil
	}
	var teams []Team
	var issue error
	for _, t := range state.Tickets {
		if t.State != "applied" || t.Request.Evidence.Kind != "team" || !time.Now().Before(t.Request.Until) {
			continue
		}
		if teams == nil {
			var err error
			teams, err = list[Team](ctx, c, m.Scope, Governance, repo(m.Scope)+"/teams")
			if err != nil {
				return err
			}
		}
		id := t.Request.Evidence.Number
		for _, team := range teams {
			if team.ID != id || team.Slug != m.Teams[id] || team.Permission != t.Request.Permission {
				continue
			}
			members, err := list[User](ctx, c, m.Scope, Governance, fmt.Sprintf("/organizations/%d/team/%d/members", m.Scope.OwnerID, id))
			if err != nil {
				issue = err
				continue
			}
			for _, member := range members {
				if member.Type == "User" && member.ID == a.Actor.GitHubID {
					if a.Teams == nil {
						a.Teams = map[int64]bool{}
						a.Grants = append([]gov.Grant{}, a.Grants...)
					}
					a.Teams[id] = true
					a.Grants = append(a.Grants, gov.Grant{Scope: m.Scope, TeamID: id, Action: gov.Read, Until: t.Request.Until})
					break
				}
			}
		}
	}
	return issue
}
