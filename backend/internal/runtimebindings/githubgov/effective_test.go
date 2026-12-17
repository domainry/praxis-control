package githubgov

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func TestRuleReadIsolation(t *testing.T) {
	s := gov.Scope{Tenant: "a", Host: "github.com", RepoID: 22, OwnerID: 11, Version: 1}
	for _, scenario := range []string{"read", "verify", "swapped", "duplicate", "wrong-parent", "branch-unavailable"} {
		t.Run(scenario, func(t *testing.T) {
			var mint, checks int
			inv := Inventory{Repository: Repository{ID: 22, FullName: "org/repo", DefaultBranch: "stable/next"}}
			transport := transport(func(req *http.Request) (*http.Response, error) {
				w := httptest.NewRecorder()
				auth := req.Header.Get("Authorization")
				path := req.URL.EscapedPath()
				if req.Method != "GET" || (auth != "Bearer read" && (auth != "Bearer verify" || path != "/repositories/22/rulesets/1" && path != "/repositories/22/rulesets/2")) {
					t.Fatal("unexpected privilege", path)
				}
				if path != "/repositories/22/rules/branches/stable%2Fnext" && req.URL.Query().Get("includes_parents") != "true" {
					t.Fatal("no parent rules")
				}
				switch path {
				case "/repositories/22/rulesets":
					if scenario == "duplicate" {
						fmt.Fprint(w, `[{"id":1},{"id":1}]`)
					} else {
						fmt.Fprint(w, `[{"id":1},{"id":2},{"id":3,"source_type":"Organization"}]`)
					}
				case "/repositories/22/rulesets/1", "/repositories/22/rulesets/2":
					id := path[len(path)-1:]
					name := "Quality"
					if id == "1" {
						name = "Updates"
					}
					extra := ""
					if auth == "Bearer verify" {
						checks++
						extra = `,"bypass_actors":[]`
						if scenario == "swapped" {
							id = "33"
						}
					}
					fmt.Fprintf(w, `{"id":%s,"name":"Praxis / %s","source_type":"Repository","source":"org/repo","enforcement":"active"%s}`, id, name, extra)
				case "/repositories/22/rulesets/3":
					kind := "Organization"
					if scenario == "wrong-parent" {
						kind = "Repository"
					}
					fmt.Fprintf(w, `{"id":3,"name":"Inherited","source_type":"%s","source":"org","enforcement":"active","conditions":{"repository_id":{"repository_ids":[22]}}}`, kind)
				case "/repositories/22/rules/branches/stable%2Fnext":
					if scenario == "branch-unavailable" {
						w.WriteHeader(403)
					} else {
						fmt.Fprint(w, `[{"ruleset_id":3,"ruleset_source":"org","ruleset_source_type":"Organization","type":"deletion"}]`)
					}
				default:
					t.Fatal(path)
				}
				return w.Result(), nil
			})
			c := Client{Transport: transport, Token: func(context.Context, gov.Scope, Role, int64) (string, error) { return "read", nil }}
			if scenario != "read" {
				c.ruleVerifier = func(ctx context.Context, requested gov.Scope) (Client, error) {
					mint++
					if requested != s {
						t.Fatal("scope")
					}
					return Client{Transport: transport, Token: func(context.Context, gov.Scope, Role, int64) (string, error) { return "verify", nil }}, nil
				}
			}
			err := c.readRules(t.Context(), s, &inv)
			if scenario == "verify" || scenario == "read" {
				if err != nil || len(inv.Rules) != 3 || len(inv.Effective) != 1 {
					t.Fatal(inv, err)
				}
				if scenario == "verify" && (mint != 1 || checks != 2) || scenario == "read" && (mint != 0 || checks != 0) {
					t.Fatal(mint, checks)
				}
			} else if err == nil || inv.Effective != nil {
				t.Fatal("accepted invalid inventory", inv)
			}
		})
	}
}

func TestRuleDashboardProjection(t *testing.T) {
	inv := Inventory{Rules: []json.RawMessage{json.RawMessage(`{"id":1,"name":"policy","source_type":"Organization","source":"org","target":"branch","enforcement":"active","bypass_actors":[{"actor_id":555}],"conditions":{"private":"no"}}`)},
		Effective: []EffectiveRule{{ID: 1, Rule: gov.Rule{Type: "pull_request", Parameters: map[string]any{"private": true}}}}}
	inv.redactRuleDetails()
	data, err := json.Marshal(inv)
	if err != nil || strings.Contains(string(data), "private") || strings.Contains(string(data), "bypass_actors") || !strings.Contains(string(data), "Organization") {
		t.Fatal(string(data), err)
	}
}
