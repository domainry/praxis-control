package runtimecontrol

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"time"
)

const (
	ApprovalAuthorityEnterprisePolicy = "enterprise_policy"
	ApprovalAuthorityTrustedDevice    = "trusted_device"
	maximumTrustedApprovalClockSkew   = 30 * time.Second
	ed25519PublicKeySize              = 32
	ed25519SignatureSize              = 64
)

type ApprovalDecision string

const (
	ApprovalApprove ApprovalDecision = "approve"
	ApprovalDeny    ApprovalDecision = "deny"
)

type ApprovalStatus string

const (
	ApprovalPending   ApprovalStatus = "pending"
	ApprovalApproved  ApprovalStatus = "approved"
	ApprovalDenied    ApprovalStatus = "denied"
	ApprovalExpired   ApprovalStatus = "expired"
	ApprovalCancelled ApprovalStatus = "cancelled"
)

type ApprovalResolutionOutcome string

const (
	ApprovalOutcomeAccepted        ApprovalResolutionOutcome = "accepted"
	ApprovalOutcomeAlreadyResolved ApprovalResolutionOutcome = "already_resolved"
	ApprovalOutcomeConflict        ApprovalResolutionOutcome = "conflict"
	ApprovalOutcomeNotFound        ApprovalResolutionOutcome = "not_found"
	ApprovalOutcomeExpired         ApprovalResolutionOutcome = "expired"
)

type TrustedApprovalChallenge struct {
	ChallengeID       string
	ApprovalID        string
	ExpectedVersion   uint64
	WorkspaceID       string
	RunID             string
	ToolRequestDigest string
	PolicyRevision    string
	Decision          ApprovalDecision
	IssuedAtMs        int64
	ExpiresAtMs       int64
}

func (challenge TrustedApprovalChallenge) MatchesDecisionScope(decision ToolPolicyDecision) bool {
	return challenge.ApprovalID == decision.ApprovalID &&
		challenge.WorkspaceID == decision.WorkspaceID &&
		challenge.RunID == decision.RunID
}

func (challenge TrustedApprovalChallenge) MatchesDecisionDigestAndPolicy(decision ToolPolicyDecision) bool {
	return constantTimeStringEqual(challenge.ToolRequestDigest, decision.ToolRequestDigest) &&
		challenge.PolicyRevision == decision.PolicyRevision
}

func (challenge TrustedApprovalChallenge) MatchesDecision(decision ToolPolicyDecision) bool {
	return challenge.MatchesDecisionScope(decision) && challenge.MatchesDecisionDigestAndPolicy(decision)
}

func (challenge TrustedApprovalChallenge) WithinValidityWindow(now time.Time) bool {
	issuedAt := time.UnixMilli(challenge.IssuedAtMs).UTC()
	expiresAt := time.UnixMilli(challenge.ExpiresAtMs).UTC()
	return !issuedAt.After(now.Add(maximumTrustedApprovalClockSkew)) && expiresAt.After(now)
}

type DeviceAuthentication struct {
	DeviceID       string
	KeyFingerprint string
	Signature      string
}

func (auth DeviceAuthentication) MatchesDevice(device TrustedDeviceRecord) bool {
	return auth.DeviceID == device.DeviceID && constantTimeStringEqual(auth.KeyFingerprint, device.KeyFingerprint)
}

type TrustedApprovalRequest struct {
	Challenge      TrustedApprovalChallenge
	Authentication DeviceAuthentication
}

type VerifiedTrustedApproval struct {
	Challenge             TrustedApprovalChallenge
	TenantID              string
	UserID                string
	DeviceID              string
	AuthorizationRevision string
	KeyFingerprint        string
	VerifiedAtMs          int64
}

type ApprovalDecisionAuthority struct {
	Kind                  string
	TenantID              string
	UserID                string
	DeviceID              string
	AuthorizationRevision string
	DeviceKeyFingerprint  string
	PolicyRevision        string
}

type ResolveApprovalCommand struct {
	CommandID         string
	ApprovalID        string
	ExpectedVersion   uint64
	WorkspaceID       string
	RunID             string
	ToolRequestDigest string
	Authority         ApprovalDecisionAuthority
	Decision          ApprovalDecision
	RespondedAtMs     int64
	ExpiresAtMs       int64
}

type ApprovalResolutionSummary struct {
	ApprovalID   string
	Status       ApprovalStatus
	Authority    *ApprovalDecisionAuthority
	ResolvedAtMs int64
	Version      uint64
}

type ApprovalConflictSummary struct {
	ApprovalID     string
	CurrentStatus  ApprovalStatus
	CurrentVersion uint64
}

type ResolveApprovalResult struct {
	Outcome    ApprovalResolutionOutcome
	Resolution *ApprovalResolutionSummary
	Conflict   *ApprovalConflictSummary
}

func NewAcceptedApprovalResult(summary ApprovalResolutionSummary) ResolveApprovalResult {
	return ResolveApprovalResult{Outcome: ApprovalOutcomeAccepted, Resolution: &summary}
}

func NewAlreadyResolvedApprovalResult(summary ApprovalResolutionSummary) ResolveApprovalResult {
	return ResolveApprovalResult{Outcome: ApprovalOutcomeAlreadyResolved, Resolution: &summary}
}

func NewApprovalConflictResult(conflict ApprovalConflictSummary) ResolveApprovalResult {
	return ResolveApprovalResult{Outcome: ApprovalOutcomeConflict, Conflict: &conflict}
}

func NewApprovalNotFoundResult() ResolveApprovalResult {
	return ResolveApprovalResult{Outcome: ApprovalOutcomeNotFound}
}

type TrustedDeviceRecord struct {
	TenantID              string
	UserID                string
	DeviceID              string
	KeyFingerprint        string
	PublicKeyBase64       string
	AuthorizationRevision string
	Active                bool
}

func (value TrustedDeviceRecord) HasValidIdentity() bool {
	return validToolIdentifier(value.TenantID) && validToolIdentifier(value.UserID) && validToolIdentifier(value.DeviceID)
}

func (value TrustedDeviceRecord) HasValidRevisionAndFingerprint() bool {
	return validToolIdentifier(value.AuthorizationRevision) && toolDigestPattern.MatchString(value.KeyFingerprint)
}

func (value TrustedDeviceRecord) MatchesOwner(tenantID string, workspaceOwnerUserID string) bool {
	return value.TenantID == tenantID && value.UserID == workspaceOwnerUserID
}

func (value TrustedDeviceRecord) Validate() error {
	if !value.HasValidIdentity() || !value.HasValidRevisionAndFingerprint() {
		return ErrInvalid
	}
	publicKey, err := decodeEd25519PublicKeyBytes(value.PublicKeyBase64)
	if err != nil {
		return ErrInvalid
	}
	digest := sha256.Sum256(publicKey)
	expectedFingerprint := hex.EncodeToString(digest[:])
	if !constantTimeStringEqual(expectedFingerprint, value.KeyFingerprint) {
		return ErrInvalid
	}
	return nil
}

func decodeEd25519PublicKeyBytes(encoded string) ([]byte, error) {
	decoded, err := base64.RawURLEncoding.DecodeString(encoded)
	if err != nil || len(decoded) != ed25519PublicKeySize || base64.RawURLEncoding.EncodeToString(decoded) != encoded {
		return nil, ErrInvalid
	}
	return decoded, nil
}

func decodeEd25519SignatureBytes(encoded string) ([]byte, error) {
	decoded, err := base64.RawURLEncoding.DecodeString(encoded)
	if err != nil || len(decoded) != ed25519SignatureSize || base64.RawURLEncoding.EncodeToString(decoded) != encoded {
		return nil, ErrInvalid
	}
	return decoded, nil
}

func DeviceKeyFingerprint(publicKey []byte) (string, error) {
	if len(publicKey) != ed25519PublicKeySize {
		return "", ErrInvalid
	}
	digest := sha256.Sum256(publicKey)
	return hex.EncodeToString(digest[:]), nil
}

func EffectiveToolRisk(fact ToolRequestFact) ToolRiskLevel {
	reportedRank, valid := fact.MinimumRisk.rank()
	floor := toolRiskFloor(fact.Origin, fact.Capability)
	floorRank, _ := floor.rank()
	if !valid || floorRank >= reportedRank {
		return floor
	}
	return fact.MinimumRisk
}

type ApprovalResolutionRecord struct {
	TenantID              string
	ApprovalID            string
	ExpectedVersion       uint64
	WorkspaceID           string
	RunID                 string
	ToolRequestDigest     string
	PolicyRevision        string
	ChallengeID           string
	AuthorityKind         string
	UserID                string
	DeviceID              string
	AuthorizationRevision string
	DeviceKeyFingerprint  string
	Decision              ApprovalDecision
	RespondedAt           time.Time
	ExpiresAt             time.Time
	ResolvedAt            time.Time
}

func (value ApprovalResolutionRecord) HasValidTargetScope() bool {
	return validToolIdentifier(value.TenantID) && validToolIdentifier(value.ApprovalID) && validToolIdentifier(value.WorkspaceID)
}

func (value ApprovalResolutionRecord) HasValidRunAndDigest() bool {
	return validToolIdentifier(value.RunID) && toolDigestPattern.MatchString(value.ToolRequestDigest)
}

func (value ApprovalResolutionRecord) HasValidPolicyAndChallenge() bool {
	return validToolIdentifier(value.PolicyRevision) && validToolIdentifier(value.ChallengeID)
}

func (value ApprovalResolutionRecord) HasValidDecision() bool {
	return value.Decision == ApprovalApprove || value.Decision == ApprovalDeny
}

func (value ApprovalResolutionRecord) HasValidTimeline() bool {
	return !value.RespondedAt.IsZero() && !value.ExpiresAt.IsZero() && value.ExpiresAt.After(value.RespondedAt)
}

func (value ApprovalResolutionRecord) HasValidCoreFields() bool {
	return value.HasValidTargetScope() && value.HasValidRunAndDigest() && value.HasValidPolicyAndChallenge()
}

func (value ApprovalResolutionRecord) HasValidDecisionAndTimestamps() bool {
	return value.HasValidDecision() && value.HasValidTimeline() && !value.ResolvedAt.IsZero()
}

func (value ApprovalResolutionRecord) HasEmptyTrustedDeviceScope() bool {
	return value.UserID == "" && value.DeviceID == ""
}

func (value ApprovalResolutionRecord) HasEmptyTrustedDeviceProof() bool {
	return value.AuthorizationRevision == "" && value.DeviceKeyFingerprint == ""
}

func (value ApprovalResolutionRecord) HasNoTrustedDeviceFields() bool {
	return value.HasEmptyTrustedDeviceScope() && value.HasEmptyTrustedDeviceProof()
}

func (value ApprovalResolutionRecord) HasValidTrustedDeviceScope() bool {
	return validToolIdentifier(value.UserID) && validToolIdentifier(value.DeviceID)
}

func (value ApprovalResolutionRecord) HasValidTrustedDeviceProof() bool {
	return validToolIdentifier(value.AuthorizationRevision) && toolDigestPattern.MatchString(value.DeviceKeyFingerprint)
}

func (value ApprovalResolutionRecord) HasValidTrustedDeviceFields() bool {
	return value.HasValidTrustedDeviceScope() && value.HasValidTrustedDeviceProof()
}

func (value ApprovalResolutionRecord) Validate() error {
	if !value.HasValidCoreFields() || !value.HasValidDecisionAndTimestamps() {
		return ErrInvalid
	}
	switch value.AuthorityKind {
	case ApprovalAuthorityEnterprisePolicy:
		if !value.HasNoTrustedDeviceFields() {
			return ErrInvalid
		}
	case ApprovalAuthorityTrustedDevice:
		if !value.HasValidTrustedDeviceFields() {
			return ErrInvalid
		}
	default:
		return ErrInvalid
	}
	return nil
}

func (value ApprovalResolutionRecord) MatchesCoreIdentity(other ApprovalResolutionRecord) bool {
	return value.TenantID == other.TenantID && value.ApprovalID == other.ApprovalID && value.ExpectedVersion == other.ExpectedVersion
}

func (value ApprovalResolutionRecord) MatchesTargetExecution(other ApprovalResolutionRecord) bool {
	return value.WorkspaceID == other.WorkspaceID && value.RunID == other.RunID &&
		constantTimeStringEqual(value.ToolRequestDigest, other.ToolRequestDigest)
}

func (value ApprovalResolutionRecord) MatchesPolicyContext(other ApprovalResolutionRecord) bool {
	return value.PolicyRevision == other.PolicyRevision && value.ChallengeID == other.ChallengeID && value.AuthorityKind == other.AuthorityKind
}

func (value ApprovalResolutionRecord) MatchesDeviceContext(other ApprovalResolutionRecord) bool {
	return value.UserID == other.UserID && value.DeviceID == other.DeviceID && value.AuthorizationRevision == other.AuthorizationRevision
}

func (value ApprovalResolutionRecord) MatchesFingerprintAndDecision(other ApprovalResolutionRecord) bool {
	return constantTimeStringEqual(value.DeviceKeyFingerprint, other.DeviceKeyFingerprint) && value.Decision == other.Decision
}

func (value ApprovalResolutionRecord) Equivalent(other ApprovalResolutionRecord) bool {
	return value.MatchesCoreIdentity(other) &&
		value.MatchesTargetExecution(other) &&
		value.MatchesPolicyContext(other) &&
		value.MatchesDeviceContext(other) &&
		value.MatchesFingerprintAndDecision(other)
}

func (value ApprovalResolutionRecord) Authority() (ApprovalDecisionAuthority, error) {
	switch value.AuthorityKind {
	case ApprovalAuthorityEnterprisePolicy:
		return ApprovalDecisionAuthority{
			Kind:           ApprovalAuthorityEnterprisePolicy,
			TenantID:       value.TenantID,
			PolicyRevision: value.PolicyRevision,
		}, nil
	case ApprovalAuthorityTrustedDevice:
		return ApprovalDecisionAuthority{
			Kind:                  ApprovalAuthorityTrustedDevice,
			TenantID:              value.TenantID,
			UserID:                value.UserID,
			DeviceID:              value.DeviceID,
			AuthorizationRevision: value.AuthorizationRevision,
			DeviceKeyFingerprint:  value.DeviceKeyFingerprint,
			PolicyRevision:        value.PolicyRevision,
		}, nil
	default:
		return ApprovalDecisionAuthority{}, ErrInvalid
	}
}

func (value ApprovalResolutionRecord) Status() ApprovalStatus {
	if value.Decision == ApprovalApprove {
		return ApprovalApproved
	}
	return ApprovalDenied
}

func ValidateTrustedApprovalBindings(
	device TrustedDeviceRecord,
	decision ToolPolicyDecision,
	workspaceOwnerUserID string,
	request TrustedApprovalRequest,
	now time.Time,
) (VerifiedTrustedApproval, error) {
	now = now.UTC()
	if now.IsZero() || !device.Active || !validToolIdentifier(workspaceOwnerUserID) {
		return VerifiedTrustedApproval{}, ErrInvalid
	}
	if decision.Validate() != nil || device.Validate() != nil {
		return VerifiedTrustedApproval{}, ErrInvalid
	}
	if !device.MatchesOwner(decision.TenantID, workspaceOwnerUserID) {
		return VerifiedTrustedApproval{}, ErrConflict
	}
	challenge := request.Challenge
	auth := request.Authentication
	if !auth.MatchesDevice(device) {
		return VerifiedTrustedApproval{}, ErrConflict
	}
	if !challenge.MatchesDecision(decision) {
		return VerifiedTrustedApproval{}, ErrConflict
	}
	if !challenge.WithinValidityWindow(now) {
		return VerifiedTrustedApproval{}, ErrInvalid
	}
	if _, err := decodeEd25519SignatureBytes(auth.Signature); err != nil {
		return VerifiedTrustedApproval{}, ErrInvalid
	}
	return VerifiedTrustedApproval{
		Challenge:             challenge,
		TenantID:              device.TenantID,
		UserID:                device.UserID,
		DeviceID:              device.DeviceID,
		AuthorizationRevision: device.AuthorizationRevision,
		KeyFingerprint:        device.KeyFingerprint,
		VerifiedAtMs:          now.UnixMilli(),
	}, nil
}

func BuildTrustedApprovalResolveCommand(verified VerifiedTrustedApproval) (ResolveApprovalCommand, ApprovalResolutionRecord, error) {
	resolvedAt := time.UnixMilli(verified.VerifiedAtMs).UTC()
	respondedAt := time.UnixMilli(verified.Challenge.IssuedAtMs).UTC()
	expiresAt := time.UnixMilli(verified.Challenge.ExpiresAtMs).UTC()
	record := ApprovalResolutionRecord{
		TenantID:              verified.TenantID,
		ApprovalID:            verified.Challenge.ApprovalID,
		ExpectedVersion:       verified.Challenge.ExpectedVersion,
		WorkspaceID:           verified.Challenge.WorkspaceID,
		RunID:                 verified.Challenge.RunID,
		ToolRequestDigest:     verified.Challenge.ToolRequestDigest,
		PolicyRevision:        verified.Challenge.PolicyRevision,
		ChallengeID:           verified.Challenge.ChallengeID,
		AuthorityKind:         ApprovalAuthorityTrustedDevice,
		UserID:                verified.UserID,
		DeviceID:              verified.DeviceID,
		AuthorizationRevision: verified.AuthorizationRevision,
		DeviceKeyFingerprint:  verified.KeyFingerprint,
		Decision:              verified.Challenge.Decision,
		RespondedAt:           respondedAt,
		ExpiresAt:             expiresAt,
		ResolvedAt:            resolvedAt,
	}
	if err := record.Validate(); err != nil {
		return ResolveApprovalCommand{}, ApprovalResolutionRecord{}, err
	}
	authority, err := record.Authority()
	if err != nil {
		return ResolveApprovalCommand{}, ApprovalResolutionRecord{}, err
	}
	command := ResolveApprovalCommand{
		CommandID:         verified.Challenge.ChallengeID,
		ApprovalID:        verified.Challenge.ApprovalID,
		ExpectedVersion:   verified.Challenge.ExpectedVersion,
		WorkspaceID:       verified.Challenge.WorkspaceID,
		RunID:             verified.Challenge.RunID,
		ToolRequestDigest: verified.Challenge.ToolRequestDigest,
		Authority:         authority,
		Decision:          verified.Challenge.Decision,
		RespondedAtMs:     verified.VerifiedAtMs,
		ExpiresAtMs:       verified.Challenge.ExpiresAtMs,
	}
	return command, record, nil
}

func (decision ToolPolicyDecision) MatchesToolRequestFact(fact ToolRequestFact) bool {
	return decision.MatchesToolRequestScope(fact) && decision.ToolRequestDigest == fact.RequestDigest
}

func (decision ToolPolicyDecision) MatchesToolRequestScope(fact ToolRequestFact) bool {
	return decision.ApprovalID == fact.ApprovalID && decision.WorkspaceID == fact.WorkspaceID && decision.RunID == fact.RunID
}

func BuildPolicyResolveCommand(decision ToolPolicyDecision, fact ToolRequestFact, now time.Time) (ResolveApprovalCommand, error) {
	now = now.UTC()
	if decision.Validate() != nil || fact.Validate(now) != nil || !decision.MatchesToolRequestFact(fact) {
		return ResolveApprovalCommand{}, ErrInvalid
	}
	var resolvedDecision ApprovalDecision
	switch decision.Action {
	case ToolPolicyDeny:
		resolvedDecision = ApprovalDeny
	case ToolPolicyAllow:
		riskRank, valid := EffectiveToolRisk(fact).rank()
		if !valid || riskRank >= 3 {
			return ResolveApprovalCommand{}, ErrConflict
		}
		resolvedDecision = ApprovalApprove
	default:
		return ResolveApprovalCommand{}, ErrConflict
	}
	return ResolveApprovalCommand{
		CommandID:         "policy_" + decision.ToolRequestDigest[:32],
		ApprovalID:        decision.ApprovalID,
		ExpectedVersion:   fact.ExpectedVersion,
		WorkspaceID:       decision.WorkspaceID,
		RunID:             decision.RunID,
		ToolRequestDigest: decision.ToolRequestDigest,
		Authority: ApprovalDecisionAuthority{
			Kind:           ApprovalAuthorityEnterprisePolicy,
			TenantID:       decision.TenantID,
			PolicyRevision: decision.PolicyRevision,
		},
		Decision:      resolvedDecision,
		RespondedAtMs: now.UnixMilli(),
		ExpiresAtMs:   fact.ExpiresAt.UTC().UnixMilli(),
	}, nil
}

func constantTimeStringEqual(left, right string) bool {
	if len(left) != len(right) {
		return false
	}
	var diff byte
	for index := 0; index < len(left); index++ {
		diff |= left[index] ^ right[index]
	}
	return diff == 0
}
