package kubernetesdriver

import (
	"errors"
	"net"
	"net/netip"
	"os"
	"strconv"
	"strings"

	"k8s.io/apimachinery/pkg/util/validation"
)

const (
	RuntimePort        int32 = 3000
	EgressProxyPort    int32 = 32100
	RuntimeUserID      int64 = 10001
	RuntimeGroupID     int64 = 10001
	BootstrapMountPath       = "/run/praxis/bootstrap"
	BootstrapFilePath        = BootstrapMountPath + "/runtime.json"
	OwnerRuntimePath         = "/var/lib/praxis"
	OwnerHomePath            = "/home/praxis"
	WorkspacesPath           = "/workspaces"
)

var forbiddenEgressProxyAddresses = map[netip.Addr]struct{}{
	netip.MustParseAddr("168.63.129.16"): {},
	netip.MustParseAddr("fd00:ec2::254"): {},
	netip.MustParseAddr("fd20:ce::254"):  {},
}

type PeerSelector struct {
	NamespaceLabels map[string]string
	PodLabels       map[string]string
}

func (selector PeerSelector) Validate() error {
	if len(selector.NamespaceLabels) == 0 || len(selector.PodLabels) == 0 ||
		validateLabels(selector.NamespaceLabels) != nil || validateLabels(selector.PodLabels) != nil {
		return errors.New("Kubernetes peer selector is invalid")
	}
	return nil
}

type Config struct {
	Namespace                string
	ServiceAccountName       string
	StorageClassName         string
	RuntimeClassName         string
	ClusterIsolationProfile  ClusterIsolationProfile
	EgressProxyAddress       netip.Addr
	RuntimeNodeSelectorKey   string
	RuntimeNodeSelectorValue string
	RuntimeTolerationKey     string
	RuntimeTolerationValue   string
	PodSecurityVersion       string
	SecurityProfileRevision  string
	NetworkPolicyRevision    string
	EphemeralStorageBytes    int64
	ControlPeer              PeerSelector
	RuntimeGatewayPeer       PeerSelector
	EgressGatewayPeer        PeerSelector
	EgressPolicyConfigMap    string
	EgressDestinations       []string
	OmitAppArmorProfile      bool
}

func (config Config) Validate() error {
	if len(validation.IsDNS1123Label(config.Namespace)) != 0 ||
		len(validation.IsDNS1123Subdomain(config.ServiceAccountName)) != 0 ||
		len(validation.IsDNS1123Subdomain(config.StorageClassName)) != 0 ||
		len(validation.IsDNS1123Subdomain(config.RuntimeClassName)) != 0 ||
		config.ClusterIsolationProfile.Validate(config.RuntimeClassName) != nil ||
		!validEgressProxyAddress(config.EgressProxyAddress) ||
		len(validation.IsQualifiedName(config.RuntimeNodeSelectorKey)) != 0 ||
		config.RuntimeNodeSelectorKey == ClusterIsolationNodeLabel ||
		config.RuntimeNodeSelectorValue == "" ||
		len(validation.IsValidLabelValue(config.RuntimeNodeSelectorValue)) != 0 ||
		len(validation.IsQualifiedName(config.RuntimeTolerationKey)) != 0 ||
		config.RuntimeTolerationValue == "" ||
		len(validation.IsValidLabelValue(config.RuntimeTolerationValue)) != 0 ||
		!validPodSecurityVersion(config.PodSecurityVersion) ||
		!validRevision(config.SecurityProfileRevision) ||
		!validRevision(config.NetworkPolicyRevision) ||
		config.EphemeralStorageBytes < 256<<20 || config.EphemeralStorageBytes > 64<<30 ||
		config.ControlPeer.Validate() != nil || config.RuntimeGatewayPeer.Validate() != nil || config.EgressGatewayPeer.Validate() != nil ||
		len(validation.IsDNS1123Subdomain(config.EgressPolicyConfigMap)) != 0 || !validEgressDestinations(config.EgressDestinations) {
		return errors.New("Kubernetes Runtime Driver configuration is invalid")
	}
	return nil
}

func ConfigFromEnvironment(securityProfileRevision, networkPolicyRevision string) (Config, error) {
	ephemeralStorageBytes, err := strconv.ParseInt(strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_EPHEMERAL_STORAGE_BYTES")), 10, 64)
	if err != nil {
		return Config{}, errors.New("Kubernetes Runtime ephemeral storage is invalid")
	}
	egressProxyAddress, err := netip.ParseAddr(strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_EGRESS_PROXY_ADDRESS")))
	if err != nil {
		return Config{}, errors.New("Kubernetes Runtime egress proxy address is invalid")
	}
	egressProxyAddress = egressProxyAddress.Unmap()
	namespaceSelector := func(name string) map[string]string {
		return map[string]string{"kubernetes.io/metadata.name": strings.TrimSpace(os.Getenv(name))}
	}
	config := Config{
		Namespace:                strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_RUNTIME_NAMESPACE")),
		ServiceAccountName:       strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_RUNTIME_SERVICE_ACCOUNT")),
		StorageClassName:         strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_STORAGE_CLASS")),
		RuntimeClassName:         strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_RUNTIME_CLASS")),
		ClusterIsolationProfile:  ClusterIsolationProfile(strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_CLUSTER_ISOLATION_PROFILE"))),
		EgressProxyAddress:       egressProxyAddress,
		RuntimeNodeSelectorKey:   strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_RUNTIME_NODE_SELECTOR_KEY")),
		RuntimeNodeSelectorValue: strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_RUNTIME_NODE_SELECTOR_VALUE")),
		RuntimeTolerationKey:     strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_RUNTIME_TOLERATION_KEY")),
		RuntimeTolerationValue:   strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_RUNTIME_TOLERATION_VALUE")),
		PodSecurityVersion:       strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_POD_SECURITY_VERSION")),
		SecurityProfileRevision:  securityProfileRevision,
		NetworkPolicyRevision:    networkPolicyRevision,
		EphemeralStorageBytes:    ephemeralStorageBytes,
		EgressPolicyConfigMap:    strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_KUBERNETES_EGRESS_POLICY_CONFIG_MAP")),
		EgressDestinations:       splitNonempty(os.Getenv("PRAXIS_CONTROL_KUBERNETES_EGRESS_DESTINATIONS")),
		ControlPeer: PeerSelector{
			NamespaceLabels: namespaceSelector("PRAXIS_CONTROL_KUBERNETES_CONTROL_NAMESPACE"),
			PodLabels:       map[string]string{"app": "praxis-control"},
		},
		RuntimeGatewayPeer: PeerSelector{
			NamespaceLabels: namespaceSelector("PRAXIS_CONTROL_KUBERNETES_GATEWAY_NAMESPACE"),
			PodLabels:       map[string]string{"app": "praxis-runtime-gateway"},
		},
		EgressGatewayPeer: PeerSelector{
			NamespaceLabels: namespaceSelector("PRAXIS_CONTROL_KUBERNETES_EGRESS_NAMESPACE"),
			PodLabels:       map[string]string{"app": "praxis-runtime-egress"},
		},
	}
	if config.Validate() != nil {
		return Config{}, errors.New("Kubernetes Runtime Driver configuration is invalid")
	}
	return config, nil
}

func validEgressProxyAddress(address netip.Addr) bool {
	if !address.IsValid() || !address.Is4() || !address.IsPrivate() || address.Is4In6() || address.Zone() != "" {
		return false
	}
	_, forbidden := forbiddenEgressProxyAddresses[address]
	return !forbidden
}

func (config Config) egressProxyURL() string {
	address := netip.AddrPortFrom(config.EgressProxyAddress, uint16(EgressProxyPort))
	return "http://" + address.String()
}

func splitNonempty(value string) []string {
	parts := strings.Split(value, ",")
	result := make([]string, 0, len(parts))
	for _, part := range parts {
		if part = strings.ToLower(strings.TrimSuffix(strings.TrimSpace(part), ".")); part != "" {
			result = append(result, part)
		}
	}
	return result
}

func validEgressDestinations(values []string) bool {
	if len(values) == 0 || len(values) > 128 {
		return false
	}
	seen := make(map[string]struct{}, len(values))
	for _, value := range values {
		if net.ParseIP(value) != nil || !validHostname(value) {
			return false
		}
		if _, duplicate := seen[value]; duplicate {
			return false
		}
		seen[value] = struct{}{}
	}
	return true
}

func validHostname(value string) bool {
	if value == "" || len(value) > 253 || strings.Contains(value, "..") {
		return false
	}
	for _, label := range strings.Split(value, ".") {
		if len(validation.IsDNS1123Label(label)) != 0 {
			return false
		}
	}
	return true
}

func validPodSecurityVersion(value string) bool {
	majorMinor, ok := strings.CutPrefix(value, "v")
	if !ok {
		return false
	}
	major, minor, ok := strings.Cut(majorMinor, ".")
	if !ok || major == "" || minor == "" || strings.Contains(minor, ".") {
		return false
	}
	majorValue, majorError := strconv.ParseUint(major, 10, 16)
	minorValue, minorError := strconv.ParseUint(minor, 10, 16)
	return majorError == nil && minorError == nil && majorValue == 1 && minorValue >= 25
}

func validRevision(value string) bool {
	if value == "" || len(value) > 191 || strings.ContainsAny(value, "\r\n\x00") {
		return false
	}
	return true
}

func validateLabels(labels map[string]string) error {
	for key, value := range labels {
		if len(validation.IsQualifiedName(key)) != 0 || len(validation.IsValidLabelValue(value)) != 0 {
			return errors.New("Kubernetes label selector is invalid")
		}
	}
	return nil
}

func copyLabels(source map[string]string) map[string]string {
	result := make(map[string]string, len(source))
	for key, value := range source {
		result[key] = value
	}
	return result
}
