package runtimecontrol

import (
	"context"
	"errors"
	"strings"
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	"github.com/domainry/praxis-control/internal/runtimebindings/controlmonitoring"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func seedRuntimeAndWorkspace(t *testing.T, repository *SQLRepository, tenantID, userID string, runtimeID domain.RuntimeID, ownerKey domain.OwnerKey, workspaceID domain.WorkspaceID, now time.Time) {
	t.Helper()
	owner := domain.Owner{TenantID: tenantID, UserID: userID, ExecutionProfile: "standard"}
	spec := integrationSpec(tenantID, string(runtimeID), string(ownerKey))
	reserved, err := repository.Reserve(t.Context(), owner, spec)
	if err != nil {
		t.Fatal(err)
	}
	wsSpec := domain.WorkspaceSpec{
		DisplayName:         "Primary Workspace",
		CodingAgentProvider: "codex",
		CodingAgentMode:     domain.CodingAgentApprove,
		ExecutionProfile:    "standard",
		WorkspaceDiskBytes:  10 << 30,
	}
	policyRev, err := wsSpec.PolicyRevision()
	if err != nil {
		t.Fatal(err)
	}
	workspace := domain.Workspace{
		TenantID:         tenantID,
		WorkspaceID:      workspaceID,
		OwnerKey:         reserved.OwnerKey,
		Spec:             wsSpec,
		RelativePath:     "/workspaces/" + string(workspaceID),
		PolicyRevision:   policyRev,
		DesiredState:     domain.WorkspaceDesiredReady,
		State:            domain.WorkspacePending,
		DesiredRevision:  1,
		DesiredCommandID: "cmd-create-" + string(workspaceID),
		CreatedAt:        now,
		UpdatedAt:        now,
	}
	cmd := domain.WorkspaceCommandRecord{
		TenantID:      tenantID,
		UserID:        userID,
		CommandID:     workspace.DesiredCommandID,
		WorkspaceID:   workspaceID,
		Kind:          domain.WorkspaceCommandCreate,
		RequestDigest: "sha256:" + strings.Repeat("a", 64),
		ObservedState: domain.WorkspacePending,
		CreatedAt:     now,
		UpdatedAt:     now,
	}
	if _, _, err := repository.CreateWorkspaceCommand(t.Context(), owner, workspace, cmd); err != nil {
		t.Fatal(err)
	}
}

func TestSQLResolveRuntimeWorkspaceOwnerAndExternalAgentUsageCursor(t *testing.T) {
	repository := newSQLiteRepository(t)
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)

	seedRuntimeAndWorkspace(t, repository, "tenant-a", "user-authoritative", "runtime-a", "owner-a", "workspace-a", now)

	resolved, err := repository.ResolveRuntimeWorkspaceOwner(t.Context(), "tenant-a", "runtime-a", "workspace-a")
	if err != nil {
		t.Fatalf("ResolveRuntimeWorkspaceOwner failed: %v", err)
	}
	if resolved.TenantID != "tenant-a" || resolved.UserID != "user-authoritative" ||
		resolved.RuntimeID != "runtime-a" || resolved.WorkspaceID != "workspace-a" ||
		resolved.ExecutionProfile != "standard" {
		t.Fatalf("unexpected resolved owner: %+v", resolved)
	}

	// Cross-tenant lookup must fail with ErrNotFound
	if _, err := repository.ResolveRuntimeWorkspaceOwner(t.Context(), "tenant-b", "runtime-a", "workspace-a"); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("expected ErrNotFound for cross-tenant owner lookup, got %v", err)
	}

	// ExternalAgentUsage cursor starts at 0, advances monotonically, rejects regression
	cursor, err := repository.GetExternalAgentUsageCursor(t.Context(), "tenant-a", "workspace-a")
	if err != nil || cursor != 0 {
		t.Fatalf("initial usage cursor=%d err=%v", cursor, err)
	}
	if err := repository.AdvanceExternalAgentUsageCursor(t.Context(), "tenant-a", "workspace-a", 5, now); err != nil {
		t.Fatalf("AdvanceExternalAgentUsageCursor(5) failed: %v", err)
	}
	cursor, err = repository.GetExternalAgentUsageCursor(t.Context(), "tenant-a", "workspace-a")
	if err != nil || cursor != 5 {
		t.Fatalf("updated usage cursor=%d err=%v", cursor, err)
	}
	if err := repository.AdvanceExternalAgentUsageCursor(t.Context(), "tenant-a", "workspace-a", 3, now); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("expected ErrConflict on usage cursor regression, got %v", err)
	}
}

func TestSQLVerifiedDeliveryReceiptIdempotencyAndConflict(t *testing.T) {
	repository := newSQLiteRepository(t)
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	branch := "feat/sql-delivery"
	head := "1234567890abcdef1234567890abcdef12345678"

	receipt, err := domain.EvaluateDeliveryReceipt(domain.DeliveryEvidenceBundle{
		Owner: domain.RuntimeWorkspaceOwner{
			TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a", WorkspaceID: "workspace-a", ExecutionProfile: "standard",
		},
		ExpectedSessionID: "session-a",
		ExpectedRunID:     "run-a",
		ExecutionEvidence: domain.RuntimeExecutionEvidence{
			ContractVersion: domain.ExecutionEvidenceContractVersion,
			WorkspaceID:     "workspace-a",
			SessionID:       "session-a",
			RunID:           "run-a",
			RunStatus:       domain.ExecutionRunCompleted,
			ObservedAt:      now.UnixMilli(),
			Repository: domain.ExecutionRepositoryFact{
				Branch: &branch, Head: &head, Clean: true, ObservedChangeCount: 0,
			},
			PullRequest: domain.ExecutionPullRequestObservation{
				Provider: "github",
				PullRequest: &domain.ExecutionPullRequestFact{
					Number: 77, Title: "Verified delivery", State: "OPEN",
					URL: "https://github.com/domainry/praxis-control/pull/77", HeadRefName: branch, BaseRefName: "main",
				},
			},
		},
		TestReceipt: &domain.ObservedTestReceipt{
			ReceiptID: "test-77", TenantID: "tenant-a", RuntimeID: "runtime-a", WorkspaceID: "workspace-a",
			SessionID: "session-a", RunID: "run-a", CommitSHA: head, SuiteID: "unit", Status: domain.VerificationReceiptPassed, ObservedAt: now,
		},
		DeployReceipt: &domain.ObservedDeployReceipt{
			ReceiptID: "deploy-77", TenantID: "tenant-a", RuntimeID: "runtime-a", WorkspaceID: "workspace-a",
			SessionID: "session-a", RunID: "run-a", CommitSHA: head, Environment: "staging", DeploymentID: "dep-77", Status: domain.VerificationReceiptPassed, ObservedAt: now,
		},
	}, domain.DeliveryVerificationPolicy{
		RequireCleanRepository: true, RequirePullRequest: true, RequireTestReceipt: true, RequireDeployReceipt: true,
	}, now)
	if err != nil {
		t.Fatal(err)
	}

	stored, replayed, err := repository.RecordVerifiedDeliveryReceipt(t.Context(), receipt)
	if err != nil || replayed || !stored.Equivalent(receipt) {
		t.Fatalf("first RecordVerifiedDeliveryReceipt failed: replayed=%t err=%v", replayed, err)
	}

	// Concurrent idempotent replays under -race
	var wg sync.WaitGroup
	for i := 0; i < 4; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			got, wasReplayed, callErr := repository.RecordVerifiedDeliveryReceipt(t.Context(), receipt)
			if callErr != nil || !wasReplayed || !got.Equivalent(receipt) {
				t.Errorf("idempotent replay failed: replayed=%t err=%v", wasReplayed, callErr)
			}
		}()
	}
	wg.Wait()

	// Conflicting receipt for same (tenant, workspace, run) must fail with ErrConflict
	conflicting := receipt
	conflicting.ReceiptID = strings.Repeat("f", 64)
	if _, _, err := repository.RecordVerifiedDeliveryReceipt(t.Context(), conflicting); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("expected ErrConflict on conflicting delivery receipt, got %v", err)
	}

	loaded, err := repository.GetVerifiedDeliveryReceipt(t.Context(), "tenant-a", "workspace-a", "run-a")
	if err != nil || !loaded.Equivalent(receipt) {
		t.Fatalf("GetVerifiedDeliveryReceipt mismatch: loaded=%+v err=%v", loaded, err)
	}
}

type sqlFaultInjectedFactCaps struct {
	repo        *SQLRepository
	facts       []protocol.RuntimeFact
	injectFault bool
}

func (c *sqlFaultInjectedFactCaps) GetRuntimeFactCursor(ctx context.Context, tenantID string, workspaceID domain.WorkspaceID) (uint64, error) {
	return c.repo.GetRuntimeFactCursor(ctx, tenantID, workspaceID)
}

func (c *sqlFaultInjectedFactCaps) FetchRuntimeFacts(_ context.Context, _ time.Time, _, _, workspaceID string, after *uint64, limit uint32) (domain.RuntimeFactBatch, error) {
	minSeq := uint64(0)
	if after != nil {
		minSeq = *after
	}
	out := make([]protocol.RuntimeFact, 0)
	for _, fact := range c.facts {
		if uint64(fact.SourceSequence) > minSeq {
			out = append(out, fact)
			if uint32(len(out)) == limit {
				break
			}
		}
	}
	last := protocol.EventSequence(minSeq)
	if len(out) > 0 {
		last = out[len(out)-1].SourceSequence
	}
	return RuntimeFactBatchFromProtocol(protocol.RuntimeFactBatch{
		WorkspaceID:  protocol.WorkspaceID(workspaceID),
		Facts:        out,
		LastSequence: last,
		HasMore:      false,
	})
}

func (c *sqlFaultInjectedFactCaps) CommitRuntimeFactBatch(
	ctx context.Context,
	tenantID string,
	workspaceID domain.WorkspaceID,
	nextSequence uint64,
	projections []domain.ConsoleLifecycleProjection,
	notifications []domain.NotificationEvent,
	now time.Time,
) error {
	if c.injectFault {
		cancelled, cancel := context.WithCancel(ctx)
		cancel()
		return c.repo.CommitRuntimeFactBatch(cancelled, tenantID, workspaceID, nextSequence, projections, notifications, now)
	}
	return c.repo.CommitRuntimeFactBatch(ctx, tenantID, workspaceID, nextSequence, projections, notifications, now)
}

func TestSQLInjectedCommitFailureTriggersAlertAndConvergesOnRetry(t *testing.T) {
	repository := newSQLiteRepository(t)
	health := controlmonitoring.NewProjectionHealth()
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	sessionID := protocol.SessionID("session-sql-1")

	caps := &sqlFaultInjectedFactCaps{
		repo:        repository,
		injectFault: true,
		facts: []protocol.RuntimeFact{
			{
				SourceEventID: "ev-1", WorkspaceID: "workspace-sql-1", SourceSequence: 1, SessionID: &sessionID, OccurredAt: 1000,
				Data: protocol.NewRunCreatedFactData(protocol.RunCreatedFact{RunID: "run-sql-1", Status: protocol.RunQueued}),
			},
			{
				SourceEventID: "ev-2", WorkspaceID: "workspace-sql-1", SourceSequence: 2, SessionID: &sessionID, OccurredAt: 1001,
				Data: protocol.NewRunStatusFactData(protocol.RunStatusFact{RunID: "run-sql-1", Previous: protocol.RunRunning, Current: protocol.RunCompleted}),
			},
		},
	}

	// Injected SQLite commit failure: cursor stays 0, no projections persisted, alert activates
	if _, err := handlers.ConsumeRuntimeFactOutboxWithObserver(t.Context(), caps, health, "tenant-a", "runtime-a", "workspace-sql-1", 10, now); err == nil {
		t.Fatal("expected CommitRuntimeFactBatch to fail with injected cancelled context")
	}
	cursor, err := repository.GetRuntimeFactCursor(t.Context(), "tenant-a", "workspace-sql-1")
	if err != nil || cursor != 0 {
		t.Fatalf("cursor advanced despite SQLite rollback: cursor=%d err=%v", cursor, err)
	}
	projections, err := repository.ListConsoleLifecycleProjections(t.Context(), "tenant-a", "workspace-sql-1")
	if err != nil || len(projections) != 0 {
		t.Fatalf("projections persisted despite rollback: %+v err=%v", projections, err)
	}
	snap := health.Snapshot()
	if !snap.AlertActive || snap.TotalFailures != 1 || snap.LastFailedStage != domain.ProjectionStageCommitBatch {
		t.Fatalf("expected active projection alert in monitoring health: %+v", snap)
	}

	// Clear transient SQL failure -> next poll converges cleanly and clears alert
	caps.injectFault = false
	res, err := handlers.ConsumeRuntimeFactOutboxWithObserver(t.Context(), caps, health, "tenant-a", "runtime-a", "workspace-sql-1", 10, now.Add(time.Second))
	if err != nil || res.LastSequence != 2 || res.ProjectedCount != 2 || res.NotificationsCount != 1 {
		t.Fatalf("recovery poll failed: res=%+v err=%v", res, err)
	}
	cursor, err = repository.GetRuntimeFactCursor(t.Context(), "tenant-a", "workspace-sql-1")
	if err != nil || cursor != 2 {
		t.Fatalf("expected converged cursor 2, got %d err=%v", cursor, err)
	}
	notifications, err := repository.ListBusinessNotifications(t.Context(), "tenant-a", "workspace-sql-1")
	if err != nil || len(notifications) != 1 || notifications[0].Kind != domain.NotificationRunCompleted {
		t.Fatalf("expected NotificationRunCompleted after recovery, got %+v err=%v", notifications, err)
	}
	if recovered := health.Snapshot(); recovered.AlertActive || recovered.ConsecutiveFailures != 0 || recovered.TotalFailures != 1 {
		t.Fatalf("expected cleared alert after convergence: %+v", recovered)
	}
}
