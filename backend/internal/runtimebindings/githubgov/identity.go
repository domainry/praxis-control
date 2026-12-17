package githubgov

import "strings"

// Registry scopes are all on github.com. A repository cannot redefine who
// the same human, organization or App represents elsewhere in the registry.
func consistentIdentities(entries []Managed) bool {
	type member struct{ tenant, user string }
	type account struct {
		tenant string
		id     int64
	}
	type appIdentity struct {
		role Role
		bot  int64
	}
	type installation struct{ owner, app int64 }
	type owner struct{ tenant, name string }
	owners := map[int64]owner{}
	byMember := map[member]int64{}
	byAccount := map[account]string{}
	apps := map[int64]appIdentity{}
	installs := map[int64]installation{}
	bots := map[int64]int64{}
	humans := map[int64]bool{}
	clients := map[string]ReviewApp{}
	for _, m := range entries {
		tenant := m.Scope.Tenant
		name, _, _ := strings.Cut(m.FullName, "/")
		if !bind(owners, m.Scope.OwnerID, owner{tenant, strings.ToLower(name)}) {
			return false
		}
		if m.ReviewApp.ClientID != "" && (!bind(clients, tenant, m.ReviewApp) || m.ReviewApp.ClientSecretFile == "" || m.ReviewApp.Callback == "") {
			return false
		}
		for u, id := range m.Accounts {
			if !bind(byMember, member{tenant, u}, id) {
				return false
			}
			if id == 0 {
				continue
			}
			if bots[id] != 0 || !bind(byAccount, account{tenant, id}, u) {
				return false
			}
			humans[id] = true
		}
		for _, item := range []struct {
			app      Installation
			identity appIdentity
		}{
			{m.Admin, appIdentity{Governance, 0}},
			{m.Code, appIdentity{Code, m.CodeBotID}},
			{m.Merge, appIdentity{Merger, m.MergeBotID}},
		} {
			app, id := item.app, item.identity
			if app.AppID == 0 {
				continue
			}
			if !bind(apps, app.AppID, id) || !bind(installs, app.InstallationID, installation{m.Scope.OwnerID, app.AppID}) {
				return false
			}
			if id.bot > 0 && (humans[id.bot] || !bind(bots, id.bot, app.AppID)) {
				return false
			}
		}
	}
	return true
}

func bind[K, V comparable](index map[K]V, key K, value V) bool {
	if old, ok := index[key]; ok {
		return old == value
	}
	index[key] = value
	return true
}
