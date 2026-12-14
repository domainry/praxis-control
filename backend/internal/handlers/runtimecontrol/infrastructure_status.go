package runtimecontrol

import (
	"context"
	"errors"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type InfrastructureNodeState = domain.InfrastructureNodeState

const (
	InfrastructureNodeNotApplicable = domain.InfrastructureNodeNotApplicable
	InfrastructureNodeOnline        = domain.InfrastructureNodeOnline
	InfrastructureNodeBusy          = domain.InfrastructureNodeBusy
	InfrastructureNodeSleeping      = domain.InfrastructureNodeSleeping
	InfrastructureNodeOffline       = domain.InfrastructureNodeOffline
	InfrastructureNodeStale         = domain.InfrastructureNodeStale
	InfrastructureNodeUnknown       = domain.InfrastructureNodeUnknown
)

type InfrastructureConnectionMode = domain.InfrastructureConnectionMode

const (
	InfrastructureRuntimeGateway = domain.InfrastructureRuntimeGateway
	InfrastructureEncryptedRelay = domain.InfrastructureEncryptedRelay
)

type InfrastructureReadiness = domain.InfrastructureReadiness

const (
	InfrastructureReady       = domain.InfrastructureReady
	InfrastructureWaiting     = domain.InfrastructureWaiting
	InfrastructureUnavailable = domain.InfrastructureUnavailable
)

type InfrastructureReason = domain.InfrastructureReason

const (
	InfrastructureReasonReady                = domain.InfrastructureReasonReady
	InfrastructureReasonRuntimeNotReady      = domain.InfrastructureReasonRuntimeNotReady
	InfrastructureReasonGatewayNotConfigured = domain.InfrastructureReasonGatewayNotConfigured
	InfrastructureReasonNodeUnregistered     = domain.InfrastructureReasonNodeUnregistered
	InfrastructureReasonNodeStale            = domain.InfrastructureReasonNodeStale
	InfrastructureReasonNodeOffline          = domain.InfrastructureReasonNodeOffline
	InfrastructureReasonRelayUnsupported     = domain.InfrastructureReasonRelayUnsupported
)

type InfrastructureStatusQuery = domain.InfrastructureStatusQuery
type InfrastructureObservation = domain.InfrastructureObservation
type InfrastructureObservationPage = domain.InfrastructureObservationPage

type ListInfrastructureObservationCapabilities interface {
	ListInfrastructureObservations(context.Context, InfrastructureStatusQuery) (InfrastructureObservationPage, error)
}

type InfrastructureStatusItem = domain.InfrastructureStatusItem
type InfrastructureStatusPage = domain.InfrastructureStatusPage

func ListInfrastructureStatus(
	ctx context.Context,
	capabilities ListInfrastructureObservationCapabilities,
	query InfrastructureStatusQuery,
	runtimeGatewayConfigured bool,
	now time.Time,
) (InfrastructureStatusPage, error) {
	if ctx == nil || capabilities == nil || now.IsZero() {
		return InfrastructureStatusPage{}, domain.ErrInvalid
	}
	if query.Validate() != nil {
		return InfrastructureStatusPage{}, domain.ErrInvalid
	}
	observations, err := capabilities.ListInfrastructureObservations(ctx, query)
	if err != nil {
		return InfrastructureStatusPage{}, err
	}
	if observations.Page != query.Page || observations.Total < 0 || len(observations.Items) > query.Page.Size {
		return InfrastructureStatusPage{}, errors.New("infrastructure status projection is invalid")
	}
	items := make([]InfrastructureStatusItem, len(observations.Items))
	for index, observation := range observations.Items {
		if observation.Validate() != nil || observation.NodeLastSeenAt.After(now.UTC().Add(time.Minute)) {
			return InfrastructureStatusPage{}, errors.New("infrastructure status projection is invalid")
		}
		item := infrastructureStatusFrom(observation, runtimeGatewayConfigured, now.UTC())
		if item.Validate() != nil {
			return InfrastructureStatusPage{}, errors.New("infrastructure status projection is invalid")
		}
		items[index] = item
	}
	return InfrastructureStatusPage{Items: items, Page: observations.Page, Total: observations.Total}, nil
}

func infrastructureStatusFrom(value InfrastructureObservation, runtimeGatewayConfigured bool, now time.Time) InfrastructureStatusItem {
	item := InfrastructureStatusItem{
		RuntimeID: value.RuntimeID, UserID: value.UserID, ExecutionProfile: value.ExecutionProfile, Driver: value.Driver,
		RuntimeState: value.RuntimeState, NodeState: value.NodeState, NodeLastSeenAt: value.NodeLastSeenAt, UpdatedAt: value.UpdatedAt,
	}
	if value.Driver == domain.DriverRemoteDocker {
		item.ConnectionMode = InfrastructureEncryptedRelay
	} else {
		item.ConnectionMode = InfrastructureRuntimeGateway
	}
	if value.RuntimeState != domain.StateReady {
		item.Readiness, item.Reason = InfrastructureWaiting, InfrastructureReasonRuntimeNotReady
		return item
	}
	if value.Driver != domain.DriverRemoteDocker {
		if runtimeGatewayConfigured {
			item.Readiness, item.Reason = InfrastructureReady, InfrastructureReasonReady
		} else {
			item.Readiness, item.Reason = InfrastructureUnavailable, InfrastructureReasonGatewayNotConfigured
		}
		return item
	}
	if !value.NodeRegistered {
		item.Readiness, item.Reason = InfrastructureUnavailable, InfrastructureReasonNodeUnregistered
		return item
	}
	if value.NodeLastSeenAt.Add(domain.NodeHeartbeatFreshness).Before(now) {
		item.NodeState, item.Readiness, item.Reason = InfrastructureNodeStale, InfrastructureUnavailable, InfrastructureReasonNodeStale
		return item
	}
	if value.NodeState != InfrastructureNodeOnline && value.NodeState != InfrastructureNodeBusy {
		item.Readiness, item.Reason = InfrastructureUnavailable, InfrastructureReasonNodeOffline
		return item
	}
	if !value.SupportsEncryptedRelay {
		item.Readiness, item.Reason = InfrastructureUnavailable, InfrastructureReasonRelayUnsupported
		return item
	}
	item.Readiness, item.Reason = InfrastructureReady, InfrastructureReasonReady
	return item
}
