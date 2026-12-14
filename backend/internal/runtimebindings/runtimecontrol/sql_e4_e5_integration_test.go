package runtimecontrol

import (
	"errors"
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestSQLApprovalResolutionConcurrentMultiDeviceRace(t *testing.T) {
	repository := newSQLiteRepository(t)

	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	digest := "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	makeRecord := func(deviceID, challengeID string, decision domain.ApprovalDecision) domain.ApprovalResolutionRecord {
		return domain.ApprovalResolutionRecord{
			TenantID: "tenant-a", ApprovalID: "approval-race-1", ExpectedVersion: 0,
			WorkspaceID: "workspace-a", RunID: "run-a", ToolRequestDigest: digest,
			PolicyRevision: "policy-1", ChallengeID: challengeID,
			AuthorityKind: domain.ApprovalAuthorityTrustedDevice, UserID: "user-a",
			DeviceID: deviceID, AuthorizationRevision: "auth-1",
			DeviceKeyFingerprint: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
			Decision:             decision,
			RespondedAt:          now, ExpiresAt: now.Add(time.Minute), ResolvedAt: now,
		}
	}

	records := []domain.ApprovalResolutionRecord{
		makeRecord("device-1", "challenge-1", domain.ApprovalApprove),
		makeRecord("device-2", "challenge-2", domain.ApprovalDeny),
		makeRecord("device-3", "challenge-3", domain.ApprovalApprove),
	}

	var wg sync.WaitGroup
	start := make(chan struct{})
	wins := make([]int, len(records))
	conflicts := make([]int, len(records))
	errs := make([]error, len(records))
	for i := range records {
		wg.Add(1)
		go func(idx int) {
			defer wg.Done()
			<-start
			_, replayed, err := repository.ClaimApprovalResolution(t.Context(), records[idx])
			switch {
			case err == nil && !replayed:
				wins[idx] = 1
			case errors.Is(err, domain.ErrConflict):
				conflicts[idx] = 1
			default:
				errs[idx] = err
			}
		}(i)
	}
	close(start)
	wg.Wait()

	totalWins, totalConflicts := 0, 0
	for i := range records {
		if errs[i] != nil {
			t.Fatalf("goroutine %d unexpected error: %v", i, errs[i])
		}
		totalWins += wins[i]
		totalConflicts += conflicts[i]
	}
	if totalWins != 1 || totalConflicts != 2 {
		t.Fatalf("expected 1 winner and 2 conflicts, got wins=%d conflicts=%d", totalWins, totalConflicts)
	}

	// Verify exact replay of winning device succeeds as idempotent replay
	winnerIdx := 0
	for i, w := range wins {
		if w == 1 {
			winnerIdx = i
		}
	}
	replayedRec, replayed, err := repository.ClaimApprovalResolution(t.Context(), records[winnerIdx])
	if err != nil || !replayed || replayedRec.DeviceID != records[winnerIdx].DeviceID {
		t.Fatalf("winner replay failed: rec=%+v replayed=%v err=%v", replayedRec, replayed, err)
	}
}

func TestSQLRuntimeFactCursorProjectionsAndNotifications(t *testing.T) {
	repository := newSQLiteRepository(t)

	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	cursor, err := repository.GetRuntimeFactCursor(t.Context(), "tenant-a", "workspace-a")
	if err != nil || cursor != 0 {
		t.Fatalf("initial cursor=%d err=%v", cursor, err)
	}

	sessionID := protocol.SessionID("session-1")
	f1, err := RuntimeFactFromProtocol(protocol.RuntimeFact{
		SourceEventID: "ev-1", WorkspaceID: "workspace-a", SourceSequence: 1, SessionID: &sessionID, OccurredAt: 1000,
		Data: protocol.NewRunCreatedFactData(protocol.RunCreatedFact{RunID: "run-1", Status: protocol.RunQueued}),
	})
	if err != nil {
		t.Fatal(err)
	}
	p1, err := domain.ProjectRuntimeFact("tenant-a", "workspace-a", f1)
	if err != nil {
		t.Fatal(err)
	}
	f2, err := RuntimeFactFromProtocol(protocol.RuntimeFact{
		SourceEventID: "ev-2", WorkspaceID: "workspace-a", SourceSequence: 2, SessionID: &sessionID, OccurredAt: 1001,
		Data: protocol.NewApprovalRequestedFactData(protocol.ApprovalRequestedFact{ApprovalID: "app-1", RunID: "run-1", Status: protocol.ApprovalPending}),
	})
	if err != nil {
		t.Fatal(err)
	}
	p2, err := domain.ProjectRuntimeFact("tenant-a", "workspace-a", f2)
	if err != nil {
		t.Fatal(err)
	}
	n2, ok := domain.DeriveNotificationEvent(p2)
	if !ok {
		t.Fatal("expected notification for approval_requested")
	}

	if err := repository.CommitRuntimeFactBatch(t.Context(), "tenant-a", "workspace-a", 2, []domain.ConsoleLifecycleProjection{p1, p2}, []domain.NotificationEvent{n2}, now); err != nil {
		t.Fatal(err)
	}

	cursor, err = repository.GetRuntimeFactCursor(t.Context(), "tenant-a", "workspace-a")
	if err != nil || cursor != 2 {
		t.Fatalf("updated cursor=%d err=%v", cursor, err)
	}

	// Reject backwards cursor regression
	if err := repository.CommitRuntimeFactBatch(t.Context(), "tenant-a", "workspace-a", 1, nil, nil, now); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("expected ErrConflict on cursor regression, got %v", err)
	}

	projections, err := repository.ListConsoleLifecycleProjections(t.Context(), "tenant-a", "workspace-a")
	if err != nil || len(projections) != 2 {
		t.Fatalf("projections=%+v err=%v", projections, err)
	}
	notifications, err := repository.ListBusinessNotifications(t.Context(), "tenant-a", "workspace-a")
	if err != nil || len(notifications) != 1 || notifications[0].Kind != domain.NotificationApprovalRequested {
		t.Fatalf("notifications=%+v err=%v", notifications, err)
	}
}
