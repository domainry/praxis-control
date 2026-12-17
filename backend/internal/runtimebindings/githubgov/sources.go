package githubgov

import (
	"context"
	"encoding/json"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"strings"
	"time"
)

// AccessReport is diagnostic only. Never use this projection to authorize work.
type AccessReport struct {
	Repository, Member                  int64
	Login, Role, User                   string
	Frozen, Partial, TeamReadUnverified bool
	CheckedAt                           time.Time
	Sources                             []AccessSource
	Grants                              []LocalSource
	Allowed                             []gov.Action
}
type AccessSource struct {
	Kind, Name, Permission, RoleName string
	ID                               int64
}
type LocalSource struct {
	Origin      string
	Action      gov.Action
	Deny        bool
	Until       time.Time
	TeamID      int64
	ReadWithout bool
}

func (r Registry) Sources(ctx context.Context, tenant, user string, id, member int64) (any, error) {
	if r.Journal == nil || user == "" || member <= 0 {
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
		if m.Accounts[user] <= 0 {
			continue
		}
		history, err := r.Journal.Events(ctx, tenant, id)
		if err != nil {
			return nil, err
		}
		state := gov.Project(m.Scope, history, time.Now())
		api, err := r.reader(ctx, m)
		if err != nil {
			return nil, err
		}
		info, err := api.Inspect(ctx, m.Scope)
		if err != nil || !strings.EqualFold(info.FullName, m.FullName) {
			return nil, gov.ErrStale
		}
		people, err := list[Collaborator](ctx, api, m.Scope, Governance, repo(m.Scope)+"/collaborators")
		if err != nil || !m.access(user, people).Allows(m.Scope, gov.Manage, time.Now()) {
			return nil, gov.ErrDenied
		}
		report := AccessReport{Repository: id, Member: member, Frozen: m.Frozen || state.Frozen, Partial: true}
		for _, p := range people {
			if p.ID == member && p.Type == "User" {
				report.Login = p.Login
				report.Role = p.Role
			}
		}
		if report.Login == "" {
			return nil, gov.ErrStale
		}
		for name, n := range m.Accounts {
			if n == member {
				report.User = name
			}
		}
		if info.Owner.Type == "Organization" {
			lookup, cancel := context.WithTimeout(ctx, 10*time.Second)
			report.Sources, report.Partial = api.sources(lookup, m, report)
			cancel()
		} else if info.Owner.Type == "User" {
			kind := "Repository"
			if info.Owner.ID == member {
				kind = "Owner"
			}
			report.Sources = []AccessSource{{Kind: kind, Name: info.FullName, ID: id, RoleName: report.Role}}
			report.Partial = false
		}
		if report.User != "" {
			configured := len(m.Grants)
			m.Grants = append(append([]gov.Grant{}, m.Grants...), state.Grants...)
			a := m.access(report.User, people)
			a.Frozen = report.Frozen
			report.TeamReadUnverified = api.addTeamReads(ctx, m, state, info, &a) != nil
			report.local(a, configured, time.Now())
		}
		latest, err := r.Journal.Events(ctx, tenant, id)
		if err != nil || len(latest) != len(history) {
			return nil, gov.ErrStale
		}
		report.CheckedAt = time.Now().UTC()
		return report, nil
	}
	return nil, gov.ErrDenied
}

func (out *AccessReport) local(a gov.Access, configured int, now time.Time) {
	for _, op := range []gov.Action{gov.Read, gov.Publish, gov.Review, gov.Merge, gov.Manage} {
		if a.Allows(a.Scope, op, now) {
			out.Allowed = append(out.Allowed, op)
		}
	}
	for i, g := range a.Grants {
		if g.Scope != a.Scope || (g.User != out.User && !a.Teams[g.TeamID]) || !g.Until.IsZero() && !now.Before(g.Until) {
			continue
		}
		origin := "config"
		if g.TeamID != 0 {
			origin = "team"
		} else if i >= configured {
			origin = "ticket"
		}
		without := a
		without.Grants = append(a.Grants[:i:i], a.Grants[i+1:]...)
		out.Grants = append(out.Grants, LocalSource{Origin: origin, Action: g.Action, TeamID: g.TeamID, Until: g.Until, Deny: g.Deny, ReadWithout: without.Allows(a.Scope, gov.Read, now)})
	}
}

const sourceQuery = `
query AccessSources($owner:String!, $repo:String!, $login:String!){
 repository(owner:$owner,name:$repo){
  databaseId nameWithOwner owner{login ... on Organization{databaseId} ... on User{databaseId}}
  collaborators(login:$login,first:1,affiliation:ALL){
   totalCount edges{
    node{databaseId login} permission
    permissionSources{
     organization{databaseId} permission roleName
     source{kind:__typename
      ... on Team{databaseId slug organization{databaseId}}
      ... on Organization{databaseId login}
      ... on Repository{databaseId nameWithOwner}
     }
    }
   }
  }
 }
}
`

type graphIdentity struct {
	DatabaseID                       int64
	Login, NameWithOwner, Slug, Kind string
	Organization                     struct{ DatabaseID int64 }
}
type sourceResponse struct {
	Errors []json.RawMessage
	Data   struct {
		Repository struct {
			DatabaseID    int64
			NameWithOwner string
			Owner         graphIdentity
			Collaborators struct {
				TotalCount int
				Edges      []struct {
					Node              graphIdentity
					PermissionSources []struct {
						Organization         graphIdentity
						Source               graphIdentity
						Permission, RoleName string
					}
				}
			}
		}
	}
}

func (g sourceResponse) verified(m Managed, target AccessReport) []AccessSource {
	r := g.Data.Repository
	edges := r.Collaborators.Edges
	if len(g.Errors) != 0 || r.DatabaseID != m.Scope.RepoID || r.Owner.DatabaseID != m.Scope.OwnerID || !strings.EqualFold(r.NameWithOwner, m.FullName) || r.Collaborators.TotalCount != 1 || len(edges) != 1 || edges[0].Node.DatabaseID != target.Member || !strings.EqualFold(edges[0].Node.Login, target.Login) {
		return nil
	}
	var out []AccessSource
	for _, p := range edges[0].PermissionSources {
		s := p.Source
		if p.Organization.DatabaseID != m.Scope.OwnerID || s.DatabaseID <= 0 || p.Permission == "" {
			return nil
		}
		name := ""
		switch s.Kind {
		case "Team":
			if s.Organization.DatabaseID != m.Scope.OwnerID || !slugPattern.MatchString(s.Slug) {
				return nil
			}
			name = s.Slug
		case "Organization":
			if s.DatabaseID != m.Scope.OwnerID || !strings.EqualFold(s.Login, r.Owner.Login) {
				return nil
			}
			name = s.Login
		case "Repository":
			if s.DatabaseID != m.Scope.RepoID || !strings.EqualFold(s.NameWithOwner, m.FullName) {
				return nil
			}
			name = s.NameWithOwner
		default:
			return nil
		}
		out = append(out, AccessSource{Kind: s.Kind, ID: s.DatabaseID, Name: name, Permission: p.Permission, RoleName: p.RoleName})
	}
	return out
}

func (c Client) sources(ctx context.Context, m Managed, target AccessReport) ([]AccessSource, bool) {
	owner, name, _ := strings.Cut(m.FullName, "/")
	body := map[string]any{"query": sourceQuery, "variables": map[string]string{"owner": owner, "repo": name, "login": target.Login}}
	var g sourceResponse
	if err := c.call(ctx, m.Scope, Governance, 0, "POST", "/graphql", body, &g); err != nil {
		return nil, true
	} else {
		if result := g.verified(m, target); len(result) > 0 {
			return result, false
		}
	}
	// Some installations cannot read permissionSources. Report only independently
	// verified team memberships, never infer a direct grant from an effective role.
	var found []AccessSource
	teams, err := list[Team](ctx, c, m.Scope, Governance, repo(m.Scope)+"/teams")
	if err != nil {
		return nil, true
	}
	if len(teams) > 0 && len(m.Teams) == 0 && m.OwnerTeam == nil && m.SecurityTeam == nil {
		c, err = m.Admin.scoped(ctx, m.Scope, Governance, c.Transport, map[string]string{"administration": "read", "members": "read"})
		if err != nil {
			return nil, true
		}
	}
	for i, t := range teams {
		if i >= 20 || ctx.Err() != nil {
			break
		}
		members, err := c.reviewTeamMembers(ctx, m, ReviewTeam{ID: t.ID, Slug: t.Slug})
		if err != nil {
			break
		}
		if members[target.Member] {
			found = append(found, AccessSource{Kind: "Team", Name: t.Slug, ID: t.ID, Permission: t.Permission})
		}
	}
	return found, true
}
