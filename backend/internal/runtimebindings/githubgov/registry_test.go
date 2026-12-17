package githubgov

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/json"
	"encoding/pem"
	"fmt"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"
)

type transport func(*http.Request) (*http.Response, error)

func (f transport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }
func TestInstallationAndRuntime(t *testing.T) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	path := t.TempDir() + "/app.pem"
	if err = os.WriteFile(path, pem.EncodeToMemory(&pem.Block{Type: "RSA PRIVATE KEY", Bytes: x509.MarshalPKCS1PrivateKey(key)}), 0600); err != nil {
		t.Fatal(err)
	}
	s := gov.Scope{Tenant: "a", Host: "github.com", OwnerID: 11, RepoID: 22, Version: 1}
	m := Managed{Scope: s, FullName: "acme/repo", Admin: Installation{AppID: 7, InstallationID: 4, KeyFile: path}, Accounts: map[string]int64{"dev": 9}, Grants: []gov.Grant{{Scope: s, User: "dev", Action: gov.Read}}}
	data, _ := json.Marshal(configuration{Repositories: []Managed{m}})
	if err = os.WriteFile(path+".json", data, 0600); err != nil {
		t.Fatal(err)
	}
	r, err := Load(path + ".json")
	if err != nil {
		t.Fatal(err)
	}
	r.Links = linkMemory{"dev": {ID: 9, User: "dev", Revision: 1}}
	owner, tokenRepo, user := 11, 22, 9
	calls := 0
	r.Transport = transport(func(req *http.Request) (*http.Response, error) {
		calls++
		if req.URL.Host != "api.github.com" {
			t.Fatal(req.URL)
		}
		w := httptest.NewRecorder()
		auth := req.Header.Get("Authorization")
		if strings.HasPrefix(req.URL.Path, "/app/") {
			if !strings.HasPrefix(auth, "Bearer ey") || strings.Count(auth, ".") != 2 {
				t.Fatal("jwt")
			}
		} else if auth != "Bearer installation" {
			t.Fatal("token")
		}
		switch req.URL.Path {
		case "/app/installations/4":
			fmt.Fprintf(w, `{"id":4,"app_id":7,"account":{"id":%d},"suspended_at":null}`, owner)
		case "/app/installations/4/access_tokens":
			var body struct {
				IDs         []int64 `json:"repository_ids"`
				Permissions map[string]string
			}
			if req.Method != "POST" || json.NewDecoder(req.Body).Decode(&body) != nil || len(body.IDs) != 1 || body.IDs[0] != 22 || len(body.Permissions) != 2 || body.Permissions["administration"] != "read" || body.Permissions["pull_requests"] != "read" {
				t.Fatal(body)
			}
			fmt.Fprintf(w, `{"token":"installation","expires_at":"%s","repositories":[{"id":%d}],"permissions":{"administration":"read","pull_requests":"read","metadata":"read"}}`, time.Now().Add(time.Hour).Format(time.RFC3339), tokenRepo)
		case "/repositories/22":
			fmt.Fprint(w, `{"id":22,"owner":{"id":11,"type":"User"},"full_name":"acme/repo","default_branch":"main"}`)
		case "/repositories/22/collaborators":
			fmt.Fprintf(w, `[{"id":%d,"type":"User","permissions":{"pull":true,"push":true}}]`, user)
		case "/repositories/22/rulesets":
			w.WriteHeader(403)
		case "/repositories/22/pulls":
			fmt.Fprint(w, "[]")
		default:
			t.Fatal(req.URL)
		}
		return w.Result(), nil
	})
	ctx := t.Context()
	linked := r.Links
	r.Links = linkMemory{}
	if r.Authorize(ctx, "a", "dev", "https://github.com", "acme/repo", "fetch") == nil || calls != 0 {
		t.Fatal("pin used before account proof")
	}
	r.Links = linked
	if err := r.Authorize(ctx, "a", "dev", "https://github.com", "ACME/Repo.git", "fetch"); err != nil {
		t.Fatal(err)
	}
	r.Links = linkMemory{"dev": {ID: 9, User: "dev", Revision: 2}}
	if r.Authorize(ctx, "a", "dev", "https://github.com", "acme/repo", "fetch") == nil {
		t.Fatal("unlinked user authorized")
	}
	r.Links = linked
	start := calls
	for _, input := range [][3]string{{"a", "dev", "push"}, {"b", "dev", "fetch"}, {"a", "other", "fetch"}} {
		if r.Authorize(ctx, input[0], input[1], "https://github.com", "acme/repo", input[2]) == nil {
			t.Fatal(input)
		}
	}
	if calls != start {
		t.Fatal("unexpected token issuance")
	}
	rows, _ := r.Dashboard(ctx, "b", 22)
	if len(rows.([]Summary)) != 0 {
		t.Fatal("tenant leak")
	}
	rows, _ = r.Dashboard(ctx, "a", 22)
	item := rows.([]Summary)[0]
	if item.Status != "forbidden" || len(item.Inventory.People) != 1 || item.Pulls == nil || item.Inventory.Rules != nil {
		t.Fatal(item)
	}
	r.Entries[0].Grants = append(r.Entries[0].Grants, gov.Grant{Scope: s, User: "dev", Action: gov.Merge})
	for _, selected := range []int64{0, 22} {
		for _, visible := range []bool{true, false} {
			user = 9
			if !visible {
				user = 10
			}
			data, err := r.View(ctx, "a", "dev", selected, false)
			if err != nil || (len(data.([]Summary)) == 1) != visible {
				t.Fatalf("visibility %v: %v %v", visible, data, err)
			}
		}
	}
	user = 9
	for _, ptr := range []*int{&user, &tokenRepo, &owner} {
		*ptr++
		if r.Authorize(ctx, "a", "dev", "https://github.com", "acme/repo", "fetch") == nil {
			t.Fatal("stale scope")
		}
		*ptr--
	}
}
