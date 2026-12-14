package runtimecontrol

import (
	"errors"
	"fmt"
	"strings"
	"testing"
	"time"
)

func strPtr(v string) *string { return &v }

func fullDeliveryBundle(now time.Time) DeliveryEvidenceBundle {
	return DeliveryEvidenceBundle{
		Owner: RuntimeWorkspaceOwner{
			TenantID:         "tenant-1",
			UserID:           "user-1",
			RuntimeID:        "runtime-1",
			WorkspaceID:      "workspace-1",
			ExecutionProfile: "standard",
		},
		ExpectedSessionID: "session-1",
		ExpectedRunID:     "run-1",
		ExecutionEvidence: RuntimeExecutionEvidence{
			ContractVersion: ExecutionEvidenceContractVersion,
			WorkspaceID:     "workspace-1",
			SessionID:       "session-1",
			RunID:           "run-1",
			RunStatus:       ExecutionRunCompleted,
			ObservedAt:      now.UnixMilli(),
			Repository: ExecutionRepositoryFact{
				Branch:              strPtr("feat/verified-delivery"),
				Head:                strPtr("0123456789abcdef0123456789abcdef01234567"),
				Clean:               true,
				ObservedChangeCount: 0,
			},
			PullRequest: ExecutionPullRequestObservation{
				Provider: "github",
				PullRequest: &ExecutionPullRequestFact{
					Number:      42,
					Title:       "Implement verified delivery receipt",
					State:       "OPEN",
					URL:         "https://github.com/org/repo/pull/42",
					IsDraft:     false,
					HeadRefName: "feat/verified-delivery",
					BaseRefName: "main",
				},
			},
		},
		TestReceipt: &ObservedTestReceipt{
			ReceiptID:   "test-receipt-1",
			TenantID:    "tenant-1",
			RuntimeID:   "runtime-1",
			WorkspaceID: "workspace-1",
			SessionID:   "session-1",
			RunID:       "run-1",
			CommitSHA:   "0123456789abcdef0123456789abcdef01234567",
			SuiteID:     "ci/unit-and-race",
			Status:      VerificationReceiptPassed,
			ObservedAt:  now,
		},
		DeployReceipt: &ObservedDeployReceipt{
			ReceiptID:    "deploy-receipt-1",
			TenantID:     "tenant-1",
			RuntimeID:    "runtime-1",
			WorkspaceID:  "workspace-1",
			SessionID:    "session-1",
			RunID:        "run-1",
			CommitSHA:    "0123456789abcdef0123456789abcdef01234567",
			Environment:  "staging",
			DeploymentID: "deploy-42",
			Status:       VerificationReceiptPassed,
			ObservedAt:   now,
		},
	}
}

func TestEvaluateDeliveryReceiptAcceptsVerifiedObservedEvidence(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	policy := DeliveryVerificationPolicy{
		RequireCleanRepository: true,
		RequirePullRequest:     true,
		RequireTestReceipt:     true,
		RequireDeployReceipt:   true,
	}
	bundle := fullDeliveryBundle(now)

	receipt, err := EvaluateDeliveryReceipt(bundle, policy, now)
	if err != nil {
		t.Fatalf("EvaluateDeliveryReceipt failed: %v", err)
	}
	if receipt.TenantID != "tenant-1" || receipt.WorkspaceID != "workspace-1" ||
		receipt.PullRequestNumber != 42 || receipt.TestReceiptID != "test-receipt-1" ||
		receipt.DeployReceiptID != "deploy-receipt-1" {
		t.Fatalf("unexpected delivery receipt: %+v", receipt)
	}

	// Agent claim text must never change receipt digest or appear in formatting
	withClaim := bundle
	withClaim.AgentClaimText = "All tests passed and deployed to prod!"
	if formatted := fmt.Sprintf("%#v", withClaim); strings.Contains(formatted, "All tests passed") {
		t.Fatalf("bundle formatting leaked untrusted agent claim: %s", formatted)
	}
	receiptWithClaim, err := EvaluateDeliveryReceipt(withClaim, policy, now)
	if err != nil {
		t.Fatalf("EvaluateDeliveryReceipt with claim failed: %v", err)
	}
	if !receipt.Equivalent(receiptWithClaim) {
		t.Fatalf("untrusted AgentClaimText altered verified receipt digest")
	}
}

func TestEvaluateDeliveryReceiptRejectsUnverifiedAgentTextClaims(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	policy := DeliveryVerificationPolicy{
		RequireCleanRepository: true,
		RequirePullRequest:     true,
		RequireTestReceipt:     true,
		RequireDeployReceipt:   true,
	}

	t.Run("missing test receipt despite agent claim", func(t *testing.T) {
		bundle := fullDeliveryBundle(now)
		bundle.TestReceipt = nil
		bundle.AgentClaimText = "Tests passed 100% and deployment succeeded!"
		if _, err := EvaluateDeliveryReceipt(bundle, policy, now); !errors.Is(err, ErrDeliveryEvidenceIncomplete) {
			t.Fatalf("expected ErrDeliveryEvidenceIncomplete, got %v", err)
		}
	})

	t.Run("missing deploy receipt despite agent claim", func(t *testing.T) {
		bundle := fullDeliveryBundle(now)
		bundle.DeployReceipt = nil
		bundle.AgentClaimText = "Deployed cleanly to staging and verified healthy."
		if _, err := EvaluateDeliveryReceipt(bundle, policy, now); !errors.Is(err, ErrDeliveryEvidenceIncomplete) {
			t.Fatalf("expected ErrDeliveryEvidenceIncomplete, got %v", err)
		}
	})

	t.Run("failed test receipt despite agent claim", func(t *testing.T) {
		bundle := fullDeliveryBundle(now)
		bundle.TestReceipt.Status = VerificationReceiptFailed
		bundle.AgentClaimText = "All tests passed!"
		if _, err := EvaluateDeliveryReceipt(bundle, policy, now); !errors.Is(err, ErrDeliveryEvidenceFailed) {
			t.Fatalf("expected ErrDeliveryEvidenceFailed, got %v", err)
		}
	})

	t.Run("missing pull request despite agent claim", func(t *testing.T) {
		bundle := fullDeliveryBundle(now)
		bundle.ExecutionEvidence.PullRequest.PullRequest = nil
		bundle.AgentClaimText = "Opened PR #42 and merged!"
		if _, err := EvaluateDeliveryReceipt(bundle, policy, now); !errors.Is(err, ErrDeliveryEvidenceIncomplete) {
			t.Fatalf("expected ErrDeliveryEvidenceIncomplete, got %v", err)
		}
	})
}

func TestEvaluateDeliveryReceiptRejectsCrossWorkspaceAndCrossTenantTampering(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	policy := DeliveryVerificationPolicy{
		RequireCleanRepository: true,
		RequirePullRequest:     true,
		RequireTestReceipt:     true,
		RequireDeployReceipt:   true,
	}

	cases := []struct {
		name   string
		mutate func(*DeliveryEvidenceBundle)
	}{
		{
			name: "cross-workspace runtime execution evidence",
			mutate: func(b *DeliveryEvidenceBundle) {
				b.ExecutionEvidence.WorkspaceID = "workspace-other"
			},
		},
		{
			name: "cross-tenant test receipt",
			mutate: func(b *DeliveryEvidenceBundle) {
				b.TestReceipt.TenantID = "tenant-other"
			},
		},
		{
			name: "cross-workspace test receipt",
			mutate: func(b *DeliveryEvidenceBundle) {
				b.TestReceipt.WorkspaceID = "workspace-other"
			},
		},
		{
			name: "cross-tenant deploy receipt",
			mutate: func(b *DeliveryEvidenceBundle) {
				b.DeployReceipt.TenantID = "tenant-other"
			},
		},
		{
			name: "commit SHA mismatch between git evidence and deploy receipt",
			mutate: func(b *DeliveryEvidenceBundle) {
				b.DeployReceipt.CommitSHA = "fedcba9876543210fedcba9876543210fedcba98"
			},
		},
		{
			name: "pull request head branch mismatch",
			mutate: func(b *DeliveryEvidenceBundle) {
				b.ExecutionEvidence.PullRequest.PullRequest.HeadRefName = "feat/other-branch"
			},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			bundle := fullDeliveryBundle(now)
			tc.mutate(&bundle)
			if _, err := EvaluateDeliveryReceipt(bundle, policy, now); !errors.Is(err, ErrDeliveryEvidenceTampered) {
				t.Fatalf("expected ErrDeliveryEvidenceTampered, got %v", err)
			}
		})
	}
}
