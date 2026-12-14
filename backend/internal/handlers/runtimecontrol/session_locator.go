package runtimecontrol

import (
	"context"
	"errors"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type ObserveSessionLocatorCapabilities interface {
	ObserveSessionLocator(context.Context, domain.SessionLocatorObservation) error
}

func ObserveSessionLocator(ctx context.Context, capabilities ObserveSessionLocatorCapabilities, observation domain.SessionLocatorObservation) error {
	if ctx == nil || capabilities == nil || observation.Validate() != nil {
		return domain.ErrInvalid
	}
	return capabilities.ObserveSessionLocator(ctx, observation)
}

type SessionLocatorQuery = domain.SessionLocatorQuery
type SessionLocatorPage = domain.SessionLocatorPage

type ListSessionLocatorCapabilities interface {
	ListSessionLocator(context.Context, SessionLocatorQuery) (SessionLocatorPage, error)
}

func ListSessionLocator(ctx context.Context, capabilities ListSessionLocatorCapabilities, input SessionLocatorQuery) (SessionLocatorPage, error) {
	if ctx == nil || capabilities == nil || input.Validate() != nil {
		return SessionLocatorPage{}, domain.ErrInvalid
	}
	page, err := capabilities.ListSessionLocator(ctx, input)
	if err != nil {
		return SessionLocatorPage{}, err
	}
	if page.Page != input.Page || page.Total < 0 || len(page.Items) > input.Page.Size {
		return SessionLocatorPage{}, errors.New("session locator projection is invalid")
	}
	for _, item := range page.Items {
		if item.Validate() != nil || item.TenantID != input.TenantID {
			return SessionLocatorPage{}, errors.New("session locator projection is invalid")
		}
	}
	return page, nil
}
