//go:build unix

package relayconnections

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"encoding/base64"
	"encoding/json"
	"github.com/domainry/praxis-control/internal/composition/controlcommands"
	"github.com/domainry/praxis-control/internal/composition/internal/membertest"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	"github.com/domainry/praxis-control/internal/composition/runtimeidentityclient"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

// Identity owns the running container. The SDK owns the ephemeral Relay listener
// and the two proof keys. Only Control receives the workload key and principal.
func TestMemberControlRelayWire(t *testing.T) {
	if os.Getenv("PRAXIS_WIRE_CONTROL") != "1" {
		t.Skip("launched by Identity member test")
	}
	ctx, cancel := context.WithTimeout(t.Context(), 22*time.Second)
	defer cancel()
	var in struct {
		Secret, ControlToken                               string
		Identity, KeyFile, Principal, Revision, RuntimeKey string
		Expires                                            time.Time
		SDK                                                json.RawMessage
	}
	if err := json.NewDecoder(os.Stdin).Decode(&in); err != nil {
		t.Fatal(err)
	}
	var live struct {
		Parent   protocol.RuntimeAccess
		Endpoint string
	}
	if json.Unmarshal(in.SDK, &live) != nil || live.Parent.Token == "" {
		t.Fatal("missing runtime access")
	}
	tickets, err := runtimeidentityclient.Open(runtimeidentityclient.Config{Endpoint: in.Identity, Development: true, KeyID: "control-wire", PrivateKeyFile: in.KeyFile})
	if err != nil {
		t.Fatal(err)
	}
	reader, writer, err := os.Pipe()
	if err != nil {
		t.Fatal(err)
	}
	defer reader.Close()
	defer writer.Close()
	cmd := exec.CommandContext(ctx, os.Getenv("PRAXIS_SDK_TEST"), "-test.run", "^TestMemberRelayWire$", "-test.v")
	nodeDir := t.TempDir()
	cmd.Env = append(os.Environ(), "PRAXIS_WIRE_GOOSE=1", "PRAXIS_WIRE_NODE_DIR="+nodeDir)
	cmd.ExtraFiles = []*os.File{writer}
	var log bytes.Buffer
	cmd.Stdout = &log
	cmd.Stderr = &log
	stdin, err := cmd.StdinPipe()
	if err != nil {
		t.Fatal(err)
	}
	if err = cmd.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() {
		if cmd.ProcessState == nil {
			cmd.Process.Kill()
			cmd.Wait()
		}
	}()
	writer.Close()
	var hello struct{ Origin, NodeKey, Proof string }
	if err = json.NewDecoder(reader).Decode(&hello); err != nil || !strings.HasPrefix(hello.Origin, "http://127.0.0.1:") {
		t.Fatal("missing SDK key binding")
	}
	now := time.Now().UTC()
	conn := runtimeconnections.Connection{
		Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard", RuntimeID: "runtime-a", NodeID: "pool-wire",
		Endpoint: "praxis-node://member", AccessToken: live.Parent.Token, AccessExpiresAt: time.UnixMilli(int64(live.Parent.ExpiresAt)),
		ControlToken: in.ControlToken, ControlExpiresAt: time.UnixMilli(int64(live.Parent.ExpiresAt)),
		RuntimeKeyThumbprint: in.RuntimeKey, FencingRevision: 1, PrincipalAccessToken: in.Principal, PrincipalExpiresAt: in.Expires, AuthorizationRevision: in.Revision, SupportsEncryptedRelay: true,
	}
	reg := domain.NodeRegistration{NodeID: "pool-wire", PublicKey: hello.NodeKey, RegistrationIssuedAt: now, LastSeenAt: now, HeartbeatSequence: 1}
	registry, err := runtimeconnections.NewRegistry(&runtimeconnections.Policy{})
	if err != nil {
		t.Fatal(err)
	}
	if err = registry.ValidateNodeConnections(reg.NodeID, []domain.RuntimeConnection{conn}, now); err != nil {
		t.Fatal(err)
	}
	registry.ReplaceNodeConnections(reg.NodeID, []domain.RuntimeConnection{conn})
	waitNode := startMemberPolls(t, ctx, registry, reg, nodeDir, in.Secret, live.Endpoint)
	registry.SetNativeModelResolver(func(requested string, mode protocol.CodingAgentMode) (protocol.RuntimeNativeModelRoute, bool) {
		return protocol.RuntimeNativeModelRoute{GatewayOrigin: "https://gateway.example.com", RouteKey: "route-a", RouteRevision: "revision-a", Mode: mode, InvocationProtocol: protocol.RuntimeModelOpenAIChatCompletions, Capabilities: []protocol.RuntimeModelCapability{protocol.RuntimeModelToolCalling}}, requested == "route-a" && mode == protocol.CodingAgentApprove
	})
	ready, err := registry.ExecuteWorkspaceCommand(ctx, now, conn.TenantID, conn.RuntimeID, domain.RuntimeWorkspaceCommand{
		Kind: domain.RuntimeWorkspaceEnsure, CommandID: "cmd-control-recheck", WorkspaceID: "workspace-a", PolicyRevision: "policy-a",
		Policy: domain.RuntimeWorkspacePolicy{CodingAgentProvider: "praxis-llm-gateway", RequestedModelID: "route-a", CodingAgentMode: domain.CodingAgentMode(protocol.CodingAgentApprove), WorkspaceDiskBytes: 64 << 20},
	})
	if err != nil || ready.Status != domain.RuntimeWorkspaceReady || ready.PolicyRevision != "policy-a" {
		t.Fatalf("workspace ensure through signed Node polls: %v", err)
	}
	coordinator, err := Open(Config{PublicOrigin: hello.Origin, Development: true}, registry, nodeStub{reg}, tickets)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := coordinator.IssueWorkspaceConnection(ctx, now, "tenant-a", "other", "workspace-a", "runtime-a", hello.Proof); err == nil {
		t.Fatal("foreign owner received connection")
	}
	connection, err := coordinator.IssueWorkspaceConnection(ctx, now, "tenant-a", "user-a", "workspace-a", "runtime-a", hello.Proof)
	if err != nil || connection.Relay == nil {
		t.Fatalf("issue connection: %v", err)
	}
	commands, err := coordinator.RelayCommands(ctx, reg, []domain.RuntimeConnection{conn}, time.Now())
	if err != nil || len(commands) != 1 {
		t.Fatal("expected one relay command")
	}
	tunnel := commands[0].Relay.Access
	if tunnel.Scope.RouteID != connection.Relay.Scope.RouteID || tunnel.ConnectionTicket == connection.Relay.ConnectionTicket {
		t.Fatal("relay ticket separation")
	}
	enc := json.NewEncoder(stdin)
	if err := enc.Encode(map[string]any{"connection": connection, "nodeTicket": tunnel.ConnectionTicket, "nodeEndpoint": tunnel.Endpoint, "live": in.SDK}); err != nil {
		t.Fatal(err)
	}
	stdin.Close()
	if err := cmd.Wait(); err != nil {
		t.Fatalf("SDK relay: %v %s", err, log.String())
	}
	if !bytes.Contains(log.Bytes(), []byte("Control connection verified")) {
		t.Fatal("SDK did not verify Control connection")
	}
	waitNode()
	t.Log("Verified live Goose via signed Node polls")
	t.Log("Control connection verified with distinct Identity-issued node and client tickets; foreign owner denied")
	t.Log(log.String())
}

func startMemberPolls(t *testing.T, ctx context.Context, registry *runtimeconnections.Registry, reg domain.NodeRegistration, dir, secret, endpoint string) func() {
	t.Helper()
	pub, key, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	encode := base64.RawURLEncoding.EncodeToString
	path := filepath.Join(t.TempDir(), "control-key")
	if err = os.WriteFile(path, []byte(encode(key.Seed())), 0600); err != nil {
		t.Fatal(err)
	}
	signer, err := controlcommands.Open(controlcommands.Config{KeyID: "test", SigningKeyFile: path})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(signer.Close)
	trust := `{"contractVersion":"praxis-control-command-trust-bundle-v1","issuer":"praxis-control","audience":"praxis-node","keys":[{"keyId":"test","algorithm":"Ed25519","publicKey":"` + encode(pub) + `"}]}`
	if err = os.WriteFile(filepath.Join(dir, "trust.json"), []byte(trust), 0600); err != nil {
		t.Fatal(err)
	}
	server := httptest.NewUnstartedServer(registry.MemberHandler(nodeStub{reg}, signer))
	ca := membertest.StartTLS(t, server)
	t.Cleanup(server.Close)
	payload, err := json.Marshal(map[string]string{"dir": dir, "secret": secret, "origin": server.URL, "ca": base64.StdEncoding.EncodeToString(ca), "live": endpoint})
	if err != nil {
		t.Fatal(err)
	}
	node := exec.CommandContext(ctx, os.Getenv("PRAXIS_NODE_TEST"), "--ignored", "--exact", "control::member_exchange::tests::member_node_wire", "--nocapture")
	node.Stdin = bytes.NewReader(payload)
	var logs bytes.Buffer
	node.Stdout = &logs
	node.Stderr = &logs
	if err = node.Start(); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if node.ProcessState == nil {
			node.Process.Kill()
			node.Wait()
		}
		if t.Failed() {
			t.Log(logs.String())
		}
	})
	return func() {
		if err := node.Wait(); err != nil {
			t.Fatal(err)
		}
	}
}

// The SDK owns the loopback signing key. Return the coordinator's connections
// over a private pipe only after checking each Identity request's holder.
func TestDeckWorkspaceWire(t *testing.T) {
	if os.Getenv("PRAXIS_DECK_CONTROL_TEST") == "" {
		t.Skip("run test-deck-relay.sh")
	}
	var in struct {
		Origin, NodeKey, NodeProof, SDKProof, BrowserProof string
		Parent                                             protocol.RuntimeAccess
	}
	if json.NewDecoder(os.Stdin).Decode(&in) != nil || !strings.HasPrefix(in.Origin, "http://127.0.0.1:") || in.SDKProof == in.BrowserProof {
		t.Fatal("invalid Deck wire input")
	}
	now := time.Now().UTC()
	expiry := time.UnixMilli(int64(in.Parent.ExpiresAt))
	conn := runtimeconnections.Connection{
		Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard", RuntimeID: "runtime-a", NodeID: "pool-wire",
		Endpoint: "praxis-node://member", AccessToken: in.Parent.Token, AccessExpiresAt: expiry,
		ControlToken: "control", ControlExpiresAt: expiry, RuntimeKeyThumbprint: "launch-a", FencingRevision: 1,
		PrincipalAccessToken: "principal", PrincipalExpiresAt: expiry, AuthorizationRevision: "revision-a", SupportsEncryptedRelay: true,
	}
	reg := domain.NodeRegistration{NodeID: "pool-wire", PublicKey: in.NodeKey, RegistrationIssuedAt: now}
	issuer := &ticketStub{owner: conn, now: now}
	c, err := Open(Config{PublicOrigin: in.Origin, Development: true}, runtimeStub{conn}, nodeStub{reg}, issuer)
	if err != nil {
		t.Fatal(err)
	}
	issue := func(proof string) protocol.WorkspaceConnection {
		grant, err := c.IssueWorkspaceConnection(t.Context(), now, "tenant-a", "user-a", "workspace-a", "runtime-a", proof)
		if err != nil || grant.Relay == nil {
			t.Fatalf("workspace connection failed: %v", err)
		}
		return grant
	}
	sdk, browser := issue(in.SDKProof), issue(in.BrowserProof)
	commands, err := c.RelayCommands(t.Context(), reg, []domain.RuntimeConnection{conn}, time.Now())
	if err != nil || len(commands) != 1 || len(issuer.requests) != 3 {
		t.Fatal("expected one tunnel and two client tickets")
	}
	tunnel := commands[0].Relay.Access
	if sdk.Relay.Scope.RouteID != tunnel.Scope.RouteID || browser.Relay.Scope != sdk.Relay.Scope || browser.Relay.FrameKey != sdk.Relay.FrameKey || browser.Access.Token != sdk.Access.Token {
		t.Fatal("workspace grants differ")
	}
	for i, proof := range []string{in.NodeProof, in.SDKProof, in.BrowserProof} {
		req := issuer.requests[i]
		purpose := clientPurpose
		if i == 0 {
			purpose = nodeTunnelPurpose
		}
		if req.Purpose != purpose || req.ProofKeyThumbprint != proof || req.RouteID != tunnel.Scope.RouteID {
			t.Fatal("incorrect Identity ticket binding")
		}
	}
	if err := json.NewEncoder(os.Stdout).Encode(map[string]any{"sdk": sdk, "browser": browser, "nodeEndpoint": tunnel.Endpoint}); err != nil {
		t.Fatal(err)
	}
}
