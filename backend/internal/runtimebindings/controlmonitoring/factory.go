package controlmonitoring

import (
	"errors"
	"time"

	"github.com/domainry/domainry-monitoring-sdk/modulehost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type ProviderFactory struct {
	source MonitoringSource
	driver domain.DriverKind
	health *DriverHealth
}

func NewProviderFactory(source MonitoringSource, driver domain.DriverKind, health *DriverHealth) (*ProviderFactory, error) {
	if source == nil || driver.Validate() != nil || health == nil {
		return nil, errors.New("Control monitoring provider factory configuration is invalid")
	}
	return &ProviderFactory{source: source, driver: driver, health: health}, nil
}

func (factory *ProviderFactory) Tenant(tenantID string, observedAt time.Time) (modulehost.Provider, error) {
	if factory == nil {
		return nil, errors.New("Control monitoring provider factory is unavailable")
	}
	return NewTenantProvider(factory.source, tenantID, factory.driver, factory.health, observedAt)
}

func (factory *ProviderFactory) Installation(observedAt time.Time) (modulehost.Provider, error) {
	if factory == nil {
		return nil, errors.New("Control monitoring provider factory is unavailable")
	}
	return NewInstallationProvider(factory.source, factory.driver, factory.health, observedAt)
}
