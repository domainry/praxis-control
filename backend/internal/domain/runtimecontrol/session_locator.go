package runtimecontrol

import "time"

type SessionLocatorObservation struct {
	TenantID    string
	UserID      string
	WorkspaceID WorkspaceID
	SessionID   string
	ObservedAt  time.Time
}

func (value SessionLocatorObservation) HasValidIdentity() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.UserID) && value.WorkspaceID.Validate() == nil
}

func (value SessionLocatorObservation) Validate() error {
	if !value.HasValidIdentity() || !validIdentifier(value.SessionID) || value.ObservedAt.IsZero() {
		return ErrInvalid
	}
	return nil
}

type SessionLocatorRecord struct {
	TenantID        string
	UserID          string
	WorkspaceID     WorkspaceID
	SessionID       string
	FirstObservedAt time.Time
	LastObservedAt  time.Time
}

func (value SessionLocatorRecord) Validate() error {
	if (SessionLocatorObservation{
		TenantID: value.TenantID, UserID: value.UserID, WorkspaceID: value.WorkspaceID,
		SessionID: value.SessionID, ObservedAt: value.FirstObservedAt,
	}).Validate() != nil || value.LastObservedAt.Before(value.FirstObservedAt) {
		return ErrInvalid
	}
	return nil
}
