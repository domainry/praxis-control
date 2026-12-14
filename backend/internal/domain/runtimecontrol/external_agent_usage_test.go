package runtimecontrol

import (
	"errors"
	"fmt"
	"strings"
	"testing"
	"time"
)

func TestBindExternalAgentUsageObservationDerivesAuthoritativeOwnershipAndMarksUntrusted(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	owner := RuntimeWorkspaceOwner{
		TenantID:         "tenant-auth",
		UserID:           "user-auth",
		RuntimeID:        "runtime-auth",
		WorkspaceID:      "workspace-auth",
		ExecutionProfile: "external-agent",
	}
	obs := ExternalAgentUsageObservation{
		ObservationID:  "usage_0123456789abcdef",
		WorkspaceID:    "workspace-auth",
		SourceSequence: 7,
		SessionID:      "session-1",
		RunID:          "run-1",
		MessageID:      "msg-1",
		AgentProvider:  "codex-acp",
		ProviderModel:  "openai/gpt-5.2",
		Tokens: ObservedExternalAgentTokens{
			Input:      1200,
			Output:     450,
			CacheRead:  300,
			CacheWrite: 100,
		},
		ObservedAtMs: now.UnixMilli(),
	}

	advisory, err := BindExternalAgentUsageObservation(owner, obs, now)
	if err != nil {
		t.Fatalf("BindExternalAgentUsageObservation failed: %v", err)
	}
	if advisory.TenantID != "tenant-auth" || advisory.UserID != "user-auth" || advisory.RuntimeID != "runtime-auth" || advisory.WorkspaceID != "workspace-auth" {
		t.Fatalf("ownership mismatch: %+v", advisory)
	}
	if advisory.UsageTrusted || advisory.LedgerDebitAllowed || advisory.UsageSource != ExternalAgentUsageSource {
		t.Fatalf("advisory usage must always be untrusted and non-debiting: %+v", advisory)
	}
	if formatted := fmt.Sprintf("%#v", advisory); strings.Contains(formatted, "openai/gpt-5.2") || strings.Contains(formatted, "codex-acp") {
		t.Fatalf("formatted advisory leaked provider-controlled fields: %s", formatted)
	}

	tamperedTrusted := advisory
	tamperedTrusted.UsageTrusted = true
	if err := tamperedTrusted.Validate(now); !errors.Is(err, ErrInvalid) {
		t.Fatalf("expected ErrInvalid when UsageTrusted=true, got %v", err)
	}

	tamperedDebit := advisory
	tamperedDebit.LedgerDebitAllowed = true
	if err := tamperedDebit.Validate(now); !errors.Is(err, ErrInvalid) {
		t.Fatalf("expected ErrInvalid when LedgerDebitAllowed=true, got %v", err)
	}

	crossWorkspace := obs
	crossWorkspace.WorkspaceID = "workspace-other"
	if _, err := BindExternalAgentUsageObservation(owner, crossWorkspace, now); !errors.Is(err, ErrObservationDrift) {
		t.Fatalf("expected ErrObservationDrift for cross-workspace observation, got %v", err)
	}

	zeroTokens := obs
	zeroTokens.Tokens = ObservedExternalAgentTokens{}
	if _, err := BindExternalAgentUsageObservation(owner, zeroTokens, now); !errors.Is(err, ErrInvalid) {
		t.Fatalf("expected ErrInvalid for zero-token observation, got %v", err)
	}
}

func TestAdvisoryExternalAgentUsageReceiptRejectsTrustedOrDebitedResponse(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	valid := AdvisoryExternalAgentUsageReceipt{
		ObservationID: "usage_1",
		UsageSource:   ExternalAgentUsageSource,
		UsageTrusted:  false,
		LedgerDebited: false,
		RecordedAt:    now,
	}
	if err := valid.Validate(); err != nil {
		t.Fatalf("expected valid receipt, got %v", err)
	}

	trusted := valid
	trusted.UsageTrusted = true
	if err := trusted.Validate(); !errors.Is(err, ErrObservationDrift) {
		t.Fatalf("expected ErrObservationDrift when receipt claims UsageTrusted=true, got %v", err)
	}

	debited := valid
	debited.LedgerDebited = true
	if err := debited.Validate(); !errors.Is(err, ErrObservationDrift) {
		t.Fatalf("expected ErrObservationDrift when receipt claims LedgerDebited=true, got %v", err)
	}
}
