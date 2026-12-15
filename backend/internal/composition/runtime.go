package composition

import (
	"context"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identitybrowser "github.com/domainry/domainry-identity-sdk/browsergateway"
	"github.com/domainry/praxis-control/internal/composition/controlcommands"
	"github.com/domainry/praxis-control/internal/composition/databasehost"
	"github.com/domainry/praxis-control/internal/composition/guardclient"
	"github.com/domainry/praxis-control/internal/composition/identityclient"
	"github.com/domainry/praxis-control/internal/composition/noderegistry"
	"github.com/domainry/praxis-control/internal/composition/relayconnections"
	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	runtimecomposition "github.com/domainry/praxis-control/internal/composition/runtimecontrol"
	"github.com/domainry/praxis-control/internal/composition/runtimeidentityclient"
	"github.com/domainry/praxis-control/internal/composition/serviceprincipal"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	runtimehandlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	"github.com/domainry/praxis-control/internal/httpapi"
	"github.com/domainry/praxis-control/internal/httpapi/artifactupload"
	"github.com/domainry/praxis-control/internal/httpapi/browseridentity"
	monitoringhttp "github.com/domainry/praxis-control/internal/httpapi/controlmonitoring"
	conversationhttp "github.com/domainry/praxis-control/internal/httpapi/conversation"
	"github.com/domainry/praxis-control/internal/httpapi/frontendmodule"
	runtimehttp "github.com/domainry/praxis-control/internal/httpapi/runtimecontrol"
	"github.com/domainry/praxis-control/internal/httpapi/tracecontext"
	monitoringbindings "github.com/domainry/praxis-control/internal/runtimebindings/controlmonitoring"
	runtimebinding "github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol"
	"github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol/artifactstore"
	"github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol/kubernetesdriver"
	"github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol/localdockerdriver"
	"github.com/domainry/praxis-identity-sdk/delegatedaccess"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const servicePort = "31900"

func Run(options Options) error {
	startupContext, cancelStartup := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancelStartup()

	connectionRegistry, err := runtimeconnections.NewRegistry(options.ConnectionPolicy)
	if err != nil {
		return err
	}
	connectionRegistry.SetNativeModelResolver(options.Runtime.NativeModelRoute)
	guard, err := guardclient.Open(options.Guard)
	if err != nil {
		return err
	}
	host, err := databasehost.Open(startupContext, options.Database)
	if err != nil {
		return err
	}
	defer host.Close()
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		return err
	}
	repository, err := runtimebinding.NewSQLRepository(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		return err
	}
	if err := repository.Prepare(startupContext, migrations); err != nil {
		return err
	}
	artifactObjects, err := artifactstore.Open(options.ArtifactDirectory)
	if err != nil {
		return err
	}

	identity, err := identityclient.Open(startupContext, options.Identity)
	if err != nil {
		return err
	}
	defer identity.Close(context.Background())
	if err := identity.ReconcilePermissions(startupContext, runtimehttp.PermissionSourceOwner(), runtimehttp.PermissionDefinitions()); err != nil {
		return err
	}
	runtimeIdentity, err := runtimeidentityclient.Open(options.RuntimeIdentity)
	if err != nil {
		return err
	}
	servicePrincipalVerifier, err := serviceprincipal.Open(options.ServicePrincipal)
	if err != nil {
		return err
	}
	driverHealth := monitoringbindings.NewDriverHealth()
	var runtimeReconciliation func(context.Context, time.Time) error
	var runtimeDriver runtimehandlers.RuntimeDriverCapabilities
	if options.Runtime.RuntimeDriverCapabilities() == domain.DriverKubernetes || options.Runtime.RuntimeDriverCapabilities() == domain.DriverLocalDocker {
		accessSecrets, secretErr := runtimecomposition.OpenRuntimeAccessSecretsFromEnvironment()
		if secretErr != nil {
			return secretErr
		}
		defer accessSecrets.Close()
		bootstrapIssuer, bootstrapErr := runtimecomposition.NewBootstrapIssuer(runtimeIdentity, accessSecrets)
		if bootstrapErr != nil {
			return bootstrapErr
		}
		connectionBinder, bindingErr := runtimecomposition.NewDirectConnectionBinder(connectionRegistry, accessSecrets)
		if bindingErr != nil {
			return bindingErr
		}
		switch options.Runtime.RuntimeDriverCapabilities() {
		case domain.DriverKubernetes:
			if options.Kubernetes == nil {
				return errors.New("Kubernetes Runtime configuration is required")
			}
			runtimeDriver, err = kubernetesdriver.OpenInCluster(*options.Kubernetes)
		case domain.DriverLocalDocker:
			if options.LocalDocker == nil {
				return errors.New("Local Docker Runtime configuration is required")
			}
			runtimeDriver, err = localdockerdriver.Open(startupContext, *options.LocalDocker)
		}
		if err != nil {
			return err
		}
		runtimeReconciliation = func(ctx context.Context, now time.Time) error {
			err := runtimehandlers.ReconcileRuntimes(
				ctx, repository, repository, bootstrapIssuer, runtimeDriver, connectionBinder, options.Runtime.RuntimeDriverCapabilities(), now,
			)
			driverHealth.Record(now, err)
			return err
		}
	}
	idleRuntimeReconciliation := func(ctx context.Context, now time.Time) error {
		return runtimehandlers.ReconcileIdleRuntimes(
			ctx, repository, connectionRegistry, runtimeDriver, options.Runtime.RuntimeDriverCapabilities(), now,
		)
	}
	nodeRegistration, err := noderegistry.Open(options.NodeRegistry)
	if err != nil {
		return err
	}
	monitoringProviders, err := monitoringbindings.NewProviderFactory(repository, options.Runtime.RuntimeDriverCapabilities(), driverHealth)
	if err != nil {
		return err
	}
	monitoring, err := monitoringhttp.New(servicePrincipalVerifier, monitoringProviders)
	if err != nil {
		return err
	}
	commandSigner, err := controlcommands.Open(options.CommandSigning)
	if err != nil {
		return err
	}
	defer commandSigner.Close()
	relay, err := relayconnections.Open(options.Relay, connectionRegistry, repository, runtimeIdentity)
	if err != nil {
		return err
	}
	management, err := runtimehttp.NewManagementHandler(runtimehttp.Config{
		AllowedOrigins:           options.ManagementOrigins,
		Development:              options.Identity.Development,
		RuntimeGatewayConfigured: options.Relay.RuntimeGatewayPublicOrigin != "",
		RequestSnapshot: func(ctx context.Context, principal domain.SnapshotRequestPrincipal, request protocol.CreateRuntimeSnapshotRequest, now time.Time) (protocol.SnapshotCommandAccepted, error) {
			accepted, requestErr := runtimehandlers.RequestRuntimeSnapshot(ctx, repository, connectionRegistry, principal, domain.RuntimeSnapshotRequest{
				CommandID: string(request.CommandID), RuntimeID: domain.RuntimeID(request.RuntimeID), SnapshotID: string(request.SnapshotID),
			}, now)
			if requestErr != nil {
				return protocol.SnapshotCommandAccepted{}, requestErr
			}
			status := protocol.SnapshotCreating
			switch accepted.ObservedState {
			case domain.SnapshotReady:
				status = protocol.SnapshotReady
			case domain.SnapshotFailed:
				status = protocol.SnapshotFailed
			}
			return protocol.SnapshotCommandAccepted{
				CommandID: protocol.CommandID(accepted.CommandID), RuntimeID: protocol.RuntimeID(accepted.RuntimeID),
				SnapshotID: protocol.SnapshotID(accepted.SnapshotID), ObservedStatus: status,
			}, nil
		},
	}, identity.Authenticator(), identity.Authorization(), controlManagementApplication{repository: repository, policy: options.Runtime}, repository, repository)
	if err != nil {
		return err
	}
	artifactUploads, err := artifactupload.NewRoutes(repository, artifactObjects, nil)
	if err != nil {
		return err
	}
	nodes, err := runtimehttp.NewNodeHandler(runtimehttp.NodeApplicationFunctions{
		Register: func(ctx context.Context, request domain.NodeRegistrationRequest, now time.Time) error {
			return runtimehandlers.RegisterNode(ctx, repository, nodeRegistration, request, now)
		},
		Heartbeat: func(ctx context.Context, request domain.NodeHeartbeatRequest, now time.Time) (domain.NodeHeartbeatResult, error) {
			return runtimehandlers.ProcessNodeHeartbeat(ctx, repository, runtimeIdentity, connectionRegistry, relay, nodeRegistration, request, now)
		},
	}, commandSigner, nil)
	if err != nil {
		return err
	}
	conversationApplication := controlConversationApplication{repository: repository, runtimes: connectionRegistry, guard: guard}
	conversations, err := conversationhttp.NewHandler(
		conversationhttp.Config{}, identity.Authenticator(), conversationApplication, conversationApplication, conversationApplication, relay, conversationApplication,
	)
	if err != nil {
		return err
	}
	workspaceOperations := runtimehttp.WorkspaceOperations{
		Configuration: func() protocol.ControlConfiguration {
			return options.Runtime.ControlConfiguration()
		},
		Nodes: func(ctx context.Context, tenantID, userID string) (protocol.NodeList, error) {
			items, listErr := repository.ListNodesForUser(ctx, tenantID, userID)
			return protocol.NodeList{Items: items}, listErr
		},
		Execute: func(ctx context.Context, tenantID, userID string, command protocol.WorkspaceCommand, now time.Time) (protocol.WorkspaceCommandResult, error) {
			input, inputErr := workspaceApplicationCommand(command)
			if inputErr != nil {
				return protocol.WorkspaceCommandResult{}, inputErr
			}
			result, executeErr := runtimehandlers.ExecuteWorkspaceCommand(ctx, repository, options.Runtime, connectionRegistry, tenantID, userID, input, now)
			if executeErr != nil {
				return protocol.WorkspaceCommandResult{}, executeErr
			}
			return workspaceProtocolResult(result)
		},
	}
	workspaceAPI, err := runtimehttp.NewWorkspaceHandler(runtimehttp.Config{
		AllowedOrigins: options.ManagementOrigins,
		Development:    options.Identity.Development,
	}, identity.Authenticator(), workspaceOperations)
	if err != nil {
		return err
	}
	workspaceResolution, err := runtimehttp.NewWorkspaceResolutionHandler(servicePrincipalVerifier, runtimehttp.ConversationRuntimeResolverFunc(
		func(ctx context.Context, tenantID, userID string, workspaceID domain.WorkspaceID) (domain.ConversationRuntime, error) {
			return runtimehandlers.ResolveConversationRuntime(ctx, repository, tenantID, userID, workspaceID)
		},
	))
	if err != nil {
		return err
	}
	resourceDelegationWorkspaceOwnership, err := runtimehttp.NewResourceDelegationWorkspaceOwnershipHandler(servicePrincipalVerifier, runtimehttp.WorkspaceOwnershipVerifierFunc(
		func(ctx context.Context, tenantID, userID string, workspaceID domain.WorkspaceID) error {
			return runtimehandlers.VerifyWorkspaceOwnership(ctx, repository, tenantID, userID, workspaceID)
		},
	))
	if err != nil {
		return err
	}
	delegatedVerifier, err := delegatedaccess.LoadVerifier(options.ServicePrincipal.Issuer, options.ServicePrincipal.TrustBundleFile)
	if err != nil {
		return err
	}
	delegatedWorkspace, err := runtimehttp.NewDelegatedWorkspaceHandler(delegatedVerifier, runtimeIdentity, runtimehttp.WorkspaceOwnershipVerifierFunc(
		func(ctx context.Context, tenantID, userID string, workspaceID domain.WorkspaceID) error {
			return runtimehandlers.VerifyWorkspaceOwnership(ctx, repository, tenantID, userID, workspaceID)
		},
	), workspaceOperations.Execute)
	if err != nil {
		return err
	}
	repositoryResolution, err := runtimehttp.NewRepositoryResolutionHandler(servicePrincipalVerifier, runtimehttp.RepositoryResolverFunc(
		func(ctx context.Context, input domain.RepositoryResolutionRequest) (domain.RepositoryResolution, error) {
			return runtimehandlers.ResolveRepository(ctx, repository, input)
		},
	))
	if err != nil {
		return err
	}
	coding := http.NewServeMux()
	coding.Handle(runtimehttp.CodeBasePath+"/config", workspaceAPI)
	coding.Handle(runtimehttp.CodeBasePath+"/nodes", workspaceAPI)
	coding.Handle(runtimehttp.CodeBasePath+"/workspaces/command", workspaceAPI)
	coding.Handle(conversationhttp.BasePath+"/", conversations)
	frontend, err := frontendmodule.NewRoutes()
	if err != nil {
		return err
	}
	browserGateway, err := identity.BrowserGateway(identitybrowser.Config{
		AllowGlobalApplication: true,
		ApplicationKey:         identitysdk.ApplicationKey(identityclient.Audience),
		Cookie: identitybrowser.CookieConfig{
			Name: "praxis_control_identity_refresh", Path: browseridentity.BasePath, Secure: !options.Identity.Development, SameSite: http.SameSiteLaxMode,
		},
	})
	if err != nil {
		return err
	}
	browserAuth, err := browseridentity.NewRoutes(browserGateway)
	if err != nil {
		return err
	}
	health := httpapi.NewHealthHandler(host.Database().PingContext)
	usageRoutes, err := runtimehttp.NewPermissionUsageRoutes(servicePrincipalVerifier, options.PermissionCatalogTenant)
	if err != nil {
		return err
	}
	application, err := httpapi.NewRouter(httpapi.RouterDependencies{
		PermissionUsages: usageRoutes,
		Health:           health, Management: management, Nodes: nodes, Coding: coding,
		Frontend: frontend, BrowserIdentity: browserAuth,
		WorkspaceResolution:                  workspaceResolution,
		ResourceDelegationWorkspaceOwnership: resourceDelegationWorkspaceOwnership,
		DelegatedWorkspace:                   delegatedWorkspace,
		RepositoryResolution:                 repositoryResolution,
		ArtifactUploads:                      artifactUploads, Monitoring: monitoring,
	})
	if err != nil {
		return err
	}
	server := &http.Server{
		Addr:              net.JoinHostPort(options.BindHost, servicePort),
		Handler:           tracecontext.WrapW3CTraceparent(application),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    32 << 10,
		TLSConfig:         options.TransportTLS,
	}

	shutdownContext, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	go reconcileWorkspaces(shutdownContext, func(ctx context.Context, now time.Time) error {
		return runtimehandlers.ReconcileWorkspaces(ctx, repository, options.Runtime, connectionRegistry, now)
	})
	if runtimeReconciliation != nil {
		go runRuntimeReconciliation(shutdownContext, runtimeReconciliation)
	}
	go runIdleRuntimeReconciliation(shutdownContext, idleRuntimeReconciliation)
	go func() {
		<-shutdownContext.Done()
		context, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		_ = server.Shutdown(context)
	}()

	slog.Info("praxis-control listening", "address", server.Addr, "tls", options.TransportTLS != nil)
	var serveErr error
	if options.TransportTLS == nil {
		serveErr = server.ListenAndServe()
	} else {
		serveErr = server.ListenAndServeTLS("", "")
	}
	if serveErr != nil && !errors.Is(serveErr, http.ErrServerClosed) {
		return serveErr
	}
	return nil
}

func runIdleRuntimeReconciliation(ctx context.Context, reconcile func(context.Context, time.Time) error) {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()
	for {
		reconcileContext, cancel := context.WithTimeout(ctx, 2*time.Minute)
		_ = reconcile(reconcileContext, time.Now().UTC())
		cancel()
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}

func reconcileWorkspaces(ctx context.Context, reconcile func(context.Context, time.Time) error) {
	ticker := time.NewTicker(2 * time.Second)
	defer ticker.Stop()
	for {
		reconcileContext, cancel := context.WithTimeout(ctx, 20*time.Second)
		_ = reconcile(reconcileContext, time.Now().UTC())
		cancel()
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}

func runRuntimeReconciliation(ctx context.Context, reconcile func(context.Context, time.Time) error) {
	ticker := time.NewTicker(2 * time.Second)
	defer ticker.Stop()
	for {
		reconcileContext, cancel := context.WithTimeout(ctx, 2*time.Minute)
		_ = reconcile(reconcileContext, time.Now().UTC())
		cancel()
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}
