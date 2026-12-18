package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"log/slog"
	"strconv"
	"sync"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-control/internal/observability"
)

var ErrRuntimeAssignmentSuperseded = fmt.Errorf("runtime revision superseded: %w", ErrRuntimeNotFound)

type NodeCommandCapabilities interface {
	LoadNodeRegistration(context.Context, domain.NodeID) (domain.NodeRegistration, error)
	ResolveRuntimeAssignment(context.Context, domain.RuntimeID, domain.OwnerKey, domain.NodeID, uint64) (domain.Owner, domain.RuntimeSpec, error)
	CommitNodeHeartbeat(context.Context, domain.NodeHeartbeatCommit) ([]domain.RuntimeSpec, error)
	ListNodeSnapshotCommands(context.Context, domain.NodeID, uint16) ([]SnapshotDispatch, error)
	IssueSnapshotUpload(context.Context, SnapshotDispatch, time.Time) (domain.ArtifactUploadCapability, error)
	MarkNodeSnapshotCommandsDelivered(context.Context, domain.NodeID, []string, time.Time) error
	ReconcileNodeSnapshots(context.Context, domain.NodeID, []domain.SnapshotObservation, time.Time) error
	ReconcileNodeCommands(context.Context, domain.NodeID, []domain.RuntimeCommandObservation, time.Time) error
	ListNodeCommands(context.Context, domain.NodeID, uint16) ([]domain.QueuedRuntimeCommand, error)
	MarkNodeCommandsDelivered(context.Context, domain.NodeID, []string, time.Time) error
}

type RuntimeConnection = domain.RuntimeConnection

type RuntimeConnectionPublisherCapabilities interface {
	ValidateNodeConnections(domain.NodeID, []RuntimeConnection, time.Time) error
	ReplaceNodeConnections(domain.NodeID, []RuntimeConnection)
}

type NodeRelayCommandSourceCapabilities interface {
	RelayCommands(context.Context, domain.NodeRegistration, []domain.RuntimeConnection, time.Time) ([]domain.NodeCommand, error)
}

type NodeHeartbeatProofCapabilities interface {
	VerifyHeartbeatProof(domain.NodeHeartbeatRequest, domain.NodeRegistration, time.Time) bool
}

func ProcessNodeHeartbeat(
	ctx context.Context,
	capabilities NodeCommandCapabilities,
	authority RuntimePrincipalAuthorityCapabilities,
	connections RuntimeConnectionPublisherCapabilities,
	relayCommands NodeRelayCommandSourceCapabilities,
	proofs NodeHeartbeatProofCapabilities,
	request domain.NodeHeartbeatRequest,
	now time.Time,
) (domain.NodeHeartbeatResult, error) {
	if ctx == nil || capabilities == nil || authority == nil {
		return domain.NodeHeartbeatResult{}, domain.ErrInvalid
	}
	if connections == nil || relayCommands == nil || proofs == nil {
		return domain.NodeHeartbeatResult{}, domain.ErrInvalid
	}
	if now.IsZero() || !request.HasValidEnvelope() {
		return domain.NodeHeartbeatResult{}, domain.ErrInvalid
	}
	registration, err := capabilities.LoadNodeRegistration(ctx, request.NodeID)
	if err != nil {
		return domain.NodeHeartbeatResult{}, err
	}
	if !proofs.VerifyHeartbeatProof(request, registration, now) {
		return domain.NodeHeartbeatResult{}, ErrNodeAuthentication
	}
	leases, err := validateHeartbeatLeases(request)
	if err != nil {
		return domain.NodeHeartbeatResult{}, err
	}
	publishedConnections := make([]RuntimeConnection, 0, len(request.ObservedRuntimes))
	launchReceipts := make([]domain.RuntimeLaunchReceipt, 0, len(request.ObservedRuntimes))
	runtimeObservations := make([]domain.Observation, 0, len(request.ObservedRuntimes))
	commandObservations := make([]domain.RuntimeCommandObservation, 0, len(request.ObservedRuntimes))
	superseded := map[domain.RuntimeID]uint64{}
	retired := map[domain.RuntimeID]bool{}
	for _, observation := range request.ObservedRuntimes {
		lease, found := leases[string(observation.RuntimeID)]
		if !found || !observation.MatchesHeartbeatLease(request.NodeID, lease) {
			return domain.NodeHeartbeatResult{}, domain.ErrObservationDrift
		}
		principalObservation := RuntimePrincipalObservation{
			RuntimeID: observation.RuntimeID, OwnerKey: observation.OwnerKey, NodeID: request.NodeID,
			FencingRevision: observation.Lease.FencingRevision, Audience: domain.RuntimePrincipalAudience,
		}
		var owner domain.Owner
		var spec domain.RuntimeSpec
		if observation.Status == domain.NodeRuntimeReady {
			if request.Capabilities.MonitorOnly() {
				return domain.NodeHeartbeatResult{}, ErrRuntimePrincipalRejected
			}
			if !observation.HasCompleteReadyArtifacts() {
				return domain.NodeHeartbeatResult{}, ErrRuntimePrincipalRejected
			}
			principalObservation.AccessToken = observation.PrincipalAccess.AccessToken
			principalObservation.Audience = observation.PrincipalAccess.Audience
			assignment, principal, validateErr := ValidateRuntimePrincipalObservation(ctx, capabilities, authority, principalObservation, now)
			// An inactive principal never publishes a connection or receives a
			// renewal. A confirmed departure still needs the signed stop command.
			if errors.Is(validateErr, domain.ErrRuntimeInactive) && confirmedDeparture(ctx, capabilities, principalObservation, observation.ImageDigest) {
				retired[observation.RuntimeID] = true
				continue
			}
			if validateErr != nil {
				return domain.NodeHeartbeatResult{}, validateErr
			}
			if assignment.Spec.Driver != domain.DriverRemoteDocker || observation.ImageDigest != assignment.Spec.Image.Digest ||
				!observation.PrincipalAccess.MatchesPrincipal(principal) {
				return domain.NodeHeartbeatResult{}, ErrRuntimePrincipalRejected
			}
			owner, spec = assignment.Owner, assignment.Spec
			receipt, receiptErr := validateRuntimeLaunchReceipt(*observation.LaunchReceipt, observation, assignment.Spec, now)
			if receiptErr != nil {
				return domain.NodeHeartbeatResult{}, receiptErr
			}
			launchReceipts = append(launchReceipts, receipt)
			publishedConnections = append(publishedConnections, RuntimeConnection{
				Driver: domain.DriverRemoteDocker, TenantID: assignment.Owner.TenantID, UserID: assignment.Owner.UserID,
				ExecutionProfile: assignment.Owner.ExecutionProfile, RuntimeID: string(assignment.Spec.RuntimeID), NodeID: string(assignment.Spec.NodeID),
				Endpoint: observation.ControlEndpoint, AccessToken: observation.Access.Token, AccessExpiresAt: observation.Access.ExpiresAt,
				PrincipalAccessToken: observation.PrincipalAccess.AccessToken, PrincipalExpiresAt: principal.ExpiresAt,
				ControlToken: observation.ControlAccess.Token, ControlExpiresAt: observation.ControlAccess.ExpiresAt,
				RuntimeKeyThumbprint: principal.PublicKeyThumbprint, FencingRevision: assignment.Spec.FencingRevision, AuthorizationRevision: principal.AuthorizationRevision,
				SupportsEncryptedRelay: request.Capabilities.SupportsEncryptedRelay,
			})
		} else {
			if !observation.HasNoReadyArtifacts() {
				return domain.NodeHeartbeatResult{}, ErrRuntimePrincipalRejected
			}
			resolvedOwner, resolvedSpec, resolveErr := capabilities.ResolveRuntimeAssignment(
				ctx, principalObservation.RuntimeID, principalObservation.OwnerKey, principalObservation.NodeID, principalObservation.FencingRevision,
			)
			// A stopped container can outlive its assignment in the node's lease list.
			if observation.Status == domain.NodeRuntimeStopped && errors.Is(resolveErr, ErrRuntimeAssignmentSuperseded) {
				superseded[observation.RuntimeID] = lease.FencingRevision
				continue
			}
			if resolveErr != nil || resolvedOwner.Validate() != nil || resolvedSpec.Validate() != nil {
				return domain.NodeHeartbeatResult{}, domain.ErrObservationDrift
			}
			if resolvedSpec.Driver != domain.DriverRemoteDocker || observation.ImageDigest != resolvedSpec.Image.Digest {
				return domain.NodeHeartbeatResult{}, domain.ErrObservationDrift
			}
			owner, spec = resolvedOwner, resolvedSpec
		}
		state, stateErr := observedRuntimeState(observation.Status)
		if stateErr != nil || owner.Validate() != nil || spec.Validate() != nil {
			return domain.NodeHeartbeatResult{}, domain.ErrObservationDrift
		}
		runtimeObservations = append(runtimeObservations, domain.Observation{
			TenantID: spec.TenantID, RuntimeID: spec.RuntimeID, OwnerKey: spec.OwnerKey, Driver: spec.Driver, NodeID: spec.NodeID,
			ImageDigest: spec.Image.Digest, SecurityProfileRevision: spec.SecurityProfileRevision,
			NetworkPolicyRevision: spec.NetworkPolicyRevision, FencingRevision: spec.FencingRevision,
			State: state, Endpoint: observation.ControlEndpoint, ObservedAt: now.UTC(),
		})
		commandObservations = append(commandObservations, domain.RuntimeCommandObservation{
			TenantID: spec.TenantID, RuntimeID: spec.RuntimeID, OwnerKey: spec.OwnerKey,
			FencingRevision: spec.FencingRevision, Status: string(observation.Status),
		})
	}
	snapshotObservations, err := validateSnapshotObservations(request, now)
	if err != nil {
		return domain.NodeHeartbeatResult{}, err
	}
	if err := connections.ValidateNodeConnections(request.NodeID, publishedConnections, now); err != nil {
		return domain.NodeHeartbeatResult{}, domain.ErrObservationDrift
	}
	commit := domain.NodeHeartbeatCommit{
		NodeID: request.NodeID, ExpectedSequence: registration.HeartbeatSequence, Sequence: request.Sequence,
		Status: string(request.Status), CapabilitiesJSON: request.CapabilitiesJSON, LaunchReceipts: launchReceipts,
		RuntimeObservations: runtimeObservations, ObservedAt: now.UTC(),
	}
	durableCommands, runtimeDelivered, snapshotDelivered, err := prepareDurableNodeCommands(
		ctx, capabilities, authority, request, commandObservations, snapshotObservations, now,
	)
	if err != nil {
		return domain.NodeHeartbeatResult{}, err
	}
	relay, err := relayCommands.RelayCommands(ctx, registration, publishedConnections, now)
	if err != nil {
		return domain.NodeHeartbeatResult{}, err
	}
	for _, tunnel := range relay {
		if !request.Capabilities.MonitorOnly() && !retired[tunnel.Relay.Access.Scope.RuntimeID] {
			durableCommands = append(durableCommands, tunnel)
		}
	}
	if err := capabilities.MarkNodeCommandsDelivered(ctx, request.NodeID, runtimeDelivered, now); err != nil {
		return domain.NodeHeartbeatResult{}, err
	}
	if err := capabilities.MarkNodeSnapshotCommandsDelivered(ctx, request.NodeID, snapshotDelivered, now); err != nil {
		return domain.NodeHeartbeatResult{}, err
	}
	missing, err := capabilities.CommitNodeHeartbeat(ctx, commit)
	if err != nil {
		return domain.NodeHeartbeatResult{}, err
	}
	for _, renewal := range renewalCommands(ctx, request, missing, now) {
		lease := renewal.Runtime.Lease
		if !retired[lease.RuntimeID] && superseded[lease.RuntimeID] != lease.FencingRevision {
			durableCommands = append(durableCommands, renewal)
		}
	}
	connections.ReplaceNodeConnections(request.NodeID, publishedConnections)
	return domain.NodeHeartbeatResult{AcknowledgedSequence: request.Sequence, AcknowledgedAt: now.UTC(), Commands: durableCommands}, nil
}

type departureLookup interface {
	ProjectOwnerDeparted(context.Context, domain.Owner) bool
}

func confirmedDeparture(ctx context.Context, caps ResolveRuntimeAssignmentCapabilities, input RuntimePrincipalObservation, image string) bool {
	lookup, ok := caps.(departureLookup)
	if !ok {
		return false
	}
	owner, spec, err := caps.ResolveRuntimeAssignment(ctx, input.RuntimeID, input.OwnerKey, input.NodeID, input.FencingRevision)
	return err == nil && owner.Validate() == nil && spec.Validate() == nil && spec.TenantID == owner.TenantID && spec.RuntimeID == input.RuntimeID && spec.NodeID == input.NodeID && spec.FencingRevision == input.FencingRevision && spec.OwnerKey == input.OwnerKey && spec.Driver == domain.DriverRemoteDocker && spec.Image.Digest == image && lookup.ProjectOwnerDeparted(ctx, owner)
}
func observedRuntimeState(status domain.NodeRuntimeStatus) (domain.RuntimeState, error) {
	switch status {
	case domain.NodeRuntimeRequested, domain.NodeRuntimeCreating, domain.NodeRuntimeStarting:
		return domain.StateProvisioning, nil
	case domain.NodeRuntimeReady:
		return domain.StateReady, nil
	case domain.NodeRuntimeStopping, domain.NodeRuntimeDeleting:
		return domain.StateStopping, nil
	case domain.NodeRuntimeStopped:
		return domain.StateStopped, nil
	case domain.NodeRuntimeFailed:
		return domain.StateFailed, nil
	default:
		return "", domain.ErrInvalid
	}
}

func validateSnapshotObservations(request domain.NodeHeartbeatRequest, now time.Time) ([]domain.SnapshotObservation, error) {
	values := make([]domain.SnapshotObservation, 0, len(request.ObservedSnapshots))
	for _, snapshot := range request.ObservedSnapshots {
		if !snapshot.IsValidForHeartbeat(request.NodeID, now) {
			return nil, domain.ErrObservationDrift
		}
		value := domain.SnapshotObservation{
			SnapshotID: snapshot.SnapshotID, RuntimeID: snapshot.RuntimeID, OwnerKey: snapshot.OwnerKey,
			NodeID: snapshot.SourceNodeID, FencingRevision: snapshot.FencingRevision, CheckpointID: snapshot.Checkpoint.CheckpointID,
			CheckpointAt: snapshot.Checkpoint.CreatedAt, State: snapshot.Status, ObservedAt: now.UTC(),
			ArtifactUploadID: snapshot.ArtifactUploadID, ContentDigest: snapshot.ContentDigest, SizeBytes: snapshot.SizeBytes,
		}
		if snapshot.Status != domain.SnapshotReady && snapshot.Status != domain.SnapshotFailed || value.Validate() != nil {
			return nil, domain.ErrObservationDrift
		}
		values = append(values, value)
	}
	return values, nil
}

func validateRuntimeLaunchReceipt(
	receipt domain.NodeRuntimeLaunchReceipt,
	observation domain.NodeRuntimeObservation,
	spec domain.RuntimeSpec,
	now time.Time,
) (domain.RuntimeLaunchReceipt, error) {
	expectedVolumeID := fmt.Sprintf("praxis-owner-%x-data", sha256.Sum256([]byte(spec.OwnerKey)))
	if !receipt.MatchesExpectedLaunch(spec, expectedVolumeID, observation.CreatedAt, now) {
		return domain.RuntimeLaunchReceipt{}, domain.ErrObservationDrift
	}
	value := domain.RuntimeLaunchReceipt{
		TenantID: spec.TenantID, RuntimeID: spec.RuntimeID, OwnerKey: spec.OwnerKey, NodeID: spec.NodeID,
		Driver: spec.Driver, ImageDigest: receipt.ImageDigest, SecurityProfileRevision: receipt.SecurityProfileRevision,
		NetworkPolicyRevision: receipt.NetworkPolicyRevision, FencingRevision: receipt.FencingRevision,
		WorkloadID: receipt.WorkloadID, VolumeID: receipt.VolumeID, NetworkID: receipt.NetworkID,
		LaunchedAt: receipt.LaunchedAt, ObservedAt: now.UTC(),
	}
	if value.Validate() != nil {
		return domain.RuntimeLaunchReceipt{}, domain.ErrObservationDrift
	}
	return value, nil
}

func prepareDurableNodeCommands(
	ctx context.Context,
	capabilities NodeCommandCapabilities,
	authority RuntimePrincipalAuthorityCapabilities,
	request domain.NodeHeartbeatRequest,
	commandObservations []domain.RuntimeCommandObservation,
	snapshotObservations []domain.SnapshotObservation,
	now time.Time,
) ([]domain.NodeCommand, []string, []string, error) {
	if err := capabilities.ReconcileNodeCommands(ctx, request.NodeID, commandObservations, now); err != nil {
		return nil, nil, nil, err
	}
	if err := capabilities.ReconcileNodeSnapshots(ctx, request.NodeID, snapshotObservations, now); err != nil {
		return nil, nil, nil, err
	}
	queued, err := capabilities.ListNodeCommands(ctx, request.NodeID, 32)
	if err != nil {
		return nil, nil, nil, err
	}
	commands := make([]domain.NodeCommand, 0, 32)
	runtimeDelivered := make([]string, 0, len(queued))
	for _, command := range queued {
		if request.Capabilities.MonitorOnly() && command.Kind != domain.CommandStop && command.Kind != domain.CommandDelete {
			continue
		}
		cmdCtx, childTraceparent := domain.WithDerivedTraceparent(ctx, command.Traceparent)
		value, buildErr := buildDurableNodeCommand(cmdCtx, authority, command, childTraceparent, now)
		if errors.Is(buildErr, errBootstrapUnavailable) && ctx.Err() == nil {
			// Leave the start pending without blocking lease renewals for the rest of the node.
			slog.WarnContext(ctx, "Runtime bootstrap deferred", "runtime_id", command.Spec.RuntimeID)
			continue
		}
		if buildErr != nil {
			return nil, nil, nil, buildErr
		}
		commands = append(commands, value)
		runtimeDelivered = append(runtimeDelivered, command.CommandID)
	}
	if request.Capabilities.MonitorOnly() {
		return commands, runtimeDelivered, nil, nil
	}
	snapshotQueued, err := capabilities.ListNodeSnapshotCommands(ctx, request.NodeID, uint16(32-len(commands)))
	if err != nil {
		return nil, nil, nil, err
	}
	snapshotDelivered := make([]string, 0, len(snapshotQueued))
	for _, snapshot := range snapshotQueued {
		snapCtx, childTraceparent := domain.WithDerivedTraceparent(ctx, snapshot.Snapshot.Traceparent)
		capability, issueErr := capabilities.IssueSnapshotUpload(snapCtx, snapshot, now)
		if issueErr != nil {
			return nil, nil, nil, issueErr
		}
		value, buildErr := buildSnapshotNodeCommand(snapshot, capability, childTraceparent, now)
		if buildErr != nil {
			return nil, nil, nil, buildErr
		}
		commands = append(commands, value)
		snapshotDelivered = append(snapshotDelivered, snapshot.Snapshot.NodeCommandID)
	}
	return commands, runtimeDelivered, snapshotDelivered, nil
}

func buildSnapshotNodeCommand(dispatch SnapshotDispatch, capability domain.ArtifactUploadCapability, traceparent string, now time.Time) (domain.NodeCommand, error) {
	if dispatch.Validate() != nil || capability.Validate() != nil || !capability.MatchesDispatch(dispatch) || !capability.ExpiresAt.After(now.UTC()) {
		return domain.NodeCommand{}, domain.ErrInvalid
	}
	queueWaitMs := max(int64(0), now.UTC().Sub(dispatch.Snapshot.CreatedAt.UTC()).Milliseconds())
	return domain.NodeCommand{
		Kind: domain.NodeCommandSnapshot,
		Snapshot: domain.SnapshotNodeCommand{
			CommandID: dispatch.Snapshot.NodeCommandID, SnapshotID: dispatch.Snapshot.NodeSnapshotID,
			Lease: domain.RuntimeLease{
				LeaseID: "lease_" + dispatch.Snapshot.NodeCommandID, OwnerKey: dispatch.Snapshot.OwnerKey,
				RuntimeID: dispatch.Snapshot.RuntimeID, NodeID: dispatch.Snapshot.NodeID,
				FencingRevision: dispatch.Snapshot.FencingRevision, IssuedAt: now.UTC(), ExpiresAt: now.UTC().Add(2 * time.Minute),
			},
			Checkpoint:  domain.SafeCheckpoint{CheckpointID: dispatch.Snapshot.CheckpointID, CreatedAt: dispatch.Snapshot.CheckpointCreated},
			Upload:      capability,
			Traceparent: traceparent,
			Attempt:     dispatch.Snapshot.Attempt + 1,
			QueueWaitMs: queueWaitMs,
		},
	}, nil
}

var errBootstrapUnavailable = errors.New("runtime bootstrap unavailable")

func buildDurableNodeCommand(
	ctx context.Context,
	authority RuntimePrincipalAuthorityCapabilities,
	command domain.QueuedRuntimeCommand,
	traceparent string,
	now time.Time,
) (domain.NodeCommand, error) {
	if command.Validate() != nil {
		return domain.NodeCommand{}, domain.ErrInvalid
	}
	queueWaitMs := max(int64(0), now.UTC().Sub(command.CreatedAt.UTC()).Milliseconds())
	value := domain.RuntimeNodeCommand{
		CommandID: command.CommandID,
		Lease: domain.RuntimeLease{
			LeaseID: "lease_" + command.CommandID, OwnerKey: command.Spec.OwnerKey, RuntimeID: command.Spec.RuntimeID,
			NodeID: command.Spec.NodeID, FencingRevision: command.Spec.FencingRevision,
			IssuedAt: now.UTC(), ExpiresAt: now.UTC().Add(2 * time.Minute),
		},
		Traceparent: traceparent,
		Attempt:     command.Attempt + 1,
		QueueWaitMs: queueWaitMs,
	}
	switch command.Kind {
	case domain.CommandCreate:
		value.Action = domain.RuntimeNodeCreate
		value.Spec = domain.RuntimeNodeCreateSpec{
			Image: command.Spec.Image,
			Resources: domain.RuntimeResourceRequest{
				CPUMillis: uint32(command.Spec.Resources.CPUCount) * 1000, MemoryBytes: uint64(command.Spec.Resources.MemoryBytes),
				VolumeBytes: uint64(command.Spec.Resources.VolumeBytes), PIDsLimit: command.Spec.Resources.PIDLimit,
			},
			SecurityProfileRevision: command.Spec.SecurityProfileRevision, NetworkPolicyRevision: command.Spec.NetworkPolicyRevision,
		}
	case domain.CommandStart:
		credential, err := authority.IssueRuntimeBootstrap(ctx, command.Owner, command.Spec, now)
		if err != nil {
			return domain.NodeCommand{}, fmt.Errorf("%w: %w", errBootstrapUnavailable, err)
		}
		value.Action, value.Identity = domain.RuntimeNodeStart, credential
	case domain.CommandStop:
		value.Action, value.Reason, value.Sleep = domain.RuntimeNodeStop, command.Reason, command.Sleep
	case domain.CommandDelete:
		value.Action = domain.RuntimeNodeDelete
	default:
		return domain.NodeCommand{}, domain.ErrInvalid
	}
	return domain.NodeCommand{Kind: domain.NodeCommandRuntime, Runtime: value}, nil
}

type missingRenewalKey struct {
	nodeID    domain.NodeID
	runtimeID domain.RuntimeID
	revision  uint64
}

type missingRenewalState struct {
	attempts    int
	nextAttempt time.Time
	lastLogged  time.Time
}

var (
	missingRenewalMu    sync.Mutex
	missingRenewalCache = map[missingRenewalKey]*missingRenewalState{}
)

const maxMissingRenewalAttempts = 3

func allowMissingRenewal(ctx context.Context, nodeID domain.NodeID, assignment domain.RuntimeSpec, now time.Time) bool {
	key := missingRenewalKey{nodeID: nodeID, runtimeID: assignment.RuntimeID, revision: assignment.FencingRevision}
	missingRenewalMu.Lock()
	defer missingRenewalMu.Unlock()
	st, ok := missingRenewalCache[key]
	if !ok {
		missingRenewalCache[key] = &missingRenewalState{
			attempts:    1,
			nextAttempt: now.Add(30 * time.Second),
		}
		return true
	}
	if st.attempts >= maxMissingRenewalAttempts {
		if now.Sub(st.lastLogged) >= 5*time.Minute {
			st.lastLogged = now
			observability.LogBizEvent(ctx, nil, slog.LevelWarn, "praxis-control", "runtime.renewal.missing_unrecoverable", map[string]any{
				"node_id":          string(nodeID),
				"runtime_id":       string(assignment.RuntimeID),
				"fencing_revision": assignment.FencingRevision,
				"attempts":         st.attempts,
				"outcome":          "suppressed",
			})
		}
		return false
	}
	if now.Before(st.nextAttempt) {
		return false
	}
	st.attempts++
	backoff := time.Duration(30<<uint(st.attempts-1)) * time.Second
	st.nextAttempt = now.Add(backoff)
	return true
}

func clearMissingRenewal(nodeID domain.NodeID, runtimeID domain.RuntimeID, revision uint64) {
	missingRenewalMu.Lock()
	delete(missingRenewalCache, missingRenewalKey{nodeID: nodeID, runtimeID: runtimeID, revision: revision})
	missingRenewalMu.Unlock()
}

func renewalCommands(ctx context.Context, request domain.NodeHeartbeatRequest, missing []domain.RuntimeSpec, now time.Time) []domain.NodeCommand {
	now = now.UTC()
	commands := make([]domain.NodeCommand, 0, len(request.ActiveLeases)+len(missing))
	issuedAt := now.Truncate(30 * time.Second)
	expiresAt := issuedAt.Add(2 * time.Minute)
	issue := func(runtimeID domain.RuntimeID, ownerKey domain.OwnerKey, revision uint64) {
		digest := sha256.Sum256([]byte("praxis-runtime-lease-renewal-v1\x00" + string(request.NodeID) + "\x00" + string(runtimeID) + "\x00" +
			strconv.FormatUint(revision, 10) + "\x00" + strconv.FormatInt(issuedAt.UnixMilli(), 10)))
		identifier := base64.RawURLEncoding.EncodeToString(digest[:18])
		tp := ""
		if tc, ok := observability.HTTPTraceFromContext(ctx); ok && len(tc.TraceID) == 32 && len(tc.SpanID) == 16 {
			tp = "00-" + tc.TraceID + "-" + tc.SpanID + "-01"
		}
		if tp == "" {
			tp = domain.TraceparentFromContext(ctx)
		}
		if tp == "" {
			tp = domain.NewRootTraceparent()
		}
		commands = append(commands, domain.NodeCommand{
			Kind: domain.NodeCommandRuntime,
			Runtime: domain.RuntimeNodeCommand{
				Action: domain.RuntimeNodeRenew, CommandID: "cmd_" + identifier,
				Lease: domain.RuntimeLease{
					LeaseID: "lease_" + identifier, OwnerKey: ownerKey, RuntimeID: runtimeID,
					NodeID: request.NodeID, FencingRevision: revision, IssuedAt: issuedAt, ExpiresAt: expiresAt,
				},
				Traceparent: tp,
			},
		})
	}
	for _, lease := range request.ActiveLeases {
		clearMissingRenewal(request.NodeID, lease.RuntimeID, lease.FencingRevision)
		if !lease.ExpiresAt.After(now.Add(time.Minute)) {
			issue(lease.RuntimeID, lease.OwnerKey, lease.FencingRevision)
		}
	}
	for _, assignment := range missing {
		if allowMissingRenewal(ctx, request.NodeID, assignment, now) {
			issue(assignment.RuntimeID, assignment.OwnerKey, assignment.FencingRevision)
		}
	}
	return commands
}

func validateHeartbeatLeases(request domain.NodeHeartbeatRequest) (map[string]domain.RuntimeLease, error) {
	leases := make(map[string]domain.RuntimeLease, len(request.ActiveLeases))
	for _, lease := range request.ActiveLeases {
		key := string(lease.RuntimeID)
		if !lease.IsValidForHeartbeat(request.NodeID, request.SentAt) {
			return nil, domain.ErrObservationDrift
		}
		if _, duplicate := leases[key]; duplicate {
			return nil, domain.ErrObservationDrift
		}
		leases[key] = lease
	}
	if len(leases) != len(request.ObservedRuntimes) {
		return nil, domain.ErrObservationDrift
	}
	return leases, nil
}
