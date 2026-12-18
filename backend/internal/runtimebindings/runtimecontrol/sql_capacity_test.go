package runtimecontrol

import (
	"context"
	"encoding/json"
	"errors"
	"strconv"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestCloudCapacityRace(t *testing.T) {
	ctx := t.Context()
	r := newSQLiteRepository(t)
	r.requireCloudApproval = true
	const tenant = "tenant-test"
	const unknown = "node-test"
	if r.nodeInTenant(tenant, unknown) {
		t.Fatal("unassigned node admitted")
	}
	registration := &domain.ProjectChange{Action: "register_node", Source: "Host", Reason: "pool", Revision: "0"}
	if _, err := r.ProjectPlan(ctx, tenant, "employee", false, "unauthorized", registration); !errors.Is(err, domain.ErrProjectDenied) {
		t.Fatal(err)
	}
	pool, err := r.ProjectPlan(ctx, tenant, "admin", true, "register", registration)
	if err != nil || len(pool.Nodes) != 1 || pool.Nodes[0].Blocker != "registration" {
		t.Fatal(pool.Nodes, err)
	}
	node := pool.Nodes[0].ID
	r.Department = func(context.Context, string, string) (string, error) { return "", nil }
	env := domain.CloudEnvironment{ID: "python", Name: "Python", Image: integrationSpec(tenant, "runtime", "owner").Image}
	r.CloudCatalog = domain.CloudCatalog{Provider: "codex-acp", Mode: domain.CodingAgentApprove, Profiles: []domain.ProjectMachine{{ExecutionProfile: "large", CPU: 4, MemoryBytes: 8 << 30, VolumeBytes: 100 << 30, PIDLimit: 2048}}, Environments: []domain.CloudEnvironment{env}}
	req := domain.RuntimeResourceRequest{CPUMillis: 4000, MemoryBytes: 8 << 30, VolumeBytes: 100 << 30, PIDsLimit: 2048}
	r.ProjectProfile = req
	now := time.Now()
	insertMonitoringNode(t, r, node, string(protocol.NodeOnline), now)
	cap := protocol.NodeCapabilities{SupportsEncryptedRelay: true, SupportsPersistentVolumes: true, RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker}, Labels: map[string]string{domain.RuntimeVolumeHardQuotaLabel: "true"}, Resources: protocol.NodeResources{CPUTotalMillis: 8000, CPUAvailableMillis: 8000, MemoryTotalBytes: 16 << 30, MemoryAvailableBytes: 9 << 30, DiskTotalBytes: 200 << 30, DiskAvailableBytes: 110 << 30}}
	caps, _ := json.Marshal(cap)
	desc, _ := json.Marshal(protocol.RegisterNodeRequest{NodeID: protocol.NodeID(node)})
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_control_nodes SET descriptor_json=?, capabilities_json=? WHERE node_id=?", string(desc), string(caps), node); err != nil {
		t.Fatal(err)
	}
	var owners []domain.Owner
	var grants []string
	for i, user := range []string{"alice", "bob"} {
		owner := domain.Owner{TenantID: tenant, UserID: user, ExecutionProfile: "large"}
		owners = append(owners, owner)
		rev := strconv.Itoa(i*2 + 1)
		p, err := r.ProjectPlan(ctx, tenant, user, false, rev, &domain.ProjectChange{Action: "request_cloud", Revision: rev, Reason: "personal", Environment: "python", Profile: "large"})
		if err != nil {
			t.Fatal(err)
		}
		id := p.Requests[len(p.Requests)-1].ID
		grants = append(grants, id)
		rev = strconv.Itoa(i*2 + 2)
		if _, err = r.ProjectPlan(ctx, tenant, "admin", true, rev, &domain.ProjectChange{Action: "approve", Revision: rev, Reason: "approved", Source: id}); err != nil {
			t.Fatal(err)
		}
		if _, err = r.SelectRuntimeNode(ctx, owner, req, now); err != nil {
			t.Fatal(err)
		}
	}
	// Both selectors saw the same heartbeat before either transaction started.
	results := make(chan error, 2)
	for i, owner := range owners {
		go func() {
			spec := monitoringRemoteSpec(tenant, "runtime-"+owner.UserID, "owner-"+owner.UserID, node)
			_, err := r.reserve(ctx, owner, spec, grants[i])
			results <- err
		}()
	}
	successes := 0
	for range owners {
		if err := <-results; err == nil {
			successes++
		} else if !errors.Is(err, domain.ErrNotFound) {
			t.Fatal(err)
		}
	}
	if successes != 1 {
		t.Fatalf("committed %d grants", successes)
	}
	p, err := r.projectState(ctx, tenant)
	if err != nil || (p.CloudGrant("alice") == nil) == (p.CloudGrant("bob") == nil) {
		t.Fatal("loser must stay queued", err)
	}
	if _, err = r.database.ExecContext(ctx, "UPDATE praxis_runtimes SET state=?", string(domain.StateStopped)); err != nil {
		t.Fatal(err)
	}
	nodes, err := r.listNodeDirectory(ctx, nil)
	if err != nil || len(nodes) != 1 {
		t.Fatal(err)
	}
	got := nodes[0].Capabilities.Resources
	if got.CPUAvailableMillis != 3000 || got.MemoryAvailableBytes != ((16<<30)-(16<<30)/10-(8<<30)) || got.DiskAvailableBytes != 80<<30 {
		t.Fatalf("stopped reservation lost: %+v", got)
	}
	for _, o := range owners {
		if p.CloudGrant(o.UserID) != nil {
			continue
		}
		s, _, err := r.RuntimeForOwner(ctx, o)
		if err != nil {
			t.Fatal(err)
		}
		s.Resources.CPUCount++
		if _, err = r.Reserve(ctx, o, s); !errors.Is(err, domain.ErrProjectDenied) {
			t.Fatal("unapproved resize", err)
		}
	}

	policy := remoteCapacityPolicy{testCloudPolicy{req}}
	if err = r.ProvisionCloud(ctx, policy, time.Now()); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("full node should reject new grant: %v", err)
	}
	cap.Resources.CPUTotalMillis = 10000
	cap.Resources.MemoryTotalBytes = 24 << 30
	cap.Resources.DiskTotalBytes = 250 << 30
	caps, _ = json.Marshal(cap)
	if _, err = r.database.ExecContext(ctx, "UPDATE praxis_control_nodes SET capabilities_json=? WHERE node_id=?", string(caps), node); err != nil {
		t.Fatal(err)
	}
	changeNode := func(action, target string, manage bool) error {
		t.Helper()
		current, e := r.projectState(ctx, tenant)
		if e != nil {
			t.Fatal(e)
		}
		rev := strconv.FormatInt(current.Revision, 10)
		_, e = r.ProjectPlan(ctx, tenant, "admin", manage, "node-"+rev, &domain.ProjectChange{Action: action, Source: target, Revision: rev, Reason: "maintenance"})
		return e
	}
	if e := changeNode("pause_node", "other-tenant", true); !errors.Is(e, domain.ErrProjectDenied) {
		t.Fatal("foreign node", e)
	}
	if e := changeNode("pause_node", node, false); !errors.Is(e, domain.ErrProjectDenied) {
		t.Fatal("missing admin role", e)
	}
	if e := changeNode("pause_node", node, true); e != nil {
		t.Fatal(e)
	}
	if e := r.ProvisionCloud(ctx, policy, time.Now()); !errors.Is(e, domain.ErrNotFound) {
		t.Fatal("paused node accepted allocation", e)
	}
	for i, o := range owners {
		if p.CloudGrant(o.UserID) == nil {
			if _, _, e := r.RuntimeForOwner(ctx, o); e != nil {
				t.Fatal("pause interrupted existing owner", e)
			}
			target, e := r.ExecutionPlacement(ctx, tenant, o.UserID, "", now)
			if e != nil || target.State != "sleeping" || target.WorkspaceID == "" {
				t.Fatalf("paused node lost its sleeping assignment: %+v, %v", target, e)
			}
			stale, e := r.ExecutionPlacement(ctx, tenant, o.UserID, target.WorkspaceID, now.Add(domain.NodeHeartbeatFreshness+time.Minute))
			if e != nil || stale.State != "unavailable" || stale.WorkspaceID != target.WorkspaceID {
				t.Fatalf("stale node allowed fallback: %+v, %v", stale, e)
			}
			continue
		}
		spec := monitoringRemoteSpec(tenant, "runtime-"+o.UserID, "owner-"+o.UserID, node)
		if _, e := r.reserve(ctx, o, spec, grants[i]); !errors.Is(e, domain.ErrProjectDenied) {
			t.Fatal("stale selection bypassed pause", e)
		}
	}
	if e := changeNode("remove_node", node, true); !errors.Is(e, domain.ErrProjectConflict) {
		t.Fatal("retained runtime must prevent removal", e)
	}
	if e := changeNode("resume_node", node, true); e != nil {
		t.Fatal(e)
	}
	for range 2 {
		if err = r.ProvisionCloud(ctx, policy, time.Now()); err != nil {
			t.Fatal(err)
		}
	}
	admin, err := r.ProjectPlan(ctx, tenant, "admin", true, "", nil)
	if err != nil || len(admin.Machines) != 2 {
		t.Fatal("capacity recovery", err)
	}
	for i, o := range owners {
		m := admin.Machines[o.UserID]
		if m.CPU != 4 || m.MemoryBytes != 8<<30 || m.VolumeBytes != 100<<30 || m.NodeID != node {
			t.Fatalf("wrong allocation: %+v", m)
		}
		if _, err = r.GetWorkspaceForUser(ctx, tenant, o.UserID, domain.WorkspaceID("home-"+grants[i][:32])); err != nil {
			t.Fatal(err)
		}
		personal, e := r.ProjectPlan(ctx, tenant, o.UserID, false, "", nil)
		if e != nil || len(personal.Hosts) != 0 || len(personal.Nodes) != 0 || len(personal.Machines) != 1 || personal.Machines[o.UserID].NodeID != "" {
			t.Fatal("personal allocation isolation", e)
		}
	}
	if nodes, err := r.ListNodesForUser(ctx, "other-tenant", "alice"); err != nil || len(nodes) != 0 {
		t.Fatal("unassigned node visible", err)
	}
}

type remoteCapacityPolicy struct{ testCloudPolicy }

func (remoteCapacityPolicy) RuntimeDriverCapabilities() domain.DriverKind {
	return domain.DriverRemoteDocker
}
func (remoteCapacityPolicy) RuntimeSpec(tenant string, id domain.RuntimeID, key domain.OwnerKey, node domain.NodeID, _ string) (domain.RuntimeSpec, error) {
	return monitoringRemoteSpec(tenant, string(id), string(key), string(node)), nil
}

func TestUpgradeRuntimeIncrementalCapacityAndRollback(t *testing.T) {
	ctx := t.Context()
	r := newSQLiteRepository(t)
	const tenant = "tenant-upgrade"
	const node = "node-upgrade"
	r.ProjectNodes = map[string]map[string]string{tenant: {node: "Upgrade Host"}}
	now := time.Now().UTC()
	insertMonitoringNode(t, r, node, string(protocol.NodeOnline), now)
	// Node has 5 CPUs total (1 host reserve -> 4 allocatable), 10 GiB RAM (1 GiB reserve -> 9 GiB), 100 GiB disk (10 GiB reserve -> 90 GiB).
	cap := protocol.NodeCapabilities{
		SupportsEncryptedRelay: true, SupportsPersistentVolumes: true,
		RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker},
		Labels:         map[string]string{domain.RuntimeVolumeHardQuotaLabel: "true"},
		Resources: protocol.NodeResources{
			CPUTotalMillis: 5000, CPUAvailableMillis: 5000,
			MemoryTotalBytes: 10 << 30, MemoryAvailableBytes: 9 << 30,
			DiskTotalBytes: 100 << 30, DiskAvailableBytes: 90 << 30,
		},
	}
	caps, _ := json.Marshal(cap)
	desc, _ := json.Marshal(protocol.RegisterNodeRequest{NodeID: protocol.NodeID(node)})
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_control_nodes SET descriptor_json=?, capabilities_json=? WHERE node_id=?", string(desc), string(caps), node); err != nil {
		t.Fatal(err)
	}

	owner := domain.Owner{TenantID: tenant, UserID: "alice", ExecutionProfile: "standard"}
	spec := monitoringRemoteSpec(tenant, "rt-alice", "owner-alice", node)
	spec.Resources.CPUCount = 2
	spec.Resources.MemoryBytes = 4 << 30
	spec.Resources.VolumeBytes = 20 << 30
	if _, err := r.Reserve(ctx, owner, spec); err != nil {
		t.Fatal(err)
	}

	p, err := r.ProjectPlan(ctx, tenant, "alice", false, "request", &domain.ProjectChange{Action: "request_upgrade", Revision: "0", CPU: 4, MemoryGiB: 8, Reason: "larger builds"})
	if err != nil {
		t.Fatal(err)
	}
	id := p.Requests[0].ID
	_, err = r.ProjectPlan(ctx, tenant, "admin", true, "approve", &domain.ProjectChange{Action: "approve", Revision: "1", Source: id, Reason: "approved"})
	if err != nil {
		t.Fatal(err)
	}
	plan, err := r.projectState(ctx, tenant)
	if err != nil {
		t.Fatal(err)
	}
	grant := plan.Requests[0]
	apply := func() error { return r.provisionApprovedUpgrade(ctx, tenant, grant, now) }
	if err := apply(); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("active: %v", err)
	}
	// Stop the runtime.
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_runtimes SET state=? WHERE runtime_id=?", string(domain.StateStopped), string(spec.RuntimeID)); err != nil {
		t.Fatal(err)
	}
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_runtime_commands SET status=?", string(domain.CommandCompleted)); err != nil {
		t.Fatal(err)
	}

	for _, tc := range []string{"capacity", "stale", "monitor", "quota", "paused"} {
		blocked := cap
		blocked.Labels = map[string]string{domain.RuntimeVolumeHardQuotaLabel: "true"}
		at := now
		switch tc {
		case "capacity":
			blocked.Resources.CPUTotalMillis = 4000
			blocked.Resources.CPUAvailableMillis = 4000
		case "stale":
			at = now.Add(domain.NodeHeartbeatFreshness + time.Second)
		case "monitor":
			blocked.Labels[domain.MonitorOnlyLabel] = "true"
		case "quota":
			delete(blocked.Labels, domain.RuntimeVolumeHardQuotaLabel)
		case "paused":
			blocked.Labels[domain.RuntimeSchedulingPausedLabel] = "true"
		}
		data, _ := json.Marshal(blocked)
		if _, err := r.database.ExecContext(ctx, "UPDATE praxis_control_nodes SET capabilities_json=? WHERE node_id=?", string(data), node); err != nil {
			t.Fatal(err)
		}
		if err := r.provisionApprovedUpgrade(ctx, tenant, grant, at); !errors.Is(err, domain.ErrNotFound) {
			t.Fatalf("%s: %v", tc, err)
		}
	}
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_control_nodes SET capabilities_json=? WHERE node_id=?", string(caps), node); err != nil {
		t.Fatal(err)
	}
	changed := grant
	changed.CPU++
	if err := r.provisionApprovedUpgrade(ctx, tenant, changed, now); !errors.Is(err, domain.ErrProjectDenied) {
		t.Fatalf("changed approval: %v", err)
	}
	// Force the last write to fail after the desired spec and commands were written.
	if _, err := r.database.ExecContext(ctx, "CREATE TRIGGER fail_upgrade BEFORE INSERT ON praxis_project_access BEGIN SELECT RAISE(ABORT,'test rollback'); END"); err != nil {
		t.Fatal(err)
	}
	if err := apply(); err == nil {
		t.Fatal("failed final write accepted")
	}
	if _, err := r.database.ExecContext(ctx, "DROP TRIGGER fail_upgrade"); err != nil {
		t.Fatal(err)
	}
	if cmds, err := r.ListNodeCommands(ctx, node, 16); err != nil || len(cmds) != 0 {
		t.Fatal("commands survived rollback", err)
	}
	afterFail, state, err := r.RuntimeForOwner(ctx, owner)
	if err != nil || state != domain.StateStopped || afterFail.Resources.CPUCount != 2 {
		t.Fatalf("rollback failed: cpu=%d state=%s err=%v", afterFail.Resources.CPUCount, state, err)
	}

	// A scheduler holding an approval across revocation must not enqueue it.
	if _, err := r.ProjectPlan(ctx, tenant, "admin", true, "revoke", &domain.ProjectChange{Action: "revoke", Revision: "2", Source: id, Reason: "withdraw"}); err != nil {
		t.Fatal(err)
	}
	if err := apply(); !errors.Is(err, domain.ErrProjectDenied) {
		t.Fatalf("revoked grant applied: %v", err)
	}
	p, err = r.ProjectPlan(ctx, tenant, "alice", false, "retry", &domain.ProjectChange{Action: "request_upgrade", Revision: "3", CPU: 4, MemoryGiB: 8, Reason: "new request"})
	if err != nil {
		t.Fatal(err)
	}
	_, err = r.ProjectPlan(ctx, tenant, "admin", true, "approve-again", &domain.ProjectChange{Action: "approve", Revision: "4", Source: p.Requests[len(p.Requests)-1].ID, Reason: "approved"})
	if err != nil {
		t.Fatal(err)
	}
	plan, err = r.projectState(ctx, tenant)
	if err != nil {
		t.Fatal(err)
	}
	grant = plan.Requests[len(plan.Requests)-1]
	// Two reconcilers racing for one approval must reserve and enqueue only once.
	results := make(chan error, 2)
	start := make(chan struct{})
	for range 2 {
		go func() { <-start; results <- apply() }()
	}
	close(start)
	first, second := <-results, <-results
	if (first == nil) == (second == nil) {
		t.Fatalf("want one winner, got %v and %v", first, second)
	}
	upgraded, state, err := r.RuntimeForOwner(ctx, owner)
	if err != nil || state != domain.StateProvisioning || upgraded.Resources.CPUCount != 4 || upgraded.Resources.MemoryBytes != 8<<30 {
		t.Fatalf("unexpected upgraded state: cpu=%d mem=%d state=%s err=%v", upgraded.Resources.CPUCount, upgraded.Resources.MemoryBytes, state, err)
	}
	if upgraded.Resources.VolumeBytes != spec.Resources.VolumeBytes || upgraded.Resources.PIDLimit != spec.Resources.PIDLimit {
		t.Fatal("unapproved resource change")
	}
	if err := apply(); !errors.Is(err, domain.ErrProjectDenied) {
		t.Fatalf("stale retry: %v", err)
	}
	cmds, err := r.ListNodeCommands(ctx, node, 16)
	if err != nil || len(cmds) != 2 || cmds[0].Kind != domain.CommandCreate || cmds[1].Kind != domain.CommandStart {
		t.Fatalf("expected create+start commands after upgrade, got %d err=%v", len(cmds), err)
	}
}

func TestIsolatedKernelPolicyEnforcedInSelectAndConsumeCloud(t *testing.T) {
	ctx := t.Context()
	r := newSQLiteRepository(t)
	r.requireCloudApproval = true
	const tenant = "tenant-iso"
	const sharedNode = "node-shared"
	const microvmNode = "node-microvm"
	r.ProjectNodes = map[string]map[string]string{tenant: {sharedNode: "Shared", microvmNode: "MicroVM"}}
	r.Department = func(context.Context, string, string) (string, error) { return "", nil }
	env := domain.CloudEnvironment{ID: "python", Name: "Python", Image: integrationSpec(tenant, "runtime", "owner").Image}
	r.CloudCatalog = domain.CloudCatalog{
		Provider: "codex-acp", Mode: domain.CodingAgentApprove,
		Profiles:     []domain.ProjectMachine{{ExecutionProfile: "standard", CPU: 2, MemoryBytes: 4 << 30, VolumeBytes: 20 << 30, PIDLimit: 512}},
		Environments: []domain.CloudEnvironment{env},
	}
	req := domain.RuntimeResourceRequest{CPUMillis: 2000, MemoryBytes: 4 << 30, VolumeBytes: 20 << 30, PIDsLimit: 512}
	r.ProjectProfile = req
	now := time.Now().UTC()

	for _, entry := range []struct {
		id   string
		tier string
	}{
		{sharedNode, domain.IsolationTierSharedKernel},
		{microvmNode, domain.IsolationTierIsolatedKernel},
	} {
		insertMonitoringNode(t, r, entry.id, string(protocol.NodeOnline), now)
		cap := protocol.NodeCapabilities{
			SupportsEncryptedRelay: true, SupportsPersistentVolumes: true,
			RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker},
			Labels: map[string]string{
				domain.RuntimeVolumeHardQuotaLabel: "true",
				domain.RuntimeIsolationTierLabel:   entry.tier,
			},
			Resources: protocol.NodeResources{
				CPUTotalMillis: 8000, CPUAvailableMillis: 8000,
				MemoryTotalBytes: 16 << 30, MemoryAvailableBytes: 12 << 30,
				DiskTotalBytes: 200 << 30, DiskAvailableBytes: 150 << 30,
			},
		}
		caps, _ := json.Marshal(cap)
		desc, _ := json.Marshal(protocol.RegisterNodeRequest{NodeID: protocol.NodeID(entry.id)})
		if _, err := r.database.ExecContext(ctx, "UPDATE praxis_control_nodes SET descriptor_json=?, capabilities_json=? WHERE node_id=?", string(desc), string(caps), entry.id); err != nil {
			t.Fatal(err)
		}
	}

	// Admin enables RequireIsolatedKernel on tenant policy.
	if _, err := r.ProjectPlan(ctx, tenant, "admin", true, "0", &domain.ProjectChange{
		Action: "set_isolation_tier", Revision: "0", Source: domain.IsolationTierIsolatedKernel, Reason: "untrusted workload",
	}); err != nil {
		t.Fatal(err)
	}
	p, err := r.ProjectPlan(ctx, tenant, "alice", false, "1", &domain.ProjectChange{
		Action: "request_cloud", Revision: "1", Reason: "dev", Environment: "python", Profile: "standard",
	})
	if err != nil {
		t.Fatal(err)
	}
	grantID := p.Requests[len(p.Requests)-1].ID
	if _, err := r.ProjectPlan(ctx, tenant, "admin", true, "2", &domain.ProjectChange{
		Action: "approve", Revision: "2", Reason: "ok", Source: grantID,
	}); err != nil {
		t.Fatal(err)
	}

	owner := domain.Owner{TenantID: tenant, UserID: "alice", ExecutionProfile: "standard"}
	// SelectRuntimeNode must pick microvmNode, never sharedNode.
	chosen, err := r.SelectRuntimeNode(ctx, owner, req, now)
	if err != nil || string(chosen) != microvmNode {
		t.Fatalf("expected %s, got %q err=%v", microvmNode, chosen, err)
	}
	// Direct transactional reserve targeting sharedNode must be rejected inside consumeCloud!
	badSpec := monitoringRemoteSpec(tenant, "rt-iso-bad", "owner-iso-bad", sharedNode)
	badSpec.Resources.CPUCount = 2
	badSpec.Resources.MemoryBytes = 4 << 30
	badSpec.Resources.VolumeBytes = 20 << 30
	badSpec.Resources.PIDLimit = req.PIDsLimit
	changed := badSpec
	changed.NodeID = microvmNode
	changed.Resources.PIDLimit++
	if _, err := r.reserve(ctx, owner, changed, grantID); !errors.Is(err, domain.ErrProjectDenied) {
		t.Fatalf("process limit changed after approval: %v", err)
	}
	if _, err := r.reserve(ctx, owner, badSpec, grantID); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("expected consumeCloud to reject shared_kernel node, got %v", err)
	}
	// Direct transactional reserve targeting microvmNode succeeds.
	goodSpec := badSpec
	goodSpec.NodeID = microvmNode
	if _, err := r.reserve(ctx, owner, goodSpec, grantID); err != nil {
		t.Fatalf("expected consumeCloud to accept isolated_kernel node, got %v", err)
	}
}

func TestProvisionCloudAppliesApprovedUpgrade(t *testing.T) {
	ctx := t.Context()
	r := newSQLiteRepository(t)
	const tenant = "tenant-prov-up"
	const node = "node-prov-up"
	r.ProjectNodes = map[string]map[string]string{tenant: {node: "Host"}}
	now := time.Now().UTC()
	insertMonitoringNode(t, r, node, string(protocol.NodeOnline), now)
	cap := protocol.NodeCapabilities{
		SupportsEncryptedRelay: true, SupportsPersistentVolumes: true,
		RuntimeDrivers: []protocol.RuntimeDriverKind{protocol.RuntimeDriverDocker},
		Labels:         map[string]string{domain.RuntimeVolumeHardQuotaLabel: "true"},
		Resources: protocol.NodeResources{
			CPUTotalMillis: 6000, CPUAvailableMillis: 6000,
			MemoryTotalBytes: 12 << 30, MemoryAvailableBytes: 10 << 30,
			DiskTotalBytes: 100 << 30, DiskAvailableBytes: 90 << 30,
		},
	}
	caps, _ := json.Marshal(cap)
	desc, _ := json.Marshal(protocol.RegisterNodeRequest{NodeID: node})
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_control_nodes SET descriptor_json=?, capabilities_json=? WHERE node_id=?", string(desc), string(caps), node); err != nil {
		t.Fatal(err)
	}

	owner := domain.Owner{TenantID: tenant, UserID: "alice", ExecutionProfile: "standard"}
	spec := monitoringRemoteSpec(tenant, "rt-prov-up", "owner-prov-up", node)
	spec.Resources.CPUCount = 2
	spec.Resources.MemoryBytes = 4 << 30
	spec.Resources.VolumeBytes = 20 << 30
	if _, err := r.Reserve(ctx, owner, spec); err != nil {
		t.Fatal(err)
	}
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_runtimes SET state=? WHERE runtime_id=?", string(domain.StateStopped), string(spec.RuntimeID)); err != nil {
		t.Fatal(err)
	}
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_runtime_commands SET status=?", string(domain.CommandCompleted)); err != nil {
		t.Fatal(err)
	}

	// Member requests upgrade 2 -> 4 CPU, 4 -> 8 GiB RAM, and admin approves it.
	p, err := r.ProjectPlan(ctx, tenant, "alice", false, "0", &domain.ProjectChange{
		Action: "request_upgrade", Revision: "0", CPU: 4, MemoryGiB: 8, Reason: "larger builds",
	})
	if err != nil {
		t.Fatal(err)
	}
	reqID := p.Requests[len(p.Requests)-1].ID
	if _, err := r.ProjectPlan(ctx, tenant, "admin", true, "1", &domain.ProjectChange{
		Action: "approve", Revision: "1", Source: reqID, Reason: "approved",
	}); err != nil {
		t.Fatal(err)
	}

	// ProvisionCloud reconciler picks up the approved upgrade, reserves incrementally,
	// updates the spec and queues create+start without claiming readiness.
	req := domain.RuntimeResourceRequest{CPUMillis: 2000, MemoryBytes: 4 << 30, VolumeBytes: 20 << 30, PIDsLimit: 512}
	if err := r.ProvisionCloud(ctx, remoteCapacityPolicy{testCloudPolicy{req}}, now); err != nil {
		t.Fatalf("ProvisionCloud upgrade failed: %v", err)
	}
	upgraded, state, err := r.RuntimeForOwner(ctx, owner)
	if err != nil || state != domain.StateProvisioning || upgraded.Resources.CPUCount != 4 || upgraded.Resources.MemoryBytes != 8<<30 {
		t.Fatalf("expected upgraded runtime 4 CPU / 8 GiB provisioning, got cpu=%d mem=%d state=%s err=%v", upgraded.Resources.CPUCount, upgraded.Resources.MemoryBytes, state, err)
	}
	check := func(want string) {
		t.Helper()
		if err := r.ProvisionCloud(ctx, remoteCapacityPolicy{testCloudPolicy{req}}, now); err != nil {
			t.Fatal(err)
		}
		plan, err := r.projectState(ctx, tenant)
		if err != nil || plan.Requests[0].State != want {
			t.Fatalf("expected %s, got %+v err=%v", want, plan.Requests, err)
		}
	}
	check("applying")
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_runtimes SET state='ready' WHERE runtime_id=?", string(spec.RuntimeID)); err != nil {
		t.Fatal(err)
	}
	check("applying")
	if _, err := r.database.ExecContext(ctx, `INSERT INTO praxis_runtime_launch_receipts(tenant_id,runtime_id,owner_key,node_id,driver,image_digest,security_profile_revision,network_policy_revision,fencing_revision,workload_id,volume_id,network_id,launched_at_ms,observed_at_ms)
 SELECT tenant_id,runtime_id,owner_key,node_id,driver,image_digest,security_profile_revision,network_policy_revision,fencing_revision-1,'w','v','n',?,? FROM praxis_runtimes`, now.UnixMilli(), now.UnixMilli()); err != nil {
		t.Fatal(err)
	}
	check("applying")
	if _, err := r.database.ExecContext(ctx, "UPDATE praxis_runtime_commands SET status=?", string(domain.CommandCompleted)); err != nil {
		t.Fatal(err)
	}
	obs := integrationObservation(upgraded)
	obs.KubernetesLaunchReceipt = nil
	obs.ObservedAt = now
	receipt := domain.RuntimeLaunchReceipt{TenantID: tenant, RuntimeID: upgraded.RuntimeID, OwnerKey: upgraded.OwnerKey, NodeID: upgraded.NodeID, Driver: upgraded.Driver, ImageDigest: upgraded.Image.Digest,
		SecurityProfileRevision: upgraded.SecurityProfileRevision, NetworkPolicyRevision: upgraded.NetworkPolicyRevision, FencingRevision: upgraded.FencingRevision,
		WorkloadID: strings.Repeat("b", 64), VolumeID: "member-data", NetworkID: strings.Repeat("c", 64), LaunchedAt: now.Add(-time.Second), ObservedAt: now}
	commit := domain.NodeHeartbeatCommit{NodeID: node, Sequence: 2, ExpectedSequence: 1, Status: "online", CapabilitiesJSON: caps, ObservedAt: now, RuntimeObservations: []domain.Observation{obs}, LaunchReceipts: []domain.RuntimeLaunchReceipt{receipt}}
	commit.LaunchReceipts[0].FencingRevision--
	if _, err := r.CommitNodeHeartbeat(ctx, commit); !errors.Is(err, domain.ErrInvalid) {
		t.Fatalf("mixed receipt accepted: %v", err)
	}
	commit.LaunchReceipts[0] = receipt
	if _, err := r.CommitNodeHeartbeat(ctx, commit); err != nil {
		t.Fatal(err)
	}
	now = now.Add(domain.NodeHeartbeatFreshness + time.Second)
	check("applying")
	commit.Sequence, commit.ExpectedSequence = 3, 2
	commit.ObservedAt, commit.RuntimeObservations[0].ObservedAt, commit.LaunchReceipts[0].ObservedAt = now, now, now
	if _, err := r.CommitNodeHeartbeat(ctx, commit); err != nil {
		t.Fatal(err)
	}
	check("completed")
	check("completed")
}

func TestRemoveUnassignedPoolNode(t *testing.T) {
	r := newSQLiteRepository(t)
	change := func(action, source, rev string) (domain.ProjectPlan, error) {
		return r.ProjectPlan(t.Context(), "tenant", "admin", true, action+rev, &domain.ProjectChange{Revision: rev, Action: action, Source: source, Reason: "test"})
	}
	p, e := change("register_node", "研发机", "0")
	if e != nil || len(p.Nodes) != 1 {
		t.Fatal(e)
	}
	id := p.Nodes[0].ID
	registration := domain.NodeRegistration{NodeID: domain.NodeID(id), PublicKey: "test-key", RegistrationIssuedAt: time.Now().UTC()}
	desc, _ := json.Marshal(protocol.RegisterNodeRequest{NodeID: protocol.NodeID(id)})
	if err := r.RegisterNode(t.Context(), registration, nil, desc); err != nil {
		t.Fatal(err)
	}

	if _, e = change("register_node", "研发机", "1"); !errors.Is(e, domain.ErrProjectConflict) {
		t.Fatal(e)
	}
	if _, e = change("remove_node", id, "1"); !errors.Is(e, domain.ErrProjectConflict) {
		t.Fatal(e)
	}
	if _, e = change("pause_node", id, "1"); e != nil {
		t.Fatal(e)
	}
	p, e = change("remove_node", id, "2")
	if e != nil || len(p.Nodes) != 0 {
		t.Fatal(p.Nodes, e)
	}
	if _, err := r.LoadNodeRegistration(t.Context(), registration.NodeID); !errors.Is(err, domain.ErrNodeNotFound) {
		t.Fatalf("registration not revoked: %v", err)
	}
	if err := r.RegisterNode(t.Context(), registration, nil, desc); !errors.Is(err, domain.ErrNodeAuthentication) {
		t.Fatalf("retired binding allowed registration: %v", err)
	}
	if _, e = change("resume_node", id, "3"); !errors.Is(e, domain.ErrProjectDenied) {
		t.Fatal(e)
	}
}
