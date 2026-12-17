package githubgov

import (
	"context"
	"fmt"
	"slices"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

// ReviewTeam controls eligibility for one review role. It does not confer
// permission to manage the team's repository access.
type ReviewTeam struct {
	ID   int64
	Slug string
}

type reviewRoles struct {
	Owners, Security []int64
}

func (m Managed) validReviewers() bool {
	if m.OwnerTeam != nil && m.SecurityTeam != nil {
		if m.OwnerTeam.ID == m.SecurityTeam.ID || strings.EqualFold(m.OwnerTeam.Slug, m.SecurityTeam.Slug) {
			return false
		}
	}
	now := time.Now()
	candidates := func(users []string, team *ReviewTeam) []string {
		if team != nil {
			if team.ID <= 0 || !slugPattern.MatchString(team.Slug) || len(users) != 0 {
				return nil
			}
			for user := range m.Accounts {
				users = append(users, user)
			}
		}
		var candidates []string
		for _, user := range users {
			access := gov.Access{Actor: m.identity(user), Grants: m.Grants}
			if _, ok := m.Accounts[user]; !ok || !access.HasGrant(m.Scope, gov.Review, now) {
				if team == nil {
					return nil
				}
				continue
			}
			candidates = append(candidates, user)
		}
		return candidates
	}
	owners, security := candidates(m.OwnerReviewers, m.OwnerTeam), candidates(m.SecurityReviewers, m.SecurityTeam)
	for _, owner := range owners {
		for _, reviewer := range security {
			if owner != reviewer {
				return true
			}
		}
	}
	return false
}

func (c Client) reviewTeamMembers(ctx context.Context, m Managed, team ReviewTeam) (map[int64]bool, error) {
	if team.ID <= 0 || !slugPattern.MatchString(team.Slug) || !namePattern.MatchString(m.FullName) {
		return nil, gov.ErrInvalid
	}
	org, _, _ := strings.Cut(m.FullName, "/")
	var actual struct {
		ID           int64
		Slug         string
		Organization User
	}
	if err := c.call(ctx, m.Scope, Governance, 0, "GET", "/orgs/"+org+"/teams/"+team.Slug, nil, &actual); err != nil {
		return nil, err
	}
	if actual.ID != team.ID || actual.Slug != team.Slug || actual.Organization.ID != m.Scope.OwnerID {
		return nil, gov.ErrStale
	}
	// Use numeric IDs for every page so slug reuse cannot substitute another team.
	path := fmt.Sprintf("/organizations/%d/team/%d/members", m.Scope.OwnerID, team.ID)
	members, err := list[User](ctx, c, m.Scope, Governance, path)
	if err != nil {
		return nil, err
	}
	ids := map[int64]bool{}
	for _, member := range members {
		if member.ID <= 0 || ids[member.ID] {
			return nil, gov.ErrStale
		}
		if member.Type == "User" {
			ids[member.ID] = true
		}
	}
	return ids, nil
}

func (c Client) resolveReviewRoles(ctx context.Context, m Managed, inv Inventory) (reviewRoles, error) {
	var roles reviewRoles
	now := time.Now()
	resolve := func(users []string, team *ReviewTeam) ([]int64, error) {
		ids := map[int64]bool{}
		if team != nil {
			if inv.Repository.Owner.Type != "Organization" || inv.Repository.Owner.ID != m.Scope.OwnerID {
				return nil, gov.ErrDenied
			}
			live, err := c.reviewTeamMembers(ctx, m, *team)
			if err != nil {
				return nil, err
			}
			ids = live
		} else {
			for _, user := range users {
				ids[m.Accounts[user]] = true
			}
		}
		var result []int64
		for user, id := range m.Accounts {
			if ids[id] && m.access(user, inv.People).Allows(m.Scope, gov.Review, now) {
				result = append(result, id)
			}
		}
		slices.Sort(result)
		return result, nil
	}
	var err error
	roles.Owners, err = resolve(m.OwnerReviewers, m.OwnerTeam)
	if err != nil {
		return reviewRoles{}, err
	}
	roles.Security, err = resolve(m.SecurityReviewers, m.SecurityTeam)
	if err != nil {
		return reviewRoles{}, err
	}
	return roles, nil
}
