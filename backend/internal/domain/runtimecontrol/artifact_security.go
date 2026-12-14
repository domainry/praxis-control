package runtimecontrol

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"time"
)

type ArtifactSecurityEventType string

const (
	ArtifactCapabilityIssued  ArtifactSecurityEventType = "artifact.capability_issued"
	ArtifactCapabilityRevoked ArtifactSecurityEventType = "artifact.capability_revoked"
	ArtifactCapabilityUsed    ArtifactSecurityEventType = "artifact.capability_used"
	ArtifactAccessRejected    ArtifactSecurityEventType = "artifact.access_rejected"
	ArtifactUploadCompleted   ArtifactSecurityEventType = "artifact.upload_completed"
	ArtifactUploadFailed      ArtifactSecurityEventType = "artifact.upload_failed"
)

type ArtifactSecurityOutcome string

const (
	ArtifactSecurityAllowed ArtifactSecurityOutcome = "allowed"
	ArtifactSecurityDenied  ArtifactSecurityOutcome = "denied"
)

type ArtifactSecurityReason string

const (
	ArtifactSecurityIssued          ArtifactSecurityReason = "issued"
	ArtifactSecuritySuperseded      ArtifactSecurityReason = "superseded"
	ArtifactSecuritySnapshotFailed  ArtifactSecurityReason = "snapshot_failed"
	ArtifactSecurityAuthorized      ArtifactSecurityReason = "authorized"
	ArtifactSecurityTokenMismatch   ArtifactSecurityReason = "token_mismatch"
	ArtifactSecurityExpired         ArtifactSecurityReason = "expired"
	ArtifactSecurityAlreadyConsumed ArtifactSecurityReason = "already_consumed"
	ArtifactSecurityPurposeMismatch ArtifactSecurityReason = "purpose_mismatch"
	ArtifactSecurityCompleted       ArtifactSecurityReason = "completed"
	ArtifactSecurityTransferFailed  ArtifactSecurityReason = "transfer_failed"
	ArtifactSecurityStateConflict   ArtifactSecurityReason = "state_conflict"
)

type ArtifactSecurityEvent struct {
	TenantID       string
	RuntimeID      RuntimeID
	NodeID         NodeID
	Event          ArtifactSecurityEventType
	Outcome        ArtifactSecurityOutcome
	Reason         ArtifactSecurityReason
	UploadDigest   string
	SnapshotDigest string
	Purpose        string
	OccurredAt     time.Time
}

func NewArtifactSecurityEvent(
	tenantID string,
	runtimeID RuntimeID,
	nodeID NodeID,
	uploadID string,
	snapshotID string,
	eventType ArtifactSecurityEventType,
	outcome ArtifactSecurityOutcome,
	reason ArtifactSecurityReason,
	occurredAt time.Time,
) (ArtifactSecurityEvent, error) {
	event := ArtifactSecurityEvent{
		TenantID: tenantID, RuntimeID: runtimeID, NodeID: nodeID, Event: eventType, Outcome: outcome, Reason: reason,
		UploadDigest: artifactResourceDigest("upload", uploadID), SnapshotDigest: artifactResourceDigest("snapshot", snapshotID),
		Purpose: "runtime_snapshot", OccurredAt: occurredAt.UTC(),
	}
	if event.Validate() != nil {
		return ArtifactSecurityEvent{}, ErrInvalid
	}
	return event, nil
}

func (event ArtifactSecurityEvent) HasValidScope() bool {
	return validIdentifier(event.TenantID) && event.RuntimeID.Validate() == nil && event.NodeID.Validate() == nil
}

func (event ArtifactSecurityEvent) HasValidDigests() bool {
	return validContentHash(event.UploadDigest) && validContentHash(event.SnapshotDigest)
}

func (event ArtifactSecurityEvent) HasValidEnvelope() bool {
	return event.Purpose == "runtime_snapshot" && !event.OccurredAt.IsZero() && event.validShape()
}

func (event ArtifactSecurityEvent) Validate() error {
	if !event.HasValidScope() || !event.HasValidDigests() || !event.HasValidEnvelope() {
		return ErrInvalid
	}
	return nil
}

func (event ArtifactSecurityEvent) validShape() bool {
	switch event.Event {
	case ArtifactCapabilityIssued:
		return event.Outcome == ArtifactSecurityAllowed && event.Reason == ArtifactSecurityIssued
	case ArtifactCapabilityRevoked:
		return event.Outcome == ArtifactSecurityAllowed &&
			(event.Reason == ArtifactSecuritySuperseded || event.Reason == ArtifactSecuritySnapshotFailed)
	case ArtifactCapabilityUsed:
		return event.Outcome == ArtifactSecurityAllowed && event.Reason == ArtifactSecurityAuthorized
	case ArtifactAccessRejected:
		if event.Outcome != ArtifactSecurityDenied {
			return false
		}
		switch event.Reason {
		case ArtifactSecurityTokenMismatch, ArtifactSecurityExpired, ArtifactSecurityAlreadyConsumed,
			ArtifactSecurityPurposeMismatch, ArtifactSecurityStateConflict:
			return true
		default:
			return false
		}
	case ArtifactUploadCompleted:
		return event.Outcome == ArtifactSecurityAllowed && event.Reason == ArtifactSecurityCompleted
	case ArtifactUploadFailed:
		return event.Outcome == ArtifactSecurityAllowed && event.Reason == ArtifactSecurityTransferFailed
	default:
		return false
	}
}

func (event ArtifactSecurityEvent) String() string {
	return fmt.Sprintf(
		"ArtifactSecurityEvent{tenant=%q,runtime=%q,node=%q,event=%q,outcome=%q,reason=%q}",
		event.TenantID, event.RuntimeID, event.NodeID, event.Event, event.Outcome, event.Reason,
	)
}

func (event ArtifactSecurityEvent) GoString() string { return event.String() }

func artifactResourceDigest(kind string, value string) string {
	digest := sha256.Sum256([]byte("praxis-control/artifact-security/v1\x00" + kind + "\x00" + value))
	return hex.EncodeToString(digest[:])
}

func validContentHash(value string) bool {
	if len(value) != sha256.Size*2 {
		return false
	}
	_, err := hex.DecodeString(value)
	return err == nil
}
