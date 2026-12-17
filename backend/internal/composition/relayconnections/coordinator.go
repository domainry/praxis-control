package relayconnections

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"net/url"
	"strings"
	"sync"
	"time"

	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	"github.com/domainry/praxis-control/internal/composition/runtimeidentityclient"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	relayAudience        = "praxis-relay"
	nodeTunnelPurpose    = "relay_node_tunnel"
	clientPurpose        = "relay_client_proxy"
	ticketLifetime       = 60 * time.Second
	minimumLifetime      = 5 * time.Second
	clientIssuanceMargin = 2 * time.Second
	// Allow a full 10s heartbeat plus processing before the 7s issuance cutoff.
	prewarmWindow = minimumLifetime + clientIssuanceMargin + 12*time.Second
	maximumRoutes = 4096
)

var ErrUnavailable = errors.New("Relay connection is unavailable")

type runtimeResolver interface {
	ResolveVerified(context.Context, time.Time, string, string) (runtimeconnections.Connection, error)
}

type nodeResolver interface {
	LoadNodeRegistration(context.Context, domain.NodeID) (domain.NodeRegistration, error)
}

type ticketIssuer interface {
	IssueRelayTicket(context.Context, runtimeidentityclient.RelayTicketRequest) (runtimeidentityclient.RelayTicket, error)
}

type activeRoute struct {
	runtimeThumbprint string
	key               string
	nodeThumbprint    string
	executionProfile  string
	fencingRevision   uint64
	expiresAt         time.Time
	command           domain.NodeCommand
	scope             protocol.RelayRouteScope
}

// Heartbeats refresh short-lived access tokens. Only reuse a tunnel while
// the assignment, authorization and node proof key remain unchanged.
func (r activeRoute) matches(c runtimeconnections.Connection, thumbprint string) bool {
	return c.SupportsEncryptedRelay && c.Driver == domain.DriverRemoteDocker &&
		r.runtimeThumbprint == c.RuntimeKeyThumbprint && r.nodeThumbprint == thumbprint && r.fencingRevision == c.FencingRevision &&
		r.executionProfile == c.ExecutionProfile && r.scope.AuthorizationRevision == c.AuthorizationRevision &&
		r.scope.TenantID == c.TenantID && r.scope.UserID == c.UserID &&
		string(r.scope.NodeID) == c.NodeID && string(r.scope.RuntimeID) == c.RuntimeID
}

type Coordinator struct {
	mutex                sync.Mutex
	routes               map[string]activeRoute
	prewarm              bool
	origin               *url.URL
	runtimeGatewayOrigin *url.URL
	runtimes             runtimeResolver
	nodes                nodeResolver
	tickets              ticketIssuer
	wsBroker             *DistributedWSBroker
}

func (c *Coordinator) AttachWSBroker(broker *DistributedWSBroker) {
	if c == nil {
		return
	}
	c.mutex.Lock()
	c.wsBroker = broker
	c.mutex.Unlock()
}

func (c *Coordinator) DrainWSConnections() int {
	if c == nil {
		return 0
	}
	c.mutex.Lock()
	broker := c.wsBroker
	c.mutex.Unlock()
	if broker == nil {
		return 0
	}
	return broker.Drain()
}

func Open(config Config, runtimes runtimeResolver, nodes nodeResolver, tickets ticketIssuer) (*Coordinator, error) {
	origin, err := normalizeOrigin(config.PublicOrigin, config.Development)
	if err != nil || runtimes == nil || nodes == nil || tickets == nil {
		return nil, errors.New("Relay connection coordinator configuration is invalid")
	}
	var runtimeGatewayOrigin *url.URL
	if config.RuntimeGatewayPublicOrigin != "" {
		runtimeGatewayOrigin, err = normalizeRuntimeGatewayOrigin(config.RuntimeGatewayPublicOrigin, config.Development)
		if err != nil {
			return nil, errors.New("Relay connection coordinator configuration is invalid")
		}
	}
	return &Coordinator{
		routes: make(map[string]activeRoute), prewarm: config.Development, origin: origin, runtimeGatewayOrigin: runtimeGatewayOrigin,
		runtimes: runtimes, nodes: nodes, tickets: tickets,
	}, nil
}

func (coordinator *Coordinator) IssueWorkspaceConnection(
	ctx context.Context,
	now time.Time,
	tenantID string,
	userID string,
	workspaceID domain.WorkspaceID,
	runtimeID domain.RuntimeID,
	clientProofKeyThumbprint string,
) (protocol.WorkspaceConnection, error) {
	connection, _, err := coordinator.IssueSessionDirectory(ctx, now, tenantID, userID, []domain.WorkspaceID{workspaceID}, runtimeID, clientProofKeyThumbprint)
	return connection, err
}

func (coordinator *Coordinator) IssueSessionDirectory(ctx context.Context, now time.Time, tenantID, userID string, ids []domain.WorkspaceID, runtimeID domain.RuntimeID, clientProofKeyThumbprint string) (protocol.WorkspaceConnection, []protocol.WorkspaceAccess, error) {
	started := time.Now()
	now = now.UTC()
	if ctx == nil || coordinator == nil || coordinator.origin == nil || !validIdentifier(tenantID) || !validIdentifier(userID) ||
		len(ids) == 0 || len(ids) > 100 || runtimeID.Validate() != nil || !validThumbprint(clientProofKeyThumbprint) || now.IsZero() {
		return protocol.WorkspaceConnection{}, nil, domain.ErrInvalid
	}
	for _, id := range ids {
		if id.Validate() != nil {
			return protocol.WorkspaceConnection{}, nil, domain.ErrInvalid
		}
	}
	connection, err := coordinator.runtimes.ResolveVerified(ctx, now, tenantID, string(runtimeID))
	if err != nil || connection.TenantID != tenantID || connection.UserID != userID || connection.RuntimeID != string(runtimeID) {
		return protocol.WorkspaceConnection{}, nil, ErrUnavailable
	}

	route, err := coordinator.issueResolved(ctx, now, started, tenantID, ids[0], runtimeID, clientProofKeyThumbprint, connection)
	if err != nil {
		return protocol.WorkspaceConnection{}, nil, err
	}
	parent := protocol.RuntimeAccess{Token: connection.AccessToken, ExpiresAt: protocol.UnixMillis(connection.AccessExpiresAt.UnixMilli())}
	accesses := make([]protocol.WorkspaceAccess, len(ids))
	accesses[0] = route.Access
	for i, id := range ids[1:] {
		access, err := protocol.AttenuateWorkspaceAccess(parent, protocol.WorkspaceID(id), protocol.WorkspaceAccessClientV1)
		if err != nil {
			return protocol.WorkspaceConnection{}, nil, ErrUnavailable
		}
		accesses[i+1] = access
	}
	return route, accesses, nil
}

func (coordinator *Coordinator) issueResolved(ctx context.Context, now, started time.Time, tenantID string, workspaceID domain.WorkspaceID, runtimeID domain.RuntimeID, clientProofKeyThumbprint string, connection runtimeconnections.Connection) (protocol.WorkspaceConnection, error) {
	if connection.NodeID == "" && !connection.SupportsEncryptedRelay {
		return coordinator.issueRuntimeGatewayConnection(workspaceID, runtimeID, connection)
	}
	if !connection.SupportsEncryptedRelay || connection.Driver != domain.DriverRemoteDocker || connection.RuntimeKeyThumbprint == "" || connection.FencingRevision == 0 {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	registration, err := coordinator.nodes.LoadNodeRegistration(ctx, domain.NodeID(connection.NodeID))
	if err != nil || registration.Validate() != nil || string(registration.NodeID) != connection.NodeID {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	nodeThumbprint, err := nodeProofKeyThumbprint(registration.PublicKey)
	if err != nil {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	now = now.Add(time.Since(started))
	key := routeKey(tenantID, string(runtimeID))
	route, found := coordinator.active(key, connection, nodeThumbprint, now)
	if !found {
		candidate, err := coordinator.createRoute(ctx, key, connection, nodeThumbprint, now)
		if err != nil {
			return protocol.WorkspaceConnection{}, ErrUnavailable
		}
		route, err = coordinator.install(candidate, route.scope.RouteID, connection, now, false)
		if err != nil {
			return protocol.WorkspaceConnection{}, err
		}
	}
	// Identity starts the client TTL at issuance, after the node ticket has already begun.
	ttl, ok := boundedTTL(now.Add(clientIssuanceMargin), connection.PrincipalExpiresAt, route.expiresAt)
	if !ok {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	clientTicket, err := coordinator.tickets.IssueRelayTicket(ctx, runtimeidentityclient.RelayTicketRequest{
		TenantID: tenantID, RuntimeAccessToken: connection.PrincipalAccessToken, RouteID: route.scope.RouteID,
		Purpose: clientPurpose, ProofKeyThumbprint: clientProofKeyThumbprint, TTL: ttl,
	})
	if err != nil || !ticketMatches(clientTicket, connection, route.scope.RouteID, clientPurpose, clientProofKeyThumbprint, now) ||
		clientTicket.ExpiresAt.After(route.expiresAt) {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	// A heartbeat may have invalidated the assignment during ticket issuance.
	latest, valid := coordinator.active(key, connection, nodeThumbprint, now)
	if !valid || latest.scope.RouteID != route.scope.RouteID {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	clientScope := route.scope
	parentAccess := protocol.RuntimeAccess{Token: connection.AccessToken, ExpiresAt: protocol.UnixMillis(connection.AccessExpiresAt.UnixMilli())}
	workspaceAccess, err := protocol.AttenuateWorkspaceAccess(parentAccess, protocol.WorkspaceID(workspaceID), protocol.WorkspaceAccessClientV1)
	if err != nil {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	frameKey, err := protocol.DeriveRelayFrameKey(parentAccess, clientScope)
	if err != nil {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	return protocol.WorkspaceConnection{
		WorkspaceID: protocol.WorkspaceID(workspaceID), RuntimeID: protocol.RuntimeID(runtimeID), NodeID: protocol.NodeID(connection.NodeID),
		Endpoint: connection.Endpoint,
		Access:   workspaceAccess,
		Relay: &protocol.RelayClientProxyAccess{
			Endpoint: coordinator.clientEndpoint(clientScope), ConnectionTicket: clientTicket.AccessToken, FrameKey: frameKey,
			ExpiresAt: protocol.UnixMillis(clientTicket.ExpiresAt.UnixMilli()), Scope: clientScope,
		},
	}, nil
}

func (coordinator *Coordinator) issueRuntimeGatewayConnection(
	workspaceID domain.WorkspaceID,
	runtimeID domain.RuntimeID,
	connection runtimeconnections.Connection,
) (protocol.WorkspaceConnection, error) {
	if coordinator.runtimeGatewayOrigin == nil || connection.NodeID != "" || connection.SupportsEncryptedRelay {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	internal, err := url.Parse(connection.Endpoint)
	if err != nil || internal.Scheme != "http" || internal.Port() != "3000" || internal.Path != "" || internal.RawQuery != "" || internal.Fragment != "" {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	host := strings.ToLower(strings.TrimSuffix(internal.Hostname(), "."))
	const prefix = "prx-runtime-"
	if !strings.HasPrefix(host, prefix) {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	runtimeScope, _, found := strings.Cut(strings.TrimPrefix(host, prefix), ".")
	if !found || len(runtimeScope) != 32 || !lowerHex(runtimeScope) {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	endpoint := *coordinator.runtimeGatewayOrigin
	endpoint.Path = strings.TrimSuffix(endpoint.Path, "/") + "/v1/runtimes/" + runtimeScope
	parentAccess := protocol.RuntimeAccess{Token: connection.AccessToken, ExpiresAt: protocol.UnixMillis(connection.AccessExpiresAt.UnixMilli())}
	workspaceAccess, err := protocol.AttenuateWorkspaceAccess(parentAccess, protocol.WorkspaceID(workspaceID), protocol.WorkspaceAccessClientV1)
	if err != nil {
		return protocol.WorkspaceConnection{}, ErrUnavailable
	}
	return protocol.WorkspaceConnection{
		WorkspaceID: protocol.WorkspaceID(workspaceID), RuntimeID: protocol.RuntimeID(runtimeID), NodeID: "",
		Endpoint: endpoint.String(),
		Access:   workspaceAccess,
	}, nil
}

func lowerHex(value string) bool {
	for _, character := range value {
		if (character < '0' || character > '9') && (character < 'a' || character > 'f') {
			return false
		}
	}
	return value != ""
}

// Prepare at most one development tunnel per verified heartbeat. The client
// still needs its own independently authorized, proof-bound workspace ticket.
func (coordinator *Coordinator) prepareTunnel(ctx context.Context, node domain.NodeRegistration, ready []domain.RuntimeConnection, now time.Time, thumbprint string) {
	for _, connection := range ready {
		if !connection.SupportsEncryptedRelay || connection.RuntimeKeyThumbprint == "" || connection.FencingRevision == 0 || connection.NodeID != string(node.NodeID) ||
			connection.Driver != domain.DriverRemoteDocker || !connection.PrincipalExpiresAt.After(now.Add(prewarmWindow)) {
			continue
		}
		key := routeKey(connection.TenantID, connection.RuntimeID)
		current, found := coordinator.active(key, connection, thumbprint, now)
		if found && current.expiresAt.After(now.Add(prewarmWindow)) {
			continue
		}
		// A slow ticket issuer must not hold up the heartbeat or other commands.
		ticketCtx, cancel := context.WithTimeout(ctx, 500*time.Millisecond)
		defer cancel()
		verified, err := coordinator.runtimes.ResolveVerified(ticketCtx, now, connection.TenantID, connection.RuntimeID)
		if err != nil || !verified.SupportsEncryptedRelay || verified.NodeID != connection.NodeID ||
			verified.TenantID != connection.TenantID || verified.RuntimeID != connection.RuntimeID ||
			verified.UserID != connection.UserID || verified.ExecutionProfile != connection.ExecutionProfile ||
			verified.RuntimeKeyThumbprint != connection.RuntimeKeyThumbprint || verified.AuthorizationRevision != connection.AuthorizationRevision || verified.FencingRevision != connection.FencingRevision {
			return
		}
		candidate, err := coordinator.createRoute(ticketCtx, key, connection, thumbprint, now)
		if err != nil || !candidate.expiresAt.After(now.Add(prewarmWindow)) {
			return
		}
		_, _ = coordinator.install(candidate, current.scope.RouteID, connection, now, true)
		return
	}
}

func (coordinator *Coordinator) RelayCommands(ctx context.Context, node domain.NodeRegistration, ready []domain.RuntimeConnection, now time.Time) ([]domain.NodeCommand, error) {
	nodeID := node.NodeID
	if ctx == nil || coordinator == nil || nodeID.Validate() != nil || nodeID == "" || now.IsZero() {
		return nil, domain.ErrInvalid
	}
	thumbprint, err := nodeProofKeyThumbprint(node.PublicKey)
	if err != nil {
		return nil, domain.ErrInvalid
	}
	if coordinator.prewarm && len(ready) > 0 && len(ready) <= 32 {
		coordinator.prepareTunnel(ctx, node, ready, now.UTC(), thumbprint)
	}
	coordinator.mutex.Lock()
	defer coordinator.mutex.Unlock()
	coordinator.removeExpired(now.UTC())
	// Only verified ready observations from this heartbeat may receive commands.
	live := make(map[string]domain.RuntimeConnection, len(ready))
	for _, c := range ready {
		if c.NodeID == string(nodeID) && c.PrincipalExpiresAt.After(now) {
			live[routeKey(c.TenantID, c.RuntimeID)] = c
		}
	}
	commands := make([]domain.NodeCommand, 0, 32)
	for key, route := range coordinator.routes {
		if route.scope.NodeID != protocol.NodeID(nodeID) {
			continue
		}
		if c, ok := live[key]; !ok || !route.matches(c, thumbprint) {
			delete(coordinator.routes, key)
			continue
		}
		if len(commands) < 32 {
			commands = append(commands, route.command)
		}
	}
	return commands, nil
}

func (coordinator *Coordinator) active(key string, connection runtimeconnections.Connection, thumbprint string, now time.Time) (activeRoute, bool) {
	coordinator.mutex.Lock()
	defer coordinator.mutex.Unlock()
	coordinator.removeExpired(now)
	route, found := coordinator.routes[key]
	return route, found && route.matches(connection, thumbprint) && route.expiresAt.After(now.Add(minimumLifetime+clientIssuanceMargin))
}

func (coordinator *Coordinator) createRoute(
	ctx context.Context,
	key string,
	connection runtimeconnections.Connection,
	nodeThumbprint string,
	now time.Time,
) (activeRoute, error) {
	routeID, err := randomIdentifier("route")
	if err != nil {
		return activeRoute{}, err
	}
	commandID, err := randomIdentifier("relay")
	if err != nil {
		return activeRoute{}, err
	}
	ttl, ok := boundedTTL(now, connection.PrincipalExpiresAt, now.Add(ticketLifetime))
	if !ok {
		return activeRoute{}, ErrUnavailable
	}
	ticket, err := coordinator.tickets.IssueRelayTicket(ctx, runtimeidentityclient.RelayTicketRequest{
		TenantID: connection.TenantID, RuntimeAccessToken: connection.PrincipalAccessToken, RouteID: routeID,
		Purpose: nodeTunnelPurpose, ProofKeyThumbprint: nodeThumbprint, TTL: ttl,
	})
	if err != nil || !ticketMatches(ticket, connection, routeID, nodeTunnelPurpose, nodeThumbprint, now) {
		return activeRoute{}, ErrUnavailable
	}
	scope := protocol.RelayRouteScope{
		TenantID: connection.TenantID, UserID: connection.UserID, RuntimeID: protocol.RuntimeID(connection.RuntimeID),
		NodeID: protocol.NodeID(connection.NodeID), RouteID: routeID, AuthorizationRevision: ticket.AuthorizationRevision,
	}
	access := protocol.RelayNodeTunnelAccess{
		Endpoint: coordinator.nodeEndpoint(scope), ConnectionTicket: ticket.AccessToken,
		ExpiresAt: protocol.UnixMillis(ticket.ExpiresAt.UnixMilli()), Scope: scope,
	}
	return activeRoute{
		key: key, nodeThumbprint: nodeThumbprint, executionProfile: connection.ExecutionProfile,
		runtimeThumbprint: connection.RuntimeKeyThumbprint, fencingRevision: connection.FencingRevision, expiresAt: ticket.ExpiresAt, scope: scope,
		command: domain.NodeCommand{
			Kind: domain.NodeCommandConnectRelay,
			Relay: domain.RelayNodeCommand{
				CommandID: commandID,
				Access: domain.RelayNodeTunnelAccess{
					Endpoint: access.Endpoint, ConnectionTicket: access.ConnectionTicket, ExpiresAt: ticket.ExpiresAt,
					Scope: domain.RelayRouteScope{
						TenantID: scope.TenantID, UserID: scope.UserID, RuntimeID: domain.RuntimeID(scope.RuntimeID),
						NodeID: domain.NodeID(scope.NodeID), RouteID: scope.RouteID, AuthorizationRevision: scope.AuthorizationRevision,
					},
				},
			},
		},
	}, nil
}

func (coordinator *Coordinator) install(candidate activeRoute, previousID string, connection runtimeconnections.Connection, now time.Time, prewarm bool) (activeRoute, error) {
	coordinator.mutex.Lock()
	defer coordinator.mutex.Unlock()
	coordinator.removeExpired(now)
	existing, found := coordinator.routes[candidate.key]
	if !prewarm && found && existing.matches(connection, candidate.nodeThumbprint) &&
		existing.expiresAt.After(now.Add(minimumLifetime+clientIssuanceMargin)) {
		return existing, nil
	}
	// Never overwrite a concurrent replacement or undo a heartbeat eviction.
	if existing.scope.RouteID != previousID || (found && existing.fencingRevision > candidate.fencingRevision) {
		return activeRoute{}, ErrUnavailable
	}
	if !found && len(coordinator.routes) >= maximumRoutes {
		if prewarm {
			return activeRoute{}, ErrUnavailable
		}
		oldestKey := ""
		var oldest time.Time
		for key, route := range coordinator.routes {
			if oldestKey == "" || route.expiresAt.Before(oldest) {
				oldestKey, oldest = key, route.expiresAt
			}
		}
		delete(coordinator.routes, oldestKey)
	}
	coordinator.routes[candidate.key] = candidate
	return candidate, nil
}

func (coordinator *Coordinator) removeExpired(now time.Time) {
	for key, route := range coordinator.routes {
		if !route.expiresAt.After(now) {
			delete(coordinator.routes, key)
		}
	}
}

func (coordinator *Coordinator) nodeEndpoint(scope protocol.RelayRouteScope) string {
	value := *coordinator.origin
	if value.Scheme == "https" {
		value.Scheme = "wss"
	} else {
		value.Scheme = "ws"
	}
	value.Path = "/v1/nodes/" + url.PathEscape(string(scope.NodeID)) + "/runtimes/" + url.PathEscape(string(scope.RuntimeID)) +
		"/routes/" + url.PathEscape(scope.RouteID) + "/tunnel"
	return value.String()
}

func (coordinator *Coordinator) clientEndpoint(scope protocol.RelayRouteScope) string {
	value := *coordinator.origin
	value.Path = "/v1/routes/" + url.PathEscape(scope.RouteID) + "/nodes/" + url.PathEscape(string(scope.NodeID)) +
		"/runtimes/" + url.PathEscape(string(scope.RuntimeID))
	return value.String()
}

func ticketMatches(ticket runtimeidentityclient.RelayTicket, connection runtimeconnections.Connection, routeID, purpose, thumbprint string, now time.Time) bool {
	return ticket.AccessToken != "" && ticket.ExpiresAt.After(now) && ticket.TenantID == connection.TenantID &&
		ticket.UserID == connection.UserID && ticket.ExecutionProfile == connection.ExecutionProfile && ticket.RuntimeID == connection.RuntimeID &&
		ticket.NodeID == connection.NodeID && ticket.RouteID == routeID && ticket.Purpose == purpose &&
		ticket.AuthorizationRevision == connection.AuthorizationRevision && ticket.ProofKeyThumbprint == thumbprint
}

func boundedTTL(now time.Time, limits ...time.Time) (time.Duration, bool) {
	expiresAt := now.Add(ticketLifetime)
	for _, limit := range limits {
		if limit.Before(expiresAt) {
			expiresAt = limit
		}
	}
	ttl := expiresAt.Sub(now).Truncate(time.Second)
	return ttl, ttl >= minimumLifetime
}

func nodeProofKeyThumbprint(publicKey string) (string, error) {
	decoded, err := base64.RawURLEncoding.DecodeString(publicKey)
	if err != nil || len(decoded) != 32 || base64.RawURLEncoding.EncodeToString(decoded) != publicKey {
		return "", ErrUnavailable
	}
	canonical := `{"crv":"Ed25519","kty":"OKP","x":"` + publicKey + `"}`
	digest := sha256.Sum256([]byte(canonical))
	return base64.RawURLEncoding.EncodeToString(digest[:]), nil
}

func validThumbprint(value string) bool {
	decoded, err := base64.RawURLEncoding.DecodeString(value)
	return err == nil && len(decoded) == sha256.Size && base64.RawURLEncoding.EncodeToString(decoded) == value
}

func randomIdentifier(prefix string) (string, error) {
	bytes := make([]byte, 18)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return prefix + "_" + base64.RawURLEncoding.EncodeToString(bytes), nil
}

func routeKey(tenantID, runtimeID string) string { return tenantID + "\x00" + runtimeID }

func validIdentifier(value string) bool {
	if value == "" || len(value) > 191 || value != strings.TrimSpace(value) {
		return false
	}
	for _, character := range value {
		if character != '-' && character != '_' && character != '.' && character != ':' &&
			(character < 'a' || character > 'z') && (character < 'A' || character > 'Z') && (character < '0' || character > '9') {
			return false
		}
	}
	return true
}
