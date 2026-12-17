package runtimecontrol

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

// Consume the approval in the allocation transaction. Concurrent revocation
// competes for the same revision, so a losing allocation rolls back entirely.
func (r *SQLRepository) consumeCloud(ctx context.Context, tx sqlhost.DBTX, owner domain.Owner, spec domain.RuntimeSpec, now int64, grantID string) error {
	stmt, args, e := query.NewSelectBuilder(r.renderer, projectTable).Columns("state_json").Where(query.Equal("tenant_id", owner.TenantID)).OrderBy(query.DescendingExpression(query.Column("seq"))).Limit(1).Build()
	if e != nil {
		return e
	}
	var raw string
	e = tx.QueryRowContext(ctx, stmt, args...).Scan(&raw)
	if errors.Is(e, sql.ErrNoRows) {
		return domain.ErrProjectDenied
	}
	if e != nil {
		return e
	}
	var p domain.ProjectPlan
	if e = json.Unmarshal([]byte(raw), &p); e != nil {
		return e
	}
	a := p.CloudGrant(owner.UserID)
	if a == nil || a.Reviewer == "" || a.Reviewer == owner.UserID || grantID == "" || a.ID != grantID || a.Environment == nil || spec.Image != a.Environment.Image || owner.ExecutionProfile != a.Profile || int(spec.Resources.CPUCount) != a.CPU || spec.Resources.MemoryBytes != int64(a.MemoryGiB)<<30 || spec.Resources.VolumeBytes != a.VolumeBytes || spec.Resources.PIDLimit != a.PIDLimit {
		return domain.ErrProjectDenied
	}
	if p.Departed(owner.UserID) {
		return domain.ErrProjectDenied
	}
	if spec.Driver == domain.DriverRemoteDocker {
		id := string(spec.NodeID)
		if !r.ownsNode(p, owner.TenantID, id) || !p.PermitsNode(owner.UserID, id) {
			return domain.ErrProjectDenied
		}
		nodes, err := r.nodeCapacity(ctx, tx, query.Equal("node_id", id))
		if err != nil {
			return err
		}
		res := spec.Resources
		if _, err = selectRuntimeNode(nodes, domain.RuntimeResourceRequest{
			CPUMillis:             uint32(res.CPUCount) * 1000,
			MemoryBytes:           uint64(res.MemoryBytes),
			VolumeBytes:           uint64(res.VolumeBytes),
			PIDsLimit:             res.PIDLimit,
			RequireIsolatedKernel: p.RequireIsolatedKernel,
		}, time.UnixMilli(now)); err != nil {
			return err
		}
	}
	a.State = "completed"
	p.Revision++
	data, e := json.Marshal(p)
	if e != nil {
		return e
	}
	stmt, args, e = query.NewInsertBuilder(r.renderer, projectTable).Columns("tenant_id", "seq", "operation_id", "actor", "at_ms", "command_json", "state_json").Values(owner.TenantID, p.Revision, "cloud-"+a.ID, owner.UserID, now, `{"action":"allocate_cloud"}`, string(data)).Build()
	if e != nil {
		return e
	}
	_, e = tx.ExecContext(ctx, stmt, args...)
	return e
}

type cloudPolicy interface {
	AllowsCodingAgent(string, domain.CodingAgentMode) bool
	RuntimeResources(string) (domain.RuntimeResourceRequest, bool)
	RuntimeDriverCapabilities() domain.DriverKind
	RuntimeSpec(string, domain.RuntimeID, domain.OwnerKey, domain.NodeID, string) (domain.RuntimeSpec, error)
}

// Approved requests form a durable queue. An unsuccessful allocation leaves
// the approval intact for retry or revocation, including across restarts.
func (r *SQLRepository) ProvisionCloud(ctx context.Context, policy cloudPolicy, now time.Time) error {
	stmt, args, err := query.NewSelectBuilder(r.renderer, projectTable).Distinct().Columns("tenant_id").Build()
	if err != nil {
		return err
	}
	rows, err := r.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	defer rows.Close()
	var tenants []string
	for rows.Next() {
		var tenant string
		if err = rows.Scan(&tenant); err != nil {
			return err
		}
		tenants = append(tenants, tenant)
	}
	if err = rows.Err(); err != nil {
		return err
	}
	var failures []error
	for _, tenant := range tenants {
		p, e := r.projectState(ctx, tenant)
		if e != nil {
			failures = append(failures, e)
			continue
		}
		for _, a := range p.Requests {
			if (a.State != "approved" && (a.Cloud || a.State != "applying")) || p.Departed(a.User) {
				continue
			}
			if a.Cloud {
				if e := r.provisionOne(ctx, policy, tenant, a, now); e != nil {
					failures = append(failures, e)
				}
			} else if a.CPU > 0 && a.MemoryGiB > 0 {
				if e := r.provisionApprovedUpgrade(ctx, tenant, a, now); e != nil {
					failures = append(failures, e)
				}
			}
		}
	}
	return errors.Join(failures...)
}

func (r *SQLRepository) provisionOne(ctx context.Context, policy cloudPolicy, tenant string, a domain.ProjectRequest, now time.Time) error {
	if a.Environment == nil || r.Department == nil || !policy.AllowsCodingAgent(r.CloudCatalog.Provider, r.CloudCatalog.Mode) {
		return domain.ErrProjectDenied
	}
	allowed := false
	for _, env := range r.CloudCatalog.Environments {
		if env == *a.Environment {
			allowed = true
			break
		}
	}
	resources, ok := policy.RuntimeResources(a.Profile)
	if !allowed || !ok || resources.CPUMillis != uint32(a.CPU)*1000 || resources.MemoryBytes != uint64(a.MemoryGiB)<<30 || resources.VolumeBytes != uint64(a.VolumeBytes) || resources.PIDsLimit != a.PIDLimit {
		return domain.ErrProjectDenied
	}
	if _, e := r.Department(ctx, tenant, a.User); e != nil {
		return e
	}
	owner := domain.Owner{TenantID: tenant, UserID: a.User, ExecutionProfile: a.Profile}
	if owner.Validate() != nil {
		return domain.ErrInvalid
	}
	var node domain.NodeID
	var err error
	if policy.RuntimeDriverCapabilities() == domain.DriverRemoteDocker {
		node, err = r.SelectRuntimeNode(ctx, owner, resources, now)
		if err != nil {
			return err
		}
	}
	id, err := r.GenerateWorkspaceIdentity(ctx, "runtime")
	if err != nil {
		return err
	}
	key, err := r.GenerateWorkspaceIdentity(ctx, "owner")
	if err != nil {
		return err
	}
	spec, err := policy.RuntimeSpec(tenant, domain.RuntimeID(id), domain.OwnerKey(key), node, a.Profile)
	if err != nil {
		return err
	}
	spec.Image = a.Environment.Image
	if spec.Validate() != nil || spec.TenantID != tenant {
		return domain.ErrInvalid
	}
	_, err = r.reserve(ctx, owner, spec, a.ID)
	return err
}

// The coding client needs a directory even when no repository is bound.
func (r *SQLRepository) createCloudHome(ctx context.Context, tx workspaceTransaction, owner domain.Owner, spec domain.RuntimeSpec, grantID string, now time.Time) error {
	if len(grantID) != 64 {
		return domain.ErrInvalid
	}
	id := domain.WorkspaceID("home-" + grantID[:32])
	command := "init-" + string(id)
	ws, e := domain.NewWorkspace(owner.TenantID, id, spec.OwnerKey, domain.WorkspaceSpec{DisplayName: "个人目录", ExecutionProfile: owner.ExecutionProfile, WorkspaceDiskBytes: uint64(spec.Resources.VolumeBytes), CodingAgentProvider: r.CloudCatalog.Provider, CodingAgentMode: r.CloudCatalog.Mode}, command, now)
	if e != nil {
		return e
	}
	return r.insertWorkspace(ctx, tx, ws, domain.WorkspaceCommandRecord{TenantID: owner.TenantID, UserID: owner.UserID, CommandID: command, WorkspaceID: id, Kind: domain.WorkspaceCommandCreate, RequestDigest: ws.PolicyRevision, ObservedState: ws.State, CreatedAt: now, UpdatedAt: now})
}

// Re-read the approval inside the same write transaction as the reservation,
// command queue and plan revision. A stale scheduler snapshot grants no authority.
func (r *SQLRepository) provisionApprovedUpgrade(ctx context.Context, tenant string, queued domain.ProjectRequest, now time.Time) error {
	tx, err := r.profile.BeginWrite(ctx, r.database)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()
	plan, err := r.projectStateFrom(ctx, tx, tenant)
	if err != nil {
		return err
	}
	var grant *domain.ProjectRequest
	for i := range plan.Requests {
		if plan.Requests[i].ID == queued.ID {
			grant = &plan.Requests[i]
			break
		}
	}
	if grant == nil || *grant != queued || grant.Environment != nil || grant.Cloud || grant.Reviewer == "" || grant.Reviewer == grant.User || plan.Departed(grant.User) ||
		(grant.State != "approved" && grant.State != "applying") || grant.CPU < 1 || grant.CPU > 64 || grant.MemoryGiB < 1 || grant.MemoryGiB > 512 || grant.UpgradeDigest == "" || now.IsZero() {
		return domain.ErrProjectDenied
	}
	owner := domain.Owner{TenantID: tenant, UserID: grant.User, ExecutionProfile: grant.Profile}
	if owner.Validate() != nil {
		return domain.ErrInvalid
	}
	spec, state, err := r.runtimeForOwnerFrom(ctx, tx, owner)
	if err != nil {
		return err
	}
	digest, err := spec.Digest()
	if err != nil {
		return err
	}
	if digest != grant.UpgradeDigest || spec.Resources.PIDLimit != grant.PIDLimit || spec.Resources.VolumeBytes != grant.VolumeBytes {
		return domain.ErrProjectConflict
	}
	if grant.State == "applying" {
		if state != domain.StateReady {
			return nil
		}
		if int(spec.Resources.CPUCount) != grant.CPU || spec.Resources.MemoryBytes != int64(grant.MemoryGiB)<<30 {
			return domain.ErrProjectConflict
		}
		if spec.Driver == domain.DriverRemoteDocker {
			stmt, args, err := query.NewSelectBuilder(r.renderer, launchReceiptTable).Columns("observed_at_ms").Where(query.And(
				query.Equal("tenant_id", tenant), query.Equal("runtime_id", string(spec.RuntimeID)),
				query.Equal("node_id", string(spec.NodeID)), query.Equal("owner_key", string(spec.OwnerKey)),
				query.Equal("driver", string(spec.Driver)), query.Equal("image_digest", spec.Image.Digest),
				query.Equal("security_profile_revision", spec.SecurityProfileRevision),
				query.Equal("network_policy_revision", spec.NetworkPolicyRevision),
				query.Equal("fencing_revision", int64(spec.FencingRevision)))).Build()
			if err != nil {
				return err
			}
			var observed int64
			err = tx.QueryRowContext(ctx, stmt, args...).Scan(&observed)
			if errors.Is(err, sql.ErrNoRows) {
				return nil
			}
			if err != nil {
				return err
			}
			if time.UnixMilli(observed).Before(now.Add(-domain.NodeHeartbeatFreshness)) {
				return nil
			}
		}
		grant.State = "completed"
	} else {
		if state != domain.StateStopped {
			return domain.ErrConflict
		}
		cpu := uint16(grant.CPU)
		memory := int64(grant.MemoryGiB) << 30
		old := spec.Resources
		if cpu < old.CPUCount || memory < old.MemoryBytes || (cpu == old.CPUCount && memory == old.MemoryBytes) {
			return domain.ErrProjectConflict
		}
		if spec.Driver == domain.DriverRemoteDocker {
			node := string(spec.NodeID)
			if !r.ownsNode(plan, tenant, node) || !plan.PermitsNode(owner.UserID, node) {
				return domain.ErrProjectDenied
			}
			nodes, err := r.nodeCapacity(ctx, tx, query.Equal("node_id", node))
			if err != nil {
				return err
			}
			delta := domain.RuntimeResourceRequest{CPUMillis: uint32(cpu-old.CPUCount) * 1000, MemoryBytes: uint64(memory - old.MemoryBytes), RequireIsolatedKernel: plan.RequireIsolatedKernel}
			if _, err = selectRuntimeNode(nodes, delta, now); err != nil {
				return err
			}
		}
		previous := spec.FencingRevision
		spec.FencingRevision++
		spec.Resources.CPUCount = cpu
		spec.Resources.MemoryBytes = memory
		grant.UpgradeDigest, err = spec.Digest()
		if err != nil {
			return err
		}
		if err = updateRuntimeSpec(ctx, tx, r.renderer, spec, previous, now.UnixMilli(), domain.StateStopped); err != nil {
			return err
		}
		if spec.Driver == domain.DriverRemoteDocker {
			if err = enqueueRuntimeProvision(ctx, tx, r.renderer, spec, now.UnixMilli()); err != nil {
				return err
			}
		}
		grant.State = "applying"
	}
	plan.Revision++
	data, err := json.Marshal(plan)
	if err != nil {
		return err
	}
	stmt, args, err := query.NewInsertBuilder(r.renderer, projectTable).
		Columns("tenant_id", "seq", "operation_id", "actor", "at_ms", "command_json", "state_json").
		Values(tenant, plan.Revision, "upgrade-"+grant.State+"-"+grant.ID, grant.User, now.UnixMilli(), `{"action":"apply_upgrade"}`, string(data)).Build()
	if err != nil {
		return err
	}
	if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
