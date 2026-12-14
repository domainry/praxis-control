package runtimecontrol

import (
	"fmt"
	"strings"
	"testing"
	"time"
)

func TestArtifactSecurityEventUsesClosedShapesAndResourceDigests(t *testing.T) {
	event, err := NewArtifactSecurityEvent(
		"tenant-a", RuntimeID("runtime-a"), NodeID("node-a"), "upload-private", "snapshot-private",
		ArtifactAccessRejected, ArtifactSecurityDenied, ArtifactSecurityTokenMismatch,
		time.Date(2026, 12, 12, 13, 0, 0, 0, time.UTC),
	)
	if err != nil || event.Validate() != nil {
		t.Fatalf("event=%#v error=%v", event, err)
	}
	rendered := fmt.Sprintf("%v %#v", event, event)
	for _, forbidden := range []string{"upload-private", "snapshot-private"} {
		if strings.Contains(rendered, forbidden) {
			t.Fatalf("artifact event leaked %q: %s", forbidden, rendered)
		}
	}
	invalid := event
	invalid.Reason = ArtifactSecurityReason("attacker_defined")
	if invalid.Validate() == nil {
		t.Fatal("open artifact rejection reason was accepted")
	}
}

func TestArtifactUploadCapabilityFormattingRedactsBearerToken(t *testing.T) {
	capability := ArtifactUploadCapability{
		UploadID: "upload-a", Token: "artifact-bearer-token-must-not-leak", SnapshotID: "snapshot-a",
		RuntimeID: RuntimeID("runtime-a"), NodeID: NodeID("node-a"), MaxBytes: 1024,
		ExpiresAt: time.Date(2026, 12, 12, 13, 2, 0, 0, time.UTC),
	}
	rendered := fmt.Sprintf("%v %#v", capability, capability)
	if strings.Contains(rendered, capability.Token) || !strings.Contains(rendered, "[redacted]") {
		t.Fatalf("capability formatting leaked token: %s", rendered)
	}
}
