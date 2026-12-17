package runtimecontrol

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/domainry/praxis-control/internal/composition/controlcommands"
	"github.com/domainry/praxis-control/internal/composition/noderegistry"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	runtimehttp "github.com/domainry/praxis-control/internal/httpapi/runtimecontrol"
)

func TestSQLitePoolNodeWire(t *testing.T) {
	t.Run("retirement", func(t *testing.T) { exercisePoolNodeWire(t, false, false) })
	t.Run("approval", func(t *testing.T) { exercisePoolNodeWire(t, true, false) })
}
func TestLinuxPoolPressure(t *testing.T) {
	if os.Getenv("PRAXIS_DISPOSABLE_VM") != "yes" || os.Getenv("PRAXIS_GATE_XFS") == "" {
		t.Skip("only in a disposable Linux VM with XFS and the member-gate fixture")
	}
	exercisePoolNodeWire(t, false, true)
}
func exercisePoolNodeWire(t *testing.T, provision, live bool) {
	bin, tests := os.Getenv("PRAXIS_NODE_BIN"), os.Getenv("PRAXIS_NODE_TEST_BIN")
	if bin == "" && tests == "" {
		t.Skip("set PRAXIS_NODE_BIN and PRAXIS_NODE_TEST_BIN to Rust executables")
	}
	ctx, cancel := context.WithTimeout(t.Context(), 90*time.Second)
	defer cancel()
	r := newSQLiteRepository(t)
	// Reuse the disposable host's pinned identity across test database resets.
	id := "pool-0123456789abcdef0123456789abcdef"
	if live {
		hosts := map[string]string{id: "Host"}
		state, err := json.Marshal(domain.ProjectPlan{Hosts: hosts, Revision: 1})
		if err != nil {
			t.Fatal(err)
		}
		err = r.savePoolChange(ctx, "tenant-test", nil, hosts, domain.ProjectChange{Action: "register_node"},
			"INSERT INTO praxis_project_access (tenant_id,seq,operation_id,actor,at_ms,command_json,state_json) VALUES (?,?,?,?,?,?,?)",
			[]any{"tenant-test", 1, "register", "admin", time.Now().UnixMilli(), `{"Action":"register_node","Source":"Host"}`, string(state)})
		if err != nil {
			t.Fatal(err)
		}
	} else {
		p, err := r.ProjectPlan(ctx, "tenant-test", "admin", true, "register", &domain.ProjectChange{Action: "register_node", Source: "Host", Reason: "pool", Revision: "0"})
		if err != nil || len(p.Nodes) != 1 {
			t.Fatal(err)
		}
		id = string(p.Nodes[0].ID)
	}
	dir := t.TempDir()
	node := filepath.Join(dir, "node")
	key, err := exec.CommandContext(ctx, bin, "--data-dir", node, "node-public-key").CombinedOutput()
	if err != nil {
		t.Fatalf("%v %s", err, key)
	}
	public := strings.TrimSpace(string(key))
	encode := base64.RawURLEncoding.EncodeToString
	write := func(name, data string) string {
		path := filepath.Join(dir, name)
		if err := os.WriteFile(path, []byte(data), 0600); err != nil {
			t.Fatal(err)
		}
		return path
	}
	master := make([]byte, 32)
	rand.Read(master)
	file := write("master", encode(master))
	t.Setenv("PRAXIS_NODE_ENROLLMENT_KEY_FILE", file)
	if err := noderegistry.IssuePoolKey(id, public, filepath.Join(node, "ticket")); err != nil {
		t.Fatal(err)
	}
	v, err := noderegistry.Open(noderegistry.Config{EnrollmentKeyFile: file})
	if err != nil {
		t.Fatal(err)
	}
	pub, priv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := controlcommands.Open(controlcommands.Config{KeyID: "control-test", SigningKeyFile: write("seed", encode(priv.Seed()))})
	if err != nil {
		t.Fatal(err)
	}
	write("node/trust.json", fmt.Sprintf(`{"contractVersion":"praxis-control-command-trust-bundle-v1","issuer":"praxis-control","audience":"praxis-node","keys":[{"keyId":"control-test","algorithm":"Ed25519","publicKey":"%s"}]}`, encode(pub)))
	var events []int64
	var dropped, lostLimit, recovered bool
	drift := live && os.Getenv("PRAXIS_LIMIT_DRIFT") == "yes"
	var mu sync.Mutex
	h, err := runtimehttp.NewNodeHandler(runtimehttp.NodeApplicationFunctions{
		Limit: func(ctx context.Context, report domain.MemberLimitReport, now time.Time) error {
			if err := handlers.ProcessMemberLimit(ctx, r, v, report, now); err != nil {
				return err
			}
			mu.Lock()
			defer mu.Unlock()
			if drift && !report.Event.Active {
				plan, err := r.ProjectPlan(ctx, "tenant-test", "alice", false, "", nil)
				if err != nil || plan.Machines["alice"].LimitAlertAtMS != 0 || plan.Machines["alice"].State != "provisioning" {
					return fmt.Errorf("incorrect recovery projection: %v", err)
				}
				recovered = true
				t.Log("Control accepted recovery while starting, without claiming session readiness")
			}
			if !lostLimit && report.Event.Active {
				lostLimit = true
				return errors.New("simulated lost limit receipt")
			}
			return nil
		},
		Pressure: func(ctx context.Context, report domain.VolumePressureReport, now time.Time) error {
			if err := handlers.ProcessVolumePressure(ctx, r, v, report, now); err != nil || !live {
				if live {
					t.Errorf("pressure event %d rejected: %v", report.Event.Sequence, err)
				}
				return err
			}
			mu.Lock()
			defer mu.Unlock()
			e := report.Event
			plan, err := r.ProjectPlan(ctx, "tenant-test", "admin", true, "", nil)
			if err != nil {
				return err
			}
			machine := plan.Machines["alice"]
			if machine.DiskPressureLevel != e.Level || machine.DiskUsedBytes == nil || machine.VolumeBytes-*machine.DiskUsedBytes != e.BytesFree || machine.DiskInodesFree == nil || *machine.DiskInodesFree != e.InodesFree {
				return fmt.Errorf("incorrect project usage projection")
			}
			locked := ensureSpace(ctx, r.database, r.renderer, "tenant-test", "user_id", "alice")
			if (e.Level == 100 && !errors.Is(locked, domain.ErrConflict)) || (e.Level != 100 && locked != nil) {
				return fmt.Errorf("incorrect member lock")
			}
			if e.Level == 100 {
				other := integrationSpec("tenant-test", "replacement", string(e.Owner))
				other.Driver = domain.DriverRemoteDocker
				other.NodeID = "other-node"
				if _, err = r.Reserve(ctx, domain.Owner{TenantID: "tenant-test", UserID: "alice", ExecutionProfile: "standard"}, other); !errors.Is(err, domain.ErrConflict) {
					return fmt.Errorf("replacement not rejected")
				}
			}
			events = append(events, e.Level)
			t.Logf("Control event #%d level=%d bytes_free=%d inodes_free=%d locked=%t", e.Sequence, e.Level, e.BytesFree, e.InodesFree, locked != nil)
			if !dropped && e.Level == 100 {
				dropped = true
				return errors.New("simulated lost receipt")
			}
			return nil
		},
		Register: func(ctx context.Context, req domain.NodeRegistrationRequest, now time.Time) error {
			return handlers.RegisterNode(ctx, r, v, req, now)
		},
		Heartbeat: func(ctx context.Context, req domain.NodeHeartbeatRequest, now time.Time) (domain.NodeHeartbeatResult, error) {
			return handlers.ProcessNodeHeartbeat(ctx, r, &traceCapturingAuthority{}, noopConnectionPublisher{}, noopRelayCommands{}, v, req, now)
		},
	}, signer, nil)
	if err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(h)
	defer server.Close()
	cmd := exec.CommandContext(ctx, tests, "--ignored", "--exact", "control::pool_registration_smoke", "--nocapture")
	cmd.Env = []string{"PRAXIS_SMOKE_DIR=" + node, "PRAXIS_SMOKE_BASE=" + server.URL, "PRAXIS_SMOKE_ID=" + id, "PRAXIS_RUNTIME_ENGINE=podman-crun", "PATH=" + os.Getenv("PATH")}
	if out, err := cmd.CombinedOutput(); err != nil {
		t.Fatalf("%v %s", err, out)
	}
	reg, err := r.LoadNodeRegistration(ctx, domain.NodeID(id))
	if err != nil || reg.HeartbeatSequence != 1 || reg.PublicKey != public {
		t.Fatalf("registration or heartbeat missing: %v", err)
	}

	plan, err := r.ProjectPlan(ctx, "tenant-test", "admin", true, "", nil)
	if err != nil || len(plan.Nodes) != 1 || !plan.Nodes[0].Fresh || plan.Nodes[0].Status != "online" || plan.Nodes[0].Blocker != "monitor_only" {
		t.Fatalf("expected live unschedulable node: %+v %v", plan.Nodes, err)
	}
	if live && !provision {
		spec := integrationSpec("tenant-test", "gate-test-runtime", "gate-test-owner")
		spec.Driver = domain.DriverRemoteDocker
		spec.NodeID = domain.NodeID(id)
		spec.Resources.CPUCount = 1
		spec.Resources.MemoryBytes = 256 << 20
		spec.Resources.VolumeBytes = 64 << 20
		spec.Resources.PIDLimit = 128
		if _, err = r.Reserve(ctx, domain.Owner{TenantID: "tenant-test", UserID: "alice", ExecutionProfile: "standard"}, spec); err != nil {
			t.Fatal(err)
		}
		gate := exec.CommandContext(ctx, "bash", "member-gate.sh", os.Getenv("PRAXIS_GATE_XFS"), os.Getenv("PRAXIS_GATE_ARCHIVE"))
		gate.Dir = filepath.Dir(tests)
		gate.Env = append(os.Environ(), "PRAXIS_GATE_CONTROL="+server.URL, "PRAXIS_GATE_ID="+id, "PRAXIS_GATE_ENROLLED_DIR="+node)
		out, err := gate.CombinedOutput()
		t.Logf("%s", out)
		if err != nil {
			t.Fatal(err)
		}
		mu.Lock()
		defer mu.Unlock()
		if fmt.Sprint(events) != "[80 90 100 100 0 100 0]" {
			t.Fatalf("unexpected event delivery %v", events)
		}
		return
	}
	if provision {
		heartbeat := func(seq string) {
			t.Helper()
			if live && (seq == "2" || seq == "4" || seq == "6") {
				run := exec.CommandContext(ctx, "bash", "approved-member.sh", os.Getenv("PRAXIS_GATE_XFS"))
				run.Dir = filepath.Dir(tests)
				run.Env = append(cmd.Env, "PRAXIS_LIMIT_DRIFT="+os.Getenv("PRAXIS_LIMIT_DRIFT"), "PRAXIS_DISPOSABLE_VM=yes", "PRAXIS_SMOKE_SEQUENCE="+seq, "PRAXIS_GATE_IMAGE="+os.Getenv("PRAXIS_GATE_IMAGE"), "HOME="+os.Getenv("HOME"))
				out, err := run.CombinedOutput()
				t.Logf("%s", out)
				if err != nil {
					t.Fatal(err)
				}
				return
			}
			next := exec.CommandContext(ctx, tests, cmd.Args[1:]...)
			next.Env = append(cmd.Env, "PRAXIS_SMOKE_SEQUENCE="+seq)
			if out, e := next.CombinedOutput(); e != nil {
				t.Fatalf("heartbeat %s: %v %s", seq, e, out)
			}
		}
		const tenant = "tenant-test"
		r.requireCloudApproval = true
		r.Department = func(context.Context, string, string) (string, error) { return "", nil }
		env := domain.CloudEnvironment{ID: "python", Name: "Python", Image: integrationSpec(tenant, "runtime", "owner").Image}
		r.ProjectProfile = domain.RuntimeResourceRequest{CPUMillis: 4000, MemoryBytes: 8 << 30, VolumeBytes: 100 << 30, PIDsLimit: 2048}
		if live {
			r.ProjectProfile = domain.RuntimeResourceRequest{CPUMillis: 1000, MemoryBytes: 1 << 30, VolumeBytes: 64 << 20, PIDsLimit: 128}
			env.Image = domain.Image{Reference: "localhost/gate-test:latest", Digest: os.Getenv("PRAXIS_GATE_IMAGE")}
		}
		res := r.ProjectProfile
		r.CloudCatalog = domain.CloudCatalog{Provider: "codex-acp", Mode: domain.CodingAgentApprove, Profiles: []domain.ProjectMachine{{ExecutionProfile: "large", CPU: int(res.CPUMillis / 1000), MemoryBytes: int64(res.MemoryBytes), VolumeBytes: int64(res.VolumeBytes), PIDLimit: res.PIDsLimit}}, Environments: []domain.CloudEnvironment{env}}
		remote := remoteCapacityPolicy{testCloudPolicy{res}}
		var policy cloudPolicy = remote
		if live {
			policy = linuxApprovalPolicy{remote}
		}
		request, e := r.ProjectPlan(ctx, tenant, "alice", false, "apply", &domain.ProjectChange{Action: "request_cloud", Revision: "1", Reason: "personal", Environment: "python", Profile: "large"})
		if e != nil || len(request.Requests) != 1 {
			t.Fatalf("request: %v", e)
		}
		if _, e = r.ProjectPlan(ctx, tenant, "admin", true, "approve", &domain.ProjectChange{Action: "approve", Revision: "2", Reason: "approved", Source: request.Requests[0].ID}); e != nil {
			t.Fatal(e)
		}
		if e = r.ProvisionCloud(ctx, policy, time.Now()); !errors.Is(e, domain.ErrNotFound) {
			t.Fatalf("machine without quota admitted: %v", e)
		}
		heartbeat("2")
		if e = r.ProvisionCloud(ctx, policy, time.Now()); e != nil {
			t.Fatal(e)
		}
		heartbeat("3")
		t.Log("Monitor-only heartbeat received no queued create or start")
		heartbeat("4")
		if live {
			state, err := r.ProjectPlan(ctx, tenant, "admin", true, "", nil)
			m := state.Machines["alice"]
			if err != nil || m.NodeID != id || m.MemoryBytes != 1<<30 || m.VolumeBytes != 64<<20 || m.CPU != 1 || m.PIDLimit != 128 || m.State != "stopped" || len(state.Requests) != 1 || state.Requests[0].State != "completed" {
				t.Fatalf("wrong assignment %+v %v", m, err)
			}
			reg, err := r.LoadNodeRegistration(ctx, domain.NodeID(id))
			if err != nil || reg.HeartbeatSequence != 5 {
				t.Fatalf("missing observation: %v", err)
			}
			mu.Lock()
			alarmLost, diskEvents := lostLimit, fmt.Sprint(events)
			mu.Unlock()
			if drift {
				if !alarmLost || m.LimitAlertAtMS <= 0 || diskEvents != "[]" || m.DiskPressureLevel != 0 {
					t.Fatalf("incorrect limit alert %+v", m)
				}
				t.Log("Control confirmed member limit alert without disk lock")
			} else if diskEvents != "[100 100 0]" {
				t.Fatalf("wrong pressure events %v", events)
			}
			if queued, err := r.ListNodeCommands(ctx, domain.NodeID(id), 32); err != nil || len(queued) != 0 {
				t.Fatalf("pending commands after lock %d %v", len(queued), err)
			}
			t.Logf("Approved assignment projected in Control, state=%s, cpu=%d memory=%d disk=%d", m.State, m.CPU, m.MemoryBytes, m.VolumeBytes)
			if drift {
				spec, _, err := r.RuntimeForOwner(ctx, domain.Owner{TenantID: tenant, UserID: "alice", ExecutionProfile: m.ExecutionProfile})
				if err != nil {
					t.Fatal(err)
				}
				a := domain.RuntimeAction{ID: spec.RuntimeID, Profile: m.ExecutionProfile, Action: "start", Fence: spec.FencingRevision}
				mutation := domain.RepositoryMutation{TenantID: tenant, UserID: "alice", AuthorizationRevision: "auth", IdempotencyKey: "verified-restart", RequestDigest: a.Digest(), ResourceRevision: a.Digest(), EventID: "event-verified-restart", Operation: "runtime.start", ResourceID: string(a.ID), OccurredAt: time.Now().UTC()}
				if replay, err := r.QueueRuntimeAction(ctx, a, mutation); err != nil || replay {
					t.Fatalf("restart rejected %v", err)
				}
				pending, err := r.ProjectPlan(ctx, tenant, "alice", false, "", nil)
				if err != nil || pending.Machines["alice"].LimitAlertAtMS != m.LimitAlertAtMS || pending.Machines["alice"].State != "provisioning" {
					t.Fatalf("alert lost before verification: %v", err)
				}
				t.Log("Restart queued, limit alert retained until verified")
				heartbeat("6")
				final, err := r.ProjectPlan(ctx, tenant, "admin", true, "", nil)
				mu.Lock()
				defer mu.Unlock()
				if err != nil || !recovered || final.Machines["alice"].LimitAlertAtMS != 0 || final.Machines["alice"].State != "stopped" || fmt.Sprint(events) != "[100 100 0]" {
					t.Fatalf("restart or second disk stop failed %+v %v", final.Machines["alice"], err)
				}
				t.Log("Verified restart cleared limit alert, later disk stop independent")
			}
			return
		}
		allocated, e := r.ProjectPlan(ctx, tenant, "admin", true, "", nil)
		if e != nil || len(allocated.Machines) != 1 || allocated.Machines["alice"].NodeID != id {
			t.Fatalf("missing allocation %v", e)
		}
		machine := allocated.Machines["alice"]
		personal, err := r.ProjectPlan(ctx, tenant, "alice", false, "", nil)
		if err != nil || machine.LimitAlertAtMS <= 0 || personal.Machines["alice"].LimitAlertAtMS != machine.LimitAlertAtMS {
			t.Fatalf("missing member alert %+v %v", personal, err)
		}
		if machine.DiskPressureLevel != 100 || machine.DiskUsedBytes == nil || *machine.DiskUsedBytes != 100<<30 {
			t.Fatalf("missing full volume %+v", machine)
		}
		if cmds, err := r.ListNodeCommands(ctx, domain.NodeID(id), 32); err != nil || len(cmds) != 0 {
			t.Fatalf("pending start after lock %+v %v", cmds, err)
		}
		other, err := r.ProjectPlan(ctx, tenant, "bob", false, "", nil)
		if err != nil || len(other.Machines) != 0 {
			t.Fatalf("user isolation: %+v %v", other.Machines, err)
		}
		if _, err := r.ProjectPlan(ctx, tenant, "alice", false, "again", &domain.ProjectChange{Action: "request_cloud"}); !errors.Is(err, domain.ErrConflict) {
			t.Fatalf("replacement despite lock: %v", err)
		}
		heartbeat("5")
		recovered, err := r.ProjectPlan(ctx, tenant, "alice", false, "", nil)
		m := recovered.Machines["alice"]
		if err != nil || m.LimitAlertAtMS != 0 || m.DiskPressureLevel != 0 || m.DiskUsedBytes == nil || *m.DiskUsedBytes != 0 {
			t.Fatalf("recovery %+v %v", m, err)
		}
		t.Log("Signed volume report locked assignment, suppressed pending starts and replacement, isolated users, rejected stale recovery and replay, cleared after verified recovery")
		return
	}
	for i, action := range []string{"pause_node", "remove_node"} {
		if _, err = r.ProjectPlan(ctx, "tenant-test", "admin", true, action, &domain.ProjectChange{Action: action, Source: id, Revision: fmt.Sprint(i + 1), Reason: "retire"}); err != nil {
			t.Fatal(err)
		}
	}
	if _, err = r.LoadNodeRegistration(ctx, domain.NodeID(id)); !errors.Is(err, handlers.ErrNodeNotFound) {
		t.Fatalf("removed key: %v", err)
	}
	retry := exec.CommandContext(ctx, tests, cmd.Args[1:]...)
	retry.Env = append(cmd.Env, "PRAXIS_SMOKE_RETIRED=1")
	if out, err := retry.CombinedOutput(); err != nil {
		t.Fatalf("%v %s", err, out)
	}
	if _, err = r.LoadNodeRegistration(ctx, domain.NodeID(id)); !errors.Is(err, handlers.ErrNodeNotFound) {
		t.Fatalf("removed node re-enrolled: %v", err)
	}
}

// The disposable VM retains the same member and quota between test runs.
// Only the fixture policy fixes the two IDs. Control still chooses the host,
// consumes the approval, creates the home and signs both lifecycle commands.
type linuxApprovalPolicy struct{ remoteCapacityPolicy }

func (p linuxApprovalPolicy) RuntimeSpec(tenant string, _ domain.RuntimeID, _ domain.OwnerKey, node domain.NodeID, profile string) (domain.RuntimeSpec, error) {
	spec := monitoringRemoteSpec(tenant, "approved-runtime", "approved-owner", string(node))
	spec.Resources.CPUCount = 1
	spec.Resources.MemoryBytes = 1 << 30
	spec.Resources.VolumeBytes = 64 << 20
	spec.Resources.PIDLimit = 128
	spec.SecurityProfileRevision = "runtime-security-v1"
	spec.NetworkPolicyRevision = "runtime-network-v1"
	return spec, nil
}

func TestLinuxApprovedMember(t *testing.T) {
	if os.Getenv("PRAXIS_DISPOSABLE_VM") != "yes" || os.Getenv("PRAXIS_GATE_XFS") == "" || os.Getenv("PRAXIS_GATE_IMAGE") == "" {
		t.Skip("requires disposable Linux VM, published Alpine fixture and CPU 4")
	}
	exercisePoolNodeWire(t, true, true)
}
