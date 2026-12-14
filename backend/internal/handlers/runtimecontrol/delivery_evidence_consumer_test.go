package runtimecontrol

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type deliveryEvidenceStub struct {
	mu            sync.Mutex
	owner         domain.RuntimeWorkspaceOwner
	evidence      domain.RuntimeExecutionEvidence
	testReceipt   *domain.ObservedTestReceipt
	deployReceipt *domain.ObservedDeployReceipt
	recorded      map[string]domain.VerifiedDeliveryReceipt
}

func newDeliveryEvidenceStub(now time.Time) *deliveryEvidenceStub {
	branch := "feat/e5-007"
	head := "abcdef0123456789abcdef0123456789abcdef01"
	return &deliveryEvidenceStub{
		owner: domain.RuntimeWorkspaceOwner{
			TenantID:         "tenant-1",
			UserID:           "user-1",
			RuntimeID:        "runtime-1",
			WorkspaceID:      "workspace-1",
			ExecutionProfile: "standard",
		},
		evidence: domain.RuntimeExecutionEvidence{
			ContractVersion: domain.ExecutionEvidenceContractVersion,
			WorkspaceID:     "workspace-1",
			SessionID:       "session-1",
			RunID:           "run-1",
			RunStatus:       domain.ExecutionRunCompleted,
			ObservedAt:      now.UnixMilli(),
			Repository: domain.ExecutionRepositoryFact{
				Branch:              &branch,
				Head:                &head,
				Clean:               true,
				ObservedChangeCount: 0,
			},
			PullRequest: domain.ExecutionPullRequestObservation{
				Provider: "github",
				PullRequest: &domain.ExecutionPullRequestFact{
					Number:      108,
					Title:       "Verified delivery receipt",
					State:       "OPEN",
					URL:         "https://github.com/domainry/praxis-control/pull/108",
					IsDraft:     false,
					HeadRefName: branch,
					BaseRefName: "main",
				},
			},
		},
		testReceipt: &domain.ObservedTestReceipt{
			ReceiptID:   "ci-test-108",
			TenantID:    "tenant-1",
			RuntimeID:   "runtime-1",
			WorkspaceID: "workspace-1",
			SessionID:   "session-1",
			RunID:       "run-1",
			CommitSHA:   head,
			SuiteID:     "go-test-race",
			Status:      domain.VerificationReceiptPassed,
			ObservedAt:  now,
		},
		deployReceipt: &domain.ObservedDeployReceipt{
			ReceiptID:    "deploy-108",
			TenantID:     "tenant-1",
			RuntimeID:    "runtime-1",
			WorkspaceID:  "workspace-1",
			SessionID:    "session-1",
			RunID:        "run-1",
			CommitSHA:    head,
			Environment:  "production",
			DeploymentID: "rel-20261214",
			Status:       domain.VerificationReceiptPassed,
			ObservedAt:   now,
		},
		recorded: make(map[string]domain.VerifiedDeliveryReceipt),
	}
}

func (s *deliveryEvidenceStub) ResolveRuntimeWorkspaceOwner(_ context.Context, _ string, _ domain.RuntimeID, _ domain.WorkspaceID) (domain.RuntimeWorkspaceOwner, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.owner, nil
}

func (s *deliveryEvidenceStub) FetchRuntimeExecutionEvidence(_ context.Context, _ time.Time, _, _, _, _, _ string) (domain.RuntimeExecutionEvidence, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.evidence, nil
}

func (s *deliveryEvidenceStub) LoadObservedTestReceipt(_ context.Context, _ string, _ domain.WorkspaceID, _, _ string) (*domain.ObservedTestReceipt, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.testReceipt, nil
}

func (s *deliveryEvidenceStub) LoadObservedDeployReceipt(_ context.Context, _ string, _ domain.WorkspaceID, _, _ string) (*domain.ObservedDeployReceipt, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.deployReceipt, nil
}

func (s *deliveryEvidenceStub) RecordVerifiedDeliveryReceipt(_ context.Context, receipt domain.VerifiedDeliveryReceipt) (domain.VerifiedDeliveryReceipt, bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	key := receipt.TenantID + ":" + string(receipt.WorkspaceID) + ":" + receipt.RunID
	if existing, ok := s.recorded[key]; ok {
		if existing.Equivalent(receipt) {
			return existing, true, nil
		}
		return existing, false, domain.ErrConflict
	}
	s.recorded[key] = receipt
	return receipt, false, nil
}

func TestEvaluateDeliveryCompletionAcceptsVerifiedReceiptsAndIsIdempotent(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	stub := newDeliveryEvidenceStub(now)
	req := DeliveryCompletionRequest{
		TenantID:    "tenant-1",
		RuntimeID:   "runtime-1",
		WorkspaceID: "workspace-1",
		SessionID:   "session-1",
		RunID:       "run-1",
		Policy: domain.DeliveryVerificationPolicy{
			RequireCleanRepository: true,
			RequirePullRequest:     true,
			RequireTestReceipt:     true,
			RequireDeployReceipt:   true,
		},
	}

	first, err := EvaluateDeliveryCompletion(t.Context(), stub, req, now)
	if err != nil || first.Replayed {
		t.Fatalf("first delivery completion failed: outcome=%+v err=%v", first, err)
	}
	if first.Receipt.PullRequestNumber != 108 || first.Receipt.TestReceiptID != "ci-test-108" || first.Receipt.DeployReceiptID != "deploy-108" {
		t.Fatalf("unexpected verified delivery receipt: %+v", first.Receipt)
	}

	// Concurrent idempotent replays under -race
	var wg sync.WaitGroup
	errs := make([]error, 4)
	replayed := make([]bool, 4)
	for i := 0; i < 4; i++ {
		wg.Add(1)
		go func(idx int) {
			defer wg.Done()
			out, callErr := EvaluateDeliveryCompletion(t.Context(), stub, req, now)
			errs[idx] = callErr
			replayed[idx] = out.Replayed
		}(i)
	}
	wg.Wait()
	for i := range errs {
		if errs[i] != nil || !replayed[i] {
			t.Fatalf("replay %d failed: replayed=%t err=%v", i, replayed[i], errs[i])
		}
	}
}

func TestEvaluateDeliveryCompletionRejectsAgentClaimsWithoutObservedReceipts(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	strictPolicy := domain.DeliveryVerificationPolicy{
		RequireCleanRepository: true,
		RequirePullRequest:     true,
		RequireTestReceipt:     true,
		RequireDeployReceipt:   true,
	}

	t.Run("agent claims tests passed and deployed with no observed receipts", func(t *testing.T) {
		stub := newDeliveryEvidenceStub(now)
		stub.testReceipt = nil
		stub.deployReceipt = nil
		req := DeliveryCompletionRequest{
			TenantID: "tenant-1", RuntimeID: "runtime-1", WorkspaceID: "workspace-1",
			SessionID: "session-1", RunID: "run-1", Policy: strictPolicy,
			AgentClaimText: "All unit tests passed and production deployment completed successfully!",
		}
		if _, err := EvaluateDeliveryCompletion(t.Context(), stub, req, now); !errors.Is(err, domain.ErrDeliveryEvidenceIncomplete) {
			t.Fatalf("expected ErrDeliveryEvidenceIncomplete, got %v", err)
		}
		if len(stub.recorded) != 0 {
			t.Fatalf("unverified delivery claim was persisted: %d", len(stub.recorded))
		}
	})

	t.Run("agent claims deployed while observed deploy receipt failed", func(t *testing.T) {
		stub := newDeliveryEvidenceStub(now)
		stub.deployReceipt.Status = domain.VerificationReceiptFailed
		req := DeliveryCompletionRequest{
			TenantID: "tenant-1", RuntimeID: "runtime-1", WorkspaceID: "workspace-1",
			SessionID: "session-1", RunID: "run-1", Policy: strictPolicy,
			AgentClaimText: "Deployed successfully!",
		}
		if _, err := EvaluateDeliveryCompletion(t.Context(), stub, req, now); !errors.Is(err, domain.ErrDeliveryEvidenceFailed) {
			t.Fatalf("expected ErrDeliveryEvidenceFailed, got %v", err)
		}
		if len(stub.recorded) != 0 {
			t.Fatalf("failed deployment was persisted: %d", len(stub.recorded))
		}
	})
}

func TestEvaluateDeliveryCompletionRejectsCrossWorkspaceAndCrossTenantTampering(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	strictPolicy := domain.DeliveryVerificationPolicy{
		RequireCleanRepository: true,
		RequirePullRequest:     true,
		RequireTestReceipt:     true,
		RequireDeployReceipt:   true,
	}
	baseReq := DeliveryCompletionRequest{
		TenantID: "tenant-1", RuntimeID: "runtime-1", WorkspaceID: "workspace-1",
		SessionID: "session-1", RunID: "run-1", Policy: strictPolicy,
	}

	t.Run("cross-workspace execution evidence rejected", func(t *testing.T) {
		stub := newDeliveryEvidenceStub(now)
		stub.evidence.WorkspaceID = "workspace-other"
		if _, err := EvaluateDeliveryCompletion(t.Context(), stub, baseReq, now); !errors.Is(err, domain.ErrDeliveryEvidenceTampered) {
			t.Fatalf("expected ErrDeliveryEvidenceTampered, got %v", err)
		}
		if len(stub.recorded) != 0 {
			t.Fatalf("tampered receipt persisted")
		}
	})

	t.Run("cross-tenant test receipt rejected", func(t *testing.T) {
		stub := newDeliveryEvidenceStub(now)
		stub.testReceipt.TenantID = "tenant-attacker"
		if _, err := EvaluateDeliveryCompletion(t.Context(), stub, baseReq, now); !errors.Is(err, domain.ErrDeliveryEvidenceTampered) {
			t.Fatalf("expected ErrDeliveryEvidenceTampered, got %v", err)
		}
		if len(stub.recorded) != 0 {
			t.Fatalf("tampered receipt persisted")
		}
	})

	t.Run("cross-tenant owner binding mismatch rejected", func(t *testing.T) {
		stub := newDeliveryEvidenceStub(now)
		stub.owner.TenantID = "tenant-other"
		if _, err := EvaluateDeliveryCompletion(t.Context(), stub, baseReq, now); !errors.Is(err, domain.ErrDeliveryEvidenceTampered) {
			t.Fatalf("expected ErrDeliveryEvidenceTampered, got %v", err)
		}
		if len(stub.recorded) != 0 {
			t.Fatalf("tampered owner receipt persisted")
		}
	})
}
