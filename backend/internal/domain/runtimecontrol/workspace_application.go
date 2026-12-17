package runtimecontrol

import "time"

type WorkspaceRequestKind string

const (
	WorkspaceRequestCreate WorkspaceRequestKind = "create"
	WorkspaceRequestStart  WorkspaceRequestKind = "start"
	WorkspaceRequestStop   WorkspaceRequestKind = "stop"
	WorkspaceRequestSleep  WorkspaceRequestKind = "sleep"
	WorkspaceRequestResume WorkspaceRequestKind = "resume"
	WorkspaceRequestDelete WorkspaceRequestKind = "delete"
	WorkspaceRequestGet    WorkspaceRequestKind = "get"
	WorkspaceRequestList   WorkspaceRequestKind = "list"
)

type WorkspaceApplicationCommand struct {
	Kind                       WorkspaceRequestKind
	CommandID                  string
	WorkspaceID                WorkspaceID
	Spec                       WorkspaceSpec
	RequestedModelSpecified    bool
	RepositoryBindingSpecified bool
	EnvironmentSpecified       bool
	PreferredNodeID            NodeID
	BudgetID                   string
	DeleteData                 bool
	Cursor                     *WorkspaceID
	Limit                      uint32
	RequestDigest              string
}

func (command WorkspaceApplicationCommand) HasValidListLimit() bool {
	return command.Limit > 0 && command.Limit <= 100
}

func (command WorkspaceApplicationCommand) HasValidOptionalCursor() bool {
	return command.Cursor == nil || command.Cursor.Validate() == nil
}

func (command WorkspaceApplicationCommand) HasValidListPagination() bool {
	return command.HasValidListLimit() && command.HasValidOptionalCursor()
}

func (command WorkspaceApplicationCommand) HasValidCommandEnvelope() bool {
	return ValidScopeIdentifier(command.CommandID) && command.WorkspaceID.Validate() == nil && ValidResolutionRevision(command.RequestDigest)
}

func (command WorkspaceApplicationCommand) MatchesBlueprintAgentProvider(blueprint EnvironmentBlueprint) bool {
	return command.Spec.CodingAgentProvider == "" || command.Spec.CodingAgentProvider == blueprint.CodingAgentProvider
}

func (command WorkspaceApplicationCommand) MatchesBlueprintAgentMode(blueprint EnvironmentBlueprint) bool {
	return command.Spec.CodingAgentMode == "" || command.Spec.CodingAgentMode == blueprint.CodingAgentMode
}

func (command WorkspaceApplicationCommand) MatchesBlueprintExecutionProfile(blueprint EnvironmentBlueprint) bool {
	return command.Spec.ExecutionProfile == "" || command.Spec.ExecutionProfile == blueprint.ExecutionProfile
}

func (command WorkspaceApplicationCommand) MatchesBlueprintDiskQuota(blueprint EnvironmentBlueprint) bool {
	return command.Spec.WorkspaceDiskBytes == 0 || command.Spec.WorkspaceDiskBytes == blueprint.WorkspaceDiskBytes
}

func (command WorkspaceApplicationCommand) MatchesBlueprintModel(blueprint EnvironmentBlueprint) bool {
	return !command.RequestedModelSpecified || command.Spec.RequestedModelID == blueprint.RequestedModelID
}

func (command WorkspaceApplicationCommand) MatchesBlueprintRepository(blueprint EnvironmentBlueprint) bool {
	return !command.RepositoryBindingSpecified || command.Spec.RepositoryBindingID == blueprint.RepositoryBindingID
}

func (command WorkspaceApplicationCommand) MatchesEnvironmentBlueprint(blueprint EnvironmentBlueprint) bool {
	return command.MatchesBlueprintAgentProvider(blueprint) &&
		command.MatchesBlueprintAgentMode(blueprint) &&
		command.MatchesBlueprintExecutionProfile(blueprint) &&
		command.MatchesBlueprintDiskQuota(blueprint) &&
		command.MatchesBlueprintModel(blueprint) &&
		command.MatchesBlueprintRepository(blueprint)
}

type WorkspaceApplicationResultKind string

const (
	WorkspaceResultAccepted WorkspaceApplicationResultKind = "accepted"
	WorkspaceResultSingle   WorkspaceApplicationResultKind = "workspace"
	WorkspaceResultList     WorkspaceApplicationResultKind = "workspace_list"
)

type WorkspaceAcceptance struct {
	CommandID   string
	WorkspaceID WorkspaceID
	State       WorkspaceState
}

type WorkspaceView struct {
	WorkspaceID    WorkspaceID
	OwnerKey       OwnerKey
	Spec           WorkspaceSpec
	State          WorkspaceState
	AssignedNodeID NodeID
	RuntimeID      RuntimeID
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

type WorkspaceViewList struct {
	Items      []WorkspaceView
	NextCursor *WorkspaceID
}

type WorkspaceApplicationResult struct {
	Kind       WorkspaceApplicationResultKind
	Accepted   WorkspaceAcceptance
	Workspace  WorkspaceView
	Workspaces WorkspaceViewList
}

type RuntimeResourceRequest struct {
	CPUMillis             uint32
	MemoryBytes           uint64
	VolumeBytes           uint64
	PIDsLimit             uint32
	RequireIsolatedKernel bool
}

type RuntimeWorkspaceCommandKind string

const (
	RuntimeWorkspaceEnsure  RuntimeWorkspaceCommandKind = "ensure"
	RuntimeWorkspaceResume  RuntimeWorkspaceCommandKind = "resume"
	RuntimeWorkspaceQuiesce RuntimeWorkspaceCommandKind = "quiesce"
	RuntimeWorkspaceDelete  RuntimeWorkspaceCommandKind = "delete"
)

type RuntimeRepositoryRoute struct {
	BrokerOrigin        string
	RepositoryBindingID string
	BindingRevision     string
	CheckoutRevision    string
	Access              RepositoryAccess
}

type RuntimeWorkspacePolicy struct {
	CodingAgentProvider string
	CodingAgentMode     CodingAgentMode
	RequestedModelID    string
	Repository          *RuntimeRepositoryRoute
	WorkspaceDiskBytes  uint64
}

type RuntimeWorkspaceCommand struct {
	Kind           RuntimeWorkspaceCommandKind
	CommandID      string
	WorkspaceID    WorkspaceID
	PolicyRevision string
	Policy         RuntimeWorkspacePolicy
	DeleteData     bool
}

type RuntimeWorkspaceStatus string

const (
	RuntimeWorkspaceReady    RuntimeWorkspaceStatus = "ready"
	RuntimeWorkspaceQuiesced RuntimeWorkspaceStatus = "quiesced"
	RuntimeWorkspaceDeleting RuntimeWorkspaceStatus = "deleting"
)

type RuntimeWorkspaceCommandResult struct {
	CommandID      string
	WorkspaceID    WorkspaceID
	PolicyRevision string
	Status         RuntimeWorkspaceStatus
}
