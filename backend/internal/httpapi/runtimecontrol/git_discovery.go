package runtimecontrol

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"net/netip"
	"net/url"
	"strconv"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type discoveryLoader func(context.Context, string, string, string, string) (domain.GitProviderConnection, []byte, error)
type syncInput struct {
	ExpectedSecret string `json:"expected_secret,omitempty"`
	ExpectedGrant  string `json:"expected_grant,omitempty"`
	ConnectionID   string `json:"connection_id"`
	Revision       string `json:"revision"`
	Page           int    `json:"page"`
}

type discoveryInput struct {
	Provider string `json:"provider"`
	Origin   string `json:"upstream_origin"`
	Token    string `json:"token"`
	Page     int    `json:"page"`
}
type discoveredRepository struct {
	Path          string `json:"path"`
	DefaultBranch string `json:"defaultBranch"`
	Private       bool   `json:"isPrivate"`
	Description   string `json:"description,omitempty"`
}
type discoveryResult struct {
	Items []discoveredRepository `json:"items"`
	More  bool                   `json:"more"`
}

func (handler *managementHandler) discoverGitRepositories(w http.ResponseWriter, r *http.Request) {
	policy := handler.policiesByID[policyGitDiscovery]
	if r.URL.Path == ManagementBasePath+"/git-repositories/sync" {
		policy = handler.policiesByID[policyGitSync]
	}
	principal, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok {
		handler.reject(w, r, policy, 401, "unauthorized", "principal_missing")
		return
	}
	if !handler.allowRate(w, r, policy, principal) {
		return
	}
	var input discoveryInput
	if policy.ID == policyGitSync {
		var saved syncInput
		if managementhttp.DecodeStrictJSON(r, policy.ManagementEndpointSecurityPolicy, &saved) != nil || saved.Page < 1 || saved.Page > 100000 || saved.ConnectionID == "" || saved.Revision == "" || (saved.ExpectedGrant == "") != (saved.ExpectedSecret == "") {
			handler.reject(w, r, policy, 400, "invalid_request", "request_body_invalid")
			return
		}
		if handler.gitDiscovery == nil {
			writeError(w, 503, "discovery_unavailable")
			return
		}
		conn, key, err := handler.gitDiscovery(r.Context(), principal.TenantID, principal.UserID, saved.ConnectionID, saved.Revision)
		defer clear(key)
		if err != nil || !conn.Active || conn.TenantID != principal.TenantID || conn.ConnectionID != saved.ConnectionID || conn.Revision != saved.Revision || (saved.ExpectedGrant != "" && (saved.ExpectedGrant != conn.CredentialGrantID || saved.ExpectedSecret != conn.CredentialSecretID)) || conn.Validate() != nil {
			writeError(w, 409, "connection_unavailable")
			return
		}
		input = discoveryInput{Provider: string(conn.Provider), Origin: conn.UpstreamOrigin, Token: string(key), Page: saved.Page}
	} else if managementhttp.DecodeStrictJSON(r, policy.ManagementEndpointSecurityPolicy, &input) != nil {
		handler.reject(w, r, policy, 400, "invalid_request", "request_body_invalid")
		return
	}
	transport := handler.discoveryTransport
	if transport == nil {
		transport = &http.Transport{DialContext: dialPublic, DisableKeepAlives: true, MaxResponseHeaderBytes: 64 << 10}
	}
	if policy.ID == policyGitSync && input.Provider == "public" {
		req, err := http.NewRequestWithContext(r.Context(), http.MethodHead, input.Origin+"/", nil)
		if err != nil || req.URL.Scheme != "https" || req.URL.User != nil {
			writeError(w, 400, "invalid_request")
			return
		}
		client := http.Client{Transport: transport, Timeout: 12 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
		res, err := client.Do(req)
		if err != nil {
			writeError(w, 502, "git_discovery_failed")
			return
		}
		defer res.Body.Close()
		if res.StatusCode >= 500 {
			writeError(w, 502, "git_discovery_failed")
			return
		}
		writeJSON(w, 200, discoveryResult{Items: []discoveredRepository{}})
		return
	}
	result, status := discoverPage(r.Context(), input, transport)
	w.Header().Set("Cache-Control", "no-store")
	switch status {
	case 200:
		writeJSON(w, status, result)
	case 400:
		handler.reject(w, r, policy, 400, "invalid_request", "request_body_invalid")
	case 422:
		writeError(w, status, "git_credentials_rejected")
	default:
		writeError(w, 502, "git_discovery_failed")
	}
}

// Resolve once, then dial the checked address directly. TLS still verifies the original hostname.
func dialPublic(ctx context.Context, network, address string) (net.Conn, error) {
	host, port, err := net.SplitHostPort(address)
	if err != nil || port != "443" {
		return nil, errors.New("invalid discovery destination")
	}
	ips, err := net.DefaultResolver.LookupNetIP(ctx, "ip", host)
	if err != nil {
		return nil, err
	}
	var d net.Dialer
	for _, ip := range ips {
		ip = ip.Unmap()
		if !publicIP(ip) {
			continue
		}
		conn, err := d.DialContext(ctx, network, net.JoinHostPort(ip.String(), port))
		if err == nil {
			return conn, nil
		}
	}
	return nil, errors.New("unavailable discovery destination")
}

func publicIP(ip netip.Addr) bool {
	if !ip.IsGlobalUnicast() || ip.IsPrivate() || ip.Zone() != "" {
		return false
	}
	if ip.Is6() && !netip.MustParsePrefix("2000::/3").Contains(ip) {
		return false
	}
	for _, cidr := range []string{"0.0.0.0/8", "100.64.0.0/10", "168.63.129.16/32", "169.254.0.0/16", "192.0.0.0/24", "192.0.2.0/24", "198.18.0.0/15", "198.51.100.0/24", "203.0.113.0/24", "240.0.0.0/4", "2001::/23", "2001:db8::/32", "2002::/16"} {
		if netip.MustParsePrefix(cidr).Contains(ip) {
			return false
		}
	}
	return true
}

func discoverPage(ctx context.Context, in discoveryInput, transport http.RoundTripper) (out discoveryResult, status int) {
	u, err := url.Parse(in.Origin)
	if err != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil || u.Path != "" || u.RawQuery != "" || u.Fragment != "" || in.Origin != "https://"+u.Host || (u.Port() != "" && u.Port() != "443") || in.Page < 1 || in.Page > 100000 || len(in.Token) < 1 || len(in.Token) > 4096 || strings.ContainsAny(in.Token, " \r\n\t") {
		return out, 400
	}
	q := url.Values{"page": {strconv.Itoa(in.Page)}, "per_page": {"100"}}
	header, value := "Authorization", "Bearer "+in.Token
	switch in.Provider {
	case "github":
		u.Path = "/api/v3/user/repos"
		if strings.EqualFold(u.Hostname(), "github.com") {
			u.Host = "api.github.com"
			u.Path = "/user/repos"
		}
		q.Set("sort", "full_name")
	case "gitlab":
		u.Path = "/api/v4/projects"
		q.Set("membership", "true")
		q.Set("order_by", "id")
		header, value = "PRIVATE-TOKEN", in.Token
	case "gitea":
		u.Path = "/api/v1/user/repos"
		q.Del("per_page")
		q.Set("limit", "100")
		value = "token " + in.Token
	default:
		return out, 400
	}
	u.RawQuery = q.Encode()
	client := http.Client{Transport: transport, Timeout: 12 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, u.String(), nil)
	if err != nil {
		return out, 400
	}
	req.Header.Set(header, value)
	req.Header.Set("Accept", "application/json")
	resp, err := client.Do(req)
	if err != nil {
		return out, 502
	}
	defer resp.Body.Close()
	if resp.StatusCode == 401 || resp.StatusCode == 403 {
		return out, 422
	}
	if resp.StatusCode != 200 {
		return out, 502
	}
	const limit = 4 << 20
	data, err := io.ReadAll(io.LimitReader(resp.Body, limit+1))
	var rows []struct {
		Name        string `json:"full_name"`
		Namespace   string `json:"path_with_namespace"`
		Branch      string `json:"default_branch"`
		Visibility  string `json:"visibility"`
		Private     bool   `json:"private"`
		Description string `json:"description"`
	}
	if err != nil || len(data) > limit || json.Unmarshal(data, &rows) != nil || rows == nil || len(rows) > 100 {
		return out, 502
	}
	out.Items = make([]discoveredRepository, 0, len(rows))
	for _, row := range rows {
		if in.Provider == "gitlab" {
			row.Name = row.Namespace
			row.Private = row.Visibility != "public"
		}
		if row.Name == "" || len(row.Name) > 512 || len(row.Branch) > 255 || strings.Contains(row.Name+row.Branch+row.Description, in.Token) {
			return discoveryResult{}, 502
		}
		out.Items = append(out.Items, discoveredRepository{row.Name, row.Branch, row.Private, row.Description})
	}
	// Never follow provider-supplied URLs. A smaller server page limit may omit Link.
	out.More = len(rows) > 0
	if link := resp.Header.Get("Link"); link != "" {
		out.More = strings.Contains(link, `rel="next"`)
	}
	if next, ok := resp.Header["X-Next-Page"]; ok {
		out.More = len(next) > 0 && next[0] != ""
	}
	return out, 200
}
