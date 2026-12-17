// Package githubgov evaluates immutable, server-verified GitHub evidence.
// A missing fact never confers a permission.
package githubgov

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"regexp"
	"strings"
	"time"
)

type Action string

const (
	Read    Action = "read"
	Publish Action = "publish"
	Review  Action = "review"
	Merge   Action = "merge"
	Manage  Action = "manage"
)

var (
	ErrDenied  = errors.New("github governance: access denied")
	ErrStale   = errors.New("github governance: stale evidence")
	ErrInvalid = errors.New("github governance: invalid scope")
	sha        = regexp.MustCompile("^[a-f0-9]{40}$")
	task       = regexp.MustCompile("^[a-zA-Z0-9_-]{1,100}$")
)

type Scope struct {
	Tenant                   string
	Host                     string
	OwnerID, RepoID, Version int64
}

func (s Scope) Valid() bool {
	return s.Tenant != "" && s.Host == "github.com" && s.hasRepositoryVersion()
}

type Identity struct {
	Tenant, User string
	GitHubID     int64
}

func (i Identity) valid(s Scope) bool        { return i.Tenant == s.Tenant && i.User != "" && i.GitHubID > 0 }
func (i Identity) conflicts(j Identity) bool { return i.User == j.User || i.GitHubID == j.GitHubID }

type Grant struct {
	Scope  Scope
	User   string
	TeamID int64
	Action Action
	Deny   bool
	Until  time.Time
}
type Access struct {
	Scope            Scope
	Actor            Identity
	Frozen, Verified bool
	Teams            map[int64]bool
	Native           map[Action]bool
	Grants           []Grant
}

func (a Access) Allows(s Scope, op Action, now time.Time) bool {
	if !s.Valid() || s != a.Scope || !a.Actor.valid(s) || !a.hasNativeAccess(op) || now.IsZero() {
		return false
	}
	switch op {
	case Read, Publish, Review, Merge, Manage:
	default:
		return false
	}
	return a.HasGrant(s, op, now)
}

// HasGrant checks configured policy only. It cannot establish native access.
func (a Access) HasGrant(s Scope, op Action, now time.Time) bool {
	allowed := false
	for _, g := range a.Grants {
		if g.Scope != s || g.Action != op || g.expired(now) {
			continue
		}
		if g.appliesTo(a) {
			if g.Deny {
				return false
			}
			allowed = true
		}
	}
	return allowed
}

type Job struct {
	Scope                           Scope
	Initiator                       Identity
	Agent, Workspace, Task, BaseSHA string
	Until                           time.Time
	Operations                      map[Action]bool
}

func (j Job) PublishRef(a Access, agent, workspace, id, base string, files []string, now time.Time) (string, error) {
	if !j.matchesActor(a, agent) || !j.matchesTask(workspace, id) || !j.matchesBase(base) || !j.active(now) || !a.Allows(j.Scope, Publish, now) || !a.Allows(j.Scope, Read, now) || len(files) == 0 {
		return "", ErrDenied
	}
	for _, file := range files {
		for _, part := range strings.Split(strings.ToLower(file), "/") {
			switch part {
			case "", ".", "..", ".github", ".git", "codeowners", ".praxis", ".gitmodules":
				return "", ErrDenied
			}
			if strings.ContainsAny(part, "\\\x00") {
				return "", ErrDenied
			}
		}
	}
	return "refs/heads/praxis/" + id, nil
}

type Evidence struct {
	Policy                                string
	Scope                                 Scope
	Kind                                  string
	Requester                             Identity
	BeneficiaryID, AuthorID, LastPusherID int64
	Number, SourceID                      int64
	Head, Base, Branch, Digest, Snapshot  string
	Expires                               time.Time
}

func (e Evidence) Key() string {
	b, err := json.Marshal(e)
	if err != nil {
		return ""
	}
	sum := sha256.Sum256(b)
	return hex.EncodeToString(sum[:])
}

type Vote struct {
	Key             string
	Reviewer        Access
	Owner, Security bool
	NativeApproval  bool
}

func (e Evidence) Approve(now time.Time, votes []Vote, required int, sensitive bool) error {
	if !e.Scope.Valid() || !e.Requester.valid(e.Scope) || !e.hasFingerprint() || !now.Before(e.Expires) || required < 1 {
		return ErrStale
	}
	op := Manage
	switch e.Kind {
	case "pull":
		if !e.hasPull() || !e.hasCommits() || e.LastPusherID <= 0 {
			return ErrInvalid
		}
		op = Review
	case "access":
		if e.BeneficiaryID <= 0 {
			return ErrInvalid
		}
	case "policy", "unfreeze", "team", "member":
		required = max(required, 2)
	default:
		return ErrInvalid
	}
	if sensitive {
		required = max(required, 2)
	}
	seenUsers := map[string]bool{}
	seenIDs := map[int64]bool{}
	var owners, security []int64
	for _, v := range votes {
		i := v.Reviewer.Actor
		if v.Key != e.Key() || !v.Reviewer.Allows(e.Scope, op, now) || e.excludes(i) || !v.eligible(op) || seenUsers[i.User] || seenIDs[i.GitHubID] {
			continue
		}
		seenUsers[i.User] = true
		seenIDs[i.GitHubID] = true
		if v.Owner {
			owners = append(owners, i.GitHubID)
		}
		if v.Security {
			security = append(security, i.GitHubID)
		}
	}
	if len(seenIDs) < required {
		return ErrDenied
	}
	if sensitive && !IndependentReviewers(owners, security) {
		return ErrDenied
	}
	return nil
}

func (s Scope) hasRepositoryVersion() bool { return s.OwnerID > 0 && s.RepoID > 0 && s.Version > 0 }
func (g Grant) appliesTo(a Access) bool {
	if g.User != "" {
		return g.TeamID == 0 && g.User == a.Actor.User
	}
	return g.TeamID > 0 && a.Teams[g.TeamID]
}
func (j Job) matchesActor(a Access, agent string) bool {
	return j.Initiator == a.Actor && j.Agent != "" && agent == j.Agent
}
func (j Job) matchesTask(workspace, id string) bool {
	if !j.matchesWorkspace(workspace) {
		return false
	}
	return task.MatchString(id) && id == j.Task
}
func (j Job) matchesBase(base string) bool { return sha.MatchString(base) && base == j.BaseSHA }
func (j Job) active(now time.Time) bool    { return now.Before(j.Until) && j.Operations[Publish] }
func (e Evidence) excludes(i Identity) bool {
	if i.conflicts(e.Requester) {
		return true
	}
	return i.GitHubID == e.BeneficiaryID || i.GitHubID == e.AuthorID || i.GitHubID == e.LastPusherID
}
func (v Vote) eligible(op Action) bool { return op != Review || v.NativeApproval }

func (j Job) matchesWorkspace(workspace string) bool {
	return workspace != "" && j.Workspace == workspace
}
func (a Access) hasNativeAccess(op Action) bool { return !a.Frozen && a.Verified && a.Native[op] }
func (e Evidence) hasPull() bool                { return e.Number > 0 && e.SourceID > 0 && e.AuthorID > 0 }
func (e Evidence) hasCommits() bool {
	return e.Branch != "" && sha.MatchString(e.Head) && sha.MatchString(e.Base)
}

func (g Grant) expired(now time.Time) bool { return !g.Until.IsZero() && !now.Before(g.Until) }
func (e Evidence) hasFingerprint() bool    { return e.Digest != "" && e.Snapshot != "" && e.Key() != "" }
