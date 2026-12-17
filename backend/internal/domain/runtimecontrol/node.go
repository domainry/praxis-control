package runtimecontrol

import "time"

const NodeHeartbeatFreshness = 30 * time.Second

type NodeRegistration struct {
	NodeID               NodeID
	PublicKey            string
	RegistrationIssuedAt time.Time
	HeartbeatSequence    uint64
	LastSeenAt           time.Time
}

func (value NodeRegistration) HasValidNodeAndKey() bool {
	return value.NodeID != "" && value.NodeID.Validate() == nil && value.HasValidPublicKey()
}

func (value NodeRegistration) HasValidPublicKey() bool {
	return value.PublicKey != "" && len(value.PublicKey) <= 256
}

func (value NodeRegistration) HasValidTimestamps() bool {
	return !value.RegistrationIssuedAt.IsZero() && (value.HeartbeatSequence == 0 || !value.LastSeenAt.IsZero())
}

func (value NodeRegistration) Validate() error {
	if !value.HasValidNodeAndKey() || !value.HasValidTimestamps() {
		return ErrInvalid
	}
	return nil
}

type NodeHeartbeatCommit struct {
	NodeID              NodeID
	ExpectedSequence    uint64
	Sequence            uint64
	Status              string
	CapabilitiesJSON    []byte
	LaunchReceipts      []RuntimeLaunchReceipt
	RuntimeObservations []Observation
	ObservedAt          time.Time
}

func (value NodeHeartbeatCommit) HasValidNodeAndSequence() bool {
	return value.NodeID != "" && value.NodeID.Validate() == nil && value.HasAdvancingSequence()
}

func (value NodeHeartbeatCommit) HasAdvancingSequence() bool {
	return value.Sequence > 0 && value.Sequence > value.ExpectedSequence
}

func (value NodeHeartbeatCommit) HasValidCapabilitiesPayload() bool {
	return validIdentifier(value.Status) && len(value.CapabilitiesJSON) > 0 && len(value.CapabilitiesJSON) <= 256<<10
}

func (value NodeHeartbeatCommit) AcceptsLaunchReceipt(receipt RuntimeLaunchReceipt) bool {
	return receipt.Validate() == nil && receipt.NodeID == value.NodeID && receipt.ObservedAt.Equal(value.ObservedAt)
}

func (value NodeHeartbeatCommit) MatchesObservationNodeAndTime(observation Observation) bool {
	return observation.NodeID == value.NodeID && observation.ObservedAt.Equal(value.ObservedAt)
}

func (value NodeHeartbeatCommit) Validate() error {
	if !value.HasValidNodeAndSequence() || !value.HasValidCapabilitiesPayload() || value.ObservedAt.IsZero() {
		return ErrInvalid
	}
	if len(value.LaunchReceipts) > 4096 || len(value.RuntimeObservations) > 4096 {
		return ErrInvalid
	}
	runtimes := make(map[RuntimeID]RuntimeLaunchReceipt, len(value.LaunchReceipts))
	workloads := make(map[string]struct{}, len(value.LaunchReceipts))
	volumes := make(map[string]struct{}, len(value.LaunchReceipts))
	networks := make(map[string]struct{}, len(value.LaunchReceipts))
	for _, receipt := range value.LaunchReceipts {
		if _, duplicate := runtimes[receipt.RuntimeID]; duplicate || !value.AcceptsLaunchReceipt(receipt) ||
			containsReceiptResource(workloads, receipt.WorkloadID) {
			return ErrInvalid
		}
		runtimes[receipt.RuntimeID] = receipt
		if containsReceiptResource(volumes, receipt.VolumeID) || containsReceiptResource(networks, receipt.NetworkID) {
			return ErrInvalid
		}
	}
	observations := make(map[RuntimeID]struct{}, len(value.RuntimeObservations))
	for _, observation := range value.RuntimeObservations {
		if observation.Validate() != nil || observation.Driver != DriverRemoteDocker || !value.MatchesObservationNodeAndTime(observation) {
			return ErrInvalid
		}
		if containsRuntimeReceipt(observations, observation.RuntimeID) {
			return ErrInvalid
		}
		receipt, hasReceipt := runtimes[observation.RuntimeID]
		if hasReceipt && (receipt.TenantID != observation.TenantID || receipt.OwnerKey != observation.OwnerKey ||
			receipt.FencingRevision != observation.FencingRevision || receipt.ImageDigest != observation.ImageDigest ||
			receipt.NetworkPolicyRevision != observation.NetworkPolicyRevision || receipt.SecurityProfileRevision != observation.SecurityProfileRevision) {
			return ErrInvalid
		}
		if (observation.State == StateReady) != hasReceipt {
			return ErrInvalid
		}
	}
	if len(observations) != len(value.RuntimeObservations) || len(runtimes) > len(observations) {
		return ErrInvalid
	}
	return nil
}

func containsRuntimeReceipt(values map[RuntimeID]struct{}, value RuntimeID) bool {
	if _, found := values[value]; found {
		return true
	}
	values[value] = struct{}{}
	return false
}

func containsReceiptResource(values map[string]struct{}, value string) bool {
	if _, found := values[value]; found {
		return true
	}
	values[value] = struct{}{}
	return false
}
