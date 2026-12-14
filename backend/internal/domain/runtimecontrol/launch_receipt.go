package runtimecontrol

import "time"

type RuntimeLaunchReceipt struct {
	TenantID                string
	RuntimeID               RuntimeID
	OwnerKey                OwnerKey
	NodeID                  NodeID
	Driver                  DriverKind
	ImageDigest             string
	SecurityProfileRevision string
	NetworkPolicyRevision   string
	FencingRevision         uint64
	WorkloadID              string
	VolumeID                string
	NetworkID               string
	LaunchedAt              time.Time
	ObservedAt              time.Time
}

func (value RuntimeLaunchReceipt) HasValidRuntimeIdentity() bool {
	return validIdentifier(value.TenantID) && value.RuntimeID.Validate() == nil && value.OwnerKey.Validate() == nil
}

func (value RuntimeLaunchReceipt) HasValidRemoteNode() bool {
	return value.NodeID != "" && value.NodeID.Validate() == nil && value.Driver == DriverRemoteDocker
}

func (value RuntimeLaunchReceipt) HasValidImageAndPolicy() bool {
	return (Image{Reference: "receipt", Digest: value.ImageDigest}).Validate() == nil &&
		validIdentifier(value.SecurityProfileRevision) && validIdentifier(value.NetworkPolicyRevision)
}

func (value RuntimeLaunchReceipt) HasValidDockerResources() bool {
	return validDockerResourceID(value.WorkloadID) && validIdentifier(value.VolumeID) && validDockerResourceID(value.NetworkID)
}

func (value RuntimeLaunchReceipt) HasValidTimeline() bool {
	return !value.LaunchedAt.IsZero() && !value.ObservedAt.IsZero() && !value.LaunchedAt.After(value.ObservedAt)
}

func (value RuntimeLaunchReceipt) Validate() error {
	if !value.HasValidRuntimeIdentity() || !value.HasValidRemoteNode() || !value.HasValidImageAndPolicy() ||
		value.FencingRevision == 0 || !value.HasValidDockerResources() || !value.HasValidTimeline() {
		return ErrInvalid
	}
	return nil
}

type dockerHexRune rune

func (character dockerHexRune) IsDigit() bool {
	return character >= '0' && character <= '9'
}

func (character dockerHexRune) IsLowerHexAlpha() bool {
	return character >= 'a' && character <= 'f'
}

func (character dockerHexRune) IsLowerHex() bool {
	return character.IsDigit() || character.IsLowerHexAlpha()
}

func validDockerResourceID(value string) bool {
	if len(value) != 64 {
		return false
	}
	for _, character := range value {
		if !dockerHexRune(character).IsLowerHex() {
			return false
		}
	}
	return true
}
