package runtimecontrol

import (
	"context"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestInfrastructureStatusSeparatesRuntimeNodeAndConnectionFacts(t *testing.T) {
	now := time.Date(2026, 12, 11, 12, 0, 0, 0, time.UTC)
	tests := []struct {
		name              string
		observation       InfrastructureObservation
		gatewayConfigured bool
		wantNode          InfrastructureNodeState
		wantReadiness     InfrastructureReadiness
		wantReason        InfrastructureReason
	}{
		{name: "runtime waiting", observation: infrastructureObservation(domain.DriverKubernetes, domain.StateProvisioning, now), gatewayConfigured: true,
			wantNode: InfrastructureNodeNotApplicable, wantReadiness: InfrastructureWaiting, wantReason: InfrastructureReasonRuntimeNotReady},
		{name: "gateway ready", observation: infrastructureObservation(domain.DriverKubernetes, domain.StateReady, now), gatewayConfigured: true,
			wantNode: InfrastructureNodeNotApplicable, wantReadiness: InfrastructureReady, wantReason: InfrastructureReasonReady},
		{name: "gateway absent", observation: infrastructureObservation(domain.DriverLocalDocker, domain.StateReady, now),
			wantNode: InfrastructureNodeNotApplicable, wantReadiness: InfrastructureUnavailable, wantReason: InfrastructureReasonGatewayNotConfigured},
		{name: "node missing", observation: remoteInfrastructureObservation(InfrastructureNodeUnknown, time.Time{}, false, false, now),
			wantNode: InfrastructureNodeUnknown, wantReadiness: InfrastructureUnavailable, wantReason: InfrastructureReasonNodeUnregistered},
		{name: "node stale", observation: remoteInfrastructureObservation(InfrastructureNodeOnline, now.Add(-domain.NodeHeartbeatFreshness-time.Second), true, true, now),
			wantNode: InfrastructureNodeStale, wantReadiness: InfrastructureUnavailable, wantReason: InfrastructureReasonNodeStale},
		{name: "node offline", observation: remoteInfrastructureObservation(InfrastructureNodeOffline, now.Add(-time.Second), true, true, now),
			wantNode: InfrastructureNodeOffline, wantReadiness: InfrastructureUnavailable, wantReason: InfrastructureReasonNodeOffline},
		{name: "relay unsupported", observation: remoteInfrastructureObservation(InfrastructureNodeOnline, now.Add(-time.Second), true, false, now),
			wantNode: InfrastructureNodeOnline, wantReadiness: InfrastructureUnavailable, wantReason: InfrastructureReasonRelayUnsupported},
		{name: "relay ready", observation: remoteInfrastructureObservation(InfrastructureNodeBusy, now.Add(-time.Second), true, true, now),
			wantNode: InfrastructureNodeBusy, wantReadiness: InfrastructureReady, wantReason: InfrastructureReasonReady},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			query := InfrastructureStatusQuery{
				TenantID: "tenant-a", Page: ManagementPage{Number: 1, Size: 25}, Sort: ManagementSort{Field: "updated_at", Direction: "desc"},
			}
			page, err := ListInfrastructureStatus(context.Background(), infrastructureObservationSource{value: test.observation}, query, test.gatewayConfigured, now)
			if err != nil {
				t.Fatal(err)
			}
			if len(page.Items) != 1 || page.Items[0].NodeState != test.wantNode || page.Items[0].Readiness != test.wantReadiness || page.Items[0].Reason != test.wantReason {
				t.Fatalf("item=%+v", page.Items)
			}
		})
	}
}

func infrastructureObservation(driver domain.DriverKind, state domain.RuntimeState, now time.Time) InfrastructureObservation {
	return InfrastructureObservation{
		RuntimeID: "runtime-a", UserID: "user-a", ExecutionProfile: "standard", Driver: driver, RuntimeState: state,
		NodeState: InfrastructureNodeNotApplicable, UpdatedAt: now,
	}
}

func remoteInfrastructureObservation(nodeState InfrastructureNodeState, lastSeen time.Time, registered, relay bool, now time.Time) InfrastructureObservation {
	return InfrastructureObservation{
		RuntimeID: "runtime-a", UserID: "user-a", ExecutionProfile: "standard", Driver: domain.DriverRemoteDocker,
		RuntimeState: domain.StateReady, NodeID: "node-a", NodeRegistered: registered, NodeState: nodeState,
		NodeLastSeenAt: lastSeen, SupportsEncryptedRelay: relay, UpdatedAt: now,
	}
}

type infrastructureObservationSource struct{ value InfrastructureObservation }

func (source infrastructureObservationSource) ListInfrastructureObservations(_ context.Context, query InfrastructureStatusQuery) (InfrastructureObservationPage, error) {
	return InfrastructureObservationPage{Items: []InfrastructureObservation{source.value}, Page: query.Page, Total: 1}, nil
}
