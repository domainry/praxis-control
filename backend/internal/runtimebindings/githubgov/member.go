package githubgov

import (
	"context"
	"strconv"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type invitation struct {
	ID          int64
	Invitee     User
	Permissions string
}

func (c Client) account(ctx context.Context, m Managed, user string) (User, error) {
	id := m.Accounts[user]
	if id <= 0 {
		return User{}, gov.ErrDenied
	}
	var person User
	if err := c.call(ctx, m.Scope, Governance, 0, "GET", "/user/"+strconv.FormatInt(id, 10), nil, &person); err != nil || person.ID != id || person.Type != "User" || !slugPattern.MatchString(person.Login) {
		return User{}, gov.ErrDenied
	}
	return person, nil
}
func (c Client) memberPreview(ctx context.Context, m Managed, user, role string) (string, error) {
	if role != "pull" && role != "push" {
		return "", gov.ErrInvalid
	}
	person, err := c.account(ctx, m, user)
	if err != nil {
		return "", err
	}
	info, err := c.Inventory(ctx, m.Scope)
	if err != nil {
		return "", err
	}
	if info.Repository.Owner.Type != "Organization" || !strings.EqualFold(info.Repository.FullName, m.FullName) {
		return "", gov.ErrDenied
	}
	if role == "push" {
		plan, err := m.plan(info)
		if err != nil || !plan.Current {
			return "", gov.ErrDenied
		}
	}
	for _, p := range info.People {
		if p.ID == person.ID {
			return "", gov.ErrStale
		}
	}
	invitations, err := list[invitation](ctx, c, m.Scope, Governance, repo(m.Scope)+"/invitations")
	if err != nil {
		return "", err
	}
	for _, inv := range invitations {
		if inv.Invitee.ID == person.ID {
			return "", gov.ErrStale
		}
	}
	return digest([]any{m.Scope, info.Repository, person, role, info.Rules, info.Effective}), nil
}
func (r Registry) memberClient(ctx context.Context, m Managed) (Client, error) {
	return m.Admin.scoped(ctx, m.Scope, Governance, r.Transport, map[string]string{"administration": "write", "pull_requests": "read"})
}
func (r Registry) grantMember(ctx context.Context, m Managed, change gov.Change) (string, int64, error) {
	api, err := r.memberClient(ctx, m)
	if err != nil {
		return "", 0, err
	}
	person, err := api.account(ctx, m, change.Login)
	if err != nil || person.ID != change.Evidence.BeneficiaryID {
		return "", 0, gov.ErrStale
	}
	reader, err := r.reader(ctx, m)
	if err != nil {
		return "", 0, err
	}
	fp, err := reader.memberPreview(ctx, m, change.Login, change.Permission)
	if err != nil || fp != change.Evidence.Branch || !time.Now().Before(change.Until) || !r.unchanged(ctx, m) {
		return "", 0, gov.ErrStale
	}
	if err = api.call(ctx, m.Scope, Governance, 0, "PUT", repo(m.Scope)+"/collaborators/"+person.Login, map[string]string{"permission": change.Permission}, nil); err != nil {
		return "", 0, err
	}
	invitations, err := list[invitation](ctx, api, m.Scope, Governance, repo(m.Scope)+"/invitations")
	if err != nil {
		return "", 0, err
	}
	for _, inv := range invitations {
		if inv.ID > 0 && inv.Invitee.ID == person.ID && matchesRole(inv.Permissions, change.Permission) {
			return "invited", inv.ID, nil
		}
	}
	people, err := list[Collaborator](ctx, api, m.Scope, Governance, repo(m.Scope)+"/collaborators")
	if err != nil {
		return "", 0, err
	}
	for _, p := range people {
		if p.ID == person.ID && matchesRole(p.Role, change.Permission) {
			return "applied", 0, nil
		}
	}
	return "", 0, gov.ErrStale
}
func matchesRole(actual, requested string) bool {
	return actual == requested || requested == "pull" && actual == "read" || requested == "push" && actual == "write"
}
func (r Registry) removeMember(ctx context.Context, m Managed, t *gov.Ticket) (string, error) {
	api, err := r.memberClient(ctx, m)
	if err != nil {
		return "", err
	}
	info, err := api.Inspect(ctx, m.Scope)
	if err != nil || !strings.EqualFold(info.FullName, m.FullName) || info.Owner.Type != "Organization" {
		return "", gov.ErrStale
	}
	// A disconnected user must not prevent cleanup of an earlier direct grant.
	m.Accounts = map[string]int64{t.Request.Login: t.Request.Evidence.BeneficiaryID}
	person, err := api.account(ctx, m, t.Request.Login)
	if err != nil || person.ID != t.Request.Evidence.BeneficiaryID {
		return "", gov.ErrStale
	}
	root := repo(m.Scope)
	invites, err := list[invitation](ctx, api, m.Scope, Governance, root+"/invitations")
	if err != nil {
		return "", err
	}
	for _, inv := range invites {
		if inv.Invitee.ID != person.ID {
			continue
		}
		if inv.ID <= 0 || t.InvitationID != inv.ID || !matchesRole(inv.Permissions, t.Request.Permission) {
			return "", gov.ErrStale
		}
		if err = api.call(ctx, m.Scope, Governance, 0, "DELETE", root+"/invitations/"+strconv.FormatInt(inv.ID, 10), nil, nil); err != nil {
			return "", err
		}
		remaining, err := list[invitation](ctx, api, m.Scope, Governance, root+"/invitations")
		if err != nil {
			return "", err
		}
		for _, left := range remaining {
			if left.Invitee.ID == person.ID {
				return "", gov.ErrStale
			}
		}
	}
	direct, err := list[Collaborator](ctx, api, m.Scope, Governance, root+"/collaborators?affiliation=direct")
	if err != nil {
		return "", err
	}
	for _, p := range direct {
		if p.ID != person.ID {
			continue
		}
		if !matchesRole(p.Role, t.Request.Permission) || p.Login != person.Login {
			return "", gov.ErrStale
		}
		if err = api.call(ctx, m.Scope, Governance, 0, "DELETE", root+"/collaborators/"+person.Login, nil, nil); err != nil {
			return "", err
		}
	}
	people, err := list[Collaborator](ctx, api, m.Scope, Governance, root+"/collaborators")
	if err != nil {
		return "", err
	}
	for _, p := range people {
		if p.ID == person.ID {
			return "residual", nil
		}
	}
	return "revoked", nil
}

// A pending invitation never grants workspace access. Confirm direct status
// after acceptance instead of relying on a collaborator's effective role.
func (r Registry) refreshInvitations(ctx context.Context, m Managed, state gov.State, seq int64, now time.Time) error {
	pending := map[int64]*gov.Ticket{}
	for _, ticket := range state.Tickets {
		if ticket.State == "invited" && ticket.InvitationID > 0 {
			pending[ticket.InvitationID] = ticket
		}
	}
	if len(pending) == 0 {
		return nil
	}
	api, err := r.reader(ctx, m)
	if err != nil {
		return err
	}
	if _, err = api.Inspect(ctx, m.Scope); err != nil {
		return err
	}
	invites, err := list[invitation](ctx, api, m.Scope, Governance, repo(m.Scope)+"/invitations")
	if err != nil {
		return err
	}
	for _, inv := range invites {
		delete(pending, inv.ID)
	}
	if len(pending) == 0 {
		return nil
	}
	direct, err := list[Collaborator](ctx, api, m.Scope, Governance, repo(m.Scope)+"/collaborators?affiliation=direct")
	if err != nil {
		return err
	}
	for id, ticket := range pending {
		kind := "invitation-ended"
		for _, p := range direct {
			if p.ID != ticket.Request.Evidence.BeneficiaryID {
				continue
			}
			kind = "unverified"
			if matchesRole(p.Role, ticket.Request.Permission) {
				kind = "applied"
			}
		}
		event := gov.Event{Scope: m.Scope, Sequence: seq, ID: "invite-" + ticket.ID, Kind: kind, Actor: "reconciliation", Subject: ticket.ID, At: now, Digest: ticket.Request.Evidence.Key(), InvitationID: id}
		if err = r.Journal.Append(ctx, event); err != nil {
			return err
		}
		seq++
	}
	return nil
}
