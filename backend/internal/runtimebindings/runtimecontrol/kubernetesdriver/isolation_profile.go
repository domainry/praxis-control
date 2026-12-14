package kubernetesdriver

import "errors"

const (
	ClusterIsolationNodeLabel         = "praxis.io.node-restriction.kubernetes.io/cluster-isolation-profile"
	annotationClusterIsolationProfile = "praxis.io/cluster-isolation-profile"
)

type ClusterIsolationProfile string

const (
	ClusterIsolationAWSEKSVPCCNIIMDSv2Hop1       ClusterIsolationProfile = "aws-eks-vpc-cni-imdsv2-hop1"
	ClusterIsolationGKEDataplaneV2WorkloadID     ClusterIsolationProfile = "gke-dataplane-v2-workload-identity"
	ClusterIsolationAzureAKSCiliumIMDSRestricted ClusterIsolationProfile = "azure-aks-cilium-imds-restriction"
)

type clusterIsolationRequirements struct {
	allowedRuntimeClasses   map[string]struct{}
	forbiddenRuntimeClasses map[string]struct{}
}

var clusterIsolationProfiles = map[ClusterIsolationProfile]clusterIsolationRequirements{
	ClusterIsolationAWSEKSVPCCNIIMDSv2Hop1: {
		forbiddenRuntimeClasses: map[string]struct{}{
			"default": {},
			"native":  {},
			"runc":    {},
		},
	},
	ClusterIsolationGKEDataplaneV2WorkloadID: {
		allowedRuntimeClasses: map[string]struct{}{
			"gvisor":  {},
			"microvm": {},
		},
	},
	ClusterIsolationAzureAKSCiliumIMDSRestricted: {
		allowedRuntimeClasses: map[string]struct{}{
			"kata-vm-isolation": {},
		},
	},
}

func (profile ClusterIsolationProfile) Validate(runtimeClassName string) error {
	requirements, found := clusterIsolationProfiles[profile]
	if !found {
		return errors.New("Kubernetes cluster isolation profile is unsupported")
	}
	if len(requirements.allowedRuntimeClasses) != 0 {
		if _, allowed := requirements.allowedRuntimeClasses[runtimeClassName]; !allowed {
			return errors.New("Kubernetes RuntimeClass does not satisfy the cluster isolation profile")
		}
	}
	if _, forbidden := requirements.forbiddenRuntimeClasses[runtimeClassName]; forbidden {
		return errors.New("Kubernetes RuntimeClass does not provide a sandbox boundary")
	}
	return nil
}

func (config Config) runtimeNodeSelector() map[string]string {
	return map[string]string{
		config.RuntimeNodeSelectorKey: config.RuntimeNodeSelectorValue,
		ClusterIsolationNodeLabel:     string(config.ClusterIsolationProfile),
	}
}
