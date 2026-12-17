package githubgov

import (
	"context"
	"encoding/json"
	"net/url"
	"slices"
	"strconv"
	"strings"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

// Read only the shared metadata until a set is identified as ours. Parent
// rulesets may have organization-specific conditions (numbers and objects).
type ruleMeta struct {
	ID                        int64
	Name, Source, Enforcement string
	SourceType                string       `json:"source_type"`
	Bypass                    []gov.Bypass `json:"bypass_actors"`
}

type EffectiveRule struct {
	gov.Rule
	ID         int64  `json:"ruleset_id"`
	Source     string `json:"ruleset_source"`
	SourceType string `json:"ruleset_source_type"`
}

func (c Client) readRules(ctx context.Context, s gov.Scope, inv *Inventory) error {
	path := repo(s) + "/rulesets"
	rows, err := list[ruleMeta](ctx, c, s, Governance, path+"?includes_parents=true")
	if err != nil {
		return err
	}
	seen := map[int64]bool{}
	details := make([]json.RawMessage, 0, len(rows))
	var privileged Client
	for _, row := range rows {
		if row.ID <= 0 || seen[row.ID] {
			return gov.ErrStale
		}
		seen[row.ID] = true
		endpoint := path + "/" + strconv.FormatInt(row.ID, 10) + "?includes_parents=true"
		var raw json.RawMessage
		if err = c.call(ctx, s, Governance, 0, "GET", endpoint, nil, &raw); err != nil {
			return err
		}
		var meta ruleMeta
		if json.Unmarshal(raw, &meta) != nil || meta.ID != row.ID || meta.Name == "" || meta.SourceType == "" || meta.Source == "" || meta.Enforcement == "" || row.Name != "" && row.Name != meta.Name || row.SourceType != "" && row.SourceType != meta.SourceType || row.Source != "" && !strings.EqualFold(row.Source, meta.Source) {
			return gov.ErrStale
		}
		if c.ruleVerifier != nil && meta.Bypass == nil && meta.SourceType == "Repository" && strings.EqualFold(meta.Source, inv.Repository.FullName) && (meta.Name == "Praxis / Quality" || meta.Name == "Praxis / Updates") {
			// This short-lived client is local to the two GETs. Never replace the
			// general reader or use this token for inherited or third-party rules.
			if privileged.Token == nil {
				privileged, err = c.ruleVerifier(ctx, s)
				if err != nil {
					return err
				}
			}
			if err = privileged.call(ctx, s, Governance, 0, "GET", endpoint, nil, &raw); err != nil {
				return err
			}
			var checked ruleMeta
			if json.Unmarshal(raw, &checked) != nil || checked.ID != row.ID || checked.Name != meta.Name || checked.Source != meta.Source || checked.SourceType != meta.SourceType || checked.Enforcement != meta.Enforcement {
				return gov.ErrStale
			}
		}
		details = append(details, raw)
	}
	inv.Rules = details
	active, err := list[EffectiveRule](ctx, c, s, Governance, repo(s)+"/rules/branches/"+url.PathEscape(inv.Repository.DefaultBranch))
	if err != nil {
		return err
	}
	for _, rule := range active {
		if !seen[rule.ID] || rule.SourceType == "" || rule.Source == "" || rule.Type == "" {
			return gov.ErrStale
		}
	}
	inv.Effective = active
	return nil
}

func (inv Inventory) coversDefault(id int64, want gov.Ruleset) bool {
	var rules []gov.Rule
	for _, r := range inv.Effective {
		if r.ID != id {
			continue
		}
		if r.SourceType != "Repository" || !strings.EqualFold(r.Source, inv.Repository.FullName) {
			return false
		}
		rules = append(rules, r.Rule)
	}
	return sameRuleList(want.Rules, rules)
}

// Omit actor lists, rule parameters and parent targeting data from the UI.
func (inv *Inventory) redactRuleDetails() {
	for i, raw := range inv.Rules {
		var fields map[string]json.RawMessage
		if json.Unmarshal(raw, &fields) != nil {
			inv.Rules = nil
			break
		}
		summary := map[string]json.RawMessage{}
		for _, key := range []string{"id", "name", "target", "enforcement", "source_type", "source"} {
			summary[key] = fields[key]
		}
		inv.Rules[i], _ = json.Marshal(summary)
	}
	for i := range inv.Effective {
		inv.Effective[i].Parameters = nil
	}
}

// The current executor submits one pinned squash merge. Do not try a direct
// merge or install competing restrictions when GitHub requires a queue.
func (inv Inventory) mergeBlock() string {
	for _, rule := range inv.Effective {
		if rule.Type == "merge_queue" {
			return "queue"
		}
	}
	if inv.Repository.AllowSquash == nil {
		return "unverified"
	}
	if !*inv.Repository.AllowSquash {
		return "disabled"
	}
	for _, rule := range inv.Effective {
		if rule.Type != "pull_request" {
			continue
		}
		raw, ok := rule.Parameters["allowed_merge_methods"]
		if !ok {
			continue
		}
		data, err := json.Marshal(raw)
		var methods []string
		if err != nil || json.Unmarshal(data, &methods) != nil || !slices.Contains(methods, "squash") {
			return "restricted"
		}
	}
	return ""
}
