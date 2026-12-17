package githubgov

import (
	"encoding/json"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"strings"
	"testing"
	"time"
)

func TestGraphPermissionSources(t *testing.T) {
	m := Managed{FullName: "org/repo", Scope: gov.Scope{OwnerID: 11, RepoID: 22}}
	target := AccessReport{Member: 4, Login: "dev"}
	const sample = `{"data":{"repository":{"databaseId":22,"nameWithOwner":"org/repo","owner":{"databaseId":11,"login":"org"},"collaborators":{"totalCount":1,"edges":[{"node":{"databaseId":4,"login":"dev"},"permissionSources":[
 {"organization":{"databaseId":11},"permission":"WRITE","roleName":"custom","source":{"kind":"Team","organization":{"databaseId":11},"databaseId":88,"slug":"devs"}},
 {"organization":{"databaseId":11},"permission":"READ","source":{"kind":"Organization","databaseId":11,"login":"org"}},
 {"organization":{"databaseId":11},"permission":"ADMIN","source":{"kind":"Repository","databaseId":22,"nameWithOwner":"org/repo"}}
 ]}]}}}}`
	var r sourceResponse
	if err := json.Unmarshal([]byte(sample), &r); err != nil {
		t.Fatal(err)
	}
	if got := r.verified(m, target); len(got) != 3 || got[0].RoleName != "custom" || got[1].Name != "org" || got[2].ID != 22 {
		t.Fatal(got)
	}
	for _, change := range [][2]string{{"devs", "bad/path"}, {"org/repo", "org/renamed"}, {"Team", "EnterpriseTeam"}, {":11", ":12"}, {":4", ":6"}, {"dev", "other"}, {`"data":`, `"errors":[{}],"data":`}, {`"totalCount":1`, `"totalCount":2`}} {
		var invalid sourceResponse
		if json.Unmarshal([]byte(strings.Replace(sample, change[0], change[1], 1)), &invalid) != nil || invalid.verified(m, target) != nil {
			t.Fatal(change)
		}
	}
}

func TestReadRemovalPreview(t *testing.T) {
	s := gov.Scope{Tenant: "t", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}
	a := gov.Access{Scope: s, Actor: gov.Identity{Tenant: "t", User: "dev", GitHubID: 4}, Verified: true, Teams: map[int64]bool{88: true}, Native: map[gov.Action]bool{gov.Read: true}, Grants: []gov.Grant{
		{Scope: s, Action: gov.Read, User: "dev"}, {Scope: s, Action: gov.Read, TeamID: 88}, {Scope: s, Action: gov.Read, User: "other"},
	}}
	out := AccessReport{User: "dev"}
	out.local(a, 1, time.Now())
	if len(out.Grants) != 2 || out.Grants[0].Origin != "config" || out.Grants[1].Origin != "team" || !out.Grants[0].ReadWithout || !out.Grants[1].ReadWithout {
		t.Fatal(out)
	}
	a.Grants = append(a.Grants, gov.Grant{Scope: s, Action: gov.Read, User: "dev", Deny: true})
	out = AccessReport{User: "dev"}
	out.local(a, 1, time.Now())
	if len(out.Allowed) != 0 || out.Grants[0].ReadWithout || !out.Grants[2].ReadWithout {
		t.Fatal(out)
	}
}
