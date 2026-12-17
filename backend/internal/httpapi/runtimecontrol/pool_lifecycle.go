package runtimecontrol

import (
	"encoding/json"
	"errors"
	"net/http"
	"sync"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

// poolLifecycleState holds Control-side runtime state for cloud host upgrades,
// cleanup policy push/audits, alert deduplication, and cross-host migration (P1/P2/G01-G08/M04).
type poolLifecycleState struct {
	mu           sync.RWMutex
	upgrades     *domain.UpgradeCompensationTracker
	alerts       *domain.HostAlertDeduplicator
	cleanupSpecs map[string]domain.HostCleanupPolicySpec
	cleanupRuns  []domain.CleanupRunAudit
}

func newPoolLifecycleState() *poolLifecycleState {
	return &poolLifecycleState{
		upgrades:     domain.NewUpgradeCompensationTracker(),
		alerts:       domain.NewHostAlertDeduplicator(),
		cleanupSpecs: make(map[string]domain.HostCleanupPolicySpec),
	}
}

type beginUpgradeHTTPRequest struct {
	RuntimeID         string `json:"runtimeId"`
	NodeID            string `json:"nodeId"`
	PreviousCPUMillis uint32 `json:"previousCpuMillis"`
	PreviousMemBytes  uint64 `json:"previousMemBytes"`
	TargetCPUMillis   uint32 `json:"targetCpuMillis"`
	TargetMemBytes    uint64 `json:"targetMemBytes"`
	TimeoutSeconds    int64  `json:"timeoutSeconds,omitempty"`
}

func (h *workspaceHandler) beginPoolUpgrade(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var in beginUpgradeHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	timeout := 5 * time.Minute
	if in.TimeoutSeconds > 0 {
		timeout = time.Duration(in.TimeoutSeconds) * time.Second
	}
	res := domain.InflightUpgradeReservation{
		RuntimeID:         in.RuntimeID,
		NodeID:            in.NodeID,
		PreviousCPUMillis: in.PreviousCPUMillis,
		PreviousMemBytes:  in.PreviousMemBytes,
		TargetCPUMillis:   in.TargetCPUMillis,
		TargetMemBytes:    in.TargetMemBytes,
		Deadline:          h.clock.Now().UTC().Add(timeout),
	}
	if err := h.poolLifecycle.upgrades.Begin(res); err != nil {
		writeError(w, http.StatusConflict, "upgrade_reservation_conflict")
		return
	}
	writeJSON(w, http.StatusAccepted, map[string]any{
		"reserved":       true,
		"runtimeId":      in.RuntimeID,
		"deltaCpuMillis": in.TargetCPUMillis - in.PreviousCPUMillis,
		"deltaMemBytes":  in.TargetMemBytes - in.PreviousMemBytes,
		"deadline":       res.Deadline,
	})
}

func (h *workspaceHandler) compensatePoolUpgrade(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	runtimeID := r.PathValue("runtimeId")
	cpu, mem, dCPU, dMem, err := h.poolLifecycle.upgrades.CompensateFailure(runtimeID)
	if err != nil {
		writeError(w, http.StatusNotFound, "upgrade_not_found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"compensated":       true,
		"runtimeId":         runtimeID,
		"restoredCpuMillis": cpu,
		"restoredMemBytes":  mem,
		"releasedCpuMillis": dCPU,
		"releasedMemBytes":  dMem,
	})
}

func (h *workspaceHandler) expirePoolUpgrades(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	expired := h.poolLifecycle.upgrades.ExpireTimedOut(h.clock.Now())
	writeJSON(w, http.StatusOK, map[string]any{
		"expiredCount": len(expired),
		"expired":      expired,
	})
}

func (h *workspaceHandler) upsertPoolCleanupPolicy(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var spec domain.HostCleanupPolicySpec
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&spec); err != nil || spec.PolicyVersion == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	h.poolLifecycle.mu.Lock()
	h.poolLifecycle.cleanupSpecs[p.TenantID] = spec
	h.poolLifecycle.mu.Unlock()
	writeJSON(w, http.StatusOK, map[string]any{"updated": true, "policy": spec})
}

func (h *workspaceHandler) recordPoolCleanupRun(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var run domain.CleanupRunAudit
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&run); err != nil || run.RunID == "" || run.NodeID == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if run.RecordedAt.IsZero() {
		run.RecordedAt = h.clock.Now().UTC()
	}
	h.poolLifecycle.mu.Lock()
	h.poolLifecycle.cleanupRuns = append(h.poolLifecycle.cleanupRuns, run)
	if len(h.poolLifecycle.cleanupRuns) > 200 {
		h.poolLifecycle.cleanupRuns = h.poolLifecycle.cleanupRuns[len(h.poolLifecycle.cleanupRuns)-200:]
	}
	h.poolLifecycle.mu.Unlock()
	writeJSON(w, http.StatusOK, map[string]any{"recorded": true, "run": run})
}

type evaluateAlertHTTPRequest struct {
	NodeID    string `json:"nodeId"`
	AlertKind string `json:"alertKind"`
	Firing    bool   `json:"firing"`
}

func (h *workspaceHandler) evaluatePoolAlert(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var in evaluateAlertHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.NodeID == "" || in.AlertKind == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	emitAlert, emitRecovery := h.poolLifecycle.alerts.Observe(p.TenantID, in.NodeID, in.AlertKind, in.Firing, h.clock.Now())
	kind := "suppressed"
	if emitAlert {
		kind = "alert"
	} else if emitRecovery {
		kind = "recovery"
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"emitAlert":    emitAlert,
		"emitRecovery": emitRecovery,
		"kind":         kind,
	})
}

type executeMigrationHTTPRequest struct {
	TargetTenantID        string                 `json:"targetTenantId"`
	SourceNodeID          string                 `json:"sourceNodeId"`
	SourceQuiesced        bool                   `json:"sourceQuiesced"`
	SourceWriteFence      bool                   `json:"sourceWriteFence"`
	FencingRevision       uint64                 `json:"fencingRevision"`
	Volume                domain.CloudVolumeSpec      `json:"volume"`
	Target                domain.NodeAttachmentTarget `json:"target"`
	SimulateTargetFailure bool                   `json:"simulateTargetFailure,omitempty"`
}

func (h *workspaceHandler) executePoolMigration(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var in executeMigrationHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	targetTenant := in.TargetTenantID
	if targetTenant == "" {
		targetTenant = p.TenantID
	}
	req := domain.CrossHostMigrationRequest{
		TenantID:         p.TenantID,
		TargetTenantID:   targetTenant,
		SourceNodeID:     in.SourceNodeID,
		SourceQuiesced:   in.SourceQuiesced,
		SourceWriteFence: in.SourceWriteFence,
		FencingRevision:  in.FencingRevision,
		Volume:           in.Volume,
		Target:           in.Target,
	}
	outcome, err := domain.PlanAndExecuteCrossHostMigration(req, func(_ uint64, _ bool) error {
		if in.SimulateTargetFailure {
			return errors.New("target_activation_failed")
		}
		return nil
	})
	if err != nil {
		if outcome.RolledBackToSource {
			writeJSON(w, http.StatusConflict, map[string]any{
				"migrated":           false,
				"rolledBackToSource": true,
				"activeNodeId":       outcome.ActiveNodeID,
				"fencingRevision":    outcome.FencingRevision,
				"error":              err.Error(),
			})
			return
		}
		if errors.Is(err, domain.ErrCrossTenantMigration) {
			writeError(w, http.StatusForbidden, "cross_tenant_migration_forbidden")
			return
		}
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"migrated":         true,
		"activeNodeId":     outcome.ActiveNodeID,
		"fencingRevision":  outcome.FencingRevision,
		"restoredFromSnap": outcome.RestoredFromSnap,
	})
}

type sshOnboardingHTTPRequest struct {
	AttemptID         string `json:"attemptId"`
	NodeID            string `json:"nodeId"`
	HostAddr          string `json:"hostAddr"`
	PinnedFingerprint string `json:"pinnedFingerprint"`
	CredentialRef     string `json:"credentialRef"`
	EphemeralKey      string `json:"ephemeralKey"`
	SimulateFailure   bool   `json:"simulateFailure,omitempty"`
}

func (h *workspaceHandler) runSSHOnboardingAttempt(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	var in sshOnboardingHTTPRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil || in.NodeID == "" || in.HostAddr == "" || in.PinnedFingerprint == "" {
		writeError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	attempt := domain.NewSSHOnboardingAttempt(
		in.AttemptID, p.TenantID, in.NodeID, in.HostAddr, in.PinnedFingerprint, in.CredentialRef, []byte(in.EphemeralKey),
	)
	defer attempt.DestroyCredentials()
	attempt.Finish(!in.SimulateFailure)
	writeJSON(w, http.StatusOK, map[string]any{
		"attemptId":          attempt.AttemptID,
		"nodeId":             attempt.NodeID,
		"completed":          attempt.Completed,
		"retries":            attempt.Retries,
		"credentialsCleared": attempt.CredentialsCleared,
	})
}

func (h *workspaceHandler) listCloudPlatformProfiles(w http.ResponseWriter, r *http.Request) {
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.TenantID == "" {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"profiles": domain.ListCloudPlatformProfiles(),
	})
}
