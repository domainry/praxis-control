package runtimecontrol

import (
	"fmt"
	"math"
	"strings"
	"time"
)

const (
	ExternalAgentUsageSource            = "external_agent_reported"
	maximumExternalAgentUsageClockSkew  = 5 * time.Minute
	maximumExternalAgentUsageIdentifier = 256
)

type RuntimeWorkspaceOwner struct {
	TenantID         string
	UserID           string
	RuntimeID        RuntimeID
	WorkspaceID      WorkspaceID
	ExecutionProfile string
}

func (value RuntimeWorkspaceOwner) HasValidScope() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.UserID)
}

func (value RuntimeWorkspaceOwner) HasValidTargets() bool {
	return value.RuntimeID.Validate() == nil && value.WorkspaceID.Validate() == nil
}

func (value RuntimeWorkspaceOwner) HasValidExecutionProfile() bool {
	return value.ExecutionProfile == "" || validIdentifier(value.ExecutionProfile)
}

func (value RuntimeWorkspaceOwner) MatchesTarget(tenantID string, runtimeID RuntimeID, workspaceID WorkspaceID) bool {
	return value.TenantID == tenantID && value.RuntimeID == runtimeID && value.WorkspaceID == workspaceID
}

func (value RuntimeWorkspaceOwner) Validate() error {
	if !value.HasValidScope() || !value.HasValidTargets() || !value.HasValidExecutionProfile() {
		return ErrInvalid
	}
	return nil
}

type ExternalAgentTokenUsage struct {
	Input      int64
	Output     int64
	CacheRead  int64
	CacheWrite int64
}

func (tokens ExternalAgentTokenUsage) HasNonNegativeCoreCounts() bool {
	return tokens.Input >= 0 && tokens.Output >= 0
}

func (tokens ExternalAgentTokenUsage) HasNonNegativeCacheCounts() bool {
	return tokens.CacheRead >= 0 && tokens.CacheWrite >= 0
}

func (tokens ExternalAgentTokenUsage) HasNonNegativeCounts() bool {
	return tokens.HasNonNegativeCoreCounts() && tokens.HasNonNegativeCacheCounts()
}

func (tokens ExternalAgentTokenUsage) Total() (int64, error) {
	if !tokens.HasNonNegativeCounts() {
		return 0, ErrInvalid
	}
	total := int64(0)
	for _, value := range []int64{tokens.Input, tokens.Output, tokens.CacheRead, tokens.CacheWrite} {
		if value > math.MaxInt64-total {
			return 0, ErrInvalid
		}
		total += value
	}
	return total, nil
}

type ObservedExternalAgentTokens struct {
	Input      uint64
	Output     uint64
	CacheRead  uint64
	CacheWrite uint64
}

func (tokens ObservedExternalAgentTokens) CoreWithinSignedBounds() bool {
	return tokens.Input <= math.MaxInt64 && tokens.Output <= math.MaxInt64
}

func (tokens ObservedExternalAgentTokens) CacheWithinSignedBounds() bool {
	return tokens.CacheRead <= math.MaxInt64 && tokens.CacheWrite <= math.MaxInt64
}

func (tokens ObservedExternalAgentTokens) WithinSignedBounds() bool {
	return tokens.CoreWithinSignedBounds() && tokens.CacheWithinSignedBounds()
}

type ExternalAgentUsageObservation struct {
	ObservationID  string
	WorkspaceID    WorkspaceID
	SourceSequence uint64
	SessionID      string
	RunID          string
	MessageID      string
	AgentProvider  string
	ProviderModel  string
	Tokens         ObservedExternalAgentTokens
	ObservedAtMs   int64
}

type ExternalAgentUsageObservationBatch struct {
	WorkspaceID  WorkspaceID
	Observations []ExternalAgentUsageObservation
	LastSequence uint64
	HasMore      bool
}

type AdvisoryExternalAgentUsage struct {
	TenantID            string
	UserID              string
	RuntimeID           RuntimeID
	WorkspaceID         WorkspaceID
	ObservationID       string
	SessionID           string
	RunID               string
	MessageID           string
	AgentProvider       string
	ProviderModel       string
	Tokens              ExternalAgentTokenUsage
	SourceEventSequence uint64
	ObservedAt          time.Time
	UsageSource         string
	UsageTrusted        bool
	LedgerDebitAllowed  bool
}

func (value AdvisoryExternalAgentUsage) String() string {
	return fmt.Sprintf(
		"AdvisoryExternalAgentUsage{workspace_id:%q, sequence:%d, usage_source:%q, usage_trusted:%t, ledger_debit_allowed:%t}",
		value.WorkspaceID, value.SourceEventSequence, value.UsageSource, value.UsageTrusted, value.LedgerDebitAllowed,
	)
}

func (value AdvisoryExternalAgentUsage) GoString() string { return value.String() }

func (value AdvisoryExternalAgentUsage) HasValidOwnerScope() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.UserID)
}

func (value AdvisoryExternalAgentUsage) HasValidTargets() bool {
	return value.RuntimeID.Validate() == nil && value.WorkspaceID.Validate() == nil
}

func (value AdvisoryExternalAgentUsage) HasValidSequence() bool {
	return value.SourceEventSequence > 0 && value.SourceEventSequence <= math.MaxInt64
}

func (value AdvisoryExternalAgentUsage) IsUntrustedAdvisoryOnly() bool {
	return value.UsageSource == ExternalAgentUsageSource && !value.UsageTrusted && !value.LedgerDebitAllowed
}

func (value AdvisoryExternalAgentUsage) Validate(now time.Time) error {
	if !value.HasValidOwnerScope() || !value.HasValidTargets() {
		return ErrInvalid
	}
	for _, field := range []string{
		value.ObservationID, value.SessionID, value.RunID,
		value.AgentProvider, value.ProviderModel,
	} {
		if !validUsageIdentity(field) {
			return ErrInvalid
		}
	}
	if value.MessageID != "" && !validUsageIdentity(value.MessageID) {
		return ErrInvalid
	}
	total, err := value.Tokens.Total()
	if err != nil || total == 0 || !value.HasValidSequence() {
		return ErrInvalid
	}
	if value.ObservedAt.IsZero() {
		return ErrInvalid
	}
	if !now.IsZero() && value.ObservedAt.UTC().After(now.UTC().Add(maximumExternalAgentUsageClockSkew)) {
		return ErrInvalid
	}
	if !value.IsUntrustedAdvisoryOnly() {
		return ErrInvalid
	}
	return nil
}

func BindExternalAgentUsageObservation(
	owner RuntimeWorkspaceOwner,
	observation ExternalAgentUsageObservation,
	now time.Time,
) (AdvisoryExternalAgentUsage, error) {
	if owner.Validate() != nil || now.IsZero() {
		return AdvisoryExternalAgentUsage{}, ErrInvalid
	}
	if observation.WorkspaceID != owner.WorkspaceID {
		return AdvisoryExternalAgentUsage{}, ErrObservationDrift
	}
	if observation.SourceSequence == 0 || observation.ObservedAtMs <= 0 {
		return AdvisoryExternalAgentUsage{}, ErrInvalid
	}
	tokens, err := externalAgentTokensFromObserved(observation.Tokens)
	if err != nil {
		return AdvisoryExternalAgentUsage{}, err
	}
	advisory := AdvisoryExternalAgentUsage{
		TenantID:            owner.TenantID,
		UserID:              owner.UserID,
		RuntimeID:           owner.RuntimeID,
		WorkspaceID:         owner.WorkspaceID,
		ObservationID:       strings.TrimSpace(observation.ObservationID),
		SessionID:           strings.TrimSpace(observation.SessionID),
		RunID:               strings.TrimSpace(observation.RunID),
		MessageID:           strings.TrimSpace(observation.MessageID),
		AgentProvider:       strings.TrimSpace(observation.AgentProvider),
		ProviderModel:       strings.TrimSpace(observation.ProviderModel),
		Tokens:              tokens,
		SourceEventSequence: observation.SourceSequence,
		ObservedAt:          time.UnixMilli(observation.ObservedAtMs).UTC(),
		UsageSource:         ExternalAgentUsageSource,
		UsageTrusted:        false,
		LedgerDebitAllowed:  false,
	}
	if err := advisory.Validate(now); err != nil {
		return AdvisoryExternalAgentUsage{}, err
	}
	return advisory, nil
}

type AdvisoryExternalAgentUsageReceipt struct {
	ObservationID string
	UsageSource   string
	UsageTrusted  bool
	LedgerDebited bool
	Replayed      bool
	RecordedAt    time.Time
}

func (receipt AdvisoryExternalAgentUsageReceipt) HasValidMetadata() bool {
	return validUsageIdentity(receipt.ObservationID) && receipt.UsageSource == ExternalAgentUsageSource && !receipt.RecordedAt.IsZero()
}

func (receipt AdvisoryExternalAgentUsageReceipt) PreservesAdvisoryBoundary() bool {
	return !receipt.UsageTrusted && !receipt.LedgerDebited
}

func (receipt AdvisoryExternalAgentUsageReceipt) Validate() error {
	if !receipt.HasValidMetadata() || !receipt.PreservesAdvisoryBoundary() {
		return ErrObservationDrift
	}
	return nil
}

func externalAgentTokensFromObserved(tokens ObservedExternalAgentTokens) (ExternalAgentTokenUsage, error) {
	if !tokens.WithinSignedBounds() {
		return ExternalAgentTokenUsage{}, ErrInvalid
	}
	converted := ExternalAgentTokenUsage{
		Input:      int64(tokens.Input),
		Output:     int64(tokens.Output),
		CacheRead:  int64(tokens.CacheRead),
		CacheWrite: int64(tokens.CacheWrite),
	}
	if total, err := converted.Total(); err != nil || total == 0 {
		return ExternalAgentTokenUsage{}, ErrInvalid
	}
	return converted, nil
}

type usageIdentityChar byte

func (c usageIdentityChar) IsLowerAlpha() bool {
	return c >= 'a' && c <= 'z'
}

func (c usageIdentityChar) IsUpperAlpha() bool {
	return c >= 'A' && c <= 'Z'
}

func (c usageIdentityChar) IsAlpha() bool {
	return c.IsLowerAlpha() || c.IsUpperAlpha()
}

func (c usageIdentityChar) IsDigit() bool {
	return c >= '0' && c <= '9'
}

func (c usageIdentityChar) IsIdentifierPunctuation() bool {
	return c == '_' || c == '-' || c == '.'
}

func (c usageIdentityChar) IsNamespaceSeparator() bool {
	return c == ':' || c == '/'
}

func (c usageIdentityChar) IsSeparator() bool {
	return c.IsIdentifierPunctuation() || c.IsNamespaceSeparator()
}

func (c usageIdentityChar) IsAllowed() bool {
	return c.IsAlpha() || c.IsDigit() || c.IsSeparator()
}

func validUsageIdentity(value string) bool {
	if value == "" || len(value) > maximumExternalAgentUsageIdentifier || strings.TrimSpace(value) != value {
		return false
	}
	for index := 0; index < len(value); index++ {
		if !usageIdentityChar(value[index]).IsAllowed() {
			return false
		}
	}
	return true
}
