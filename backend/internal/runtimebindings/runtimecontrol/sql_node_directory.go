package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"sort"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func (repository *SQLRepository) RuntimeForOwner(ctx context.Context, owner domain.Owner) (domain.RuntimeSpec, domain.RuntimeState, error) {
	if repository == nil || ctx == nil || owner.Validate() != nil {
		return domain.RuntimeSpec{}, "", domain.ErrInvalid
	}
	projections := make([]query.Projection, 0, len(runtimeColumns))
	for _, column := range runtimeColumns {
		projections = append(projections, qualified("r", column))
	}
	projections = append(projections, qualified("o", "execution_profile"))
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, runtimeTable).Alias("r").Projections(projections...).
		Join(ownerRuntimeJoin("r", "o")).Where(query.And(
		query.EqualValue(query.QualifiedColumn("o", "tenant_id"), owner.TenantID), query.EqualValue(query.QualifiedColumn("o", "user_id"), owner.UserID),
	)).Build()
	if err != nil {
		return domain.RuntimeSpec{}, "", err
	}
	var profile string
	spec, state, err := scanRuntime(repository.database.QueryRowContext(ctx, statement, arguments...), &profile)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.RuntimeSpec{}, "", domain.ErrNotFound
	}
	if err == nil && profile != owner.ExecutionProfile {
		return domain.RuntimeSpec{}, "", domain.ErrRuntimeProfileConflict
	}
	return spec, state, err
}

func (repository *SQLRepository) ListNodesForUser(ctx context.Context, tenantID, userID string) ([]protocol.NodeSummary, error) {
	if repository == nil || ctx == nil || (domain.Owner{TenantID: tenantID, UserID: userID, ExecutionProfile: "validation"}).Validate() != nil {
		return nil, domain.ErrInvalid
	}
	assigned := query.NewSelectBuilder(repository.renderer, runtimeTable).Alias("r").
		Projections(qualified("r", "node_id")).Join(ownerRuntimeJoin("r", "o")).Where(query.And(
		query.EqualValue(query.QualifiedColumn("r", "tenant_id"), tenantID),
		query.EqualValue(query.QualifiedColumn("o", "user_id"), userID),
	))
	items, err := repository.listNodeDirectory(ctx, query.InSubquery("node_id", assigned))
	if err != nil {
		return nil, err
	}
	for i := range items {
		items[i].Capabilities.Labels = publicNodeLabels(items[i].Capabilities.Labels)
	}
	return items, nil
}

func (repository *SQLRepository) listNodeDirectory(ctx context.Context, predicate query.Predicate) ([]protocol.NodeSummary, error) {
	if repository == nil || ctx == nil {
		return nil, domain.ErrInvalid
	}
	statement := query.NewSelectBuilder(repository.renderer, nodeTable).Columns(
		"node_id", "status", "descriptor_json", "capabilities_json", "last_seen_at_ms",
	).OrderBy(query.Ascending("node_id"))
	if predicate != nil {
		statement.Where(predicate)
	}
	sql, arguments, err := statement.Build()
	if err != nil {
		return nil, err
	}
	rows, err := repository.database.QueryContext(ctx, sql, arguments...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := make([]protocol.NodeSummary, 0)
	for rows.Next() {
		item, err := scanNodeSummary(rows)
		if err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

func (repository *SQLRepository) SelectRuntimeNode(ctx context.Context, resources domain.RuntimeResourceRequest, now time.Time) (domain.NodeID, error) {
	if repository == nil || ctx == nil || now.IsZero() || resources.CPUMillis == 0 || resources.MemoryBytes == 0 || resources.VolumeBytes == 0 || resources.PIDsLimit == 0 {
		return "", domain.ErrInvalid
	}
	items, err := repository.listNodeDirectory(ctx, nil)
	if err != nil {
		return "", err
	}
	return selectRuntimeNode(items, resources, now)
}

func selectRuntimeNode(items []protocol.NodeSummary, resources domain.RuntimeResourceRequest, now time.Time) (domain.NodeID, error) {
	candidates := make([]protocol.NodeSummary, 0, len(items))
	for _, item := range items {
		if item.Status != protocol.NodeOnline && item.Status != protocol.NodeBusy || time.UnixMilli(int64(item.LastSeenAt)).Before(now.UTC().Add(-domain.NodeHeartbeatFreshness)) ||
			!item.Capabilities.SupportsPersistentVolumes || !item.Capabilities.SupportsEncryptedRelay ||
			item.Capabilities.Labels[domain.RuntimeVolumeHardQuotaLabel] != "true" ||
			item.Capabilities.Resources.CPUAvailableMillis < uint64(resources.CPUMillis) || item.Capabilities.Resources.MemoryAvailableBytes < resources.MemoryBytes ||
			item.Capabilities.Resources.DiskAvailableBytes < resources.VolumeBytes || !supportsDocker(item.Capabilities.RuntimeDrivers) {
			continue
		}
		candidates = append(candidates, item)
	}
	if len(candidates) == 0 {
		return "", domain.ErrNotFound
	}
	sort.Slice(candidates, func(left, right int) bool {
		if candidates[left].Capabilities.Resources.CPUAvailableMillis != candidates[right].Capabilities.Resources.CPUAvailableMillis {
			return candidates[left].Capabilities.Resources.CPUAvailableMillis > candidates[right].Capabilities.Resources.CPUAvailableMillis
		}
		if candidates[left].Capabilities.Resources.MemoryAvailableBytes != candidates[right].Capabilities.Resources.MemoryAvailableBytes {
			return candidates[left].Capabilities.Resources.MemoryAvailableBytes > candidates[right].Capabilities.Resources.MemoryAvailableBytes
		}
		return candidates[left].NodeID < candidates[right].NodeID
	})
	return domain.NodeID(candidates[0].NodeID), nil
}

func scanNodeSummary(row rowScanner) (protocol.NodeSummary, error) {
	var nodeID, status, descriptorJSON, capabilitiesJSON string
	var lastSeen int64
	if err := row.Scan(&nodeID, &status, &descriptorJSON, &capabilitiesJSON, &lastSeen); err != nil {
		return protocol.NodeSummary{}, err
	}
	if lastSeen < 0 {
		return protocol.NodeSummary{}, domain.ErrInvalid
	}
	var descriptor protocol.RegisterNodeRequest
	if protocol.DecodeStrict([]byte(descriptorJSON), &descriptor) != nil || string(descriptor.NodeID) != nodeID || descriptor.Authentication != nil || descriptor.Enrollment != nil {
		return protocol.NodeSummary{}, domain.ErrInvalid
	}
	var capabilities protocol.NodeCapabilities
	if protocol.DecodeStrict([]byte(capabilitiesJSON), &capabilities) != nil {
		return protocol.NodeSummary{}, domain.ErrInvalid
	}
	parsedStatus := protocol.NodeStatus(status)
	if parsedStatus != protocol.NodeOnline && parsedStatus != protocol.NodeBusy && parsedStatus != protocol.NodeSleeping && parsedStatus != protocol.NodeOffline {
		return protocol.NodeSummary{}, domain.ErrInvalid
	}
	return protocol.NodeSummary{
		NodeID: protocol.NodeID(nodeID), DisplayName: descriptor.DisplayName, Placement: descriptor.Placement,
		Status: parsedStatus, Capabilities: capabilities, LastSeenAt: protocol.UnixMillis(lastSeen),
	}, nil
}

func publicNodeLabels(labels map[string]string) map[string]string {
	value := make(map[string]string, 1)
	if admission, found := labels[domain.RuntimeMessageAdmissionLabel]; found {
		value[domain.RuntimeMessageAdmissionLabel] = admission
	}
	return value
}

func supportsDocker(drivers []protocol.RuntimeDriverKind) bool {
	for _, driver := range drivers {
		if driver == protocol.RuntimeDriverDocker {
			return true
		}
	}
	return false
}
