package runtimecontrol

import (
	"context"
	"errors"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

const maxNodeProofClockSkew = 2 * time.Minute

var (
	ErrNodeAuthentication = domain.ErrNodeAuthentication
	ErrNodeNotFound       = domain.ErrNodeNotFound
)

type NodeRegistrationCapabilities interface {
	LoadNodeRegistration(context.Context, domain.NodeID) (domain.NodeRegistration, error)
	RegisterNode(context.Context, domain.NodeRegistration, *time.Time, []byte) error
}

type NodeEnrollmentAuthorityCapabilities interface {
	VerifyRegistrationProof(domain.NodeRegistrationRequest, bool, time.Time) bool
}

func RegisterNode(
	ctx context.Context,
	capabilities NodeRegistrationCapabilities,
	authority NodeEnrollmentAuthorityCapabilities,
	request domain.NodeRegistrationRequest,
	now time.Time,
) error {
	if ctx == nil || capabilities == nil || authority == nil {
		return ErrNodeAuthentication
	}
	if request.Validate() != nil || now.IsZero() || !freshNodeProof(request.Authentication.IssuedAt, now) {
		return ErrNodeAuthentication
	}
	existing, err := capabilities.LoadNodeRegistration(ctx, request.NodeID)
	var previous *time.Time
	requireEnrollment := false
	if err == nil {
		if existing.Validate() != nil || existing.PublicKey != request.PublicKey || !request.Authentication.IssuedAt.After(existing.RegistrationIssuedAt) {
			return ErrNodeAuthentication
		}
		value := existing.RegistrationIssuedAt
		previous = &value
	} else if !errors.Is(err, ErrNodeNotFound) {
		return err
	} else {
		requireEnrollment = true
	}
	if !authority.VerifyRegistrationProof(request, requireEnrollment, now) {
		return ErrNodeAuthentication
	}
	registration := domain.NodeRegistration{
		NodeID: request.NodeID, PublicKey: request.PublicKey,
		RegistrationIssuedAt: request.Authentication.IssuedAt, HeartbeatSequence: 0,
	}
	if registration.Validate() != nil {
		return ErrNodeAuthentication
	}
	return capabilities.RegisterNode(ctx, registration, previous, request.DescriptorJSON)
}

func freshNodeProof(issuedAt, now time.Time) bool {
	issuedAt, now = issuedAt.UTC(), now.UTC()
	return !issuedAt.IsZero() && !now.IsZero() && issuedAt.Sub(now).Abs() <= maxNodeProofClockSkew
}
