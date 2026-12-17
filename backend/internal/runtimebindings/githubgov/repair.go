package githubgov

import (
	"encoding/json"
	"slices"
	"strconv"
	"strings"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

// A name alone cannot confer ownership. Only repair an object whose creation
// and exact original policy were confirmed by a previous Praxis operation.
func (m Managed) protectionPreview(inv Inventory, state gov.State) (*Plan, error) {
	plan, err := m.plan(inv)
	if err != nil || !plan.Conflict || plan.MergeBlock != "" || len(plan.HiddenBypass)+len(plan.Inactive) > 0 {
		return plan, err
	}
	repairs := []gov.RuleRepair{}
	for _, want := range plan.Sets {
		if !slices.Contains(plan.Conflicts, want.Name) {
			continue
		}
		receipt := state.OwnedRules[want.Name]
		if receipt.ID <= 0 || receipt.PolicyHash != digest(want) {
			return plan, nil
		}
		var match *remoteSet
		for _, raw := range inv.Rules {
			var meta ruleMeta
			if json.Unmarshal(raw, &meta) != nil {
				return plan, nil
			}
			if meta.Name != want.Name {
				continue
			}
			var got remoteSet
			if match != nil || meta.ID != receipt.ID || meta.SourceType != "Repository" || !strings.EqualFold(meta.Source, m.FullName) || json.Unmarshal(raw, &got) != nil {
				return plan, nil
			}
			match = &got
		}
		if match == nil {
			return plan, nil
		}
		changes := strengthening(want, match.Ruleset)
		if len(changes) == 0 {
			return plan, nil
		}
		repairs = append(repairs, gov.RuleRepair{Name: want.Name, ID: receipt.ID, Changes: changes})
	}
	if len(repairs) > 0 && len(repairs) == len(plan.Conflicts) {
		plan.Repairs = repairs
		plan.Fingerprint = digest([]any{plan.Fingerprint, repairs})
	}
	return plan, nil
}

func (p Plan) canPublish() bool {
	return !p.Current && (!p.Conflict || len(p.Repairs) > 0)
}

// A repair may only turn enforcement back on, remove additional bypasses,
// restore missing requirements, or tighten a known review setting.
// Additional rules, broader targets and unknown parameters block the write.
func strengthening(want, got gov.Ruleset) []string {
	if got.Target != want.Target || got.Name != want.Name || digest(got.Conditions) != digest(want.Conditions) || got.Bypass == nil || got.Rules == nil {
		return nil
	}
	var changes []string
	switch got.Enforcement {
	case "active":
	case "disabled", "evaluate":
		changes = append(changes, "activate")
	default:
		return nil
	}
	for _, b := range want.Bypass {
		if !slices.Contains(got.Bypass, b) {
			return nil
		}
	}
	if len(got.Bypass) > len(want.Bypass) {
		changes = append(changes, "remove-extra-bypass")
	}
	existing := map[string]gov.Rule{}
	for _, rule := range got.Rules {
		if _, found := existing[rule.Type]; found {
			return nil
		}
		existing[rule.Type] = rule
	}
	for _, rule := range want.Rules {
		old, ok := existing[rule.Type]
		if !ok {
			changes = append(changes, "require:"+rule.Type)
			continue
		}
		delete(existing, rule.Type)
		if digest(old) == digest(rule) {
			continue
		}
		if rule.Type != "pull_request" || old.Parameters == nil {
			return nil
		}
		for key, v := range old.Parameters {
			target, ok := rule.Parameters[key]
			if !ok {
				return nil
			}
			if digest(target) == digest(v) {
				continue
			}
			switch key {
			case "required_approving_review_count":
				n, ok := v.(float64)
				required, valid := target.(int)
				if !ok || !valid || n < 0 || n != float64(int(n)) || n >= float64(required) {
					return nil
				}
				changes = append(changes, "reviews:"+strconv.Itoa(int(n))+":"+strconv.Itoa(required))
				continue
			case "dismiss_stale_reviews_on_push", "require_code_owner_review", "require_last_push_approval", "required_review_thread_resolution":
				if v != false || target != true {
					return nil
				}
			default:
				return nil
			}
			changes = append(changes, "tighten:"+key)
		}
		if len(old.Parameters) != len(rule.Parameters) {
			return nil
		}
	}
	if len(existing) != 0 {
		return nil
	}
	slices.Sort(changes)
	return changes
}

// Keep unchanged properties out of PUT, including targeting and actor lists.
func repairFields(want gov.Ruleset, changes []string) map[string]any {
	fields := map[string]any{}
	for _, change := range changes {
		switch change {
		case "activate":
			fields["enforcement"] = want.Enforcement
		case "remove-extra-bypass":
			fields["bypass_actors"] = want.Bypass
		default:
			fields["rules"] = want.Rules
		}
	}
	return fields
}

func unchangedRule(inv Inventory, id int64, current remoteSet) bool {
	if current.ID != id {
		return false
	}
	for _, raw := range inv.Rules {
		var before remoteSet
		if json.Unmarshal(raw, &before) == nil && before.ID == id {
			return digest(before) == digest(current)
		}
	}
	return false
}
