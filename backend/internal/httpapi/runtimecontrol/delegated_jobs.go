package runtimecontrol

import (
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

type createDelegatedJobHTTPRequest struct {
	ProjectID         string `json:"projectId"`
	WorkspaceID       string `json:"workspaceId,omitempty"`
	TargetEnvironment string `json:"targetEnvironment,omitempty"` // "auto" | "cloud" | "personal_device"
	TargetCLI         string `json:"targetCli"`
	ModelRoute        string `json:"modelRoute,omitempty"`
	Prompt            string `json:"prompt"`
	ParentJobID       string `json:"parentJobId,omitempty"`
	CallerAgentID     string `json:"callerAgentId,omitempty"`
	IdempotencyKey    string `json:"idempotencyKey"`
	DeadlineSecs      int64  `json:"deadlineSeconds,omitempty"`
	EstimatedCents    uint64 `json:"estimatedCents,omitempty"`
	// Forbidden fields explicitly decoded so J01 rejects them if supplied by caller.
	LocalPath      string `json:"localPath,omitempty"`
	ExecutablePath string `json:"executablePath,omitempty"`
	RawToken       string `json:"token,omitempty"`
	GatewayURL     string `json:"gatewayUrl,omitempty"`
}

type cancelDelegatedJobHTTPRequest struct {
	Reason string `json:"reason,omitempty"`
}

type pollDelegatedJobHTTPRequest struct {
	ExecutorID         string   `json:"executorId"`
	AuthorizedProjects []string `json:"authorizedProjects,omitempty"`
	WaitSeconds        int64    `json:"waitSeconds,omitempty"`
}

type requestApprovalHTTPRequest struct {
	Action       string `json:"action"`
	ParamsDigest string `json:"paramsDigest"`
	TTLSeconds   int64  `json:"ttlSeconds,omitempty"`
}

type approveDelegatedJobHTTPRequest struct {
	ApprovalID   string `json:"approvalId"`
	ParamsDigest string `json:"paramsDigest"`
	Approve      bool   `json:"approve"`
}

type completeDelegatedJobHTTPRequest struct {
	ExecutorID      string                        `json:"executorId,omitempty"`
	LeaseRevision   uint64                        `json:"leaseRevision"`
	RedactedSummary string                        `json:"redactedSummary"`
	Artifacts       []domain.DelegatedArtifactRef `json:"artifacts,omitempty"`
}

type failDelegatedJobHTTPRequest struct {
	ExecutorID    string `json:"executorId,omitempty"`
	LeaseRevision uint64 `json:"leaseRevision"`
	Reason        string `json:"reason"`
}

type grantArtifactReaderHTTPRequest struct {
	ReaderID string `json:"readerId"`
}

func principalHasPermission(p identitysdk.Principal, perm string) bool {
	if p.HasPermission(perm) {
		return true
	}
	return false
}

func resolveCallerID(p identitysdk.Principal, explicit string) string {
	if p.Workload != nil && strings.TrimSpace(p.Workload.WorkflowKey) != "" {
		return strings.TrimSpace(p.Workload.WorkflowKey)
	}
	if strings.TrimSpace(explicit) != "" {
		return strings.TrimSpace(explicit)
	}
	return p.UserID
}

func enterpriseAllowedRoutes() []string {
	raw := strings.TrimSpace(os.Getenv("PRAXIS_DELEGATED_ALLOWED_ROUTES"))
	if raw == "" {
		return []string{"gpt-5", "gpt-5-codex", "claude-sonnet"}
	}
	parts := strings.Split(raw, ",")
	var out []string
	for _, s := range parts {
		if trimmed := strings.TrimSpace(s); trimmed != "" {
			out = append(out, trimmed)
		}
	}
	return out
}

func enterpriseRequireApprovalDefault() bool {
	return !strings.EqualFold(strings.TrimSpace(os.Getenv("PRAXIS_DELEGATED_REQUIRE_APPROVAL")), "false")
}

func (h *workspaceHandler) createDelegatedJob(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var in createDelegatedJobHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	now := h.clock.Now()
	deadline := now.Add(30 * time.Minute)
	if in.DeadlineSecs > 0 {
		deadline = now.Add(time.Duration(in.DeadlineSecs) * time.Second)
	}
	estimatedCents := in.EstimatedCents
	if estimatedCents == 0 {
		estimatedCents = 100
	}

	// J02: Compute strict permission intersection across caller, member, and enterprise policy.
	// Workspace start/stop permissions alone cannot execute delegated code; explicit execute permission is required.
	canExec := principalHasPermission(p, PermissionWorkspaceExecute)
	allowedRoutes := enterpriseAllowedRoutes()
	callerSlice := domain.PermissionSlice{
		CanExecuteCode:     canExec,
		CanReadResults:     principalHasPermission(p, PermissionWorkspaceRead),
		AllowedCLIs:        []string{"codex"},
		AllowedModelRoutes: allowedRoutes,
		AllowedTools:       []string{"edit", "test"},
		RequireApproval:    false,
	}
	enterpriseSlice := domain.PermissionSlice{
		CanExecuteCode:     true,
		CanReadResults:     true,
		AllowedCLIs:        []string{"codex"},
		AllowedModelRoutes: allowedRoutes,
		AllowedTools:       []string{"edit", "test"},
		RequireApproval:    enterpriseRequireApprovalDefault(),
	}
	eff := domain.ComputeEffectiveDelegationPolicy(callerSlice, enterpriseSlice)
	callerAgentID := resolveCallerID(p, in.CallerAgentID)

	// J04/B09b: Guard content admission — reject prompts containing raw leaked secrets/credentials.
	if findings := domain.ScanAndRedactSecrets(in.Prompt); len(findings) > 0 {
		writeError(w, http.StatusForbidden, "guard_admission_denied")
		return
	}

	workspaceID := strings.TrimSpace(in.WorkspaceID)
	executionTargetID := "auto"
	if strings.EqualFold(strings.TrimSpace(in.TargetEnvironment), "cloud") {
		// J04: Resolve real cloud node/workspace and wake on demand without requiring Client online.
		nodes, nodeErr := h.operations.Nodes(r.Context(), p.TenantID, p.UserID)
		if nodeErr != nil || len(nodes.Items) == 0 {
			writeError(w, http.StatusServiceUnavailable, "cloud_workspace_unavailable")
			return
		}
		executionTargetID = string(nodes.Items[0].NodeID)
		if workspaceID == "" {
			workspaceID = "ws-" + in.ProjectID
		}
		wakeCmd := protocol.NewGetWorkspaceCommand(protocol.GetWorkspaceRequest{
			WorkspaceID: protocol.WorkspaceID(workspaceID),
		})
		if _, wakeErr := h.operations.Execute(r.Context(), p.TenantID, p.UserID, wakeCmd, now); wakeErr != nil {
			writeError(w, http.StatusServiceUnavailable, "cloud_workspace_wake_failed")
			return
		}
	}
	if workspaceID == "" {
		workspaceID = "ws-" + in.ProjectID
	}

	job, err := h.delegatedJobs.Create(domain.CreateDelegatedJobInput{
		TenantID:           p.TenantID,
		CallerAgentID:      callerAgentID,
		AuthorizingUserID:  p.UserID,
		WorkspaceID:        workspaceID,
		ExecutionTargetID:  executionTargetID,
		EffectivePolicy:    eff,
		CliSupportsApprove: true,
		ProjectID:          in.ProjectID,
		TargetCLI:          in.TargetCLI,
		ModelRoute:         in.ModelRoute,
		Prompt:             in.Prompt,
		ParentJobID:        in.ParentJobID,
		IdempotencyKey:     in.IdempotencyKey,
		Deadline:           deadline,
		EstimatedCents:     estimatedCents,
		LocalPath:          in.LocalPath,
		ExecutablePath:     in.ExecutablePath,
		RawToken:           in.RawToken,
		GatewayURL:         in.GatewayURL,
	}, now)
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrForbiddenCallerInput):
			writeError(w, http.StatusBadRequest, "forbidden_caller_input")
		case errors.Is(err, domain.ErrDelegationUnauthorized):
			writeError(w, http.StatusForbidden, "delegation_unauthorized")
		case errors.Is(err, domain.ErrIdempotencyConflict):
			writeError(w, http.StatusConflict, "idempotency_conflict")
		case errors.Is(err, domain.ErrDelegationCycle), errors.Is(err, domain.ErrDelegationLimitHit), errors.Is(err, domain.ErrParentCancelled):
			writeError(w, http.StatusUnprocessableEntity, "delegation_policy_rejected")
		default:
			writeError(w, http.StatusBadRequest, "invalid_request")
		}
		return
	}
	writeJSON(w, http.StatusAccepted, job)
}

func canReadDelegatedJob(p identitysdk.Principal, job domain.DelegatedCodingJob) bool {
	if job.TenantID != p.TenantID {
		return false
	}
	caller := resolveCallerID(p, "")
	return p.UserID == job.AuthorizingUserID || caller == job.CallerAgentID
}

func (h *workspaceHandler) listDelegatedJobs(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	jobs := h.delegatedJobs.ListForUser(p.TenantID, p.UserID)
	if jobs == nil {
		jobs = []domain.DelegatedCodingJob{}
	}
	writeJSON(w, http.StatusOK, map[string]any{"jobs": jobs})
}

func (h *workspaceHandler) getDelegatedJob(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || !canReadDelegatedJob(p, job) {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	writeJSON(w, http.StatusOK, job)
}

func (h *workspaceHandler) listDelegatedJobEvents(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || !canReadDelegatedJob(p, job) {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	afterSeq, _ := strconv.ParseUint(r.PathValue("afterSeq"), 10, 64)
	events, err := h.delegatedJobs.ListEventsAfter(job.JobID, afterSeq)
	if err != nil {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"jobId": job.JobID, "events": events})
}

func (h *workspaceHandler) cancelDelegatedJob(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || !canReadDelegatedJob(p, job) {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	var in cancelDelegatedJobHTTPRequest
	_ = json.NewDecoder(r.Body).Decode(&in)
	if in.Reason == "" {
		in.Reason = "cancelled_by_caller"
	}
	cancelled, err := h.delegatedJobs.Cancel(job.JobID, in.Reason, h.clock.Now())
	if err != nil {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"cancelledJobIds": cancelled})
}

func (h *workspaceHandler) pollDelegatedJob(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var in pollDelegatedJobHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.ExecutorID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	wait := 20 * time.Second
	if in.WaitSeconds > 0 {
		wait = time.Duration(in.WaitSeconds) * time.Second
	}
	job, found, err := h.delegatedJobs.PollNextForExecutor(
		r.Context(), p.TenantID, p.UserID, in.ExecutorID, in.AuthorizedProjects, wait, h.clock.Now,
	)
	if err != nil {
		writeError(w, http.StatusRequestTimeout, "poll_interrupted")
		return
	}
	if !found {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	writeJSON(w, http.StatusOK, job)
}

func (h *workspaceHandler) requestDelegatedJobApproval(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || !canReadDelegatedJob(p, job) {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	var in requestApprovalHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || strings.TrimSpace(in.Action) == "" || strings.TrimSpace(in.ParamsDigest) == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	ttl := 10 * time.Minute
	if in.TTLSeconds > 0 {
		ttl = time.Duration(in.TTLSeconds) * time.Second
	}
	binding, err := h.delegatedJobs.RequestApproval(job.JobID, in.Action, in.ParamsDigest, ttl, h.clock.Now())
	if err != nil {
		writeError(w, http.StatusConflict, "approval_request_failed")
		return
	}
	writeJSON(w, http.StatusOK, binding)
}

func (h *workspaceHandler) approveDelegatedJob(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || job.TenantID != p.TenantID {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	var in approveDelegatedJobHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.ApprovalID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := h.delegatedJobs.ResolveApproval(job.JobID, in.ApprovalID, p.UserID, in.ParamsDigest, in.Approve, h.clock.Now()); err != nil {
		if errors.Is(err, domain.ErrSelfApprovalForbidden) {
			writeError(w, http.StatusForbidden, "self_approval_forbidden")
			return
		}
		writeError(w, http.StatusConflict, "approval_invalid_or_expired")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"resolved": true, "approved": in.Approve})
}

func (h *workspaceHandler) completeDelegatedJob(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || !canReadDelegatedJob(p, job) {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	var in completeDelegatedJobHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.LeaseRevision == 0 {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	done, err := h.delegatedJobs.CompleteByExecutor(job.JobID, in.ExecutorID, in.LeaseRevision, in.RedactedSummary, in.Artifacts, h.clock.Now())
	if err != nil {
		writeError(w, http.StatusConflict, "stale_lease_revision")
		return
	}
	writeJSON(w, http.StatusOK, done)
}

func (h *workspaceHandler) failDelegatedJob(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || !canReadDelegatedJob(p, job) {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	var in failDelegatedJobHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.LeaseRevision == 0 {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	failed, err := h.delegatedJobs.Fail(job.JobID, in.ExecutorID, in.LeaseRevision, in.Reason, h.clock.Now())
	if err != nil {
		writeError(w, http.StatusConflict, "stale_lease_revision")
		return
	}
	writeJSON(w, http.StatusOK, failed)
}

func (h *workspaceHandler) grantDelegatedJobArtifact(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" || p.UserID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || job.TenantID != p.TenantID {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	var in grantArtifactReaderHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || strings.TrimSpace(in.ReaderID) == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := h.delegatedJobs.GrantArtifactReader(job.JobID, r.PathValue("artifactId"), p.UserID, strings.TrimSpace(in.ReaderID)); err != nil {
		if errors.Is(err, domain.ErrArtifactUnauthorized) {
			writeError(w, http.StatusForbidden, "artifact_grant_forbidden")
			return
		}
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"granted": true, "artifactId": r.PathValue("artifactId"), "readerId": strings.TrimSpace(in.ReaderID)})
}

func (h *workspaceHandler) readDelegatedJobArtifact(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	job, err := h.delegatedJobs.Get(r.PathValue("id"))
	if err != nil || job.TenantID != p.TenantID {
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	readerID := resolveCallerID(p, "")
	art, err := h.delegatedJobs.ReadArtifact(job.JobID, r.PathValue("artifactId"), readerID)
	if err != nil {
		if errors.Is(err, domain.ErrArtifactUnauthorized) {
			writeError(w, http.StatusForbidden, "artifact_unauthorized")
			return
		}
		writeError(w, http.StatusNotFound, "not_found")
		return
	}
	writeJSON(w, http.StatusOK, art)
}
