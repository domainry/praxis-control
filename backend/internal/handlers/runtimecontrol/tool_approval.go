package runtimecontrol

import (
	"context"
	"errors"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type ToolApprovalGovernanceCapabilities interface {
	GetToolPolicy(context.Context, string) (domain.ToolPolicy, error)
	RecordToolPolicyDecision(context.Context, domain.ToolRequestFact, domain.ToolPolicyDecision, string) (domain.ToolPolicyDecision, bool, error)
	ResolveConversationRuntime(context.Context, string, string, domain.WorkspaceID) (domain.ConversationRuntime, error)
	ResolveApproval(context.Context, time.Time, string, string, string, domain.ResolveApprovalCommand) (domain.ResolveApprovalResult, error)
}

type ToolApprovalGovernanceOutcome struct {
	Decision                domain.ToolPolicyDecision
	Replayed                bool
	RequiresTrustedApproval bool
	RuntimeResult           *domain.ResolveApprovalResult
}

func EvaluateAndGovernToolRequest(
	ctx context.Context,
	caps ToolApprovalGovernanceCapabilities,
	tenantID string,
	ownerUserID string,
	fact domain.ToolRequestFact,
	now time.Time,
) (ToolApprovalGovernanceOutcome, error) {
	now = now.UTC()
	if ctx == nil || caps == nil || now.IsZero() {
		return ToolApprovalGovernanceOutcome{}, domain.ErrInvalid
	}
	if !ValidTenantID(tenantID) || !ValidScopeIdentifier(ownerUserID) {
		return ToolApprovalGovernanceOutcome{}, domain.ErrInvalid
	}
	if err := fact.Validate(now); err != nil {
		return ToolApprovalGovernanceOutcome{}, err
	}
	runtimeTarget, err := caps.ResolveConversationRuntime(ctx, tenantID, ownerUserID, domain.WorkspaceID(fact.WorkspaceID))
	if err != nil {
		return ToolApprovalGovernanceOutcome{}, err
	}
	policy, err := caps.GetToolPolicy(ctx, tenantID)
	if errors.Is(err, domain.ErrNotFound) {
		policy, err = domain.DefaultToolPolicy(tenantID, now)
	}
	if err != nil {
		return ToolApprovalGovernanceOutcome{}, err
	}
	decision, err := domain.EvaluateToolPolicy(policy, fact, now)
	if err != nil {
		return ToolApprovalGovernanceOutcome{}, err
	}
	fingerprint, err := domain.ToolPolicyRequestFingerprint(fact)
	if err != nil {
		return ToolApprovalGovernanceOutcome{}, err
	}
	recorded, replayed, err := caps.RecordToolPolicyDecision(ctx, fact, decision, fingerprint)
	if err != nil {
		return ToolApprovalGovernanceOutcome{}, err
	}
	if recorded.Action == domain.ToolPolicyRequireApproval {
		return ToolApprovalGovernanceOutcome{
			Decision:                recorded,
			Replayed:                replayed,
			RequiresTrustedApproval: true,
		}, nil
	}
	command, err := domain.BuildPolicyResolveCommand(recorded, fact, now)
	if err != nil {
		return ToolApprovalGovernanceOutcome{}, err
	}
	result, err := caps.ResolveApproval(ctx, now, tenantID, string(runtimeTarget.RuntimeID), fact.WorkspaceID, command)
	if err != nil {
		return ToolApprovalGovernanceOutcome{}, err
	}
	return ToolApprovalGovernanceOutcome{
		Decision:                recorded,
		Replayed:                replayed,
		RequiresTrustedApproval: false,
		RuntimeResult:           &result,
	}, nil
}

type TrustedApprovalResolutionCapabilities interface {
	LoadToolPolicyDecisionByApproval(context.Context, string, string) (domain.ToolPolicyDecision, error)
	LoadTrustedDevice(context.Context, string, string, string) (domain.TrustedDeviceRecord, error)
	VerifyTrustedApprovalSignature(domain.TrustedDeviceRecord, domain.TrustedApprovalRequest) bool
	ResolveConversationRuntime(context.Context, string, string, domain.WorkspaceID) (domain.ConversationRuntime, error)
	ClaimApprovalResolution(context.Context, domain.ApprovalResolutionRecord) (domain.ApprovalResolutionRecord, bool, error)
	ResolveApproval(context.Context, time.Time, string, string, string, domain.ResolveApprovalCommand) (domain.ResolveApprovalResult, error)
}

func ResolveTrustedApproval(
	ctx context.Context,
	caps TrustedApprovalResolutionCapabilities,
	tenantID string,
	userID string,
	request domain.TrustedApprovalRequest,
	now time.Time,
) (domain.ResolveApprovalResult, error) {
	now = now.UTC()
	if ctx == nil || caps == nil || now.IsZero() {
		return domain.ResolveApprovalResult{}, domain.ErrInvalid
	}
	if !ValidTenantID(tenantID) || !ValidScopeIdentifier(userID) {
		return domain.ResolveApprovalResult{}, domain.ErrInvalid
	}
	decision, err := caps.LoadToolPolicyDecisionByApproval(ctx, tenantID, request.Challenge.ApprovalID)
	if err != nil {
		if errors.Is(err, domain.ErrNotFound) {
			return domain.NewApprovalNotFoundResult(), nil
		}
		return domain.ResolveApprovalResult{}, err
	}
	runtimeTarget, err := caps.ResolveConversationRuntime(ctx, tenantID, userID, domain.WorkspaceID(decision.WorkspaceID))
	if err != nil {
		return domain.ResolveApprovalResult{}, err
	}
	device, err := caps.LoadTrustedDevice(ctx, tenantID, userID, request.Authentication.DeviceID)
	if err != nil {
		return domain.ResolveApprovalResult{}, err
	}
	verified, err := domain.ValidateTrustedApprovalBindings(device, decision, userID, request, now)
	if err != nil {
		return domain.ResolveApprovalResult{}, err
	}
	if !caps.VerifyTrustedApprovalSignature(device, request) {
		return domain.ResolveApprovalResult{}, domain.ErrInvalid
	}
	command, record, err := domain.BuildTrustedApprovalResolveCommand(verified)
	if err != nil {
		return domain.ResolveApprovalResult{}, err
	}
	existing, replayed, err := caps.ClaimApprovalResolution(ctx, record)
	if err != nil {
		if errors.Is(err, domain.ErrConflict) {
			return domain.NewApprovalConflictResult(domain.ApprovalConflictSummary{
				ApprovalID:     request.Challenge.ApprovalID,
				CurrentStatus:  existing.Status(),
				CurrentVersion: existing.ExpectedVersion + 1,
			}), nil
		}
		return domain.ResolveApprovalResult{}, err
	}
	if replayed {
		authority, authErr := existing.Authority()
		if authErr != nil {
			return domain.ResolveApprovalResult{}, authErr
		}
		return domain.NewAlreadyResolvedApprovalResult(domain.ApprovalResolutionSummary{
			ApprovalID:   existing.ApprovalID,
			Status:       existing.Status(),
			Authority:    &authority,
			ResolvedAtMs: existing.ResolvedAt.UTC().UnixMilli(),
			Version:      existing.ExpectedVersion + 1,
		}), nil
	}
	return caps.ResolveApproval(ctx, now, tenantID, string(runtimeTarget.RuntimeID), decision.WorkspaceID, command)
}
