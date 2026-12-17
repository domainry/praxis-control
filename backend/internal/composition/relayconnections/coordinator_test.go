package relayconnections

import (
	"bytes"
	"context"
	"encoding/base64"
	"testing"
	"time"

	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	"github.com/domainry/praxis-control/internal/composition/runtimeidentityclient"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

type runtimeStub struct{ connection runtimeconnections.Connection }

func (stub runtimeStub) ResolveVerified(context.Context, time.Time, string, string) (runtimeconnections.Connection, error) {
	return stub.connection, nil
}

type nodeStub struct{ registration domain.NodeRegistration }

func (stub nodeStub) LoadNodeRegistration(context.Context, domain.NodeID) (domain.NodeRegistration, error) {
	return stub.registration, nil
}

type ticketStub struct {
	beforeClient func()
	clientDelay  time.Duration
	now          time.Time
	requests     []runtimeidentityclient.RelayTicketRequest
	owner        runtimeconnections.Connection
}

func (stub *ticketStub) IssueRelayTicket(_ context.Context, request runtimeidentityclient.RelayTicketRequest) (runtimeidentityclient.RelayTicket, error) {
	stub.requests = append(stub.requests, request)
	issued := stub.now
	if request.Purpose == clientPurpose {
		if stub.beforeClient != nil {
			stub.beforeClient()
		}
		issued = issued.Add(stub.clientDelay)
	}
	return runtimeidentityclient.RelayTicket{
		AccessToken: "ticket-" + request.Purpose, ExpiresAt: issued.Add(request.TTL),
		TenantID: stub.owner.TenantID, UserID: stub.owner.UserID, RuntimeID: stub.owner.RuntimeID,
		ExecutionProfile: stub.owner.ExecutionProfile, NodeID: stub.owner.NodeID, RouteID: request.RouteID,
		Purpose: request.Purpose, AuthorizationRevision: stub.owner.AuthorizationRevision,
		ProofKeyThumbprint: request.ProofKeyThumbprint,
	}, nil
}

func TestCoordinatorBindsNodeAndClientTicketsToDifferentHolderKeys(t *testing.T) {
	now := time.Date(2026, 12, 9, 12, 0, 0, 0, time.UTC)
	runtimeSecret := []byte("runtime-secret-for-relay-test")
	runtimeAccess, err := protocol.IssueRuntimeAccess(runtimeSecret, protocol.UnixMillis(now.Add(time.Minute).UnixMilli()))
	if err != nil {
		t.Fatal(err)
	}
	connection := runtimeconnections.Connection{
		Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard", RuntimeID: "runtime-a", NodeID: "node-a",
		Endpoint: "http://127.0.0.1:3000", AccessToken: runtimeAccess.Token, AccessExpiresAt: now.Add(time.Minute),
		PrincipalAccessToken: "runtime-principal", PrincipalExpiresAt: now.Add(5 * time.Minute),
		ControlToken: "control-access", ControlExpiresAt: now.Add(time.Minute), RuntimeKeyThumbprint: "launch-a", FencingRevision: 7, AuthorizationRevision: "revision-a",
		SupportsEncryptedRelay: true,
	}
	publicKey := base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{9}, 32))
	issuer := &ticketStub{now: now, owner: connection}
	coordinator, err := Open(
		Config{PublicOrigin: "https://relay.example.test"}, runtimeStub{connection: connection},
		nodeStub{registration: domain.NodeRegistration{NodeID: "node-a", PublicKey: publicKey, RegistrationIssuedAt: now}}, issuer,
	)
	if err != nil {
		t.Fatal(err)
	}
	clientThumbprint := base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{7}, 32))
	result, err := coordinator.IssueWorkspaceConnection(t.Context(), now, "tenant-a", "user-a", "workspace-a", "runtime-a", clientThumbprint)
	if err != nil || result.Relay == nil || result.Relay.FrameKey == "" || len(issuer.requests) != 2 {
		t.Fatalf("result=%v requests=%v err=%v", result, issuer.requests, err)
	}
	if _, err := protocol.VerifyWorkspaceAccess(runtimeSecret, result.Access, protocol.UnixMillis(now.UnixMilli())); err != nil {
		t.Fatalf("attenuated workspace access invalid: %v", err)
	}
	if issuer.requests[0].Purpose != nodeTunnelPurpose || issuer.requests[0].ProofKeyThumbprint == clientThumbprint ||
		issuer.requests[1].Purpose != clientPurpose || issuer.requests[1].ProofKeyThumbprint != clientThumbprint {
		t.Fatalf("Holder key binding mismatch: %+v", issuer.requests)
	}
	commands, err := coordinator.RelayCommands(t.Context(), domain.NodeRegistration{NodeID: "node-a", PublicKey: publicKey}, []domain.RuntimeConnection{connection}, now)
	if err != nil || len(commands) != 1 {
		t.Fatalf("commands=%v err=%v", commands, err)
	}
	ids := []domain.WorkspaceID{"workspace-a", "workspace-b", "workspace-c", "workspace-d"}
	before := len(issuer.requests)
	batch, grants, err := coordinator.IssueSessionDirectory(t.Context(), now, "tenant-a", "user-a", ids, "runtime-a", clientThumbprint)
	if err != nil || len(grants) != len(ids) || batch.Relay == nil || len(issuer.requests) != before+1 {
		t.Fatalf("expected one client ticket for four grants: %v", err)
	}
	for i, grant := range grants {
		verified, err := protocol.VerifyWorkspaceAccess(runtimeSecret, grant, protocol.UnixMillis(now.UnixMilli()))
		if err != nil || verified.WorkspaceID != protocol.WorkspaceID(ids[i]) {
			t.Fatalf("invalid grant %d", i)
		}
	}

}

func TestDelayedClientTicketStillExpiresWithinTunnel(t *testing.T) {
	now := time.Date(2026, 12, 9, 12, 0, 0, 0, time.UTC)
	runtimeSecret := []byte("runtime-secret-for-relay-test")
	runtimeAccess, err := protocol.IssueRuntimeAccess(runtimeSecret, protocol.UnixMillis(now.Add(time.Minute).UnixMilli()))
	if err != nil {
		t.Fatal(err)
	}
	connection := runtimeconnections.Connection{
		Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard", RuntimeID: "runtime-a", NodeID: "node-a",
		Endpoint: "http://127.0.0.1:3000", AccessToken: runtimeAccess.Token, AccessExpiresAt: now.Add(time.Minute),
		PrincipalAccessToken: "runtime-principal", PrincipalExpiresAt: now.Add(5 * time.Minute),
		ControlToken: "control-access", ControlExpiresAt: now.Add(time.Minute), RuntimeKeyThumbprint: "launch-a", FencingRevision: 7, AuthorizationRevision: "revision-a",
		SupportsEncryptedRelay: true,
	}
	publicKey := base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{9}, 32))
	issuer := &ticketStub{now: now, owner: connection, clientDelay: 1200 * time.Millisecond}
	coordinator, err := Open(
		Config{PublicOrigin: "https://relay.example.test"}, runtimeStub{connection: connection},
		nodeStub{registration: domain.NodeRegistration{NodeID: "node-a", PublicKey: publicKey, RegistrationIssuedAt: now}}, issuer,
	)
	if err != nil {
		t.Fatal(err)
	}
	clientThumbprint := base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{7}, 32))
	result, err := coordinator.IssueWorkspaceConnection(t.Context(), now, "tenant-a", "user-a", "workspace-a", "runtime-a", clientThumbprint)
	if err != nil || result.Relay == nil || len(issuer.requests) != 2 {
		t.Fatalf("delayed client ticket failed: %v", err)
	}
	if time.UnixMilli(int64(result.Relay.ExpiresAt)).After(now.Add(issuer.requests[0].TTL)) {
		t.Fatal("client outlived node ticket")
	}
	issuer.clientDelay = 6 * time.Second
	if _, err := coordinator.IssueWorkspaceConnection(t.Context(), now, "tenant-a", "user-a", "workspace-a", "runtime-a", clientThumbprint); err == nil {
		t.Fatal("client ticket beyond tunnel expiry was accepted")
	}
}

func TestCoordinatorRejectsWorkspaceOwnerMismatch(t *testing.T) {
	now := time.Now().UTC()
	connection := runtimeconnections.Connection{TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a"}
	issuer := &ticketStub{now: now, owner: connection}
	coordinator, err := Open(
		Config{PublicOrigin: "https://relay.example.test"}, runtimeStub{connection: connection},
		nodeStub{}, issuer,
	)
	if err != nil {
		t.Fatal(err)
	}
	thumbprint := base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{7}, 32))
	if _, err := coordinator.IssueWorkspaceConnection(t.Context(), now, "tenant-a", "user-b", "workspace-a", "runtime-a", thumbprint); err == nil {
		t.Fatal("cross-user Runtime connection was accepted")
	}
}

func TestCoordinatorUsesRestrictedGatewayForKubernetesRuntime(t *testing.T) {
	now := time.Date(2026, 12, 9, 13, 0, 0, 0, time.UTC)
	runtimeSecret := []byte("runtime-secret-for-k8s-test")
	runtimeAccess, err := protocol.IssueRuntimeAccess(runtimeSecret, protocol.UnixMillis(now.Add(time.Minute).UnixMilli()))
	if err != nil {
		t.Fatal(err)
	}
	connection := runtimeconnections.Connection{
		Driver: domain.DriverKubernetes, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard", RuntimeID: "runtime-a",
		Endpoint:    "http://prx-runtime-0123456789abcdef0123456789abcdef.praxis-runtimes.svc:3000",
		AccessToken: runtimeAccess.Token, AccessExpiresAt: now.Add(time.Minute),
	}
	issuer := &ticketStub{now: now, owner: connection}
	coordinator, err := Open(
		Config{PublicOrigin: "https://relay.example.test", RuntimeGatewayPublicOrigin: "https://console.example.test/api/runtime"},
		runtimeStub{connection: connection}, nodeStub{}, issuer,
	)
	if err != nil {
		t.Fatal(err)
	}
	thumbprint := base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{7}, 32))
	result, err := coordinator.IssueWorkspaceConnection(t.Context(), now, "tenant-a", "user-a", "workspace-a", "runtime-a", thumbprint)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := protocol.VerifyWorkspaceAccess(runtimeSecret, result.Access, protocol.UnixMillis(now.UnixMilli())); err != nil {
		t.Fatalf("attenuated workspace access invalid: %v", err)
	}
	if result.Endpoint != "https://console.example.test/api/runtime/v1/runtimes/0123456789abcdef0123456789abcdef" ||
		result.NodeID != "" || result.Relay != nil || result.Access.WorkspaceID != "workspace-a" || result.Access.Token == connection.AccessToken || len(issuer.requests) != 0 {
		t.Fatalf("Kubernetes Runtime Gateway connection is invalid: %+v", result)
	}
}

func TestDevelopmentTunnelIsReadyBeforeClientAndRotatesWithoutReissuingClientAccess(t *testing.T) {
	now := time.Now().UTC()
	connection := runtimeconnections.Connection{
		Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard",
		RuntimeID: "runtime-a", NodeID: "node-a", AuthorizationRevision: "revision-a", RuntimeKeyThumbprint: "launch-a", FencingRevision: 2,
		PrincipalAccessToken: "runtime-principal", PrincipalExpiresAt: now.Add(time.Hour), SupportsEncryptedRelay: true,
	}
	node := domain.NodeRegistration{NodeID: "node-a", PublicKey: base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{9}, 32)), RegistrationIssuedAt: now}
	issuer := &ticketStub{now: now, owner: connection}
	for _, development := range []bool{false, true} {
		c, err := Open(Config{PublicOrigin: "https://relay.example.test", Development: development}, runtimeStub{connection}, nodeStub{node}, issuer)
		if err != nil {
			t.Fatal(err)
		}
		heartbeat := func(offset time.Duration, observed runtimeconnections.Connection) []domain.NodeCommand {
			issuer.now = now.Add(offset)
			commands, err := c.RelayCommands(t.Context(), node, []domain.RuntimeConnection{observed}, issuer.now)
			if err != nil {
				t.Fatal(err)
			}
			return commands
		}
		stale := connection
		stale.FencingRevision++
		if len(heartbeat(0, stale)) != 0 || len(issuer.requests) != 0 {
			t.Fatal("unverified runtime received a tunnel")
		}
		commands := heartbeat(0, connection)
		if !development {
			if len(commands) != 0 || len(issuer.requests) != 0 {
				t.Fatal("production issued an unsolicited ticket")
			}
			continue
		}
		if len(commands) != 1 || len(issuer.requests) != 1 {
			t.Fatal("missing initial tunnel")
		}
		id := commands[0].Relay.Access.Scope.RouteID
		if next := heartbeat(40*time.Second, connection); len(next) != 1 || next[0].Relay.Access.Scope.RouteID != id || len(issuer.requests) != 1 {
			t.Fatal("replaced a healthy tunnel")
		}
		// A 10s heartbeat plus processing can reach 54s before the node polls again.
		// The client at 53s needs a route already delivered to the node.
		next := heartbeat(43*time.Second, connection)
		if len(next) != 1 || next[0].Relay.Access.Scope.RouteID == id || len(issuer.requests) != 2 {
			t.Fatal("did not prepare the next tunnel before the client issuance cutoff")
		}
		thumbprint, _ := nodeProofKeyThumbprint(node.PublicKey)
		route, ok := c.active(routeKey(connection.TenantID, connection.RuntimeID), connection, thumbprint, now.Add(53*time.Second))
		if !ok || route.scope.RouteID != next[0].Relay.Access.Scope.RouteID {
			t.Fatal("client must be able to reuse the last delivered tunnel")
		}
		for _, request := range issuer.requests {
			if request.Purpose != nodeTunnelPurpose {
				t.Fatal("heartbeat issued a client ticket")
			}
		}
	}
}

func TestRelayAssignmentChanges(t *testing.T) {
	now := time.Now().UTC()
	access, err := protocol.IssueRuntimeAccess([]byte("runtime-secret-for-relay-test"), protocol.UnixMillis(now.Add(time.Minute).UnixMilli()))
	if err != nil {
		t.Fatal(err)
	}
	original := runtimeconnections.Connection{
		Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard",
		RuntimeID: "runtime-a", NodeID: "node-a", AuthorizationRevision: "revision-a", RuntimeKeyThumbprint: "launch-a", FencingRevision: 2,
		AccessToken: access.Token, AccessExpiresAt: now.Add(time.Minute),
		PrincipalAccessToken: "principal", PrincipalExpiresAt: now.Add(time.Hour), SupportsEncryptedRelay: true,
	}
	node := domain.NodeRegistration{NodeID: "node-a", PublicKey: base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{9}, 32)), RegistrationIssuedAt: now}
	proof := base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{7}, 32))
	for _, change := range []string{"key", "runtime-key", "fence", "owner", "profile", "authorization", "stopped", "disabled", "expired", "refresh", "during-issuance"} {
		t.Run(change, func(t *testing.T) {
			c, n := original, node
			issuer := &ticketStub{now: now, owner: c}
			coordinator, err := Open(Config{PublicOrigin: "https://relay.example.test"}, runtimeStub{c}, nodeStub{n}, issuer)
			if err != nil {
				t.Fatal(err)
			}
			issue := func() (protocol.WorkspaceConnection, error) {
				coordinator.nodes = nodeStub{n}
				coordinator.runtimes = runtimeStub{c}
				issuer.owner = c
				return coordinator.IssueWorkspaceConnection(t.Context(), now, c.TenantID, c.UserID, "workspace-a", "runtime-a", proof)
			}
			first, err := issue()
			if err != nil {
				t.Fatal(err)
			}
			key := routeKey(c.TenantID, c.RuntimeID)
			old := coordinator.routes[key]
			switch change {
			case "key":
				n.PublicKey = base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{8}, 32))
			case "runtime-key":
				c.RuntimeKeyThumbprint = "launch-b"
			case "fence":
				c.FencingRevision++
			case "owner":
				c.UserID = "user-b"
			case "profile":
				c.ExecutionProfile = "other"
			case "authorization":
				c.AuthorizationRevision = "revision-b"
			case "disabled":
				c.SupportsEncryptedRelay = false
			case "expired":
				c.PrincipalExpiresAt = now
			case "refresh":
				c.PrincipalAccessToken = "refreshed"
			case "during-issuance":
				issuer.beforeClient = func() {
					if _, err := coordinator.RelayCommands(t.Context(), n, nil, now); err != nil {
						t.Fatal(err)
					}
				}
				if _, err := issue(); err != ErrUnavailable {
					t.Fatal("returned a connection after eviction")
				}
				return
			}
			ready := []domain.RuntimeConnection{c}
			if change == "stopped" {
				ready = nil
			}
			commands, err := coordinator.RelayCommands(t.Context(), n, ready, now)
			if err != nil {
				t.Fatal(err)
			}
			if change == "refresh" {
				next, err := issue()
				if err != nil || len(commands) != 1 || next.Relay.Scope.RouteID != first.Relay.Scope.RouteID || len(issuer.requests) != 3 {
					t.Fatal("token refresh replaced a valid tunnel")
				}
				return
			}
			if len(commands) != 0 || len(coordinator.routes) != 0 {
				t.Fatal("stale command retained or delivered")
			}
			if _, err := coordinator.install(old, old.scope.RouteID, original, now, true); err != ErrUnavailable {
				t.Fatal("late ticket undid eviction")
			}
			if change == "stopped" || change == "disabled" || change == "expired" {
				return
			}
			// Also exercise the client path before a heartbeat can clear the stale entry.
			coordinator.routes[key] = old
			next, err := issue()
			if err != nil || next.Relay.Scope.RouteID == first.Relay.Scope.RouteID || len(issuer.requests) != 4 {
				t.Fatal("client reused a stale tunnel")
			}
			if _, err := coordinator.install(old, old.scope.RouteID, original, now, false); err != ErrUnavailable {
				t.Fatal("late ticket replaced the newer route")
			}
			commands, err = coordinator.RelayCommands(t.Context(), n, ready, now)
			if err != nil || len(commands) != 1 || commands[0].Relay.Access.Scope.RouteID != next.Relay.Scope.RouteID {
				t.Fatal("new assignment did not receive its own command")
			}
		})
	}
}
