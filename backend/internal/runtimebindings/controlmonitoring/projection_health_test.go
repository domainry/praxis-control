package controlmonitoring

import (
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestProjectionHealthRecordsAlertOnFailureAndClearsOnConvergence(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	health := NewProjectionHealth()

	health.RecordRuntimeFactProjectionOutcome(t.Context(), domain.RuntimeFactProjectionObservation{
		TenantID: "tenant-1", RuntimeID: "runtime-1", WorkspaceID: "workspace-1",
		PreviousSequence: 1, AttemptedSequence: 3, ProjectedCount: 2, NotificationsCount: 1,
		Stage: domain.ProjectionStageCommitBatch, Succeeded: false, AlertSignal: true, ObservedAt: now,
	})
	snap := health.Snapshot()
	if !snap.AlertActive || snap.TotalFailures != 1 || snap.ConsecutiveFailures != 1 ||
		snap.LastFailedStage != domain.ProjectionStageCommitBatch || snap.LastFailedSequence != 3 {
		t.Fatalf("unexpected alert snapshot after failure: %+v", snap)
	}

	health.RecordRuntimeFactProjectionOutcome(t.Context(), domain.RuntimeFactProjectionObservation{
		TenantID: "tenant-1", RuntimeID: "runtime-1", WorkspaceID: "workspace-1",
		PreviousSequence: 1, AttemptedSequence: 3, ProjectedCount: 2, NotificationsCount: 1,
		Stage: domain.ProjectionStageConverged, Succeeded: true, AlertSignal: false, ObservedAt: now.Add(time.Second),
	})
	recovered := health.Snapshot()
	if recovered.AlertActive || recovered.ConsecutiveFailures != 0 || recovered.TotalFailures != 1 || recovered.TotalAttempts != 2 {
		t.Fatalf("unexpected snapshot after convergence: %+v", recovered)
	}

	var wg sync.WaitGroup
	for i := 0; i < 4; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			_ = health.Snapshot()
		}()
	}
	wg.Wait()
}
