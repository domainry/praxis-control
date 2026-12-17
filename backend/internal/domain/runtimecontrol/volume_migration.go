package runtimecontrol

import (
	"errors"
	"strings"
)

var (
	ErrCrossTenantMigration     = errors.New("cross-tenant runtime or volume migration is forbidden")
	ErrSourceNotQuiesced        = errors.New("source runtime must be quiesced and fenced before volume reattach")
	ErrVolumeDeleteOnTerminate  = errors.New("cloud persistent volume must disable DeleteOnTermination")
	ErrVolumeAttachmentLimitHit = errors.New("target node has reached maximum attached volume limit")
	ErrVolumeZoneMismatch       = errors.New("cross-zone reattach requires verified snapshot restore")
)

// CloudVolumeSpec models a cloud-agnostic independent personal data volume (D02).
type CloudVolumeSpec struct {
	VolumeID            string
	TenantID            string
	UserID              string
	AvailabilityZone    string
	Encrypted           bool
	DeleteOnTermination bool
	SizeBytes           uint64
}

// NodeAttachmentTarget describes the target host's volume attachment constraints (D02).
type NodeAttachmentTarget struct {
	NodeID                 string
	TenantID               string
	AvailabilityZone       string
	AttachedVolumeCount    uint32
	MaxAttachedVolumeCount uint32
	HasVerifiedSnapshot    bool
}

// ValidateCloudVolumeAttach enforces D02 invariants before storage service attachment.
func ValidateCloudVolumeAttach(vol CloudVolumeSpec, target NodeAttachmentTarget, sourceFenced bool) (restoreFromSnapshot bool, err error) {
	if strings.TrimSpace(vol.VolumeID) == "" || strings.TrimSpace(vol.TenantID) == "" || strings.TrimSpace(target.NodeID) == "" {
		return false, ErrInvalid
	}
	if vol.TenantID != target.TenantID {
		return false, ErrCrossTenantMigration
	}
	if !vol.Encrypted || vol.DeleteOnTermination {
		return false, ErrVolumeDeleteOnTerminate
	}
	if !sourceFenced {
		return false, ErrSourceNotQuiesced
	}
	if target.MaxAttachedVolumeCount > 0 && target.AttachedVolumeCount >= target.MaxAttachedVolumeCount {
		return false, ErrVolumeAttachmentLimitHit
	}
	if vol.AvailabilityZone != "" && target.AvailabilityZone != "" && vol.AvailabilityZone != target.AvailabilityZone {
		if !target.HasVerifiedSnapshot {
			return false, ErrVolumeZoneMismatch
		}
		return true, nil
	}
	return false, nil
}

// CrossHostMigrationRequest captures a P2 fenced cross-host runtime migration.
type CrossHostMigrationRequest struct {
	TenantID         string
	TargetTenantID   string
	UserID           string
	RuntimeID        string
	Volume           CloudVolumeSpec
	SourceNodeID     string
	Target           NodeAttachmentTarget
	FencingRevision  uint64
	SourceQuiesced   bool
	SourceWriteFence bool
}

// CrossHostMigrationOutcome reports the switched lease or rollback state.
type CrossHostMigrationOutcome struct {
	ActiveNodeID        string
	FencingRevision     uint64
	RestoredFromSnap    bool
	RolledBackToSource  bool
}

// PlanAndExecuteCrossHostMigration enforces P2:
// - Never migrate across tenants
// - Source must be quiesced and write-fenced first
// - Target must verify volume ownership, encryption, zone/snapshot, and attach limit
// - Increment fencing revision on switch; roll back to source revision if target activation fails
func PlanAndExecuteCrossHostMigration(
	req CrossHostMigrationRequest,
	activateTarget func(newFencingRevision uint64, restoreFromSnapshot bool) error,
) (CrossHostMigrationOutcome, error) {
	if req.TenantID == "" || req.TenantID != req.TargetTenantID || req.TenantID != req.Volume.TenantID {
		return CrossHostMigrationOutcome{}, ErrCrossTenantMigration
	}
	if req.SourceNodeID == "" || req.Target.NodeID == "" || req.SourceNodeID == req.Target.NodeID || activateTarget == nil {
		return CrossHostMigrationOutcome{}, ErrInvalid
	}
	if !req.SourceQuiesced || !req.SourceWriteFence {
		return CrossHostMigrationOutcome{}, ErrSourceNotQuiesced
	}
	restoreSnap, err := ValidateCloudVolumeAttach(req.Volume, req.Target, req.SourceWriteFence)
	if err != nil {
		return CrossHostMigrationOutcome{}, err
	}
	nextRev := req.FencingRevision + 1
	if err := activateTarget(nextRev, restoreSnap); err != nil {
		return CrossHostMigrationOutcome{
			ActiveNodeID:       req.SourceNodeID,
			FencingRevision:    req.FencingRevision,
			RestoredFromSnap:   false,
			RolledBackToSource: true,
		}, err
	}
	return CrossHostMigrationOutcome{
		ActiveNodeID:       req.Target.NodeID,
		FencingRevision:    nextRev,
		RestoredFromSnap:   restoreSnap,
		RolledBackToSource: false,
	}, nil
}
