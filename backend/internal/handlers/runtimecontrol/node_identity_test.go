package runtimecontrol

import (
	"testing"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestControlRejectsNodeWithoutSignedRuntimeAdmission(t *testing.T) {
	capabilities := domain.NodeCapabilities{
		OperatingSystem:   "linux",
		Architecture:      "x86_64",
		RuntimeDrivers:    []string{"docker"},
		MaxActiveRuntimes: 4,
		Resources: domain.NodeResources{
			CPUTotalMillis: 4000, CPUAvailableMillis: 4000,
			MemoryTotalBytes: 8 << 30, MemoryAvailableBytes: 8 << 30,
			DiskTotalBytes: 100 << 30, DiskAvailableBytes: 90 << 30,
		},
		Labels: map[string]string{
			domain.RuntimeMessageAdmissionLabel: domain.SignedArtifactAdmissionV1,
		},
	}
	if !domain.ValidNodeCapabilities(capabilities) {
		t.Fatal("expected signed Runtime Admission capability to be accepted")
	}

	delete(capabilities.Labels, domain.RuntimeMessageAdmissionLabel)
	if domain.ValidNodeCapabilities(capabilities) {
		t.Fatal("expected Node without signed Runtime Admission to be rejected")
	}
}
