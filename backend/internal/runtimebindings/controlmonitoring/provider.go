package controlmonitoring

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/domainry/domainry-monitoring-sdk/contract"
	monitoringdomain "github.com/domainry/praxis-control/internal/domain/controlmonitoring"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

const (
	ownerKey      = "control"
	windowSeconds = int64(monitoringdomain.ObservationWindow / time.Second)
)

var descriptor = contract.SealOwnerDescriptor(contract.OwnerDescriptor{
	Owner: ownerKey, Module: "praxis_control", Service: "praxis_control", Topology: "saas", FreshnessSeconds: 30,
	CapacityKeys: []string{"control.user_runtime_capacity"},
	QueueKeys: []string{
		"control.runtime_provision_commands", "control.runtime_remove_commands", "control.runtime_stop_commands",
	},
	DependencyKeys: []string{"control.node_freshness", "control.runtime_driver", "control.runtime_placement"},
	SLOKeys:        []string{"control.runtime_provision", "control.runtime_recovery"},
})

type TenantSnapshotSource interface {
	ReadControlMonitoring(context.Context, string, time.Time) (monitoringdomain.Snapshot, error)
}

type InstallationSnapshotSource interface {
	ReadControlInstallationMonitoring(context.Context, time.Time) (monitoringdomain.Snapshot, error)
}

type MonitoringSource interface {
	TenantSnapshotSource
	InstallationSnapshotSource
}

type readSnapshot func(context.Context, time.Time) (monitoringdomain.Snapshot, error)

type Provider struct {
	read       readSnapshot
	driver     domain.DriverKind
	health     *DriverHealth
	observedAt time.Time
}

func NewTenantProvider(
	source TenantSnapshotSource,
	tenantID string,
	driver domain.DriverKind,
	health *DriverHealth,
	observedAt time.Time,
) (*Provider, error) {
	tenantID = strings.TrimSpace(tenantID)
	if source == nil || tenantID == "" {
		return nil, errors.New("Control monitoring provider configuration is invalid")
	}
	return newProvider(func(ctx context.Context, at time.Time) (monitoringdomain.Snapshot, error) {
		return source.ReadControlMonitoring(ctx, tenantID, at)
	}, driver, health, observedAt)
}

func NewInstallationProvider(
	source InstallationSnapshotSource,
	driver domain.DriverKind,
	health *DriverHealth,
	observedAt time.Time,
) (*Provider, error) {
	if source == nil {
		return nil, errors.New("Control monitoring provider configuration is invalid")
	}
	return newProvider(source.ReadControlInstallationMonitoring, driver, health, observedAt)
}

func newProvider(read readSnapshot, driver domain.DriverKind, health *DriverHealth, observedAt time.Time) (*Provider, error) {
	if read == nil || driver.Validate() != nil || health == nil || observedAt.IsZero() {
		return nil, errors.New("Control monitoring provider configuration is invalid")
	}
	return &Provider{read: read, driver: driver, health: health, observedAt: observedAt.UTC()}, nil
}

func (provider *Provider) Descriptor() contract.OwnerDescriptor {
	return descriptor
}

func (provider *Provider) Observe(ctx context.Context) (contract.OwnerObservation, error) {
	if provider == nil || ctx == nil {
		return contract.OwnerObservation{}, errors.New("Control monitoring provider is unavailable")
	}
	snapshot, err := provider.read(ctx, provider.observedAt)
	if err != nil {
		return contract.OwnerObservation{}, err
	}
	if err := snapshot.Validate(); err != nil {
		return contract.OwnerObservation{}, err
	}
	observation := contract.OwnerObservation{
		Descriptor: descriptor,
		ObservedAt: snapshot.ObservedAt,
		Capacities: []contract.CapacityObservation{userRuntimeCapacity()},
		Queues: []contract.QueueObservation{
			provider.queue("control.runtime_provision_commands", snapshot.ProvisionQueue),
			provider.queue("control.runtime_remove_commands", snapshot.RemoveQueue),
			provider.queue("control.runtime_stop_commands", snapshot.StopQueue),
		},
		Dependencies: []contract.DependencyObservation{
			provider.nodeFreshness(snapshot.Runtimes),
			provider.runtimeDriver(),
			runtimePlacement(snapshot.Runtimes, snapshot.ObservedAt),
		},
		SLOInputs: []contract.SLOInput{
			provider.slo("control.runtime_provision", snapshot.ProvisionQueue),
			provider.slo("control.runtime_recovery", snapshot.RecoveryOutcomes),
		},
		Controls: []contract.ControlDescriptor{},
	}
	observation.Status = ownerStatus(observation)
	return observation.Normalize(), nil
}

func userRuntimeCapacity() contract.CapacityObservation {
	return contract.CapacityObservation{
		Key: "control.user_runtime_capacity", Owner: ownerKey, ResourceKind: "user_runtime",
		Meta:  contract.NotConfiguredMeta("control_configuration", "runtimes"),
		State: contract.CapacityStateUnknown, ThresholdProfile: "tenant_runtime_limit",
	}
}

func (provider *Provider) queue(key string, facts monitoringdomain.QueueFacts) contract.QueueObservation {
	if provider.driver != domain.DriverRemoteDocker {
		return contract.QueueObservation{
			Key: key, Owner: ownerKey, Meta: contract.NotConfiguredMeta("control_database", "commands"), State: contract.QueueStateUnknown,
		}
	}
	arrivalRate := float64(facts.Arrivals) / float64(windowSeconds)
	completionRate := float64(facts.Completions) / float64(windowSeconds)
	oldestAge := facts.OldestAge(provider.observedAt).Seconds()
	value := contract.QueueObservation{
		Key: key, Owner: ownerKey, Meta: contract.AvailableMeta(provider.observedAt, "control_database", "commands", windowSeconds),
		Depth: contract.Number(float64(facts.Depth)), OldestAgeSeconds: contract.Number(oldestAge),
		ArrivalRate: contract.Number(arrivalRate), CompletionRate: contract.Number(completionRate),
		State: queueState(facts, arrivalRate, completionRate, oldestAge),
	}
	if facts.Depth > 0 && completionRate > arrivalRate {
		value.DrainETASeconds = contract.Number(float64(facts.Depth) / (completionRate - arrivalRate))
	}
	return value
}

func queueState(facts monitoringdomain.QueueFacts, arrivalRate, completionRate, oldestAge float64) contract.QueueState {
	if facts.Depth == 0 {
		return contract.QueueStateStable
	}
	if completionRate > arrivalRate {
		return contract.QueueStateConverging
	}
	if completionRate == 0 && oldestAge > monitoringdomain.NodeFreshness.Seconds() {
		return contract.QueueStateNotConverging
	}
	return contract.QueueStateGrowing
}

func (provider *Provider) nodeFreshness(facts monitoringdomain.RuntimeFacts) contract.DependencyObservation {
	value := contract.DependencyObservation{
		Key: "control.node_freshness", Owner: ownerKey, Kind: "runtime_node", Required: provider.driver == domain.DriverRemoteDocker,
	}
	if provider.driver != domain.DriverRemoteDocker || facts.RemoteAssigned == 0 {
		value.Meta = contract.NotConfiguredMeta("control_database", "runtime_assignments")
		value.State = contract.DependencyNotConfigured
		return value
	}
	value.Meta = contract.AvailableMeta(provider.observedAt, "control_database", "runtime_assignments", 0)
	switch {
	case facts.RemoteFresh == 0:
		value.State = contract.DependencyUnavailable
	case facts.RemoteStale > 0:
		value.State = contract.DependencyDegraded
	default:
		value.State = contract.DependencyAvailable
	}
	value.ErrorRatio = contract.Number(float64(facts.RemoteStale) / float64(facts.RemoteAssigned))
	return value
}

func (provider *Provider) runtimeDriver() contract.DependencyObservation {
	value := contract.DependencyObservation{Key: "control.runtime_driver", Owner: ownerKey, Kind: "runtime_driver", Required: true}
	if provider.driver == domain.DriverRemoteDocker {
		value.Meta = contract.NotConfiguredMeta("control_reconciler", "attempts")
		value.State = contract.DependencyNotConfigured
		value.Required = false
		return value
	}
	health := provider.health.Snapshot()
	if !health.Observed() {
		value.Meta = contract.UnknownMeta("control_reconciler", "attempts", "driver_not_observed")
		value.State = contract.DependencyUnknown
		return value
	}
	if health.Stale(provider.observedAt) {
		value.Meta = contract.StaleMeta(health.AttemptedAt, "control_reconciler", "attempts", 0)
		value.State = contract.DependencyDegraded
		return value
	}
	value.Meta = contract.AvailableMeta(health.AttemptedAt, "control_reconciler", "attempts", 0)
	if health.Failed {
		value.State = contract.DependencyUnavailable
		value.ErrorRatio = contract.Number(1)
	} else {
		value.State = contract.DependencyAvailable
		value.ErrorRatio = contract.Number(0)
	}
	return value
}

func runtimePlacement(facts monitoringdomain.RuntimeFacts, observedAt time.Time) contract.DependencyObservation {
	value := contract.DependencyObservation{
		Key: "control.runtime_placement", Owner: ownerKey, Kind: "runtime_placement", Required: true,
		Meta: contract.AvailableMeta(observedAt, "control_database", "runtimes", 0),
	}
	switch {
	case facts.Failed > 0 && facts.Ready == 0:
		value.State = contract.DependencyUnavailable
	case facts.Failed > 0 || facts.Provisioning > 0 || facts.Stopping > 0:
		value.State = contract.DependencyDegraded
	default:
		value.State = contract.DependencyAvailable
	}
	if facts.Active > 0 {
		value.ErrorRatio = contract.Number(float64(facts.Failed) / float64(facts.Active))
	}
	return value
}

func (provider *Provider) slo(key string, facts monitoringdomain.QueueFacts) contract.SLOInput {
	if provider.driver != domain.DriverRemoteDocker {
		return contract.SLOInput{Key: key, Owner: ownerKey, Meta: contract.NotConfiguredMeta("control_database", "commands")}
	}
	return contract.SLOInput{
		Key: key, Owner: ownerKey, Meta: contract.AvailableMeta(provider.observedAt, "control_database", "commands", windowSeconds),
		Objective: contract.Number(0.99), Total: contract.Number(float64(facts.Completions)),
		Good: contract.Number(float64(facts.CompletedGood)), Bad: contract.Number(float64(facts.CompletedBad)),
	}
}

func ownerStatus(observation contract.OwnerObservation) contract.OwnerStatus {
	status := contract.OwnerStatusHealthy
	for _, dependency := range observation.Dependencies {
		if dependency.State == contract.DependencyUnavailable {
			return contract.OwnerStatusUnavailable
		}
		if dependency.State == contract.DependencyDegraded || dependency.State == contract.DependencyUnknown {
			status = contract.OwnerStatusDegraded
		}
	}
	for _, queue := range observation.Queues {
		if queue.State == contract.QueueStateNotConverging || queue.State == contract.QueueStateGrowing {
			status = contract.OwnerStatusDegraded
		}
	}
	return status
}
