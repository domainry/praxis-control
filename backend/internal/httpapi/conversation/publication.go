package conversation

import (
	"context"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"net/http"
	"time"
)

type Publisher func(context.Context, gov.RunSource, gov.PublicationInput) (gov.PublicationView, error)

func (h *handler) publication(w http.ResponseWriter, r *http.Request) {
	var input gov.PublicationInput
	run := r.PathValue("run_id")
	if !validIdentifier(run) || decodeRequest(w, r, &input) != nil || len(input.Paths) > 100 {
		writeError(w, 400, "invalid_request", false)
		return
	}
	if h.publish == nil {
		writeError(w, 503, "publication_disabled", false)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 90*time.Second)
	defer cancel()
	c, err := h.resolveContext(ctx, r)
	if err != nil {
		writeError(w, 403, "publication_denied", false)
		return
	}
	result, err := h.publish(ctx, gov.RunSource{Tenant: c.TenantID, User: c.UserID, Runtime: c.RuntimeID, Workspace: c.WorkspaceID, Session: c.SessionID, Run: run}, input)
	if err != nil {
		status, code := 403, "publication_denied"
		if err == gov.ErrStale {
			status, code = 409, "publication_stale"
		}
		if err == gov.ErrInvalid {
			status, code = 400, "invalid_publication"
		}
		writeError(w, status, code, false)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, 200, result)
}
