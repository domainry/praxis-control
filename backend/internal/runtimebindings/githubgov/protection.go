package githubgov

import (
	"context"
	"encoding/json"
	"slices"
	"strconv"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type Plan struct {
	Repairs                []gov.RuleRepair `json:",omitempty"`
	MergeBlock             string
	HiddenBypass, Inactive []string
	Protection             *gov.Protection
	Missing                []string
	Conflicts              []string
	Sets                   []gov.Ruleset
	Fingerprint            string
	Current                bool
	Conflict               bool
}
type remoteSet struct {
	gov.Ruleset
	ID         int64
	Source     string
	SourceType string `json:"source_type"`
}

func (m Managed) plan(inv Inventory) (*Plan, error) {
	if m.Protection == nil || m.MergeAppID <= 0 || m.MergeAppID == m.Admin.AppID || inv.Rules == nil || inv.Effective == nil || inv.Repository.DefaultBranch == "" || inv.Repository.ID != m.Scope.RepoID || inv.Repository.Owner.ID != m.Scope.OwnerID || !strings.EqualFold(inv.Repository.FullName, m.FullName) {
		return nil, gov.ErrInvalid
	}
	sets, err := m.Protection.Rulesets(m.MergeAppID)
	if err != nil {
		return nil, err
	}
	plan := Plan{Protection: m.Protection, Sets: sets, Fingerprint: digest([]any{m.Scope, m.Template, m.Protection, m.OwnerReviewers, m.SecurityReviewers, m.OwnerTeam, m.SecurityTeam, inv.Repository, sets, inv.Rules, inv.Effective})}
	found := map[string]bool{}
	for _, raw := range inv.Rules {
		var meta ruleMeta
		if json.Unmarshal(raw, &meta) != nil || meta.ID <= 0 || meta.Name == "" {
			return nil, gov.ErrInvalid
		}
		for _, want := range sets {
			if meta.Name != want.Name {
				continue
			}
			var remote remoteSet
			switch {
			case found[want.Name] || meta.SourceType != "Repository" || !strings.EqualFold(meta.Source, m.FullName):
				plan.Conflicts = append(plan.Conflicts, want.Name)
			case meta.Bypass == nil:
				plan.HiddenBypass = append(plan.HiddenBypass, want.Name)
			case json.Unmarshal(raw, &remote) != nil || !sameRules(want, remote.Ruleset):
				plan.Conflicts = append(plan.Conflicts, want.Name)
			case !inv.coversDefault(meta.ID, want):
				plan.Inactive = append(plan.Inactive, want.Name)
			}
			found[want.Name] = true
		}
	}
	for _, set := range sets {
		if !found[set.Name] {
			plan.Missing = append(plan.Missing, set.Name)
		}
	}
	plan.MergeBlock = inv.mergeBlock()
	plan.Conflict = plan.MergeBlock != "" || len(plan.Conflicts)+len(plan.HiddenBypass)+len(plan.Inactive) > 0
	plan.Current = len(found) == len(sets) && !plan.Conflict
	return &plan, nil
}
func sameRules(want, got gov.Ruleset) bool {
	if got.Bypass == nil {
		return false
	}
	if !sameRuleList(want.Rules, got.Rules) {
		return false
	}
	want.Rules, got.Rules = nil, nil
	return digest(want) == digest(got)
}
func sameRuleList(want, got []gov.Rule) bool {
	if len(want) != len(got) {
		return false
	}
	rules := map[string]string{}
	for _, r := range got {
		rules[r.Type] = digest(r)
	}
	for _, r := range want {
		if rules[r.Type] != digest(r) {
			return false
		}
	}
	return true
}
func (r Registry) publishRules(ctx context.Context, m Managed, expected string, result *gov.Event) error {
	api, err := m.Admin.scoped(ctx, m.Scope, Governance, r.Transport, map[string]string{"administration": "write", "pull_requests": "read"})
	if err != nil {
		return err
	}
	reader, err := r.reader(ctx, m)
	if err != nil {
		return err
	}
	inv, err := reader.Inventory(ctx, m.Scope)
	if err != nil {
		return err
	}
	events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
	if err != nil {
		return err
	}
	state := gov.Project(m.Scope, events, time.Now())
	plan, err := m.protectionPreview(inv, state)
	if err != nil || state.Frozen || !plan.canPublish() || plan.Fingerprint != expected {
		return gov.ErrStale
	}
	for _, set := range plan.Sets {
		var repair gov.RuleRepair
		for _, candidate := range plan.Repairs {
			if candidate.Name == set.Name {
				repair = candidate
			}
		}
		create := slices.Contains(plan.Missing, set.Name)
		if !create && repair.ID == 0 {
			continue
		}
		path := repo(m.Scope) + "/rulesets"
		method := "POST"
		var body any = set
		if !create {
			path += "/" + strconv.FormatInt(repair.ID, 10)
			var current remoteSet
			if err := api.call(ctx, m.Scope, Governance, 0, "GET", path, nil, &current); err != nil {
				return err
			}
			if !unchangedRule(inv, repair.ID, current) {
				return gov.ErrStale
			}
			method = "PUT"
			body = repairFields(set, repair.Changes)
		}
		latest, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
		if err != nil || gov.Project(m.Scope, latest, time.Now()).Frozen || !r.unchanged(ctx, m) {
			return gov.ErrStale
		}
		var written remoteSet
		if err := api.call(ctx, m.Scope, Governance, 0, method, path, body, &written); err != nil {
			return err
		}
		if written.ID <= 0 || !create && written.ID != repair.ID {
			return gov.ErrStale
		}
		if create {
			path += "/" + strconv.FormatInt(written.ID, 10)
		}
		var confirmed remoteSet
		if err := api.call(ctx, m.Scope, Governance, 0, "GET", path, nil, &confirmed); err != nil {
			return err
		}
		if confirmed.ID != written.ID || confirmed.SourceType != "Repository" || !strings.EqualFold(confirmed.Source, m.FullName) || !sameRules(set, confirmed.Ruleset) {
			return gov.ErrStale
		}
		if create {
			result.CreatedRules = append(result.CreatedRules, gov.RuleReceipt{ID: confirmed.ID, Name: set.Name, PolicyHash: digest(set)})
		}
	}
	inv, err = api.Inventory(ctx, m.Scope)
	if err != nil {
		return err
	}
	final, err := m.plan(inv)
	if err != nil || !final.Current {
		return gov.ErrStale
	}
	return nil
}
