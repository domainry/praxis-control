package runtimecontrol

import (
	"errors"
	"strings"
)

var ErrUnsupportedCloudPlatform = errors.New("unsupported cloud platform")

// CloudPlatformProfile defines per-cloud storage, identity isolation, metadata blocklist,
// encryption, and attachment limits for S01-S08 and D01-D05 across all 7 target platforms.
type CloudPlatformProfile struct {
	Platform               string   `json:"platform"`
	VolumeDriver           string   `json:"volumeDriver"`
	IdentityProvider       string   `json:"identityProvider"`
	KMSProvider            string   `json:"kmsProvider"`
	BlockedMetadataTargets []string `json:"blockedMetadataTargets"`
	MaxVolumesPerNode      int      `json:"maxVolumesPerNode"`
	CrossZoneRequiresSnap  bool     `json:"crossZoneRequiresSnapshot"`
}

var supportedCloudProfiles = map[string]CloudPlatformProfile{
	"aws": {
		Platform:               "aws",
		VolumeDriver:           "ebs-csi",
		IdentityProvider:       "iam-role-session-policy",
		KMSProvider:            "aws-kms",
		BlockedMetadataTargets: []string{"169.254.169.254", "fd00:ec2::254", "instance-data.ec2.internal"},
		MaxVolumesPerNode:      28,
		CrossZoneRequiresSnap:  true,
	},
	"azure": {
		Platform:               "azure",
		VolumeDriver:           "azure-managed-disk",
		IdentityProvider:       "managed-identity-isolated",
		KMSProvider:            "azure-key-vault",
		BlockedMetadataTargets: []string{"169.254.169.254", "168.63.129.16", "metadata.azure.internal"},
		MaxVolumesPerNode:      32,
		CrossZoneRequiresSnap:  true,
	},
	"gcp": {
		Platform:               "gcp",
		VolumeDriver:           "gce-persistent-disk",
		IdentityProvider:       "workload-service-account-isolated",
		KMSProvider:            "gcp-cloud-kms",
		BlockedMetadataTargets: []string{"169.254.169.254", "metadata.google.internal", "metadata.goog"},
		MaxVolumesPerNode:      128,
		CrossZoneRequiresSnap:  true,
	},
	"aliyun": {
		Platform:               "aliyun",
		VolumeDriver:           "aliyun-essd",
		IdentityProvider:       "ram-role-isolated",
		KMSProvider:            "aliyun-kms",
		BlockedMetadataTargets: []string{"100.100.100.200", "169.254.169.254"},
		MaxVolumesPerNode:      16,
		CrossZoneRequiresSnap:  true,
	},
	"tencent": {
		Platform:               "tencent",
		VolumeDriver:           "tencent-cbs",
		IdentityProvider:       "cam-role-isolated",
		KMSProvider:            "tencent-kms",
		BlockedMetadataTargets: []string{"169.254.0.23", "169.254.169.254", "metadata.tencentyun.com"},
		MaxVolumesPerNode:      20,
		CrossZoneRequiresSnap:  true,
	},
	"huawei": {
		Platform:               "huawei",
		VolumeDriver:           "huawei-evs",
		IdentityProvider:       "iam-agency-isolated",
		KMSProvider:            "huawei-dew-kms",
		BlockedMetadataTargets: []string{"169.254.169.254"},
		MaxVolumesPerNode:      24,
		CrossZoneRequiresSnap:  true,
	},
	"private": {
		Platform:               "private",
		VolumeDriver:           "xfs-project-quota-or-lvm",
		IdentityProvider:       "no-host-identity-vault-broker",
		KMSProvider:            "vault-transit",
		BlockedMetadataTargets: []string{"169.254.169.254", "100.100.100.200"},
		MaxVolumesPerNode:      64,
		CrossZoneRequiresSnap:  false,
	},
}

func ListCloudPlatformProfiles() []CloudPlatformProfile {
	order := []string{"aws", "azure", "gcp", "aliyun", "tencent", "huawei", "private"}
	out := make([]CloudPlatformProfile, 0, len(order))
	for _, key := range order {
		out = append(out, supportedCloudProfiles[key])
	}
	return out
}

func GetCloudPlatformProfile(platform string) (CloudPlatformProfile, error) {
	p, ok := supportedCloudProfiles[strings.ToLower(strings.TrimSpace(platform))]
	if !ok {
		return CloudPlatformProfile{}, ErrUnsupportedCloudPlatform
	}
	return p, nil
}
