package gitdiscovery

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"time"

	"github.com/domainry/praxis-control/internal/composition/guardclient"
	"github.com/domainry/praxis-control/internal/composition/servicehttp"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	identity "github.com/domainry/praxis-identity-sdk/serviceidentity"
)

type Store interface {
	DiscoveryConnection(context.Context, string, string, string) (domain.GitProviderConnection, error)
}
type Client struct {
	store    Store
	endpoint string
	http     *http.Client
	token    func(context.Context, string) (string, error)
}

func Open(endpoint, developmentHost string, cfg guardclient.Config, store Store) (*Client, error) {
	if endpoint == "" {
		return &Client{store: store}, nil
	}
	origin, host, err := servicehttp.ValidateEndpoint(endpoint, cfg.Development, developmentHost)
	if err != nil {
		return nil, err
	}
	httpClient, err := servicehttp.New(origin, cfg.Development, host)
	if err != nil {
		return nil, err
	}
	workload, err := identity.NewClient(identity.ClientConfig{Endpoint: cfg.IdentityEndpoint, ApplicationKey: "praxis-control", KeyID: cfg.WorkloadKeyID, PrivateKeyFile: cfg.WorkloadPrivateKeyFile, Development: cfg.Development, DevelopmentHost: cfg.DevelopmentIdentityHost})
	if err != nil {
		return nil, err
	}
	origin.Path = "/api/secret-service/v1/use"
	return &Client{store: store, endpoint: origin.String(), http: httpClient, token: func(ctx context.Context, tenant string) (string, error) {
		token, err := workload.Token(ctx, tenant, "praxis-secret", []identity.Grant{{Resource: "secret_value", Action: "use"}})
		now := time.Now()
		if err != nil || !token.ExpiresAt().After(now) || token.ExpiresAt().After(now.Add(5*time.Minute)) {
			return "", servicehttp.ErrUnavailable
		}
		return token.Bearer(), nil
	}}, nil
}

func (c *Client) Close() {
	if c.http != nil {
		c.http.CloseIdleConnections()
	}
}

func (c *Client) Load(ctx context.Context, tenant, user, id, revision string) (domain.GitProviderConnection, []byte, error) {
	var empty domain.GitProviderConnection
	if c == nil || user == "" {
		return empty, nil, servicehttp.ErrUnavailable
	}
	conn, err := c.store.DiscoveryConnection(ctx, tenant, id, revision)
	if err != nil || conn.Validate() != nil || !conn.Active || conn.TenantID != tenant || conn.ConnectionID != id || conn.Revision != revision {
		return empty, nil, domain.ErrConflict
	}
	if conn.Provider == domain.GitProviderPublic {
		return conn, nil, nil
	}
	if c.token == nil {
		return empty, nil, servicehttp.ErrUnavailable
	}
	bearer, err := c.token(ctx, tenant)
	if err != nil {
		return empty, nil, servicehttp.ErrUnavailable
	}
	digest := conn.DiscoveryRevision()
	body, err := json.Marshal(map[string]string{"user_id": user, "secret_id": conn.CredentialSecretID, "grant_id": conn.CredentialGrantID,
		"connection_key": id, "connection_revision": digest, "route_key": id, "route_revision": digest, "purpose": "git_discovery"})
	if err != nil {
		return empty, nil, servicehttp.ErrUnavailable
	}
	req, err := http.NewRequestWithContext(ctx, "POST", c.endpoint, bytes.NewReader(body))
	if err != nil {
		return empty, nil, servicehttp.ErrUnavailable
	}
	req.Header.Set("Authorization", "Bearer "+bearer)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/octet-stream")
	res, err := c.http.Do(req)
	if err != nil {
		return empty, nil, servicehttp.ErrUnavailable
	}
	defer res.Body.Close()
	if res.StatusCode != 200 || res.Header.Get("Content-Type") != "application/octet-stream" || res.Header.Get("Content-Encoding") != "" {
		return empty, nil, servicehttp.ErrUnavailable
	}
	value, err := io.ReadAll(io.LimitReader(res.Body, 4097))
	if err != nil || len(value) == 0 || len(value) > 4096 {
		clear(value)
		return empty, nil, servicehttp.ErrUnavailable
	}
	return conn, value, nil
}
