package githubgov

import (
	"regexp"
	"slices"
	"strings"
)

type Check struct {
	Context string `json:"context"`
	AppID   int64  `json:"integration_id"`
}
type Protection struct {
	SensitivePaths []string
	Branches       []string
	Reviews        int
	CI             []Check
	Signed, Linear bool
}
type Rule struct {
	Type       string         `json:"type"`
	Parameters map[string]any `json:"parameters,omitempty"`
}
type Bypass struct {
	Type string `json:"actor_type"`
	ID   int64  `json:"actor_id"`
	Mode string `json:"bypass_mode"`
}
type Ruleset struct {
	Name        string                         `json:"name"`
	Target      string                         `json:"target"`
	Enforcement string                         `json:"enforcement"`
	Conditions  map[string]map[string][]string `json:"conditions"`
	Bypass      []Bypass                       `json:"bypass_actors"`
	Rules       []Rule                         `json:"rules"`
}

const ApprovalCheck = "Praxis / Approval"

var branchPattern = regexp.MustCompile("^[A-Za-z0-9_][-A-Za-z0-9_./*]{0,199}$")

func (p Protection) Rulesets(mergeApp int64) ([]Ruleset, error) {
	if !p.validSensitivePaths() {
		return nil, ErrInvalid
	}
	if mergeApp <= 0 || !p.validReviews() || len(p.CI) == 0 {
		return nil, ErrInvalid
	}
	refs := []string{"~DEFAULT_BRANCH"}
	for _, b := range p.Branches {
		if !branchName(b).valid() || slices.Contains(refs, "refs/heads/"+b) {
			return nil, ErrInvalid
		}
		refs = append(refs, "refs/heads/"+b)
	}
	checks := []Check{{ApprovalCheck, mergeApp}}
	seen := map[string]bool{ApprovalCheck: true}
	for _, c := range p.CI {
		if !c.trusted(mergeApp) || seen[c.Context] {
			return nil, ErrInvalid
		}
		checks = append(checks, c)
		seen[c.Context] = true
	}
	newSet := func(name string) Ruleset {
		return Ruleset{Name: "Praxis / " + name, Target: "branch", Enforcement: "active", Conditions: map[string]map[string][]string{"ref_name": {"include": slices.Clone(refs), "exclude": {}}}, Bypass: []Bypass{}}
	}
	gate := newSet("Updates")
	gate.Rules = []Rule{{Type: "update", Parameters: map[string]any{"update_allows_fetch_and_merge": false}}}
	gate.Bypass = []Bypass{{"Integration", mergeApp, "pull_request"}}
	quality := newSet("Quality")
	quality.Rules = []Rule{
		{Type: "deletion"}, {Type: "non_fast_forward"},
		{"pull_request", map[string]any{"allowed_merge_methods": []string{"squash"}, "required_approving_review_count": p.Reviews, "dismiss_stale_reviews_on_push": true, "require_code_owner_review": true, "require_last_push_approval": true, "required_review_thread_resolution": true}},
		{"required_status_checks", map[string]any{"do_not_enforce_on_create": false, "strict_required_status_checks_policy": true, "required_status_checks": checks}},
	}
	if p.Signed {
		quality.Rules = append(quality.Rules, Rule{Type: "required_signatures"})
	}
	if p.Linear {
		quality.Rules = append(quality.Rules, Rule{Type: "required_linear_history"})
	}
	return []Ruleset{gate, quality}, nil
}

type branchName string

func (b branchName) valid() bool {
	return branchPattern.MatchString(string(b)) && b.safeSegments() && b.relative()
}
func (b branchName) safeSegments() bool {
	return !strings.Contains(string(b), "..") && !strings.Contains(string(b), "//")
}
func (b branchName) relative() bool {
	return !strings.HasSuffix(string(b), "/") && !strings.HasPrefix(string(b), "refs/")
}
func (c Check) trusted(mergeApp int64) bool {
	return c.AppID > 0 && c.AppID != mergeApp && strings.TrimSpace(c.Context) != ""
}
func (p Protection) validReviews() bool { return p.Reviews >= 1 && p.Reviews <= 6 }
