package httpapi

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	monitoringsdk "github.com/domainry/domainry-monitoring-sdk"
	"github.com/domainry/praxis-control/internal/httpapi/artifactupload"
	"github.com/domainry/praxis-control/internal/httpapi/browseridentity"
	monitoringhttp "github.com/domainry/praxis-control/internal/httpapi/controlmonitoring"
	"github.com/domainry/praxis-control/internal/httpapi/frontendmodule"
	runtimehttp "github.com/domainry/praxis-control/internal/httpapi/runtimecontrol"
	"github.com/domainry/praxis-control/internal/httpapi/tracecontext"
	"github.com/domainry/praxis-identity-sdk/serviceidentity"
)

type RouterDependencies struct {
	PermissionUsages                     http.Handler
	Health                               http.Handler
	Management                           http.Handler
	GitHubWebhook                        http.Handler
	Nodes                                http.Handler
	Coding                               http.Handler
	Frontend                             http.Handler
	BrowserIdentity                      http.Handler
	WorkspaceResolution                  http.Handler
	ResourceDelegationWorkspaceOwnership http.Handler
	DelegatedWorkspace                   http.Handler
	RepositoryResolution                 http.Handler
	ArtifactUploads                      http.Handler
	Monitoring                           http.Handler
}

func NewRouter(dependencies RouterDependencies) (http.Handler, error) {
	if dependencies.Health == nil || dependencies.Management == nil || dependencies.Nodes == nil || dependencies.Coding == nil ||
		dependencies.Frontend == nil || dependencies.BrowserIdentity == nil || dependencies.WorkspaceResolution == nil ||
		dependencies.ResourceDelegationWorkspaceOwnership == nil || dependencies.DelegatedWorkspace == nil || dependencies.RepositoryResolution == nil ||
		dependencies.ArtifactUploads == nil || dependencies.Monitoring == nil {
		return nil, errors.New("Control HTTP router dependencies are required")
	}
	router := http.NewServeMux()
	if dependencies.PermissionUsages != nil {
		router.Handle(serviceidentity.PermissionUsagePath, dependencies.PermissionUsages)
	}
	router.Handle("/live", dependencies.Health)
	router.Handle("/ready", dependencies.Health)
	if dependencies.GitHubWebhook != nil {
		router.Handle("POST /api/github/v1/webhook", dependencies.GitHubWebhook)
	}
	router.Handle(runtimehttp.ManagementBasePath+"/", dependencies.Management)
	router.Handle(runtimehttp.NodeBasePath+"/", dependencies.Nodes)
	router.Handle(runtimehttp.CodeBasePath+"/", dependencies.Coding)
	router.Handle(frontendmodule.ModuleBasePath+"/", dependencies.Frontend)
	router.Handle(browseridentity.BasePath+"/", dependencies.BrowserIdentity)
	router.Handle("POST "+runtimehttp.WorkspaceResolutionPath, dependencies.WorkspaceResolution)
	router.Handle("POST "+runtimehttp.ResourceDelegationWorkspaceOwnershipPath, dependencies.ResourceDelegationWorkspaceOwnership)
	router.Handle("POST "+runtimehttp.DelegatedWorkspacePath, dependencies.DelegatedWorkspace)
	router.Handle("POST "+runtimehttp.RepositoryResolutionPath, dependencies.RepositoryResolution)
	router.Handle(artifactupload.BasePath+"/", dependencies.ArtifactUploads)
	router.Handle(monitoringhttp.MetricsPath, dependencies.Monitoring)
	router.Handle(monitoringsdk.InternalDescriptorPath, dependencies.Monitoring)
	router.Handle(monitoringsdk.InternalSnapshotPath, dependencies.Monitoring)
	router.HandleFunc("/", func(response http.ResponseWriter, request *http.Request) {
		setSecurityHeaders(response.Header())
		httpresponse.WriteError(response, request, httpresponse.Failure{Status: http.StatusNotFound, Code: "control.not_found", Message: "not_found"})
	})
	return tracecontext.WrapW3CTraceparent(router), nil
}

type ReadinessCheck func(context.Context) error

func NewHealthHandler(check ReadinessCheck) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		setSecurityHeaders(response.Header())
		if request.URL.Path == "/ready" {
			ctx, cancel := context.WithTimeout(request.Context(), time.Second)
			defer cancel()
			if check == nil || check(ctx) != nil {
				httpresponse.WriteError(response, request, httpresponse.Failure{Status: http.StatusServiceUnavailable, Code: "control.not_ready", Message: "not_ready"})
				return
			}
		}
		response.WriteHeader(http.StatusNoContent)
	})
}

func setSecurityHeaders(header http.Header) {
	header.Set("Cache-Control", "no-store")
	header.Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
	header.Set("Referrer-Policy", "no-referrer")
	header.Set("X-Content-Type-Options", "nosniff")
	header.Set("X-Frame-Options", "DENY")
}
