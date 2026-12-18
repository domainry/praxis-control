package runtimecontrol

import (
	"context"
	"errors"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"strconv"
	"testing"
	"time"
)

func TestPersonalMachines(t *testing.T) { exercisePersonalMachines(t, newSQLiteRepository(t)) }
func exercisePersonalMachines(t *testing.T, r *SQLRepository) {
	prev, profile := r.requireCloudApproval, r.ProjectProfile
	defer func() { r.requireCloudApproval, r.ProjectProfile = prev, profile }()
	r.requireCloudApproval = true
	r.ProjectProfile = domain.RuntimeResourceRequest{CPUMillis: 4000, MemoryBytes: 8 << 30, VolumeBytes: 100 << 30, PIDsLimit: 2048}
	catalog, dept := r.CloudCatalog, r.Department
	defer func() { r.CloudCatalog, r.Department = catalog, dept }()
	r.Department = func(context.Context, string, string) (string, error) { return "", nil }
	ctx := t.Context()
	owner := domain.Owner{TenantID: "cloud-test", UserID: "dev", ExecutionProfile: "large"}
	s := integrationSpec(owner.TenantID, "runtime-cloud", "owner-cloud")
	env := domain.CloudEnvironment{ID: "python", Name: "Python", Image: s.Image}
	env.Image.Reference = "registry.example.com/python:1"
	r.CloudCatalog = domain.CloudCatalog{Provider: "codex-acp", Mode: domain.CodingAgentApprove, Profiles: []domain.ProjectMachine{{ExecutionProfile: "large", CPU: 4, MemoryBytes: 8 << 30, VolumeBytes: 100 << 30, PIDLimit: 2048}}, Environments: []domain.CloudEnvironment{env}}
	policy := testCloudPolicy{r.ProjectProfile}
	rev := 0
	change := func(user, action, source string, admin bool, want error) domain.ProjectPlan {
		t.Helper()
		key := strconv.Itoa(rev)
		c := domain.ProjectChange{Revision: key, Action: action, Source: source, Reason: "personal"}
		if action == "request_cloud" {
			c.Profile = "large"
			c.Environment = "python"
		}
		p, e := r.ProjectPlan(ctx, owner.TenantID, user, admin, key, &c)
		if !errors.Is(e, want) {
			t.Fatalf("%s got %v want %v", action, e, want)
		}
		if e == nil {
			rev++
		}
		return p
	}
	deny := func() {
		t.Helper()
		if _, e := r.Reserve(ctx, owner, s); !errors.Is(e, domain.ErrProjectDenied) {
			t.Fatalf("expected approval gate: %v", e)
		}
	}
	deny()
	p := change("dev", "register_local", "browser-1", false, nil)
	if len(p.Requests) != 0 || len(p.Devices["dev"]) != 1 {
		t.Fatal("local registration")
	}
	id := p.Devices["dev"][0].ID
	change("peer", "remove_device", id, false, domain.ErrProjectDenied)
	change("dev", "register_remote", "https://user:pass@example.org", false, domain.ErrInvalid)
	change("dev", "register_remote", "https://ide.example.org/", false, nil)
	for _, admin := range []bool{true, false} {
		other, e := r.ProjectPlan(ctx, owner.TenantID, "peer", admin, "", nil)
		if e != nil || len(other.Devices["dev"]) != 0 {
			t.Fatal("private device disclosed", e)
		}
	}
	deny()
	change("dev", "remove_device", id, false, nil)
	p = change("dev", "request_cloud", "", false, nil)
	id = p.Requests[0].ID
	deny()
	change("dev", "request_cloud", "", false, domain.ErrProjectConflict)
	change("dev", "approve", id, true, domain.ErrProjectDenied)
	change("peer", "approve", id, false, domain.ErrProjectDenied)
	change("peer", "approve", id, true, nil)
	if e := r.ProvisionCloud(ctx, testCloudPolicy{}, time.Now()); !errors.Is(e, domain.ErrProjectDenied) {
		t.Fatal("changed profile", e)
	}
	if p.Requests[0].PIDLimit != 2048 {
		t.Fatal("approved process limit not captured")
	}
	changed := policy
	changed.resources.PIDsLimit++
	if e := r.ProvisionCloud(ctx, changed, time.Now()); !errors.Is(e, domain.ErrProjectDenied) {
		t.Fatalf("process limit drift admitted: %v", e)
	}
	s.Resources.CPUCount++
	deny()
	s.Resources.CPUCount--
	change("peer", "revoke", id, true, nil)
	deny()
	p = change("dev", "request_cloud", "", false, nil)
	change("peer", "approve", p.Requests[1].ID, true, nil)
	deny()
	for range 2 {
		if e := r.ProvisionCloud(ctx, policy, time.Now()); e != nil {
			t.Fatal(e)
		}
	}
	s, _, err := r.RuntimeForOwner(ctx, owner)
	if err != nil || s.Image != env.Image {
		t.Fatal("wrong image", err)
	}
	for range 2 {
		if _, e := r.Reserve(ctx, owner, s); e != nil {
			t.Fatal(e)
		}
	}
	rev++
	p, e := r.ProjectPlan(ctx, owner.TenantID, "dev", false, "", nil)
	if e != nil || p.Requests[1].State != "completed" || len(p.Machines) != 1 {
		t.Fatal("allocation", e)
	}
	home, e := r.GetWorkspaceForUser(ctx, owner.TenantID, owner.UserID, domain.WorkspaceID("home-"+p.Requests[1].ID[:32]))
	if e != nil || home.Spec.RepositoryBindingID != "" || home.OwnerKey != s.OwnerKey || home.Spec.ExecutionProfile != "large" {
		t.Fatal("home directory", e)
	}
	placement, err := r.ExecutionPlacement(ctx, owner.TenantID, owner.UserID, "", time.Now())
	if err != nil || placement.WorkspaceID != home.WorkspaceID || placement.State != "starting" || s.NodeID != "" {
		t.Fatalf("Kubernetes placement %+v: %v", placement, err)
	}
	if _, err := r.ExecutionPlacement(ctx, owner.TenantID, "other-user", home.WorkspaceID, time.Now()); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("another member could select home: %v", err)
	}
	if _, err := r.ExecutionPlacement(ctx, "other-tenant", owner.UserID, home.WorkspaceID, time.Now()); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("another tenant could select home: %v", err)
	}
	if empty, err := r.ExecutionPlacement(ctx, owner.TenantID, "other-user", "", time.Now()); err != nil || empty.State != "" {
		t.Fatalf("member without a runtime: %+v, %v", empty, err)
	}
	change("dev", "request_cloud", "", false, domain.ErrProjectConflict)
}

type testCloudPolicy struct{ resources domain.RuntimeResourceRequest }

func (p testCloudPolicy) RuntimeResources(profile string) (domain.RuntimeResourceRequest, bool) {
	return p.resources, profile == "large"
}
func (testCloudPolicy) RuntimeDriverCapabilities() domain.DriverKind { return domain.DriverKubernetes }
func (testCloudPolicy) RuntimeSpec(t string, id domain.RuntimeID, key domain.OwnerKey, n domain.NodeID, profile string) (domain.RuntimeSpec, error) {
	return integrationSpec(t, string(id), string(key)), nil
}
func (testCloudPolicy) AllowsCodingAgent(string, domain.CodingAgentMode) bool { return true }
