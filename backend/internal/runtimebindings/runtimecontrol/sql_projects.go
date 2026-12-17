package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"maps"
	"strconv"
	"strings"
	"time"
)

const poolBindingTable = "praxis_pool_bindings"
const projectTable = "praxis_project_access"

func (r *SQLRepository) prepareProjects(ctx context.Context, m MigrationRegistrar) error {
	stmt, _, err := schema.NewTable(r.renderer, projectTable).IfNotExists().Columns(
		schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
		schema.Column("seq", schema.BigInt()).NotNull(),
		schema.Column("operation_id", schema.TextKey(191)).NotNull(),
		schema.Column("actor", schema.TextKey(191)).NotNull(),
		schema.Column("at_ms", schema.BigInt()).NotNull(),
		schema.Column("command_json", schema.Text()).NotNull(),
		schema.Column("state_json", schema.Text()).NotNull(),
	).PrimaryKey("tenant_id", "seq").Unique("tenant_id", "operation_id").Build()
	if err != nil {
		return err
	}
	sum := sha256.Sum256([]byte(stmt))
	if err = m.ApplyOwnedMigration(ctx, migrationOwner, 7, "project_access", hex.EncodeToString(sum[:]), func(ctx context.Context) error { _, err := r.database.ExecContext(ctx, stmt); return err }); err != nil {
		return err
	}
	stmt, _, err = schema.NewTable(r.renderer, poolBindingTable).IfNotExists().Columns(
		schema.Column("node_id", schema.TextKey(191)).NotNull(),
		schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
		schema.Column("registered_at_ms", schema.BigInt()).NotNull(),
	).PrimaryKey("node_id").Build()
	if err != nil {
		return err
	}
	sum = sha256.Sum256([]byte(stmt))
	return m.ApplyOwnedMigration(ctx, migrationOwner, 8, "pool_bindings", hex.EncodeToString(sum[:]), func(ctx context.Context) error { _, err := r.database.ExecContext(ctx, stmt); return err })
}
func (r *SQLRepository) projectState(ctx context.Context, tenant string) (p domain.ProjectPlan, err error) {
	return r.projectStateFrom(ctx, r.database, tenant)
}
func (r *SQLRepository) projectStateFrom(ctx context.Context, db sqlhost.DBTX, tenant string) (p domain.ProjectPlan, err error) {
	stmt, args, err := query.NewSelectBuilder(r.renderer, projectTable).Columns("state_json").Where(query.Equal("tenant_id", tenant)).OrderBy(query.DescendingExpression(query.Column("seq"))).Limit(1).Build()
	if err != nil {
		return p, err
	}
	rows, err := db.QueryContext(ctx, stmt, args...)
	if err != nil {
		return p, err
	}
	defer rows.Close()
	if !rows.Next() {
		return p, rows.Err()
	}
	var raw string
	if err = rows.Scan(&raw); err != nil {
		return p, err
	}
	err = json.Unmarshal([]byte(raw), &p)
	return
}
func (r *SQLRepository) ProjectPlan(ctx context.Context, tenant, actor string, admin bool, key string, c *domain.ProjectChange) (domain.ProjectPlan, error) {
	p, err := r.projectState(ctx, tenant)
	if err != nil {
		return domain.ProjectPlan{}, err
	}
	hosts := map[string]string{}
	maps.Copy(hosts, r.ProjectNodes[tenant])
	maps.Copy(hosts, p.Hosts)
	if c != nil && c.Action == "register_node" {
		if !admin {
			return domain.ProjectPlan{}, domain.ErrProjectDenied
		}
		for _, name := range hosts {
			if strings.EqualFold(name, strings.TrimSpace(c.Source)) {
				return domain.ProjectPlan{}, domain.ErrProjectConflict
			}
		}
	}
	if !admin && (c == nil || c.Personal()) {
		if err := r.includeDepartment(ctx, &p, tenant, actor); err != nil {
			return domain.ProjectPlan{}, err
		}
	}
	// Read back the actual placement, including retained resources after departure.
	if !admin {
		p.CloudCatalog = &r.CloudCatalog
	}
	if c == nil || c.Action == "remove_node" || c.Action == "request_cloud" || c.Action == "request_upgrade" {
		predicate := query.EqualValue(query.QualifiedColumn("o", "tenant_id"), tenant)
		if !admin {
			predicate = query.And(predicate, query.EqualValue(query.QualifiedColumn("o", "user_id"), actor))
		}
		stmt, args, e := query.NewSelectBuilder(r.renderer, runtimeTable).Alias("r").Projections(qualified("o", "user_id"), qualified("o", "execution_profile"), qualified("r", "node_id"), qualified("r", "state"), qualified("r", "cpu_count"), qualified("r", "memory_bytes"), qualified("r", "volume_bytes"), qualified("r", "pid_limit"), qualified("r", "image_reference"), qualified("r", "updated_at_ms"), qualified("r", "spec_digest")).Join(ownerRuntimeJoin("r", "o")).Where(predicate).Build()
		if e != nil {
			return domain.ProjectPlan{}, e
		}
		rows, e := r.database.QueryContext(ctx, stmt, args...)
		if e != nil {
			return domain.ProjectPlan{}, e
		}
		defer rows.Close()
		p.Machines = map[string]domain.ProjectMachine{}
		for rows.Next() {
			var u, id, state string
			var m domain.ProjectMachine
			if e = rows.Scan(&u, &m.ExecutionProfile, &id, &state, &m.CPU, &m.MemoryBytes, &m.VolumeBytes, &m.PIDLimit, &m.ImageReference, &m.UpdatedAtMS, &m.SpecDigest); e != nil {
				return domain.ProjectPlan{}, e
			}
			if !admin {
				m.ImageReference = ""
			}
			if c != nil && c.Action == "remove_node" && id == c.Source {
				return domain.ProjectPlan{}, domain.ErrProjectConflict
			}
			m.Host = hosts[id]
			if admin && m.Host != "" {
				m.NodeID = id
			}
			m.State = state
			p.Machines[u] = m
		}
		if e = rows.Err(); e != nil {
			return domain.ProjectPlan{}, e
		}
	}
	if c == nil && len(p.Machines) > 0 {
		if e := r.projectLimits(ctx, tenant, actor, admin, &p); e != nil {
			return domain.ProjectPlan{}, e
		}
		if e := r.projectPressure(ctx, tenant, actor, admin, &p); e != nil {
			return domain.ProjectPlan{}, e
		}
	}
	if c != nil && c.Action == "request_cloud" {
		if e := ensureSpace(ctx, r.database, r.renderer, tenant, "user_id", actor); e != nil {
			return domain.ProjectPlan{}, e
		}
	}
	if c != nil {
		if c.Action == "exit" && admin {
			if r.Department == nil {
				return domain.ProjectPlan{}, domain.ErrProjectDenied
			}
			if _, e := r.Department(ctx, tenant, c.User); !errors.Is(e, domain.ErrMemberInactive) {
				return domain.ProjectPlan{}, domain.ErrProjectDenied
			}
			if _, e := r.Department(ctx, tenant, c.Source); e != nil {
				return domain.ProjectPlan{}, domain.ErrProjectDenied
			}
		}
		if (c.Action == "pause_node" || c.Action == "resume_node") && (!admin || hosts[c.Source] == "") {
			return domain.ProjectPlan{}, domain.ErrProjectDenied
		}
		if c.Action == "placement" || c.Action == "auto_placement" {
			if !admin || r.Department == nil || c.User == "" {
				return domain.ProjectPlan{}, domain.ErrProjectDenied
			}
			if _, e := r.Department(ctx, tenant, c.User); e != nil {
				return domain.ProjectPlan{}, e
			}
		}
		if key == "" || c.Revision != strconv.FormatInt(p.Revision, 10) {
			return domain.ProjectPlan{}, domain.ErrProjectConflict
		}
		if !admin && !c.Personal() {
			return domain.ProjectPlan{}, domain.ErrProjectDenied
		}
		var repos []domain.ProjectRepo
		if len(c.Nodes) > 64 || (len(c.Nodes) > 0 && c.Action != "placement") {
			return domain.ProjectPlan{}, domain.ErrInvalid
		}
		if len(c.Nodes) > 0 {
			items, e := r.listNodeDirectory(ctx, nil)
			if e != nil {
				return domain.ProjectPlan{}, e
			}
			eligible := map[string]bool{}
			for _, item := range items {
				if projectHostBlocker(item, r.ProjectProfile, time.Now()) == "" {
					eligible[string(item.NodeID)] = true
				}
			}
			for _, n := range c.Nodes {
				if !eligible[n.ID] || p.PausedNodes[n.ID] {
					return domain.ProjectPlan{}, domain.ErrProjectConflict
				}
				delete(eligible, n.ID)
			}
		}
		for _, n := range c.Nodes {
			if hosts[n.ID] == "" {
				return domain.ProjectPlan{}, domain.ErrProjectDenied
			}
		}
		seen := map[string]bool{}
		if len(c.Repos) > 50 || c.Action != "grant_repository" && c.Action != "revoke_repository" && len(c.Repos) > 0 {
			return domain.ProjectPlan{}, domain.ErrInvalid
		}
		for _, v := range c.Repos {
			if c.Action == "revoke_repository" {
				if !seen[v.ID] && v.ID != "" {
					repos = append(repos, domain.ProjectRepo{ID: v.ID})
					seen[v.ID] = true
				}
				continue
			}
			b, conn, e := r.StackBinding(ctx, tenant, v.ID)
			if e != nil {
				return domain.ProjectPlan{}, domain.ErrInvalid
			}
			if v.Access == "" {
				v.Access = "read_only"
			}
			if seen[v.ID] || (v.Access != "read_only" && v.Access != "read_write") {
				return domain.ProjectPlan{}, domain.ErrInvalid
			}
			seen[v.ID] = true
			if v.Access == "read_write" && (b.Access != domain.RepositoryReadWrite || string(conn.Provider) == "public") {
				return domain.ProjectPlan{}, domain.ErrProjectDenied
			}
			repos = append(repos, domain.ProjectRepo{Access: v.Access, ID: v.ID, Path: b.RepositoryPath, Origin: conn.UpstreamOrigin})
		}
		now := time.Now().UTC()
		sum := sha256.Sum256([]byte(actor + "\x00" + key))
		op := hex.EncodeToString(sum[:])
		if err = p.Apply(actor, op, admin, *c, repos, now); err != nil {
			return domain.ProjectPlan{}, err
		}
		p.Revision++
		stored := p
		stored.Machines = nil
		stored.CloudCatalog = nil
		if !admin {
			stored.Seats = nil
			for _, s := range p.Seats {
				if !s.Inherited {
					stored.Seats = append(stored.Seats, s)
				}
			}
		}
		raw, err := json.Marshal(stored)
		if err != nil {
			return domain.ProjectPlan{}, err
		}
		cmd, err := json.Marshal(c)
		if err != nil {
			return domain.ProjectPlan{}, err
		}
		// The composite primary key rejects concurrent changes based on the same revision.
		stmt, args, err := query.NewInsertBuilder(r.renderer, projectTable).Columns("tenant_id", "seq", "operation_id", "actor", "at_ms", "command_json", "state_json").Values(tenant, p.Revision, op, actor, now.UnixMilli(), string(cmd), string(raw)).Build()
		if err != nil {
			return domain.ProjectPlan{}, err
		}
		if c.Action == "register_node" || c.Action == "remove_node" {
			err = r.savePoolChange(ctx, tenant, hosts, p.Hosts, *c, stmt, args)
		} else {
			_, err = r.database.ExecContext(ctx, stmt, args...)
		}
		if err != nil {
			latest, e := r.projectState(ctx, tenant)
			if e == nil && latest.Revision != p.Revision-1 {
				return domain.ProjectPlan{}, domain.ErrProjectConflict
			}
			return domain.ProjectPlan{}, err
		}
	}

	// Approval binding is internal scheduler state.
	for i := range p.Requests {
		p.Requests[i].UpgradeDigest = ""
	}
	if !admin {
		if p.Departed(actor) {
			return domain.ProjectPlan{}, domain.ErrProjectDenied
		}
		out := domain.ProjectPlan{Devices: map[string][]domain.PersonalDevice{actor: p.Devices[actor]}, CloudCatalog: p.CloudCatalog, Machines: p.Machines, Revision: p.Revision, Packages: p.Packages}
		for i := range out.Packages {
			out.Packages[i].Role = ""
			for j := range out.Packages[i].Repos {
				out.Packages[i].Repos[j].Origin = ""
			}
		}
		for _, s := range p.Seats {
			if s.User == actor {
				out.Seats = append(out.Seats, s)
			}
		}
		for _, a := range p.Requests {
			if a.User == actor {
				a.Reviewer = ""
				out.Requests = append(out.Requests, a)
			}
		}
		if m, ok := out.Machines[actor]; ok && m.State == string(domain.StateReady) {
			for i := len(out.Requests) - 1; i >= 0; i-- {
				a := out.Requests[i]
				if !a.Cloud || a.State != "completed" || len(a.ID) != 64 {
					continue
				}
				homeID := domain.WorkspaceID("home-" + a.ID[:32])
				home, e := r.GetWorkspaceForUser(ctx, tenant, actor, homeID)
				if e != nil && !errors.Is(e, domain.ErrNotFound) {
					return domain.ProjectPlan{}, e
				}
				if e == nil {
					switch home.State {
					case domain.WorkspaceReady:
						m.HomeID = string(homeID)
					case domain.WorkspacePending, domain.WorkspaceStarting:
						m.State = "starting"
					case domain.WorkspaceFailed, domain.WorkspaceUnavailable:
						m.State = "failed"
					}
					out.Machines[actor] = m
				}
				break
			}
		}
		return out, nil
	}
	if c != nil && c.Action == "remove_node" {
		delete(hosts, c.Source)
	}
	maps.Copy(hosts, p.Hosts)
	p.Hosts = nil
	if nodes := hosts; len(nodes) > 0 {
		items, e := r.listNodeDirectory(ctx, nil)
		if e != nil {
			return domain.ProjectPlan{}, e
		}
		for id, name := range nodes {
			v := domain.ProjectNode{ID: id, Name: name, Status: "unregistered", Blocker: "registration"}
			for _, n := range items {
				if string(n.NodeID) == id {
					v.LastSeenAtMS = int64(n.LastSeenAt)
					v.Status = string(n.Status)
					v.Blocker = projectHostBlocker(n, r.ProjectProfile, time.Now())
					v.Fresh = time.Since(time.UnixMilli(int64(n.LastSeenAt))) <= domain.NodeHeartbeatFreshness
					res := n.Capabilities.Resources
					v.CPU = uint64(res.CPUAvailableMillis)
					v.Memory = res.MemoryAvailableBytes
					v.Disk = res.DiskAvailableBytes
				}
			}
			if p.PausedNodes[id] {
				v.Paused = true
				v.Blocker = "paused"
			}
			p.Nodes = append(p.Nodes, v)
		}
	}
	p.Devices = nil
	return p, nil
}
func (r *SQLRepository) projectAllowed(ctx context.Context, tenant, user string, b domain.RepositoryBinding, origin, op string) bool {
	return r.checkProjectAccess(ctx, tenant, user, b, origin, op) == nil
}

func (r *SQLRepository) checkProjectAccess(ctx context.Context, tenant, user string, b domain.RepositoryBinding, origin, op string) error {
	p, err := r.projectState(ctx, tenant)
	if err != nil {
		return err
	}
	if err = r.includeDepartment(ctx, &p, tenant, user); err != nil {
		return err
	}
	if !p.Allows(user, b.RepositoryBindingID, origin, b.RepositoryPath, op, time.Now()) {
		return domain.ErrProjectDenied
	}
	return nil
}

func (r *SQLRepository) includeDepartment(ctx context.Context, p *domain.ProjectPlan, tenant, user string) error {
	if len(p.Departments) == 0 || p.Departed(user) {
		return nil
	}
	if r.Department == nil {
		return domain.ErrProjectDenied
	}
	org, err := r.Department(ctx, tenant, user)
	if err != nil {
		return err
	}
	for _, d := range p.Departments {
		if org == d.Org {
			p.Seats = append(p.Seats, domain.ProjectSeat{User: user, Package: d.Package, Until: d.Until, Inherited: true})
		}
	}
	return nil
}

func (r *SQLRepository) ProjectOwnerDeparted(ctx context.Context, owner domain.Owner) bool {
	plan, err := r.projectState(ctx, owner.TenantID)
	return err == nil && plan.Departed(owner.UserID)
}

// Keep the registration gate and the tenant's plan revision atomic. Removing a
// host also invalidates its pinned key, even while a first-use ticket is live.
func (r *SQLRepository) savePoolChange(ctx context.Context, tenant string, before, after map[string]string, c domain.ProjectChange, stmt string, args []any) error {
	tx, err := r.profile.BeginWrite(ctx, r.database)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
		return err
	}
	if c.Action == "register_node" {
		var id string
		for candidate := range after {
			if before[candidate] == "" {
				id = candidate
				break
			}
		}
		if id == "" {
			return domain.ErrProjectConflict
		}
		stmt, args, err = query.NewInsertBuilder(r.renderer, poolBindingTable).Columns("node_id", "tenant_id", "registered_at_ms").Values(id, tenant, int64(0)).Build()
	} else {
		stmt, args, err = query.NewDeleteBuilder(r.renderer, poolBindingTable).Where(query.And(query.Equal("node_id", c.Source), query.Equal("tenant_id", tenant))).Build()
	}
	if err != nil {
		return err
	}
	result, err := tx.ExecContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	if count, e := result.RowsAffected(); e != nil || count != 1 {
		return domain.ErrProjectConflict
	}
	if c.Action == "remove_node" {
		stmt, args, err = query.NewDeleteBuilder(r.renderer, nodeTable).Where(query.Equal("node_id", c.Source)).Build()
		if err != nil {
			return err
		}
		if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
			return err
		}
	}
	return tx.Commit(ctx)
}
