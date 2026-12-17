package githubgov

import (
	"context"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type linkMemory map[string]gov.AccountLink

func (l linkMemory) GitHubLinks(context.Context, string) (map[string]gov.AccountLink, error) {
	return l, nil
}
func (l linkMemory) AppendGitHubLink(_ context.Context, _ string, v gov.AccountLink) error {
	l[v.User] = v
	return nil
}

func TestPersonalAccount(t *testing.T) {
	ctx := t.Context()
	path := t.TempDir() + "/secret"
	if err := os.WriteFile(path, []byte("client-secret"), 0600); err != nil {
		t.Fatal(err)
	}
	m := Managed{Scope: gov.Scope{Tenant: "t", Host: "github.com", OwnerID: 1, RepoID: 2, Version: 1}, ReviewApp: ReviewApp{ClientID: "test", ClientSecretFile: path, Callback: "https://test.example/"}, eligible: map[string]int64{"dev": 0, "admin": 42}}
	body := `{"id":42,"type":"User","login":"admin"}`
	r := Registry{Entries: []Managed{m}, Links: linkMemory{}, Transport: transport(func(req *http.Request) (*http.Response, error) {
		w := httptest.NewRecorder()
		switch req.URL.Host + req.URL.Path {
		case "github.com/login/oauth/access_token":
			if req.Method != "POST" || req.FormValue("client_id") != "test" || req.FormValue("code_verifier") != strings.Repeat("x", 43) {
				t.Fatal("bad exchange")
			}
			w.Write([]byte(`{"access_token":"ghu_private","token_type":"bearer"}`))
		case "api.github.com/user":
			if req.Header.Get("Authorization") != "Bearer ghu_private" || req.Method != "GET" {
				t.Fatal("identity lookup")
			}
			w.Write([]byte(body))
		default:
			t.Fatal(req.URL)
		}
		return w.Result(), nil
	})}
	cmd := gov.Command{Action: "link", Code: "testcode", Verifier: strings.Repeat("x", 43), Revision: "0", VerifiedUntil: time.Now().Add(time.Minute)}
	try := func() (gov.AccountStatus, error) {
		verified, err := r.DiscoverAccount(ctx, "t", "dev", cmd.Code, cmd.Verifier)
		if err != nil {
			return gov.AccountStatus{}, err
		}
		return r.ChangeAccount(ctx, "t", "dev", "one", cmd, verified)
	}
	if _, err := try(); err == nil {
		t.Fatal("reserved by admin")
	}
	body = `{"id":12,"type":"Bot","login":"service"}`
	if _, err := try(); err == nil {
		t.Fatal("bot linked")
	}
	body = `{"id":12,"type":"User","login":"devlogin"}`
	if _, err := r.DiscoverAccount(ctx, "other", "dev", cmd.Code, cmd.Verifier); err == nil {
		t.Fatal("wrong tenant")
	}
	a, err := try()
	if err != nil || a.ID != "12" || !a.Active || a.Revision != "1" {
		t.Fatal(a, err)
	}
	if _, err := r.ChangeAccount(ctx, "t", "dev", "one", cmd, gov.AccountCandidate{ID: "12", Login: "devlogin"}); err != nil {
		t.Fatal("replay", err)
	}
	linked, err := r.Linked(ctx, m)
	if err != nil || linked.Accounts["dev"] != 12 || linked.Accounts["admin"] != 0 || len(linked.Grants) != 0 {
		t.Fatal(linked, err)
	}
	a, err = r.ChangeAccount(ctx, "t", "dev", "two", gov.Command{Action: "unlink", Revision: "1", VerifiedUntil: cmd.VerifiedUntil}, gov.AccountCandidate{})
	if err != nil || a.Active || r.unchanged(ctx, linked) {
		t.Fatal(a, err)
	}
	cmd.Revision = "2"
	body = `{"id":99,"type":"User","login":"devlogin"}`
	if _, err := try(); err == nil {
		t.Fatal("login takeover")
	}
	body = `{"id":12,"type":"User","login":"renamed"}`
	a, err = try()
	if err != nil || a.Login != "renamed" || r.unchanged(ctx, linked) {
		t.Fatal(a, err)
	}
}
