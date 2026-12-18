package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

// Resolve placement without waking a runtime or issuing any credentials.
// Kubernetes assignments have no registered pool node. A sleeping or offline
// machine still owns the user's files and must not trigger a local fallback.
func (r *SQLRepository) ExecutionPlacement(ctx context.Context, tenant, user string, requested domain.WorkspaceID, now time.Time) (domain.ExecutionPlacement, error) {
	var result domain.ExecutionPlacement
	if r == nil || ctx == nil || !validTenant(tenant) || !validTenant(user) || (requested != "" && requested.Validate() != nil) {
		return result, domain.ErrInvalid
	}
	plan, err := r.projectState(ctx, tenant)
	if err != nil {
		return result, err
	}
	if plan.Departed(user) {
		return result, domain.ErrProjectDenied
	}
	spec, state, _, err := r.runtimeForUserFrom(ctx, r.database, tenant, user)
	if errors.Is(err, domain.ErrNotFound) && requested == "" {
		return result, nil
	}
	if err != nil {
		return result, err
	}
	result.State = "unavailable"
	var selected domain.Workspace
	if requested != "" {
		selected, err = r.GetWorkspaceForUser(ctx, tenant, user, requested)
		if err != nil {
			return result, err
		}
	} else {
		// Prefer the personal directory. Never choose an unrelated repository
		// when the caller explicitly requested a project workspace.
		var cursor *domain.WorkspaceID
		for {
			page, next, err := r.ListWorkspacesForUser(ctx, tenant, user, cursor, 100)
			if err != nil {
				return result, err
			}
			for _, ws := range page {
				if ws.DesiredState == domain.WorkspaceDesiredDeleted || ws.State == domain.WorkspaceDeleting {
					continue
				}
				if ws.OwnerKey != spec.OwnerKey {
					return result, domain.ErrObservationDrift
				}
				if selected.WorkspaceID == "" || (selected.Spec.RepositoryBindingID != "" && ws.Spec.RepositoryBindingID == "") {
					selected = ws
				}
				if ws.Spec.RepositoryBindingID == "" && strings.HasPrefix(string(ws.WorkspaceID), "home-") {
					selected = ws
					next = nil
					break
				}
			}
			if next == nil {
				break
			}
			cursor = next
		}
		if selected.WorkspaceID == "" {
			return result, nil
		}
	}
	if selected.OwnerKey != spec.OwnerKey {
		return result, domain.ErrObservationDrift
	}
	if err := r.VerifyWorkspaceOwnership(ctx, tenant, user, selected.WorkspaceID); err != nil {
		return result, err
	}
	result.WorkspaceID = selected.WorkspaceID
	if spec.NodeID != "" {
		id := string(spec.NodeID)
		// Pool pauses restrict new allocations, not existing owners.
		if !r.ownsNode(plan, tenant, id) {
			return result, nil
		}
		stmt, args, err := query.NewSelectBuilder(r.renderer, nodeTable).Columns("status", "last_seen_at_ms").Where(query.Equal("node_id", id)).Build()
		if err != nil {
			return result, err
		}
		var status protocol.NodeStatus
		var seen int64
		err = r.database.QueryRowContext(ctx, stmt, args...).Scan(&status, &seen)
		if errors.Is(err, sql.ErrNoRows) {
			return result, nil
		}
		if err != nil {
			return result, err
		}
		if status != protocol.NodeOnline && status != protocol.NodeBusy || time.UnixMilli(seen).Before(now.Add(-domain.NodeHeartbeatFreshness)) {
			return result, nil
		}
	}
	result.State = domain.PlacementState(state, selected.State)
	return result, nil
}
