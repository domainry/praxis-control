package runtimecontrol

// ExecutionPlacement describes an assignment. It grants no runtime access.
type ExecutionPlacement struct {
	WorkspaceID WorkspaceID
	State       string
}

func PlacementState(runtime RuntimeState, workspace WorkspaceState) string {
	switch {
	case runtime == StateFailed || workspace == WorkspaceFailed || workspace == WorkspaceUnavailable:
		return "unavailable"
	case runtime == StateStopping || workspace == WorkspaceStopping:
		return "stopping"
	case runtime == StateStopped || workspace == WorkspaceSleeping || workspace == WorkspaceStopped:
		return "sleeping"
	case runtime == StateReady && workspace == WorkspaceReady:
		return "ready"
	default:
		return "starting"
	}
}
