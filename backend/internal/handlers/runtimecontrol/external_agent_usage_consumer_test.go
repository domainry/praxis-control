package runtimecontrol

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type externalUsageConsumerStub struct {
	mu                     sync.Mutex
	owner                  domain.RuntimeWorkspaceOwner
	cursor                 uint64
	observations           []domain.ExternalAgentUsageObservation
	forwarded              []domain.AdvisoryExternalAgentUsage
	seenObservationIDs     map[string]domain.AdvisoryExternalAgentUsage
	nativeLedgerDebits     int
	failOnObservationID    string
	failOnce               bool
	tamperReceiptTrusted   bool
	tamperReceiptDebited   bool
	batchWorkspaceOverride string
}

func newExternalUsageConsumerStub(owner domain.RuntimeWorkspaceOwner, obs []domain.ExternalAgentUsageObservation) *externalUsageConsumerStub {
	return &externalUsageConsumerStub{
		owner:              owner,
		observations:       obs,
		seenObservationIDs: make(map[string]domain.AdvisoryExternalAgentUsage),
	}
}

func (s *externalUsageConsumerStub) ResolveRuntimeWorkspaceOwner(_ context.Context, tenantID string, runtimeID domain.RuntimeID, workspaceID domain.WorkspaceID) (domain.RuntimeWorkspaceOwner, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.owner.TenantID == "" {
		return domain.RuntimeWorkspaceOwner{}, domain.ErrNotFound
	}
	return s.owner, nil
}

func (s *externalUsageConsumerStub) GetExternalAgentUsageCursor(_ context.Context, _ string, _ domain.WorkspaceID) (uint64, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.cursor, nil
}

func (s *externalUsageConsumerStub) FetchExternalAgentUsageObservations(_ context.Context, _ time.Time, _, _, workspaceID string, after *uint64, limit uint32) (domain.ExternalAgentUsageObservationBatch, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	minSeq := uint64(0)
	if after != nil {
		minSeq = *after
	}
	out := make([]domain.ExternalAgentUsageObservation, 0)
	for _, obs := range s.observations {
		if obs.SourceSequence > minSeq {
			out = append(out, obs)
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
	for _, obs := range s.observations {
		if obs.SourceSequence > last {
			hasMore = true
			break
		}
	}
	ws := workspaceID
	if s.batchWorkspaceOverride != "" {
		ws = s.batchWorkspaceOverride
	}
	return domain.ExternalAgentUsageObservationBatch{
		WorkspaceID:  domain.WorkspaceID(ws),
		Observations: out,
		LastSequence: last,
		HasMore:      hasMore,
	}, nil
}

func (s *externalUsageConsumerStub) ForwardAdvisoryExternalAgentUsage(_ context.Context, advisory domain.AdvisoryExternalAgentUsage) (domain.AdvisoryExternalAgentUsageReceipt, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.failOnObservationID != "" && advisory.ObservationID == s.failOnObservationID {
		if s.failOnce {
			s.failOnObservationID = ""
		}
		return domain.AdvisoryExternalAgentUsageReceipt{}, errors.New("transient usage service outage")
	}
	if advisory.UsageTrusted || advisory.LedgerDebitAllowed {
		s.nativeLedgerDebits++
	}
	s.forwarded = append(s.forwarded, advisory)
	_, replayed := s.seenObservationIDs[advisory.ObservationID]
	s.seenObservationIDs[advisory.ObservationID] = advisory
	return domain.AdvisoryExternalAgentUsageReceipt{
		ObservationID: advisory.ObservationID,
		UsageSource:   domain.ExternalAgentUsageSource,
		UsageTrusted:  s.tamperReceiptTrusted,
		LedgerDebited: s.tamperReceiptDebited,
		Replayed:      replayed,
		RecordedAt:    advisory.ObservedAt,
	}, nil
}

func (s *externalUsageConsumerStub) AdvanceExternalAgentUsageCursor(_ context.Context, _ string, _ domain.WorkspaceID, next uint64, _ time.Time) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if next < s.cursor {
		return domain.ErrConflict
	}
	s.cursor = next
	return nil
}

func sampleUsageObservations(workspaceID string, now time.Time) []domain.ExternalAgentUsageObservation {
	return []domain.ExternalAgentUsageObservation{
		{
			ObservationID: "usage_obs_1", WorkspaceID: domain.WorkspaceID(workspaceID), SourceSequence: 1,
			SessionID: "session-1", RunID: "run-1", MessageID: "msg-1",
			AgentProvider: "codex-acp", ProviderModel: "openai/gpt-5.2",
			Tokens:       domain.ObservedExternalAgentTokens{Input: 1000, Output: 400, CacheRead: 100, CacheWrite: 50},
			ObservedAtMs: now.UnixMilli(),
		},
		{
			ObservationID: "usage_obs_2", WorkspaceID: domain.WorkspaceID(workspaceID), SourceSequence: 2,
			SessionID: "session-1", RunID: "run-1", MessageID: "msg-2",
			AgentProvider: "claude-code", ProviderModel: "anthropic/claude-opus",
			Tokens:       domain.ObservedExternalAgentTokens{Input: 2000, Output: 600},
			ObservedAtMs: now.UnixMilli(),
		},
		{
			ObservationID: "usage_obs_3", WorkspaceID: domain.WorkspaceID(workspaceID), SourceSequence: 3,
			SessionID: "session-1", RunID: "run-2", MessageID: "msg-3",
			AgentProvider: "codex-acp", ProviderModel: "openai/gpt-5.2",
			Tokens:       domain.ObservedExternalAgentTokens{Input: 500, Output: 250},
			ObservedAtMs: now.UnixMilli(),
		},
	}
}

func TestConsumeExternalAgentUsageDerivesOwnershipFromControlAndNeverDebitsLedger(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	owner := domain.RuntimeWorkspaceOwner{
		TenantID:         "tenant-authoritative",
		UserID:           "user-authoritative",
		RuntimeID:        "runtime-authoritative",
		WorkspaceID:      "workspace-authoritative",
		ExecutionProfile: "external-agent",
	}
	stub := newExternalUsageConsumerStub(owner, sampleUsageObservations("workspace-authoritative", now))

	res1, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, owner.TenantID, owner.RuntimeID, owner.WorkspaceID, 2, now)
	if err != nil || res1.PreviousSequence != 0 || res1.LastSequence != 2 || res1.ForwardedCount != 2 || res1.ReplayedCount != 0 || !res1.HasMore {
		t.Fatalf("unexpected first usage batch result: %+v err=%v", res1, err)
	}
	if stub.nativeLedgerDebits != 0 {
		t.Fatalf("advisory external agent usage triggered %d native ledger debits", stub.nativeLedgerDebits)
	}
	for _, item := range stub.forwarded {
		if item.TenantID != owner.TenantID || item.UserID != owner.UserID || item.RuntimeID != owner.RuntimeID || item.WorkspaceID != owner.WorkspaceID {
			t.Fatalf("ownership was not bound from Control owner record: %+v", item)
		}
		if item.UsageTrusted || item.LedgerDebitAllowed || item.UsageSource != domain.ExternalAgentUsageSource {
			t.Fatalf("advisory usage must be untrusted and non-debiting: %+v", item)
		}
	}

	res2, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, owner.TenantID, owner.RuntimeID, owner.WorkspaceID, 2, now)
	if err != nil || res2.PreviousSequence != 2 || res2.LastSequence != 3 || res2.ForwardedCount != 1 || res2.HasMore {
		t.Fatalf("unexpected second usage batch result: %+v err=%v", res2, err)
	}

	empty, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, owner.TenantID, owner.RuntimeID, owner.WorkspaceID, 2, now)
	if err != nil || empty.ForwardedCount != 0 || empty.LastSequence != 3 {
		t.Fatalf("unexpected empty usage poll: %+v err=%v", empty, err)
	}
}

func TestConsumeExternalAgentUsageRejectsTamperedOwnershipAndTrustedReceipts(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	owner := domain.RuntimeWorkspaceOwner{
		TenantID:         "tenant-1",
		UserID:           "user-1",
		RuntimeID:        "runtime-1",
		WorkspaceID:      "workspace-1",
		ExecutionProfile: "external-agent",
	}

	t.Run("owner binding mismatch rejected before fetching", func(t *testing.T) {
		tamperedOwner := owner
		tamperedOwner.TenantID = "tenant-spoofed"
		stub := newExternalUsageConsumerStub(tamperedOwner, sampleUsageObservations("workspace-1", now))
		if _, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, "tenant-1", "runtime-1", "workspace-1", 10, now); !errors.Is(err, domain.ErrObservationDrift) {
			t.Fatalf("expected ErrObservationDrift on owner mismatch, got %v", err)
		}
		if len(stub.forwarded) != 0 || stub.cursor != 0 {
			t.Fatalf("tampered owner forwarded=%d cursor=%d", len(stub.forwarded), stub.cursor)
		}
	})

	t.Run("cross-workspace observation from Runtime rejected", func(t *testing.T) {
		obs := sampleUsageObservations("workspace-1", now)
		obs[0].WorkspaceID = "workspace-other"
		stub := newExternalUsageConsumerStub(owner, obs)
		if _, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, "tenant-1", "runtime-1", "workspace-1", 10, now); !errors.Is(err, domain.ErrObservationDrift) {
			t.Fatalf("expected ErrObservationDrift on cross-workspace observation, got %v", err)
		}
		if len(stub.forwarded) != 0 || stub.cursor != 0 {
			t.Fatalf("cross-workspace observation forwarded=%d cursor=%d", len(stub.forwarded), stub.cursor)
		}
	})

	t.Run("downstream receipt claiming usage_trusted=true rejected without advancing cursor", func(t *testing.T) {
		stub := newExternalUsageConsumerStub(owner, sampleUsageObservations("workspace-1", now))
		stub.tamperReceiptTrusted = true
		if _, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, "tenant-1", "runtime-1", "workspace-1", 10, now); !errors.Is(err, domain.ErrObservationDrift) {
			t.Fatalf("expected ErrObservationDrift when downstream claims usage_trusted=true, got %v", err)
		}
		if stub.cursor != 0 {
			t.Fatalf("cursor advanced despite tampered trusted receipt: %d", stub.cursor)
		}
	})

	t.Run("downstream receipt claiming ledger_debited=true rejected without advancing cursor", func(t *testing.T) {
		stub := newExternalUsageConsumerStub(owner, sampleUsageObservations("workspace-1", now))
		stub.tamperReceiptDebited = true
		if _, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, "tenant-1", "runtime-1", "workspace-1", 10, now); !errors.Is(err, domain.ErrObservationDrift) {
			t.Fatalf("expected ErrObservationDrift when downstream claims ledger_debited=true, got %v", err)
		}
		if stub.cursor != 0 {
			t.Fatalf("cursor advanced despite ledger debit receipt: %d", stub.cursor)
		}
	})
}

func TestConsumeExternalAgentUsageIdempotentReplayAfterTransientFailure(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	owner := domain.RuntimeWorkspaceOwner{
		TenantID:         "tenant-1",
		UserID:           "user-1",
		RuntimeID:        "runtime-1",
		WorkspaceID:      "workspace-1",
		ExecutionProfile: "external-agent",
	}
	stub := newExternalUsageConsumerStub(owner, sampleUsageObservations("workspace-1", now))
	stub.failOnObservationID = "usage_obs_2"
	stub.failOnce = true

	// First attempt fails on observation 2 after observation 1 succeeded -> cursor MUST remain at 0
	if _, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, owner.TenantID, owner.RuntimeID, owner.WorkspaceID, 2, now); err == nil {
		t.Fatal("expected transient failure on observation 2")
	}
	if stub.cursor != 0 {
		t.Fatalf("cursor advanced despite mid-batch failure: %d", stub.cursor)
	}

	// Retry replays observation 1 idempotently and forwards observation 2 cleanly, advancing cursor to 2
	res, err := ConsumeExternalAgentUsageOutbox(t.Context(), stub, owner.TenantID, owner.RuntimeID, owner.WorkspaceID, 2, now)
	if err != nil {
		t.Fatalf("retry after transient failure failed: %v", err)
	}
	if res.PreviousSequence != 0 || res.LastSequence != 2 || res.ForwardedCount != 2 || res.ReplayedCount != 1 || !res.HasMore {
		t.Fatalf("unexpected retry result: %+v", res)
	}
	if stub.cursor != 2 || stub.nativeLedgerDebits != 0 {
		t.Fatalf("cursor=%d debits=%d", stub.cursor, stub.nativeLedgerDebits)
	}

	// Concurrent safe polling under -race
	var wg sync.WaitGroup
	for i := 0; i < 4; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			_, _ = ConsumeExternalAgentUsageOutbox(t.Context(), stub, owner.TenantID, owner.RuntimeID, owner.WorkspaceID, 10, now)
		}()
	}
	wg.Wait()
	if stub.cursor != 3 || len(stub.seenObservationIDs) != 3 || stub.nativeLedgerDebits != 0 {
		t.Fatalf("concurrent convergence failed: cursor=%d unique=%d debits=%d", stub.cursor, len(stub.seenObservationIDs), stub.nativeLedgerDebits)
	}
}
