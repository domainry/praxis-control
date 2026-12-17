package runtimecontrol

import (
	"errors"
	"strings"
	"sync"
)

var (
	ErrConfirmationRequired = errors.New("explicit user confirmation and quote acceptance required")
	ErrTierLimitExceeded    = errors.New("requested resource exceeds personal plan tier limits")
	ErrDuplicateOrder       = errors.New("idempotent capacity order already processed")
	ErrCapacityMismatch     = errors.New("read-back volume capacity does not match requested entitlement")
)

// PersonalPlanTier defines strict non-auto-expanding limits for personal paid plans (Q05).
type PersonalPlanTier struct {
	PlanCode              string
	MaxVolumeBytes        uint64
	MaxVolumeCount        uint32
	MaxSnapshotBytes      uint64
	RetentionGraceDays    uint32
	AllowAutoExpand       bool
	AllowAutoCharge       bool
}

// PaidCapacityUpgradeRequest requires explicit user confirmation of new quota and price.
type PaidCapacityUpgradeRequest struct {
	IdempotencyKey      string
	TenantID            string
	UserID              string
	VolumeID            string
	CurrentVolumeBytes  uint64
	TargetVolumeBytes   uint64
	CurrentVolumeCount  uint32
	RequestedVolumeAdd  uint32
	SnapshotBudgetBytes uint64
	QuotedPriceCents    uint64
	ConfirmedPriceCents uint64
	UserConfirmed       bool
	EnterpriseApproval  bool
}

// PaidCapacityOrderResult captures server-side verified and reconciled capacity expansion.
type PaidCapacityOrderResult struct {
	IdempotencyKey       string
	EntitlementBytes     uint64
	ReadBackVolumeBytes  uint64
	ChargedPriceCents    uint64
	Reconciled           bool
}

// PaidQuotaGuard enforces Q05 rules: no auto-expand/auto-charge, explicit quote confirmation,
// idempotent order execution, and read-back verification before billing commitment.
type PaidQuotaGuard struct {
	mu     sync.Mutex
	orders map[string]PaidCapacityOrderResult
}

func NewPaidQuotaGuard() *PaidQuotaGuard {
	return &PaidQuotaGuard{orders: make(map[string]PaidCapacityOrderResult)}
}

func (g *PaidQuotaGuard) ExecuteUpgrade(
	tier PersonalPlanTier,
	req PaidCapacityUpgradeRequest,
	applyVolume func(targetBytes uint64) (readBackBytes uint64, err error),
) (PaidCapacityOrderResult, error) {
	if tier.AllowAutoExpand || tier.AllowAutoCharge {
		return PaidCapacityOrderResult{}, ErrInvalid
	}
	key := strings.TrimSpace(req.IdempotencyKey)
	if key == "" || strings.TrimSpace(req.UserID) == "" || strings.TrimSpace(req.VolumeID) == "" || applyVolume == nil {
		return PaidCapacityOrderResult{}, ErrInvalid
	}
	if !req.EnterpriseApproval {
		if !req.UserConfirmed || req.QuotedPriceCents == 0 || req.ConfirmedPriceCents != req.QuotedPriceCents {
			return PaidCapacityOrderResult{}, ErrConfirmationRequired
		}
	}
	if req.TargetVolumeBytes <= req.CurrentVolumeBytes || req.TargetVolumeBytes > tier.MaxVolumeBytes {
		return PaidCapacityOrderResult{}, ErrTierLimitExceeded
	}
	if req.CurrentVolumeCount+req.RequestedVolumeAdd > tier.MaxVolumeCount {
		return PaidCapacityOrderResult{}, ErrTierLimitExceeded
	}
	if req.SnapshotBudgetBytes > tier.MaxSnapshotBytes {
		return PaidCapacityOrderResult{}, ErrTierLimitExceeded
	}

	g.mu.Lock()
	if existing, ok := g.orders[key]; ok {
		g.mu.Unlock()
		return existing, ErrDuplicateOrder
	}
	g.mu.Unlock()

	readBack, err := applyVolume(req.TargetVolumeBytes)
	if err != nil {
		return PaidCapacityOrderResult{}, err
	}
	if readBack < req.TargetVolumeBytes {
		return PaidCapacityOrderResult{
			IdempotencyKey:      key,
			EntitlementBytes:    req.CurrentVolumeBytes,
			ReadBackVolumeBytes: readBack,
			ChargedPriceCents:   0,
			Reconciled:          false,
		}, ErrCapacityMismatch
	}
	res := PaidCapacityOrderResult{
		IdempotencyKey:      key,
		EntitlementBytes:    req.TargetVolumeBytes,
		ReadBackVolumeBytes: readBack,
		ChargedPriceCents:   req.ConfirmedPriceCents,
		Reconciled:          true,
	}
	g.mu.Lock()
	g.orders[key] = res
	g.mu.Unlock()
	return res, nil
}
