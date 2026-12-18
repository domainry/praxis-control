package controlmonitoring

import (
	"bytes"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	monitoringsdk "github.com/domainry/domainry-monitoring-sdk"
	"github.com/domainry/domainry-monitoring-sdk/contract"
	"github.com/domainry/domainry-monitoring-sdk/modulehost"
	"github.com/domainry/domainry-monitoring-sdk/openmetrics"
	"github.com/domainry/praxis-control/internal/observability"
	"github.com/domainry/praxis-identity-sdk/serviceidentity"
)

const (
	MetricsPath                 = "/metrics"
	audience                    = "praxis-control"
	snapshotCaller              = "praxis-monitoring"
	metricsCaller               = "praxis-prometheus-scraper"
	maximumServiceTokenLifetime = 5*time.Minute + 30*time.Second
	maximumServiceTokenBytes    = 16 << 10
)

var (
	snapshotGrant = serviceidentity.Grant{Resource: "monitoring.snapshot", Action: "read"}
	metricsGrant  = serviceidentity.Grant{Resource: "monitoring.metrics", Action: "read"}
)

type ServicePrincipalVerifier interface {
	Verify(string, string, serviceidentity.Grant, time.Time) (serviceidentity.Principal, error)
}

type ProviderFactory interface {
	Tenant(string, time.Time) (modulehost.Provider, error)
	Installation(time.Time) (modulehost.Provider, error)
}

type Routes struct {
	verifier  ServicePrincipalVerifier
	providers ProviderFactory
	now       func() time.Time
	mux       *http.ServeMux
}

func New(
	verifier ServicePrincipalVerifier,
	providers ProviderFactory,
) (*Routes, error) {
	if verifier == nil || providers == nil {
		return nil, errors.New("Control monitoring routes dependencies are required")
	}
	routes := &Routes{
		verifier: verifier, providers: providers,
		now: func() time.Time { return time.Now().UTC() }, mux: http.NewServeMux(),
	}
	routes.mux.HandleFunc("GET "+MetricsPath, routes.authorize(metricsCaller, metricsGrant, routes.metrics))
	routes.mux.HandleFunc("GET "+monitoringsdk.InternalDescriptorPath, routes.authorize(snapshotCaller, snapshotGrant, routes.descriptor))
	routes.mux.HandleFunc("GET "+monitoringsdk.InternalSnapshotPath, routes.authorize(snapshotCaller, snapshotGrant, routes.snapshot))
	return routes, nil
}

func (routes *Routes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setSecurityHeaders(response.Header())
	if request == nil || request.URL == nil || request.URL.RawQuery != "" || request.URL.RawPath != "" || request.URL.Fragment != "" || request.ContentLength != 0 ||
		request.Body != nil && request.Body != http.NoBody || len(request.TransferEncoding) != 0 ||
		len(request.Header.Values("Content-Type")) != 0 || hasUntrustedContextHeaders(request) {
		writeError(response, http.StatusBadRequest, "monitoring.request_invalid")
		return
	}
	routes.mux.ServeHTTP(response, request)
}

func (routes *Routes) authorize(caller string, grant serviceidentity.Grant, next func(http.ResponseWriter, *http.Request, string, time.Time)) http.HandlerFunc {
	return func(response http.ResponseWriter, request *http.Request) {
		values := request.Header.Values("Authorization")
		if len(values) != 1 || !strings.HasPrefix(values[0], "Bearer ") || strings.Count(values[0], " ") != 1 || strings.Contains(values[0], ",") {
			response.Header().Set("WWW-Authenticate", "Bearer")
			writeError(response, http.StatusUnauthorized, "monitoring.unauthorized")
			return
		}
		token := strings.TrimPrefix(values[0], "Bearer ")
		if token == "" || token != strings.TrimSpace(token) || len(token) > maximumServiceTokenBytes || strings.ContainsAny(token, "\r\n") {
			response.Header().Set("WWW-Authenticate", "Bearer")
			writeError(response, http.StatusUnauthorized, "monitoring.unauthorized")
			return
		}
		now := routes.now().UTC()
		principal, err := routes.verifier.Verify(token, audience, grant, now)
		if err != nil || principal.ApplicationKey != caller || principal.Subject != "service:"+caller ||
			principal.Audience != audience || principal.TenantID == "" || principal.AuthorizationRevision == "" ||
			principal.Assurance != serviceidentity.WorkloadKeyAssurance || len(principal.Grants) != 1 || principal.Grants[0] != grant ||
			principal.ExpiresAt.After(now.Add(maximumServiceTokenLifetime)) {
			writeError(response, http.StatusForbidden, "monitoring.forbidden")
			return
		}
		next(response, request, principal.TenantID, now)
	}
}

func (routes *Routes) descriptor(response http.ResponseWriter, request *http.Request, _ string, _ time.Time) {
	if !exactAccept(request, "application/json") {
		writeError(response, http.StatusBadRequest, "monitoring.accept_invalid")
		return
	}
	writeJSON(response, http.StatusOK, monitoringsdk.Descriptor{
		ProtocolVersion: monitoringsdk.ProtocolVersionV2,
		Mode:            monitoringsdk.DeploymentModeSaaS,
		Capabilities:    []string{monitoringsdk.CapabilitySnapshot},
	})
}

func (routes *Routes) snapshot(response http.ResponseWriter, request *http.Request, tenantID string, now time.Time) {
	if !exactAccept(request, "application/json") {
		writeError(response, http.StatusBadRequest, "monitoring.accept_invalid")
		return
	}
	host, err := routes.tenantHost(tenantID, now)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "monitoring.snapshot_unavailable")
		return
	}
	snapshot, err := modulehost.CollectSnapshotAt(request.Context(), audience, host, now)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "monitoring.snapshot_unavailable")
		return
	}
	writeJSON(response, http.StatusOK, snapshot)
}

func (routes *Routes) metrics(response http.ResponseWriter, request *http.Request, _ string, now time.Time) {
	if len(request.Header.Values("Accept")) > 1 {
		writeError(response, http.StatusBadRequest, "monitoring.accept_invalid")
		return
	}
	host, err := routes.installationHost(now)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "monitoring.metrics_unavailable")
		return
	}
	snapshot, err := modulehost.CollectSnapshotAt(request.Context(), audience, host, now)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "monitoring.metrics_unavailable")
		return
	}
	var output bytes.Buffer
	if err := openmetrics.WriteSnapshot(&output, snapshot); err != nil {
		writeError(response, http.StatusServiceUnavailable, "monitoring.metrics_unavailable")
		return
	}
	observability.WriteOTLPMetrics(&output, "praxis-control")
	response.Header().Set("Content-Type", "application/openmetrics-text; version=1.0.0; charset=utf-8")
	response.WriteHeader(http.StatusOK)
	_, _ = response.Write(output.Bytes())
	_, _ = response.Write([]byte("# EOF\n"))
}

func (routes *Routes) tenantHost(tenantID string, now time.Time) (modulehost.Host, error) {
	provider, err := routes.providers.Tenant(tenantID, now)
	if err != nil {
		return nil, err
	}
	return ownerHost{provider: provider}, nil
}

func (routes *Routes) installationHost(now time.Time) (modulehost.Host, error) {
	provider, err := routes.providers.Installation(now)
	if err != nil {
		return nil, err
	}
	return ownerHost{provider: provider}, nil
}

type ownerHost struct {
	provider modulehost.Provider
}

func (host ownerHost) Identity() contract.Identity {
	return contract.Identity{ServiceName: "praxis_control"}
}

func (host ownerHost) Providers() []modulehost.Provider {
	return []modulehost.Provider{host.provider}
}

func hasUntrustedContextHeaders(request *http.Request) bool {
	for _, name := range []string{
		"Cookie", "Origin", "Referer", "Forwarded", "X-Forwarded-For", "X-Forwarded-Host", "X-Forwarded-Proto",
		"X-Tenant-ID", "X-Domainry-Tenant-ID", "X-Praxis-Tenant-ID", "X-Organization-ID", "X-Domainry-Organization-ID",
		"X-User-ID", "X-Domainry-User-ID", "X-Principal-ID", "X-Authorization-Revision", "X-Workspace-ID",
		"DPoP", "Idempotency-Key", "Content-Encoding", "Access-Control-Request-Method", "Access-Control-Request-Headers",
		"Sec-Fetch-Site", "Sec-Fetch-Mode", "Sec-Fetch-Dest", "Sec-Fetch-User",
	} {
		if len(request.Header.Values(name)) != 0 {
			return true
		}
	}
	return false
}

func setSecurityHeaders(header http.Header) {
	header.Set("Cache-Control", "no-store")
	header.Set("Content-Security-Policy", "default-src 'none'; base-uri 'none'; frame-ancestors 'none'")
	header.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
	header.Set("Referrer-Policy", "no-referrer")
	header.Set("X-Content-Type-Options", "nosniff")
}

func writeError(response http.ResponseWriter, status int, code string) {
	httpresponse.WriteError(response, nil, httpresponse.Failure{Status: status, Code: code, Message: code})
}

func writeJSON(response http.ResponseWriter, status int, value any) {
	httpresponse.WriteJSON(response, status, value)
}

func exactAccept(request *http.Request, expected string) bool {
	values := request.Header.Values("Accept")
	return len(values) == 1 && strings.ToLower(strings.TrimSpace(values[0])) == expected
}
