package runtimecontrol

import (
	"context"
	"crypto/ed25519"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/domainry/praxis-control/internal/composition/databasehost"
	"github.com/domainry/praxis-control/internal/composition/runtimeconfiguration"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestExternalDatabaseRuntimeControlContract(t *testing.T) {
	tests := []struct {
		name      string
		driver    string
		dsnEnv    string
		schemaEnv string
	}{
		{name: "postgres", driver: "postgres", dsnEnv: "PRAXIS_CONTROL_TEST_POSTGRES_DSN", schemaEnv: "PRAXIS_CONTROL_TEST_POSTGRES_SCHEMA"},
		{name: "mysql", driver: "mysql", dsnEnv: "PRAXIS_CONTROL_TEST_MYSQL_DSN"},
		{name: "tidb", driver: "tidb", dsnEnv: "PRAXIS_CONTROL_TEST_TIDB_DSN"},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			dsn := strings.TrimSpace(os.Getenv(test.dsnEnv))
			if dsn == "" {
				t.Skipf("%s is not configured", test.dsnEnv)
			}
			host, err := databasehost.Open(t.Context(), databasehost.Config{
				Driver: test.driver,
				DSN:    dsn,
				Schema: strings.TrimSpace(os.Getenv(test.schemaEnv)),
			})
			if err != nil {
				t.Fatal(err)
			}
			defer host.Close()
			migrations, err := databasehost.NewMigrationCoordinator(host)
			if err != nil {
				t.Fatal(err)
			}
			repository, err := NewSQLRepository(host.Database(), host.Profile(), host.Renderer())
			if err != nil {
				t.Fatal(err)
			}
			// Storage fixtures exercise allocation independently of the employee approval workflow.
			repository.requireCloudApproval = false
			if err := repository.Prepare(t.Context(), migrations); err != nil {
				t.Fatal(err)
			}
			if err := repository.Prepare(t.Context(), migrations); err != nil {
				t.Fatalf("migration replay failed: %v", err)
			}
			exerciseExternalDatabaseContract(t, repository, test.driver)
			exerciseUserNodeDirectory(t, repository)
			if test.driver == "postgres" {
				t.Run("personal machines", func(t *testing.T) { exercisePersonalMachines(t, repository) })
				t.Run("superseded stop", func(t *testing.T) { exerciseSupersededStop(t, repository) })
				t.Run("concurrent management requests", func(t *testing.T) { exerciseConcurrentRateLimit(t, repository) })
				t.Run("runtime lifecycle", func(t *testing.T) { exerciseRuntimeLifecycle(t, repository) })
				t.Run("remote deletion", func(t *testing.T) { exerciseRemoteDeletion(t, repository) })
				t.Run("private repository grants", func(t *testing.T) { exercisePrivateRepositoryGrants(t, repository) })
				t.Run("concurrent user allocation", func(t *testing.T) { exerciseConcurrentUserAllocation(t, repository) })
				t.Run("Workspace command shares its user's Runtime", func(t *testing.T) { exerciseWorkspaceRuntimeOwnership(t, repository) })
			}
		})
	}
}

type unusedWorkspaceRuntimePort struct{}

func (unusedWorkspaceRuntimePort) ExecuteWorkspaceCommand(context.Context, time.Time, string, string, domain.RuntimeWorkspaceCommand) (domain.RuntimeWorkspaceCommandResult, error) {
	return domain.RuntimeWorkspaceCommandResult{}, errors.New("Workspace allocation must not contact the Runtime")
}

func exerciseWorkspaceRuntimeOwnership(t *testing.T, repository *SQLRepository) {
	t.Helper()
	file := filepath.Join(t.TempDir(), "runtime.json")
	idle := uint32(1800)
	profile := protocol.RuntimeProfile{ExecutionProfile: "standard", IdleTimeoutSeconds: &idle,
		Resources: protocol.RuntimeResources{CPUMillis: 2000, MemoryBytes: 2 << 30, VolumeBytes: 10 << 30, PIDsLimit: 512}}
	highMemory := profile
	highMemory.ExecutionProfile = "high-memory"
	highMemory.Resources.MemoryBytes *= 2
	config, err := json.Marshal(map[string]any{
		"driver": domain.DriverLocalDocker, "runtimeImage": protocol.OCIImage{
			Reference: "registry.example.com/praxis/code-runtime:3.0.0", Digest: "sha256:" + strings.Repeat("b", 64),
		},
		"runtimeProfiles":         []protocol.RuntimeProfile{profile, highMemory},
		"codingAgents":            []runtimeconfiguration.CodingAgentPolicy{{Provider: "codex-acp", Modes: []protocol.CodingAgentMode{protocol.CodingAgentMode(domain.CodingAgentSmartApprove)}}},
		"securityProfileRevision": "runtime-security-v1", "networkPolicyRevision": "runtime-network-v1", "gitBrokerOrigin": "https://git-broker.example.com",
	})
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(file, config, 0o600); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PRAXIS_CONTROL_RUNTIME_CONFIG_FILE", file)
	policy, err := runtimeconfiguration.FromEnvironment(true)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	create := func(tenant, user, id, profile string) error {
		_, err := handlers.ExecuteWorkspaceCommand(t.Context(), repository, policy, unusedWorkspaceRuntimePort{}, tenant, user, domain.WorkspaceApplicationCommand{
			Kind: domain.WorkspaceRequestCreate, WorkspaceID: domain.WorkspaceID(id), CommandID: "create-" + id,
			RequestDigest: "sha256:" + strings.Repeat("b", 64),
			Spec: domain.WorkspaceSpec{DisplayName: "Repository " + id, CodingAgentProvider: "codex-acp", CodingAgentMode: domain.CodingAgentSmartApprove,
				ExecutionProfile: profile, WorkspaceDiskBytes: 1 << 30},
		}, now)
		return err
	}
	lookup := func(tenant, user, id string) domain.WorkspaceView {
		result, err := handlers.ExecuteWorkspaceCommand(t.Context(), repository, policy, unusedWorkspaceRuntimePort{}, tenant, user, domain.WorkspaceApplicationCommand{
			Kind: domain.WorkspaceRequestGet, WorkspaceID: domain.WorkspaceID(id),
		}, now)
		if err != nil {
			t.Fatal(err)
		}
		return result.Workspace
	}
	for _, test := range []struct{ tenant, user, id string }{
		{"workspace-tenant-a", "user-one", "repository-one"},
		{"workspace-tenant-a", "user-one", "repository-two"},
		{"workspace-tenant-a", "user-two", "repository-three"},
		{"workspace-tenant-b", "user-one", "repository-four"},
	} {
		if err := create(test.tenant, test.user, test.id, "standard"); err != nil {
			t.Fatal(err)
		}
	}
	first := lookup("workspace-tenant-a", "user-one", "repository-one")
	second := lookup("workspace-tenant-a", "user-one", "repository-two")
	otherUser := lookup("workspace-tenant-a", "user-two", "repository-three")
	otherTenant := lookup("workspace-tenant-b", "user-one", "repository-four")
	if first.RuntimeID == "" || first.RuntimeID != second.RuntimeID || first.OwnerKey != second.OwnerKey || first.WorkspaceID == second.WorkspaceID {
		t.Fatal("the same user must have two Workspace IDs and share one Runtime and volume owner")
	}
	for _, other := range []domain.WorkspaceView{otherUser, otherTenant} {
		if other.RuntimeID == first.RuntimeID || other.OwnerKey == first.OwnerKey {
			t.Fatal("Runtime or volume owner crossed user or tenant boundaries")
		}
	}
	if err := create("workspace-tenant-a", "user-one", "repository-conflict", "high-memory"); !errors.Is(err, domain.ErrRuntimeProfileConflict) {
		t.Fatalf("expected conflicting profile to be denied, got %v", err)
	}
	if _, err := repository.GetWorkspaceForUser(t.Context(), "workspace-tenant-a", "user-one", "repository-conflict"); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("rejected request left a Workspace behind: %v", err)
	}
}

func exerciseConcurrentUserAllocation(t *testing.T, repository *SQLRepository) {
	t.Helper()
	type allocation struct {
		owner domain.Owner
		spec  domain.RuntimeSpec
		err   error
	}
	const attempts = 24
	start := make(chan struct{})
	results := make(chan allocation, attempts)
	for i := range attempts {
		go func() {
			<-start
			owner := domain.Owner{TenantID: "allocation-tenant", UserID: "allocation-user", ExecutionProfile: "standard"}
			if i%2 == 0 {
				owner.ExecutionProfile = "high-memory"
			}
			proposed := integrationSpec(owner.TenantID, fmt.Sprintf("runtime-%d", i), fmt.Sprintf("owner-%d", i))
			spec, err := repository.Reserve(t.Context(), owner, proposed)
			results <- allocation{owner: owner, spec: spec, err: err}
		}()
	}
	close(start)
	var winner allocation
	var accepted, rejected int
	for range attempts {
		result := <-results
		if errors.Is(result.err, domain.ErrRuntimeProfileConflict) {
			rejected++
			continue
		}
		if result.err != nil {
			t.Errorf("concurrent allocation: %v", result.err)
			continue
		}
		if accepted == 0 {
			winner = result
		} else if result.owner != winner.owner || result.spec != winner.spec {
			t.Error("same user was allocated a second Runtime or profile")
		}
		accepted++
	}
	if accepted != attempts/2 || rejected != attempts/2 {
		t.Fatalf("expected concurrent retries to share one Runtime and reject only profile changes, got %d accepted and %d rejected", accepted, rejected)
	}
	actual, _, err := repository.RuntimeForOwner(t.Context(), winner.owner)
	if err != nil || actual != winner.spec {
		t.Fatalf("committed Runtime differs from allocation result: %v", err)
	}
}

func exerciseUserNodeDirectory(t *testing.T, repository *SQLRepository) {
	t.Helper()
	now := time.Now().UTC().Truncate(time.Millisecond)
	for _, fixture := range []struct{ tenant, user, node string }{
		{"node-test-tenant-a", "node-test-user", "node-test-a"},
		{"node-test-tenant-a", "node-test-colleague", "node-test-b"},
		{"node-test-tenant-b", "node-test-user", "node-test-c"},
	} {
		owner := domain.Owner{TenantID: fixture.tenant, UserID: fixture.user, ExecutionProfile: "standard"}
		spec := monitoringRemoteSpec(fixture.tenant, "runtime-"+fixture.node, "owner-"+fixture.node, fixture.node)
		if _, err := repository.Reserve(t.Context(), owner, spec); err != nil {
			t.Fatal(err)
		}
		key, _, err := ed25519.GenerateKey(nil)
		if err != nil {
			t.Fatal(err)
		}
		publicKey := base64.RawURLEncoding.EncodeToString(key)
		capabilities := protocol.NodeCapabilities{Labels: map[string]string{
			domain.RuntimeMessageAdmissionLabel: domain.SignedArtifactAdmissionV1,
			domain.RuntimeVolumeHardQuotaLabel:  "true",
		}}
		descriptor, err := json.Marshal(protocol.RegisterNodeRequest{
			NodeID: protocol.NodeID(fixture.node), DisplayName: fixture.node, PublicKey: publicKey,
			Capabilities: capabilities, ProtocolVersion: protocol.CurrentProtocolVersion(),
		})
		if err != nil {
			t.Fatal(err)
		}
		registration := domain.NodeRegistration{NodeID: spec.NodeID, PublicKey: publicKey, RegistrationIssuedAt: now}
		if err := repository.RegisterNode(t.Context(), registration, nil, descriptor); err != nil {
			t.Fatal(err)
		}
		capabilitiesJSON, err := json.Marshal(capabilities)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := repository.CommitNodeHeartbeat(t.Context(), domain.NodeHeartbeatCommit{
			NodeID: spec.NodeID, Sequence: 1, Status: string(protocol.NodeOnline), CapabilitiesJSON: capabilitiesJSON, ObservedAt: now,
		}); err != nil {
			t.Fatal(err)
		}
	}
	previous := repository.ProjectNodes
	defer func() { repository.ProjectNodes = previous }()
	repository.ProjectNodes = map[string]map[string]string{"node-test-tenant-a": {"node-test-a": "A", "node-test-b": "B"}, "node-test-tenant-b": {"node-test-c": "C"}}
	items, err := repository.ListNodesForUser(t.Context(), "node-test-tenant-a", "node-test-user")
	if err != nil || len(items) != 1 || items[0].NodeID != "node-test-a" {
		t.Fatalf("expected one owner-bound Node, got %d, err=%v", len(items), err)
	}
	if _, exposed := items[0].Capabilities.Labels[domain.RuntimeVolumeHardQuotaLabel]; exposed {
		t.Fatal("internal quota label exposed")
	}
}

func exerciseExternalDatabaseContract(t *testing.T, repository *SQLRepository, driver string) {
	t.Helper()
	suffix := fmt.Sprintf("%s-%d", driver, time.Now().UTC().UnixNano())
	tenantA := "tenant-a-" + suffix
	tenantB := "tenant-b-" + suffix
	ownerA := domain.Owner{TenantID: tenantA, UserID: "user-a-" + suffix, ExecutionProfile: "standard"}
	ownerB := domain.Owner{TenantID: tenantB, UserID: "user-b-" + suffix, ExecutionProfile: "standard"}
	reservedA, err := repository.Reserve(t.Context(), ownerA, integrationSpec(tenantA, "runtime-a-"+suffix, "owner-a-"+suffix))
	if err != nil {
		t.Fatal(err)
	}
	if _, err := repository.Reserve(t.Context(), ownerB, integrationSpec(tenantB, "runtime-b-"+suffix, "owner-b-"+suffix)); err != nil {
		t.Fatal(err)
	}
	workspace, err := newTestWorkspace(tenantA, domain.WorkspaceID("workspace-a-"+suffix), reservedA.OwnerKey, time.Now().UTC())
	if err != nil {
		t.Fatal(err)
	}
	if err := repository.CreateWorkspace(t.Context(), workspace); err != nil {
		t.Fatal(err)
	}
	page, err := repository.ListRuntimeManagement(t.Context(), handlers.RuntimeManagementQuery{
		TenantID: tenantA,
		Page:     handlers.ManagementPage{Number: 1, Size: 10},
		Sort:     handlers.ManagementSort{Field: "created_at", Direction: "asc"},
	})
	if err != nil {
		t.Fatal(err)
	}
	if page.Total != 1 || len(page.Items) != 1 || page.Items[0].RuntimeID != reservedA.RuntimeID {
		t.Fatalf("tenant runtime projection escaped scope: %+v", page)
	}
	observation, err := repository.ReadControlMonitoring(t.Context(), tenantA, time.Now().UTC())
	if err != nil {
		t.Fatalf("read tenant monitoring snapshot: %v", err)
	}
	if observation.Runtimes.Active != 1 {
		t.Fatalf("tenant monitoring active runtimes = %d, want 1", observation.Runtimes.Active)
	}

	other, err := repository.ListWorkspaceManagement(t.Context(), handlers.WorkspaceManagementQuery{
		TenantID:  tenantB,
		RuntimeID: reservedA.RuntimeID,
		Page:      handlers.ManagementPage{Number: 1, Size: 10},
		Sort:      handlers.ManagementSort{Field: "created_at", Direction: "asc"},
	})
	if err != nil {
		t.Fatal(err)
	}
	if other.Total != 0 || len(other.Items) != 0 {
		t.Fatalf("cross-tenant runtime filter returned data: %+v", other)
	}
}

func exerciseConcurrentRateLimit(t *testing.T, repository *SQLRepository) {
	t.Helper()
	request := handlers.ManagementRateLimitRequest{
		TenantID: "tenant-a", UserID: "user-a", PolicyID: "control.workspace.list", Limit: 10, Window: time.Minute, Now: time.Now().UTC(),
	}
	var allowed atomic.Int64
	var failures atomic.Int64
	var wait sync.WaitGroup
	for range 32 {
		wait.Add(1)
		go func() {
			defer wait.Done()
			decision, err := repository.AllowManagementRequest(t.Context(), request)
			if err != nil {
				t.Logf("rate limit: %v", err)
				failures.Add(1)
				return
			}
			if decision.Allowed {
				allowed.Add(1)
			}
		}()
	}
	wait.Wait()
	if failures.Load() != 0 || allowed.Load() != request.Limit {
		t.Fatalf("allowed=%d failures=%d", allowed.Load(), failures.Load())
	}
}
