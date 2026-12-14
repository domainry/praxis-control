package runtimecontrol

import (
	"errors"
	"testing"
	"time"
)

func TestSessionLocatorObservationRequiresBoundedIdentityAndTime(t *testing.T) {
	now := time.Now().UTC()
	valid := SessionLocatorObservation{
		TenantID: "tenant-a", UserID: "user-a", WorkspaceID: "workspace-a", SessionID: "session-a", ObservedAt: now,
	}
	if err := valid.Validate(); err != nil {
		t.Fatalf("valid observation rejected: %v", err)
	}
	for name, mutate := range map[string]func(*SessionLocatorObservation){
		"tenant":    func(value *SessionLocatorObservation) { value.TenantID = "../tenant-b" },
		"user":      func(value *SessionLocatorObservation) { value.UserID = "" },
		"workspace": func(value *SessionLocatorObservation) { value.WorkspaceID = "workspace/a" },
		"session":   func(value *SessionLocatorObservation) { value.SessionID = "" },
		"time":      func(value *SessionLocatorObservation) { value.ObservedAt = time.Time{} },
	} {
		t.Run(name, func(t *testing.T) {
			candidate := valid
			mutate(&candidate)
			if err := candidate.Validate(); !errors.Is(err, ErrInvalid) {
				t.Fatalf("invalid observation returned %v", err)
			}
		})
	}
}

func TestSessionLocatorRecordRejectsReversedObservationWindow(t *testing.T) {
	now := time.Now().UTC()
	record := SessionLocatorRecord{
		TenantID: "tenant-a", UserID: "user-a", WorkspaceID: "workspace-a", SessionID: "session-a",
		FirstObservedAt: now, LastObservedAt: now.Add(-time.Millisecond),
	}
	if err := record.Validate(); !errors.Is(err, ErrInvalid) {
		t.Fatalf("reversed observation window returned %v", err)
	}
}
