package runtimecontrol

import (
	"context"
	"errors"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

const (
	DefaultManagementPageSize = domain.DefaultManagementPageSize
	MaxManagementPageSize     = domain.MaxManagementPageSize
)

type ManagementPage = domain.ManagementPage
type ManagementSort = domain.ManagementSort
type RuntimeManagementQuery = domain.RuntimeManagementQuery
type RuntimeManagementItem = domain.RuntimeManagementItem
type RuntimeManagementPage = domain.RuntimeManagementPage
type WorkspaceManagementQuery = domain.WorkspaceManagementQuery
type WorkspaceManagementItem = domain.WorkspaceManagementItem
type WorkspaceManagementPage = domain.WorkspaceManagementPage

type ListRuntimeManagementCapabilities interface {
	ListRuntimeManagement(context.Context, RuntimeManagementQuery) (RuntimeManagementPage, error)
}

func ListRuntimeManagement(ctx context.Context, capabilities ListRuntimeManagementCapabilities, query RuntimeManagementQuery) (RuntimeManagementPage, error) {
	if ctx == nil || capabilities == nil || query.Validate() != nil {
		return RuntimeManagementPage{}, domain.ErrInvalid
	}
	page, err := capabilities.ListRuntimeManagement(ctx, query)
	if err != nil {
		return RuntimeManagementPage{}, err
	}
	if page.Page != query.Page || page.Total < 0 || int64(len(page.Items)) > int64(query.Page.Size) {
		return RuntimeManagementPage{}, errors.New("runtime management projection is invalid")
	}
	for _, item := range page.Items {
		if item.Validate() != nil {
			return RuntimeManagementPage{}, errors.New("runtime management projection is invalid")
		}
	}
	return page, nil
}

type ListWorkspaceManagementCapabilities interface {
	ListWorkspaceManagement(context.Context, WorkspaceManagementQuery) (WorkspaceManagementPage, error)
}

func ListWorkspaceManagement(ctx context.Context, capabilities ListWorkspaceManagementCapabilities, query WorkspaceManagementQuery) (WorkspaceManagementPage, error) {
	if ctx == nil || capabilities == nil || query.Validate() != nil {
		return WorkspaceManagementPage{}, domain.ErrInvalid
	}
	page, err := capabilities.ListWorkspaceManagement(ctx, query)
	if err != nil {
		return WorkspaceManagementPage{}, err
	}
	if page.Page != query.Page || page.Total < 0 || int64(len(page.Items)) > int64(query.Page.Size) {
		return WorkspaceManagementPage{}, errors.New("workspace management projection is invalid")
	}
	for _, item := range page.Items {
		if item.Validate() != nil {
			return WorkspaceManagementPage{}, errors.New("workspace management projection is invalid")
		}
	}
	return page, nil
}

func ValidTenantID(value string) bool        { return domain.ValidTenantID(value) }
func ValidScopeIdentifier(value string) bool { return domain.ValidScopeIdentifier(value) }
