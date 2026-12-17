package githubgov

import (
	"context"
	"maps"
	"strconv"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

// Linked projects only active, OAuth-proven identities onto this repository's
// membership list. Configuration pins constrain a link but never prove it.
func (r Registry) Linked(ctx context.Context, m Managed) (Managed, error) {
	if m.eligible == nil {
		return m, nil
	}
	if r.Links == nil {
		return Managed{}, gov.ErrDenied
	}
	links, err := r.activeAccounts(ctx, m.Scope.Tenant)
	if err != nil {
		return Managed{}, err
	}
	return m.withLinks(links), nil
}

// Build the tenant projection once for a list request. Mutations refresh it
// at the write boundary to catch unlink/relink even when the ID did not change.
func (r Registry) activeAccounts(ctx context.Context, tenant string) (map[string]gov.AccountLink, error) {
	if r.Links == nil {
		return nil, gov.ErrDenied
	}
	links, err := r.Links.GitHubLinks(ctx, tenant)
	if err != nil {
		return nil, err
	}
	reserved := map[int64]string{}
	bots := map[int64]bool{}
	for _, entry := range r.Entries {
		bots[entry.CodeBotID] = true
		bots[entry.MergeBotID] = true
		if entry.Scope.Tenant != tenant {
			continue
		}
		for user, pin := range entry.eligible {
			if pin > 0 {
				reserved[pin] = user
			}
		}
	}
	active := map[string]gov.AccountLink{}
	for user, link := range links {
		if link.Active() && link.User == user && link.ID > 0 && !bots[link.ID] && (reserved[link.ID] == "" || reserved[link.ID] == user) {
			active[user] = link
		}
	}
	return active, nil
}

func (m Managed) withLinks(links map[string]gov.AccountLink) Managed {
	if m.eligible == nil {
		return m
	}
	m.Accounts = map[string]int64{}
	m.epochs = map[string]int64{}
	for user, pin := range m.eligible {
		if link, ok := links[user]; ok && (pin == 0 || pin == link.ID) {
			m.Accounts[user] = link.ID
			m.epochs[user] = link.Revision
		}
	}
	return m
}

func (r Registry) unchanged(ctx context.Context, m Managed) bool {
	current, err := r.Linked(ctx, m)
	return err == nil && maps.Equal(current.Accounts, m.Accounts) && maps.Equal(current.epochs, m.epochs)
}

func (r Registry) permittedPair(tenant, user string, id int64) bool {
	for _, entry := range r.Entries {
		if id == entry.CodeBotID || id == entry.MergeBotID {
			return false
		}
		if entry.Scope.Tenant != tenant {
			continue
		}
		for name, pin := range entry.eligible {
			if pin > 0 && (name == user) != (id == pin) {
				return false
			}
		}
	}
	return id > 0
}
func (r Registry) accountApp(tenant, user string) (Managed, bool) {
	for _, m := range r.Entries {
		if _, ok := m.eligible[user]; ok && m.Scope.Tenant == tenant && m.ReviewApp.ClientID != "" {
			return m, true
		}
	}
	return Managed{}, false
}
func (r Registry) Account(ctx context.Context, tenant, user string) (gov.AccountStatus, error) {
	var v gov.AccountStatus
	if r.Links == nil || tenant == "" || user == "" {
		return v, gov.ErrDenied
	}
	m, _ := r.accountApp(tenant, user)
	v.ClientID = m.ReviewApp.ClientID
	links, err := r.Links.GitHubLinks(ctx, tenant)
	if err != nil {
		return v, err
	}
	a := links[user]
	v.Revision = strconv.FormatInt(a.Revision, 10)
	v.Active = a.Active()
	if a.ID > 0 {
		v.ID = strconv.FormatInt(a.ID, 10)
		v.Login = a.Login
	}
	return v, nil
}
func (r Registry) DiscoverAccount(ctx context.Context, tenant, user, code, verifier string) (gov.AccountCandidate, error) {
	var empty gov.AccountCandidate
	if r.Links == nil || tenant == "" || user == "" {
		return empty, gov.ErrDenied
	}
	links, err := r.Links.GitHubLinks(ctx, tenant)
	if err != nil {
		return empty, err
	}
	a := links[user]
	m, ok := r.accountApp(tenant, user)
	if !ok || a.Active() {
		return empty, gov.ErrDenied
	}
	token, err := r.userToken(ctx, m.ReviewApp, code, verifier)
	if err != nil {
		return empty, err
	}
	const lookup Role = "account-lookup"
	api := Client{Transport: r.Transport, Token: func(_ context.Context, s gov.Scope, role Role, _ int64) (string, error) {
		if s != m.Scope || role != lookup {
			return "", gov.ErrDenied
		}
		return token, nil
	}}
	var who User
	if err = api.call(ctx, m.Scope, lookup, 0, "GET", "/user", nil, &who); err != nil || who.Type != "User" || !slugPattern.MatchString(who.Login) || !r.permittedPair(tenant, user, who.ID) || a.ID != 0 && a.ID != who.ID {
		return empty, gov.ErrDenied
	}

	for other, pair := range links {
		if other != user && pair.ID == who.ID {
			return empty, gov.ErrDenied
		}
	}
	return gov.AccountCandidate{ID: strconv.FormatInt(who.ID, 10), Login: who.Login}, nil
}
func (r Registry) ChangeAccount(ctx context.Context, tenant, user, key string, cmd gov.Command, candidate gov.AccountCandidate) (gov.AccountStatus, error) {
	var empty gov.AccountStatus
	if r.Links == nil || tenant == "" || user == "" || key == "" || !cmd.VerifiedUntil.After(time.Now()) || cmd.VerifiedUntil.After(time.Now().Add(2*time.Minute)) {
		return empty, gov.ErrDenied
	}
	links, err := r.Links.GitHubLinks(ctx, tenant)
	if err != nil {
		return empty, err
	}
	a := links[user]
	request := digest([]string{tenant, user, key, cmd.Action, cmd.Revision, candidate.ID, candidate.Login})
	if a.Request == request {
		return r.Account(ctx, tenant, user)
	}
	if cmd.Revision != strconv.FormatInt(a.Revision, 10) {
		return empty, gov.ErrStale
	}
	switch cmd.Action {
	case "link":
		_, allowed := r.accountApp(tenant, user)
		id, err := strconv.ParseInt(candidate.ID, 10, 64)
		if !allowed || a.Active() || err != nil || !slugPattern.MatchString(candidate.Login) || !r.permittedPair(tenant, user, id) || a.ID != 0 && a.ID != id {
			return empty, gov.ErrDenied
		}
		a.ID = id
		a.Login = candidate.Login
	case "unlink":
		if !a.Active() || cmd.Code != "" || cmd.Verifier != "" {
			return empty, gov.ErrDenied
		}
	default:
		return empty, gov.ErrInvalid
	}
	a.User = user
	a.Revision++
	a.At = time.Now().UnixMilli()
	a.Request = request
	if !cmd.VerifiedUntil.After(time.Now()) {
		return empty, gov.ErrDenied
	}
	if err := r.Links.AppendGitHubLink(ctx, tenant, a); err != nil {
		return empty, err
	}
	return r.Account(ctx, tenant, user)
}
