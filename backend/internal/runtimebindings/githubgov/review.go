package githubgov

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type ReviewApp struct {
	ClientID, ClientSecretFile, Callback string
}

var codePattern = regexp.MustCompile("^[A-Za-z0-9_-]{8,128}$")
var verifierPattern = regexp.MustCompile("^[A-Za-z0-9_-]{43}$")

func (r Registry) human(ctx context.Context, m Managed, actor string, cmd gov.Command) (Client, error) {
	app := m.ReviewApp
	id := m.Accounts[actor]
	if id <= 0 {
		return Client{}, gov.ErrDenied
	}
	token, err := r.userToken(ctx, app, cmd.Code, cmd.Verifier)
	if err != nil {
		return Client{}, err
	}
	api := Client{Transport: r.Transport, Token: func(_ context.Context, s gov.Scope, role Role, user int64) (string, error) {
		if role != Human || s != m.Scope || user != id {
			return "", gov.ErrDenied
		}
		return token, nil
	}}
	var who User
	if err = api.call(ctx, m.Scope, Human, id, "GET", "/user", nil, &who); err != nil || who.ID != id || who.Type != "User" {
		return Client{}, gov.ErrDenied
	}
	return api, nil
}

func (r Registry) review(ctx context.Context, m Managed, e gov.Event, cmd gov.Command) (int64, error) {
	proof := e.Change.Evidence
	api, err := r.human(ctx, m, e.Actor, cmd)
	if err != nil {
		return 0, err
	}
	reader, err := r.reader(ctx, m)
	if err != nil {
		return 0, err
	}
	x, err := reader.pullSnapshot(ctx, m, proof.Number)
	if err != nil {
		return 0, err
	}
	if !r.unchanged(ctx, m) || x.fingerprint(m) != proof.Snapshot || !m.access(e.Actor, x.Inventory.People).Allows(m.Scope, gov.Review, time.Now()) {
		return 0, gov.ErrStale
	}
	events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
	if err != nil || !x.independent(m, events, e.Actor) || int64(len(events)) != e.Sequence || gov.Project(m.Scope, events, time.Now()).Frozen {
		return 0, gov.ErrStale
	}
	action, state := "APPROVE", "APPROVED"
	if cmd.Action == "changes" {
		action, state = "REQUEST_CHANGES", "CHANGES_REQUESTED"
	}
	id := m.Accounts[e.Actor]
	path := pullPath(m.Scope, proof.Number) + "/reviews"
	var response nativeReview
	err = api.call(ctx, m.Scope, Human, id, "POST", path, map[string]string{"commit_id": proof.Head, "body": cmd.Reason, "event": action}, &response)
	if err != nil || response.ID <= 0 || response.State != state || response.User.ID != id || response.Commit != proof.Head {
		return 0, gov.ErrStale
	}
	confirmed, err := reader.pullSnapshot(ctx, m, proof.Number)
	if err != nil || !confirmed.independent(m, events, e.Actor) || confirmed.policy(m) != proof.Policy || confirmed.Pull.Head.SHA != proof.Head || confirmed.Pull.Base.SHA != proof.Base || digest(confirmed.Files) != proof.Digest {
		return 0, gov.ErrStale
	}
	for _, review := range confirmed.Reviews {
		if review == response {
			return review.ID, nil
		}
	}
	return 0, gov.ErrStale
}

func (r Registry) userToken(ctx context.Context, app ReviewApp, code, verifier string) (string, error) {
	if app.ClientID == "" || app.Callback == "" || !codePattern.MatchString(code) || !verifierPattern.MatchString(verifier) {
		return "", gov.ErrDenied
	}
	secret, err := os.ReadFile(app.ClientSecretFile)
	if err != nil {
		return "", gov.ErrDenied
	}
	form := url.Values{"client_id": {app.ClientID}, "client_secret": {strings.TrimSpace(string(secret))}, "redirect_uri": {app.Callback}, "code": {code}, "code_verifier": {verifier}}
	req, err := http.NewRequestWithContext(ctx, "POST", "https://github.com/login/oauth/access_token", strings.NewReader(form.Encode()))
	if err != nil {
		return "", gov.ErrInvalid
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	req.Header.Set("Accept", "application/json")
	h := http.Client{Transport: r.Transport, Timeout: 10 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := h.Do(req)
	if err != nil {
		return "", gov.ErrDenied
	}
	defer res.Body.Close()
	var result struct {
		Token string `json:"access_token"`
		Type  string `json:"token_type"`
		Scope string
	}
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 16384)).Decode(&result) != nil || !strings.EqualFold(result.Type, "bearer") || !strings.HasPrefix(result.Token, "ghu_") || result.Scope != "" {
		return "", gov.ErrDenied
	}
	return result.Token, nil
}
