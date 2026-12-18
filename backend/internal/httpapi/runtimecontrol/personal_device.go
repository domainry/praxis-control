package runtimecontrol

import (
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/gorilla/websocket"
)

type issuePersonalDeviceGrantRequest struct {
	DeviceID              string   `json:"deviceId"`
	DeviceOS              string   `json:"deviceOs,omitempty"`
	BoundProjectPaths     []string `json:"boundProjectPaths,omitempty"`
	AuthorizedModelRoutes []string `json:"authorizedModelRoutes,omitempty"`
	ApprovedPlugins       []string `json:"approvedPlugins,omitempty"`
	RequireToolApproval   bool     `json:"requireToolApproval,omitempty"`
	TTLSeconds            int64    `json:"ttlSeconds,omitempty"`
}

type verifyPersonalDeviceGrantRequest struct {
	GrantID     string `json:"grantId"`
	DeviceID    string `json:"deviceId"`
	ProjectPath string `json:"projectPath,omitempty"`
	ModelRoute  string `json:"modelRoute,omitempty"`
}

type revokePersonalDeviceGrantRequest struct {
	GrantID string `json:"grantId"`
	Reason  string `json:"reason,omitempty"`
}

type attachPersonalDeviceSessionRequest struct {
	SessionID string `json:"sessionId"`
	RuntimeID string `json:"runtimeId,omitempty"`
	GrantID   string `json:"grantId"`
	DeviceID  string `json:"deviceId"`
	OpenNew   bool   `json:"openNew,omitempty"`
}

func localExecutionAllowed() bool {
	return !strings.EqualFold(strings.TrimSpace(os.Getenv("PRAXIS_ALLOW_LOCAL_EXECUTION")), "false")
}

func (h *workspaceHandler) issuePersonalDeviceGrant(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.Workload != nil || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	if !localExecutionAllowed() {
		writeError(w, http.StatusForbidden, "local_execution_disabled")
		return
	}
	var in issuePersonalDeviceGrantRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.DeviceID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	var ttl time.Duration
	if in.TTLSeconds > 0 {
		ttl = time.Duration(in.TTLSeconds) * time.Second
	}
	grant, err := h.personalDevices.Issue(domain.PersonalDeviceGrantRequest{
		TenantID:              p.TenantID,
		UserID:                p.UserID,
		DeviceID:              in.DeviceID,
		DeviceOS:              in.DeviceOS,
		BoundProjectPaths:     in.BoundProjectPaths,
		AuthorizedModelRoutes: in.AuthorizedModelRoutes,
		ApprovedPlugins:       in.ApprovedPlugins,
		RequireToolApproval:   in.RequireToolApproval,
		TTL:                   ttl,
	}, h.clock.Now())
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid_grant_request")
		return
	}
	writeJSON(w, http.StatusOK, grant)
}

func (h *workspaceHandler) verifyPersonalDeviceGrant(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.Workload != nil || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	if !localExecutionAllowed() {
		writeError(w, http.StatusForbidden, "local_execution_disabled")
		return
	}
	var in verifyPersonalDeviceGrantRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.GrantID == "" || in.DeviceID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	grant, err := h.personalDevices.VerifyTaskAdmission(
		in.GrantID, p.TenantID, p.UserID, in.DeviceID, in.ProjectPath, in.ModelRoute, h.clock.Now(),
	)
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrDeviceGrantRevoked):
			writeError(w, http.StatusForbidden, "device_grant_revoked")
		case errors.Is(err, domain.ErrDeviceGrantExpired):
			writeError(w, http.StatusForbidden, "device_grant_expired")
		case errors.Is(err, domain.ErrDeviceRouteNotAllowed):
			writeError(w, http.StatusForbidden, "model_route_not_authorized")
		case errors.Is(err, domain.ErrDeviceProjectNotBound):
			writeError(w, http.StatusForbidden, "project_not_bound")
		default:
			writeError(w, http.StatusForbidden, "device_grant_invalid")
		}
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"authorized": true, "grant": grant})
}

func (h *workspaceHandler) revokePersonalDeviceGrant(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.Workload != nil || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var in revokePersonalDeviceGrantRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.GrantID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := h.deviceHandoffs.DisconnectOnRevoke(in.GrantID, in.Reason, h.clock.Now()); err != nil {
		writeError(w, http.StatusNotFound, "device_grant_not_found")
		return
	}
	closedWS := h.wsHub.DisconnectByGrant(in.GrantID)
	writeJSON(w, http.StatusOK, map[string]any{"revoked": true, "grantId": in.GrantID, "disconnectedSockets": closedWS})
}

type renewPersonalDeviceGrantRequest struct {
	GrantID    string `json:"grantId"`
	DeviceID   string `json:"deviceId"`
	TTLSeconds int64  `json:"ttlSeconds,omitempty"`
}

func (h *workspaceHandler) renewPersonalDeviceGrant(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.Workload != nil || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	if !localExecutionAllowed() {
		writeError(w, http.StatusForbidden, "local_execution_disabled")
		return
	}
	var in renewPersonalDeviceGrantRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.GrantID == "" || in.DeviceID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	var ttl time.Duration
	if in.TTLSeconds > 0 {
		ttl = time.Duration(in.TTLSeconds) * time.Second
	}
	grant, err := h.personalDevices.Renew(in.GrantID, p.TenantID, p.UserID, in.DeviceID, ttl, h.clock.Now())
	if err != nil {
		writeError(w, http.StatusForbidden, "device_grant_renew_denied")
		return
	}
	writeJSON(w, http.StatusOK, grant)
}

func (h *workspaceHandler) servePersonalDeviceWS(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.Workload != nil || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	if !localExecutionAllowed() {
		writeError(w, http.StatusForbidden, "local_execution_disabled")
		return
	}
	sessionID := r.PathValue("sessionId")
	grantID := r.PathValue("grantId")
	deviceID := r.PathValue("deviceId")
	if sessionID == "" || grantID == "" || deviceID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if _, err := h.personalDevices.VerifyTaskAdmission(grantID, p.TenantID, p.UserID, deviceID, "", "", h.clock.Now()); err != nil {
		writeError(w, http.StatusForbidden, "device_grant_invalid")
		return
	}
	ws, err := h.wsHub.upgrader.Upgrade(w, r, nil)
	if err != nil {
		return
	}
	conn := &deviceWSConn{
		hub:       h.wsHub,
		conn:      ws,
		tenantID:  p.TenantID,
		userID:    p.UserID,
		sessionID: sessionID,
		grantID:   grantID,
		deviceID:  deviceID,
		send:      make(chan []byte, wsSendBufferSize),
		done:      make(chan struct{}),
	}
	if !h.wsHub.register(conn) {
		conn.closeWithReason(websocket.CloseTryAgainLater, "connection_limit_exceeded")
		return
	}
	go conn.writePump()
	conn.readPump()
}

func (h *workspaceHandler) attachPersonalDeviceSession(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.Workload != nil || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	if !localExecutionAllowed() {
		writeError(w, http.StatusForbidden, "local_execution_disabled")
		return
	}
	var in attachPersonalDeviceSessionRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.SessionID == "" || in.GrantID == "" || in.DeviceID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if in.OpenNew {
		if err := h.deviceHandoffs.OpenSession(in.SessionID, p.TenantID, p.UserID, in.RuntimeID); err != nil {
			writeError(w, http.StatusBadRequest, "invalid_session")
			return
		}
	}
	if err := h.deviceHandoffs.AttachDevice(in.SessionID, in.GrantID, p.TenantID, p.UserID, in.DeviceID, h.clock.Now()); err != nil {
		writeError(w, http.StatusForbidden, "session_attach_denied")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"attached": true, "sessionId": in.SessionID, "deviceId": in.DeviceID})
}

// executionPlacement returns the enterprise-authorized execution location (local vs cloud)
// so Client follows Control policy rather than letting stale local preferences override it (B01/C01).
func (h *workspaceHandler) executionPlacement(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.Workload != nil || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	requested := domain.WorkspaceID(r.PathValue("workspaceId"))
	if requested != "" && requested.Validate() != nil {
		writeError(w, http.StatusBadRequest, "invalid_workspace")
		return
	}
	target, err := h.operations.Placement(r.Context(), p.TenantID, p.UserID, requested, h.clock.Now())
	if errors.Is(err, domain.ErrProjectDenied) || errors.Is(err, domain.ErrNotFound) {
		writeError(w, http.StatusForbidden, "workspace_unavailable")
		return
	}
	if err != nil || (requested != "" && target.WorkspaceID != requested) {
		writeError(w, http.StatusServiceUnavailable, "placement_unavailable")
		return
	}
	hasCloud := target.State != ""
	allowLocal := localExecutionAllowed()
	mode := "cloud"
	reason := "企业已分配云端开发资源，默认进入云端工作区"
	switch target.State {
	case "unavailable":
		reason = "云端开发机暂不可用，请联系管理员"
	case "sleeping":
		reason = "云端开发机正在休眠，使用时需唤醒"
	case "starting":
		reason = "云端工作区正在启动"
	case "stopping":
		reason = "云端工作区正在停止"
	}
	if !hasCloud {
		if allowLocal {
			mode = "local"
			reason = "当前企业未分配云端开发机，已按企业策略引导使用本机开发"
		} else {
			mode = "blocked"
			reason = "当前企业未分配云端开发机且策略禁止本机执行，请向管理员申请云端开发资源"
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"workspaceId":     target.WorkspaceID,
		"cloudState":      target.State,
		"mode":            mode,
		"allowLocal":      allowLocal,
		"hasCloudRuntime": hasCloud,
		"reason":          reason,
	})
}
