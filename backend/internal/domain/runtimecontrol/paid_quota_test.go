package runtimecontrol

import (
	"errors"
	"testing"
)

func TestPaidQuotaGuardEnforcesConfirmationIdempotencyAndReadBack(t *testing.T) {
	tier := PersonalPlanTier{
		PlanCode:           "pro-personal",
		MaxVolumeBytes:     100 << 30,
		MaxVolumeCount:     2,
		MaxSnapshotBytes:   50 << 30,
		RetentionGraceDays: 30,
	}
	guard := NewPaidQuotaGuard()

	// 1. Unconfirmed upgrade is rejected without applying or charging.
	applied := 0
	_, err := guard.ExecuteUpgrade(tier, PaidCapacityUpgradeRequest{
		IdempotencyKey:      "order-1",
		UserID:              "alice",
		VolumeID:            "vol-alice",
		CurrentVolumeBytes:  20 << 30,
		TargetVolumeBytes:   40 << 30,
		CurrentVolumeCount:  1,
		SnapshotBudgetBytes: 10 << 30,
		QuotedPriceCents:    990,
		ConfirmedPriceCents: 990,
		UserConfirmed:       false,
	}, func(target uint64) (uint64, error) {
		applied++
		return target, nil
	})
	if !errors.Is(err, ErrConfirmationRequired) || applied != 0 {
		t.Fatalf("expected confirmation required without apply, err=%v applied=%d", err, applied)
	}

	// 2. Read-back mismatch does not charge or inflate entitlement.
	res, err := guard.ExecuteUpgrade(tier, PaidCapacityUpgradeRequest{
		IdempotencyKey:      "order-mismatch",
		UserID:              "alice",
		VolumeID:            "vol-alice",
		CurrentVolumeBytes:  20 << 30,
		TargetVolumeBytes:   40 << 30,
		CurrentVolumeCount:  1,
		SnapshotBudgetBytes: 10 << 30,
		QuotedPriceCents:    990,
		ConfirmedPriceCents: 990,
		UserConfirmed:       true,
	}, func(uint64) (uint64, error) {
		return 20 << 30, nil
	})
	if !errors.Is(err, ErrCapacityMismatch) || res.ChargedPriceCents != 0 || res.Reconciled {
		t.Fatalf("expected mismatch without charge, res=%+v err=%v", res, err)
	}

	// 3. Confirmed upgrade succeeds once and duplicate callback is idempotently rejected.
	req := PaidCapacityUpgradeRequest{
		IdempotencyKey:      "order-ok",
		UserID:              "alice",
		VolumeID:            "vol-alice",
		CurrentVolumeBytes:  20 << 30,
		TargetVolumeBytes:   40 << 30,
		CurrentVolumeCount:  1,
		SnapshotBudgetBytes: 10 << 30,
		QuotedPriceCents:    990,
		ConfirmedPriceCents: 990,
		UserConfirmed:       true,
	}
	res, err = guard.ExecuteUpgrade(tier, req, func(target uint64) (uint64, error) {
		applied++
		return target, nil
	})
	if err != nil || !res.Reconciled || res.EntitlementBytes != 40<<30 || applied != 1 {
		t.Fatalf("expected reconciled upgrade, res=%+v err=%v applied=%d", res, err, applied)
	}
	dup, err := guard.ExecuteUpgrade(tier, req, func(target uint64) (uint64, error) {
		applied++
		return target, nil
	})
	if !errors.Is(err, ErrDuplicateOrder) || applied != 1 || dup.EntitlementBytes != 40<<30 {
		t.Fatalf("expected idempotent duplicate rejection, dup=%+v err=%v applied=%d", dup, err, applied)
	}

	// 4. Exceeding tier volume/snapshot caps is rejected.
	req.IdempotencyKey = "order-over-cap"
	req.TargetVolumeBytes = 200 << 30
	if _, err := guard.ExecuteUpgrade(tier, req, func(target uint64) (uint64, error) { return target, nil }); !errors.Is(err, ErrTierLimitExceeded) {
		t.Fatalf("expected tier limit error, got %v", err)
	}
}
