package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"sort"
	"time"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func (repository *SQLRepository) RuntimeForOwner(ctx context.Context, owner domain.Owner) (domain.RuntimeSpec, domain.RuntimeState, error) {
	if repository == nil || ctx == nil || owner.Validate() != nil {
		return domain.RuntimeSpec{}, "", domain.ErrInvalid
	}
	spec, state, err := repository.runtimeForOwnerFrom(ctx, repository.database, owner)
	if err == nil && spec.NodeID != "" {
		plan, e := repository.projectState(ctx, owner.TenantID)
		if e != nil {
			return domain.RuntimeSpec{}, "", e
		}
		if !repository.ownsNode(plan, owner.TenantID, string(spec.NodeID)) || plan.Departed(owner.UserID) {
			return domain.RuntimeSpec{}, "", domain.ErrRuntimeProfileConflict
		}
	}
	return spec, state, err
}

func (repository *SQLRepository) runtimeForOwnerFrom(ctx context.Context, db sqlhost.DBTX, owner domain.Owner) (domain.RuntimeSpec, domain.RuntimeState, error) {
	spec, state, profile, err := repository.runtimeForUserFrom(ctx, db, owner.TenantID, owner.UserID)
	if err == nil && profile != owner.ExecutionProfile {
		return domain.RuntimeSpec{}, "", domain.ErrRuntimeProfileConflict
	}
	return spec, state, err
}

func (repository *SQLRepository) runtimeForUserFrom(ctx context.Context, db sqlhost.DBTX, tenant, user string) (domain.RuntimeSpec, domain.RuntimeState, string, error) {
	projections := make([]query.Projection, 0, len(runtimeColumns))
	for _, column := range runtimeColumns {
		projections = append(projections, qualified("r", column))
	}
	projections = append(projections, qualified("o", "execution_profile"))
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, runtimeTable).Alias("r").Projections(projections...).
		Join(ownerRuntimeJoin("r", "o")).Where(query.And(
		query.EqualValue(query.QualifiedColumn("o", "tenant_id"), tenant), query.EqualValue(query.QualifiedColumn("o", "user_id"), user),
	)).Build()
	if err != nil {
		return domain.RuntimeSpec{}, "", "", err
	}
	var profile string
	spec, state, err := scanRuntime(db.QueryRowContext(ctx, statement, arguments...), &profile)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.RuntimeSpec{}, "", "", domain.ErrNotFound
	}
	return spec, state, profile, err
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
	plan, err := repository.projectState(ctx, tenantID)
	if err != nil {
		return nil, err
	}
	visible := items[:0]
	for _, item := range items {
		if !repository.ownsNode(plan, tenantID, string(item.NodeID)) || plan.Departed(userID) {
			continue
		}
		item.Capabilities.Labels = publicNodeLabels(item.Capabilities.Labels)
		visible = append(visible, item)
	}
	return visible, nil
}

func (repository *SQLRepository) listNodeDirectory(ctx context.Context, predicate query.Predicate) ([]protocol.NodeSummary, error) {
	if repository == nil || ctx == nil {
		return nil, domain.ErrInvalid
	}
	return repository.nodeCapacity(ctx, repository.database, predicate)
}

// Admission uses the same serializable transaction as the grant, runtime and outbox.
// Directory reads are advisory only. Every bound runtime counts, including stopped ones.
func (repository *SQLRepository) nodeCapacity(ctx context.Context, db sqlhost.DBTX, predicate query.Predicate) ([]protocol.NodeSummary, error) {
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
	rows, err := db.QueryContext(ctx, sql, arguments...)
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
	if err := rows.Err(); err != nil {
		return nil, err
	}
	for start := 0; start < len(items); start += 500 {
		if err := repository.applyReservations(ctx, db, items[start:min(start+500, len(items))]); err != nil {
			return nil, err
		}
	}
	return items, nil
}

func remaining(total, used uint64) uint64 { return total - min(total, used) }

func (r *SQLRepository) applyReservations(ctx context.Context, db sqlhost.DBTX, items []protocol.NodeSummary) error {
	ids := make([]any, 0, len(items))
	room := make(map[string]protocol.NodeResources, len(items))
	for _, item := range items {
		id := string(item.NodeID)
		ids = append(ids, id)
		res := item.Capabilities.Resources
		// Leave one logical CPU, at least 1 GiB RAM and 5 GiB disk for the host.
		res.CPUAvailableMillis = remaining(res.CPUTotalMillis, 1000)
		res.MemoryAvailableBytes = remaining(res.MemoryTotalBytes, max(1<<30, res.MemoryTotalBytes/10))
		res.DiskAvailableBytes = remaining(res.DiskTotalBytes, max(5<<30, res.DiskTotalBytes/10))
		room[id] = res
	}
	stmt, args, err := query.NewSelectBuilder(r.renderer, runtimeTable).Columns("node_id", "cpu_count", "memory_bytes", "volume_bytes").Where(query.In("node_id", ids...)).Build()
	if err != nil {
		return err
	}
	rows, err := db.QueryContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var id string
		var cpu uint16
		var memory, disk uint64
		if err := rows.Scan(&id, &cpu, &memory, &disk); err != nil {
			return err
		}
		res := room[id]
		res.CPUAvailableMillis = remaining(res.CPUAvailableMillis, uint64(cpu)*1000)
		res.MemoryAvailableBytes = remaining(res.MemoryAvailableBytes, memory)
		res.DiskAvailableBytes = remaining(res.DiskAvailableBytes, disk)
		room[id] = res
	}
	if err := rows.Err(); err != nil {
		return err
	}
	for i := range items {
		res := &items[i].Capabilities.Resources
		budget := room[string(items[i].NodeID)]
		// Observed free space already excludes live usage. Never charge that usage twice.
		res.CPUAvailableMillis = min(res.CPUAvailableMillis, budget.CPUAvailableMillis)
		res.MemoryAvailableBytes = min(res.MemoryAvailableBytes, budget.MemoryAvailableBytes)
		res.DiskAvailableBytes = min(res.DiskAvailableBytes, budget.DiskAvailableBytes)
	}
	return nil
}

func (repository *SQLRepository) SelectRuntimeNode(ctx context.Context, owner domain.Owner, resources domain.RuntimeResourceRequest, now time.Time) (domain.NodeID, error) {
	if repository == nil || ctx == nil || now.IsZero() || resources.CPUMillis == 0 || resources.MemoryBytes == 0 || resources.VolumeBytes == 0 || resources.PIDsLimit == 0 {
		return "", domain.ErrInvalid
	}
	items, err := repository.listNodeDirectory(ctx, nil)
	if err != nil {
		return "", err
	}
	p, err := repository.projectState(ctx, owner.TenantID)
	if err != nil {
		return "", err
	}
	return repository.selectProjectNode(items, p, owner, resources, now)
}
func (repository *SQLRepository) selectProjectNode(items []protocol.NodeSummary, p domain.ProjectPlan, owner domain.Owner, resources domain.RuntimeResourceRequest, now time.Time) (domain.NodeID, error) {
	if p.RequireIsolatedKernel {
		resources.RequireIsolatedKernel = true
	}
	quota := domain.TenantResourceQuota{
		TenantID:              owner.TenantID,
		RequireIsolatedKernel: resources.RequireIsolatedKernel,
	}
	eligible := make([]protocol.NodeSummary, 0, len(items))
	for _, item := range items {
		nodeDesc := domain.NodePoolDescriptor{
			NodeID:              string(item.NodeID),
			PoolID:              item.Capabilities.Labels["praxis.node_pool_id"],
			DedicatedTenantID:   item.Capabilities.Labels["praxis.dedicated_tenant_id"],
			IsolatedKernelReady: item.Capabilities.Labels[domain.RuntimeIsolationTierLabel] == domain.IsolationTierIsolatedKernel,
		}
		if domain.MatchNodePoolAffinity(quota, nodeDesc) != nil {
			continue
		}
		if repository.ownsNode(p, owner.TenantID, string(item.NodeID)) && p.PermitsNode(owner.UserID, string(item.NodeID)) {
			eligible = append(eligible, item)
		}
	}
	return selectRuntimeNode(eligible, resources, now)
}

func selectRuntimeNode(items []protocol.NodeSummary, resources domain.RuntimeResourceRequest, now time.Time) (domain.NodeID, error) {
	candidates := make([]protocol.NodeSummary, 0, len(items))
	for _, item := range items {
		if item.Capabilities.Labels[domain.MonitorOnlyLabel] == "true" || item.Status != protocol.NodeOnline && item.Status != protocol.NodeBusy || time.UnixMilli(int64(item.LastSeenAt)).Before(now.UTC().Add(-domain.NodeHeartbeatFreshness)) ||
			!item.Capabilities.SupportsPersistentVolumes || !item.Capabilities.SupportsEncryptedRelay ||
			item.Capabilities.Labels[domain.RuntimeVolumeHardQuotaLabel] != "true" ||
			item.Capabilities.Labels[domain.RuntimeSchedulingPausedLabel] == "true" ||
			(resources.RequireIsolatedKernel && item.Capabilities.Labels[domain.RuntimeIsolationTierLabel] != domain.IsolationTierIsolatedKernel) ||
			item.Capabilities.Resources.CPUAvailableMillis < uint64(resources.CPUMillis) || item.Capabilities.Resources.MemoryAvailableBytes < resources.MemoryBytes ||
			item.Capabilities.Resources.DiskAvailableBytes < resources.VolumeBytes || !supportsContainerDriver(item.Capabilities) {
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

func supportsContainerDriver(caps protocol.NodeCapabilities) bool {
	for _, driver := range caps.RuntimeDrivers {
		if driver == protocol.RuntimeDriverPodman {
			engine := caps.Labels["io.praxis.runtime-engine"]
			if engine != "" && engine != "podman-crun" && engine != "podman" {
				return false
			}
			oci := caps.Labels["io.praxis.runtime-oci-runtime"]
			if oci != "" && oci != "crun" {
				return false
			}
			return true
		}
		if driver == protocol.RuntimeDriverDocker {
			return true
		}
	}
	return false
}

func (r *SQLRepository) ownsNode(plan domain.ProjectPlan, tenant, id string) bool {
	return plan.Hosts[id] != "" || r.nodeInTenant(tenant, id)
}
func (r *SQLRepository) nodeInTenant(tenant, id string) bool {
	return r.ProjectNodes[tenant][id] != ""
}

func projectHostBlocker(n protocol.NodeSummary, profile domain.RuntimeResourceRequest, now time.Time) string {
	if n.LastSeenAt == 0 {
		return "heartbeat"
	}
	if time.UnixMilli(int64(n.LastSeenAt)).Before(now.Add(-domain.NodeHeartbeatFreshness)) || (n.Status != protocol.NodeOnline && n.Status != protocol.NodeBusy) {
		return "offline"
	}
	if n.Capabilities.Labels[domain.MonitorOnlyLabel] == "true" {
		return "monitor_only"
	}
	if profile.CPUMillis == 0 || profile.VolumeBytes < 20<<30 || profile.MemoryBytes == 0 {
		return "profile"
	}
	if _, err := selectRuntimeNode([]protocol.NodeSummary{n}, profile, now); err == nil {
		return ""
	}
	if n.Capabilities.Labels[domain.RuntimeSchedulingPausedLabel] == "true" {
		return "capacity"
	}
	res := n.Capabilities.Resources
	if res.CPUAvailableMillis < uint64(profile.CPUMillis) || res.MemoryAvailableBytes < profile.MemoryBytes || res.DiskAvailableBytes < profile.VolumeBytes {
		return "capacity"
	}
	return "isolation"
}
