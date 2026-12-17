package githubgov

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func TestPublicationModeSafety(t *testing.T) {
	root := strings.Repeat("a", 40)
	scope := gov.Scope{Host: "github.com", Tenant: "org", OwnerID: 1, RepoID: 2, Version: 1}
	for _, tc := range []struct {
		name, path, kind, mode, want string
		truncated                    bool
	}{
		{"new", "other", "blob", "100755", "100644", false},
		{"executable", "run", "blob", "100755", "100755", false},
		{"symlink", "run", "blob", "120000", "", false},
		{"submodule", "run", "commit", "160000", "", false},
		{"folder", "run", "tree", "040000", "", false},
		{"case", "RUN", "blob", "100644", "", false},
		{"partial", "other", "blob", "100644", "", true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			c := Client{Token: func(context.Context, gov.Scope, Role, int64) (string, error) { return "code", nil }, Transport: transport(func(r *http.Request) (*http.Response, error) {
				if r.Method != "GET" || r.URL.Path != "/repositories/2/git/trees/"+root {
					t.Fatal(r.URL)
				}
				w := httptest.NewRecorder()
				json.NewEncoder(w).Encode(gitDirectory{SHA: root, Truncated: &tc.truncated, Tree: []gitEntry{{Path: "run", Type: tc.kind, Mode: tc.mode, SHA: root}}})
				return w.Result(), nil
			})}
			modes, err := c.publicationModes(t.Context(), scope, root, []string{tc.path})
			if (err != nil) != (tc.want == "") || modes[tc.path] != tc.want {
				t.Fatal(err, modes)
			}
		})
	}
}
