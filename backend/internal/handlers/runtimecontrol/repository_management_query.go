package runtimecontrol

import (
	"context"
	"errors"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type ManagementActiveFilter = domain.ManagementActiveFilter
type GitConnectionManagementQuery = domain.GitConnectionManagementQuery
type GitConnectionManagementItem = domain.GitConnectionManagementItem
type GitConnectionManagementPage = domain.GitConnectionManagementPage
type RepositoryBindingManagementQuery = domain.RepositoryBindingManagementQuery
type RepositoryBindingManagementItem = domain.RepositoryBindingManagementItem
type RepositoryBindingManagementPage = domain.RepositoryBindingManagementPage

const (
	ManagementActiveOnly   = domain.ManagementActiveOnly
	ManagementInactiveOnly = domain.ManagementInactiveOnly
)

type ListGitConnectionManagementCapabilities interface {
	ListGitConnectionManagement(context.Context, GitConnectionManagementQuery) (GitConnectionManagementPage, error)
}

func ListGitConnectionManagement(ctx context.Context, capabilities ListGitConnectionManagementCapabilities, query GitConnectionManagementQuery) (GitConnectionManagementPage, error) {
	if ctx == nil || capabilities == nil || query.Validate() != nil {
		return GitConnectionManagementPage{}, domain.ErrInvalid
	}
	page, err := capabilities.ListGitConnectionManagement(ctx, query)
	if err != nil {
		return GitConnectionManagementPage{}, err
	}
	if page.Page != query.Page || page.Total < 0 || len(page.Items) > query.Page.Size {
		return GitConnectionManagementPage{}, errors.New("git connection management projection is invalid")
	}
	for _, item := range page.Items {
		if item.Validate() != nil {
			return GitConnectionManagementPage{}, errors.New("git connection management projection is invalid")
		}
	}
	return page, nil
}

type ListRepositoryBindingManagementCapabilities interface {
	ListRepositoryBindingManagement(context.Context, RepositoryBindingManagementQuery) (RepositoryBindingManagementPage, error)
}

func ListRepositoryBindingManagement(ctx context.Context, capabilities ListRepositoryBindingManagementCapabilities, query RepositoryBindingManagementQuery) (RepositoryBindingManagementPage, error) {
	if ctx == nil || capabilities == nil || query.Validate() != nil {
		return RepositoryBindingManagementPage{}, domain.ErrInvalid
	}
	page, err := capabilities.ListRepositoryBindingManagement(ctx, query)
	if err != nil {
		return RepositoryBindingManagementPage{}, err
	}
	if page.Page != query.Page || page.Total < 0 || len(page.Items) > query.Page.Size {
		return RepositoryBindingManagementPage{}, errors.New("repository binding management projection is invalid")
	}
	for _, item := range page.Items {
		if item.Validate() != nil {
			return RepositoryBindingManagementPage{}, errors.New("repository binding management projection is invalid")
		}
	}
	return page, nil
}
