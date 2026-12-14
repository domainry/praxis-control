package kubernetesdriver

import (
	"errors"
	"reflect"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	corev1 "k8s.io/api/core/v1"
	networkingv1 "k8s.io/api/networking/v1"
	apiequality "k8s.io/apimachinery/pkg/api/equality"
	apiresource "k8s.io/apimachinery/pkg/api/resource"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/apimachinery/pkg/util/intstr"
)

const (
	baselineNetworkPolicyName = "praxis-runtime-default-deny"
	runtimeContainerName      = "runtime"
	ownerInitContainerName    = "owner-volume-init"
	ownerVolumeName           = "owner-data"
	bootstrapVolumeName       = "runtime-bootstrap"
	temporaryVolumeName       = "runtime-tmp"
	privateStateVolumeName    = "runtime-private-state"
	privateStateParent        = "/run/praxis-runtime"
	privateStatePath          = privateStateParent + "/state"
	privateStateBytes         = 64 << 20
	admissionTrustVolumeName  = "runtime-admission-trust"
	admissionTrustConfigMap   = "praxis-llm-guard-admission-trust-bundle"
	admissionTrustFile        = "admission-trust-bundle.json"
	admissionTrustPath        = "/run/praxis/" + admissionTrustFile
	ownerInitMountPath        = "/owner"
)

func buildOwnerVolume(config Config, spec domain.RuntimeSpec, names resourceNames) *corev1.PersistentVolumeClaim {
	volumeMode := corev1.PersistentVolumeFilesystem
	storageClass := config.StorageClassName
	return &corev1.PersistentVolumeClaim{
		ObjectMeta: metav1.ObjectMeta{
			Name:      names.ownerVolume,
			Namespace: config.Namespace,
			Labels: map[string]string{
				labelName:       "praxis-runtime-owner-volume",
				labelComponent:  "coding-runtime-storage",
				labelManagedBy:  "praxis-control",
				labelOwnerScope: names.ownerScope,
			},
		},
		Spec: corev1.PersistentVolumeClaimSpec{
			AccessModes:      []corev1.PersistentVolumeAccessMode{corev1.ReadWriteOnce},
			StorageClassName: &storageClass,
			VolumeMode:       &volumeMode,
			Resources: corev1.VolumeResourceRequirements{
				Requests: corev1.ResourceList{
					corev1.ResourceStorage: *apiresource.NewQuantity(spec.Resources.VolumeBytes, apiresource.BinarySI),
				},
			},
		},
	}
}

func buildRuntimePod(config Config, spec domain.RuntimeSpec, names resourceNames) (*corev1.Pod, error) {
	annotations, err := runtimeAnnotations(spec)
	if err != nil {
		return nil, err
	}
	annotations[annotationClusterIsolationProfile] = string(config.ClusterIsolationProfile)
	falseValue := false
	trueValue := true
	userID := RuntimeUserID
	groupID := RuntimeGroupID
	trustFileMode := int32(0o444)
	gracePeriod := int64(30)
	fsGroupChange := corev1.FSGroupChangeOnRootMismatch
	procMount := corev1.DefaultProcMount
	runtimeClass := config.RuntimeClassName
	image := spec.Image.Reference + "@" + spec.Image.Digest
	mainResources := corev1.ResourceRequirements{
		Requests: corev1.ResourceList{
			corev1.ResourceCPU:              *apiresource.NewQuantity(int64(spec.Resources.CPUCount), apiresource.DecimalSI),
			corev1.ResourceMemory:           *apiresource.NewQuantity(spec.Resources.MemoryBytes, apiresource.BinarySI),
			corev1.ResourceEphemeralStorage: *apiresource.NewQuantity(config.EphemeralStorageBytes, apiresource.BinarySI),
		},
		Limits: corev1.ResourceList{
			corev1.ResourceCPU:              *apiresource.NewQuantity(int64(spec.Resources.CPUCount), apiresource.DecimalSI),
			corev1.ResourceMemory:           *apiresource.NewQuantity(spec.Resources.MemoryBytes, apiresource.BinarySI),
			corev1.ResourceEphemeralStorage: *apiresource.NewQuantity(config.EphemeralStorageBytes, apiresource.BinarySI),
		},
	}
	initResources := corev1.ResourceRequirements{
		Requests: corev1.ResourceList{
			corev1.ResourceCPU:              apiresource.MustParse("50m"),
			corev1.ResourceMemory:           apiresource.MustParse("32Mi"),
			corev1.ResourceEphemeralStorage: apiresource.MustParse("32Mi"),
		},
		Limits: corev1.ResourceList{
			corev1.ResourceCPU:              apiresource.MustParse("250m"),
			corev1.ResourceMemory:           apiresource.MustParse("128Mi"),
			corev1.ResourceEphemeralStorage: apiresource.MustParse("128Mi"),
		},
	}
	securityContext := func() *corev1.SecurityContext {
		context := &corev1.SecurityContext{
			AllowPrivilegeEscalation: &falseValue,
			Capabilities:             &corev1.Capabilities{Drop: []corev1.Capability{"ALL"}},
			Privileged:               &falseValue,
			ProcMount:                &procMount,
			ReadOnlyRootFilesystem:   &trueValue,
			RunAsNonRoot:             &trueValue,
			RunAsUser:                &userID,
			RunAsGroup:               &groupID,
			SeccompProfile:           &corev1.SeccompProfile{Type: corev1.SeccompProfileTypeRuntimeDefault},
		}
		if !config.OmitAppArmorProfile {
			context.AppArmorProfile = &corev1.AppArmorProfile{Type: corev1.AppArmorProfileTypeRuntimeDefault}
		}
		return context
	}
	return &corev1.Pod{
		ObjectMeta: metav1.ObjectMeta{
			Name:        names.pod,
			Namespace:   config.Namespace,
			Labels:      runtimeLabels(names),
			Annotations: annotations,
		},
		Spec: corev1.PodSpec{
			AutomountServiceAccountToken:  &falseValue,
			EnableServiceLinks:            &falseValue,
			HostIPC:                       false,
			HostNetwork:                   false,
			HostPID:                       false,
			RestartPolicy:                 corev1.RestartPolicyAlways,
			RuntimeClassName:              &runtimeClass,
			NodeSelector:                  config.runtimeNodeSelector(),
			DNSPolicy:                     corev1.DNSNone,
			DNSConfig:                     runtimeDNSConfig(),
			ServiceAccountName:            config.ServiceAccountName,
			ShareProcessNamespace:         &falseValue,
			TerminationGracePeriodSeconds: &gracePeriod,
			Tolerations: []corev1.Toleration{{
				Key:      config.RuntimeTolerationKey,
				Operator: corev1.TolerationOpEqual,
				Value:    config.RuntimeTolerationValue,
				Effect:   corev1.TaintEffectNoSchedule,
			}},
			OS: &corev1.PodOS{Name: corev1.Linux},
			SecurityContext: &corev1.PodSecurityContext{
				RunAsNonRoot:        &trueValue,
				RunAsUser:           &userID,
				RunAsGroup:          &groupID,
				FSGroup:             &groupID,
				FSGroupChangePolicy: &fsGroupChange,
				SeccompProfile:      &corev1.SeccompProfile{Type: corev1.SeccompProfileTypeRuntimeDefault},
			},
			InitContainers: []corev1.Container{
				{
					Name:            ownerInitContainerName,
					Image:           image,
					ImagePullPolicy: corev1.PullIfNotPresent,
					Command: []string{
						"/bin/sh", "-c",
						"set -eu; umask 077; mkdir -p /owner/workspaces /owner/runtime /owner/home " + privateStatePath + "; chmod 0700 /owner/workspaces /owner/runtime /owner/home " + privateStatePath,
					},
					Resources:       initResources,
					SecurityContext: securityContext(),
					VolumeMounts: []corev1.VolumeMount{
						{Name: ownerVolumeName, MountPath: ownerInitMountPath},
						{Name: privateStateVolumeName, MountPath: privateStateParent},
					},
					TerminationMessagePolicy: corev1.TerminationMessageReadFile,
				},
			},
			Containers: []corev1.Container{
				{
					Name:            runtimeContainerName,
					Image:           image,
					ImagePullPolicy: corev1.PullIfNotPresent,
					Args:            []string{"--bootstrap-file", BootstrapFilePath},
					Env: []corev1.EnvVar{
						{Name: "HOME", Value: OwnerHomePath},
						{Name: "HTTPS_PROXY", Value: config.egressProxyURL()},
						{Name: "NO_PROXY", Value: "127.0.0.1,localhost"},
						{Name: "PRAXIS_ADMISSION_TRUST_BUNDLE_FILE", Value: admissionTrustPath},
						{Name: "XDG_CONFIG_HOME", Value: privateStatePath + "/config"},
						{Name: "XDG_DATA_HOME", Value: privateStatePath + "/data"},
						{Name: "https_proxy", Value: config.egressProxyURL()},
						{Name: "no_proxy", Value: "127.0.0.1,localhost"},
					},
					Ports: []corev1.ContainerPort{{Name: "http", ContainerPort: RuntimePort, Protocol: corev1.ProtocolTCP}},
					ReadinessProbe: &corev1.Probe{
						ProbeHandler:        corev1.ProbeHandler{HTTPGet: &corev1.HTTPGetAction{Path: "/health", Port: intstr.FromString("http"), Scheme: corev1.URISchemeHTTP}},
						PeriodSeconds:       5,
						TimeoutSeconds:      2,
						FailureThreshold:    3,
						SuccessThreshold:    1,
						InitialDelaySeconds: 0,
					},
					LivenessProbe: &corev1.Probe{
						ProbeHandler:     corev1.ProbeHandler{HTTPGet: &corev1.HTTPGetAction{Path: "/health", Port: intstr.FromString("http"), Scheme: corev1.URISchemeHTTP}},
						PeriodSeconds:    10,
						TimeoutSeconds:   2,
						FailureThreshold: 3,
						SuccessThreshold: 1,
					},
					StartupProbe: &corev1.Probe{
						ProbeHandler:     corev1.ProbeHandler{HTTPGet: &corev1.HTTPGetAction{Path: "/health", Port: intstr.FromString("http"), Scheme: corev1.URISchemeHTTP}},
						PeriodSeconds:    2,
						TimeoutSeconds:   1,
						FailureThreshold: 60,
						SuccessThreshold: 1,
					},
					Resources:       mainResources,
					SecurityContext: securityContext(),
					VolumeMounts: []corev1.VolumeMount{
						{Name: ownerVolumeName, MountPath: WorkspacesPath, SubPath: "workspaces"},
						{Name: ownerVolumeName, MountPath: OwnerRuntimePath, SubPath: "runtime"},
						{Name: ownerVolumeName, MountPath: OwnerHomePath, SubPath: "home"},
						{Name: bootstrapVolumeName, MountPath: BootstrapMountPath},
						{Name: temporaryVolumeName, MountPath: "/tmp"},
						{Name: privateStateVolumeName, MountPath: privateStatePath, SubPath: "state"},
						{Name: admissionTrustVolumeName, MountPath: admissionTrustPath, SubPath: admissionTrustFile, ReadOnly: true},
					},
					TerminationMessagePolicy: corev1.TerminationMessageReadFile,
				},
			},
			Volumes: []corev1.Volume{
				{Name: ownerVolumeName, VolumeSource: corev1.VolumeSource{PersistentVolumeClaim: &corev1.PersistentVolumeClaimVolumeSource{ClaimName: names.ownerVolume}}},
				{Name: bootstrapVolumeName, VolumeSource: corev1.VolumeSource{EmptyDir: &corev1.EmptyDirVolumeSource{Medium: corev1.StorageMediumMemory, SizeLimit: apiresource.NewQuantity(128<<10, apiresource.BinarySI)}}},
				{Name: temporaryVolumeName, VolumeSource: corev1.VolumeSource{EmptyDir: &corev1.EmptyDirVolumeSource{Medium: corev1.StorageMediumMemory, SizeLimit: apiresource.NewQuantity(config.EphemeralStorageBytes, apiresource.BinarySI)}}},
				{Name: privateStateVolumeName, VolumeSource: corev1.VolumeSource{EmptyDir: &corev1.EmptyDirVolumeSource{Medium: corev1.StorageMediumMemory, SizeLimit: apiresource.NewQuantity(privateStateBytes, apiresource.BinarySI)}}},
				{Name: admissionTrustVolumeName, VolumeSource: corev1.VolumeSource{ConfigMap: &corev1.ConfigMapVolumeSource{
					LocalObjectReference: corev1.LocalObjectReference{Name: admissionTrustConfigMap},
					Items:                []corev1.KeyToPath{{Key: admissionTrustFile, Path: admissionTrustFile}},
					DefaultMode:          &trustFileMode,
				}}},
			},
		},
	}, nil
}

func buildRuntimeService(config Config, names resourceNames) *corev1.Service {
	return &corev1.Service{
		ObjectMeta: metav1.ObjectMeta{Name: names.service, Namespace: config.Namespace, Labels: runtimeLabels(names)},
		Spec: corev1.ServiceSpec{
			Type:     corev1.ServiceTypeClusterIP,
			Selector: map[string]string{labelInstance: names.instance},
			Ports: []corev1.ServicePort{
				{Name: "http", Protocol: corev1.ProtocolTCP, Port: RuntimePort, TargetPort: intstr.FromString("http")},
			},
			PublishNotReadyAddresses: false,
		},
	}
}

func buildBaselineNetworkPolicy(config Config) *networkingv1.NetworkPolicy {
	return &networkingv1.NetworkPolicy{
		ObjectMeta: metav1.ObjectMeta{
			Name: baselineNetworkPolicyName, Namespace: config.Namespace,
			Labels: map[string]string{labelName: "praxis-runtime-default-deny", labelManagedBy: "praxis-control"},
		},
		Spec: networkingv1.NetworkPolicySpec{
			PodSelector: metav1.LabelSelector{MatchLabels: map[string]string{labelName: "praxis-runtime"}},
			PolicyTypes: []networkingv1.PolicyType{networkingv1.PolicyTypeIngress, networkingv1.PolicyTypeEgress},
		},
	}
}

func buildRuntimeNetworkPolicy(config Config, names resourceNames) *networkingv1.NetworkPolicy {
	tcp := corev1.ProtocolTCP
	runtimePort := intstr.FromInt32(RuntimePort)
	egressPort := intstr.FromInt32(EgressProxyPort)
	peer := func(selector PeerSelector) networkingv1.NetworkPolicyPeer {
		return networkingv1.NetworkPolicyPeer{
			NamespaceSelector: &metav1.LabelSelector{MatchLabels: copyLabels(selector.NamespaceLabels)},
			PodSelector:       &metav1.LabelSelector{MatchLabels: copyLabels(selector.PodLabels)},
		}
	}
	return &networkingv1.NetworkPolicy{
		ObjectMeta: metav1.ObjectMeta{Name: names.networkPolicy, Namespace: config.Namespace, Labels: runtimeLabels(names)},
		Spec: networkingv1.NetworkPolicySpec{
			PodSelector: metav1.LabelSelector{MatchLabels: map[string]string{labelInstance: names.instance}},
			PolicyTypes: []networkingv1.PolicyType{networkingv1.PolicyTypeIngress, networkingv1.PolicyTypeEgress},
			Ingress: []networkingv1.NetworkPolicyIngressRule{
				{From: []networkingv1.NetworkPolicyPeer{peer(config.ControlPeer), peer(config.RuntimeGatewayPeer)}, Ports: []networkingv1.NetworkPolicyPort{{Protocol: &tcp, Port: &runtimePort}}},
			},
			Egress: []networkingv1.NetworkPolicyEgressRule{
				{To: []networkingv1.NetworkPolicyPeer{peer(config.EgressGatewayPeer)}, Ports: []networkingv1.NetworkPolicyPort{{Protocol: &tcp, Port: &egressPort}}},
			},
		},
	}
}

func runtimeDNSConfig() *corev1.PodDNSConfig {
	return &corev1.PodDNSConfig{Nameservers: []string{"127.0.0.1"}}
}

func validateOwnerVolume(actual, desired *corev1.PersistentVolumeClaim) error {
	if !requiredMetadataMatches(actual.ObjectMeta, desired.ObjectMeta) || actual.Spec.StorageClassName == nil || desired.Spec.StorageClassName == nil ||
		*actual.Spec.StorageClassName != *desired.Spec.StorageClassName || actual.Spec.VolumeMode == nil || *actual.Spec.VolumeMode != corev1.PersistentVolumeFilesystem ||
		!reflect.DeepEqual(actual.Spec.AccessModes, desired.Spec.AccessModes) || actual.Spec.Resources.Requests.Storage().Cmp(*desired.Spec.Resources.Requests.Storage()) != 0 {
		return domain.ErrObservationDrift
	}
	return nil
}

func validateRuntimePod(actual, desired *corev1.Pod) error {
	comparableActualSpec, ok := normalizeObservedPodTolerations(actual.Spec, desired.Spec.Tolerations)
	if !ok || !requiredMetadataMatches(actual.ObjectMeta, desired.ObjectMeta) || len(actual.Spec.Containers) != 1 || len(actual.Spec.InitContainers) != 1 ||
		len(actual.Spec.Volumes) != len(desired.Spec.Volumes) || actual.Spec.HostNetwork || actual.Spec.HostPID || actual.Spec.HostIPC || len(actual.Spec.HostAliases) != 0 ||
		actual.Spec.AutomountServiceAccountToken == nil || *actual.Spec.AutomountServiceAccountToken || actual.Spec.ShareProcessNamespace == nil || *actual.Spec.ShareProcessNamespace ||
		!apiequality.Semantic.DeepDerivative(desired.Spec, comparableActualSpec) {
		return domain.ErrObservationDrift
	}
	for _, volume := range actual.Spec.Volumes {
		if volume.HostPath != nil || volume.Secret != nil || volume.Projected != nil || volume.DownwardAPI != nil ||
			(volume.ConfigMap != nil && !isAdmissionTrustVolume(volume)) {
			return domain.ErrObservationDrift
		}
	}
	if len(actual.Spec.InitContainers[0].Env) != len(desired.Spec.InitContainers[0].Env) ||
		len(actual.Spec.InitContainers[0].VolumeMounts) != len(desired.Spec.InitContainers[0].VolumeMounts) ||
		len(actual.Spec.Containers[0].Env) != len(desired.Spec.Containers[0].Env) ||
		len(actual.Spec.Containers[0].VolumeMounts) != len(desired.Spec.Containers[0].VolumeMounts) {
		return domain.ErrObservationDrift
	}
	for _, container := range append(append([]corev1.Container{}, actual.Spec.InitContainers...), actual.Spec.Containers...) {
		if len(container.EnvFrom) != 0 || len(container.VolumeDevices) != 0 || container.SecurityContext == nil ||
			container.SecurityContext.Privileged == nil || *container.SecurityContext.Privileged ||
			container.SecurityContext.AllowPrivilegeEscalation == nil || *container.SecurityContext.AllowPrivilegeEscalation ||
			container.SecurityContext.ReadOnlyRootFilesystem == nil || !*container.SecurityContext.ReadOnlyRootFilesystem ||
			container.SecurityContext.RunAsNonRoot == nil || !*container.SecurityContext.RunAsNonRoot {
			return domain.ErrObservationDrift
		}
		for _, environment := range container.Env {
			if environment.ValueFrom != nil {
				return domain.ErrObservationDrift
			}
		}
	}
	return nil
}

func validateRuntimeTolerations(actual []corev1.Toleration, config Config) error {
	expected := corev1.Toleration{
		Key:      config.RuntimeTolerationKey,
		Operator: corev1.TolerationOpEqual,
		Value:    config.RuntimeTolerationValue,
		Effect:   corev1.TaintEffectNoSchedule,
	}
	if _, ok := normalizeTolerations(actual, expected); !ok {
		return domain.ErrObservationDrift
	}
	return nil
}

func normalizeObservedPodTolerations(actual corev1.PodSpec, desired []corev1.Toleration) (corev1.PodSpec, bool) {
	if len(desired) != 1 {
		return corev1.PodSpec{}, false
	}
	filtered, ok := normalizeTolerations(actual.Tolerations, desired[0])
	if !ok {
		return corev1.PodSpec{}, false
	}
	normalized := actual
	normalized.Tolerations = filtered
	return normalized, true
}

func normalizeTolerations(actual []corev1.Toleration, expected corev1.Toleration) ([]corev1.Toleration, bool) {
	matchedExpected := false
	seenDefault := map[string]struct{}{}
	for _, toleration := range actual {
		if reflect.DeepEqual(toleration, expected) {
			if matchedExpected {
				return nil, false
			}
			matchedExpected = true
			continue
		}
		if isDefaultEvictionToleration(toleration) {
			if _, duplicate := seenDefault[toleration.Key]; duplicate {
				return nil, false
			}
			seenDefault[toleration.Key] = struct{}{}
			continue
		}
		return nil, false
	}
	if !matchedExpected {
		return nil, false
	}
	return []corev1.Toleration{expected}, true
}

func isDefaultEvictionToleration(toleration corev1.Toleration) bool {
	if toleration.Key != corev1.TaintNodeNotReady && toleration.Key != corev1.TaintNodeUnreachable {
		return false
	}
	return toleration.Operator == corev1.TolerationOpExists &&
		toleration.Value == "" &&
		toleration.Effect == corev1.TaintEffectNoExecute &&
		toleration.TolerationSeconds != nil && *toleration.TolerationSeconds > 0
}

func isAdmissionTrustVolume(volume corev1.Volume) bool {
	config := volume.ConfigMap
	return volume.Name == admissionTrustVolumeName && config != nil && config.Name == admissionTrustConfigMap &&
		(config.Optional == nil || !*config.Optional) && config.DefaultMode != nil && *config.DefaultMode == 0o444 &&
		len(config.Items) == 1 && config.Items[0].Key == admissionTrustFile && config.Items[0].Path == admissionTrustFile && config.Items[0].Mode == nil
}

func validateRuntimeService(actual, desired *corev1.Service) error {
	if !requiredMetadataMatches(actual.ObjectMeta, desired.ObjectMeta) || actual.Spec.Type != corev1.ServiceTypeClusterIP ||
		len(actual.Spec.ExternalIPs) != 0 || len(actual.Spec.LoadBalancerSourceRanges) != 0 || actual.Spec.ExternalName != "" ||
		!reflect.DeepEqual(actual.Spec.Selector, desired.Spec.Selector) || !apiequality.Semantic.DeepDerivative(desired.Spec.Ports, actual.Spec.Ports) {
		return domain.ErrObservationDrift
	}
	for _, port := range actual.Spec.Ports {
		if port.NodePort != 0 {
			return domain.ErrObservationDrift
		}
	}
	return nil
}

func validateNetworkPolicy(actual, desired *networkingv1.NetworkPolicy) error {
	if !requiredMetadataMatches(actual.ObjectMeta, desired.ObjectMeta) || !apiequality.Semantic.DeepDerivative(desired.Spec, actual.Spec) {
		return domain.ErrObservationDrift
	}
	return nil
}

func requiredMetadataMatches(actual, desired metav1.ObjectMeta) bool {
	if actual.Name != desired.Name || actual.Namespace != desired.Namespace {
		return false
	}
	for key, value := range desired.Labels {
		if actual.Labels[key] != value {
			return false
		}
	}
	for key, value := range desired.Annotations {
		if actual.Annotations[key] != value {
			return false
		}
	}
	return true
}

func validateRuntimeNamespace(namespace *corev1.Namespace, config Config) error {
	if namespace == nil || namespace.Name != config.Namespace || namespace.Labels["pod-security.kubernetes.io/enforce"] != "restricted" ||
		namespace.Labels["pod-security.kubernetes.io/enforce-version"] != config.PodSecurityVersion {
		return errors.New("Kubernetes Runtime namespace does not enforce the configured Restricted Pod Security version")
	}
	return nil
}

func validateRuntimeServiceAccount(account *corev1.ServiceAccount, config Config) error {
	if account == nil || account.Namespace != config.Namespace || account.Name != config.ServiceAccountName ||
		account.AutomountServiceAccountToken == nil || *account.AutomountServiceAccountToken || len(account.Secrets) != 0 ||
		len(account.ImagePullSecrets) != 0 || len(account.Annotations) != 0 {
		return errors.New("Kubernetes Runtime ServiceAccount must disable token automount and legacy token references")
	}
	return nil
}
