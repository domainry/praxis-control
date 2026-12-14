package runtimecontrol

import "time"

type WorkspaceCommandKind string

const (
	WorkspaceCommandCreate WorkspaceCommandKind = "create"
	WorkspaceCommandStart  WorkspaceCommandKind = "start"
	WorkspaceCommandStop   WorkspaceCommandKind = "stop"
	WorkspaceCommandSleep  WorkspaceCommandKind = "sleep"
	WorkspaceCommandResume WorkspaceCommandKind = "resume"
	WorkspaceCommandDelete WorkspaceCommandKind = "delete"
)

func (value WorkspaceCommandKind) Validate() error {
	switch value {
	case WorkspaceCommandCreate, WorkspaceCommandStart, WorkspaceCommandStop, WorkspaceCommandSleep, WorkspaceCommandResume, WorkspaceCommandDelete:
		return nil
	default:
		return ErrInvalid
	}
}

type WorkspaceCommandRecord struct {
	TenantID      string
	UserID        string
	CommandID     string
	WorkspaceID   WorkspaceID
	Kind          WorkspaceCommandKind
	RequestDigest string
	ObservedState WorkspaceState
	CreatedAt     time.Time
	UpdatedAt     time.Time
	Traceparent   string
}

func (value WorkspaceCommandRecord) HasValidIdentity() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.UserID) && validIdentifier(value.CommandID)
}

func (value WorkspaceCommandRecord) HasValidTargetAndCommand() bool {
	return value.WorkspaceID.Validate() == nil && value.Kind.Validate() == nil && validPolicyRevision(value.RequestDigest)
}

func (value WorkspaceCommandRecord) HasValidStateAndTimeline() bool {
	return value.ObservedState.Validate() == nil && !value.CreatedAt.IsZero() && !value.UpdatedAt.Before(value.CreatedAt)
}

func (value WorkspaceCommandRecord) HasValidOptionalTraceparent() bool {
	return value.Traceparent == "" || ValidTraceparent(value.Traceparent)
}

func (value WorkspaceCommandRecord) Validate() error {
	if !value.HasValidIdentity() || !value.HasValidTargetAndCommand() ||
		!value.HasValidStateAndTimeline() || !value.HasValidOptionalTraceparent() {
		return ErrInvalid
	}
	return nil
}
