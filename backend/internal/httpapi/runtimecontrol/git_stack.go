package runtimecontrol

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type stackLoader func(context.Context, string, string, string) (domain.RepositoryBinding, domain.GitProviderConnection, error)
type stackResult struct {
	Profile string   `json:"profile"`
	Files   []string `json:"files"`
	Partial bool     `json:"partial"`
}
type treeEntry struct{ Path, Type string }

func (h *managementHandler) repositoryStack(w http.ResponseWriter, r *http.Request) {
	p := h.policiesByID[policyGitStack]
	actor, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || !actor.HasPermission(PermissionRepositoryRead) {
		h.reject(w, r, p, 403, "forbidden", "permission_denied")
		return
	}
	if !h.allowRate(w, r, p, actor) {
		return
	}
	var input struct {
		ID string `json:"repository_binding_id"`
	}
	if managementhttp.DecodeStrictJSON(r, p.ManagementEndpointSecurityPolicy, &input) != nil || input.ID == "" {
		h.reject(w, r, p, 400, "invalid_request", "request_body_invalid")
		return
	}
	if h.stackBinding == nil {
		writeError(w, 503, "discovery_unavailable")
		return
	}
	b, c, err := h.stackBinding(r.Context(), actor.TenantID, actor.UserID, input.ID)
	switch {
	case errors.Is(err, domain.ErrProjectDenied):
		h.reject(w, r, p, http.StatusForbidden, "repository_access_denied", "project_denied")
		return
	case err != nil && !errors.Is(err, domain.ErrConflict) && !errors.Is(err, domain.ErrNotFound) && !errors.Is(err, domain.ErrInvalid):
		writeError(w, http.StatusServiceUnavailable, "discovery_unavailable")
		return
	}
	if err != nil || !b.Active || !c.Active || b.RepositoryBindingID != input.ID || b.TenantID != actor.TenantID || b.Validate() != nil || c.Validate() != nil || !b.MatchesCredentials(c) {
		writeError(w, 409, "connection_unavailable")
		return
	}
	var key []byte
	if c.Provider != domain.GitProviderPublic {
		if h.gitDiscovery == nil {
			writeError(w, 503, "discovery_unavailable")
			return
		}
		var verified domain.GitProviderConnection
		verified, key, err = h.gitDiscovery(r.Context(), actor.TenantID, actor.UserID, c.ConnectionID, c.Revision)
		defer clear(key)
		if err != nil || verified != c || len(key) == 0 {
			writeError(w, 409, "connection_unavailable")
			return
		}
	}
	transport := h.discoveryTransport
	if transport == nil {
		transport = &http.Transport{DialContext: dialPublic, DisableKeepAlives: true, MaxResponseHeaderBytes: 64 << 10}
	}
	result, err := inspectTree(r.Context(), b, c, string(key), transport)
	w.Header().Set("Cache-Control", "no-store")
	if err != nil {
		writeError(w, 502, "git_discovery_failed")
		return
	}
	writeJSON(w, 200, result)
}

func inspectTree(ctx context.Context, b domain.RepositoryBinding, c domain.GitProviderConnection, key string, transport http.RoundTripper) (stackResult, error) {
	var out stackResult
	u, err := url.Parse(c.UpstreamOrigin)
	if err != nil || u.Scheme != "https" || u.Hostname() == "" || c.UpstreamOrigin != "https://"+u.Host || u.Port() != "" && u.Port() != "443" || !b.HasValidRepositoryConfig() {
		return out, domain.ErrInvalid
	}
	provider := string(c.Provider)
	if provider == "public" {
		key = ""
		switch u.Hostname() {
		case "github.com":
			provider = "github"
		case "gitlab.com":
			provider = "gitlab"
		default:
			return out, domain.ErrInvalid
		}
	}
	path := strings.TrimSuffix(b.RepositoryPath, ".git")
	branch := b.DefaultBranch
	if branch == "" {
		branch = "HEAD"
	}
	if branch == "." || branch == ".." || path == "" || strings.HasSuffix(path, "/") || strings.HasSuffix(path, "/.") || strings.HasSuffix(path, "/..") {
		return out, domain.ErrInvalid
	}
	parts := strings.Split(path, "/")
	for i, s := range parts {
		parts[i] = url.PathEscape(s)
	}
	endpoint := "/repos/" + strings.Join(parts, "/") + "/git/trees/" + url.PathEscape(branch)
	q := url.Values{"recursive": {"1"}}
	header, value := "Authorization", "Bearer "+key
	switch provider {
	case "github":
		if u.Hostname() == "github.com" {
			u.Host = "api.github.com"
		} else {
			endpoint = "/api/v3" + endpoint
		}
	case "gitlab":
		endpoint = "/api/v4/projects/" + url.PathEscape(path) + "/repository/tree"
		q.Set("ref", branch)
		q.Set("recursive", "true")
		q.Set("per_page", "100")
		header, value = "PRIVATE-TOKEN", key
	case "gitea":
		endpoint = "/api/v1" + endpoint
		q.Set("recursive", "true")
		q.Set("per_page", "100")
		value = "token " + key
	default:
		return out, domain.ErrInvalid
	}
	ctx, cancel := context.WithTimeout(ctx, 12*time.Second)
	defer cancel()
	client := http.Client{Transport: transport, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	files := map[string]bool{}
	for page := 1; page <= 10; page++ {
		if provider != "github" {
			q.Set("page", strconv.Itoa(page))
		}
		req, err := http.NewRequestWithContext(ctx, "GET", u.String()+endpoint+"?"+q.Encode(), nil)
		if err != nil {
			return out, err
		}
		if key != "" {
			req.Header.Set(header, value)
		}
		req.Header.Set("Accept", "application/json")
		rows, more, err := treePage(&client, req, provider)
		if err != nil {
			return out, err
		}
		for _, row := range rows {
			if row.Type != "blob" {
				continue
			}
			parts := strings.Split(row.Path, "/")
			ignore := false
			for _, dir := range parts[:len(parts)-1] {
				switch dir {
				case "vendor", "node_modules", "fixtures", "testdata", "dist", "build", "venv", "examples":
					ignore = true
				}
				if strings.HasPrefix(dir, ".") {
					ignore = true
				}
			}
			if ignore {
				continue
			}
			name := parts[len(parts)-1]
			switch name {
			case "package.json", "tsconfig.json", "pyproject.toml", "requirements.txt", "Pipfile", "setup.py", "go.mod":
				files[name] = true
			}
		}
		out.Partial = more
		if !more || provider == "github" {
			break
		}
	}
	out.Files = []string{}
	for name := range files {
		out.Files = append(out.Files, name)
	}
	sort.Strings(out.Files)
	node := files["package.json"] || files["tsconfig.json"]
	python := files["pyproject.toml"] || files["requirements.txt"] || files["Pipfile"] || files["setup.py"]
	switch {
	case node && (python || files["go.mod"]):
		out.Profile = "fullstack"
	case node:
		out.Profile = "nodejs"
	case files["go.mod"]:
		out.Profile = "go"
	case python:
		out.Profile = "python"
	}
	return out, nil
}

func treePage(client *http.Client, req *http.Request, provider string) ([]treeEntry, bool, error) {
	res, err := client.Do(req)
	if err != nil {
		return nil, false, err
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return nil, false, errors.New("repository tree unavailable")
	}
	const limit = 4 << 20
	data, err := io.ReadAll(io.LimitReader(res.Body, limit+1))
	if err != nil || len(data) > limit {
		return nil, false, domain.ErrInvalid
	}
	var body struct {
		Tree      []treeEntry
		Truncated bool
	}
	if provider == "gitlab" {
		err = json.Unmarshal(data, &body.Tree)
		body.Truncated = res.Header.Get("X-Next-Page") != "" || strings.Contains(res.Header.Get("Link"), "rel=\"next\"")
	} else {
		err = json.Unmarshal(data, &body)
	}
	return body.Tree, body.Truncated, err
}
