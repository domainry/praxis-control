package runtimecontrol

import (
	"context"
	"encoding/json"
	"net/http"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type PluginRequest struct {
	Workspace string `json:"workspace"`
	Runtime   string `json:"runtime"`
	Ticket    string `json:"ticket,omitempty"`
}

type PluginOperation func(context.Context, string, string, PluginRequest) (json.RawMessage, error)

func (h *workspaceHandler) plugins(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	var in PluginRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if !ok || p.Workload != nil || p.TenantID == "" || p.UserID == "" {
		writeError(w, 403, "forbidden")
		return
	}
	if dec.Decode(&in) != nil || dec.InputOffset() != r.ContentLength || domain.WorkspaceID(in.Workspace).Validate() != nil || in.Runtime == "" || len(in.Runtime) > 128 || (in.Ticket != "" && len(in.Ticket) != 64) {
		writeError(w, 400, "invalid_request")
		return
	}
	if h.operations.Plugins == nil {
		writeError(w, 503, "runtime_unavailable")
		return
	}
	out, err := h.operations.Plugins(r.Context(), p.TenantID, p.UserID, in)
	if err != nil {
		writeError(w, 503, "runtime_plugins_unavailable")
		return
	}
	writeJSON(w, 200, out)
}
