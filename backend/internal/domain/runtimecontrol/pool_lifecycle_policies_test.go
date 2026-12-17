package runtimecontrol

import (
	"errors"
	"testing"
	"time"
)

func TestPoolLifecyclePoliciesOnboardingCompensationAndAlertDedupe(t *testing.T) {
	now := time.Now().UTC()

	// 1. SSH onboarding zeroizes ephemeral credentials on both failure and success (F01, S02).
	attempt := NewSSHOnboardingAttempt("att-1", "tenant-a", "pool-1", "10.0.1.10", "SHA256:abc", "vault://ssh/1", []byte("secret-key-material"))
	attempt.Finish(false)
	if attempt.Completed || attempt.Retries != 1 || !attempt.CredentialsCleared || len(attempt.ephemeralKeyBytes) != 0 {
		t.Fatalf("expected failed attempt to zeroize credentials, got %+v", attempt)
	}

	// 2. In-flight upgrade prevents double-allocation and restores previous spec on failure/timeout (P1).
	tracker := NewUpgradeCompensationTracker()
	req := InflightUpgradeReservation{
		RuntimeID:         "rt-1",
		NodeID:            "pool-1",
		PreviousCPUMillis: 2000,
		PreviousMemBytes:  4 << 30,
		TargetCPUMillis:   4000,
		TargetMemBytes:    8 << 30,
		Deadline:          now.Add(5 * time.Minute),
	}
	if err := tracker.Begin(req); err != nil {
		t.Fatal(err)
	}
	if err := tracker.Begin(req); !errors.Is(err, ErrUpgradeAlreadyInflight) {
		t.Fatalf("expected duplicate in-flight blocked, got %v", err)
	}
	cpu, mem, dCPU, dMem, err := tracker.CompensateFailure("rt-1")
	if err != nil || cpu != 2000 || mem != 4<<30 || dCPU != 2000 || dMem != 4<<30 {
		t.Fatalf("unexpected compensation: cpu=%d mem=%d dCPU=%d dMem=%d err=%v", cpu, mem, dCPU, dMem, err)
	}

	// Timeout auto-compensation.
	if err := tracker.Begin(req); err != nil {
		t.Fatal(err)
	}
	expired := tracker.ExpireTimedOut(now.Add(6 * time.Minute))
	if len(expired) != 1 || expired[0].RuntimeID != "rt-1" {
		t.Fatalf("expected 1 timed-out upgrade compensated, got %+v", expired)
	}

	// 3. Monitoring alert deduplication + single recovery notification (M04).
	dedupe := NewHostAlertDeduplicator()
	if fire, rec := dedupe.Observe("tenant-a", "pool-1", "disk_pressure_90", true, now); !fire || rec {
		t.Fatalf("expected initial alert fire, got fire=%v rec=%v", fire, rec)
	}
	if fire, rec := dedupe.Observe("tenant-a", "pool-1", "disk_pressure_90", true, now.Add(time.Minute)); fire || rec {
		t.Fatalf("expected duplicate alert suppressed, got fire=%v rec=%v", fire, rec)
	}
	if fire, rec := dedupe.Observe("tenant-a", "pool-1", "disk_pressure_90", false, now.Add(2*time.Minute)); fire || !rec {
		t.Fatalf("expected single recovery notification, got fire=%v rec=%v", fire, rec)
	}
	if fire, rec := dedupe.Observe("tenant-a", "pool-1", "disk_pressure_90", false, now.Add(3*time.Minute)); fire || rec {
		t.Fatalf("expected second recovery suppressed, got fire=%v rec=%v", fire, rec)
	}
}
