package githubgov

import (
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"testing"
)

func TestIdentityConsistency(t *testing.T) {
	first := Managed{Scope: gov.Scope{Tenant: "t", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}, FullName: "org/one",
		Accounts: map[string]int64{"dev": 4}, Admin: Installation{AppID: 7, InstallationID: 77}, Code: Installation{AppID: 8, InstallationID: 88}, CodeBotID: 80, Merge: Installation{AppID: 9, InstallationID: 99}, MergeBotID: 90}
	next := first
	next.FullName = "ORG/two"
	next.Scope.RepoID++
	if !consistentIdentities([]Managed{first, next}) {
		t.Fatal("same mapping refused")
	}
	for name, change := range map[string]func(*Managed){
		"account swap":      func(m *Managed) { m.Accounts = map[string]int64{"dev": 5} },
		"second human":      func(m *Managed) { m.Accounts = map[string]int64{"another": 4} },
		"bot as human":      func(m *Managed) { m.Accounts = map[string]int64{"service": 80}; m.Code = Installation{} },
		"split tenant":      func(m *Managed) { m.Scope.Tenant = "other" },
		"app role switch":   func(m *Managed) { m.Admin = Installation{AppID: 8, InstallationID: 777}; m.Code = Installation{} },
		"bot swap":          func(m *Managed) { m.CodeBotID = 98 },
		"installation swap": func(m *Managed) { m.Admin.AppID = 77 },
	} {
		t.Run(name, func(t *testing.T) {
			fork := next
			change(&fork)
			if consistentIdentities([]Managed{first, fork}) || consistentIdentities([]Managed{fork, first}) {
				t.Fatal("ambiguous identity")
			}
		})
	}
}
