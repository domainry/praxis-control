package runtimeconnections

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/url"
	"time"
)

// Only a service-to-service response may supply the installation plan.
func (r *Registry) RuntimePlugins(ctx context.Context, tenant, user, workspace, runtime, ticket, endpoint string) (json.RawMessage, error) {
	conn, err := r.ResolveVerified(ctx, time.Now().UTC(), tenant, runtime)
	if err != nil || conn.UserID != user || conn.TenantID != tenant || conn.RuntimeID != runtime {
		return nil, ErrRuntimeRequestRejected
	}
	input := map[string]any{"workspace": workspace, "runtime": runtime}
	if ticket != "" {
		base, err := url.Parse(endpoint)
		if err != nil || base.Host == "" || base.User != nil || base.RawQuery != "" || base.Fragment != "" || (base.Scheme != "https" && endpoint != "http://plugins:31950") {
			return nil, ErrRuntimeRequestRejected
		}
		base.Path = "/internal/plugins/v1/redeem"
		data, _ := json.Marshal(map[string]string{"tenant": tenant, "user": user, "workspace": workspace, "runtime": runtime, "ticket": ticket})
		req, err := http.NewRequestWithContext(ctx, http.MethodPost, base.String(), bytes.NewReader(data))
		if err != nil {
			return nil, err
		}
		req.Header.Set("Content-Type", "application/json")
		client := &http.Client{Timeout: 8 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
		resp, err := client.Do(req)
		if err != nil {
			return nil, err
		}
		defer resp.Body.Close()
		payload, err := io.ReadAll(io.LimitReader(resp.Body, maximumRuntimeRequestBytes+1))
		if err != nil || resp.StatusCode != 200 || len(payload) > maximumRuntimeRequestBytes || !json.Valid(payload) {
			return nil, ErrRuntimeRequestRejected
		}
		input["plan"] = json.RawMessage(payload)
	}
	var result json.RawMessage
	_, err = r.runtimeControlRequest(ctx, conn, http.MethodPost, "/praxis/v1/runtime/plugins", input, 200, &result)
	return result, err
}

// ProjectTools returns only availability, never plugin configuration or model identifiers.
func (r *Registry) ProjectTools(ctx context.Context, tenant, user, ws, runtime string) (map[string]string, error) {
	ctx, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()
	conn, e := r.ResolveVerified(ctx, time.Now().UTC(), tenant, runtime)
	if e != nil || conn.UserID != user || conn.TenantID != tenant || conn.RuntimeID != runtime {
		return nil, ErrRuntimeRequestRejected
	}
	out := map[string]string{"agent": "unknown", "plugins": "unknown"}
	var catalog json.RawMessage
	status, e := r.runtimeRequest(ctx, conn, http.MethodGet, "/praxis/v1/workspaces/"+ws+"/coding-agent/models", nil, http.StatusOK, &catalog)
	var data struct {
		WorkspaceID string
		Models      []string
	}
	if status == 409 {
		out["agent"] = "disconnected"
	} else if e == nil && json.Unmarshal(catalog, &data) == nil && data.WorkspaceID == ws && data.Models != nil {
		out["agent"] = "empty"
		if len(data.Models) > 0 {
			out["agent"] = "available"
		}
	}
	raw, e := r.RuntimePlugins(ctx, tenant, user, ws, runtime, "", "")
	var report struct {
		Clients []struct {
			Available, Failed bool
			Installed         map[string]string
		}
	}
	if e == nil && json.Unmarshal(raw, &report) == nil && report.Clients != nil {
		out["plugins"] = "empty"
		for _, c := range report.Clients {
			if c.Failed {
				out["plugins"] = "failed"
				break
			}
			if c.Available && len(c.Installed) > 0 {
				out["plugins"] = "available"
			}
		}
	}
	return out, nil
}
