package runtimecontrol

import (
	"context"
	"errors"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type EnvironmentBlueprintManagementQuery = domain.EnvironmentBlueprintManagementQuery
type EnvironmentBlueprintManagementItem = domain.EnvironmentBlueprintManagementItem
type EnvironmentBlueprintManagementPage = domain.EnvironmentBlueprintManagementPage
type EnvironmentManagementQuery = domain.EnvironmentManagementQuery
type EnvironmentManagementItem = domain.EnvironmentManagementItem
type EnvironmentManagementPage = domain.EnvironmentManagementPage

type ListEnvironmentBlueprintManagementCapabilities interface {
	ListEnvironmentBlueprintManagement(context.Context, EnvironmentBlueprintManagementQuery) (EnvironmentBlueprintManagementPage, error)
}

func ListEnvironmentBlueprintManagement(ctx context.Context, capabilities ListEnvironmentBlueprintManagementCapabilities, query EnvironmentBlueprintManagementQuery) (EnvironmentBlueprintManagementPage, error) {
	if ctx == nil || capabilities == nil || query.Validate() != nil {
		return EnvironmentBlueprintManagementPage{}, domain.ErrInvalid
	}
	page, err := capabilities.ListEnvironmentBlueprintManagement(ctx, query)
	if err != nil {
		return EnvironmentBlueprintManagementPage{}, err
	}
	if page.Page != query.Page || page.Total < 0 || len(page.Items) > query.Page.Size {
		return EnvironmentBlueprintManagementPage{}, errors.New("environment blueprint management projection is invalid")
	}
	for _, item := range page.Items {
		if item.Validate() != nil {
			return EnvironmentBlueprintManagementPage{}, errors.New("environment blueprint management projection is invalid")
		}
	}
	return page, nil
}

type ListEnvironmentManagementCapabilities interface {
	ListEnvironmentManagement(context.Context, EnvironmentManagementQuery) (EnvironmentManagementPage, error)
}

func ListEnvironmentManagement(ctx context.Context, capabilities ListEnvironmentManagementCapabilities, query EnvironmentManagementQuery) (EnvironmentManagementPage, error) {
	if ctx == nil || capabilities == nil || query.Validate() != nil {
		return EnvironmentManagementPage{}, domain.ErrInvalid
	}
	page, err := capabilities.ListEnvironmentManagement(ctx, query)
	if err != nil {
		return EnvironmentManagementPage{}, err
	}
	if page.Page != query.Page || page.Total < 0 || len(page.Items) > query.Page.Size {
		return EnvironmentManagementPage{}, errors.New("environment management projection is invalid")
	}
	for _, item := range page.Items {
		if item.Validate() != nil {
			return EnvironmentManagementPage{}, errors.New("environment management projection is invalid")
		}
	}
	return page, nil
}
