package runtimecontrol

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

var (
	ErrForbiddenCallerInput   = errors.New("caller cannot specify local paths, executables, tokens, or arbitrary gateway URLs")
	ErrDelegationUnauthorized = errors.New("delegated coding permission check failed")
	ErrStaleLease             = errors.New("stale lease revision rejected")
	ErrSelfApprovalForbidden  = errors.New("caller agent cannot approve its own delegated task")
	ErrDelegationCycle        = errors.New("cyclic task delegation detected")
	ErrDelegationLimitHit     = errors.New("delegation depth, concurrency, or budget limit exceeded")
	ErrParentCancelled        = errors.New("cannot spawn child task under a cancelled or terminal parent")
	ErrCliCannotEnforceApprove = errors.New("target CLI cannot enforce mandatory approval in background mode")
	ErrJobNotFound            = errors.New("delegated coding job not found")
	ErrArtifactUnauthorized   = errors.New("explicit artifact grant required to read deliverable")
)

type DelegatedJobStatus string

const (
	JobPending         DelegatedJobStatus = "pending"
	JobWaitingOffline  DelegatedJobStatus = "waiting_offline"
	JobClaimed         DelegatedJobStatus = "claimed"
	JobRunning         DelegatedJobStatus = "running"
	JobWaitingApproval DelegatedJobStatus = "waiting_approval"
	JobCompleted       DelegatedJobStatus = "completed"
	JobFailed          DelegatedJobStatus = "failed"
	JobCancelled       DelegatedJobStatus = "cancelled"
	JobExpired         DelegatedJobStatus = "expired"
)

// PermissionSlice represents one layer of the J02 permission intersection.
type PermissionSlice struct {
	CanExecuteCode      bool
	CanReadResults      bool
	AllowedCLIs         []string
	AllowedModelRoutes  []string
	AllowedTools        []string
	RequireApproval     bool
}

// EffectiveDelegationPolicy computes the strict intersection across caller, member,
// project, execution device, and enterprise policy (J02).
func ComputeEffectiveDelegationPolicy(slices ...PermissionSlice) PermissionSlice {
	if len(slices) == 0 {
		return PermissionSlice{}
	}
	eff := PermissionSlice{
		CanExecuteCode:     true,
		CanReadResults:     true,
		AllowedCLIs:        append([]string(nil), slices[0].AllowedCLIs...),
		AllowedModelRoutes: append([]string(nil), slices[0].AllowedModelRoutes...),
		AllowedTools:       append([]string(nil), slices[0].AllowedTools...),
		RequireApproval:    false,
	}
	for _, s := range slices {
		if !s.CanExecuteCode {
			eff.CanExecuteCode = false
		}
		if !s.CanReadResults {
			eff.CanReadResults = false
		}
		if s.RequireApproval {
			eff.RequireApproval = true
		}
		eff.AllowedCLIs = intersectStrings(eff.AllowedCLIs, s.AllowedCLIs)
		eff.AllowedModelRoutes = intersectStrings(eff.AllowedModelRoutes, s.AllowedModelRoutes)
		eff.AllowedTools = intersectStrings(eff.AllowedTools, s.AllowedTools)
	}
	return eff
}

func intersectStrings(a, b []string) []string {
	set := make(map[string]struct{}, len(b))
	for _, v := range b {
		set[v] = struct{}{}
	}
	var out []string
	for _, v := range a {
		if _, ok := set[v]; ok {
			out = append(out, v)
		}
	}
	return out
}

func containsString(list []string, target string) bool {
	for _, v := range list {
		if v == target {
			return true
		}
	}
	return false
}

// CreateDelegatedJobInput is the J01 async creation payload.
type CreateDelegatedJobInput struct {
	// Server-derived from verified identity & authorization records (never trusted from client body).
	TenantID          string
	CallerAgentID     string
	AuthorizingUserID string
	WorkspaceID       string
	ExecutionTargetID string
	EffectivePolicy   PermissionSlice
	CliSupportsApprove bool

	// Caller-provided task fields.
	ProjectID      string
	TargetCLI      string
	ModelRoute     string
	Prompt         string
	ParentJobID    string
	IdempotencyKey string
	Deadline       time.Time
	EstimatedCents uint64

	// Forbidden caller-supplied fields (J01): must be empty or rejected.
	LocalPath      string
	ExecutablePath string
	RawToken       string
	GatewayURL     string
}

type DelegatedJobEvent struct {
	Seq       uint64    `json:"seq"`
	Kind      string    `json:"kind"`
	Summary   string    `json:"summary"`
	CreatedAt time.Time `json:"createdAt"`
}

type DelegatedApprovalBinding struct {
	ApprovalID   string    `json:"approvalId"`
	Action       string    `json:"action"`
	ParamsDigest string    `json:"paramsDigest"`
	Approved     bool      `json:"approved"`
	ApproverID   string    `json:"approverId,omitempty"`
	Consumed     bool      `json:"consumed"`
	ExpiresAt    time.Time `json:"expiresAt"`
}

type DelegatedArtifactRef struct {
	ArtifactID      string   `json:"artifactId"`
	Kind            string   `json:"kind"`
	RedactedSummary string   `json:"redactedSummary"`
	Content         string   `json:"content,omitempty"`
	AllowedReaders  []string `json:"allowedReaders"`
}

type DelegatedCodingJob struct {
	JobID             string                    `json:"jobId"`
	RootJobID         string                    `json:"rootJobId"`
	ParentJobID       string                    `json:"parentJobId,omitempty"`
	Depth             int                       `json:"depth"`
	TenantID          string                    `json:"tenantId"`
	CallerAgentID     string                    `json:"callerAgentId"`
	AuthorizingUserID string                    `json:"authorizingUserId"`
	WorkspaceID       string                    `json:"workspaceId"`
	ProjectID         string                    `json:"projectId"`
	ExecutionTargetID string                    `json:"executionTargetId"`
	SessionID         string                    `json:"sessionId"`
	RunID             string                    `json:"runId"`
	TargetCLI         string                    `json:"targetCli"`
	ModelRoute        string                    `json:"modelRoute"`
	Prompt            string                    `json:"prompt"`
	IdempotencyKey    string                    `json:"idempotencyKey"`
	PayloadDigest     string                    `json:"payloadDigest"`
	Status            DelegatedJobStatus        `json:"status"`
	Attempt           uint32                    `json:"attempt"`
	LeaseRevision     uint64                    `json:"leaseRevision"`
	ClaimedByExecutor string                    `json:"claimedByExecutor,omitempty"`
	LeaseExpiresAt    time.Time                 `json:"leaseExpiresAt,omitempty"`
	RequireApproval   bool                      `json:"requireApproval"`
	Approval          *DelegatedApprovalBinding `json:"approval,omitempty"`
	Events            []DelegatedJobEvent       `json:"events"`
	Artifacts         []DelegatedArtifactRef    `json:"artifacts,omitempty"`
	StopReason        string                    `json:"stopReason,omitempty"`
	EstimatedCents    uint64                    `json:"estimatedCents"`
	CreatedAt         time.Time                 `json:"createdAt"`
	Deadline          time.Time                 `json:"deadline"`
	UpdatedAt         time.Time                 `json:"updatedAt"`
}

type DelegationLimits struct {
	MaxDepth       int
	MaxConcurrent  int
	MaxBudgetCents uint64
}

type persistedDelegatedJobState struct {
	Jobs          map[string]*DelegatedCodingJob `json:"jobs"`
	Idempotency   map[string]string              `json:"idempotency"`
	ChildrenIndex map[string][]string            `json:"childrenIndex"`
}

type DelegatedJobStore struct {
	mu            sync.RWMutex
	limits        DelegationLimits
	persistPath   string
	jobs          map[string]*DelegatedCodingJob
	idempotency   map[string]string
	childrenIndex map[string][]string
	notify        chan struct{}
}

func NewDelegatedJobStore(limits DelegationLimits) *DelegatedJobStore {
	if limits.MaxDepth <= 0 {
		limits.MaxDepth = 3
	}
	if limits.MaxConcurrent <= 0 {
		limits.MaxConcurrent = 8
	}
	if limits.MaxBudgetCents == 0 {
		limits.MaxBudgetCents = 10_000
	}
	return &DelegatedJobStore{
		limits:        limits,
		jobs:          make(map[string]*DelegatedCodingJob),
		idempotency:   make(map[string]string),
		childrenIndex: make(map[string][]string),
		notify:        make(chan struct{}),
	}
}

func (s *DelegatedJobStore) broadcastLocked() {
	close(s.notify)
	s.notify = make(chan struct{})
}

func randomPrefixedID(prefix string) string {
	var b [10]byte
	_, _ = rand.Read(b[:])
	return prefix + "-" + hex.EncodeToString(b[:])
}

func jobPayloadDigest(in CreateDelegatedJobInput) string {
	raw := strings.Join([]string{in.ProjectID, in.TargetCLI, in.ModelRoute, in.Prompt, in.ParentJobID}, "\x00")
	sum := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(sum[:])
}

func (s *DelegatedJobStore) Create(in CreateDelegatedJobInput, now time.Time) (DelegatedCodingJob, error) {
	// J01: Strictly forbid caller-supplied local paths, executables, tokens, or arbitrary gateway URLs.
	if strings.TrimSpace(in.LocalPath) != "" || strings.TrimSpace(in.ExecutablePath) != "" ||
		strings.TrimSpace(in.RawToken) != "" || strings.TrimSpace(in.GatewayURL) != "" {
		return DelegatedCodingJob{}, ErrForbiddenCallerInput
	}
	if strings.TrimSpace(in.TenantID) == "" || strings.TrimSpace(in.CallerAgentID) == "" ||
		strings.TrimSpace(in.AuthorizingUserID) == "" || strings.TrimSpace(in.ProjectID) == "" ||
		strings.TrimSpace(in.TargetCLI) == "" || strings.TrimSpace(in.Prompt) == "" ||
		strings.TrimSpace(in.IdempotencyKey) == "" {
		return DelegatedCodingJob{}, ErrInvalid
	}
	// J02: Verify effective intersection policy (workspace start/stop cannot execute code).
	if !in.EffectivePolicy.CanExecuteCode || !containsString(in.EffectivePolicy.AllowedCLIs, in.TargetCLI) {
		return DelegatedCodingJob{}, ErrDelegationUnauthorized
	}
	if in.ModelRoute != "" && !containsString(in.EffectivePolicy.AllowedModelRoutes, in.ModelRoute) {
		return DelegatedCodingJob{}, ErrDelegationUnauthorized
	}
	// J07: Background execution requires CLI to support mandatory approval when approval is required.
	if in.EffectivePolicy.RequireApproval && !in.CliSupportsApprove {
		return DelegatedCodingJob{}, ErrCliCannotEnforceApprove
	}

	digest := jobPayloadDigest(in)
	idemKey := in.TenantID + "|" + in.CallerAgentID + "|" + strings.TrimSpace(in.IdempotencyKey)

	s.mu.Lock()
	defer s.mu.Unlock()

	// J03: Idempotency deduplication; same key with different payload is rejected.
	if existingID, ok := s.idempotency[idemKey]; ok {
		existing := s.jobs[existingID]
		if existing.PayloadDigest != digest {
			return DelegatedCodingJob{}, ErrIdempotencyConflict
		}
		return *existing, nil
	}

	// J09: Delegation chain depth, cycle detection, parent cancellation check, concurrency & budget.
	depth := 0
	rootID := ""
	if in.ParentJobID != "" {
		parent, ok := s.jobs[in.ParentJobID]
		if !ok || parent.TenantID != in.TenantID {
			return DelegatedCodingJob{}, ErrJobNotFound
		}
		if parent.Status == JobCancelled || parent.Status == JobCompleted || parent.Status == JobFailed || parent.Status == JobExpired {
			return DelegatedCodingJob{}, ErrParentCancelled
		}
		// Cycle check along ancestor chain.
		seen := map[string]struct{}{}
		cur := parent
		for cur != nil {
			if _, dup := seen[cur.JobID]; dup || cur.CallerAgentID == in.CallerAgentID && cur.Prompt == in.Prompt {
				return DelegatedCodingJob{}, ErrDelegationCycle
			}
			seen[cur.JobID] = struct{}{}
			if cur.ParentJobID == "" {
				break
			}
			cur = s.jobs[cur.ParentJobID]
		}
		depth = parent.Depth + 1
		if depth > s.limits.MaxDepth {
			return DelegatedCodingJob{}, ErrDelegationLimitHit
		}
		rootID = parent.RootJobID
	}

	activeCount := 0
	var usedBudget uint64
	for _, j := range s.jobs {
		if j.TenantID != in.TenantID {
			continue
		}
		if j.Status == JobPending || j.Status == JobWaitingOffline || j.Status == JobClaimed || j.Status == JobRunning || j.Status == JobWaitingApproval {
			activeCount++
		}
		if rootID != "" && j.RootJobID == rootID {
			usedBudget += j.EstimatedCents
		}
	}
	if activeCount >= s.limits.MaxConcurrent || usedBudget+in.EstimatedCents > s.limits.MaxBudgetCents {
		return DelegatedCodingJob{}, ErrDelegationLimitHit
	}

	jobID := randomPrefixedID("djob")
	if rootID == "" {
		rootID = jobID
	}
	deadline := in.Deadline
	if deadline.IsZero() {
		deadline = now.UTC().Add(30 * time.Minute)
	}
	job := &DelegatedCodingJob{
		JobID:             jobID,
		RootJobID:         rootID,
		ParentJobID:       in.ParentJobID,
		Depth:             depth,
		TenantID:          in.TenantID,
		CallerAgentID:     in.CallerAgentID,
		AuthorizingUserID: in.AuthorizingUserID,
		WorkspaceID:       in.WorkspaceID,
		ProjectID:         in.ProjectID,
		ExecutionTargetID: in.ExecutionTargetID,
		SessionID:         randomPrefixedID("dsess"),
		RunID:             randomPrefixedID("drun"),
		TargetCLI:         in.TargetCLI,
		ModelRoute:        in.ModelRoute,
		Prompt:            in.Prompt,
		IdempotencyKey:    in.IdempotencyKey,
		PayloadDigest:     digest,
		Status:            JobPending,
		RequireApproval:   in.EffectivePolicy.RequireApproval,
		EstimatedCents:    in.EstimatedCents,
		CreatedAt:         now.UTC(),
		Deadline:          deadline.UTC(),
		UpdatedAt:         now.UTC(),
		Events: []DelegatedJobEvent{
			{Seq: 1, Kind: "created", Summary: "delegated coding job created", CreatedAt: now.UTC()},
		},
	}
	s.jobs[jobID] = job
	s.idempotency[idemKey] = jobID
	if in.ParentJobID != "" {
		s.childrenIndex[in.ParentJobID] = append(s.childrenIndex[in.ParentJobID], jobID)
	}
	s.saveLocked()
	s.broadcastLocked()
	return *job, nil
}

const defaultDelegatedLeaseTTL = 2 * time.Minute

// SetPersistencePath enables durable atomic state persistence across Control restarts (J03).
func (s *DelegatedJobStore) SetPersistencePath(path string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.persistPath = strings.TrimSpace(path)
	if s.persistPath == "" {
		return nil
	}
	data, err := os.ReadFile(s.persistPath)
	if err != nil {
		if os.IsNotExist(err) {
			return nil
		}
		return err
	}
	var snap persistedDelegatedJobState
	if err := json.Unmarshal(data, &snap); err != nil {
		return err
	}
	if snap.Jobs != nil {
		s.jobs = snap.Jobs
	}
	if snap.Idempotency != nil {
		s.idempotency = snap.Idempotency
	}
	if snap.ChildrenIndex != nil {
		s.childrenIndex = snap.ChildrenIndex
	}
	return nil
}

func (s *DelegatedJobStore) saveLocked() {
	if s.persistPath == "" {
		return
	}
	snap := persistedDelegatedJobState{
		Jobs:          s.jobs,
		Idempotency:   s.idempotency,
		ChildrenIndex: s.childrenIndex,
	}
	raw, err := json.Marshal(snap)
	if err != nil {
		return
	}
	_ = os.MkdirAll(filepath.Dir(s.persistPath), 0o750)
	tmp := s.persistPath + ".tmp"
	if err := os.WriteFile(tmp, raw, 0o600); err != nil {
		return
	}
	_ = os.Rename(tmp, s.persistPath)
}

// ReclaimExpiredLeases transitions timed-out running leases back to pending or expired (J03).
func (s *DelegatedJobStore) ReclaimExpiredLeases(now time.Time) int {
	s.mu.Lock()
	defer s.mu.Unlock()
	n := s.reclaimExpiredLocked(now.UTC())
	if n > 0 {
		s.saveLocked()
		s.broadcastLocked()
	}
	return n
}

func (s *DelegatedJobStore) reclaimExpiredLocked(curNow time.Time) int {
	reclaimed := 0
	for _, job := range s.jobs {
		if job.Status != JobRunning {
			continue
		}
		if !curNow.Before(job.Deadline) {
			job.Status = JobExpired
			job.StopReason = "deadline_exceeded"
			job.LeaseRevision++
			job.UpdatedAt = curNow
			job.Events = append(job.Events, DelegatedJobEvent{
				Seq:       uint64(len(job.Events) + 1),
				Kind:      "expired",
				Summary:   "job deadline exceeded",
				CreatedAt: curNow,
			})
			reclaimed++
			continue
		}
		if !job.LeaseExpiresAt.IsZero() && !curNow.Before(job.LeaseExpiresAt) {
			job.Status = JobPending
			job.ClaimedByExecutor = ""
			job.LeaseExpiresAt = time.Time{}
			job.LeaseRevision++
			job.UpdatedAt = curNow
			job.Events = append(job.Events, DelegatedJobEvent{
				Seq:       uint64(len(job.Events) + 1),
				Kind:      "lease_reclaimed",
				Summary:   "executor lease expired; returned to queue",
				CreatedAt: curNow,
			})
			reclaimed++
		}
	}
	return reclaimed
}

// PollNextForExecutor implements Outbound HTTPS Long-Poll for local/cloud Code executors (J05).
// Immediately claims a matching pending job if available, otherwise waits up to waitTimeout.
func (s *DelegatedJobStore) PollNextForExecutor(
	ctx context.Context,
	tenantID, userID, executorID string,
	authorizedProjects []string,
	waitTimeout time.Duration,
	now func() time.Time,
) (DelegatedCodingJob, bool, error) {
	if strings.TrimSpace(tenantID) == "" || strings.TrimSpace(userID) == "" || strings.TrimSpace(executorID) == "" {
		return DelegatedCodingJob{}, false, ErrInvalid
	}
	if waitTimeout <= 0 {
		waitTimeout = 20 * time.Second
	}
	if waitTimeout > 30*time.Second {
		waitTimeout = 30 * time.Second
	}
	timer := time.NewTimer(waitTimeout)
	defer timer.Stop()

	for {
		s.mu.Lock()
		ch := s.notify
		curNow := now().UTC()
		if s.reclaimExpiredLocked(curNow) > 0 {
			s.saveLocked()
		}
		for _, job := range s.jobs {
			if job.TenantID != tenantID || job.AuthorizingUserID != userID {
				continue
			}
			if job.Status != JobPending && job.Status != JobWaitingOffline {
				continue
			}
			if !curNow.Before(job.Deadline) {
				job.Status = JobExpired
				job.StopReason = "deadline_exceeded"
				s.saveLocked()
				continue
			}
			if len(authorizedProjects) > 0 && !containsString(authorizedProjects, job.ProjectID) {
				continue
			}
			job.Attempt++
			job.LeaseRevision++
			job.ClaimedByExecutor = executorID
			job.LeaseExpiresAt = curNow.Add(defaultDelegatedLeaseTTL)
			job.Status = JobRunning
			job.UpdatedAt = curNow
			job.Events = append(job.Events, DelegatedJobEvent{
				Seq:       uint64(len(job.Events) + 1),
				Kind:      "claimed",
				Summary:   "claimed via long-poll by " + executorID,
				CreatedAt: curNow,
			})
			s.saveLocked()
			claimed := *job
			s.mu.Unlock()
			return claimed, true, nil
		}
		s.mu.Unlock()

		select {
		case <-ctx.Done():
			return DelegatedCodingJob{}, false, ctx.Err()
		case <-timer.C:
			return DelegatedCodingJob{}, false, nil
		case <-ch:
		}
	}
}

// Claim assigns a fencing lease to the unique executor for this job (J03).
func (s *DelegatedJobStore) Claim(jobID, executorID string, now time.Time) (DelegatedCodingJob, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	job, ok := s.jobs[jobID]
	if !ok {
		return DelegatedCodingJob{}, ErrJobNotFound
	}
	if !now.UTC().Before(job.Deadline) {
		job.Status = JobExpired
		job.StopReason = "deadline_exceeded"
		return DelegatedCodingJob{}, ErrDeviceGrantExpired
	}
	if job.Status != JobPending && job.Status != JobWaitingOffline {
		return DelegatedCodingJob{}, ErrStaleLease
	}
	job.Attempt++
	job.LeaseRevision++
	job.ClaimedByExecutor = executorID
	job.LeaseExpiresAt = now.UTC().Add(defaultDelegatedLeaseTTL)
	job.Status = JobRunning
	job.UpdatedAt = now.UTC()
	job.Events = append(job.Events, DelegatedJobEvent{
		Seq:       uint64(len(job.Events) + 1),
		Kind:      "claimed",
		Summary:   "claimed by executor " + executorID,
		CreatedAt: now.UTC(),
	})
	s.saveLocked()
	return *job, nil
}

// RequestApproval creates a single-use approval bound to action & params digest (J07).
func (s *DelegatedJobStore) RequestApproval(jobID, action, paramsDigest string, ttl time.Duration, now time.Time) (DelegatedApprovalBinding, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	job, ok := s.jobs[jobID]
	if !ok {
		return DelegatedApprovalBinding{}, ErrJobNotFound
	}
	binding := DelegatedApprovalBinding{
		ApprovalID:   randomPrefixedID("apv"),
		Action:       action,
		ParamsDigest: paramsDigest,
		ExpiresAt:    now.UTC().Add(ttl),
	}
	job.Approval = &binding
	job.Status = JobWaitingApproval
	job.UpdatedAt = now.UTC()
	job.Events = append(job.Events, DelegatedJobEvent{
		Seq:       uint64(len(job.Events) + 1),
		Kind:      "approval_requested",
		Summary:   "approval requested for " + action,
		CreatedAt: now.UTC(),
	})
	s.saveLocked()
	return binding, nil
}

// ResolveApproval enforces J07: caller agent cannot self-approve, single-use, bound to params digest.
func (s *DelegatedJobStore) ResolveApproval(jobID, approvalID, approverID, paramsDigest string, approve bool, now time.Time) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	job, ok := s.jobs[jobID]
	if !ok || job.Approval == nil || job.Approval.ApprovalID != approvalID {
		return ErrJobNotFound
	}
	if approverID == job.CallerAgentID {
		return ErrSelfApprovalForbidden
	}
	if job.Approval.Consumed || !now.UTC().Before(job.Approval.ExpiresAt) || job.Approval.ParamsDigest != paramsDigest {
		return ErrStaleLease
	}
	job.Approval.Consumed = true
	job.Approval.Approved = approve
	job.Approval.ApproverID = approverID
	if approve {
		job.Status = JobRunning
	} else {
		job.Status = JobCancelled
		job.StopReason = "approval_rejected"
	}
	job.UpdatedAt = now.UTC()
	job.Events = append(job.Events, DelegatedJobEvent{
		Seq:       uint64(len(job.Events) + 1),
		Kind:      "approval_resolved",
		Summary:   "approval resolved",
		CreatedAt: now.UTC(),
	})
	s.saveLocked()
	return nil
}

// Complete writes back execution result only if leaseRevision matches current active lease (J03/J08).
func (s *DelegatedJobStore) Complete(jobID string, leaseRevision uint64, redactedSummary string, artifacts []DelegatedArtifactRef, now time.Time) (DelegatedCodingJob, error) {
	return s.CompleteByExecutor(jobID, "", leaseRevision, redactedSummary, artifacts, now)
}

// CompleteByExecutor additionally verifies the reporting executor matches ClaimedByExecutor and lease has not expired (J03/J08).
func (s *DelegatedJobStore) CompleteByExecutor(jobID, executorID string, leaseRevision uint64, redactedSummary string, artifacts []DelegatedArtifactRef, now time.Time) (DelegatedCodingJob, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	job, ok := s.jobs[jobID]
	if !ok {
		return DelegatedCodingJob{}, ErrJobNotFound
	}
	curNow := now.UTC()
	if job.LeaseRevision != leaseRevision || job.Status != JobRunning {
		return DelegatedCodingJob{}, ErrStaleLease
	}
	if executorID != "" && job.ClaimedByExecutor != "" && job.ClaimedByExecutor != executorID {
		return DelegatedCodingJob{}, ErrStaleLease
	}
	if !job.LeaseExpiresAt.IsZero() && !curNow.Before(job.LeaseExpiresAt) {
		return DelegatedCodingJob{}, ErrStaleLease
	}
	if !curNow.Before(job.Deadline) {
		job.Status = JobExpired
		job.StopReason = "deadline_exceeded"
		s.saveLocked()
		return DelegatedCodingJob{}, ErrStaleLease
	}
	job.Status = JobCompleted
	job.StopReason = "completed"
	job.Artifacts = append([]DelegatedArtifactRef(nil), artifacts...)
	job.UpdatedAt = curNow
	job.Events = append(job.Events, DelegatedJobEvent{
		Seq:       uint64(len(job.Events) + 1),
		Kind:      "completed",
		Summary:   redactedSummary,
		CreatedAt: curNow,
	})
	s.saveLocked()
	return *job, nil
}

// Fail records a terminal execution failure or conflict (e.g. dirty worktree) with lease fencing (J06/J08).
func (s *DelegatedJobStore) Fail(jobID, executorID string, leaseRevision uint64, reason string, now time.Time) (DelegatedCodingJob, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	job, ok := s.jobs[jobID]
	if !ok {
		return DelegatedCodingJob{}, ErrJobNotFound
	}
	if job.LeaseRevision != leaseRevision || job.Status != JobRunning {
		return DelegatedCodingJob{}, ErrStaleLease
	}
	if executorID != "" && job.ClaimedByExecutor != "" && job.ClaimedByExecutor != executorID {
		return DelegatedCodingJob{}, ErrStaleLease
	}
	if strings.TrimSpace(reason) == "" {
		reason = "execution_failed"
	}
	job.Status = JobFailed
	job.StopReason = reason
	job.UpdatedAt = now.UTC()
	job.Events = append(job.Events, DelegatedJobEvent{
		Seq:       uint64(len(job.Events) + 1),
		Kind:      "failed",
		Summary:   "execution failed: " + reason,
		CreatedAt: now.UTC(),
	})
	s.saveLocked()
	return *job, nil
}

// GrantArtifactReader grants a downstream agent explicit read permission to a single artifact (J08).
func (s *DelegatedJobStore) GrantArtifactReader(jobID, artifactID, grantorID, readerID string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	job, ok := s.jobs[jobID]
	if !ok {
		return ErrJobNotFound
	}
	if grantorID != job.AuthorizingUserID {
		return ErrArtifactUnauthorized
	}
	for i := range job.Artifacts {
		if job.Artifacts[i].ArtifactID == artifactID {
			if !containsString(job.Artifacts[i].AllowedReaders, readerID) {
				job.Artifacts[i].AllowedReaders = append(job.Artifacts[i].AllowedReaders, readerID)
				s.saveLocked()
			}
			return nil
		}
	}
	return ErrJobNotFound
}

// Cancel cancels a job and recursively propagates cancellation to all child jobs (J09).
func (s *DelegatedJobStore) Cancel(jobID, reason string, now time.Time) ([]string, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.jobs[jobID]; !ok {
		return nil, ErrJobNotFound
	}
	var cancelled []string
	queue := []string{jobID}
	for len(queue) > 0 {
		cur := queue[0]
		queue = queue[1:]
		j, ok := s.jobs[cur]
		if !ok {
			continue
		}
		if j.Status != JobCompleted && j.Status != JobCancelled {
			j.Status = JobCancelled
			j.StopReason = reason
			j.UpdatedAt = now.UTC()
			j.Events = append(j.Events, DelegatedJobEvent{
				Seq:       uint64(len(j.Events) + 1),
				Kind:      "cancelled",
				Summary:   "cancelled: " + reason,
				CreatedAt: now.UTC(),
			})
			cancelled = append(cancelled, cur)
		}
		queue = append(queue, s.childrenIndex[cur]...)
	}
	s.saveLocked()
	return cancelled, nil
}

// ListEventsAfter supports ordered cursor replay without missing or duplicating events (J08).
func (s *DelegatedJobStore) ListEventsAfter(jobID string, afterSeq uint64) ([]DelegatedJobEvent, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	job, ok := s.jobs[jobID]
	if !ok {
		return nil, ErrJobNotFound
	}
	var out []DelegatedJobEvent
	for _, ev := range job.Events {
		if ev.Seq > afterSeq {
			out = append(out, ev)
		}
	}
	return out, nil
}

// ReadArtifact enforces J08: downstream agents must hold explicit artifact permission.
func (s *DelegatedJobStore) ReadArtifact(jobID, artifactID, readerID string) (DelegatedArtifactRef, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	job, ok := s.jobs[jobID]
	if !ok {
		return DelegatedArtifactRef{}, ErrJobNotFound
	}
	for _, art := range job.Artifacts {
		if art.ArtifactID == artifactID {
			if containsString(art.AllowedReaders, readerID) {
				return art, nil
			}
			return DelegatedArtifactRef{}, ErrArtifactUnauthorized
		}
	}
	return DelegatedArtifactRef{}, ErrJobNotFound
}

func (s *DelegatedJobStore) Get(jobID string) (DelegatedCodingJob, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	job, ok := s.jobs[jobID]
	if !ok {
		return DelegatedCodingJob{}, ErrJobNotFound
	}
	return *job, nil
}

func (s *DelegatedJobStore) ListForUser(tenantID, userID string) []DelegatedCodingJob {
	s.mu.RLock()
	defer s.mu.RUnlock()
	var out []DelegatedCodingJob
	for _, job := range s.jobs {
		if job.TenantID == tenantID && (job.AuthorizingUserID == userID || job.CallerAgentID == userID) {
			out = append(out, *job)
		}
	}
	return out
}
