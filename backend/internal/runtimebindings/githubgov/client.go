// Package githubgov implements narrowly scoped GitHub operations. Tokens are
// acquired per operation and must never be returned by a management handler.
package githubgov

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type Role string

const (
	Governance Role = "governance"
	Code       Role = "code"
	Merger     Role = "merge"
	Human      Role = "user"
)

type Credential func(context.Context, gov.Scope, Role, int64) (string, error)
type Client struct {
	gate         *rateGate
	ruleVerifier func(context.Context, gov.Scope) (Client, error)
	Token        Credential
	Transport    http.RoundTripper
}
type Failure struct {
	Status       int
	RequestID    string
	RetryAt      time.Time
	PlanRequired bool
}

func (f *Failure) Error() string {
	return fmt.Sprintf("github HTTP %d (request %s)", f.Status, f.RequestID)
}
func (c Client) call(ctx context.Context, s gov.Scope, r Role, user int64, method, path string, body, out any) error {
	if !s.Valid() || c.Token == nil || (r == Human) != (user > 0) {
		return gov.ErrInvalid
	}
	if err := c.gate.blocked(time.Now()); err != nil {
		return err
	}
	token, err := c.Token(ctx, s, r, user)
	if err != nil || token == "" {
		return gov.ErrDenied
	}
	var payload []byte
	if body != nil {
		payload, err = json.Marshal(body)
		if err != nil {
			return err
		}
	}
	req, err := http.NewRequestWithContext(ctx, method, "https://api.github.com"+path, bytes.NewReader(payload))
	if err != nil {
		return err
	}
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("X-GitHub-Api-Version", "2022-11-28")
	h := http.Client{Timeout: 15 * time.Second, Transport: c.Transport, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := h.Do(req)
	if err != nil {
		return errors.New("github response unavailable")
	}
	defer res.Body.Close()
	if err := c.gate.response(res, time.Now()); err != nil {
		return err
	}
	if out == nil {
		return nil
	}
	data, err := io.ReadAll(io.LimitReader(res.Body, 8<<20))
	if err != nil || json.Unmarshal(data, out) != nil {
		return errors.New("invalid github response")
	}
	return nil
}
func repo(s gov.Scope) string { return "/repositories/" + strconv.FormatInt(s.RepoID, 10) }

type User struct {
	ID          int64
	Login, Type string
}
type Repository struct {
	AllowSquash        *bool `json:"allow_squash_merge"`
	ID                 int64
	Owner              User
	FullName           string `json:"full_name"`
	DefaultBranch      string `json:"default_branch"`
	Archived, Disabled bool
}

func (c Client) Inspect(ctx context.Context, s gov.Scope) (Repository, error) {
	var result Repository
	err := c.call(ctx, s, Governance, 0, "GET", repo(s), nil, &result)
	if err != nil {
		return Repository{}, err
	}
	if result.ID != s.RepoID || result.Owner.ID != s.OwnerID || result.Disabled || result.Archived || result.DefaultBranch == "" {
		return Repository{}, gov.ErrStale
	}
	return result, nil
}
func list[T any](ctx context.Context, c Client, s gov.Scope, r Role, path string) ([]T, error) {
	all := []T{}
	sep := "?"
	if strings.Contains(path, "?") {
		sep = "&"
	}
	for page := 1; page <= 100; page++ {
		var items []T
		if err := c.call(ctx, s, r, 0, "GET", path+sep+"per_page=100&page="+strconv.Itoa(page), nil, &items); err != nil {
			return nil, err
		}
		if items == nil {
			return nil, gov.ErrStale
		}
		all = append(all, items...)
		if len(items) < 100 {
			return all, nil
		}
	}
	return nil, gov.ErrStale
}

type Collaborator struct {
	User
	Role        string `json:"role_name"`
	Permissions map[string]bool
}
type Team struct {
	ID                     int64
	Slug, Name, Permission string
}
type Inventory struct {
	Effective  []EffectiveRule
	Repository Repository
	People     []Collaborator
	Teams      []Team
	Rules      []json.RawMessage
}

func (c Client) Inventory(ctx context.Context, s gov.Scope) (Inventory, error) {
	var result Inventory
	var err error
	result.Repository, err = c.Inspect(ctx, s)
	if err != nil {
		return result, err
	}
	result.People, err = list[Collaborator](ctx, c, s, Governance, repo(s)+"/collaborators")
	if err != nil {
		return result, err
	}
	if result.Repository.Owner.Type == "Organization" {
		result.Teams, err = list[Team](ctx, c, s, Governance, repo(s)+"/teams")
		if err != nil {
			return result, err
		}
	}
	err = c.readRules(ctx, s, &result)
	return result, err
}
