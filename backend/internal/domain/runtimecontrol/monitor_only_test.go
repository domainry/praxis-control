package runtimecontrol

import "testing"

func TestMonitorOnlyEnrollmentCannotAdvertiseSessionAccess(t *testing.T) {
	const id = NodeID("pool-0123456789abcdef0123456789abcdef")
	c := NodeCapabilities{OperatingSystem: "linux", Architecture: "aarch64", RuntimeDrivers: []string{"docker"}, MaxActiveRuntimes: 2, Resources: NodeResources{CPUTotalMillis: 2000}, Labels: map[string]string{MonitorOnlyLabel: "true", RuntimeSchedulingPausedLabel: "true", RuntimeEngineLabel: "podman-crun", RuntimeIsolationTierLabel: IsolationTierSharedKernel}}
	if !validReportingNode(id, c) || ValidNodeCapabilities(c) || validReportingNode("not-a-pool", c) {
		t.Fatal("monitor admission must be scoped to paused pool nodes")
	}
	for _, change := range []func(*NodeCapabilities){
		func(c *NodeCapabilities) { c.SupportsEncryptedRelay = true },
		func(c *NodeCapabilities) { c.SupportsDirectConnection = true },
		func(c *NodeCapabilities) { c.SupportsSnapshots = true },
		func(c *NodeCapabilities) { c.SupportsMigrationTarget = true },
		func(c *NodeCapabilities) { c.Labels[RuntimeSchedulingPausedLabel] = "false" },
	} {
		bad := c
		change(&bad)
		if validReportingNode(id, bad) {
			t.Fatal("accepted an active monitor-only node")
		}
	}
}
