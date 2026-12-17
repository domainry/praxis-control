package runtimecontrol

import (
	"errors"
	"testing"
)

func TestTenantQuotaAndNodePoolAffinityIsolation(t *testing.T) {
	sharedTenant := TenantResourceQuota{
		TenantID:      "tenant-shared-1",
		MaxWorkspaces: 5,
		MaxCPUCores:   16,
		MaxMemoryMB:   32768,
		MaxDiskGB:     500,
	}
	enterpriseTenant := TenantResourceQuota{
		TenantID:              "tenant-ent-99",
		MaxWorkspaces:         20,
		DedicatedNodePoolID:   "pool-ent-99",
		RequireIsolatedKernel: true,
	}

	// Quota enforcement prevents noisy neighbor from exceeding CPU cap
	err := ValidateTenantAllocation(
		sharedTenant,
		TenantResourceUsage{Workspaces: 3, CPUCores: 12, MemoryMB: 16384, DiskGB: 200},
		TenantResourceUsage{Workspaces: 1, CPUCores: 8, MemoryMB: 4096, DiskGB: 50},
	)
	if !errors.Is(err, ErrTenantQuotaExceeded) {
		t.Fatalf("expected ErrTenantQuotaExceeded, got %v", err)
	}

	sharedNode := NodePoolDescriptor{NodeID: "node-1", PoolID: "shared-default", IsolatedKernelReady: false}
	entNode := NodePoolDescriptor{NodeID: "node-ent-1", PoolID: "pool-ent-99", DedicatedTenantID: "tenant-ent-99", IsolatedKernelReady: true}

	// Shared tenant can land on sharedNode, NEVER on entNode
	if err := MatchNodePoolAffinity(sharedTenant, sharedNode); err != nil {
		t.Fatalf("shared tenant should match shared node: %v", err)
	}
	if err := MatchNodePoolAffinity(sharedTenant, entNode); !errors.Is(err, ErrNodePoolAffinityBlocked) {
		t.Fatalf("shared tenant must be blocked from dedicated enterprise node, got %v", err)
	}

	// Enterprise tenant lands only on entNode, NEVER on sharedNode
	if err := MatchNodePoolAffinity(enterpriseTenant, entNode); err != nil {
		t.Fatalf("enterprise tenant should match own dedicated node: %v", err)
	}
	if err := MatchNodePoolAffinity(enterpriseTenant, sharedNode); !errors.Is(err, ErrNodePoolAffinityBlocked) {
		t.Fatalf("enterprise tenant must be blocked from shared node, got %v", err)
	}
}
