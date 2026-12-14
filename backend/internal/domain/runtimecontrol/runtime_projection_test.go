package runtimecontrol

import (
	"encoding/json"
	"strings"
	"testing"
)

func TestProjectRuntimeFactAndDeriveBusinessNotifications(t *testing.T) {
	facts := []RuntimeFact{
		{
			SourceEventID: "event-1", WorkspaceID: "workspace-a", SourceSequence: 1, OccurredAtMs: 1000,
			FactKind: RuntimeFactWorkspaceStatusChanged, PreviousStatus: "starting", CurrentStatus: "ready",
		},
		{
			SourceEventID: "event-2", WorkspaceID: "workspace-a", SourceSequence: 2, SessionID: "session-1", OccurredAtMs: 1001,
			FactKind: RuntimeFactRunCreated, RunID: "run-1", CurrentStatus: "queued",
		},
		{
			SourceEventID: "event-3", WorkspaceID: "workspace-a", SourceSequence: 3, SessionID: "session-1", OccurredAtMs: 1002,
			FactKind: RuntimeFactRunStatusChanged, RunID: "run-1", PreviousStatus: "queued", CurrentStatus: "running",
		},
		{
			SourceEventID: "event-4", WorkspaceID: "workspace-a", SourceSequence: 4, SessionID: "session-1", OccurredAtMs: 1003,
			FactKind: RuntimeFactApprovalRequested, ApprovalID: "approval-1", RunID: "run-1", CurrentStatus: "pending",
		},
		{
			SourceEventID: "event-5", WorkspaceID: "workspace-a", SourceSequence: 5, SessionID: "session-1", OccurredAtMs: 1004,
			FactKind: RuntimeFactApprovalResolved, ApprovalID: "approval-1", CurrentStatus: "approved",
		},
		{
			SourceEventID: "event-6", WorkspaceID: "workspace-a", SourceSequence: 6, SessionID: "session-1", OccurredAtMs: 1005,
			FactKind: RuntimeFactRunStatusChanged, RunID: "run-1", PreviousStatus: "running", CurrentStatus: RunStatusFailed,
		},
		{
			SourceEventID: "event-7", WorkspaceID: "workspace-a", SourceSequence: 7, SessionID: "session-1", OccurredAtMs: 1006,
			FactKind: RuntimeFactRunStatusChanged, RunID: "run-2", PreviousStatus: "running", CurrentStatus: RunStatusCompleted,
		},
	}

	notifications := make([]NotificationEvent, 0)
	for _, fact := range facts {
		projection, err := ProjectRuntimeFact("tenant-a", "workspace-a", fact)
		if err != nil {
			t.Fatalf("sequence %d failed projection: %v", fact.SourceSequence, err)
		}
		encoded, _ := json.Marshal(projection)
		for _, forbidden := range []string{"prompt", "secret", "toolOutput", "sourceCode", "deviceId", "bearer"} {
			if strings.Contains(string(encoded), forbidden) {
				t.Fatalf("projection leaked sensitive field %q: %s", forbidden, string(encoded))
			}
		}
		if notification, ok := DeriveNotificationEvent(projection); ok {
			notifications = append(notifications, notification)
		}
	}

	if len(notifications) != 3 {
		t.Fatalf("expected exactly 3 business notifications (approval_requested, run_failed, run_completed), got %d: %+v", len(notifications), notifications)
	}
	if notifications[0].Kind != NotificationApprovalRequested || notifications[0].ApprovalID != "approval-1" {
		t.Fatalf("unexpected notification[0]: %+v", notifications[0])
	}
	if notifications[1].Kind != NotificationRunFailed || notifications[1].RunID != "run-1" {
		t.Fatalf("unexpected notification[1]: %+v", notifications[1])
	}
	if notifications[2].Kind != NotificationRunCompleted || notifications[2].RunID != "run-2" {
		t.Fatalf("unexpected notification[2]: %+v", notifications[2])
	}
}

func TestProjectRuntimeFactRejectsCrossWorkspaceFact(t *testing.T) {
	fact := RuntimeFact{
		SourceEventID: "event-1", WorkspaceID: "workspace-other", SourceSequence: 1, OccurredAtMs: 1000,
		FactKind: RuntimeFactWorkspaceStatusChanged, PreviousStatus: "starting", CurrentStatus: "ready",
	}
	if _, err := ProjectRuntimeFact("tenant-a", "workspace-a", fact); err == nil {
		t.Fatal("cross-workspace RuntimeFact was accepted into Console Projection")
	}
}
