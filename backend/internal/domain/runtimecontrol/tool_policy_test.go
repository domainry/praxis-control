package runtimecontrol

import (
	"testing"
	"time"
)

func TestEvaluateToolPolicyUsesDefaultOnlyWhenNoRuleMatches(t *testing.T) {
	now := time.Date(2026, time.December, 10, 12, 0, 0, 0, time.UTC)
	policy := toolPolicyFixture(now)
	policy.DefaultAction = ToolPolicyDeny
	policy.Rules = []ToolPolicyRule{{
		RuleID: "allow-read", Origin: ToolOriginRuntimeTool,
		Capability: ToolCapabilityWorkspaceRead, Action: ToolPolicyAllow,
	}}

	decision, err := EvaluateToolPolicy(policy, toolRequestFactFixture(now, ToolOriginRuntimeTool, ToolCapabilityWorkspaceRead, ToolRiskLow), now)
	if err != nil {
		t.Fatal(err)
	}
	if decision.Action != ToolPolicyAllow || decision.ReasonCode != "tool_policy.rule_allow" {
		t.Fatalf("explicit allow did not override the no-match fallback: %+v", decision)
	}
}

func TestEvaluateToolPolicyCannotLowerCodeOwnedCapabilityRisk(t *testing.T) {
	now := time.Date(2026, time.December, 10, 12, 0, 0, 0, time.UTC)
	policy := toolPolicyFixture(now)
	policy.Rules = []ToolPolicyRule{{
		RuleID: "allow-process", Origin: ToolOriginRuntimeTool,
		Capability: ToolCapabilityProcessExecution, Action: ToolPolicyAllow,
	}}

	decision, err := EvaluateToolPolicy(policy, toolRequestFactFixture(now, ToolOriginRuntimeTool, ToolCapabilityProcessExecution, ToolRiskLow), now)
	if err != nil {
		t.Fatal(err)
	}
	if decision.Action != ToolPolicyRequireApproval || decision.ReasonCode != "tool_policy.minimum_risk_requires_approval" {
		t.Fatalf("self-reported low risk bypassed the capability floor: %+v", decision)
	}
}

func TestEvaluateToolPolicyUsesMostRestrictiveMatchingRule(t *testing.T) {
	now := time.Date(2026, time.December, 10, 12, 0, 0, 0, time.UTC)
	policy := toolPolicyFixture(now)
	policy.Rules = []ToolPolicyRule{
		{RuleID: "allow-read", Origin: ToolOriginRuntimeTool, Capability: ToolCapabilityWorkspaceRead, Action: ToolPolicyAllow},
		{RuleID: "deny-read", Origin: ToolOriginRuntimeTool, Capability: ToolCapabilityWorkspaceRead, Action: ToolPolicyDeny},
	}

	decision, err := EvaluateToolPolicy(policy, toolRequestFactFixture(now, ToolOriginRuntimeTool, ToolCapabilityWorkspaceRead, ToolRiskLow), now)
	if err != nil {
		t.Fatal(err)
	}
	if decision.Action != ToolPolicyDeny || decision.ReasonCode != "tool_policy.rule_deny" {
		t.Fatalf("matching deny did not win: %+v", decision)
	}
}

func toolPolicyFixture(now time.Time) ToolPolicy {
	return ToolPolicy{
		TenantID: "tenant-a", Revision: "policy-a", DefaultAction: ToolPolicyRequireApproval,
		UpdatedBy: "user-a", UpdatedAt: now,
	}
}

func toolRequestFactFixture(
	now time.Time,
	origin ToolRequestOrigin,
	capability ToolCapability,
	risk ToolRiskLevel,
) ToolRequestFact {
	return ToolRequestFact{
		ApprovalID: "approval-a", WorkspaceID: "workspace-a", SessionID: "session-a", RunID: "run-a",
		Origin: origin, Provider: "provider-a", Capability: capability, MinimumRisk: risk,
		PayloadDigest: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
		RequestDigest: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
		RequestedAt:   now, ExpiresAt: now.Add(time.Minute), ExpectedVersion: 1,
	}
}
