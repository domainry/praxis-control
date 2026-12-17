package runtimecontrol

import (
	"errors"
	"strings"
	"testing"
)

func TestSplitCapabilityGateAndSecretRedaction(t *testing.T) {
	// Combining all 3 legs without trusted approval is blocked.
	err := EnforceSplitCapabilityGate(TaskCapabilityFlags{
		HasPrivateRead:   true,
		HasUntrustedExec: true,
		HasExternalWrite: true,
		TrustedApproved:  false,
	})
	if !errors.Is(err, ErrLethalTrifectaBlocked) {
		t.Fatalf("expected ErrLethalTrifectaBlocked, got %v", err)
	}
	// With explicit trusted approval, allowed.
	if err := EnforceSplitCapabilityGate(TaskCapabilityFlags{
		HasPrivateRead:   true,
		HasUntrustedExec: true,
		HasExternalWrite: true,
		TrustedApproved:  true,
	}); err != nil {
		t.Fatalf("expected approved action allowed, got %v", err)
	}

	// Secret scanning detects real key formats and never leaks plaintext into findings.
	fakeAWS := "AKIA" + "IOSFODNN7EXAMPLE"
	findings := ScanAndRedactSecrets("export AWS_ACCESS_KEY_ID=" + fakeAWS)
	if len(findings) != 1 || findings[0].RuleID != "aws-access-key" || !findings[0].Quarantine {
		t.Fatalf("expected aws-access-key finding, got %+v", findings)
	}
	if strings.Contains(findings[0].MatchHash, "AKIA") || strings.Contains(findings[0].MatchHash, "EXAMPLE") {
		t.Fatalf("finding must never include plaintext secret: %+v", findings[0])
	}
}
