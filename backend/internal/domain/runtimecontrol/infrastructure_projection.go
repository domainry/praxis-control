package runtimecontrol

import "time"

type InfrastructureNodeState string

const (
	InfrastructureNodeNotApplicable InfrastructureNodeState = "not_applicable"
	InfrastructureNodeOnline        InfrastructureNodeState = "online"
	InfrastructureNodeBusy          InfrastructureNodeState = "busy"
	InfrastructureNodeSleeping      InfrastructureNodeState = "sleeping"
	InfrastructureNodeOffline       InfrastructureNodeState = "offline"
	InfrastructureNodeStale         InfrastructureNodeState = "stale"
	InfrastructureNodeUnknown       InfrastructureNodeState = "unknown"
)

func (value InfrastructureNodeState) Validate() error {
	switch value {
	case InfrastructureNodeNotApplicable, InfrastructureNodeOnline, InfrastructureNodeBusy, InfrastructureNodeSleeping,
		InfrastructureNodeOffline, InfrastructureNodeStale, InfrastructureNodeUnknown:
		return nil
	default:
		return ErrInvalid
	}
}

type InfrastructureConnectionMode string

const (
	InfrastructureRuntimeGateway InfrastructureConnectionMode = "runtime_gateway"
	InfrastructureEncryptedRelay InfrastructureConnectionMode = "encrypted_relay"
)

func (value InfrastructureConnectionMode) Validate() error {
	if value != InfrastructureRuntimeGateway && value != InfrastructureEncryptedRelay {
		return ErrInvalid
	}
	return nil
}

type InfrastructureReadiness string

const (
	InfrastructureReady       InfrastructureReadiness = "ready"
	InfrastructureWaiting     InfrastructureReadiness = "waiting"
	InfrastructureUnavailable InfrastructureReadiness = "unavailable"
)

func (value InfrastructureReadiness) Validate() error {
	if value != InfrastructureReady && value != InfrastructureWaiting && value != InfrastructureUnavailable {
		return ErrInvalid
	}
	return nil
}

type InfrastructureReason string

const (
	InfrastructureReasonReady                InfrastructureReason = "ready"
	InfrastructureReasonRuntimeNotReady      InfrastructureReason = "runtime_not_ready"
	InfrastructureReasonGatewayNotConfigured InfrastructureReason = "gateway_not_configured"
	InfrastructureReasonNodeUnregistered     InfrastructureReason = "node_unregistered"
	InfrastructureReasonNodeStale            InfrastructureReason = "node_stale"
	InfrastructureReasonNodeOffline          InfrastructureReason = "node_offline"
	InfrastructureReasonRelayUnsupported     InfrastructureReason = "relay_unsupported"
)

func (value InfrastructureReason) Validate() error {
	switch value {
	case InfrastructureReasonReady, InfrastructureReasonRuntimeNotReady, InfrastructureReasonGatewayNotConfigured,
		InfrastructureReasonNodeUnregistered, InfrastructureReasonNodeStale, InfrastructureReasonNodeOffline, InfrastructureReasonRelayUnsupported:
		return nil
	default:
		return ErrInvalid
	}
}

type InfrastructureStatusQuery struct {
	TenantID         string
	Page             ManagementPage
	Sort             ManagementSort
	Driver           DriverKind
	UserID           string
	ExecutionProfile string
}

func (value InfrastructureStatusQuery) HasValidPagination() bool {
	return ValidTenantID(value.TenantID) && value.Page.Validate() == nil && value.Sort.Validate(map[string]struct{}{
		"updated_at": {}, "state": {}, "user_id": {},
	}) == nil
}

func (value InfrastructureStatusQuery) HasValidOptionalDriver() bool {
	return value.Driver == "" || value.Driver.Validate() == nil
}

func (value InfrastructureStatusQuery) HasValidOptionalUser() bool {
	return value.UserID == "" || ValidScopeIdentifier(value.UserID)
}

func (value InfrastructureStatusQuery) HasValidOptionalProfile() bool {
	return value.ExecutionProfile == "" || ValidScopeIdentifier(value.ExecutionProfile)
}

func (value InfrastructureStatusQuery) Validate() error {
	if !value.HasValidPagination() || !value.HasValidOptionalDriver() ||
		!value.HasValidOptionalUser() || !value.HasValidOptionalProfile() {
		return ErrInvalid
	}
	return nil
}

type InfrastructureObservation struct {
	RuntimeID              RuntimeID
	UserID                 string
	ExecutionProfile       string
	Driver                 DriverKind
	RuntimeState           RuntimeState
	NodeID                 NodeID
	NodeRegistered         bool
	NodeState              InfrastructureNodeState
	NodeLastSeenAt         time.Time
	SupportsEncryptedRelay bool
	UpdatedAt              time.Time
}

func (value InfrastructureObservation) HasValidRuntimeIdentity() bool {
	return value.RuntimeID.Validate() == nil && ValidScopeIdentifier(value.UserID) && ValidScopeIdentifier(value.ExecutionProfile)
}

func (value InfrastructureObservation) HasValidRuntimeState() bool {
	return value.Driver.Validate() == nil && value.RuntimeState.Validate() == nil && !value.UpdatedAt.IsZero()
}

func (value InfrastructureObservation) HasEmptyNodeBinding() bool {
	return value.NodeID == "" && !value.NodeRegistered && value.NodeState == InfrastructureNodeNotApplicable
}

func (value InfrastructureObservation) HasNoNodeActivity() bool {
	return value.NodeLastSeenAt.IsZero() && !value.SupportsEncryptedRelay
}

func (value InfrastructureObservation) IsRegisteredLiveNodeState() bool {
	return value.NodeState == InfrastructureNodeOnline || value.NodeState == InfrastructureNodeBusy
}

func (value InfrastructureObservation) IsRegisteredInactiveNodeState() bool {
	return value.NodeState == InfrastructureNodeSleeping || value.NodeState == InfrastructureNodeOffline
}

func (value InfrastructureObservation) HasRegisteredNodeState() bool {
	return value.IsRegisteredLiveNodeState() || value.IsRegisteredInactiveNodeState()
}

func (value InfrastructureObservation) Validate() error {
	if !value.HasValidRuntimeIdentity() || !value.HasValidRuntimeState() {
		return ErrInvalid
	}
	if value.Driver != DriverRemoteDocker {
		if !value.HasEmptyNodeBinding() || !value.HasNoNodeActivity() {
			return ErrInvalid
		}
		return nil
	}
	if value.NodeID == "" || value.NodeID.Validate() != nil {
		return ErrInvalid
	}
	if !value.NodeRegistered {
		if value.NodeState != InfrastructureNodeUnknown || !value.HasNoNodeActivity() {
			return ErrInvalid
		}
		return nil
	}
	if !value.HasRegisteredNodeState() || value.NodeLastSeenAt.IsZero() {
		return ErrInvalid
	}
	return nil
}

type InfrastructureObservationPage struct {
	Items []InfrastructureObservation
	Page  ManagementPage
	Total int64
}

type InfrastructureStatusItem struct {
	RuntimeID        RuntimeID
	UserID           string
	ExecutionProfile string
	Driver           DriverKind
	RuntimeState     RuntimeState
	NodeState        InfrastructureNodeState
	NodeLastSeenAt   time.Time
	ConnectionMode   InfrastructureConnectionMode
	Readiness        InfrastructureReadiness
	Reason           InfrastructureReason
	UpdatedAt        time.Time
}

func (value InfrastructureStatusItem) HasValidRuntimeIdentity() bool {
	return value.RuntimeID.Validate() == nil && ValidScopeIdentifier(value.UserID) && ValidScopeIdentifier(value.ExecutionProfile)
}

func (value InfrastructureStatusItem) HasValidRuntimeStatus() bool {
	return value.Driver.Validate() == nil && value.RuntimeState.Validate() == nil && value.NodeState.Validate() == nil
}

func (value InfrastructureStatusItem) HasValidReadinessFields() bool {
	return value.ConnectionMode.Validate() == nil && value.Readiness.Validate() == nil && value.Reason.Validate() == nil
}

func (value InfrastructureStatusItem) HasConsistentReadinessReason() bool {
	switch value.Readiness {
	case InfrastructureReady:
		return value.Reason == InfrastructureReasonReady
	case InfrastructureWaiting:
		return value.Reason == InfrastructureReasonRuntimeNotReady
	case InfrastructureUnavailable:
		return value.Reason != InfrastructureReasonReady && value.Reason != InfrastructureReasonRuntimeNotReady
	default:
		return false
	}
}

func (value InfrastructureStatusItem) Validate() error {
	if !value.HasValidRuntimeIdentity() || !value.HasValidRuntimeStatus() ||
		!value.HasValidReadinessFields() || value.UpdatedAt.IsZero() {
		return ErrInvalid
	}
	if value.Driver == DriverRemoteDocker {
		if value.ConnectionMode != InfrastructureEncryptedRelay || value.NodeState == InfrastructureNodeNotApplicable {
			return ErrInvalid
		}
	} else if value.ConnectionMode != InfrastructureRuntimeGateway || value.NodeState != InfrastructureNodeNotApplicable || !value.NodeLastSeenAt.IsZero() {
		return ErrInvalid
	}
	if !value.HasConsistentReadinessReason() {
		return ErrInvalid
	}
	return nil
}

type InfrastructureStatusPage struct {
	Items []InfrastructureStatusItem
	Page  ManagementPage
	Total int64
}
