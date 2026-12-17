package runtimecontrol

import (
	"encoding/json"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func nodeHeartbeatRequest(input protocol.NodeHeartbeatRequest) (domain.NodeHeartbeatRequest, error) {
	if input.Authentication == nil {
		return domain.NodeHeartbeatRequest{}, domain.ErrInvalid
	}
	payload, err := protocol.NodeHeartbeatSigningPayload(input, input.Authentication.IssuedAt)
	if err != nil {
		return domain.NodeHeartbeatRequest{}, domain.ErrInvalid
	}
	capabilitiesJSON, err := json.Marshal(input.Capabilities)
	if err != nil {
		return domain.NodeHeartbeatRequest{}, domain.ErrInvalid
	}
	request := domain.NodeHeartbeatRequest{
		NodeID: domain.NodeID(input.NodeID), Sequence: input.Sequence, Status: domain.NodeStatus(input.Status),
		Capabilities: nodeDomainCapabilities(input.Capabilities), CapabilitiesJSON: capabilitiesJSON,
		SentAt: time.UnixMilli(int64(input.SentAt)).UTC(),
		Authentication: domain.NodeProof{
			IssuedAt: time.UnixMilli(int64(input.Authentication.IssuedAt)).UTC(), Value: input.Authentication.Signature, Payload: payload,
		},
		ActiveLeases:      make([]domain.RuntimeLease, len(input.ActiveLeases)),
		ObservedRuntimes:  make([]domain.NodeRuntimeObservation, len(input.ObservedRuntimes)),
		ObservedSnapshots: make([]domain.NodeSnapshotObservation, len(input.ObservedSnapshots)),
	}
	for index, lease := range input.ActiveLeases {
		request.ActiveLeases[index] = nodeDomainLease(lease)
	}
	for index, observation := range input.ObservedRuntimes {
		request.ObservedRuntimes[index] = nodeDomainRuntimeObservation(observation)
	}
	for index, snapshot := range input.ObservedSnapshots {
		request.ObservedSnapshots[index] = nodeDomainSnapshotObservation(snapshot)
	}
	return request, nil
}

func nodeDomainCapabilities(value protocol.NodeCapabilities) domain.NodeCapabilities {
	drivers := make([]string, len(value.RuntimeDrivers))
	for index, driver := range value.RuntimeDrivers {
		drivers[index] = string(driver)
	}
	return domain.NodeCapabilities{
		OperatingSystem: string(value.OperatingSystem), Architecture: string(value.Architecture), RuntimeDrivers: drivers,
		Resources: domain.NodeResources{
			CPUTotalMillis: value.Resources.CPUTotalMillis, CPUAvailableMillis: value.Resources.CPUAvailableMillis,
			MemoryTotalBytes: value.Resources.MemoryTotalBytes, MemoryAvailableBytes: value.Resources.MemoryAvailableBytes,
			DiskTotalBytes: value.Resources.DiskTotalBytes, DiskAvailableBytes: value.Resources.DiskAvailableBytes,
		},
		MaxActiveRuntimes: value.MaxActiveRuntimes, SupportsPersistentVolumes: value.SupportsPersistentVolumes,
		SupportsSnapshots: value.SupportsSnapshots, SupportsMigrationSource: value.SupportsMigrationSource,
		SupportsMigrationTarget: value.SupportsMigrationTarget, SupportsDirectConnection: value.SupportsDirectConnection,
		SupportsEncryptedRelay: value.SupportsEncryptedRelay, Labels: value.Labels,
	}
}

func nodeDomainLease(value protocol.RuntimeLease) domain.RuntimeLease {
	return domain.RuntimeLease{
		LeaseID: string(value.LeaseID), OwnerKey: domain.OwnerKey(value.RuntimeOwnerKey), RuntimeID: domain.RuntimeID(value.RuntimeID),
		NodeID: domain.NodeID(value.NodeID), FencingRevision: value.FencingToken,
		IssuedAt: time.UnixMilli(int64(value.IssuedAt)).UTC(), ExpiresAt: time.UnixMilli(int64(value.ExpiresAt)).UTC(),
	}
}

func nodeDomainRuntimeObservation(value protocol.RuntimeObservation) domain.NodeRuntimeObservation {
	result := domain.NodeRuntimeObservation{
		RuntimeID: domain.RuntimeID(value.Runtime.RuntimeID), OwnerKey: domain.OwnerKey(value.Runtime.RuntimeOwnerKey),
		NodeID: domain.NodeID(value.Runtime.NodeID), ImageDigest: value.Runtime.Spec.Image.Digest,
		Status: domain.NodeRuntimeStatus(value.Runtime.Status), Lease: nodeDomainLease(value.Runtime.Lease),
		CreatedAt: time.UnixMilli(int64(value.Runtime.CreatedAt)).UTC(),
	}
	if value.LaunchReceipt != nil {
		result.LaunchReceipt = &domain.NodeRuntimeLaunchReceipt{
			RuntimeID: domain.RuntimeID(value.LaunchReceipt.RuntimeID), NodeID: domain.NodeID(value.LaunchReceipt.NodeID),
			Driver: string(value.LaunchReceipt.Driver), ImageDigest: value.LaunchReceipt.ImageDigest,
			SecurityProfileRevision: value.LaunchReceipt.SecurityProfileRevision,
			NetworkPolicyRevision:   value.LaunchReceipt.NetworkPolicyRevision, FencingRevision: value.LaunchReceipt.FencingToken,
			WorkloadID: value.LaunchReceipt.WorkloadID, VolumeID: value.LaunchReceipt.VolumeID, NetworkID: value.LaunchReceipt.NetworkID,
			LaunchedAt: time.UnixMilli(int64(value.LaunchReceipt.LaunchedAt)).UTC(),
		}
	}
	if value.ControlEndpoint != nil {
		result.ControlEndpoint = *value.ControlEndpoint
	}
	if value.Access != nil {
		result.Access = &domain.NodeRuntimeAccess{Token: value.Access.Token, ExpiresAt: time.UnixMilli(int64(value.Access.ExpiresAt)).UTC()}
	}
	if value.ControlAccess != nil {
		result.ControlAccess = &domain.NodeRuntimeAccess{Token: value.ControlAccess.Token, ExpiresAt: time.UnixMilli(int64(value.ControlAccess.ExpiresAt)).UTC()}
	}
	if value.PrincipalAccess != nil {
		result.PrincipalAccess = &domain.NodeRuntimePrincipalAccess{
			AccessToken: value.PrincipalAccess.DPoPAccessToken, ExpiresAt: time.UnixMilli(int64(value.PrincipalAccess.ExpiresAt)).UTC(),
			TenantID: value.PrincipalAccess.TenantID, UserID: value.PrincipalAccess.UserID,
			RuntimeID: domain.RuntimeID(value.PrincipalAccess.RuntimeID), ExecutionProfile: value.PrincipalAccess.ExecutionProfile,
			Audience: value.PrincipalAccess.Audience, FencingRevision: value.PrincipalAccess.FencingRevision,
			AuthorizationRevision: value.PrincipalAccess.AuthorizationRevision, PublicKeyThumbprint: value.PrincipalAccess.PublicKeyThumbprint,
		}
	}
	return result
}

func nodeDomainSnapshotObservation(value protocol.Snapshot) domain.NodeSnapshotObservation {
	result := domain.NodeSnapshotObservation{
		SnapshotID: string(value.SnapshotID), OwnerKey: domain.OwnerKey(value.RuntimeOwnerKey), RuntimeID: domain.RuntimeID(value.RuntimeID),
		SourceNodeID: domain.NodeID(value.SourceNodeID), FencingRevision: value.FencingToken,
		Checkpoint: domain.SafeCheckpoint{CheckpointID: value.Checkpoint.CheckpointID, CreatedAt: time.UnixMilli(int64(value.Checkpoint.CreatedAt)).UTC()},
		CreatedAt:  time.UnixMilli(int64(value.CreatedAt)).UTC(),
	}
	switch value.Status {
	case protocol.SnapshotReady:
		result.Status = domain.SnapshotReady
	case protocol.SnapshotFailed:
		result.Status = domain.SnapshotFailed
	}
	if value.ArtifactUploadID != nil {
		result.ArtifactUploadID = *value.ArtifactUploadID
	}
	if value.ContentDigest != nil {
		result.ContentDigest = *value.ContentDigest
	}
	if value.SizeBytes != nil {
		result.SizeBytes = *value.SizeBytes
	}
	return result
}

func nodeHeartbeatResponse(result domain.NodeHeartbeatResult) (protocol.NodeHeartbeatResponse, error) {
	commands := make([]protocol.NodeCommand, len(result.Commands))
	for index, command := range result.Commands {
		value, err := nodeProtocolCommand(command)
		if err != nil {
			return protocol.NodeHeartbeatResponse{}, err
		}
		commands[index] = value
	}
	return protocol.NodeHeartbeatResponse{
		AcknowledgedSequence: result.AcknowledgedSequence,
		AcknowledgedAt:       protocol.UnixMillis(result.AcknowledgedAt.UTC().UnixMilli()), Commands: commands,
	}, nil
}

func nodeProtocolCommand(value domain.NodeCommand) (protocol.NodeCommand, error) {
	switch value.Kind {
	case domain.NodeCommandRuntime:
		return nodeProtocolRuntimeCommand(value.Runtime)
	case domain.NodeCommandSnapshot:
		lease := nodeProtocolLease(value.Snapshot.Lease)
		command := protocol.CreateSnapshotCommand{
			CommandID: protocol.CommandID(value.Snapshot.CommandID), SnapshotID: protocol.SnapshotID(value.Snapshot.SnapshotID), Lease: lease,
			Traceparent: value.Snapshot.Traceparent,
			Checkpoint: protocol.SafeCheckpoint{
				CheckpointID: value.Snapshot.Checkpoint.CheckpointID,
				CreatedAt:    protocol.UnixMillis(value.Snapshot.Checkpoint.CreatedAt.UTC().UnixMilli()),
			},
			Upload: protocol.ArtifactUploadCapability{
				UploadID: value.Snapshot.Upload.UploadID, BearerToken: value.Snapshot.Upload.Token,
				Purpose: protocol.ArtifactUploadRuntimeSnapshot, RuntimeID: protocol.RuntimeID(value.Snapshot.Upload.RuntimeID),
				SnapshotID: protocol.SnapshotID(value.Snapshot.Upload.SnapshotID), NodeID: protocol.NodeID(value.Snapshot.Upload.NodeID),
				MaxBytes: value.Snapshot.Upload.MaxBytes, ExpiresAt: protocol.UnixMillis(value.Snapshot.Upload.ExpiresAt.UTC().UnixMilli()),
			},
		}
		return protocol.NewSnapshotNodeCommand(protocol.NewCreateSnapshotCommand(command)), nil
	case domain.NodeCommandConnectRelay:
		scope := protocol.RelayRouteScope{
			TenantID: value.Relay.Access.Scope.TenantID, UserID: value.Relay.Access.Scope.UserID,
			RuntimeID: protocol.RuntimeID(value.Relay.Access.Scope.RuntimeID), NodeID: protocol.NodeID(value.Relay.Access.Scope.NodeID),
			RouteID: value.Relay.Access.Scope.RouteID, AuthorizationRevision: value.Relay.Access.Scope.AuthorizationRevision,
		}
		return protocol.NewConnectRelayNodeCommand(protocol.ConnectRelayCommand{
			CommandID: protocol.CommandID(value.Relay.CommandID),
			Access: protocol.RelayNodeTunnelAccess{
				Endpoint: value.Relay.Access.Endpoint, ConnectionTicket: value.Relay.Access.ConnectionTicket,
				ExpiresAt: protocol.UnixMillis(value.Relay.Access.ExpiresAt.UTC().UnixMilli()), Scope: scope,
			},
		}), nil
	default:
		return protocol.NodeCommand{}, domain.ErrInvalid
	}
}

func nodeProtocolRuntimeCommand(value domain.RuntimeNodeCommand) (protocol.NodeCommand, error) {
	commandID := protocol.CommandID(value.CommandID)
	lease := nodeProtocolLease(value.Lease)
	var lifecycle protocol.RuntimeLifecycleCommand
	switch value.Action {
	case domain.RuntimeNodeCreate:
		lifecycle = protocol.NewCreateRuntimeCommand(protocol.CreateRuntimeCommand{
			CommandID: commandID, Lease: lease, Traceparent: value.Traceparent,
			Spec: protocol.RuntimeSpec{
				Driver: protocol.RuntimeDriverDocker,
				Image:  protocol.OCIImage{Reference: value.Spec.Image.Reference, Digest: value.Spec.Image.Digest},
				Resources: protocol.RuntimeResources{
					CPUMillis: value.Spec.Resources.CPUMillis, MemoryBytes: value.Spec.Resources.MemoryBytes,
					VolumeBytes: value.Spec.Resources.VolumeBytes, PIDsLimit: value.Spec.Resources.PIDsLimit,
				},
				SecurityProfileRevision: value.Spec.SecurityProfileRevision, NetworkPolicyRevision: value.Spec.NetworkPolicyRevision,
			},
		})
	case domain.RuntimeNodeStart:
		lifecycle = protocol.NewStartRuntimeCommand(protocol.StartRuntimeCommand{
			CommandID: commandID, Lease: lease, Traceparent: value.Traceparent,
			Identity: protocol.RuntimeIdentityBootstrap{
				IdentityEndpoint: value.Identity.IdentityEndpoint, BootstrapID: value.Identity.BootstrapID,
				BootstrapSecret: value.Identity.BootstrapSecret, Audience: value.Identity.Audience,
				ExecutionProfile: value.Identity.ExecutionProfile,
				ExpiresAt:        protocol.UnixMillis(value.Identity.ExpiresAt.UTC().UnixMilli()),
			},
		})
	case domain.RuntimeNodeRenew:
		lifecycle = protocol.NewRenewRuntimeLeaseCommand(protocol.RenewRuntimeLeaseCommand{CommandID: commandID, Lease: lease, Traceparent: value.Traceparent})
	case domain.RuntimeNodeStop:
		lifecycle = protocol.NewStopRuntimeCommand(protocol.StopRuntimeCommand{
			CommandID: commandID, Lease: lease, Reason: value.Reason, Sleep: value.Sleep, Traceparent: value.Traceparent,
		})
	case domain.RuntimeNodeDelete:
		lifecycle = protocol.NewDeleteRuntimeCommand(protocol.DeleteRuntimeCommand{CommandID: commandID, Lease: lease, Traceparent: value.Traceparent})
	default:
		return protocol.NodeCommand{}, domain.ErrInvalid
	}
	return protocol.NewRuntimeNodeCommand(lifecycle), nil
}

func nodeProtocolLease(value domain.RuntimeLease) protocol.RuntimeLease {
	return protocol.RuntimeLease{
		LeaseID: protocol.LeaseID(value.LeaseID), RuntimeOwnerKey: protocol.RuntimeOwnerKey(value.OwnerKey),
		RuntimeID: protocol.RuntimeID(value.RuntimeID), NodeID: protocol.NodeID(value.NodeID), FencingToken: value.FencingRevision,
		IssuedAt: protocol.UnixMillis(value.IssuedAt.UTC().UnixMilli()), ExpiresAt: protocol.UnixMillis(value.ExpiresAt.UTC().UnixMilli()),
	}
}
