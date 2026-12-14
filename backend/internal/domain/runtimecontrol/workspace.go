package runtimecontrol

import (
	"crypto/sha256"
	"encoding/hex"
	"strconv"
	"strings"
	"time"
)

type WorkspaceID string

type workspaceIDRune rune

func (character workspaceIDRune) IsLowerAlpha() bool {
	return character >= 'a' && character <= 'z'
}

func (character workspaceIDRune) IsUpperAlpha() bool {
	return character >= 'A' && character <= 'Z'
}

func (character workspaceIDRune) IsDigit() bool {
	return character >= '0' && character <= '9'
}

func (character workspaceIDRune) IsAllowed() bool {
	return character.IsLowerAlpha() || character.IsUpperAlpha() || character.IsDigit() || character == '-' || character == '_'
}

func (value WorkspaceID) Validate() error {
	if !validIdentifier(string(value)) || len(value) > 128 {
		return ErrInvalid
	}
	for _, character := range value {
		if !workspaceIDRune(character).IsAllowed() {
			return ErrInvalid
		}
	}
	return nil
}

type WorkspaceState string

const (
	WorkspacePending     WorkspaceState = "pending"
	WorkspaceStarting    WorkspaceState = "starting"
	WorkspaceReady       WorkspaceState = "ready"
	WorkspaceStopping    WorkspaceState = "stopping"
	WorkspaceStopped     WorkspaceState = "stopped"
	WorkspaceSleeping    WorkspaceState = "sleeping"
	WorkspaceUnavailable WorkspaceState = "unavailable"
	WorkspaceFailed      WorkspaceState = "failed"
	WorkspaceDeleting    WorkspaceState = "deleting"
)

func (value WorkspaceState) Validate() error {
	switch value {
	case WorkspacePending, WorkspaceStarting, WorkspaceReady, WorkspaceStopping, WorkspaceStopped, WorkspaceSleeping, WorkspaceUnavailable, WorkspaceFailed, WorkspaceDeleting:
		return nil
	default:
		return ErrInvalid
	}
}

type WorkspaceDesiredState string

const (
	WorkspaceDesiredReady    WorkspaceDesiredState = "ready"
	WorkspaceDesiredStopped  WorkspaceDesiredState = "stopped"
	WorkspaceDesiredSleeping WorkspaceDesiredState = "sleeping"
	WorkspaceDesiredDeleted  WorkspaceDesiredState = "deleted"
)

func (value WorkspaceDesiredState) Validate() error {
	switch value {
	case WorkspaceDesiredReady, WorkspaceDesiredStopped, WorkspaceDesiredSleeping, WorkspaceDesiredDeleted:
		return nil
	default:
		return ErrInvalid
	}
}

type CodingAgentMode string

const (
	CodingAgentAuto         CodingAgentMode = "auto"
	CodingAgentApprove      CodingAgentMode = "approve"
	CodingAgentSmartApprove CodingAgentMode = "smart_approve"
)

func (value CodingAgentMode) Validate() error {
	switch value {
	case CodingAgentAuto, CodingAgentApprove, CodingAgentSmartApprove:
		return nil
	default:
		return ErrInvalid
	}
}

type WorkspaceSpec struct {
	DisplayName         string
	CodingAgentProvider string
	CodingAgentMode     CodingAgentMode
	RequestedModelID    string
	ExecutionProfile    string
	WorkspaceDiskBytes  uint64
	RepositoryBindingID string
	EnvironmentID       string
	BudgetID            string
}

func (value WorkspaceSpec) HasValidDisplayAndProvider() bool {
	return validText(value.DisplayName, 1, 128) && validIdentifier(value.CodingAgentProvider) && len(value.CodingAgentProvider) <= 128
}

func (value WorkspaceSpec) HasValidExecutionConfig() bool {
	return value.CodingAgentMode.Validate() == nil && validIdentifier(value.ExecutionProfile) && value.HasValidDiskQuota()
}

func (value WorkspaceSpec) HasValidDiskQuota() bool {
	return value.WorkspaceDiskBytes > 0 && value.WorkspaceDiskBytes <= uint64(MaxVolumeBytes)
}

func (value WorkspaceSpec) HasValidOptionalBindings() bool {
	return validOptionalText(value.RequestedModelID, 256) && validOptionalIdentifier(value.RepositoryBindingID) && value.HasValidOptionalEnvironmentAndBudget()
}

func (value WorkspaceSpec) HasValidOptionalEnvironmentAndBudget() bool {
	return validOptionalIdentifier(value.EnvironmentID) && validOptionalIdentifier(value.BudgetID)
}

func (value WorkspaceSpec) Validate() error {
	if !value.HasValidDisplayAndProvider() || !value.HasValidExecutionConfig() || !value.HasValidOptionalBindings() {
		return ErrInvalid
	}
	return nil
}

func (value WorkspaceSpec) PolicyRevision() (string, error) {
	if value.Validate() != nil {
		return "", ErrInvalid
	}
	parts := []string{
		value.CodingAgentProvider, string(value.CodingAgentMode), value.RequestedModelID, value.ExecutionProfile,
		strconv.FormatUint(value.WorkspaceDiskBytes, 10), value.RepositoryBindingID, value.EnvironmentID, value.BudgetID,
	}
	hash := sha256.New()
	for _, part := range parts {
		_, _ = hash.Write([]byte(strconv.Itoa(len(part))))
		_, _ = hash.Write([]byte{':'})
		_, _ = hash.Write([]byte(part))
		_, _ = hash.Write([]byte{'\n'})
	}
	return "sha256:" + hex.EncodeToString(hash.Sum(nil)), nil
}

type Workspace struct {
	TenantID              string
	WorkspaceID           WorkspaceID
	OwnerKey              OwnerKey
	Spec                  WorkspaceSpec
	RelativePath          string
	DesiredState          WorkspaceDesiredState
	State                 WorkspaceState
	PolicyRevision        string
	AppliedPolicyRevision string
	DesiredRevision       uint64
	DesiredCommandID      string
	DeleteData            bool
	LastErrorCode         string
	CreatedAt             time.Time
	UpdatedAt             time.Time
}

type WorkspaceReconciliation struct {
	Workspace    Workspace
	Owner        Owner
	Runtime      RuntimeSpec
	RuntimeState RuntimeState
}

func (value WorkspaceReconciliation) HasValidMembers() bool {
	return value.Workspace.Validate() == nil && value.Owner.Validate() == nil && value.HasValidRuntime()
}

func (value WorkspaceReconciliation) HasValidRuntime() bool {
	return value.Runtime.Validate() == nil && value.RuntimeState.Validate() == nil
}

func (value WorkspaceReconciliation) MatchesTenantAndOwnership() bool {
	return value.Workspace.TenantID == value.Owner.TenantID &&
		value.Runtime.TenantID == value.Owner.TenantID &&
		value.Workspace.OwnerKey == value.Runtime.OwnerKey
}

func (value WorkspaceReconciliation) Validate() error {
	if !value.HasValidMembers() || !value.MatchesTenantAndOwnership() ||
		value.Workspace.Spec.ExecutionProfile != value.Owner.ExecutionProfile {
		return ErrInvalid
	}
	return nil
}

func NewWorkspace(tenantID string, workspaceID WorkspaceID, ownerKey OwnerKey, spec WorkspaceSpec, commandID string, now time.Time) (Workspace, error) {
	policyRevision, err := spec.PolicyRevision()
	if err != nil {
		return Workspace{}, err
	}
	value := Workspace{
		TenantID: tenantID, WorkspaceID: workspaceID, OwnerKey: ownerKey, Spec: spec,
		RelativePath: "/workspaces/" + string(workspaceID), DesiredState: WorkspaceDesiredReady, State: WorkspacePending,
		PolicyRevision: policyRevision, DesiredRevision: 1, DesiredCommandID: commandID,
		CreatedAt: now.UTC(), UpdatedAt: now.UTC(),
	}
	if err := value.Validate(); err != nil {
		return Workspace{}, err
	}
	return value, nil
}

func (value Workspace) HasValidIdentity() bool {
	return validIdentifier(value.TenantID) && value.WorkspaceID.Validate() == nil && value.OwnerKey.Validate() == nil
}

func (value Workspace) HasValidLifecycleState() bool {
	return value.Spec.Validate() == nil && value.DesiredState.Validate() == nil && value.State.Validate() == nil
}

func (value Workspace) HasValidTimestamps() bool {
	return !value.CreatedAt.IsZero() && !value.UpdatedAt.Before(value.CreatedAt)
}

func (value Workspace) HasCanonicalPath() bool {
	expectedPath := "/workspaces/" + string(value.WorkspaceID)
	return value.RelativePath == expectedPath && !strings.Contains(value.RelativePath, "..")
}

func (value Workspace) HasValidDesiredCommand() bool {
	return value.DesiredRevision > 0 && validIdentifier(value.DesiredCommandID) && validPolicyRevision(value.PolicyRevision)
}

func (value Workspace) HasValidOptionalAppliedPolicy() bool {
	return value.AppliedPolicyRevision == "" || validPolicyRevision(value.AppliedPolicyRevision)
}

func (value Workspace) HasValidOptionalErrorCode() bool {
	return value.LastErrorCode == "" || validIdentifier(value.LastErrorCode)
}

func (value Workspace) Validate() error {
	if !value.HasValidIdentity() || !value.HasValidLifecycleState() || !value.HasValidTimestamps() ||
		!value.HasCanonicalPath() || !value.HasValidDesiredCommand() ||
		!value.HasValidOptionalAppliedPolicy() || !value.HasValidOptionalErrorCode() {
		return ErrInvalid
	}
	return nil
}

func (value Workspace) AcceptsRequestTimestamp(now time.Time) bool {
	return !now.IsZero() && !now.UTC().Before(value.UpdatedAt)
}

func (value Workspace) Request(desired WorkspaceDesiredState, state WorkspaceState, commandID string, deleteData bool, now time.Time) (Workspace, error) {
	if value.Validate() != nil || desired.Validate() != nil || state.Validate() != nil {
		return Workspace{}, ErrInvalid
	}
	if !validIdentifier(commandID) || !value.AcceptsRequestTimestamp(now) {
		return Workspace{}, ErrInvalid
	}
	value.DesiredState = desired
	value.State = state
	value.DesiredRevision++
	value.DesiredCommandID = commandID
	value.DeleteData = deleteData
	value.LastErrorCode = ""
	value.UpdatedAt = now.UTC()
	return value, value.Validate()
}

func (value Workspace) Observe(state WorkspaceState, appliedPolicyRevision, errorCode string, now time.Time) (Workspace, error) {
	if value.Validate() != nil || state.Validate() != nil || !value.AcceptsRequestTimestamp(now) {
		return Workspace{}, ErrInvalid
	}
	if appliedPolicyRevision != "" && !validPolicyRevision(appliedPolicyRevision) {
		return Workspace{}, ErrInvalid
	}
	if errorCode != "" && !validIdentifier(errorCode) {
		return Workspace{}, ErrInvalid
	}
	value.State = state
	value.AppliedPolicyRevision = appliedPolicyRevision
	value.LastErrorCode = errorCode
	value.UpdatedAt = now.UTC()
	return value, value.Validate()
}

type policyRevisionString string

func (value policyRevisionString) HasValidPrefixAndLength() bool {
	hash, found := strings.CutPrefix(string(value), "sha256:")
	return found && len(hash) == sha256.Size*2
}

func validPolicyRevision(value string) bool {
	if !policyRevisionString(value).HasValidPrefixAndLength() {
		return false
	}
	hash := strings.TrimPrefix(value, "sha256:")
	_, err := hex.DecodeString(hash)
	return err == nil && hash == strings.ToLower(hash)
}

type boundedDomainText string

func (text boundedDomainText) HasLengthWithin(minimum, maximum int) bool {
	return len(text) >= minimum && len(text) <= maximum
}

func (text boundedDomainText) IsTrimmedAndSingleLine() bool {
	return string(text) == strings.TrimSpace(string(text)) && !strings.ContainsAny(string(text), "\x00\r\n")
}

func validText(value string, minimum, maximum int) bool {
	text := boundedDomainText(value)
	return text.HasLengthWithin(minimum, maximum) && text.IsTrimmedAndSingleLine()
}

type optionalDomainText string

func (text optionalDomainText) HasLengthAtMost(maximum int) bool {
	return text == "" || validText(string(text), 1, maximum)
}

func validOptionalText(value string, maximum int) bool {
	return optionalDomainText(value).HasLengthAtMost(maximum)
}

type optionalDomainIdentifier string

func (id optionalDomainIdentifier) IsValid() bool {
	return id == "" || validIdentifier(string(id))
}

func validOptionalIdentifier(value string) bool {
	return optionalDomainIdentifier(value).IsValid()
}
