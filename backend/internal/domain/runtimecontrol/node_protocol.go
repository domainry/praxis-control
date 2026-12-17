package runtimecontrol

import (
	"strings"
	"time"
)

const (
	RuntimeMessageAdmissionLabel = "io.praxis.runtime-message-admission"
	SignedArtifactAdmissionV1    = "signed-artifact-v1"
	RuntimeVolumeHardQuotaLabel  = "io.praxis.runtime-volume-hard-quota"
	RuntimeIsolationTierLabel    = "io.praxis.isolation-tier"
	IsolationTierIsolatedKernel  = "isolated_kernel"
	IsolationTierSharedKernel    = "shared_kernel"
	RuntimeSchedulingPausedLabel = "io.praxis.scheduling-paused"
	RuntimeEngineLabel           = "io.praxis.runtime-engine"
	RuntimeSharedImageStoreLabel = "io.praxis.shared-image-store"
)

type ProtocolVersion struct {
	Major uint16
	Minor uint16
	Patch uint16
}

type NodePlacement struct {
	Kind                string
	RequiresUserSession *bool
	Provider            string
	Region              string
	AvailabilityZone    *string
	SiteID              string
	NetworkZone         string
	AirGapped           *bool
}

type NodeResources struct {
	CPUTotalMillis       uint64
	CPUAvailableMillis   uint64
	MemoryTotalBytes     uint64
	MemoryAvailableBytes uint64
	DiskTotalBytes       uint64
	DiskAvailableBytes   uint64
}

type NodeCapabilities struct {
	OperatingSystem           string
	Architecture              string
	RuntimeDrivers            []string
	Resources                 NodeResources
	MaxActiveRuntimes         uint32
	SupportsPersistentVolumes bool
	SupportsSnapshots         bool
	SupportsMigrationSource   bool
	SupportsMigrationTarget   bool
	SupportsDirectConnection  bool
	SupportsEncryptedRelay    bool
	Labels                    map[string]string
}

func (value NodeCapabilities) HasSupportedOperatingSystem() bool {
	return value.OperatingSystem == "macos" || value.OperatingSystem == "linux" || value.OperatingSystem == "windows"
}

func (value NodeCapabilities) HasSupportedArchitecture() bool {
	return value.Architecture == "aarch64" || value.Architecture == "x86_64"
}

func (value NodeCapabilities) HasSupportedDockerDriver() bool {
	return len(value.RuntimeDrivers) == 1 && value.RuntimeDrivers[0] == "docker"
}

func (value NodeCapabilities) HasValidRuntimeCapacity() bool {
	return value.MaxActiveRuntimes > 0 && value.MaxActiveRuntimes <= 4096
}

func (value NodeResources) HasValidCPU() bool {
	return value.CPUTotalMillis > 0 && value.CPUAvailableMillis <= value.CPUTotalMillis
}

func (value NodeResources) HasValidMemoryAndDisk() bool {
	return value.MemoryAvailableBytes <= value.MemoryTotalBytes && value.DiskAvailableBytes <= value.DiskTotalBytes
}

func (value NodeResources) HasValidCapacity() bool {
	return value.HasValidCPU() && value.HasValidMemoryAndDisk()
}

func (value NodeCapabilities) HasValidAdmissionLabels() bool {
	return len(value.Labels) <= 32 && value.Labels[RuntimeMessageAdmissionLabel] == SignedArtifactAdmissionV1
}

const MonitorOnlyLabel = "io.praxis.monitor-only"

func (value NodeCapabilities) MonitorOnly() bool { return value.Labels[MonitorOnlyLabel] == "true" }
func ValidNodeCapabilities(value NodeCapabilities) bool {
	return !value.MonitorOnly() && value.HasValidAdmissionLabels() && value.validResourcesAndLabels()
}

// Only explicitly paused, authenticated pool nodes may report storage without
// accepting work. This exception is never part of workload admission.
func validReportingNode(id NodeID, value NodeCapabilities) bool {
	if !value.MonitorOnly() {
		return ValidNodeCapabilities(value)
	}
	return strings.HasPrefix(string(id), "pool-") && value.validResourcesAndLabels() && len(value.Labels) <= 32 &&
		value.Labels[RuntimeSchedulingPausedLabel] == "true" && value.Labels[RuntimeMessageAdmissionLabel] == "" &&
		value.Labels[RuntimeEngineLabel] == "podman-crun" && value.Labels[RuntimeIsolationTierLabel] == IsolationTierSharedKernel &&
		!value.SupportsEncryptedRelay && !value.SupportsDirectConnection && !value.SupportsSnapshots && !value.SupportsMigrationTarget && !value.SupportsMigrationSource
}
func (value NodeCapabilities) validResourcesAndLabels() bool {
	if !value.HasSupportedOperatingSystem() || !value.HasSupportedArchitecture() || !value.HasSupportedDockerDriver() ||
		!value.HasValidRuntimeCapacity() || !value.Resources.HasValidCapacity() {
		return false
	}
	for key, label := range value.Labels {
		if !validBoundedNodeText(key, 1, 128) || !validBoundedNodeText(label, 0, 256) || sensitiveNodeLabel(key) {
			return false
		}
	}
	return true
}

func (value NodePlacement) HasEmptyCloudFields() bool {
	return value.Provider == "" && value.Region == "" && value.AvailabilityZone == nil
}

func (value NodePlacement) HasEmptyEnterpriseFields() bool {
	return value.SiteID == "" && value.NetworkZone == "" && value.AirGapped == nil
}

func (value NodePlacement) HasValidCloudIdentity() bool {
	return validBoundedNodeText(value.Provider, 1, 64) && validBoundedNodeText(value.Region, 1, 64) && value.HasValidOptionalAZ()
}

func (value NodePlacement) HasValidOptionalAZ() bool {
	return value.AvailabilityZone == nil || validBoundedNodeText(*value.AvailabilityZone, 1, 64)
}

func (value NodePlacement) HasValidEnterpriseIdentity() bool {
	return validBoundedNodeText(value.SiteID, 1, 128) && validBoundedNodeText(value.NetworkZone, 1, 128) && value.AirGapped != nil
}

func (value NodePlacement) Validate() error {
	switch value.Kind {
	case "local":
		if value.RequiresUserSession == nil || !value.HasEmptyCloudFields() || !value.HasEmptyEnterpriseFields() {
			return ErrInvalid
		}
	case "cloud":
		if value.RequiresUserSession != nil || !value.HasValidCloudIdentity() || !value.HasEmptyEnterpriseFields() {
			return ErrInvalid
		}
	case "enterprise":
		if value.RequiresUserSession != nil || !value.HasEmptyCloudFields() || !value.HasValidEnterpriseIdentity() {
			return ErrInvalid
		}
	default:
		return ErrInvalid
	}
	return nil
}

type NodeProof struct {
	IssuedAt time.Time
	Value    string
	Payload  []byte
}

func (value NodeProof) HasValidSignatureValue() bool {
	return value.Value != "" && len(value.Value) <= 512
}

func (value NodeProof) HasValidPayload() bool {
	return len(value.Payload) > 0 && len(value.Payload) <= 1<<20
}

func (value NodeProof) Validate() error {
	if value.IssuedAt.IsZero() || !value.HasValidSignatureValue() || !value.HasValidPayload() {
		return ErrInvalid
	}
	return nil
}

type NodeRegistrationRequest struct {
	NodeID          NodeID
	DisplayName     string
	PublicKey       string
	Placement       NodePlacement
	Capabilities    NodeCapabilities
	ProtocolVersion ProtocolVersion
	Authentication  *NodeProof
	Enrollment      *NodeProof
	DescriptorJSON  []byte
}

type NodeStatus string

const (
	NodeOnline   NodeStatus = "online"
	NodeBusy     NodeStatus = "busy"
	NodeSleeping NodeStatus = "sleeping"
	NodeOffline  NodeStatus = "offline"
)

func (value NodeStatus) IsValid() bool {
	switch value {
	case NodeOnline, NodeBusy, NodeSleeping, NodeOffline:
		return true
	default:
		return false
	}
}

type RuntimeLease struct {
	LeaseID         string
	OwnerKey        OwnerKey
	RuntimeID       RuntimeID
	NodeID          NodeID
	FencingRevision uint64
	IssuedAt        time.Time
	ExpiresAt       time.Time
}

func (lease RuntimeLease) HasValidIdentity(nodeID NodeID) bool {
	return lease.RuntimeID != "" && lease.OwnerKey != "" && lease.NodeID == nodeID
}

func (lease RuntimeLease) HasValidFenceAndID() bool {
	return lease.FencingRevision > 0 && lease.LeaseID != ""
}

func (lease RuntimeLease) HasValidWindowAt(sentAt time.Time) bool {
	return !lease.IssuedAt.IsZero() && lease.ExpiresAt.After(lease.IssuedAt) && lease.ExpiresAt.After(sentAt)
}

func (lease RuntimeLease) IsValidForHeartbeat(nodeID NodeID, sentAt time.Time) bool {
	return lease.HasValidIdentity(nodeID) && lease.HasValidFenceAndID() && lease.HasValidWindowAt(sentAt)
}

type NodeRuntimeStatus string

const (
	NodeRuntimeRequested NodeRuntimeStatus = "requested"
	NodeRuntimeCreating  NodeRuntimeStatus = "creating"
	NodeRuntimeStarting  NodeRuntimeStatus = "starting"
	NodeRuntimeReady     NodeRuntimeStatus = "ready"
	NodeRuntimeStopping  NodeRuntimeStatus = "stopping"
	NodeRuntimeStopped   NodeRuntimeStatus = "stopped"
	NodeRuntimeFailed    NodeRuntimeStatus = "failed"
	NodeRuntimeDeleting  NodeRuntimeStatus = "deleting"
)

func (value NodeRuntimeStatus) IsValid() bool {
	switch value {
	case NodeRuntimeRequested, NodeRuntimeCreating, NodeRuntimeStarting, NodeRuntimeReady,
		NodeRuntimeStopping, NodeRuntimeStopped, NodeRuntimeFailed, NodeRuntimeDeleting:
		return true
	default:
		return false
	}
}

type NodeRuntimeLaunchReceipt struct {
	RuntimeID               RuntimeID
	NodeID                  NodeID
	Driver                  string
	ImageDigest             string
	SecurityProfileRevision string
	NetworkPolicyRevision   string
	FencingRevision         uint64
	WorkloadID              string
	VolumeID                string
	NetworkID               string
	LaunchedAt              time.Time
}

func (receipt NodeRuntimeLaunchReceipt) MatchesSpecTarget(spec RuntimeSpec) bool {
	return receipt.RuntimeID == spec.RuntimeID && receipt.NodeID == spec.NodeID && receipt.Driver == "docker"
}

func (receipt NodeRuntimeLaunchReceipt) MatchesSpecPolicies(spec RuntimeSpec) bool {
	return receipt.ImageDigest == spec.Image.Digest &&
		receipt.SecurityProfileRevision == spec.SecurityProfileRevision &&
		receipt.NetworkPolicyRevision == spec.NetworkPolicyRevision
}

func (receipt NodeRuntimeLaunchReceipt) MatchesSpecFenceAndVolume(spec RuntimeSpec, expectedVolumeID string) bool {
	return receipt.FencingRevision == spec.FencingRevision && receipt.VolumeID == expectedVolumeID
}

func (receipt NodeRuntimeLaunchReceipt) HasValidLaunchWindow(observationCreatedAt time.Time, now time.Time) bool {
	return !receipt.LaunchedAt.Before(observationCreatedAt.Add(-time.Minute)) && !receipt.LaunchedAt.After(now.UTC())
}

func (receipt NodeRuntimeLaunchReceipt) MatchesExpectedLaunch(spec RuntimeSpec, expectedVolumeID string, observationCreatedAt time.Time, now time.Time) bool {
	return receipt.MatchesSpecTarget(spec) &&
		receipt.MatchesSpecPolicies(spec) &&
		receipt.MatchesSpecFenceAndVolume(spec, expectedVolumeID) &&
		receipt.HasValidLaunchWindow(observationCreatedAt, now)
}

type NodeRuntimeAccess struct {
	Token     string
	ExpiresAt time.Time
}

type NodeRuntimePrincipalAccess struct {
	AccessToken           string
	ExpiresAt             time.Time
	TenantID              string
	UserID                string
	RuntimeID             RuntimeID
	ExecutionProfile      string
	Audience              string
	FencingRevision       string
	AuthorizationRevision string
	PublicKeyThumbprint   string
}

func (access NodeRuntimePrincipalAccess) MatchesPrincipalOwner(principal RuntimePrincipal) bool {
	return access.TenantID == principal.TenantID && access.UserID == principal.UserID && access.RuntimeID == principal.RuntimeID
}

func (access NodeRuntimePrincipalAccess) MatchesPrincipalScope(principal RuntimePrincipal) bool {
	return access.ExecutionProfile == principal.ExecutionProfile && access.Audience == principal.Audience && access.FencingRevision == principal.FencingRevision
}

func (access NodeRuntimePrincipalAccess) MatchesPrincipalCredentials(principal RuntimePrincipal) bool {
	return access.AuthorizationRevision == principal.AuthorizationRevision &&
		access.PublicKeyThumbprint == principal.PublicKeyThumbprint &&
		access.ExpiresAt.Equal(principal.ExpiresAt)
}

func (access NodeRuntimePrincipalAccess) MatchesPrincipal(principal RuntimePrincipal) bool {
	return access.MatchesPrincipalOwner(principal) &&
		access.MatchesPrincipalScope(principal) &&
		access.MatchesPrincipalCredentials(principal)
}

type NodeRuntimeObservation struct {
	RuntimeID       RuntimeID
	OwnerKey        OwnerKey
	NodeID          NodeID
	ImageDigest     string
	Status          NodeRuntimeStatus
	Lease           RuntimeLease
	CreatedAt       time.Time
	LaunchReceipt   *NodeRuntimeLaunchReceipt
	ControlEndpoint string
	Access          *NodeRuntimeAccess
	ControlAccess   *NodeRuntimeAccess
	PrincipalAccess *NodeRuntimePrincipalAccess
}

func (observation NodeRuntimeObservation) MatchesHeartbeatLease(nodeID NodeID, lease RuntimeLease) bool {
	return observation.Status.IsValid() && lease == observation.Lease && observation.MatchesOwnerAndNode(nodeID)
}

func (observation NodeRuntimeObservation) MatchesOwnerAndNode(nodeID NodeID) bool {
	return observation.NodeID == nodeID && observation.OwnerKey == observation.Lease.OwnerKey
}

func (observation NodeRuntimeObservation) HasReadyAccessTokens() bool {
	return observation.PrincipalAccess != nil && observation.Access != nil && observation.ControlAccess != nil
}

func (observation NodeRuntimeObservation) HasCompleteReadyArtifacts() bool {
	return observation.LaunchReceipt != nil && observation.ControlEndpoint != "" && observation.HasReadyAccessTokens()
}

func (observation NodeRuntimeObservation) HasNoAccessTokens() bool {
	return observation.PrincipalAccess == nil && observation.Access == nil && observation.ControlAccess == nil
}

func (observation NodeRuntimeObservation) HasNoReadyArtifacts() bool {
	return observation.LaunchReceipt == nil && observation.ControlEndpoint == "" && observation.HasNoAccessTokens()
}

type NodeSnapshotObservation struct {
	SnapshotID       string
	OwnerKey         OwnerKey
	RuntimeID        RuntimeID
	SourceNodeID     NodeID
	FencingRevision  uint64
	Checkpoint       SafeCheckpoint
	Status           SnapshotState
	ArtifactUploadID string
	ContentDigest    string
	SizeBytes        uint64
	CreatedAt        time.Time
}

func (snapshot NodeSnapshotObservation) MatchesHeartbeatNodeAndCheckpoint(nodeID NodeID) bool {
	return snapshot.SourceNodeID == nodeID && snapshot.FencingRevision > 0 && snapshot.Checkpoint.Validate() == nil
}

func (snapshot NodeSnapshotObservation) HasValidTimestampsAt(now time.Time) bool {
	return !snapshot.Checkpoint.CreatedAt.After(now.UTC()) && !snapshot.CreatedAt.IsZero() && !snapshot.CreatedAt.After(now.UTC())
}

func (snapshot NodeSnapshotObservation) IsValidForHeartbeat(nodeID NodeID, now time.Time) bool {
	return snapshot.MatchesHeartbeatNodeAndCheckpoint(nodeID) && snapshot.HasValidTimestampsAt(now)
}

type NodeHeartbeatRequest struct {
	NodeID            NodeID
	Sequence          uint64
	Status            NodeStatus
	Capabilities      NodeCapabilities
	CapabilitiesJSON  []byte
	ActiveLeases      []RuntimeLease
	ObservedRuntimes  []NodeRuntimeObservation
	ObservedSnapshots []NodeSnapshotObservation
	SentAt            time.Time
	Authentication    NodeProof
}

func (request NodeHeartbeatRequest) HasValidCapabilitiesPayload() bool {
	return request.Status.IsValid() && validReportingNode(request.NodeID, request.Capabilities) && request.HasBoundedCapabilitiesJSON()
}

func (request NodeHeartbeatRequest) HasBoundedCapabilitiesJSON() bool {
	return len(request.CapabilitiesJSON) > 0 && len(request.CapabilitiesJSON) <= 256<<10
}

func (request NodeHeartbeatRequest) HasBoundedCollections() bool {
	return len(request.ActiveLeases) <= 4096 && len(request.ObservedSnapshots) <= 4096 && len(request.ObservedRuntimes) <= 4096
}

func (request NodeHeartbeatRequest) HasValidEnvelope() bool {
	return request.HasValidCapabilitiesPayload() && request.HasBoundedCollections()
}

type NodeCommandKind string

const (
	NodeCommandRuntime      NodeCommandKind = "runtime"
	NodeCommandSnapshot     NodeCommandKind = "snapshot"
	NodeCommandConnectRelay NodeCommandKind = "connect_relay"
)

type RuntimeNodeCommandAction string

const (
	RuntimeNodeCreate RuntimeNodeCommandAction = "create"
	RuntimeNodeStart  RuntimeNodeCommandAction = "start"
	RuntimeNodeRenew  RuntimeNodeCommandAction = "renew"
	RuntimeNodeStop   RuntimeNodeCommandAction = "stop"
	RuntimeNodeDelete RuntimeNodeCommandAction = "delete"
)

type RuntimeNodeCreateSpec struct {
	Image                   Image
	Resources               RuntimeResourceRequest
	SecurityProfileRevision string
	NetworkPolicyRevision   string
}

type RuntimeNodeCommand struct {
	Action      RuntimeNodeCommandAction
	CommandID   string
	Lease       RuntimeLease
	Spec        RuntimeNodeCreateSpec
	Identity    RuntimeIdentityBootstrap
	Reason      string
	Sleep       bool
	Traceparent string
	Attempt     uint32
	QueueWaitMs int64
}

type SnapshotNodeCommand struct {
	CommandID   string
	SnapshotID  string
	Lease       RuntimeLease
	Checkpoint  SafeCheckpoint
	Upload      ArtifactUploadCapability
	Traceparent string
	Attempt     uint32
	QueueWaitMs int64
}

type RelayRouteScope struct {
	TenantID              string
	UserID                string
	RuntimeID             RuntimeID
	NodeID                NodeID
	RouteID               string
	AuthorizationRevision string
}

type RelayNodeTunnelAccess struct {
	Endpoint         string
	ConnectionTicket string
	ExpiresAt        time.Time
	Scope            RelayRouteScope
}

type RelayNodeCommand struct {
	CommandID string
	Access    RelayNodeTunnelAccess
}

type NodeCommand struct {
	Kind     NodeCommandKind
	Runtime  RuntimeNodeCommand
	Snapshot SnapshotNodeCommand
	Relay    RelayNodeCommand
}

type NodeHeartbeatResult struct {
	AcknowledgedSequence uint64
	AcknowledgedAt       time.Time
	Commands             []NodeCommand
}

func (value NodeRegistrationRequest) HasValidIdentity() bool {
	return value.NodeID != "" && value.NodeID.Validate() == nil && validBoundedNodeText(value.DisplayName, 1, 128)
}

func (value NodeRegistrationRequest) HasValidPublicKey() bool {
	return value.PublicKey != "" && len(value.PublicKey) <= 256
}

func (value NodeRegistrationRequest) HasValidPlacementAndCapabilities() bool {
	return value.Placement.Validate() == nil && validReportingNode(value.NodeID, value.Capabilities)
}

func (value NodeRegistrationRequest) HasValidAuthentication() bool {
	return value.Authentication != nil && value.Authentication.Validate() == nil
}

func (value NodeRegistrationRequest) HasValidDescriptor() bool {
	return len(value.DescriptorJSON) > 0 && len(value.DescriptorJSON) <= 256<<10
}

func (value NodeRegistrationRequest) Validate() error {
	if !value.HasValidIdentity() || !value.HasValidPublicKey() || !value.HasValidPlacementAndCapabilities() ||
		!value.HasValidAuthentication() || !value.HasValidDescriptor() {
		return ErrInvalid
	}
	if value.Enrollment != nil && value.Enrollment.Validate() != nil {
		return ErrInvalid
	}
	return nil
}

func validBoundedNodeText(value string, minimum, maximum int) bool {
	if len(value) < minimum || len(value) > maximum || value != strings.TrimSpace(value) {
		return false
	}
	for _, character := range value {
		if character < 0x20 || character == 0x7f {
			return false
		}
	}
	return true
}

func sensitiveNodeLabel(value string) bool {
	normalized := strings.ToLower(value)
	for _, fragment := range []string{"secret", "token", "password", "credential", "private-key", "access-key"} {
		if strings.Contains(normalized, fragment) {
			return true
		}
	}
	return false
}
