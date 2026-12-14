package runtimecontrol

import (
	"context"
	"errors"
	"reflect"
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type runtimeSideRunState struct {
	RunID         string
	Status        string
	TerminalEvent string
	MutationCount int
}

type failingProjectionHarness struct {
	mu                 sync.Mutex
	cursor             uint64
	runtimeRunState    runtimeSideRunState
	runtimeFacts       []domain.RuntimeFact
	projections        []domain.ConsoleLifecycleProjection
	notifications      []domain.NotificationEvent
	commitErr          error
	commitAttempts     int
	monitoringOutcomes []domain.RuntimeFactProjectionObservation
}

func (h *failingProjectionHarness) GetRuntimeFactCursor(_ context.Context, _ string, _ domain.WorkspaceID) (uint64, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	return h.cursor, nil
}

func (h *failingProjectionHarness) FetchRuntimeFacts(_ context.Context, _ time.Time, _, _, workspaceID string, after *uint64, limit uint32) (domain.RuntimeFactBatch, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	minSeq := uint64(0)
	if after != nil {
		minSeq = *after
	}
	out := make([]domain.RuntimeFact, 0)
	for _, fact := range h.runtimeFacts {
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
	for _, fact := range h.runtimeFacts {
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

func (h *failingProjectionHarness) CommitRuntimeFactBatch(
	_ context.Context,
	_ string,
	_ domain.WorkspaceID,
	next uint64,
	projections []domain.ConsoleLifecycleProjection,
	notifications []domain.NotificationEvent,
	_ time.Time,
) error {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.commitAttempts++
	if h.commitErr != nil {
		return h.commitErr
	}
	h.cursor = next
	h.projections = append(h.projections, projections...)
	h.notifications = append(h.notifications, notifications...)
	return nil
}

func (h *failingProjectionHarness) RecordRuntimeFactProjectionOutcome(_ context.Context, obs domain.RuntimeFactProjectionObservation) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.monitoringOutcomes = append(h.monitoringOutcomes, obs)
}

func TestInjectedProjectionFailureRetriesAndAlertsWithoutRollingBackCompletedRun(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	initialRunState := runtimeSideRunState{
		RunID:         "run-completed-1",
		Status:        domain.RunStatusCompleted,
		TerminalEvent: "ev-3",
		MutationCount: 0,
	}
	initialFacts := []domain.RuntimeFact{
		{
			SourceEventID: "ev-1", WorkspaceID: "workspace-1", SourceSequence: 1, SessionID: "session-1", OccurredAtMs: 1000,
			FactKind: domain.RuntimeFactRunCreated, RunID: "run-completed-1", CurrentStatus: "queued",
		},
		{
			SourceEventID: "ev-2", WorkspaceID: "workspace-1", SourceSequence: 2, SessionID: "session-1", OccurredAtMs: 1001,
			FactKind: domain.RuntimeFactRunStatusChanged, RunID: "run-completed-1", PreviousStatus: "queued", CurrentStatus: "running",
		},
		{
			SourceEventID: "ev-3", WorkspaceID: "workspace-1", SourceSequence: 3, SessionID: "session-1", OccurredAtMs: 1002,
			FactKind: domain.RuntimeFactRunStatusChanged, RunID: "run-completed-1", PreviousStatus: "running", CurrentStatus: domain.RunStatusCompleted,
		},
	}

	harness := &failingProjectionHarness{
		runtimeRunState: initialRunState,
		runtimeFacts:    append([]domain.RuntimeFact(nil), initialFacts...),
	}

	// Step 1: Consume first fact (seq 1) cleanly so cursor starts at 1.
	first, err := ConsumeRuntimeFactOutboxWithObserver(t.Context(), harness, harness, "tenant-1", "runtime-1", "workspace-1", 1, now)
	if err != nil || first.LastSequence != 1 || harness.cursor != 1 {
		t.Fatalf("initial batch failed: res=%+v cursor=%d err=%v", first, harness.cursor, err)
	}

	// Step 2: Inject downstream CommitRuntimeFactBatch failure for batch [seq 2, seq 3 (run_completed)].
	injectedErr := errors.New("injected downstream projection write failure")
	harness.commitErr = injectedErr

	if _, err := ConsumeRuntimeFactOutboxWithObserver(t.Context(), harness, harness, "tenant-1", "runtime-1", "workspace-1", 10, now.Add(time.Second)); !errors.Is(err, injectedErr) {
		t.Fatalf("expected injected commit error, got %v", err)
	}

	// (a) Cursor MUST NOT advance past the failed batch (remains at 1).
	if harness.cursor != 1 {
		t.Fatalf("cursor advanced despite injected projection failure: got %d, want 1", harness.cursor)
	}
	if len(harness.projections) != 1 || len(harness.notifications) != 0 {
		t.Fatalf("partial projections/notifications persisted on failed batch: projections=%d notifications=%d", len(harness.projections), len(harness.notifications))
	}

	// (b) Monitoring observer MUST record a failure metric + alert signal for commit_batch.
	if len(harness.monitoringOutcomes) != 2 {
		t.Fatalf("expected 2 monitoring observations (initial success + injected failure), got %d", len(harness.monitoringOutcomes))
	}
	failedObs := harness.monitoringOutcomes[1]
	if failedObs.Validate() != nil || failedObs.Stage != domain.ProjectionStageCommitBatch ||
		failedObs.Succeeded || !failedObs.AlertSignal || failedObs.PreviousSequence != 1 || failedObs.AttemptedSequence != 3 {
		t.Fatalf("monitoring observer did not record expected failure alert signal: %+v", failedObs)
	}

	// (c) Completed Coding Run and Event state on Runtime side MUST NEVER be rolled back or mutated.
	if harness.runtimeRunState != initialRunState || !reflect.DeepEqual(harness.runtimeFacts, initialFacts) {
		t.Fatalf("Runtime completed Run/Event state was mutated during projection failure: run=%+v", harness.runtimeRunState)
	}

	// Step 3: Clear transient failure -> next poll retries seq 2..3 and converges cleanly!
	harness.commitErr = nil
	recovered, err := ConsumeRuntimeFactOutboxWithObserver(t.Context(), harness, harness, "tenant-1", "runtime-1", "workspace-1", 10, now.Add(2*time.Second))
	if err != nil {
		t.Fatalf("recovery poll failed after transient error cleared: %v", err)
	}
	if recovered.PreviousSequence != 1 || recovered.LastSequence != 3 || recovered.ProjectedCount != 2 || recovered.NotificationsCount != 1 || recovered.HasMore {
		t.Fatalf("unexpected recovery result: %+v", recovered)
	}
	if harness.cursor != 3 || len(harness.projections) != 3 || len(harness.notifications) != 1 || harness.notifications[0].Kind != domain.NotificationRunCompleted {
		t.Fatalf("projection did not converge cleanly: cursor=%d projections=%d notifications=%+v", harness.cursor, len(harness.projections), harness.notifications)
	}
	if harness.runtimeRunState != initialRunState || !reflect.DeepEqual(harness.runtimeFacts, initialFacts) {
		t.Fatalf("Runtime completed Run/Event state changed during recovery")
	}

	// Monitoring observer records convergence with alert cleared.
	convergedObs := harness.monitoringOutcomes[len(harness.monitoringOutcomes)-1]
	if convergedObs.Validate() != nil || convergedObs.Stage != domain.ProjectionStageConverged ||
		!convergedObs.Succeeded || convergedObs.AlertSignal || convergedObs.AttemptedSequence != 3 {
		t.Fatalf("monitoring observer did not record clean convergence: %+v", convergedObs)
	}

	// Verify concurrent post-convergence polls remain race-free and idempotent.
	var wg sync.WaitGroup
	for i := 0; i < 4; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			res, pollErr := ConsumeRuntimeFactOutbox(t.Context(), harness, "tenant-1", "runtime-1", "workspace-1", 10, now.Add(3*time.Second))
			if pollErr != nil || res.LastSequence != 3 || res.ProjectedCount != 0 {
				t.Errorf("post-convergence poll failed: res=%+v err=%v", res, pollErr)
			}
		}()
	}
	wg.Wait()
}
