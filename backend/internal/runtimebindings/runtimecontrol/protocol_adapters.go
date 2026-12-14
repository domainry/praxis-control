package runtimecontrol

import (
	"crypto/ed25519"
	"encoding/base64"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func ToolRequestFactFromProtocol(
	approvalID string,
	expectedVersion uint64,
	fact protocol.ToolRequestFact,
	now time.Time,
) (domain.ToolRequestFact, error) {
	if protocol.ValidateToolRequestFact(fact) != nil {
		return domain.ToolRequestFact{}, domain.ErrInvalid
	}
	converted := domain.ToolRequestFact{
		ApprovalID:      approvalID,
		WorkspaceID:     string(fact.WorkspaceID),
		SessionID:       string(fact.SessionID),
		RunID:           string(fact.RunID),
		Origin:          domain.ToolRequestOrigin(fact.Origin),
		Provider:        fact.Provider,
		Capability:      domain.ToolCapability(fact.Capability),
		MinimumRisk:     domain.ToolRiskLevel(fact.MinimumRisk),
		PayloadDigest:   fact.PayloadDigest,
		RequestDigest:   fact.RequestDigest,
		RequestedAt:     time.UnixMilli(int64(fact.RequestedAt)).UTC(),
		ExpiresAt:       time.UnixMilli(int64(fact.ExpiresAt)).UTC(),
		ExpectedVersion: expectedVersion,
	}
	if err := converted.Validate(now); err != nil {
		return domain.ToolRequestFact{}, err
	}
	return converted, nil
}

func TrustedApprovalRequestFromProtocol(request protocol.TrustedApprovalRequest) domain.TrustedApprovalRequest {
	return domain.TrustedApprovalRequest{
		Challenge: domain.TrustedApprovalChallenge{
			ChallengeID:       string(request.Challenge.ChallengeID),
			ApprovalID:        string(request.Challenge.ApprovalID),
			ExpectedVersion:   request.Challenge.ExpectedVersion,
			WorkspaceID:       string(request.Challenge.WorkspaceID),
			RunID:             string(request.Challenge.RunID),
			ToolRequestDigest: request.Challenge.ToolRequestDigest,
			PolicyRevision:    request.Challenge.PolicyRevision,
			Decision:          domain.ApprovalDecision(request.Challenge.Decision),
			IssuedAtMs:        int64(request.Challenge.IssuedAt),
			ExpiresAtMs:       int64(request.Challenge.ExpiresAt),
		},
		Authentication: domain.DeviceAuthentication{
			DeviceID:       string(request.Authentication.DeviceID),
			KeyFingerprint: request.Authentication.KeyFingerprint,
			Signature:      request.Authentication.Signature,
		},
	}
}

func VerifyTrustedApprovalSignature(device domain.TrustedDeviceRecord, request domain.TrustedApprovalRequest) bool {
	if device.Validate() != nil {
		return false
	}
	publicKey, err := base64.RawURLEncoding.DecodeString(device.PublicKeyBase64)
	if err != nil || len(publicKey) != ed25519.PublicKeySize || base64.RawURLEncoding.EncodeToString(publicKey) != device.PublicKeyBase64 {
		return false
	}
	signature, err := base64.RawURLEncoding.DecodeString(request.Authentication.Signature)
	if err != nil || len(signature) != ed25519.SignatureSize || base64.RawURLEncoding.EncodeToString(signature) != request.Authentication.Signature {
		return false
	}
	signingPayload, err := protocol.TrustedApprovalSigningPayload(protocol.TrustedApprovalChallenge{
		ChallengeID:       protocol.CommandID(request.Challenge.ChallengeID),
		ApprovalID:        protocol.ApprovalID(request.Challenge.ApprovalID),
		ExpectedVersion:   request.Challenge.ExpectedVersion,
		WorkspaceID:       protocol.WorkspaceID(request.Challenge.WorkspaceID),
		RunID:             protocol.RunID(request.Challenge.RunID),
		ToolRequestDigest: request.Challenge.ToolRequestDigest,
		PolicyRevision:    request.Challenge.PolicyRevision,
		Decision:          protocol.ApprovalDecision(request.Challenge.Decision),
		IssuedAt:          protocol.UnixMillis(request.Challenge.IssuedAtMs),
		ExpiresAt:         protocol.UnixMillis(request.Challenge.ExpiresAtMs),
	})
	if err != nil {
		return false
	}
	return ed25519.Verify(ed25519.PublicKey(publicKey), signingPayload, signature)
}

func ResolveApprovalCommandToProtocol(command domain.ResolveApprovalCommand) (protocol.ResolveApprovalCommand, error) {
	var authority protocol.ApprovalDecisionAuthority
	switch command.Authority.Kind {
	case domain.ApprovalAuthorityEnterprisePolicy:
		authority = protocol.NewEnterprisePolicyAuthority(protocol.EnterprisePolicyAuthority{
			TenantID:       command.Authority.TenantID,
			PolicyRevision: command.Authority.PolicyRevision,
		})
	case domain.ApprovalAuthorityTrustedDevice:
		authority = protocol.NewTrustedDeviceAuthority(protocol.TrustedDeviceAuthority{
			TenantID:              command.Authority.TenantID,
			UserID:                command.Authority.UserID,
			DeviceID:              protocol.DeviceID(command.Authority.DeviceID),
			AuthorizationRevision: command.Authority.AuthorizationRevision,
			DeviceKeyFingerprint:  command.Authority.DeviceKeyFingerprint,
			PolicyRevision:        command.Authority.PolicyRevision,
		})
	default:
		return protocol.ResolveApprovalCommand{}, domain.ErrInvalid
	}
	return protocol.ResolveApprovalCommand{
		CommandID:         protocol.CommandID(command.CommandID),
		ApprovalID:        protocol.ApprovalID(command.ApprovalID),
		ExpectedVersion:   command.ExpectedVersion,
		WorkspaceID:       protocol.WorkspaceID(command.WorkspaceID),
		RunID:             protocol.RunID(command.RunID),
		ToolRequestDigest: command.ToolRequestDigest,
		Authority:         authority,
		Decision:          protocol.ApprovalDecision(command.Decision),
		RespondedAt:       protocol.UnixMillis(command.RespondedAtMs),
		ExpiresAt:         protocol.UnixMillis(command.ExpiresAtMs),
	}, nil
}

func RuntimeFactFromProtocol(fact protocol.RuntimeFact) (domain.RuntimeFact, error) {
	sessionID := ""
	if fact.SessionID != nil {
		sessionID = string(*fact.SessionID)
	}
	converted := domain.RuntimeFact{
		SourceEventID:  string(fact.SourceEventID),
		WorkspaceID:    domain.WorkspaceID(fact.WorkspaceID),
		SourceSequence: uint64(fact.SourceSequence),
		SessionID:      sessionID,
		OccurredAtMs:   int64(fact.OccurredAt),
		FactKind:       domain.RuntimeFactKind(fact.Data.Kind()),
	}
	switch fact.Data.Kind() {
	case protocol.RuntimeFactWorkspaceStatusChanged:
		payload, ok := fact.Data.WorkspaceStatusChanged()
		if !ok {
			return domain.RuntimeFact{}, domain.ErrInvalid
		}
		converted.PreviousStatus = string(payload.Previous)
		converted.CurrentStatus = string(payload.Current)
	case protocol.RuntimeFactRuntimeStatusChanged:
		payload, ok := fact.Data.RuntimeStatusChanged()
		if !ok {
			return domain.RuntimeFact{}, domain.ErrInvalid
		}
		converted.RuntimeID = string(payload.RuntimeID)
		converted.PreviousStatus = string(payload.Previous)
		converted.CurrentStatus = string(payload.Current)
	case protocol.RuntimeFactRunCreated:
		payload, ok := fact.Data.RunCreated()
		if !ok {
			return domain.RuntimeFact{}, domain.ErrInvalid
		}
		converted.RunID = string(payload.RunID)
		converted.CurrentStatus = string(payload.Status)
	case protocol.RuntimeFactRunStatusChanged:
		payload, ok := fact.Data.RunStatusChanged()
		if !ok {
			return domain.RuntimeFact{}, domain.ErrInvalid
		}
		converted.RunID = string(payload.RunID)
		converted.PreviousStatus = string(payload.Previous)
		converted.CurrentStatus = string(payload.Current)
	case protocol.RuntimeFactApprovalRequested:
		payload, ok := fact.Data.ApprovalRequested()
		if !ok {
			return domain.RuntimeFact{}, domain.ErrInvalid
		}
		converted.ApprovalID = string(payload.ApprovalID)
		converted.RunID = string(payload.RunID)
		converted.CurrentStatus = string(payload.Status)
	case protocol.RuntimeFactApprovalResolved:
		payload, ok := fact.Data.ApprovalResolved()
		if !ok {
			return domain.RuntimeFact{}, domain.ErrInvalid
		}
		converted.ApprovalID = string(payload.ApprovalID)
		converted.CurrentStatus = string(payload.Status)
	default:
		return domain.RuntimeFact{}, domain.ErrInvalid
	}
	return converted, nil
}

func RuntimeFactBatchFromProtocol(batch protocol.RuntimeFactBatch) (domain.RuntimeFactBatch, error) {
	facts := make([]domain.RuntimeFact, 0, len(batch.Facts))
	for _, fact := range batch.Facts {
		converted, err := RuntimeFactFromProtocol(fact)
		if err != nil {
			return domain.RuntimeFactBatch{}, err
		}
		facts = append(facts, converted)
	}
	return domain.RuntimeFactBatch{
		WorkspaceID:  domain.WorkspaceID(batch.WorkspaceID),
		Facts:        facts,
		LastSequence: uint64(batch.LastSequence),
		HasMore:      batch.HasMore,
	}, nil
}

func ExternalAgentUsageObservationFromProtocol(observation protocol.ExternalAgentUsageObservation) domain.ExternalAgentUsageObservation {
	return domain.ExternalAgentUsageObservation{
		ObservationID:  string(observation.ObservationID),
		WorkspaceID:    domain.WorkspaceID(observation.WorkspaceID),
		SourceSequence: uint64(observation.SourceSequence),
		SessionID:      string(observation.SessionID),
		RunID:          string(observation.RunID),
		MessageID:      string(observation.MessageID),
		AgentProvider:  observation.AgentProvider,
		ProviderModel:  observation.ProviderModel,
		Tokens: domain.ObservedExternalAgentTokens{
			Input:      observation.Tokens.Input,
			Output:     observation.Tokens.Output,
			CacheRead:  observation.Tokens.CacheRead,
			CacheWrite: observation.Tokens.CacheWrite,
		},
		ObservedAtMs: int64(observation.ObservedAt),
	}
}

func ExternalAgentUsageBatchFromProtocol(batch protocol.ExternalAgentUsageObservationBatch) domain.ExternalAgentUsageObservationBatch {
	observations := make([]domain.ExternalAgentUsageObservation, 0, len(batch.Observations))
	for _, observation := range batch.Observations {
		observations = append(observations, ExternalAgentUsageObservationFromProtocol(observation))
	}
	return domain.ExternalAgentUsageObservationBatch{
		WorkspaceID:  domain.WorkspaceID(batch.WorkspaceID),
		Observations: observations,
		LastSequence: uint64(batch.LastSequence),
		HasMore:      batch.HasMore,
	}
}
