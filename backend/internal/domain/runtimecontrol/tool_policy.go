package runtimecontrol

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"regexp"
	"sort"
	"strings"
	"time"
)

var (
	toolIdentifierPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$`)
	toolDigestPattern     = regexp.MustCompile(`^[a-f0-9]{64}$`)
)

type ToolRequestOrigin string

const (
	ToolOriginExternalCodingAgent ToolRequestOrigin = "external_coding_agent"
	ToolOriginRuntimeTool         ToolRequestOrigin = "runtime_tool"
)

type ToolCapability string

const (
	ToolCapabilityWorkspaceRead       ToolCapability = "workspace_read"
	ToolCapabilityWorkspaceChange     ToolCapability = "workspace_change"
	ToolCapabilityProcessExecution    ToolCapability = "process_execution"
	ToolCapabilityNetworkAccess       ToolCapability = "network_access"
	ToolCapabilityIntegrationCall     ToolCapability = "integration_call"
	ToolCapabilityExternalAgentAction ToolCapability = "external_agent_action"
	ToolCapabilityUnknown             ToolCapability = "unknown"
)

type ToolRiskLevel string

const (
	ToolRiskLow      ToolRiskLevel = "low"
	ToolRiskMedium   ToolRiskLevel = "medium"
	ToolRiskHigh     ToolRiskLevel = "high"
	ToolRiskCritical ToolRiskLevel = "critical"
)

func (value ToolRiskLevel) rank() (int, bool) {
	switch value {
	case ToolRiskLow:
		return 1, true
	case ToolRiskMedium:
		return 2, true
	case ToolRiskHigh:
		return 3, true
	case ToolRiskCritical:
		return 4, true
	default:
		return 0, false
	}
}

type ToolRequestFact struct {
	ApprovalID      string
	WorkspaceID     string
	SessionID       string
	RunID           string
	Origin          ToolRequestOrigin
	Provider        string
	Capability      ToolCapability
	MinimumRisk     ToolRiskLevel
	PayloadDigest   string
	RequestDigest   string
	RequestedAt     time.Time
	ExpiresAt       time.Time
	ExpectedVersion uint64
}

func (value ToolRequestFact) HasValidExecutionScope() bool {
	return validToolIdentifier(value.ApprovalID) && validToolIdentifier(value.WorkspaceID) && validToolIdentifier(value.SessionID)
}

func (value ToolRequestFact) HasValidProviderAndRun() bool {
	return validToolIdentifier(value.RunID) && validToolIdentifier(value.Provider)
}

func (value ToolRequestFact) HasValidClassification() bool {
	_, validRisk := value.MinimumRisk.rank()
	return validRisk && validToolOrigin(value.Origin) && validToolCapability(value.Capability)
}

func (value ToolRequestFact) HasValidDigests() bool {
	return toolDigestPattern.MatchString(value.PayloadDigest) && toolDigestPattern.MatchString(value.RequestDigest)
}

func (value ToolRequestFact) HasValidTTLWindow() bool {
	return !value.RequestedAt.IsZero() && !value.ExpiresAt.IsZero() && value.HasBoundedDuration()
}

func (value ToolRequestFact) HasBoundedDuration() bool {
	return value.ExpiresAt.After(value.RequestedAt) && value.ExpiresAt.Sub(value.RequestedAt) <= 10*time.Minute
}

func (value ToolRequestFact) IsActiveAt(now time.Time) bool {
	return !value.RequestedAt.After(now.Add(30*time.Second)) && value.ExpiresAt.After(now)
}

func (value ToolRequestFact) Validate(now time.Time) error {
	now = now.UTC()
	if !value.HasValidExecutionScope() || !value.HasValidProviderAndRun() || !value.HasValidClassification() ||
		!value.HasValidDigests() || !value.HasValidTTLWindow() || !value.IsActiveAt(now) {
		return ErrInvalid
	}
	return nil
}

type ToolPolicyAction string

const (
	ToolPolicyAllow           ToolPolicyAction = "allow"
	ToolPolicyDeny            ToolPolicyAction = "deny"
	ToolPolicyRequireApproval ToolPolicyAction = "require_approval"
)

type ToolPolicyRule struct {
	RuleID     string            `json:"rule_id"`
	Origin     ToolRequestOrigin `json:"origin"`
	Capability ToolCapability    `json:"capability"`
	Provider   string            `json:"provider,omitempty"`
	Action     ToolPolicyAction  `json:"action"`
}

func (value ToolPolicyRule) HasValidClassification() bool {
	return validToolIdentifier(value.RuleID) && validToolOrigin(value.Origin) && validToolCapability(value.Capability)
}

func (value ToolPolicyRule) HasValidOptionalProvider() bool {
	return value.Provider == "" || validToolIdentifier(value.Provider)
}

func (value ToolPolicyRule) Validate() error {
	if !value.HasValidClassification() || !value.HasValidOptionalProvider() || !validToolPolicyAction(value.Action) {
		return ErrInvalid
	}
	return nil
}

func (value ToolPolicyRule) matchesProvider(provider string) bool {
	return value.Provider == "" || value.Provider == provider
}

func (value ToolPolicyRule) matches(fact ToolRequestFact) bool {
	return value.Origin == fact.Origin && value.Capability == fact.Capability && value.matchesProvider(fact.Provider)
}

type ToolPolicy struct {
	TenantID      string
	Revision      string
	DefaultAction ToolPolicyAction
	Rules         []ToolPolicyRule
	UpdatedBy     string
	UpdatedAt     time.Time
}

func (value ToolPolicy) HasValidMetadata() bool {
	return validToolIdentifier(value.TenantID) && validToolIdentifier(value.Revision) && validToolIdentifier(value.UpdatedBy)
}

func (value ToolPolicy) HasFailClosedDefault() bool {
	return value.DefaultAction == ToolPolicyDeny || value.DefaultAction == ToolPolicyRequireApproval
}

func (value ToolPolicy) Validate() error {
	if !value.HasValidMetadata() || value.UpdatedAt.IsZero() || len(value.Rules) > 256 || !value.HasFailClosedDefault() {
		return ErrInvalid
	}
	seen := make(map[string]struct{}, len(value.Rules))
	for _, rule := range value.Rules {
		if rule.Validate() != nil {
			return ErrInvalid
		}
		if _, duplicate := seen[rule.RuleID]; duplicate {
			return ErrInvalid
		}
		seen[rule.RuleID] = struct{}{}
	}
	return nil
}

type ToolPolicyDecision struct {
	TenantID          string
	ApprovalID        string
	WorkspaceID       string
	RunID             string
	ToolRequestDigest string
	PolicyRevision    string
	Action            ToolPolicyAction
	ReasonCode        string
	DecidedAt         time.Time
}

func (value ToolPolicyDecision) HasValidScope() bool {
	return validToolIdentifier(value.TenantID) && validToolIdentifier(value.ApprovalID) && validToolIdentifier(value.WorkspaceID)
}

func (value ToolPolicyDecision) HasValidRequestReference() bool {
	return validToolIdentifier(value.RunID) && toolDigestPattern.MatchString(value.ToolRequestDigest) && validToolIdentifier(value.PolicyRevision)
}

func (value ToolPolicyDecision) HasValidOutcome() bool {
	return validToolPolicyAction(value.Action) && validToolIdentifier(value.ReasonCode) && !value.DecidedAt.IsZero()
}

func (value ToolPolicyDecision) Validate() error {
	if !value.HasValidScope() || !value.HasValidRequestReference() || !value.HasValidOutcome() {
		return ErrInvalid
	}
	return nil
}

func EvaluateToolPolicy(policy ToolPolicy, fact ToolRequestFact, now time.Time) (ToolPolicyDecision, error) {
	now = now.UTC()
	if policy.Validate() != nil || fact.Validate(now) != nil || policy.TenantID == "" {
		return ToolPolicyDecision{}, ErrInvalid
	}
	matching := make([]ToolPolicyRule, 0)
	for _, rule := range policy.Rules {
		if rule.matches(fact) {
			matching = append(matching, rule)
		}
	}
	sort.Slice(matching, func(left, right int) bool { return matching[left].RuleID < matching[right].RuleID })
	action, reason := policy.DefaultAction, "tool_policy.default"
	hasAllow, hasRequireApproval, hasDeny := false, false, false
	for _, rule := range matching {
		if rule.Action == ToolPolicyDeny {
			hasDeny = true
			continue
		}
		if rule.Action == ToolPolicyRequireApproval {
			hasRequireApproval = true
			continue
		}
		hasAllow = true
	}
	switch {
	case hasDeny:
		action, reason = ToolPolicyDeny, "tool_policy.rule_deny"
	case hasRequireApproval:
		action, reason = ToolPolicyRequireApproval, "tool_policy.rule_approval"
	case hasAllow:
		action, reason = ToolPolicyAllow, "tool_policy.rule_allow"
	}
	risk := effectiveToolRisk(fact)
	if action == ToolPolicyAllow && risk >= 3 {
		action, reason = ToolPolicyRequireApproval, "tool_policy.minimum_risk_requires_approval"
	}
	decision := ToolPolicyDecision{
		TenantID: policy.TenantID, ApprovalID: fact.ApprovalID, WorkspaceID: fact.WorkspaceID, RunID: fact.RunID,
		ToolRequestDigest: fact.RequestDigest, PolicyRevision: policy.Revision, Action: action, ReasonCode: reason, DecidedAt: now,
	}
	if decision.Validate() != nil {
		return ToolPolicyDecision{}, ErrInvalid
	}
	return decision, nil
}

func effectiveToolRisk(fact ToolRequestFact) int {
	reported, _ := fact.MinimumRisk.rank()
	floor, _ := toolRiskFloor(fact.Origin, fact.Capability).rank()
	if floor > reported {
		return floor
	}
	return reported
}

func toolRiskFloor(origin ToolRequestOrigin, capability ToolCapability) ToolRiskLevel {
	var floor ToolRiskLevel
	switch capability {
	case ToolCapabilityWorkspaceRead:
		floor = ToolRiskLow
	case ToolCapabilityWorkspaceChange:
		floor = ToolRiskMedium
	case ToolCapabilityProcessExecution, ToolCapabilityNetworkAccess, ToolCapabilityIntegrationCall:
		floor = ToolRiskHigh
	case ToolCapabilityExternalAgentAction, ToolCapabilityUnknown:
		floor = ToolRiskCritical
	default:
		return ToolRiskCritical
	}
	if origin == ToolOriginExternalCodingAgent {
		if rank, _ := floor.rank(); rank < 2 {
			return ToolRiskMedium
		}
	}
	return floor
}

func DefaultToolPolicy(tenantID string, now time.Time) (ToolPolicy, error) {
	now = now.UTC()
	policy := ToolPolicy{
		TenantID: tenantID, Revision: "default-require-approval-v1", DefaultAction: ToolPolicyRequireApproval,
		Rules: []ToolPolicyRule{}, UpdatedBy: "praxis-control", UpdatedAt: now,
	}
	if policy.Validate() != nil {
		return ToolPolicy{}, ErrInvalid
	}
	return policy, nil
}

func ToolPolicyRequestFingerprint(fact ToolRequestFact) (string, error) {
	if fact.Validate(fact.RequestedAt) != nil {
		return "", ErrInvalid
	}
	payload, err := json.Marshal(struct {
		ApprovalID      string            `json:"approval_id"`
		WorkspaceID     string            `json:"workspace_id"`
		SessionID       string            `json:"session_id"`
		RunID           string            `json:"run_id"`
		Origin          ToolRequestOrigin `json:"origin"`
		Provider        string            `json:"provider"`
		Capability      ToolCapability    `json:"capability"`
		MinimumRisk     ToolRiskLevel     `json:"minimum_risk"`
		PayloadDigest   string            `json:"payload_digest"`
		RequestDigest   string            `json:"request_digest"`
		RequestedAtMS   int64             `json:"requested_at_ms"`
		ExpiresAtMS     int64             `json:"expires_at_ms"`
		ExpectedVersion uint64            `json:"expected_version"`
	}{
		ApprovalID: fact.ApprovalID, WorkspaceID: fact.WorkspaceID, SessionID: fact.SessionID, RunID: fact.RunID,
		Origin: fact.Origin, Provider: fact.Provider, Capability: fact.Capability, MinimumRisk: fact.MinimumRisk,
		PayloadDigest: fact.PayloadDigest, RequestDigest: fact.RequestDigest, RequestedAtMS: fact.RequestedAt.UTC().UnixMilli(),
		ExpiresAtMS: fact.ExpiresAt.UTC().UnixMilli(), ExpectedVersion: fact.ExpectedVersion,
	})
	if err != nil {
		return "", err
	}
	digest := sha256.Sum256(payload)
	return hex.EncodeToString(digest[:]), nil
}

func (value ToolRequestOrigin) IsValid() bool {
	return value == ToolOriginExternalCodingAgent || value == ToolOriginRuntimeTool
}

func validToolOrigin(value ToolRequestOrigin) bool {
	return value.IsValid()
}

func (value ToolCapability) IsValid() bool {
	switch value {
	case ToolCapabilityWorkspaceRead, ToolCapabilityWorkspaceChange, ToolCapabilityProcessExecution,
		ToolCapabilityNetworkAccess, ToolCapabilityIntegrationCall, ToolCapabilityExternalAgentAction, ToolCapabilityUnknown:
		return true
	default:
		return false
	}
}

func validToolCapability(value ToolCapability) bool {
	return value.IsValid()
}

func (value ToolPolicyAction) IsValid() bool {
	return value == ToolPolicyAllow || value == ToolPolicyDeny || value == ToolPolicyRequireApproval
}

func validToolPolicyAction(value ToolPolicyAction) bool {
	return value.IsValid()
}

func validToolIdentifier(value string) bool {
	return toolIdentifierPattern.MatchString(strings.TrimSpace(value))
}

func ToolPolicyRulesJSON(rules []ToolPolicyRule) (string, error) {
	for _, rule := range rules {
		if rule.Validate() != nil {
			return "", ErrInvalid
		}
	}
	value, err := json.Marshal(rules)
	if err != nil {
		return "", err
	}
	return string(value), nil
}

func ParseToolPolicyRules(value string) ([]ToolPolicyRule, error) {
	if !json.Valid([]byte(value)) {
		return nil, ErrInvalid
	}
	decoder := json.NewDecoder(strings.NewReader(value))
	decoder.DisallowUnknownFields()
	var rules []ToolPolicyRule
	if err := decoder.Decode(&rules); err != nil || decoder.Decode(&struct{}{}) == nil || len(rules) > 256 {
		return nil, ErrInvalid
	}
	for _, rule := range rules {
		if rule.Validate() != nil {
			return nil, ErrInvalid
		}
	}
	return rules, nil
}
