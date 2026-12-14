package runtimecontrol

import (
	"crypto/sha256"
	"encoding/hex"
	"strings"
	"time"
)

type SnapshotState string

const (
	SnapshotRequested SnapshotState = "requested"
	SnapshotReady     SnapshotState = "ready"
	SnapshotFailed    SnapshotState = "failed"
)

func (value SnapshotState) Validate() error {
	switch value {
	case SnapshotRequested, SnapshotReady, SnapshotFailed:
		return nil
	default:
		return ErrInvalid
	}
}

type RuntimeSnapshot struct {
	TenantID              string
	RequestedBy           string
	AuthorizationRevision string
	RequestCommandID      string
	NodeCommandID         string
	SnapshotID            string
	NodeSnapshotID        string
	RuntimeID             RuntimeID
	OwnerKey              OwnerKey
	NodeID                NodeID
	FencingRevision       uint64
	CheckpointID          string
	CheckpointCreated     time.Time
	State                 SnapshotState
	ArtifactUploadID      string
	ContentDigest         string
	SizeBytes             uint64
	CreatedAt             time.Time
	UpdatedAt             time.Time
	CommandDeliveredAt    time.Time
	Traceparent           string
	Attempt               uint32
	QueueWaitMs           int64
}

func (value RuntimeSnapshot) HasValidRequestPrincipal() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.RequestedBy) && validIdentifier(value.AuthorizationRevision)
}

func (value RuntimeSnapshot) HasValidCommandIDs() bool {
	return validIdentifier(value.RequestCommandID) && validIdentifier(value.NodeCommandID) && validIdentifier(value.SnapshotID)
}

func (value RuntimeSnapshot) HasValidRuntimeTarget() bool {
	return validIdentifier(value.NodeSnapshotID) && value.RuntimeID.Validate() == nil && value.OwnerKey.Validate() == nil
}

func (value RuntimeSnapshot) HasValidCheckpointAndFence() bool {
	return value.NodeID.Validate() == nil && value.FencingRevision > 0 && validIdentifier(value.CheckpointID)
}

func (value RuntimeSnapshot) HasValidStateTimeline() bool {
	return !value.CheckpointCreated.IsZero() && value.State.Validate() == nil && value.HasValidAuditTimestamps()
}

func (value RuntimeSnapshot) HasValidAuditTimestamps() bool {
	return !value.CreatedAt.IsZero() && !value.UpdatedAt.IsZero() && !value.UpdatedAt.Before(value.CreatedAt)
}

func (value RuntimeSnapshot) HasValidOptionalTraceparent() bool {
	return value.Traceparent == "" || ValidTraceparent(value.Traceparent)
}

func (value RuntimeSnapshot) HasValidTraceAndQueueWait() bool {
	return value.HasValidOptionalTraceparent() && value.QueueWaitMs >= 0
}

func (value RuntimeSnapshot) Validate() error {
	if !value.HasValidRequestPrincipal() || !value.HasValidCommandIDs() || !value.HasValidRuntimeTarget() ||
		!value.HasValidCheckpointAndFence() || !value.HasValidStateTimeline() || !value.HasValidTraceAndQueueWait() {
		return ErrInvalid
	}
	if value.State == SnapshotReady {
		if !validIdentifier(value.ArtifactUploadID) || !validContentDigest(value.ContentDigest) || value.SizeBytes == 0 {
			return ErrInvalid
		}
	} else if value.ArtifactUploadID != "" || value.ContentDigest != "" || value.SizeBytes != 0 {
		return ErrInvalid
	}
	return nil
}

type SnapshotObservation struct {
	SnapshotID       string
	RuntimeID        RuntimeID
	OwnerKey         OwnerKey
	NodeID           NodeID
	FencingRevision  uint64
	CheckpointID     string
	CheckpointAt     time.Time
	State            SnapshotState
	ArtifactUploadID string
	ContentDigest    string
	SizeBytes        uint64
	ObservedAt       time.Time
}

func (value SnapshotObservation) HasValidRuntimeTarget() bool {
	return validIdentifier(value.SnapshotID) && value.RuntimeID.Validate() == nil && value.OwnerKey.Validate() == nil
}

func (value SnapshotObservation) HasValidNodeAndFence() bool {
	return value.NodeID.Validate() == nil && value.FencingRevision > 0 && validIdentifier(value.CheckpointID)
}

func (value SnapshotObservation) HasValidObservationTimeline() bool {
	return !value.CheckpointAt.IsZero() && value.State.Validate() == nil && !value.ObservedAt.IsZero()
}

func (value SnapshotObservation) Validate() error {
	if !value.HasValidRuntimeTarget() || !value.HasValidNodeAndFence() || !value.HasValidObservationTimeline() {
		return ErrInvalid
	}
	if value.State == SnapshotReady {
		if !validIdentifier(value.ArtifactUploadID) || !validContentDigest(value.ContentDigest) || value.SizeBytes == 0 {
			return ErrInvalid
		}
	} else if value.ArtifactUploadID != "" || value.ContentDigest != "" || value.SizeBytes != 0 {
		return ErrInvalid
	}
	return nil
}

type ArtifactUploadCapability struct {
	UploadID   string
	Token      string
	SnapshotID string
	RuntimeID  RuntimeID
	NodeID     NodeID
	MaxBytes   uint64
	ExpiresAt  time.Time
}

func (value ArtifactUploadCapability) String() string {
	return "ArtifactUploadCapability{token=[redacted]}"
}

func (value ArtifactUploadCapability) GoString() string { return value.String() }

func (value ArtifactUploadCapability) HasValidToken() bool {
	return len(value.Token) >= 32 && len(value.Token) <= 512 && strings.TrimSpace(value.Token) == value.Token
}

func (value ArtifactUploadCapability) HasValidTarget() bool {
	return validIdentifier(value.UploadID) && validIdentifier(value.SnapshotID) && value.RuntimeID.Validate() == nil
}

func (value ArtifactUploadCapability) HasValidQuotaAndExpiry() bool {
	return value.NodeID.Validate() == nil && value.MaxBytes > 0 && !value.ExpiresAt.IsZero()
}

func (value ArtifactUploadCapability) MatchesDispatch(dispatch SnapshotDispatch) bool {
	return value.SnapshotID == dispatch.Snapshot.NodeSnapshotID &&
		value.RuntimeID == dispatch.Snapshot.RuntimeID &&
		value.NodeID == dispatch.Snapshot.NodeID
}

func (value ArtifactUploadCapability) Validate() error {
	if !value.HasValidTarget() || !value.HasValidToken() || !value.HasValidQuotaAndExpiry() {
		return ErrInvalid
	}
	return nil
}

type ArtifactUploadClaim struct {
	UploadID   string
	SnapshotID string
	RuntimeID  RuntimeID
	NodeID     NodeID
	MaxBytes   uint64
	ExpiresAt  time.Time
}

func (value ArtifactUploadClaim) HasValidTarget() bool {
	return validIdentifier(value.UploadID) && validIdentifier(value.SnapshotID) && value.RuntimeID.Validate() == nil
}

func (value ArtifactUploadClaim) HasValidQuotaAndExpiry() bool {
	return value.NodeID.Validate() == nil && value.MaxBytes > 0 && !value.ExpiresAt.IsZero()
}

func (value ArtifactUploadClaim) Validate() error {
	if !value.HasValidTarget() || !value.HasValidQuotaAndExpiry() {
		return ErrInvalid
	}
	return nil
}

type ArtifactUploadResult struct {
	UploadID      string
	ContentDigest string
	SizeBytes     uint64
	CompletedAt   time.Time
}

func (value ArtifactUploadResult) HasValidArtifactIdentity() bool {
	return validIdentifier(value.UploadID) && validContentDigest(value.ContentDigest)
}

func (value ArtifactUploadResult) Validate() error {
	if !value.HasValidArtifactIdentity() || value.SizeBytes == 0 || value.CompletedAt.IsZero() {
		return ErrInvalid
	}
	return nil
}

func ArtifactTokenDigest(token string) string {
	digest := sha256.Sum256([]byte(token))
	return hex.EncodeToString(digest[:])
}

func validContentDigest(value string) bool {
	if len(value) != len("sha256:")+sha256.Size*2 || !strings.HasPrefix(value, "sha256:") {
		return false
	}
	_, err := hex.DecodeString(strings.TrimPrefix(value, "sha256:"))
	return err == nil
}
