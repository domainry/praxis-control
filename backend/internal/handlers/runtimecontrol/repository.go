package runtimecontrol

import (
	"context"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

var ErrRepositoryForbidden = domain.ErrRepositoryForbidden

type RepositoryOperation = domain.RepositoryOperation

const (
	RepositoryFetch = domain.RepositoryFetch
	RepositoryPush  = domain.RepositoryPush
)

type RepositoryResolutionRequest = domain.RepositoryResolutionRequest
type RepositoryResolution = domain.RepositoryResolution

type ResolveRepositoryCapabilities interface {
	ResolveRepository(context.Context, RepositoryResolutionRequest) (RepositoryResolution, error)
}

func ResolveRepository(ctx context.Context, capabilities ResolveRepositoryCapabilities, input RepositoryResolutionRequest) (RepositoryResolution, error) {
	if ctx == nil || capabilities == nil || input.Validate() != nil {
		return RepositoryResolution{}, ErrRepositoryForbidden
	}
	resolved, err := capabilities.ResolveRepository(ctx, input)
	if err != nil || resolved.Validate() != nil {
		return RepositoryResolution{}, ErrRepositoryForbidden
	}
	return resolved, nil
}
