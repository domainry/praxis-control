package runtimecontrol

import (
	"errors"
	"fmt"
	"time"
)

var ErrRepositoryForbidden = errors.New("repository access forbidden")

type ConversationRuntime struct {
	TenantID    string
	UserID      string
	WorkspaceID WorkspaceID
	RuntimeID   RuntimeID
}

func (value ConversationRuntime) MatchesScope(tenantID, userID string, workspaceID WorkspaceID) bool {
	return value.TenantID == tenantID && value.UserID == userID && value.WorkspaceID == workspaceID
}

func (value ConversationRuntime) Validate() error {
	owner := Owner{TenantID: value.TenantID, UserID: value.UserID, ExecutionProfile: "conversation"}
	if owner.Validate() != nil || value.WorkspaceID.Validate() != nil || value.RuntimeID.Validate() != nil {
		return ErrInvalid
	}
	return nil
}

type EnvironmentManagementPrincipal struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
}

func (value EnvironmentManagementPrincipal) Validate() error {
	if !ValidTenantID(value.TenantID) || !ValidScopeIdentifier(value.UserID) || !ValidScopeIdentifier(value.AuthorizationRevision) {
		return ErrInvalid
	}
	return nil
}

type EnvironmentMutation struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
	IdempotencyKey        string
	RequestDigest         string
	EventID               string
	Operation             string
	ResourceID            string
	ResourceRevision      string
	OccurredAt            time.Time
}

type CreateEnvironmentBlueprintRequest struct {
	Principal           EnvironmentManagementPrincipal
	BlueprintID         string
	Version             uint64
	DisplayName         string
	RepositoryBindingID string
	ExecutionProfile    string
	WorkspaceDiskBytes  uint64
	CodingAgentProvider string
	CodingAgentMode     CodingAgentMode
	RequestedModelID    string
	IdempotencyKey      string
	EventID             string
	OccurredAt          time.Time
}

func (value CreateEnvironmentBlueprintRequest) HasValidMutationEnvelope() bool {
	return value.Principal.Validate() == nil && ValidScopeIdentifier(value.IdempotencyKey) && value.HasValidEventAndTime()
}

func (value CreateEnvironmentBlueprintRequest) HasValidEventAndTime() bool {
	return ValidScopeIdentifier(value.EventID) && !value.OccurredAt.IsZero()
}

type CreateEnvironmentRequest struct {
	Principal        EnvironmentManagementPrincipal
	EnvironmentID    string
	DisplayName      string
	BlueprintID      string
	BlueprintVersion uint64
	IdempotencyKey   string
	EventID          string
	OccurredAt       time.Time
}

func (value CreateEnvironmentRequest) HasValidMutationEnvelope() bool {
	return value.Principal.Validate() == nil && ValidScopeIdentifier(value.IdempotencyKey) && value.HasValidEventAndTime()
}

func (value CreateEnvironmentRequest) HasValidEventAndTime() bool {
	return ValidScopeIdentifier(value.EventID) && !value.OccurredAt.IsZero()
}

func (value EnvironmentMutation) HasValidIdempotency() bool {
	return ValidScopeIdentifier(value.IdempotencyKey) && ValidResolutionRevision(value.RequestDigest) && ValidScopeIdentifier(value.EventID)
}

func (value EnvironmentMutation) HasValidResourceTarget() bool {
	return ValidScopeIdentifier(value.Operation) && ValidScopeIdentifier(value.ResourceID) && ValidResolutionRevision(value.ResourceRevision)
}

func (value EnvironmentMutation) Validate() error {
	principal := EnvironmentManagementPrincipal{
		TenantID: value.TenantID, UserID: value.UserID, AuthorizationRevision: value.AuthorizationRevision,
	}
	if principal.Validate() != nil || !value.HasValidIdempotency() || !value.HasValidResourceTarget() || value.OccurredAt.IsZero() {
		return ErrInvalid
	}
	return nil
}

type RepositoryOperation string

const (
	RepositoryFetch RepositoryOperation = "fetch"
	RepositoryPush  RepositoryOperation = "push"
)

type RepositoryResolutionRequest struct {
	TenantID            string
	UserID              string
	RuntimeID           RuntimeID
	WorkspaceID         WorkspaceID
	RepositoryBindingID string
	BindingRevision     string
	Operation           RepositoryOperation
}

func (value RepositoryResolutionRequest) HasValidCallerScope() bool {
	return ValidTenantID(value.TenantID) && ValidScopeIdentifier(value.UserID)
}

func (value RepositoryResolutionRequest) HasValidRuntimeTarget() bool {
	return value.RuntimeID.Validate() == nil && value.WorkspaceID.Validate() == nil
}

func (value RepositoryResolutionRequest) HasValidBindingReference() bool {
	return ValidScopeIdentifier(value.RepositoryBindingID) && ValidResolutionRevision(value.BindingRevision)
}

func (value RepositoryResolutionRequest) HasSupportedOperation() bool {
	return value.Operation == RepositoryFetch || value.Operation == RepositoryPush
}

func (value RepositoryResolutionRequest) Validate() error {
	if !value.HasValidCallerScope() || !value.HasValidRuntimeTarget() ||
		!value.HasValidBindingReference() || !value.HasSupportedOperation() {
		return ErrInvalid
	}
	return nil
}

type RepositoryResolution struct {
	Request    RepositoryResolutionRequest
	Binding    RepositoryBinding
	Connection GitProviderConnection
}

func (value RepositoryResolution) HasValidMembers() bool {
	return value.Request.Validate() == nil && value.Binding.Validate() == nil && value.Connection.Validate() == nil
}

func (value RepositoryResolution) MatchesTenantScope() bool {
	return value.Binding.TenantID == value.Request.TenantID && value.Connection.TenantID == value.Request.TenantID
}

func (value RepositoryResolution) MatchesRequestedBinding() bool {
	return value.Binding.RepositoryBindingID == value.Request.RepositoryBindingID &&
		value.Binding.Revision == value.Request.BindingRevision &&
		value.Binding.MatchesCredentials(value.Connection)
}

func (value RepositoryResolution) SupportsRequestedOperation() bool {
	return value.Request.Operation != RepositoryPush || value.Binding.Access == RepositoryReadWrite
}

func (value RepositoryResolution) PermitsOperation() bool {
	return value.Binding.Active && value.Connection.Active && value.SupportsRequestedOperation()
}

func (value RepositoryResolution) Validate() error {
	if !value.HasValidMembers() || !value.MatchesTenantScope() ||
		!value.MatchesRequestedBinding() || !value.PermitsOperation() {
		return ErrRepositoryForbidden
	}
	return nil
}

type RepositoryManagementPrincipal struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
}

func (value RepositoryManagementPrincipal) Validate() error {
	if !ValidTenantID(value.TenantID) || !ValidScopeIdentifier(value.UserID) || !ValidScopeIdentifier(value.AuthorizationRevision) {
		return ErrInvalid
	}
	return nil
}

type RepositoryMutation struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
	IdempotencyKey        string
	RequestDigest         string
	EventID               string
	Operation             string
	ResourceID            string
	ResourceRevision      string
	OccurredAt            time.Time
}

type CreateGitConnectionRequest struct {
	Principal          RepositoryManagementPrincipal
	ConnectionID       string
	Provider           GitProvider
	UpstreamOrigin     string
	CredentialSecretID string
	CredentialGrantID  string
	Active             bool
	IdempotencyKey     string
	EventID            string
	OccurredAt         time.Time
}

func (value CreateGitConnectionRequest) HasValidEventAndTime() bool {
	return ValidScopeIdentifier(value.EventID) && !value.OccurredAt.IsZero()
}

func (value CreateGitConnectionRequest) HasValidMutationEnvelope() bool {
	return value.Principal.Validate() == nil && ValidScopeIdentifier(value.IdempotencyKey) && value.HasValidEventAndTime()
}

type CreateRepositoryBindingRequest struct {
	CredentialGrantID   string
	BindingRevision     string
	Principal           RepositoryManagementPrincipal
	RepositoryBindingID string
	ConnectionID        string
	RepositoryPath      string
	DefaultBranch       string
	Access              RepositoryAccess
	Active              bool
	IdempotencyKey      string
	EventID             string
	OccurredAt          time.Time
}

func (value CreateRepositoryBindingRequest) HasValidEventAndTime() bool {
	return ValidScopeIdentifier(value.EventID) && !value.OccurredAt.IsZero()
}

func (value CreateRepositoryBindingRequest) HasValidMutationEnvelope() bool {
	return value.Principal.Validate() == nil && ValidScopeIdentifier(value.IdempotencyKey) && value.HasValidEventAndTime()
}

func (value RepositoryMutation) HasValidIdempotency() bool {
	return ValidScopeIdentifier(value.IdempotencyKey) && ValidResolutionRevision(value.RequestDigest) && ValidScopeIdentifier(value.EventID)
}

func (value RepositoryMutation) HasValidResourceTarget() bool {
	return ValidScopeIdentifier(value.Operation) && ValidScopeIdentifier(value.ResourceID) && ValidResolutionRevision(value.ResourceRevision)
}

func (value RepositoryMutation) Validate() error {
	principal := RepositoryManagementPrincipal{
		TenantID: value.TenantID, UserID: value.UserID, AuthorizationRevision: value.AuthorizationRevision,
	}
	if principal.Validate() != nil || !value.HasValidIdempotency() || !value.HasValidResourceTarget() || value.OccurredAt.IsZero() {
		return ErrInvalid
	}
	return nil
}

type RuntimeReconciliation struct {
	Retiring bool
	Owner    Owner
	Spec     RuntimeSpec
	State    RuntimeState
}

func (value RuntimeReconciliation) HasValidComponents() bool {
	return value.Owner.Validate() == nil && value.Spec.Validate() == nil && value.State.Validate() == nil
}

func (value RuntimeReconciliation) Validate() error {
	if !value.HasValidComponents() || value.Owner.TenantID != value.Spec.TenantID {
		return ErrInvalid
	}
	return nil
}

type SessionLocatorQuery struct {
	TenantID    string
	Page        ManagementPage
	Sort        ManagementSort
	SessionID   string
	WorkspaceID WorkspaceID
	UserID      string
}

func (value SessionLocatorQuery) HasValidPagination() bool {
	return ValidTenantID(value.TenantID) && value.Page.Validate() == nil && value.Sort.Validate(map[string]struct{}{
		"last_observed_at": {}, "first_observed_at": {}, "user_id": {},
	}) == nil
}

func (value SessionLocatorQuery) HasValidOptionalSessionFilter() bool {
	return value.SessionID == "" || ValidScopeIdentifier(value.SessionID)
}

func (value SessionLocatorQuery) HasValidOptionalWorkspaceFilter() bool {
	return value.WorkspaceID == "" || value.WorkspaceID.Validate() == nil
}

func (value SessionLocatorQuery) HasValidOptionalUserFilter() bool {
	return value.UserID == "" || ValidScopeIdentifier(value.UserID)
}

func (value SessionLocatorQuery) Validate() error {
	if !value.HasValidPagination() || !value.HasValidOptionalSessionFilter() ||
		!value.HasValidOptionalWorkspaceFilter() || !value.HasValidOptionalUserFilter() {
		return ErrInvalid
	}
	return nil
}

type SessionLocatorPage struct {
	Items []SessionLocatorRecord
	Page  ManagementPage
	Total int64
}

type SnapshotRequestPrincipal struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
}

func (value SnapshotRequestPrincipal) Validate() error {
	if !ValidTenantID(value.TenantID) || !ValidScopeIdentifier(value.UserID) || !ValidScopeIdentifier(value.AuthorizationRevision) {
		return ErrInvalid
	}
	return nil
}

type SnapshotDispatch struct {
	Snapshot RuntimeSnapshot
	MaxBytes uint64
}

func (value SnapshotDispatch) Validate() error {
	if value.Snapshot.Validate() != nil || value.Snapshot.State != SnapshotRequested || value.MaxBytes == 0 {
		return ErrInvalid
	}
	return nil
}

type SafeCheckpoint struct {
	CheckpointID string
	CreatedAt    time.Time
}

func (value SafeCheckpoint) Validate() error {
	if !ValidScopeIdentifier(value.CheckpointID) || value.CreatedAt.IsZero() {
		return ErrInvalid
	}
	return nil
}

type RuntimeActivity struct {
	ActiveRuns     uint32
	LastActivityAt time.Time
	SafeCheckpoint *SafeCheckpoint
}

func (value RuntimeActivity) IsIdleAt(now time.Time) bool {
	return value.Validate() == nil && value.ActiveRuns == 0 && !value.LastActivityAt.After(now.UTC())
}

func (value RuntimeActivity) HasReachedIdleThreshold(timeout time.Duration, now time.Time) bool {
	return value.IsIdleAt(now) && timeout > 0 && !value.LastActivityAt.Add(timeout).After(now.UTC())
}

func (value RuntimeActivity) Validate() error {
	if value.LastActivityAt.IsZero() || value.ActiveRuns > 0 && value.SafeCheckpoint != nil {
		return ErrInvalid
	}
	if value.SafeCheckpoint != nil && value.SafeCheckpoint.Validate() != nil {
		return ErrInvalid
	}
	return nil
}

type RuntimeSnapshotRequest struct {
	CommandID  string
	RuntimeID  RuntimeID
	SnapshotID string
}

func (value RuntimeSnapshotRequest) Validate() error {
	if !ValidScopeIdentifier(value.CommandID) || value.RuntimeID.Validate() != nil || !ValidScopeIdentifier(value.SnapshotID) {
		return ErrInvalid
	}
	return nil
}

type RuntimeSnapshotAcceptance struct {
	CommandID     string
	RuntimeID     RuntimeID
	SnapshotID    string
	ObservedState SnapshotState
}

func (value RuntimeSnapshotAcceptance) Validate() error {
	if (RuntimeSnapshotRequest{CommandID: value.CommandID, RuntimeID: value.RuntimeID, SnapshotID: value.SnapshotID}).Validate() != nil ||
		value.ObservedState.Validate() != nil {
		return ErrInvalid
	}
	return nil
}

type ArtifactObjectReceipt struct {
	RelativePath  string
	ContentDigest string
	SizeBytes     uint64
}

type ToolPolicyPrincipal struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
}

func (value ToolPolicyPrincipal) Validate() error {
	if !ValidTenantID(value.TenantID) || !ValidScopeIdentifier(value.UserID) || !ValidScopeIdentifier(value.AuthorizationRevision) {
		return ErrInvalid
	}
	return nil
}

type ManagedToolPolicyMutation struct {
	Principal      ToolPolicyPrincipal
	IdempotencyKey string
	RequestDigest  string
}

type PutManagedToolPolicyInput struct {
	Principal        ToolPolicyPrincipal
	DefaultAction    ToolPolicyAction
	Rules            []ToolPolicyRule
	ExpectedRevision string
	IdempotencyKey   string
}

func (input PutManagedToolPolicyInput) HasValidOptionalExpectedRevision() bool {
	return input.ExpectedRevision == "" || ValidScopeIdentifier(input.ExpectedRevision)
}

func (input PutManagedToolPolicyInput) HasValidEnvelope() bool {
	return input.Principal.Validate() == nil && ValidScopeIdentifier(input.IdempotencyKey) && input.HasValidOptionalExpectedRevision()
}

func (value ManagedToolPolicyMutation) MatchesPolicyAuthor(policy ToolPolicy) bool {
	return value.Principal.Validate() == nil && value.Principal.TenantID == policy.TenantID && value.Principal.UserID == policy.UpdatedBy
}

func (value ManagedToolPolicyMutation) MatchesPolicyRevision(policy ToolPolicy) bool {
	return ValidScopeIdentifier(value.IdempotencyKey) && ValidHexDigest(value.RequestDigest) && policy.Revision == "policy-"+value.RequestDigest
}

func (value ManagedToolPolicyMutation) Validate(policy ToolPolicy) error {
	if !value.MatchesPolicyAuthor(policy) || policy.Validate() != nil || !value.MatchesPolicyRevision(policy) {
		return ErrInvalid
	}
	return nil
}

type RuntimeConnection struct {
	RuntimeKeyThumbprint   string
	Driver                 DriverKind
	TenantID               string
	UserID                 string
	ExecutionProfile       string
	RuntimeID              string
	NodeID                 string
	Endpoint               string
	AccessToken            string
	AccessExpiresAt        time.Time
	PrincipalAccessToken   string
	PrincipalExpiresAt     time.Time
	ControlToken           string
	ControlExpiresAt       time.Time
	FencingRevision        uint64
	AuthorizationRevision  string
	SupportsEncryptedRelay bool
}

func (value RuntimeConnection) String() string {
	return fmt.Sprintf("RuntimeConnection{driver:%q, tenant_id:%q, user_id:%q, execution_profile:%q, runtime_id:%q, node_id:%q, endpoint:%q, access_token:[redacted], principal_access_token:[redacted], control_token:[redacted], access_expires_at:%s, principal_expires_at:%s, control_expires_at:%s, fencing_revision:%d, authorization_revision:%q, supports_encrypted_relay:%t}",
		value.Driver, value.TenantID, value.UserID, value.ExecutionProfile, value.RuntimeID, value.NodeID, value.Endpoint, value.AccessExpiresAt.UTC().Format(time.RFC3339),
		value.PrincipalExpiresAt.UTC().Format(time.RFC3339), value.ControlExpiresAt.UTC().Format(time.RFC3339), value.FencingRevision, value.AuthorizationRevision, value.SupportsEncryptedRelay)
}

func (value RuntimeConnection) GoString() string { return value.String() }

func (value RuntimeConnection) Format(state fmt.State, _ rune) {
	_, _ = state.Write([]byte(value.String()))
}
