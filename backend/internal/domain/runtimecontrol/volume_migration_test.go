package runtimecontrol

import (
	"errors"
	"testing"
)

func TestCloudVolumeAttachAndCrossHostMigration(t *testing.T) {
	vol := CloudVolumeSpec{
		VolumeID:            "vol-alice-01",
		TenantID:            "tenant-a",
		UserID:              "alice",
		AvailabilityZone:    "us-east-1a",
		Encrypted:           true,
		DeleteOnTermination: false,
		SizeBytes:           40 << 30,
	}
	sameAZTarget := NodeAttachmentTarget{
		NodeID:                 "node-2",
		TenantID:               "tenant-a",
		AvailabilityZone:       "us-east-1a",
		AttachedVolumeCount:    4,
		MaxAttachedVolumeCount: 24,
	}

	// 1. Cross-tenant migration is strictly forbidden.
	otherTenantTarget := sameAZTarget
	otherTenantTarget.TenantID = "tenant-b"
	_, err := PlanAndExecuteCrossHostMigration(CrossHostMigrationRequest{
		TenantID:         "tenant-a",
		TargetTenantID:   "tenant-b",
		UserID:           "alice",
		RuntimeID:        "rt-1",
		Volume:           vol,
		SourceNodeID:     "node-1",
		Target:           otherTenantTarget,
		FencingRevision:  3,
		SourceQuiesced:   true,
		SourceWriteFence: true,
	}, func(uint64, bool) error { return nil })
	if !errors.Is(err, ErrCrossTenantMigration) {
		t.Fatalf("expected ErrCrossTenantMigration, got %v", err)
	}

	// 2. Unfenced source is rejected.
	_, err = PlanAndExecuteCrossHostMigration(CrossHostMigrationRequest{
		TenantID:         "tenant-a",
		TargetTenantID:   "tenant-a",
		UserID:           "alice",
		RuntimeID:        "rt-1",
		Volume:           vol,
		SourceNodeID:     "node-1",
		Target:           sameAZTarget,
		FencingRevision:  3,
		SourceQuiesced:   true,
		SourceWriteFence: false,
	}, func(uint64, bool) error { return nil })
	if !errors.Is(err, ErrSourceNotQuiesced) {
		t.Fatalf("expected ErrSourceNotQuiesced, got %v", err)
	}

	// 3. DeleteOnTermination=true is rejected (D02).
	unsafeVol := vol
	unsafeVol.DeleteOnTermination = true
	if _, err := ValidateCloudVolumeAttach(unsafeVol, sameAZTarget, true); !errors.Is(err, ErrVolumeDeleteOnTerminate) {
		t.Fatalf("expected ErrVolumeDeleteOnTerminate, got %v", err)
	}

	// 4. Cross-AZ without verified snapshot is rejected; with snapshot switches via restore.
	crossAZ := sameAZTarget
	crossAZ.AvailabilityZone = "us-east-1b"
	if _, err := ValidateCloudVolumeAttach(vol, crossAZ, true); !errors.Is(err, ErrVolumeZoneMismatch) {
		t.Fatalf("expected ErrVolumeZoneMismatch, got %v", err)
	}
	crossAZ.HasVerifiedSnapshot = true
	outcome, err := PlanAndExecuteCrossHostMigration(CrossHostMigrationRequest{
		TenantID:         "tenant-a",
		TargetTenantID:   "tenant-a",
		UserID:           "alice",
		RuntimeID:        "rt-1",
		Volume:           vol,
		SourceNodeID:     "node-1",
		Target:           crossAZ,
		FencingRevision:  3,
		SourceQuiesced:   true,
		SourceWriteFence: true,
	}, func(rev uint64, restoreSnap bool) error {
		if rev != 4 || !restoreSnap {
			t.Fatalf("unexpected rev=%d restoreSnap=%v", rev, restoreSnap)
		}
		return nil
	})
	if err != nil || outcome.ActiveNodeID != "node-2" || outcome.FencingRevision != 4 || !outcome.RestoredFromSnap {
		t.Fatalf("expected cross-AZ snapshot migration success, got %+v err=%v", outcome, err)
	}

	// 5. Target activation failure rolls back cleanly to source node and revision.
	boom := errors.New("target attach timeout")
	rb, err := PlanAndExecuteCrossHostMigration(CrossHostMigrationRequest{
		TenantID:         "tenant-a",
		TargetTenantID:   "tenant-a",
		UserID:           "alice",
		RuntimeID:        "rt-1",
		Volume:           vol,
		SourceNodeID:     "node-1",
		Target:           sameAZTarget,
		FencingRevision:  4,
		SourceQuiesced:   true,
		SourceWriteFence: true,
	}, func(uint64, bool) error { return boom })
	if !errors.Is(err, boom) || !rb.RolledBackToSource || rb.ActiveNodeID != "node-1" || rb.FencingRevision != 4 {
		t.Fatalf("expected rollback to source, got %+v err=%v", rb, err)
	}
}
