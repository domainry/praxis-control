package runtimecontrol

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

type governanceTestHarness struct {
	mu           sync.Mutex
	policy       domain.ToolPolicy
	hasPolicy    bool
	decisions    map[string]domain.ToolPolicyDecision
	byApproval   map[string]domain.ToolPolicyDecision
	devices      map[string]domain.TrustedDeviceRecord
	resolutions  map[string]domain.ApprovalResolutionRecord
	resolvedCmds []domain.ResolveApprovalCommand
}

func newGovernanceTestHarness() *governanceTestHarness {
	return &governanceTestHarness{
		decisions:   make(map[string]domain.ToolPolicyDecision),
		byApproval:  make(map[string]domain.ToolPolicyDecision),
		devices:     make(map[string]domain.TrustedDeviceRecord),
		resolutions: make(map[string]domain.ApprovalResolutionRecord),
	}
}

func (h *governanceTestHarness) GetToolPolicy(_ context.Context, tenantID string) (domain.ToolPolicy, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if !h.hasPolicy || h.policy.TenantID != tenantID {
		return domain.ToolPolicy{}, domain.ErrNotFound
	}
	return h.policy, nil
}

func (h *governanceTestHarness) RecordToolPolicyDecision(_ context.Context, fact domain.ToolRequestFact, decision domain.ToolPolicyDecision, _ string) (domain.ToolPolicyDecision, bool, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if existing, ok := h.decisions[fact.RequestDigest]; ok {
		return existing, true, nil
	}
	h.decisions[fact.RequestDigest] = decision
	h.byApproval[decision.TenantID+":"+decision.ApprovalID] = decision
	return decision, false, nil
}

func (h *governanceTestHarness) LoadToolPolicyDecisionByApproval(_ context.Context, tenantID, approvalID string) (domain.ToolPolicyDecision, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	decision, ok := h.byApproval[tenantID+":"+approvalID]
	if !ok {
		return domain.ToolPolicyDecision{}, domain.ErrNotFound
	}
	return decision, nil
}

func (h *governanceTestHarness) LoadTrustedDevice(_ context.Context, tenantID, userID, deviceID string) (domain.TrustedDeviceRecord, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	record, ok := h.devices[tenantID+":"+userID+":"+deviceID]
	if !ok {
		return domain.TrustedDeviceRecord{}, domain.ErrNotFound
	}
	return record, nil
}

func (h *governanceTestHarness) VerifyTrustedApprovalSignature(device domain.TrustedDeviceRecord, request domain.TrustedApprovalRequest) bool {
	pub, err := base64.RawURLEncoding.DecodeString(device.PublicKeyBase64)
	if err != nil || len(pub) != ed25519.PublicKeySize {
		return false
	}
	sig, err := base64.RawURLEncoding.DecodeString(request.Authentication.Signature)
	if err != nil || len(sig) != ed25519.SignatureSize {
		return false
	}
	payload, err := protocol.TrustedApprovalSigningPayload(protocol.TrustedApprovalChallenge{
		ChallengeID:       protocol.CommandID(request.Challenge.ChallengeID),
		ApprovalID:        protocol.ApprovalID(request.Challenge.ApprovalID),
		ExpectedVersion:   request.Challenge.ExpectedVersion,
		WorkspaceID:       protocol.WorkspaceID(request.Challenge.WorkspaceID),
		RunID:             protocol.RunID(request.Challenge.RunID),
		ToolRequestDigest: request.Challenge.ToolRequestDigest,
		PolicyRevision:    request.Challenge.PolicyRevision,
		Decision:          protocol.ApprovalDecision(request.Challenge.Decision),
		IssuedAt:          protocol.UnixMillis(request.Challenge.IssuedAtMs),
		ExpiresAt:         protocol.UnixMillis(request.Challenge.ExpiresAtMs),
	})
	if err != nil {
		return false
	}
	return ed25519.Verify(ed25519.PublicKey(pub), payload, sig)
}

func (h *governanceTestHarness) ResolveConversationRuntime(_ context.Context, tenantID, userID string, workspaceID domain.WorkspaceID) (domain.ConversationRuntime, error) {
	return domain.ConversationRuntime{
		TenantID: tenantID, UserID: userID, WorkspaceID: workspaceID, RuntimeID: "runtime-1",
	}, nil
}

func (h *governanceTestHarness) ClaimApprovalResolution(_ context.Context, record domain.ApprovalResolutionRecord) (domain.ApprovalResolutionRecord, bool, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	key := record.TenantID + ":" + record.ApprovalID
	if existing, ok := h.resolutions[key]; ok {
		if existing.Equivalent(record) {
			return existing, true, nil
		}
		return existing, false, domain.ErrConflict
	}
	h.resolutions[key] = record
	return record, false, nil
}

func (h *governanceTestHarness) ResolveApproval(_ context.Context, _ time.Time, _, _, _ string, cmd domain.ResolveApprovalCommand) (domain.ResolveApprovalResult, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.resolvedCmds = append(h.resolvedCmds, cmd)
	status := domain.ApprovalDenied
	if cmd.Decision == domain.ApprovalApprove {
		status = domain.ApprovalApproved
	}
	authority := cmd.Authority
	return domain.NewAcceptedApprovalResult(domain.ApprovalResolutionSummary{
		ApprovalID:   cmd.ApprovalID,
		Status:       status,
		Authority:    &authority,
		ResolvedAtMs: cmd.RespondedAtMs,
		Version:      cmd.ExpectedVersion + 1,
	}), nil
}

func buildDomainToolFact(t *testing.T, approvalID string, origin protocol.ToolRequestOrigin, cap protocol.ToolCapability, minRisk protocol.ToolRiskLevel, now time.Time) domain.ToolRequestFact {
	t.Helper()
	protoFact := protocol.ToolRequestFact{
		WorkspaceID:   "workspace-1",
		SessionID:     "session-1",
		RunID:         "run-1",
		Origin:        origin,
		Provider:      "codex-acp",
		Capability:    cap,
		MinimumRisk:   minRisk,
		PayloadDigest: protocol.ToolRequestPayloadDigest([]byte(`{"toolName":"shell"}`)),
		RequestedAt:   protocol.UnixMillis(now.UnixMilli()),
		ExpiresAt:     protocol.UnixMillis(now.Add(2 * time.Minute).UnixMilli()),
	}
	digest, err := protocol.ToolRequestFactDigest(protoFact)
	if err != nil {
		t.Fatal(err)
	}
	return domain.ToolRequestFact{
		ApprovalID:      approvalID,
		WorkspaceID:     string(protoFact.WorkspaceID),
		SessionID:       string(protoFact.SessionID),
		RunID:           string(protoFact.RunID),
		Origin:          domain.ToolRequestOrigin(protoFact.Origin),
		Provider:        protoFact.Provider,
		Capability:      domain.ToolCapability(protoFact.Capability),
		MinimumRisk:     domain.ToolRiskLevel(protoFact.MinimumRisk),
		PayloadDigest:   protoFact.PayloadDigest,
		RequestDigest:   digest,
		RequestedAt:     now,
		ExpiresAt:       now.Add(2 * time.Minute),
		ExpectedVersion: 0,
	}
}

func registerTestDevice(t *testing.T, h *governanceTestHarness, tenantID, userID, deviceID string) (domain.TrustedDeviceRecord, ed25519.PrivateKey) {
	t.Helper()
	pub, priv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	fp, err := domain.DeviceKeyFingerprint(pub)
	if err != nil {
		t.Fatal(err)
	}
	rec := domain.TrustedDeviceRecord{
		TenantID: tenantID, UserID: userID, DeviceID: deviceID,
		KeyFingerprint: fp, PublicKeyBase64: base64.RawURLEncoding.EncodeToString(pub),
		AuthorizationRevision: "auth-1", Active: true,
	}
	h.devices[tenantID+":"+userID+":"+deviceID] = rec
	return rec, priv
}

func signChallenge(t *testing.T, dev domain.TrustedDeviceRecord, priv ed25519.PrivateKey, ch domain.TrustedApprovalChallenge) domain.TrustedApprovalRequest {
	t.Helper()
	payload, err := protocol.TrustedApprovalSigningPayload(protocol.TrustedApprovalChallenge{
		ChallengeID:       protocol.CommandID(ch.ChallengeID),
		ApprovalID:        protocol.ApprovalID(ch.ApprovalID),
		ExpectedVersion:   ch.ExpectedVersion,
		WorkspaceID:       protocol.WorkspaceID(ch.WorkspaceID),
		RunID:             protocol.RunID(ch.RunID),
		ToolRequestDigest: ch.ToolRequestDigest,
		PolicyRevision:    ch.PolicyRevision,
		Decision:          protocol.ApprovalDecision(ch.Decision),
		IssuedAt:          protocol.UnixMillis(ch.IssuedAtMs),
		ExpiresAt:         protocol.UnixMillis(ch.ExpiresAtMs),
	})
	if err != nil {
		t.Fatal(err)
	}
	sig := ed25519.Sign(priv, payload)
	return domain.TrustedApprovalRequest{
		Challenge: ch,
		Authentication: domain.DeviceAuthentication{
			DeviceID:       dev.DeviceID,
			KeyFingerprint: dev.KeyFingerprint,
			Signature:      base64.RawURLEncoding.EncodeToString(sig),
		},
	}
}

func TestEvaluateAndGovernToolRequestAndMultiDeviceRace(t *testing.T) {
	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	harness := newGovernanceTestHarness()
	harness.hasPolicy = true
	harness.policy = domain.ToolPolicy{
		TenantID: "tenant-1", Revision: "policy-v1", DefaultAction: domain.ToolPolicyRequireApproval,
		Rules: []domain.ToolPolicyRule{
			{RuleID: "allow-read", Origin: domain.ToolOriginRuntimeTool, Capability: domain.ToolCapabilityWorkspaceRead, Action: domain.ToolPolicyAllow},
			{RuleID: "deny-net", Origin: domain.ToolOriginExternalCodingAgent, Capability: domain.ToolCapabilityNetworkAccess, Action: domain.ToolPolicyDeny},
			{RuleID: "allow-exec-attempt", Origin: domain.ToolOriginExternalCodingAgent, Capability: domain.ToolCapabilityProcessExecution, Action: domain.ToolPolicyAllow},
		},
		UpdatedBy: "admin-1", UpdatedAt: now,
	}

	// E4-002 + E4-006: Low-risk allow resolves directly with EnterprisePolicy authority
	readFact := buildDomainToolFact(t, "approval-read", protocol.ToolOriginRuntimeTool, protocol.ToolCapabilityWorkspaceRead, protocol.ToolRiskLow, now)
	readOutcome, err := EvaluateAndGovernToolRequest(t.Context(), harness, "tenant-1", "user-1", readFact, now)
	if err != nil || readOutcome.RequiresTrustedApproval || readOutcome.Decision.Action != domain.ToolPolicyAllow || readOutcome.RuntimeResult == nil {
		t.Fatalf("unexpected read outcome: %+v err=%v", readOutcome, err)
	}

	// E4-002 + E4-006: Deny resolves directly with EnterprisePolicy authority
	netFact := buildDomainToolFact(t, "approval-net", protocol.ToolOriginExternalCodingAgent, protocol.ToolCapabilityNetworkAccess, protocol.ToolRiskHigh, now)
	netOutcome, err := EvaluateAndGovernToolRequest(t.Context(), harness, "tenant-1", "user-1", netFact, now)
	if err != nil || netOutcome.RequiresTrustedApproval || netOutcome.Decision.Action != domain.ToolPolicyDeny || netOutcome.RuntimeResult == nil {
		t.Fatalf("unexpected deny outcome: %+v err=%v", netOutcome, err)
	}

	// E4-003: High-risk process execution cannot be downgraded even with allow rule and low minimumRisk
	execFact := buildDomainToolFact(t, "approval-exec", protocol.ToolOriginExternalCodingAgent, protocol.ToolCapabilityProcessExecution, protocol.ToolRiskLow, now)
	execOutcome, err := EvaluateAndGovernToolRequest(t.Context(), harness, "tenant-1", "user-1", execFact, now)
	if err != nil || !execOutcome.RequiresTrustedApproval || execOutcome.Decision.Action != domain.ToolPolicyRequireApproval || execOutcome.RuntimeResult != nil {
		t.Fatalf("high risk execution was not gated for trusted approval: %+v err=%v", execOutcome, err)
	}

	// E4-005 + E4-007: Concurrent multi-device race — ONLY first valid trusted device wins; losers get conflict!
	devA, privA := registerTestDevice(t, harness, "tenant-1", "user-1", "device-a")
	devB, privB := registerTestDevice(t, harness, "tenant-1", "user-1", "device-b")
	devC, privC := registerTestDevice(t, harness, "tenant-1", "user-1", "device-c")

	reqA := signChallenge(t, devA, privA, domain.TrustedApprovalChallenge{
		ChallengeID: "challenge-a", ApprovalID: "approval-exec", ExpectedVersion: 0,
		WorkspaceID: "workspace-1", RunID: "run-1", ToolRequestDigest: execFact.RequestDigest,
		PolicyRevision: "policy-v1", Decision: domain.ApprovalApprove,
		IssuedAtMs: now.UnixMilli(), ExpiresAtMs: now.Add(time.Minute).UnixMilli(),
	})
	reqB := signChallenge(t, devB, privB, domain.TrustedApprovalChallenge{
		ChallengeID: "challenge-b", ApprovalID: "approval-exec", ExpectedVersion: 0,
		WorkspaceID: "workspace-1", RunID: "run-1", ToolRequestDigest: execFact.RequestDigest,
		PolicyRevision: "policy-v1", Decision: domain.ApprovalDeny,
		IssuedAtMs: now.UnixMilli(), ExpiresAtMs: now.Add(time.Minute).UnixMilli(),
	})
	reqC := signChallenge(t, devC, privC, domain.TrustedApprovalChallenge{
		ChallengeID: "challenge-c", ApprovalID: "approval-exec", ExpectedVersion: 0,
		WorkspaceID: "workspace-1", RunID: "run-1", ToolRequestDigest: execFact.RequestDigest,
		PolicyRevision: "policy-v1", Decision: domain.ApprovalApprove,
		IssuedAtMs: now.UnixMilli(), ExpiresAtMs: now.Add(time.Minute).UnixMilli(),
	})

	requests := []domain.TrustedApprovalRequest{reqA, reqB, reqC}
	results := make([]domain.ResolveApprovalResult, len(requests))
	errs := make([]error, len(requests))
	start := make(chan struct{})
	var wg sync.WaitGroup
	for i := range requests {
		wg.Add(1)
		go func(index int) {
			defer wg.Done()
			<-start
			results[index], errs[index] = ResolveTrustedApproval(t.Context(), harness, "tenant-1", "user-1", requests[index], now)
		}(i)
	}
	close(start)
	wg.Wait()

	accepted, conflicts := 0, 0
	for i := range results {
		if errs[i] != nil {
			t.Fatalf("device %d failed unexpectedly: %v", i, errs[i])
		}
		switch results[i].Outcome {
		case domain.ApprovalOutcomeAccepted:
			accepted++
		case domain.ApprovalOutcomeConflict:
			conflicts++
		default:
			t.Fatalf("unexpected outcome for device %d: %s", i, results[i].Outcome)
		}
	}
	if accepted != 1 || conflicts != 2 {
		t.Fatalf("multi-device race invariant violated: accepted=%d conflicts=%d", accepted, conflicts)
	}
	// Runtime should have received exactly 3 commands total (read allow, net deny, and ONE winner for exec)
	if len(harness.resolvedCmds) != 3 {
		t.Fatalf("expected 3 Runtime resolve commands, got %d", len(harness.resolvedCmds))
	}
}

type factConsumerStub struct {
	cursor        uint64
	facts         []domain.RuntimeFact
	projections   []domain.ConsoleLifecycleProjection
	notifications []domain.NotificationEvent
}

func (s *factConsumerStub) GetRuntimeFactCursor(_ context.Context, _ string, _ domain.WorkspaceID) (uint64, error) {
	return s.cursor, nil
}

func (s *factConsumerStub) FetchRuntimeFacts(_ context.Context, _ time.Time, _, _, workspaceID string, after *uint64, limit uint32) (domain.RuntimeFactBatch, error) {
	minSeq := uint64(0)
	if after != nil {
		minSeq = *after
	}
	out := make([]domain.RuntimeFact, 0)
	for _, fact := range s.facts {
		if fact.SourceSequence > minSeq {
			out = append(out, fact)
			if uint32(len(out)) == limit {
				break
			}
		}
	}
	last := minSeq
	if len(out) > 0 {
		last = out[len(out)-1].SourceSequence
	}
	hasMore := false
	for _, fact := range s.facts {
		if fact.SourceSequence > last {
			hasMore = true
			break
		}
	}
	return domain.RuntimeFactBatch{
		WorkspaceID:  domain.WorkspaceID(workspaceID),
		Facts:        out,
		LastSequence: last,
		HasMore:      hasMore,
	}, nil
}

func (s *factConsumerStub) CommitRuntimeFactBatch(_ context.Context, _ string, _ domain.WorkspaceID, next uint64, projections []domain.ConsoleLifecycleProjection, notifications []domain.NotificationEvent, _ time.Time) error {
	s.cursor = next
	s.projections = append(s.projections, projections...)
	s.notifications = append(s.notifications, notifications...)
	return nil
}

func TestConsumeRuntimeFactOutboxMonotonicCursorAndFiltering(t *testing.T) {
	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	stub := &factConsumerStub{
		facts: []domain.RuntimeFact{
			{
				SourceEventID: "ev-1", WorkspaceID: "workspace-1", SourceSequence: 1, OccurredAtMs: 1000,
				FactKind: domain.RuntimeFactWorkspaceStatusChanged, PreviousStatus: "starting", CurrentStatus: "ready",
			},
			{
				SourceEventID: "ev-2", WorkspaceID: "workspace-1", SourceSequence: 2, SessionID: "session-1", OccurredAtMs: 1001,
				FactKind: domain.RuntimeFactApprovalRequested, ApprovalID: "app-1", RunID: "run-1", CurrentStatus: "pending",
			},
			{
				SourceEventID: "ev-3", WorkspaceID: "workspace-1", SourceSequence: 3, SessionID: "session-1", OccurredAtMs: 1002,
				FactKind: domain.RuntimeFactRunStatusChanged, RunID: "run-1", PreviousStatus: "running", CurrentStatus: domain.RunStatusFailed,
			},
		},
	}

	first, err := ConsumeRuntimeFactOutbox(t.Context(), stub, "tenant-1", "runtime-1", "workspace-1", 2, now)
	if err != nil || first.LastSequence != 2 || first.ProjectedCount != 2 || first.NotificationsCount != 1 || !first.HasMore {
		t.Fatalf("unexpected first batch: %+v err=%v", first, err)
	}
	second, err := ConsumeRuntimeFactOutbox(t.Context(), stub, "tenant-1", "runtime-1", "workspace-1", 2, now)
	if err != nil || second.PreviousSequence != 2 || second.LastSequence != 3 || second.ProjectedCount != 1 || second.NotificationsCount != 1 || second.HasMore {
		t.Fatalf("unexpected second batch: %+v err=%v", second, err)
	}
	empty, err := ConsumeRuntimeFactOutbox(t.Context(), stub, "tenant-1", "runtime-1", "workspace-1", 2, now)
	if err != nil || empty.ProjectedCount != 0 || empty.LastSequence != 3 {
		t.Fatalf("unexpected empty poll: %+v err=%v", empty, err)
	}
	if len(stub.projections) != 3 || len(stub.notifications) != 2 {
		t.Fatalf("projections=%d notifications=%d", len(stub.projections), len(stub.notifications))
	}
}
