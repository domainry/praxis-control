package runtimecontrol

import (
	"fmt"
	"time"
)

type RuntimeFactKind string

const (
	RuntimeFactWorkspaceStatusChanged RuntimeFactKind = "workspace_status_changed"
	RuntimeFactRuntimeStatusChanged   RuntimeFactKind = "runtime_status_changed"
	RuntimeFactRunCreated             RuntimeFactKind = "run_created"
	RuntimeFactRunStatusChanged       RuntimeFactKind = "run_status_changed"
	RuntimeFactApprovalRequested      RuntimeFactKind = "approval_requested"
	RuntimeFactApprovalResolved       RuntimeFactKind = "approval_resolved"
)

const (
	RunStatusCompleted = "completed"
	RunStatusFailed    = "failed"
)

type RuntimeFact struct {
	SourceEventID  string
	WorkspaceID    WorkspaceID
	SourceSequence uint64
	SessionID      string
	OccurredAtMs   int64
	FactKind       RuntimeFactKind
	RuntimeID      string
	RunID          string
	ApprovalID     string
	PreviousStatus string
	CurrentStatus  string
}

func (fact RuntimeFact) HasValidEnvelope(tenantID string, workspaceID WorkspaceID) bool {
	return validToolIdentifier(tenantID) && workspaceID.Validate() == nil && fact.WorkspaceID == workspaceID
}

func (fact RuntimeFact) HasValidSequenceAndTime() bool {
	return fact.SourceSequence > 0 && fact.OccurredAtMs > 0
}

type RuntimeFactBatch struct {
	WorkspaceID  WorkspaceID
	Facts        []RuntimeFact
	LastSequence uint64
	HasMore      bool
}

type ConsoleLifecycleProjection struct {
	TenantID       string
	WorkspaceID    WorkspaceID
	SessionID      string
	SourceEventID  string
	SourceSequence uint64
	FactKind       RuntimeFactKind
	RuntimeID      string
	RunID          string
	ApprovalID     string
	PreviousStatus string
	CurrentStatus  string
	OccurredAt     time.Time
	Traceparent    string
	QueueWaitMs    int64
}

func (value ConsoleLifecycleProjection) String() string {
	return fmt.Sprintf(
		"ConsoleLifecycleProjection{workspace_id:%q, sequence:%d, kind:%q, current:%q}",
		value.WorkspaceID, value.SourceSequence, value.FactKind, value.CurrentStatus,
	)
}

func (value ConsoleLifecycleProjection) GoString() string { return value.String() }

func (value ConsoleLifecycleProjection) HasValidOptionalSessionID() bool {
	return value.SessionID == "" || validToolIdentifier(value.SessionID)
}

func (value ConsoleLifecycleProjection) HasValidScope() bool {
	return validToolIdentifier(value.TenantID) && value.WorkspaceID.Validate() == nil && value.HasValidOptionalSessionID()
}

func (value ConsoleLifecycleProjection) HasValidEventEnvelope() bool {
	return validToolIdentifier(value.SourceEventID) && value.SourceSequence > 0 && !value.OccurredAt.IsZero()
}

func (value ConsoleLifecycleProjection) HasValidOptionalTraceparent() bool {
	return value.Traceparent == "" || ValidTraceparent(value.Traceparent)
}

func (value ConsoleLifecycleProjection) HasValidStatusAndTrace() bool {
	return validToolIdentifier(value.CurrentStatus) && value.HasValidOptionalTraceparent() && value.QueueWaitMs >= 0
}

func (value ConsoleLifecycleProjection) HasNoRunOrApprovalIDs() bool {
	return value.RunID == "" && value.ApprovalID == ""
}

func (value ConsoleLifecycleProjection) HasNoRuntimeOrApprovalIDs() bool {
	return value.RuntimeID == "" && value.ApprovalID == ""
}

func (value ConsoleLifecycleProjection) HasValidWorkspaceStatusTransition() bool {
	return validToolIdentifier(value.PreviousStatus) && value.RuntimeID == "" && value.HasNoRunOrApprovalIDs()
}

func (value ConsoleLifecycleProjection) HasValidRuntimeStatusTransition() bool {
	return validToolIdentifier(value.RuntimeID) && validToolIdentifier(value.PreviousStatus) && value.HasNoRunOrApprovalIDs()
}

func (value ConsoleLifecycleProjection) HasValidRunCreationFields() bool {
	return validToolIdentifier(value.RunID) && value.PreviousStatus == "" && value.HasNoRuntimeOrApprovalIDs()
}

func (value ConsoleLifecycleProjection) HasValidRunStatusTransition() bool {
	return validToolIdentifier(value.RunID) && validToolIdentifier(value.PreviousStatus) && value.HasNoRuntimeOrApprovalIDs()
}

func (value ConsoleLifecycleProjection) HasValidApprovalRequestTransition() bool {
	return validToolIdentifier(value.ApprovalID) && validToolIdentifier(value.RunID) && value.HasEmptyPreviousAndRuntime()
}

func (value ConsoleLifecycleProjection) HasEmptyPreviousAndRuntime() bool {
	return value.PreviousStatus == "" && value.RuntimeID == ""
}

func (value ConsoleLifecycleProjection) HasValidApprovalResolutionTransition() bool {
	return validToolIdentifier(value.ApprovalID) && value.RunID == "" && value.HasEmptyPreviousAndRuntime()
}

func (value ConsoleLifecycleProjection) Validate() error {
	if !value.HasValidScope() || !value.HasValidEventEnvelope() || !value.HasValidStatusAndTrace() {
		return ErrInvalid
	}
	switch value.FactKind {
	case RuntimeFactWorkspaceStatusChanged:
		if !value.HasValidWorkspaceStatusTransition() {
			return ErrInvalid
		}
	case RuntimeFactRuntimeStatusChanged:
		if !value.HasValidRuntimeStatusTransition() {
			return ErrInvalid
		}
	case RuntimeFactRunCreated:
		if !value.HasValidRunCreationFields() {
			return ErrInvalid
		}
	case RuntimeFactRunStatusChanged:
		if !value.HasValidRunStatusTransition() {
			return ErrInvalid
		}
	case RuntimeFactApprovalRequested:
		if !value.HasValidApprovalRequestTransition() {
			return ErrInvalid
		}
	case RuntimeFactApprovalResolved:
		if !value.HasValidApprovalResolutionTransition() {
			return ErrInvalid
		}
	default:
		return ErrInvalid
	}
	return nil
}

func ProjectRuntimeFact(
	tenantID string,
	workspaceID WorkspaceID,
	fact RuntimeFact,
) (ConsoleLifecycleProjection, error) {
	if !fact.HasValidEnvelope(tenantID, workspaceID) || !fact.HasValidSequenceAndTime() {
		return ConsoleLifecycleProjection{}, ErrInvalid
	}
	projection := ConsoleLifecycleProjection{
		TenantID:       tenantID,
		WorkspaceID:    workspaceID,
		SessionID:      fact.SessionID,
		SourceEventID:  fact.SourceEventID,
		SourceSequence: fact.SourceSequence,
		FactKind:       fact.FactKind,
		RuntimeID:      fact.RuntimeID,
		RunID:          fact.RunID,
		ApprovalID:     fact.ApprovalID,
		PreviousStatus: fact.PreviousStatus,
		CurrentStatus:  fact.CurrentStatus,
		OccurredAt:     time.UnixMilli(fact.OccurredAtMs).UTC(),
	}
	if err := projection.Validate(); err != nil {
		return ConsoleLifecycleProjection{}, err
	}
	return projection, nil
}

type NotificationKind string

const (
	NotificationApprovalRequested NotificationKind = "approval_requested"
	NotificationRunFailed         NotificationKind = "run_failed"
	NotificationRunCompleted      NotificationKind = "run_completed"
)

type NotificationEvent struct {
	TenantID       string
	WorkspaceID    WorkspaceID
	SessionID      string
	SourceEventID  string
	SourceSequence uint64
	Kind           NotificationKind
	RunID          string
	ApprovalID     string
	Status         string
	OccurredAt     time.Time
	Traceparent    string
	QueueWaitMs    int64
}

func (value NotificationEvent) String() string {
	return fmt.Sprintf(
		"NotificationEvent{workspace_id:%q, sequence:%d, kind:%q, status:%q}",
		value.WorkspaceID, value.SourceSequence, value.Kind, value.Status,
	)
}

func (value NotificationEvent) GoString() string { return value.String() }

func (value NotificationEvent) HasValidOptionalSessionID() bool {
	return value.SessionID == "" || validToolIdentifier(value.SessionID)
}

func (value NotificationEvent) HasValidScope() bool {
	return validToolIdentifier(value.TenantID) && value.WorkspaceID.Validate() == nil && value.HasValidOptionalSessionID()
}

func (value NotificationEvent) HasValidEventEnvelope() bool {
	return validToolIdentifier(value.SourceEventID) && value.SourceSequence > 0 && !value.OccurredAt.IsZero()
}

func (value NotificationEvent) HasValidOptionalTraceparent() bool {
	return value.Traceparent == "" || ValidTraceparent(value.Traceparent)
}

func (value NotificationEvent) HasValidStatusAndTrace() bool {
	return validToolIdentifier(value.Status) && value.HasValidOptionalTraceparent() && value.QueueWaitMs >= 0
}

func (value NotificationEvent) Validate() error {
	if !value.HasValidScope() || !value.HasValidEventEnvelope() || !value.HasValidStatusAndTrace() {
		return ErrInvalid
	}
	switch value.Kind {
	case NotificationApprovalRequested:
		if !validToolIdentifier(value.ApprovalID) || !validToolIdentifier(value.RunID) {
			return ErrInvalid
		}
	case NotificationRunFailed, NotificationRunCompleted:
		if !validToolIdentifier(value.RunID) || value.ApprovalID != "" {
			return ErrInvalid
		}
	default:
		return ErrInvalid
	}
	return nil
}

func DeriveNotificationEvent(projection ConsoleLifecycleProjection) (NotificationEvent, bool) {
	if projection.Validate() != nil {
		return NotificationEvent{}, false
	}
	switch projection.FactKind {
	case RuntimeFactApprovalRequested:
		event := NotificationEvent{
			TenantID:       projection.TenantID,
			WorkspaceID:    projection.WorkspaceID,
			SessionID:      projection.SessionID,
			SourceEventID:  projection.SourceEventID,
			SourceSequence: projection.SourceSequence,
			Kind:           NotificationApprovalRequested,
			RunID:          projection.RunID,
			ApprovalID:     projection.ApprovalID,
			Status:         projection.CurrentStatus,
			OccurredAt:     projection.OccurredAt,
			Traceparent:    projection.Traceparent,
			QueueWaitMs:    projection.QueueWaitMs,
		}
		return event, event.Validate() == nil
	case RuntimeFactRunStatusChanged:
		switch projection.CurrentStatus {
		case RunStatusFailed:
			event := NotificationEvent{
				TenantID:       projection.TenantID,
				WorkspaceID:    projection.WorkspaceID,
				SessionID:      projection.SessionID,
				SourceEventID:  projection.SourceEventID,
				SourceSequence: projection.SourceSequence,
				Kind:           NotificationRunFailed,
				RunID:          projection.RunID,
				Status:         projection.CurrentStatus,
				OccurredAt:     projection.OccurredAt,
				Traceparent:    projection.Traceparent,
				QueueWaitMs:    projection.QueueWaitMs,
			}
			return event, event.Validate() == nil
		case RunStatusCompleted:
			event := NotificationEvent{
				TenantID:       projection.TenantID,
				WorkspaceID:    projection.WorkspaceID,
				SessionID:      projection.SessionID,
				SourceEventID:  projection.SourceEventID,
				SourceSequence: projection.SourceSequence,
				Kind:           NotificationRunCompleted,
				RunID:          projection.RunID,
				Status:         projection.CurrentStatus,
				OccurredAt:     projection.OccurredAt,
				Traceparent:    projection.Traceparent,
				QueueWaitMs:    projection.QueueWaitMs,
			}
			return event, event.Validate() == nil
		}
	}
	return NotificationEvent{}, false
}

type RuntimeFactProjectionStage string

const (
	ProjectionStageCursorRead  RuntimeFactProjectionStage = "cursor_read"
	ProjectionStageFetchFacts  RuntimeFactProjectionStage = "fetch_facts"
	ProjectionStageProjectFact RuntimeFactProjectionStage = "project_fact"
	ProjectionStageCommitBatch RuntimeFactProjectionStage = "commit_batch"
	ProjectionStageConverged   RuntimeFactProjectionStage = "converged"
)

func (stage RuntimeFactProjectionStage) Validate() error {
	switch stage {
	case ProjectionStageCursorRead, ProjectionStageFetchFacts, ProjectionStageProjectFact,
		ProjectionStageCommitBatch, ProjectionStageConverged:
		return nil
	default:
		return ErrInvalid
	}
}

type RuntimeFactProjectionObservation struct {
	TenantID           string
	RuntimeID          RuntimeID
	WorkspaceID        WorkspaceID
	PreviousSequence   uint64
	AttemptedSequence  uint64
	ProjectedCount     int
	NotificationsCount int
	Stage              RuntimeFactProjectionStage
	Succeeded          bool
	AlertSignal        bool
	ObservedAt         time.Time
	Traceparent        string
	Attempt            uint32
	QueueWaitMs        int64
}

func (value RuntimeFactProjectionObservation) String() string {
	return fmt.Sprintf(
		"RuntimeFactProjectionObservation{workspace_id:%q, stage:%q, prev:%d, attempted:%d, succeeded:%t, alert:%t}",
		value.WorkspaceID, value.Stage, value.PreviousSequence, value.AttemptedSequence, value.Succeeded, value.AlertSignal,
	)
}

func (value RuntimeFactProjectionObservation) GoString() string { return value.String() }

func (value RuntimeFactProjectionObservation) HasValidTargets() bool {
	return validToolIdentifier(value.TenantID) && value.RuntimeID.Validate() == nil && value.WorkspaceID.Validate() == nil
}

func (value RuntimeFactProjectionObservation) HasValidCountsAndStage() bool {
	return value.Stage.Validate() == nil && value.ProjectedCount >= 0 && value.NotificationsCount >= 0
}

func (value RuntimeFactProjectionObservation) HasValidOptionalTraceparent() bool {
	return value.Traceparent == "" || ValidTraceparent(value.Traceparent)
}

func (value RuntimeFactProjectionObservation) HasValidTimingAndTrace() bool {
	return !value.ObservedAt.IsZero() && value.HasValidOptionalTraceparent() && value.QueueWaitMs >= 0
}

func (value RuntimeFactProjectionObservation) Validate() error {
	if !value.HasValidTargets() || !value.HasValidCountsAndStage() || !value.HasValidTimingAndTrace() {
		return ErrInvalid
	}
	if value.Succeeded && value.AlertSignal {
		return ErrInvalid
	}
	return nil
}
