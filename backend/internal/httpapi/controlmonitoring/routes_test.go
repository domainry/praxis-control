package controlmonitoring

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	monitoringsdk "github.com/domainry/domainry-monitoring-sdk"
	"github.com/domainry/domainry-monitoring-sdk/contract"
	"github.com/domainry/domainry-monitoring-sdk/modulehost"
	"github.com/domainry/praxis-identity-sdk/serviceidentity"
)

var monitoringTestNow = time.Date(2026, 12, 11, 8, 0, 0, 0, time.UTC)

type verifierStub struct {
	principal serviceidentity.Principal
}

func (stub verifierStub) Verify(_ string, _ string, required serviceidentity.Grant, _ time.Time) (serviceidentity.Principal, error) {
	principal := stub.principal
	principal.Grants = []serviceidentity.Grant{required}
	return principal, nil
}

type providerFactoryStub struct {
	tenantIDs         []string
	installationReads int
}

func (stub *providerFactoryStub) Tenant(tenantID string, observedAt time.Time) (modulehost.Provider, error) {
	stub.tenantIDs = append(stub.tenantIDs, tenantID)
	return providerStub{observedAt: observedAt}, nil
}

func (stub *providerFactoryStub) Installation(observedAt time.Time) (modulehost.Provider, error) {
	stub.installationReads++
	return providerStub{observedAt: observedAt}, nil
}

var testOwnerDescriptor = contract.SealOwnerDescriptor(contract.OwnerDescriptor{
	Owner: "control", Module: "praxis_control", Service: "praxis_control", Topology: "saas", FreshnessSeconds: 30,
})

type providerStub struct{ observedAt time.Time }

func (providerStub) Descriptor() contract.OwnerDescriptor { return testOwnerDescriptor }

func (provider providerStub) Observe(context.Context) (contract.OwnerObservation, error) {
	return contract.OwnerObservation{Descriptor: testOwnerDescriptor, ObservedAt: provider.observedAt, Status: contract.OwnerStatusHealthy}, nil
}

func TestSnapshotUsesOnlyServicePrincipalTenant(t *testing.T) {
	source := &providerFactoryStub{}
	routes := monitoringTestRoutes(t, source)
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, monitoringRequest(monitoringsdk.InternalSnapshotPath, "application/json"))

	if response.Code != http.StatusOK || len(source.tenantIDs) != 1 || source.tenantIDs[0] != "tenant-from-token" {
		t.Fatalf("status=%d tenants=%v body=%s", response.Code, source.tenantIDs, response.Body.String())
	}
	for _, forbidden := range []string{"tenant-from-token", "runtime-a", "node-a", "access_token", "authorization"} {
		if strings.Contains(strings.ToLower(response.Body.String()), strings.ToLower(forbidden)) {
			t.Fatalf("snapshot leaked %q: %s", forbidden, response.Body.String())
		}
	}
}

func TestSnapshotRejectsCallerAuthoredTenantBeforeCollection(t *testing.T) {
	source := &providerFactoryStub{}
	routes := monitoringTestRoutes(t, source)
	request := monitoringRequest(monitoringsdk.InternalSnapshotPath, "application/json")
	request.Header.Set("X-Praxis-Tenant-ID", "tenant-attacker")
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, request)

	if response.Code != http.StatusBadRequest || len(source.tenantIDs) != 0 {
		t.Fatalf("status=%d tenants=%v body=%s", response.Code, source.tenantIDs, response.Body.String())
	}
}

func TestMetricsContainNoTenantOrResourceIdentifiers(t *testing.T) {
	source := &providerFactoryStub{}
	routes := monitoringTestRoutes(t, source)
	routes.verifier = verifierStub{principal: monitoringPrincipal(metricsCaller)}
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, monitoringRequest(MetricsPath, ""))

	if response.Code != http.StatusOK || len(source.tenantIDs) != 0 || source.installationReads != 1 ||
		!strings.Contains(response.Body.String(), "domainry_owner_status") ||
		strings.Contains(response.Body.String(), "tenant-from-token") || strings.Contains(response.Body.String(), "runtime-a") ||
		strings.Contains(response.Body.String(), "node-a") {
		t.Fatalf("status=%d tenants=%v installation_reads=%d body=%s", response.Code, source.tenantIDs, source.installationReads, response.Body.String())
	}
}

func TestSnapshotRejectsPrometheusScraperPrincipal(t *testing.T) {
	source := &providerFactoryStub{}
	routes := monitoringTestRoutes(t, source)
	routes.verifier = verifierStub{principal: monitoringPrincipal(metricsCaller)}
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, monitoringRequest(monitoringsdk.InternalSnapshotPath, "application/json"))

	if response.Code != http.StatusForbidden || len(source.tenantIDs) != 0 || source.installationReads != 0 {
		t.Fatalf("status=%d tenants=%v installation_reads=%d body=%s", response.Code, source.tenantIDs, source.installationReads, response.Body.String())
	}
}

func TestMetricsRejectsMonitoringSnapshotPrincipal(t *testing.T) {
	source := &providerFactoryStub{}
	routes := monitoringTestRoutes(t, source)
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, monitoringRequest(MetricsPath, ""))

	if response.Code != http.StatusForbidden || len(source.tenantIDs) != 0 || source.installationReads != 0 {
		t.Fatalf("status=%d tenants=%v installation_reads=%d body=%s", response.Code, source.tenantIDs, source.installationReads, response.Body.String())
	}
}

func TestSnapshotRejectsNonMonitoringServicePrincipal(t *testing.T) {
	source := &providerFactoryStub{}
	routes := monitoringTestRoutes(t, source)
	routes.verifier = verifierStub{principal: monitoringPrincipal("other-service")}
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, monitoringRequest(monitoringsdk.InternalSnapshotPath, "application/json"))

	if response.Code != http.StatusForbidden || len(source.tenantIDs) != 0 {
		t.Fatalf("status=%d tenants=%v body=%s", response.Code, source.tenantIDs, response.Body.String())
	}
}

func monitoringTestRoutes(t *testing.T, source *providerFactoryStub) *Routes {
	t.Helper()
	routes, err := New(
		verifierStub{principal: monitoringPrincipal(snapshotCaller)},
		source,
	)
	if err != nil {
		t.Fatal(err)
	}
	routes.now = func() time.Time { return monitoringTestNow }
	return routes
}

func monitoringPrincipal(applicationKey string) serviceidentity.Principal {
	return serviceidentity.Principal{
		Subject: "service:" + applicationKey, Audience: audience, TenantID: "tenant-from-token", ApplicationKey: applicationKey,
		WorkloadKeyID: "workload-key", AuthorizationRevision: "revision-a", Grants: []serviceidentity.Grant{snapshotGrant},
		Assurance: serviceidentity.WorkloadKeyAssurance, IssuedAt: monitoringTestNow.Add(-time.Minute), ExpiresAt: monitoringTestNow.Add(time.Minute),
	}
}

func monitoringRequest(path, accept string) *http.Request {
	request := httptest.NewRequest(http.MethodGet, path, nil)
	request.Header.Set("Authorization", "Bearer service-token")
	if accept != "" {
		request.Header.Set("Accept", accept)
	}
	return request
}
