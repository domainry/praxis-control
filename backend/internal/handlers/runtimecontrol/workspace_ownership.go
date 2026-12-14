package runtimecontrol

import (
	"context"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type VerifyWorkspaceOwnershipCapabilities interface {
	VerifyWorkspaceOwnership(context.Context, string, string, domain.WorkspaceID) error
}

func VerifyWorkspaceOwnership(
	ctx context.Context,
	capabilities VerifyWorkspaceOwnershipCapabilities,
	tenantID string,
	userID string,
	workspaceID domain.WorkspaceID,
) error {
	if ctx == nil || capabilities == nil {
		return domain.ErrInvalid
	}
	owner := domain.Owner{TenantID: tenantID, UserID: userID, ExecutionProfile: "resource_delegation"}
	if owner.Validate() != nil || workspaceID.Validate() != nil {
		return domain.ErrInvalid
	}
	return capabilities.VerifyWorkspaceOwnership(ctx, tenantID, userID, workspaceID)
}
