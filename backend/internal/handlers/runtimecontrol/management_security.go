package runtimecontrol

import (
	"context"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type ManagementRateLimitRequest = domain.ManagementRateLimitRequest
type ManagementRateLimitDecision = domain.ManagementRateLimitDecision
type ManagementMethod = domain.ManagementMethod
type ManagementSecurityEvent = domain.ManagementSecurityEvent

const (
	ManagementMethodGet     = domain.ManagementMethodGet
	ManagementMethodPost    = domain.ManagementMethodPost
	ManagementMethodPut     = domain.ManagementMethodPut
	ManagementMethodPatch   = domain.ManagementMethodPatch
	ManagementMethodDelete  = domain.ManagementMethodDelete
	ManagementMethodOptions = domain.ManagementMethodOptions
)

func ParseManagementMethod(value string) (ManagementMethod, error) {
	return domain.ParseManagementMethod(value)
}

type ManagementRateLimiterCapabilities interface {
	AllowManagementRequest(context.Context, ManagementRateLimitRequest) (ManagementRateLimitDecision, error)
}

type ManagementSecurityEventRecorderCapabilities interface {
	RecordManagementSecurityEvent(context.Context, ManagementSecurityEvent) error
}
