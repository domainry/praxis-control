package composition

import (
	"crypto/tls"
	"errors"
	"os"
	"path/filepath"
	"strings"

	"github.com/domainry/praxis-control/internal/composition/controlcommands"
	"github.com/domainry/praxis-control/internal/composition/databasehost"
	"github.com/domainry/praxis-control/internal/composition/guardclient"
	"github.com/domainry/praxis-control/internal/composition/identityclient"
	"github.com/domainry/praxis-control/internal/composition/noderegistry"
	"github.com/domainry/praxis-control/internal/composition/relayconnections"
	"github.com/domainry/praxis-control/internal/composition/runtimeconfiguration"
	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	"github.com/domainry/praxis-control/internal/composition/runtimeidentityclient"
	"github.com/domainry/praxis-control/internal/composition/serviceprincipal"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol/kubernetesdriver"
	"github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol/localdockerdriver"
)

type Options struct {
	PermissionCatalogTenant string
	Database                databasehost.Config
	Identity                identityclient.Config
	RuntimeIdentity         runtimeidentityclient.Config
	ServicePrincipal        serviceprincipal.Config
	NodeRegistry            noderegistry.Config
	CommandSigning          controlcommands.Config
	ConnectionPolicy        *runtimeconnections.Policy
	Relay                   relayconnections.Config
	Runtime                 runtimeconfiguration.Config
	Guard                   guardclient.Config
	SecretEndpoint          string
	DevelopmentSecretHost   string
	Kubernetes              *kubernetesdriver.Config
	LocalDocker             *localdockerdriver.Config
	TransportTLS            *tls.Config
	ArtifactDirectory       string
	ManagementOrigins       []string
	BindHost                string
}

func LoadOptions() (Options, error) {
	database, err := databasehost.ConfigFromEnvironment()
	if err != nil {
		return Options{}, err
	}
	identity, err := identityclient.ConfigFromEnvironment()
	if err != nil {
		return Options{}, err
	}
	transportTLS, err := controlTLSConfig(identity.Development)
	if err != nil {
		return Options{}, err
	}
	runtimeIdentity, err := runtimeidentityclient.ConfigFromEnvironment()
	if err != nil {
		return Options{}, err
	}
	servicePrincipalConfig, err := serviceprincipal.ConfigFromEnvironment()
	if err != nil {
		return Options{}, err
	}
	nodeRegistry, err := noderegistry.ConfigFromEnvironment()
	if err != nil {
		return Options{}, err
	}
	commandSigning, err := controlcommands.ConfigFromEnvironment()
	if err != nil {
		return Options{}, err
	}
	connectionPolicy, err := runtimeconnections.PolicyFromEnvironment(identity.Development)
	if err != nil {
		return Options{}, err
	}
	relay, err := relayconnections.ConfigFromEnvironment(identity.Development)
	if err != nil {
		return Options{}, err
	}
	runtimeConfig, err := runtimeconfiguration.FromEnvironment(identity.Development)
	if err != nil {
		return Options{}, err
	}
	guard, err := guardclient.ConfigFromEnvironment(identity.Development)
	if err != nil {
		return Options{}, err
	}
	artifactDirectory, err := resolveArtifactDirectory()
	if err != nil {
		return Options{}, err
	}
	options := Options{
		PermissionCatalogTenant: strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_CATALOG_TENANT_ID")),
		Database:                database, Identity: identity, RuntimeIdentity: runtimeIdentity,
		ServicePrincipal: servicePrincipalConfig, NodeRegistry: nodeRegistry,
		CommandSigning: commandSigning, ConnectionPolicy: connectionPolicy,
		Relay: relay, Runtime: runtimeConfig, Guard: guard, TransportTLS: transportTLS,
		SecretEndpoint:        strings.TrimSpace(os.Getenv("PRAXIS_SECRET_ENDPOINT")),
		DevelopmentSecretHost: strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_DEVELOPMENT_SECRET_HOST")),
		ArtifactDirectory:     artifactDirectory,
		ManagementOrigins:     splitOrigins(os.Getenv("PRAXIS_CONTROL_MANAGEMENT_ALLOWED_ORIGINS")),
		BindHost:              environment("PRAXIS_CONTROL_BIND_HOST", "0.0.0.0"),
	}
	switch runtimeConfig.RuntimeDriverCapabilities() {
	case domain.DriverKubernetes:
		config, configErr := kubernetesdriver.ConfigFromEnvironment(runtimeConfig.SecurityProfileRevision, runtimeConfig.NetworkPolicyRevision)
		if configErr != nil {
			return Options{}, configErr
		}
		options.Kubernetes = &config
	case domain.DriverLocalDocker:
		config, configErr := localdockerdriver.ConfigFromEnvironment(runtimeConfig.SecurityProfileRevision, runtimeConfig.NetworkPolicyRevision)
		if configErr != nil {
			return Options{}, configErr
		}
		options.LocalDocker = &config
	}
	return options, nil
}

func resolveArtifactDirectory() (string, error) {
	directory := strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_ARTIFACT_DIR"))
	if directory == "" {
		return "", errors.New("PRAXIS_CONTROL_ARTIFACT_DIR is required")
	}
	if filepath.IsAbs(directory) {
		return directory, nil
	}
	absolute, err := filepath.Abs(directory)
	if err != nil {
		return "", err
	}
	return absolute, nil
}

func controlTLSConfig(development bool) (*tls.Config, error) {
	certificateFile := strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_TLS_CERT_FILE"))
	privateKeyFile := strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_TLS_KEY_FILE"))
	if certificateFile == "" && privateKeyFile == "" {
		if development {
			return nil, nil
		}
		return nil, errors.New("PRAXIS_CONTROL_TLS_CERT_FILE and PRAXIS_CONTROL_TLS_KEY_FILE are required")
	}
	if certificateFile == "" || privateKeyFile == "" || !filepath.IsAbs(certificateFile) || !filepath.IsAbs(privateKeyFile) {
		return nil, errors.New("Control TLS certificate and private key paths must both be absolute")
	}
	for path, private := range map[string]bool{certificateFile: false, privateKeyFile: true} {
		info, err := os.Lstat(path)
		if err != nil || !info.Mode().IsRegular() || info.Mode()&os.ModeSymlink != 0 {
			return nil, errors.New("Control TLS material is unsafe")
		}
		if private && info.Mode().Perm()&0o007 != 0 {
			return nil, errors.New("Control TLS private key is accessible to another account")
		}
	}
	certificate, err := tls.LoadX509KeyPair(certificateFile, privateKeyFile)
	if err != nil {
		return nil, errors.New("Control TLS certificate and private key are invalid")
	}
	return &tls.Config{MinVersion: tls.VersionTLS13, Certificates: []tls.Certificate{certificate}}, nil
}

func splitOrigins(value string) []string {
	values := strings.Split(value, ",")
	result := make([]string, 0, len(values))
	for _, value := range values {
		if value = strings.TrimSpace(value); value != "" {
			result = append(result, value)
		}
	}
	return result
}

func environment(name, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(name)); value != "" {
		return value
	}
	return fallback
}
