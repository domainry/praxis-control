package runtimecontrol

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type SnapshotRequestCapabilities interface {
	SnapshotByRequest(context.Context, string, string) (domain.RuntimeSnapshot, bool, error)
	RuntimeSnapshotTarget(context.Context, string, domain.RuntimeID) (domain.RuntimeSpec, domain.RuntimeState, error)
	RequestRemoteSnapshot(context.Context, domain.RuntimeSpec, SnapshotRequestPrincipal, string, string, domain.SafeCheckpoint, time.Time) (domain.RuntimeSnapshot, error)
}

type SnapshotRequestPrincipal = domain.SnapshotRequestPrincipal
type SnapshotDispatch = domain.SnapshotDispatch

type NodeSnapshotCapabilities interface {
	ListNodeSnapshotCommands(context.Context, domain.NodeID, uint16) ([]SnapshotDispatch, error)
	IssueSnapshotUpload(context.Context, SnapshotDispatch, time.Time) (domain.ArtifactUploadCapability, error)
	MarkNodeSnapshotCommandsDelivered(context.Context, domain.NodeID, []string, time.Time) error
	ReconcileNodeSnapshots(context.Context, domain.NodeID, []domain.SnapshotObservation, time.Time) error
}

type ArtifactUploadCapabilities interface {
	BeginArtifactUpload(context.Context, string, string, time.Time) (domain.ArtifactUploadClaim, error)
	CompleteArtifactUpload(context.Context, domain.ArtifactUploadResult, string) error
	FailArtifactUpload(context.Context, string, time.Time) error
}

func RequestRuntimeSnapshot(
	ctx context.Context,
	capabilities SnapshotRequestCapabilities,
	runtimes RuntimeActivityCapabilities,
	principal SnapshotRequestPrincipal,
	request domain.RuntimeSnapshotRequest,
	now time.Time,
) (domain.RuntimeSnapshotAcceptance, error) {
	if ctx == nil || capabilities == nil || runtimes == nil {
		return domain.RuntimeSnapshotAcceptance{}, domain.ErrInvalid
	}
	if principal.Validate() != nil || request.Validate() != nil || now.IsZero() {
		return domain.RuntimeSnapshotAcceptance{}, domain.ErrInvalid
	}
	if existing, found, err := capabilities.SnapshotByRequest(ctx, principal.TenantID, request.CommandID); err != nil {
		return domain.RuntimeSnapshotAcceptance{}, err
	} else if found {
		if existing.RequestedBy != principal.UserID || existing.AuthorizationRevision != principal.AuthorizationRevision {
			return domain.RuntimeSnapshotAcceptance{}, domain.ErrConflict
		}
		if existing.RuntimeID != request.RuntimeID || existing.SnapshotID != request.SnapshotID {
			return domain.RuntimeSnapshotAcceptance{}, domain.ErrConflict
		}
		return domain.RuntimeSnapshotAcceptance{
			CommandID: request.CommandID, RuntimeID: request.RuntimeID, SnapshotID: request.SnapshotID,
			ObservedState: existing.State,
		}, nil
	}
	spec, state, err := capabilities.RuntimeSnapshotTarget(ctx, principal.TenantID, request.RuntimeID)
	if err != nil {
		return domain.RuntimeSnapshotAcceptance{}, err
	}
	if spec.Driver != domain.DriverRemoteDocker || state != domain.StateReady {
		return domain.RuntimeSnapshotAcceptance{}, domain.ErrConflict
	}
	activity, err := runtimes.QuiesceRuntime(ctx, now.UTC(), principal.TenantID, string(request.RuntimeID))
	if err != nil {
		return domain.RuntimeSnapshotAcceptance{}, err
	}
	if activity.Validate() != nil || activity.ActiveRuns != 0 || activity.SafeCheckpoint == nil {
		_, _ = runtimes.ResumeRuntime(ctx, now.UTC(), principal.TenantID, string(request.RuntimeID))
		return domain.RuntimeSnapshotAcceptance{}, domain.ErrConflict
	}
	_, err = capabilities.RequestRemoteSnapshot(
		ctx, spec, principal, request.CommandID, request.SnapshotID, *activity.SafeCheckpoint, now.UTC(),
	)
	if err != nil {
		_, _ = runtimes.ResumeRuntime(ctx, now.UTC(), principal.TenantID, string(request.RuntimeID))
		return domain.RuntimeSnapshotAcceptance{}, err
	}
	return domain.RuntimeSnapshotAcceptance{
		CommandID: request.CommandID, RuntimeID: request.RuntimeID, SnapshotID: request.SnapshotID,
		ObservedState: domain.SnapshotRequested,
	}, nil
}
