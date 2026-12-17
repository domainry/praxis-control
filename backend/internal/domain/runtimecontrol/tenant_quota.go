package runtimecontrol

import (
	"errors"
	"strings"
)

var (
	ErrTenantQuotaExceeded     = errors.New("tenant resource quota exceeded")
	ErrNodePoolAffinityBlocked = errors.New("node is outside tenant allowed node pool")
)

type TenantResourceQuota struct {
	TenantID              string
	MaxWorkspaces         int
	MaxCPUCores           int
	MaxMemoryMB           int
	MaxDiskGB             int
	DedicatedNodePoolID   string // Non-empty for enterprise dedicated-pool tenants
	RequireIsolatedKernel bool
}

type TenantResourceUsage struct {
	Workspaces int
	CPUCores   int
	MemoryMB   int
	DiskGB     int
}

type NodePoolDescriptor struct {
	NodeID              string
	PoolID              string // "shared-default" or "dedicated-<tenant>"
	DedicatedTenantID   string // Non-empty if node is exclusively reserved for one tenant
	IsolatedKernelReady bool
}

func ValidateTenantAllocation(quota TenantResourceQuota, current TenantResourceUsage, delta TenantResourceUsage) error {
	if quota.MaxWorkspaces > 0 && current.Workspaces+delta.Workspaces > quota.MaxWorkspaces {
		return ErrTenantQuotaExceeded
	}
	if quota.MaxCPUCores > 0 && current.CPUCores+delta.CPUCores > quota.MaxCPUCores {
		return ErrTenantQuotaExceeded
	}
	if quota.MaxMemoryMB > 0 && current.MemoryMB+delta.MemoryMB > quota.MaxMemoryMB {
		return ErrTenantQuotaExceeded
	}
	if quota.MaxDiskGB > 0 && current.DiskGB+delta.DiskGB > quota.MaxDiskGB {
		return ErrTenantQuotaExceeded
	}
	return nil
}

func MatchNodePoolAffinity(quota TenantResourceQuota, node NodePoolDescriptor) error {
	if quota.RequireIsolatedKernel && !node.IsolatedKernelReady {
		return ErrNodePoolAffinityBlocked
	}
	// Never schedule another tenant onto a dedicated tenant node
	if strings.TrimSpace(node.DedicatedTenantID) != "" && node.DedicatedTenantID != quota.TenantID {
		return ErrNodePoolAffinityBlocked
	}
	// Enterprise tenant pinned to a dedicated pool cannot spill into shared pool
	if strings.TrimSpace(quota.DedicatedNodePoolID) != "" && node.PoolID != quota.DedicatedNodePoolID {
		return ErrNodePoolAffinityBlocked
	}
	return nil
}
