package runtimecontrol

import "time"

type RuntimeCommandKind string

const (
	CommandCreate RuntimeCommandKind = "create"
	CommandStart  RuntimeCommandKind = "start"
	CommandStop   RuntimeCommandKind = "stop"
	CommandDelete RuntimeCommandKind = "delete"
)

func (value RuntimeCommandKind) Validate() error {
	switch value {
	case CommandCreate, CommandStart, CommandStop, CommandDelete:
		return nil
	default:
		return ErrInvalid
	}
}

type RuntimeCommandStatus string

const (
	CommandPending   RuntimeCommandStatus = "pending"
	CommandDelivered RuntimeCommandStatus = "delivered"
	CommandCompleted RuntimeCommandStatus = "completed"
	CommandFailed    RuntimeCommandStatus = "failed"
)

func (value RuntimeCommandStatus) Validate() error {
	switch value {
	case CommandPending, CommandDelivered, CommandCompleted, CommandFailed:
		return nil
	default:
		return ErrInvalid
	}
}

type QueuedRuntimeCommand struct {
	CommandID   string
	Kind        RuntimeCommandKind
	Order       uint16
	Status      RuntimeCommandStatus
	Reason      string
	Sleep       bool
	Owner       Owner
	Spec        RuntimeSpec
	CreatedAt   time.Time
	DeliveredAt time.Time
	Traceparent string
	Attempt     uint32
	QueueWaitMs int64
}

func (value QueuedRuntimeCommand) HasValidIdentity() bool {
	return validIdentifier(value.CommandID) && value.Kind.Validate() == nil && value.Order > 0
}

func (value QueuedRuntimeCommand) IsQueueableStatus() bool {
	return value.Status == CommandPending || value.Status == CommandDelivered
}

func (value QueuedRuntimeCommand) HasValidRemoteRuntimeTarget() bool {
	return value.Owner.Validate() == nil && value.Spec.Validate() == nil && value.Owner.TenantID == value.Spec.TenantID
}

func (value QueuedRuntimeCommand) HasConsistentDeliveryTimestamps() bool {
	if value.CreatedAt.IsZero() {
		return false
	}
	if value.Status == CommandPending {
		return value.DeliveredAt.IsZero()
	}
	return !value.DeliveredAt.IsZero()
}

func (value QueuedRuntimeCommand) HasValidTraceAndQueueWait() bool {
	return (value.Traceparent == "" || ValidTraceparent(value.Traceparent)) && value.QueueWaitMs >= 0
}

func (value QueuedRuntimeCommand) Validate() error {
	if !value.HasValidIdentity() || !value.IsQueueableStatus() || !value.HasValidRemoteRuntimeTarget() ||
		value.Spec.Driver != DriverRemoteDocker || !value.HasConsistentDeliveryTimestamps() || !value.HasValidTraceAndQueueWait() {
		return ErrInvalid
	}
	if value.Kind == CommandStop {
		if !validIdentifier(value.Reason) {
			return ErrInvalid
		}
	} else if value.Reason != "" || value.Sleep {
		return ErrInvalid
	}
	return nil
}

type RuntimeCommandObservation struct {
	TenantID        string
	RuntimeID       RuntimeID
	OwnerKey        OwnerKey
	FencingRevision uint64
	Status          string
}

func (value RuntimeCommandObservation) HasValidRuntimeScope() bool {
	return validIdentifier(value.TenantID) && value.RuntimeID.Validate() == nil && value.OwnerKey.Validate() == nil
}

func (value RuntimeCommandObservation) Validate() error {
	if !value.HasValidRuntimeScope() || value.FencingRevision == 0 || !validIdentifier(value.Status) {
		return ErrInvalid
	}
	return nil
}
