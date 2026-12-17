package githubgov

import (
	"encoding/json"
	"testing"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func TestRuleRepairBounds(t *testing.T) {
	p := gov.Protection{Reviews: 2, CI: []gov.Check{{Context: "ci", AppID: 10}}}
	sets, err := p.Rulesets(9)
	if err != nil {
		t.Fatal(err)
	}
	want := sets[1]
	for _, tc := range []struct {
		name   string
		allow  bool
		change func(*gov.Ruleset)
	}{
		{"approve fewer", true, func(r *gov.Ruleset) { r.Rules[2].Parameters["required_approving_review_count"] = float64(1) }},
		{"downgraded CODEOWNERS", true, func(r *gov.Ruleset) { r.Rules[2].Parameters["require_code_owner_review"] = false }},
		{"missing CI rule", true, func(r *gov.Ruleset) { r.Rules = r.Rules[:3] }},
		{"extra bypass", true, func(r *gov.Ruleset) { r.Bypass = []gov.Bypass{{ID: 25, Type: "Team", Mode: "always"}} }},
		{"higher approvals", false, func(r *gov.Ruleset) { r.Rules[2].Parameters["required_approving_review_count"] = float64(3) }},
		{"foreign condition", false, func(r *gov.Ruleset) {
			r.Enforcement = "disabled"
			r.Conditions["ref_name"]["include"] = []string{"~ALL"}
		}},
		{"missing bypass data", false, func(r *gov.Ruleset) { r.Enforcement = "disabled"; r.Bypass = nil }},
		{"additional rule", false, func(r *gov.Ruleset) {
			r.Enforcement = "disabled"
			r.Rules = append(r.Rules, gov.Rule{Type: "required_signatures"})
		}},
		{"unknown parameter", false, func(r *gov.Ruleset) { r.Rules[2].Parameters["required_reviewers"] = []any{1} }},
		{"different checks", false, func(r *gov.Ruleset) { r.Rules[3].Parameters["required_status_checks"] = []any{} }},
	} {
		t.Run(tc.name, func(t *testing.T) {
			raw, _ := json.Marshal(want)
			var got gov.Ruleset
			if err := json.Unmarshal(raw, &got); err != nil {
				t.Fatal(err)
			}
			tc.change(&got)
			if changes := strengthening(want, got); (len(changes) > 0) != tc.allow {
				t.Fatal(changes)
			}
		})
	}
}

func TestRepairRequiresOwnership(t *testing.T) {
	m := Managed{Scope: gov.Scope{RepoID: 22, OwnerID: 11}, FullName: "org/repo", MergeAppID: 9, Protection: &gov.Protection{Reviews: 1, CI: []gov.Check{{Context: "ci", AppID: 10}}}}
	sets, _ := m.Protection.Rulesets(9)
	inv := Inventory{Repository: Repository{ID: 22, Owner: User{ID: 11}, FullName: m.FullName, DefaultBranch: "main", AllowSquash: new(true)}, Effective: []EffectiveRule{}}
	got := remoteSet{Ruleset: sets[0], ID: 4, Source: m.FullName, SourceType: "Repository"}
	got.Enforcement = "disabled"
	receipt := gov.RuleReceipt{ID: 4, Name: got.Name, PolicyHash: digest(sets[0])}
	for _, mode := range []string{"foreign", "different-id", "different-template", "duplicate", "inherited", "owned"} {
		candidate := got
		state := gov.State{}
		proof := receipt
		if mode == "different-id" {
			proof.ID++
		}
		if mode == "different-template" {
			proof.PolicyHash = "other"
		}
		if mode != "foreign" {
			state.OwnedRules = map[string]gov.RuleReceipt{got.Name: proof}
		}
		if mode == "inherited" {
			candidate.SourceType = "Organization"
		}
		raw, _ := json.Marshal(candidate)
		inv.Rules = []json.RawMessage{raw}
		if mode == "duplicate" {
			inv.Rules = append(inv.Rules, raw)
		}
		plan, err := m.protectionPreview(inv, state)
		if err != nil || plan.canPublish() != (mode == "owned") {
			t.Fatal(mode, plan, err)
		}
	}
}
