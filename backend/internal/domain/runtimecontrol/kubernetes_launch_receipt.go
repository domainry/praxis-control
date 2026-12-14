package runtimecontrol

import (
	"strconv"
	"strings"
	"time"
)

const (
	KubernetesLaunchReceiptIssuer  = "praxis-control"
	kubernetesLaunchReceiptContext = "praxis-k8s-launch-receipt-v1"
)

type KubernetesLaunchReceipt struct {
	TenantID                 string
	RuntimeID                RuntimeID
	OwnerKey                 OwnerKey
	ImageDigest              string
	SecurityProfileRevision  string
	NetworkPolicyRevision    string
	FencingRevision          uint64
	PodUID                   string
	PersistentVolumeClaimUID string
	ServiceUID               string
	NetworkPolicyUID         string
	LaunchedAt               time.Time
	ObservedAt               time.Time
}

type AttestedKubernetesLaunchReceipt struct {
	AttestationIssuer string
	KeyID             string
	Receipt           KubernetesLaunchReceipt
	Signature         string
}

func (value KubernetesLaunchReceipt) HasValidRuntimeIdentity() bool {
	return validIdentifier(value.TenantID) && value.RuntimeID.Validate() == nil && value.OwnerKey.Validate() == nil
}

func (value KubernetesLaunchReceipt) HasValidImageAndPolicy() bool {
	return (Image{Reference: "receipt", Digest: value.ImageDigest}).Validate() == nil &&
		validIdentifier(value.SecurityProfileRevision) && validIdentifier(value.NetworkPolicyRevision)
}

func (value KubernetesLaunchReceipt) HasValidWorkloadUIDs() bool {
	return validIdentifier(value.PodUID) && validIdentifier(value.PersistentVolumeClaimUID) && validIdentifier(value.ServiceUID)
}

func (value KubernetesLaunchReceipt) HasValidPolicyBinding() bool {
	return value.HasValidImageAndPolicy() && value.FencingRevision > 0 && validIdentifier(value.NetworkPolicyUID)
}

func (value KubernetesLaunchReceipt) HasValidTimeline() bool {
	return !value.LaunchedAt.IsZero() && !value.ObservedAt.IsZero() && !value.LaunchedAt.After(value.ObservedAt)
}

func (value KubernetesLaunchReceipt) HasValidWorkloadAndTimeline() bool {
	return value.HasValidWorkloadUIDs() && value.HasValidTimeline()
}

func (value KubernetesLaunchReceipt) Validate() error {
	if !value.HasValidRuntimeIdentity() || !value.HasValidPolicyBinding() || !value.HasValidWorkloadAndTimeline() {
		return ErrInvalid
	}
	return nil
}

func (value KubernetesLaunchReceipt) MatchesObservationScope(observation Observation) bool {
	return observation.Driver == DriverKubernetes && value.TenantID == observation.TenantID && value.RuntimeID == observation.RuntimeID
}

func (value KubernetesLaunchReceipt) MatchesObservationArtifact(observation Observation) bool {
	return value.OwnerKey == observation.OwnerKey && value.ImageDigest == observation.ImageDigest &&
		value.SecurityProfileRevision == observation.SecurityProfileRevision
}

func (value KubernetesLaunchReceipt) MatchesObservationPolicyAndTime(observation Observation) bool {
	return value.NetworkPolicyRevision == observation.NetworkPolicyRevision &&
		value.FencingRevision == observation.FencingRevision &&
		value.ObservedAt.Equal(observation.ObservedAt)
}

func (value KubernetesLaunchReceipt) MatchesObservationAttributes(observation Observation) bool {
	return value.MatchesObservationScope(observation) &&
		value.MatchesObservationArtifact(observation) &&
		value.MatchesObservationPolicyAndTime(observation)
}

func (value KubernetesLaunchReceipt) Matches(observation Observation) bool {
	return value.Validate() == nil && value.MatchesObservationAttributes(observation)
}

func (value KubernetesLaunchReceipt) SigningPayload(issuer, keyID string) ([]byte, error) {
	if issuer != KubernetesLaunchReceiptIssuer || !validIdentifier(keyID) || value.Validate() != nil {
		return nil, ErrInvalid
	}
	fields := []string{
		kubernetesLaunchReceiptContext,
		issuer,
		keyID,
		value.TenantID,
		string(value.RuntimeID),
		string(value.OwnerKey),
		value.ImageDigest,
		value.SecurityProfileRevision,
		value.NetworkPolicyRevision,
		strconv.FormatUint(value.FencingRevision, 10),
		value.PodUID,
		value.PersistentVolumeClaimUID,
		value.ServiceUID,
		value.NetworkPolicyUID,
		strconv.FormatInt(value.LaunchedAt.UTC().UnixMilli(), 10),
		strconv.FormatInt(value.ObservedAt.UTC().UnixMilli(), 10),
	}
	var builder strings.Builder
	for _, field := range fields {
		builder.WriteString(strconv.Itoa(len(field)))
		builder.WriteByte(':')
		builder.WriteString(field)
		builder.WriteByte('\n')
	}
	return []byte(builder.String()), nil
}

func (value AttestedKubernetesLaunchReceipt) HasControlIssuer() bool {
	return value.AttestationIssuer == KubernetesLaunchReceiptIssuer
}

func (value AttestedKubernetesLaunchReceipt) HasExpectedKeyID(expectedKeyID string) bool {
	return validIdentifier(expectedKeyID) && value.KeyID == expectedKeyID
}

func (value AttestedKubernetesLaunchReceipt) HasValidMetadata(expectedKeyID string) bool {
	return value.HasControlIssuer() && value.HasExpectedKeyID(expectedKeyID) && value.Signature != ""
}

func (value AttestedKubernetesLaunchReceipt) MatchesObservation(observation Observation) bool {
	return observation.NodeID == "" && value.Receipt.Matches(observation)
}

func (value AttestedKubernetesLaunchReceipt) ValidateAttestation(
	expectedKeyID string,
	observation Observation,
) error {
	if !value.HasValidMetadata(expectedKeyID) || !value.MatchesObservation(observation) {
		return ErrObservationDrift
	}
	return nil
}
