package githubgov

import "context"

// AccountLink is an immutable transition. Even revisions disable access but
// keep the pair reserved so a new login cannot inherit past grants or votes.
type AccountLink struct {
	User     string
	ID       int64
	Login    string
	Revision int64
	At       int64
	Request  string
}

func (a AccountLink) Active() bool { return a.Revision%2 == 1 }

type AccountStore interface {
	GitHubLinks(context.Context, string) (map[string]AccountLink, error)
	AppendGitHubLink(context.Context, string, AccountLink) error
}

type AccountStatus struct {
	ClientID string
	ID       string
	Login    string
	Revision string
	Active   bool
}

type AccountCandidate struct {
	ID    string `json:"github_id,omitempty"`
	Login string `json:"github_login,omitempty"`
}
