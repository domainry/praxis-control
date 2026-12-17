package runtimecontrol

import (
	"context"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"time"
)

type VolumePressureCapabilities interface {
	LoadNodeRegistration(context.Context, domain.NodeID) (domain.NodeRegistration, error)
	CommitVolumePressure(context.Context, domain.VolumePressureReport, string, time.Time) error
}
type VolumePressureProof interface {
	VerifyPressureProof(domain.VolumePressureReport, domain.NodeRegistration, time.Time) bool
}

func ProcessVolumePressure(ctx context.Context, store VolumePressureCapabilities, proof VolumePressureProof, r domain.VolumePressureReport, now time.Time) error {
	if err := r.Validate(now); err != nil {
		return err
	}
	reg, err := store.LoadNodeRegistration(ctx, r.NodeID)
	if err != nil {
		return err
	}
	if !proof.VerifyPressureProof(r, reg, now) {
		return ErrNodeAuthentication
	}
	return store.CommitVolumePressure(ctx, r, reg.PublicKey, now)
}

type MemberLimitStore interface {
	LoadNodeRegistration(context.Context, domain.NodeID) (domain.NodeRegistration, error)
	CommitMemberLimit(context.Context, domain.MemberLimitReport, string, time.Time) error
}
type MemberLimitProof interface {
	VerifyMemberLimitProof(domain.MemberLimitReport, domain.NodeRegistration, time.Time) bool
}

func ProcessMemberLimit(ctx context.Context, store MemberLimitStore, proof MemberLimitProof, r domain.MemberLimitReport, now time.Time) error {
	if err := r.Validate(now); err != nil {
		return err
	}
	reg, err := store.LoadNodeRegistration(ctx, r.NodeID)
	if err != nil {
		return err
	}
	if !proof.VerifyMemberLimitProof(r, reg, now) {
		return ErrNodeAuthentication
	}
	return store.CommitMemberLimit(ctx, r, reg.PublicKey, now)
}
