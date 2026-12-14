package kubernetesdriver

import (
	"net/netip"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	corev1 "k8s.io/api/core/v1"
)

func TestRuntimePodUsesRestrictedCredentialFreeShape(t *testing.T) {
	config := testConfig()
	spec := testSpec("runtime-a")
	names, err := namesFor(spec.Identity())
	if err != nil {
		t.Fatal(err)
	}
	pod, err := buildRuntimePod(config, spec, names)
	if err != nil {
		t.Fatal(err)
	}
	if pod.Spec.AutomountServiceAccountToken == nil || *pod.Spec.AutomountServiceAccountToken || pod.Spec.HostNetwork || pod.Spec.HostPID || pod.Spec.HostIPC {
		t.Fatal("Runtime Pod exposes host or Kubernetes identity")
	}
	if pod.Spec.DNSPolicy != corev1.DNSNone || pod.Spec.DNSConfig == nil || len(pod.Spec.DNSConfig.Nameservers) != 1 ||
		pod.Spec.DNSConfig.Nameservers[0] != "127.0.0.1" || len(pod.Spec.DNSConfig.Searches) != 0 || len(pod.Spec.DNSConfig.Options) != 0 {
		t.Fatal("Runtime Pod can use a network DNS resolver")
	}
	if pod.Spec.NodeSelector[config.RuntimeNodeSelectorKey] != config.RuntimeNodeSelectorValue ||
		pod.Spec.NodeSelector[ClusterIsolationNodeLabel] != string(config.ClusterIsolationProfile) || len(pod.Spec.NodeSelector) != 2 ||
		pod.Annotations[annotationClusterIsolationProfile] != string(config.ClusterIsolationProfile) ||
		len(pod.Spec.Tolerations) != 1 || pod.Spec.Tolerations[0].Key != config.RuntimeTolerationKey ||
		pod.Spec.Tolerations[0].Value != config.RuntimeTolerationValue || pod.Spec.Tolerations[0].Effect != corev1.TaintEffectNoSchedule {
		t.Fatal("Runtime Pod is not pinned to the dedicated tainted node pool")
	}
	if len(pod.Spec.Containers) != 1 || len(pod.Spec.InitContainers) != 1 || pod.Spec.Containers[0].Image != spec.Image.Reference+"@"+spec.Image.Digest {
		t.Fatal("Runtime Pod image or container shape is not immutable")
	}
	for _, volume := range pod.Spec.Volumes {
		if volume.HostPath != nil || volume.Secret != nil || volume.Projected != nil || volume.DownwardAPI != nil ||
			(volume.ConfigMap != nil && !isAdmissionTrustVolume(volume)) {
			t.Fatalf("Runtime Pod contains forbidden volume %q", volume.Name)
		}
		if volume.Name == bootstrapVolumeName && (volume.EmptyDir == nil || volume.EmptyDir.Medium != corev1.StorageMediumMemory) {
			t.Fatal("Runtime bootstrap is not stored in memory")
		}
	}
	for _, container := range append(append([]corev1.Container{}, pod.Spec.InitContainers...), pod.Spec.Containers...) {
		security := container.SecurityContext
		if security == nil || security.Privileged == nil || *security.Privileged || security.AllowPrivilegeEscalation == nil || *security.AllowPrivilegeEscalation ||
			security.ReadOnlyRootFilesystem == nil || !*security.ReadOnlyRootFilesystem || !containsCapability(security.Capabilities.Drop, "ALL") {
			t.Fatalf("container %q is not restricted", container.Name)
		}
		for _, environment := range container.Env {
			if environment.ValueFrom != nil || strings.Contains(strings.ToUpper(environment.Name), "TOKEN") || strings.Contains(strings.ToUpper(environment.Name), "SECRET") {
				t.Fatalf("container %q contains credential environment %q", container.Name, environment.Name)
			}
		}
	}
	runtimeEnvironment := make(map[string]string, len(pod.Spec.Containers[0].Env))
	for _, environment := range pod.Spec.Containers[0].Env {
		runtimeEnvironment[environment.Name] = environment.Value
	}
	if runtimeEnvironment["HTTPS_PROXY"] != "http://10.96.0.30:32100" || runtimeEnvironment["https_proxy"] != "http://10.96.0.30:32100" ||
		runtimeEnvironment["NO_PROXY"] != "127.0.0.1,localhost" || runtimeEnvironment["no_proxy"] != "127.0.0.1,localhost" {
		t.Fatalf("Runtime Pod proxy boundary is invalid: %+v", runtimeEnvironment)
	}
	if _, injected := runtimeEnvironment["GOOSE_PATH_ROOT"]; injected {
		t.Fatal("Runtime Pod injects a forbidden path override")
	}
	runtime := pod.Spec.Containers[0]
	if len(runtime.Args) != 2 || runtime.Args[0] != "--bootstrap-file" || runtime.Args[1] != BootstrapFilePath ||
		!hasExactVolumeMount(runtime.VolumeMounts, privateStateVolumeName, privateStatePath, "state", false) ||
		!hasExactVolumeMount(runtime.VolumeMounts, admissionTrustVolumeName, admissionTrustPath, admissionTrustFile, true) {
		t.Fatal("Runtime Pod is missing its explicit bootstrap argument or private state mount")
	}
}

func TestRuntimeNetworkPolicyOnlyAllowsControlAndEgressGateway(t *testing.T) {
	config := testConfig()
	names, err := namesFor(testSpec("runtime-a").Identity())
	if err != nil {
		t.Fatal(err)
	}
	policy := buildRuntimeNetworkPolicy(config, names)
	if len(policy.Spec.Ingress) != 1 || len(policy.Spec.Egress) != 1 {
		t.Fatalf("unexpected policy shape: ingress=%d egress=%d", len(policy.Spec.Ingress), len(policy.Spec.Egress))
	}
	for _, rule := range policy.Spec.Ingress {
		for _, peer := range rule.From {
			if peer.IPBlock != nil || peer.NamespaceSelector == nil || peer.PodSelector == nil {
				t.Fatal("Runtime ingress has an unscoped peer")
			}
		}
	}
	for _, rule := range policy.Spec.Egress {
		for _, peer := range rule.To {
			if peer.IPBlock != nil || peer.NamespaceSelector == nil || peer.PodSelector == nil {
				t.Fatal("Runtime egress has an unscoped peer")
			}
		}
		for _, port := range rule.Ports {
			if port.Port == nil || port.Port.IntValue() != int(EgressProxyPort) {
				t.Fatal("Runtime egress contains a non-proxy port")
			}
		}
	}
}

func TestOwnerVolumeIsStableAcrossRuntimeReplacement(t *testing.T) {
	first, err := namesFor(testSpec("runtime-a").Identity())
	if err != nil {
		t.Fatal(err)
	}
	second, err := namesFor(testSpec("runtime-b").Identity())
	if err != nil {
		t.Fatal(err)
	}
	if first.ownerVolume != second.ownerVolume || first.pod == second.pod || strings.Contains(first.ownerVolume, "tenant-a") || strings.Contains(first.ownerVolume, "owner-a") {
		t.Fatal("Owner PVC or Runtime resource names violate the owner/runtime boundary")
	}
}

func TestObservedRuntimeRejectsDedicatedNodePoolDrift(t *testing.T) {
	config := testConfig()
	spec := testSpec("runtime-a")
	names, err := namesFor(spec.Identity())
	if err != nil {
		t.Fatal(err)
	}
	pod, err := buildRuntimePod(config, spec, names)
	if err != nil {
		t.Fatal(err)
	}
	if err := validateObservedPodSafety(pod, config); err != nil {
		t.Fatalf("valid Runtime Pod was rejected: %v", err)
	}

	pod.Spec.NodeSelector[config.RuntimeNodeSelectorKey] = "shared"
	if err := validateObservedPodSafety(pod, config); err == nil {
		t.Fatal("Runtime Pod escaped the dedicated node selector")
	}
	pod.Spec.NodeSelector[config.RuntimeNodeSelectorKey] = config.RuntimeNodeSelectorValue
	pod.Spec.NodeSelector[ClusterIsolationNodeLabel] = string(ClusterIsolationAzureAKSCiliumIMDSRestricted)
	if err := validateObservedPodSafety(pod, config); err == nil {
		t.Fatal("Runtime Pod escaped the attested cluster isolation profile")
	}
	pod.Spec.NodeSelector[ClusterIsolationNodeLabel] = string(config.ClusterIsolationProfile)
	pod.Annotations[annotationClusterIsolationProfile] = string(ClusterIsolationAzureAKSCiliumIMDSRestricted)
	if err := validateObservedPodSafety(pod, config); err == nil {
		t.Fatal("Runtime Pod cluster isolation annotation drift was accepted")
	}
	pod.Annotations[annotationClusterIsolationProfile] = string(config.ClusterIsolationProfile)
	pod.Spec.DNSPolicy = corev1.DNSClusterFirst
	if err := validateObservedPodSafety(pod, config); err == nil {
		t.Fatal("Runtime Pod network DNS was accepted")
	}
	pod.Spec.DNSPolicy = corev1.DNSNone
	pod.Spec.Tolerations[0].Value = "shared"
	if err := validateObservedPodSafety(pod, config); err == nil {
		t.Fatal("Runtime Pod escaped the dedicated node taint")
	}
	pod.Spec.Tolerations[0].Value = config.RuntimeTolerationValue

	seconds := int64(300)
	podWithDefaults := pod.DeepCopy()
	podWithDefaults.Spec.Tolerations = append(podWithDefaults.Spec.Tolerations,
		corev1.Toleration{Key: corev1.TaintNodeNotReady, Operator: corev1.TolerationOpExists, Effect: corev1.TaintEffectNoExecute, TolerationSeconds: &seconds},
		corev1.Toleration{Key: corev1.TaintNodeUnreachable, Operator: corev1.TolerationOpExists, Effect: corev1.TaintEffectNoExecute, TolerationSeconds: &seconds},
	)
	if err := validateObservedPodSafety(podWithDefaults, config); err != nil {
		t.Fatalf("standard Kubernetes DefaultTolerationSeconds tolerations were rejected: %v", err)
	}
	if err := validateRuntimePod(podWithDefaults, pod); err != nil {
		t.Fatalf("validateRuntimePod rejected standard DefaultTolerationSeconds tolerations: %v", err)
	}
	podWithControlPlaneToleration := podWithDefaults.DeepCopy()
	podWithControlPlaneToleration.Spec.Tolerations = append(podWithControlPlaneToleration.Spec.Tolerations,
		corev1.Toleration{Key: "node-role.kubernetes.io/control-plane", Operator: corev1.TolerationOpExists, Effect: corev1.TaintEffectNoSchedule},
	)
	if err := validateObservedPodSafety(podWithControlPlaneToleration, config); err == nil {
		t.Fatal("unexpected control-plane toleration was accepted")
	}
}

func TestRuntimePodRejectsInjectedSharedCredentialsAndHostMounts(t *testing.T) {
	config := testConfig()
	spec := testSpec("runtime-a")
	names, err := namesFor(spec.Identity())
	if err != nil {
		t.Fatal(err)
	}
	desired, err := buildRuntimePod(config, spec, names)
	if err != nil {
		t.Fatal(err)
	}
	if err := validateRuntimePod(desired.DeepCopy(), desired); err != nil {
		t.Fatalf("valid Runtime Pod was rejected: %v", err)
	}
	for _, key := range []string{
		"OPENAI_API_KEY",
		"ANTHROPIC_API_KEY",
		"CODEX_HOME",
		"CLAUDE_CODE_USE_BEDROCK",
		"CLAUDE_CODE_OAUTH_TOKEN",
		"GITHUB_TOKEN",
		"GH_TOKEN",
		"GIT_ASKPASS",
		"AWS_ACCESS_KEY_ID",
		"AWS_PROFILE",
		"GOOGLE_APPLICATION_CREDENTIALS",
	} {
		mutatedMain := desired.DeepCopy()
		mutatedMain.Spec.Containers[0].Env = append(mutatedMain.Spec.Containers[0].Env, corev1.EnvVar{
			Name:  key,
			Value: "shared-platform-fixture",
		})
		if err := validateRuntimePod(mutatedMain, desired); err == nil {
			t.Fatalf("validateRuntimePod accepted shared credential env %s on runtime container", key)
		}
		if err := validateObservedPodSafety(mutatedMain, config); err == nil {
			t.Fatalf("validateObservedPodSafety accepted shared credential env %s on runtime container", key)
		}

		mutatedInit := desired.DeepCopy()
		mutatedInit.Spec.InitContainers[0].Env = append(mutatedInit.Spec.InitContainers[0].Env, corev1.EnvVar{
			Name:  key,
			Value: "shared-platform-fixture",
		})
		if err := validateRuntimePod(mutatedInit, desired); err == nil {
			t.Fatalf("validateRuntimePod accepted shared credential env %s on init container", key)
		}
		if err := validateObservedPodSafety(mutatedInit, config); err == nil {
			t.Fatalf("validateObservedPodSafety accepted shared credential env %s on init container", key)
		}
	}

	mutatedHostMount := desired.DeepCopy()
	mutatedHostMount.Spec.Volumes = append(mutatedHostMount.Spec.Volumes, corev1.Volume{
		Name: "host-codex",
		VolumeSource: corev1.VolumeSource{
			HostPath: &corev1.HostPathVolumeSource{Path: "/root/.codex"},
		},
	})
	if err := validateRuntimePod(mutatedHostMount, desired); err == nil {
		t.Fatal("validateRuntimePod accepted host credential HostPath volume")
	}
	if err := validateObservedPodSafety(mutatedHostMount, config); err == nil {
		t.Fatal("validateObservedPodSafety accepted host credential HostPath volume")
	}
}

func TestDedicatedNodePoolConfigurationIsRequired(t *testing.T) {
	config := testConfig()
	config.RuntimeNodeSelectorValue = ""
	if config.Validate() == nil {
		t.Fatal("empty Runtime node selector was accepted")
	}
	config = testConfig()
	config.RuntimeTolerationValue = ""
	if config.Validate() == nil {
		t.Fatal("empty Runtime node toleration was accepted")
	}
	config = testConfig()
	config.ClusterIsolationProfile = "custom"
	if config.Validate() == nil {
		t.Fatal("unknown cluster isolation profile was accepted")
	}
	config = testConfig()
	config.RuntimeNodeSelectorKey = ClusterIsolationNodeLabel
	if config.Validate() == nil {
		t.Fatal("dedicated pool selector may not replace the protected isolation selector")
	}
	config = testConfig()
	config.ClusterIsolationProfile = ClusterIsolationGKEDataplaneV2WorkloadID
	config.RuntimeClassName = "runc"
	if config.Validate() == nil {
		t.Fatal("unsandboxed RuntimeClass was accepted for GKE")
	}
	config = testConfig()
	config.ClusterIsolationProfile = ClusterIsolationAzureAKSCiliumIMDSRestricted
	config.RuntimeClassName = "gvisor"
	if config.Validate() == nil {
		t.Fatal("wrong RuntimeClass was accepted for AKS")
	}
	config = testConfig()
	config.EgressProxyAddress = netip.Addr{}
	if config.Validate() == nil {
		t.Fatal("empty Runtime egress proxy address was accepted")
	}
	for _, address := range []string{"8.8.8.8", "169.254.169.254", "168.63.129.16", "fd00:ec2::254", "fd20:ce::254"} {
		config = testConfig()
		config.EgressProxyAddress = netip.MustParseAddr(address)
		if config.Validate() == nil {
			t.Fatalf("cloud metadata or fabric address %s was accepted as the Runtime egress proxy", address)
		}
	}
}

func TestClusterIsolationProfileRuntimeClassContract(t *testing.T) {
	for _, test := range []struct {
		name         string
		profile      ClusterIsolationProfile
		runtimeClass string
	}{
		{name: "AWS custom sandbox", profile: ClusterIsolationAWSEKSVPCCNIIMDSv2Hop1, runtimeClass: "praxis-runtime"},
		{name: "GKE gVisor", profile: ClusterIsolationGKEDataplaneV2WorkloadID, runtimeClass: "gvisor"},
		{name: "GKE microVM", profile: ClusterIsolationGKEDataplaneV2WorkloadID, runtimeClass: "microvm"},
		{name: "AKS Kata", profile: ClusterIsolationAzureAKSCiliumIMDSRestricted, runtimeClass: "kata-vm-isolation"},
	} {
		t.Run(test.name, func(t *testing.T) {
			config := testConfig()
			config.ClusterIsolationProfile = test.profile
			config.RuntimeClassName = test.runtimeClass
			if err := config.Validate(); err != nil {
				t.Fatalf("valid cluster isolation contract was rejected: %v", err)
			}
		})
	}
}

func testConfig() Config {
	return Config{
		Namespace: "praxis-runtimes", ServiceAccountName: "praxis-runtime", StorageClassName: "encrypted-rwo", RuntimeClassName: "praxis-runtime",
		ClusterIsolationProfile: ClusterIsolationAWSEKSVPCCNIIMDSv2Hop1,
		EgressProxyAddress:      netip.MustParseAddr("10.96.0.30"),
		RuntimeNodeSelectorKey:  "praxis.io/runtime-isolation", RuntimeNodeSelectorValue: "dedicated",
		RuntimeTolerationKey: "praxis.io/runtime-isolation", RuntimeTolerationValue: "dedicated",
		PodSecurityVersion: "v1.37", SecurityProfileRevision: "restricted-v1", NetworkPolicyRevision: "egress-v1", EphemeralStorageBytes: 2 << 30,
		ControlPeer:           PeerSelector{NamespaceLabels: map[string]string{"kubernetes.io/metadata.name": "praxis-system"}, PodLabels: map[string]string{"app.kubernetes.io/name": "praxis-control"}},
		RuntimeGatewayPeer:    PeerSelector{NamespaceLabels: map[string]string{"kubernetes.io/metadata.name": "praxis-runtimes"}, PodLabels: map[string]string{"app": "praxis-runtime-gateway"}},
		EgressGatewayPeer:     PeerSelector{NamespaceLabels: map[string]string{"kubernetes.io/metadata.name": "praxis-system"}, PodLabels: map[string]string{"app.kubernetes.io/name": "praxis-egress"}},
		EgressPolicyConfigMap: "praxis-runtime-egress-policy",
		EgressDestinations:    []string{"api.openai.com"},
	}
}

func testSpec(runtimeID string) domain.RuntimeSpec {
	return domain.RuntimeSpec{
		TenantID: "tenant-a", RuntimeID: domain.RuntimeID(runtimeID), OwnerKey: "owner-a", Driver: domain.DriverKubernetes,
		Image:                   domain.Image{Reference: "registry.example.test/praxis/runtime", Digest: "sha256:" + strings.Repeat("a", 64)},
		Resources:               domain.ResourceProfile{CPUCount: 2, MemoryBytes: 4 << 30, VolumeBytes: 20 << 30, PIDLimit: 1024, IdleTimeout: 30 * time.Minute, ReadOnlyRootFS: true},
		SecurityProfileRevision: "restricted-v1", NetworkPolicyRevision: "egress-v1", FencingRevision: 7,
	}
}
