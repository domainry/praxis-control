package runtimecontrol

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type DeliveryEvidenceCapabilities interface {
	ResolveRuntimeWorkspaceOwner(context.Context, string, domain.RuntimeID, domain.WorkspaceID) (domain.RuntimeWorkspaceOwner, error)
	FetchRuntimeExecutionEvidence(context.Context, time.Time, string, string, string, string, string) (domain.RuntimeExecutionEvidence, error)
	LoadObservedTestReceipt(context.Context, string, domain.WorkspaceID, string, string) (*domain.ObservedTestReceipt, error)
	LoadObservedDeployReceipt(context.Context, string, domain.WorkspaceID, string, string) (*domain.ObservedDeployReceipt, error)
	RecordVerifiedDeliveryReceipt(context.Context, domain.VerifiedDeliveryReceipt) (domain.VerifiedDeliveryReceipt, bool, error)
}

type DeliveryCompletionRequest struct {
	TenantID       string
	RuntimeID      domain.RuntimeID
	WorkspaceID    domain.WorkspaceID
	SessionID      string
	RunID          string
	Policy         domain.DeliveryVerificationPolicy
	AgentClaimText string
}

type DeliveryCompletionOutcome struct {
	Receipt  domain.VerifiedDeliveryReceipt
	Replayed bool
}

func EvaluateDeliveryCompletion(
	ctx context.Context,
	caps DeliveryEvidenceCapabilities,
	request DeliveryCompletionRequest,
	now time.Time,
) (DeliveryCompletionOutcome, error) {
	now = now.UTC()
	if ctx == nil || caps == nil || now.IsZero() {
		return DeliveryCompletionOutcome{}, domain.ErrInvalid
	}
	if !ValidTenantID(request.TenantID) || request.RuntimeID.Validate() != nil || request.WorkspaceID.Validate() != nil {
		return DeliveryCompletionOutcome{}, domain.ErrInvalid
	}
	if request.SessionID == "" || request.RunID == "" {
		return DeliveryCompletionOutcome{}, domain.ErrInvalid
	}

	owner, err := caps.ResolveRuntimeWorkspaceOwner(ctx, request.TenantID, request.RuntimeID, request.WorkspaceID)
	if err != nil {
		return DeliveryCompletionOutcome{}, err
	}
	if owner.Validate() != nil || !owner.MatchesTarget(request.TenantID, request.RuntimeID, request.WorkspaceID) {
		return DeliveryCompletionOutcome{}, domain.ErrDeliveryEvidenceTampered
	}

	evidence, err := caps.FetchRuntimeExecutionEvidence(
		ctx, now, owner.TenantID, string(owner.RuntimeID), string(owner.WorkspaceID), request.SessionID, request.RunID,
	)
	if err != nil {
		return DeliveryCompletionOutcome{}, err
	}
	testReceipt, err := caps.LoadObservedTestReceipt(ctx, owner.TenantID, owner.WorkspaceID, request.SessionID, request.RunID)
	if err != nil {
		return DeliveryCompletionOutcome{}, err
	}
	deployReceipt, err := caps.LoadObservedDeployReceipt(ctx, owner.TenantID, owner.WorkspaceID, request.SessionID, request.RunID)
	if err != nil {
		return DeliveryCompletionOutcome{}, err
	}

	receipt, err := domain.EvaluateDeliveryReceipt(domain.DeliveryEvidenceBundle{
		Owner:             owner,
		ExpectedSessionID: request.SessionID,
		ExpectedRunID:     request.RunID,
		ExecutionEvidence: evidence,
		TestReceipt:       testReceipt,
		DeployReceipt:     deployReceipt,
		AgentClaimText:    request.AgentClaimText,
	}, request.Policy, now)
	if err != nil {
		return DeliveryCompletionOutcome{}, err
	}

	stored, replayed, err := caps.RecordVerifiedDeliveryReceipt(ctx, receipt)
	if err != nil {
		return DeliveryCompletionOutcome{}, err
	}
	return DeliveryCompletionOutcome{
		Receipt:  stored,
		Replayed: replayed,
	}, nil
}
