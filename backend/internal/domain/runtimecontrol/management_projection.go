package runtimecontrol

import (
	"encoding/hex"
	"net/url"
	"strings"
	"time"
)

const (
	DefaultManagementPageSize = 25
	MaxManagementPageSize     = 100
)

type ManagementPage struct {
	Number int
	Size   int
}

func (value ManagementPage) HasValidNumber() bool {
	return value.Number >= 1 && value.Number <= 100_000
}

func (value ManagementPage) HasValidSize() bool {
	return value.Size >= 1 && value.Size <= MaxManagementPageSize
}

func (value ManagementPage) Validate() error {
	if !value.HasValidNumber() || !value.HasValidSize() {
		return ErrInvalid
	}
	return nil
}

func (value ManagementPage) Offset() int { return (value.Number - 1) * value.Size }

type ManagementSort struct {
	Field     string
	Direction string
}

func (value ManagementSort) Validate(allowed map[string]struct{}) error {
	if _, ok := allowed[value.Field]; !ok || value.Direction != "asc" && value.Direction != "desc" {
		return ErrInvalid
	}
	return nil
}

func ValidTenantID(value string) bool { return ValidScopeIdentifier(value) }

func ValidScopeIdentifier(value string) bool {
	trimmed := strings.TrimSpace(value)
	return value == trimmed && (Owner{TenantID: value, UserID: "validation", ExecutionProfile: "validation"}).Validate() == nil
}

type resolutionRevision string

func (value resolutionRevision) IsValid() bool {
	return len(value) == 71 && strings.HasPrefix(string(value), "sha256:") && ValidScopeIdentifier(string(value[7:]))
}

func ValidResolutionRevision(value string) bool {
	return resolutionRevision(value).IsValid()
}

type RuntimeManagementQuery struct {
	TenantID         string
	Page             ManagementPage
	Sort             ManagementSort
	State            RuntimeState
	Driver           DriverKind
	UserID           string
	ExecutionProfile string
}

func (value RuntimeManagementQuery) HasValidPagination() bool {
	return ValidTenantID(value.TenantID) && value.Page.Validate() == nil && value.Sort.Validate(map[string]struct{}{
		"updated_at": {}, "created_at": {}, "state": {}, "user_id": {},
	}) == nil
}

func (value RuntimeManagementQuery) HasValidOptionalState() bool {
	return value.State == "" || value.State.Validate() == nil
}

func (value RuntimeManagementQuery) HasValidOptionalDriver() bool {
	return value.Driver == "" || value.Driver.Validate() == nil
}

func (value RuntimeManagementQuery) HasValidOptionalUser() bool {
	return value.UserID == "" || ValidScopeIdentifier(value.UserID)
}

func (value RuntimeManagementQuery) HasValidOptionalProfile() bool {
	return value.ExecutionProfile == "" || ValidScopeIdentifier(value.ExecutionProfile)
}

func (value RuntimeManagementQuery) Validate() error {
	if !value.HasValidPagination() || !value.HasValidOptionalState() || !value.HasValidOptionalDriver() ||
		!value.HasValidOptionalUser() || !value.HasValidOptionalProfile() {
		return ErrInvalid
	}
	return nil
}

type RuntimeManagementItem struct {
	RuntimeID               RuntimeID
	UserID                  string
	ExecutionProfile        string
	Driver                  DriverKind
	NodeID                  NodeID
	ImageReference          string
	ImageDigest             string
	CPUCount                uint16
	MemoryBytes             int64
	VolumeBytes             int64
	PIDLimit                uint32
	IdleTimeout             time.Duration
	ReadOnlyRootFS          bool
	SecurityProfileRevision string
	NetworkPolicyRevision   string
	FencingRevision         uint64
	State                   RuntimeState
	ObservedAt              time.Time
	CreatedAt               time.Time
	UpdatedAt               time.Time
}

func (value RuntimeManagementItem) HasValidOwnerScope() bool {
	return value.RuntimeID.Validate() == nil && ValidScopeIdentifier(value.UserID) && ValidScopeIdentifier(value.ExecutionProfile)
}

func (value RuntimeManagementItem) HasValidDriverAndNode() bool {
	return value.Driver.Validate() == nil && value.NodeID.Validate() == nil && value.MatchesRemoteNodeBinding()
}

func (value RuntimeManagementItem) MatchesRemoteNodeBinding() bool {
	return (value.Driver == DriverRemoteDocker) == (value.NodeID != "")
}

func (value RuntimeManagementItem) HasValidImageAndResources() bool {
	return (Image{Reference: value.ImageReference, Digest: value.ImageDigest}).Validate() == nil &&
		(ResourceProfile{CPUCount: value.CPUCount, MemoryBytes: value.MemoryBytes, VolumeBytes: value.VolumeBytes,
			PIDLimit: value.PIDLimit, IdleTimeout: value.IdleTimeout, ReadOnlyRootFS: value.ReadOnlyRootFS}).Validate() == nil
}

func (value RuntimeManagementItem) HasValidPolicyRevisions() bool {
	return ValidScopeIdentifier(value.SecurityProfileRevision) && ValidScopeIdentifier(value.NetworkPolicyRevision) && value.FencingRevision > 0
}

func (value RuntimeManagementItem) HasValidLifecycleTimestamps() bool {
	return value.State.Validate() == nil && !value.CreatedAt.IsZero() && !value.UpdatedAt.IsZero()
}

func (value RuntimeManagementItem) HasRequiredObservationForReadyState() bool {
	return value.State != StateReady || !value.ObservedAt.IsZero()
}

func (value RuntimeManagementItem) HasOrderedObservationTime() bool {
	return value.ObservedAt.IsZero() || !value.ObservedAt.Before(value.CreatedAt)
}

func (value RuntimeManagementItem) HasConsistentObservationTime() bool {
	return value.HasRequiredObservationForReadyState() && value.HasOrderedObservationTime()
}

func (value RuntimeManagementItem) Validate() error {
	if !value.HasValidOwnerScope() || !value.HasValidDriverAndNode() || !value.HasValidImageAndResources() ||
		!value.HasValidPolicyRevisions() || !value.HasValidLifecycleTimestamps() || !value.HasConsistentObservationTime() {
		return ErrInvalid
	}
	return nil
}

type RuntimeManagementPage struct {
	Items []RuntimeManagementItem
	Page  ManagementPage
	Total int64
}

type WorkspaceManagementQuery struct {
	TenantID         string
	Page             ManagementPage
	Sort             ManagementSort
	State            WorkspaceState
	RuntimeID        RuntimeID
	UserID           string
	ExecutionProfile string
}

func (value WorkspaceManagementQuery) HasValidPagination() bool {
	return ValidTenantID(value.TenantID) && value.Page.Validate() == nil && value.Sort.Validate(map[string]struct{}{
		"updated_at": {}, "created_at": {}, "state": {}, "user_id": {},
	}) == nil
}

func (value WorkspaceManagementQuery) HasValidOptionalState() bool {
	return value.State == "" || value.State.Validate() == nil
}

func (value WorkspaceManagementQuery) HasValidOptionalRuntime() bool {
	return value.RuntimeID == "" || value.RuntimeID.Validate() == nil
}

func (value WorkspaceManagementQuery) HasValidOptionalUser() bool {
	return value.UserID == "" || ValidScopeIdentifier(value.UserID)
}

func (value WorkspaceManagementQuery) HasValidOptionalProfile() bool {
	return value.ExecutionProfile == "" || ValidScopeIdentifier(value.ExecutionProfile)
}

func (value WorkspaceManagementQuery) Validate() error {
	if !value.HasValidPagination() || !value.HasValidOptionalState() || !value.HasValidOptionalRuntime() ||
		!value.HasValidOptionalUser() || !value.HasValidOptionalProfile() {
		return ErrInvalid
	}
	return nil
}

type WorkspaceManagementItem struct {
	WorkspaceID      WorkspaceID
	RuntimeID        RuntimeID
	UserID           string
	ExecutionProfile string
	RelativePath     string
	State            WorkspaceState
	CreatedAt        time.Time
	UpdatedAt        time.Time
}

func (value WorkspaceManagementItem) HasValidIdentity() bool {
	return value.WorkspaceID.Validate() == nil && value.RuntimeID.Validate() == nil && ValidScopeIdentifier(value.UserID)
}

func (value WorkspaceManagementItem) HasValidExecutionMetadata() bool {
	return ValidScopeIdentifier(value.ExecutionProfile) && value.State.Validate() == nil &&
		value.RelativePath == "/workspaces/"+string(value.WorkspaceID)
}

func (value WorkspaceManagementItem) HasValidTimestamps() bool {
	return !value.CreatedAt.IsZero() && !value.UpdatedAt.Before(value.CreatedAt)
}

func (value WorkspaceManagementItem) Validate() error {
	if !value.HasValidIdentity() || !value.HasValidExecutionMetadata() || !value.HasValidTimestamps() {
		return ErrInvalid
	}
	return nil
}

type WorkspaceManagementPage struct {
	Items []WorkspaceManagementItem
	Page  ManagementPage
	Total int64
}

type ManagementActiveFilter string

const (
	ManagementActiveOnly   ManagementActiveFilter = "true"
	ManagementInactiveOnly ManagementActiveFilter = "false"
)

func (value ManagementActiveFilter) ValidateOptional() error {
	if value != "" && value != ManagementActiveOnly && value != ManagementInactiveOnly {
		return ErrInvalid
	}
	return nil
}

func (value ManagementActiveFilter) Active() bool { return value == ManagementActiveOnly }

type GitConnectionManagementQuery struct {
	TenantID string
	Page     ManagementPage
	Sort     ManagementSort
	Provider GitProvider
	Active   ManagementActiveFilter
}

func (value GitConnectionManagementQuery) HasValidPagination() bool {
	return ValidTenantID(value.TenantID) && value.Page.Validate() == nil && value.Sort.Validate(map[string]struct{}{
		"updated_at": {}, "created_at": {}, "connection_id": {}, "provider": {},
	}) == nil
}

func (value GitConnectionManagementQuery) HasValidOptionalProvider() bool {
	return value.Provider == "" || value.Provider.Validate() == nil
}

func (value GitConnectionManagementQuery) Validate() error {
	if !value.HasValidPagination() || !value.HasValidOptionalProvider() || value.Active.ValidateOptional() != nil {
		return ErrInvalid
	}
	return nil
}

type GitConnectionManagementItem struct {
	ConnectionID         string
	Provider             GitProvider
	UpstreamOrigin       string
	CredentialConfigured bool
	Revision             string
	Active               bool
	CreatedAt            time.Time
	UpdatedAt            time.Time
}

type gitOriginURL struct {
	parsed *url.URL
}

func (origin gitOriginURL) HasHTTPSAuthorityOnly() bool {
	return origin.parsed != nil && origin.parsed.Scheme == "https" && origin.parsed.Host != ""
}

func (origin gitOriginURL) HasEmptyUserAndPath() bool {
	return origin.parsed.User == nil && origin.parsed.Path == "" && origin.parsed.RawPath == ""
}

func (origin gitOriginURL) HasEmptyQueryAndFragment() bool {
	return origin.parsed.RawQuery == "" && !origin.parsed.ForceQuery && origin.parsed.Fragment == ""
}

func (origin gitOriginURL) IsCanonicalOrigin() bool {
	return origin.HasHTTPSAuthorityOnly() && origin.HasEmptyUserAndPath() && origin.HasEmptyQueryAndFragment()
}

func (value GitConnectionManagementItem) HasValidIdentity() bool {
	return ValidScopeIdentifier(value.ConnectionID) && value.Provider.Validate() == nil && ValidResolutionRevision(value.Revision)
}

func (value GitConnectionManagementItem) HasValidTimestampsAndCredentialMode() bool {
	return !value.CreatedAt.IsZero() && !value.UpdatedAt.Before(value.CreatedAt) &&
		value.CredentialConfigured != (value.Provider == GitProviderPublic)
}

func (value GitConnectionManagementItem) Validate() error {
	parsed, err := url.Parse(value.UpstreamOrigin)
	if err != nil || !value.HasValidIdentity() || !(gitOriginURL{parsed: parsed}).IsCanonicalOrigin() || !value.HasValidTimestampsAndCredentialMode() {
		return ErrInvalid
	}
	return nil
}

type GitConnectionManagementPage struct {
	Items []GitConnectionManagementItem
	Page  ManagementPage
	Total int64
}

type RepositoryBindingManagementQuery struct {
	ViewerID     string
	TenantID     string
	Page         ManagementPage
	Sort         ManagementSort
	ConnectionID string
	Access       RepositoryAccess
	Active       ManagementActiveFilter
}

func (value RepositoryBindingManagementQuery) HasValidPagination() bool {
	return ValidTenantID(value.TenantID) && value.Page.Validate() == nil && value.Sort.Validate(map[string]struct{}{
		"updated_at": {}, "created_at": {}, "repository_binding_id": {}, "repository_path": {}, "access": {},
	}) == nil
}

func (value RepositoryBindingManagementQuery) HasValidOptionalConnection() bool {
	return value.ConnectionID == "" || ValidScopeIdentifier(value.ConnectionID)
}

func (value RepositoryBindingManagementQuery) HasValidOptionalAccess() bool {
	return value.Access == "" || value.Access.Validate() == nil
}

func (value RepositoryBindingManagementQuery) Validate() error {
	if !value.HasValidPagination() || !value.HasValidOptionalConnection() ||
		!value.HasValidOptionalAccess() || value.Active.ValidateOptional() != nil {
		return ErrInvalid
	}
	return nil
}

type RepositoryBindingManagementItem struct {
	RepositoryBindingID string
	ConnectionID        string
	RepositoryPath      string
	DefaultBranch       string
	Access              RepositoryAccess
	Revision            string
	Active              bool
	CreatedAt           time.Time
	UpdatedAt           time.Time
}

func (value RepositoryBindingManagementItem) HasValidIdentity() bool {
	return ValidScopeIdentifier(value.RepositoryBindingID) && ValidScopeIdentifier(value.ConnectionID) && ValidResolutionRevision(value.Revision)
}

func (value RepositoryBindingManagementItem) HasValidTimestamps() bool {
	return !value.CreatedAt.IsZero() && !value.UpdatedAt.Before(value.CreatedAt)
}

func (value RepositoryBindingManagementItem) HasTrimmedGitFields() bool {
	return value.RepositoryPath == strings.TrimSpace(value.RepositoryPath) && value.DefaultBranch == strings.TrimSpace(value.DefaultBranch)
}

func (value RepositoryBindingManagementItem) Validate() error {
	if !value.HasValidIdentity() || !value.HasValidTimestamps() {
		return ErrInvalid
	}
	expected, err := NewRepositoryBinding("validation", value.RepositoryBindingID, value.ConnectionID, value.RepositoryPath, value.DefaultBranch, value.Access, value.Active)
	if err != nil || expected.Revision != value.Revision || !value.HasTrimmedGitFields() {
		return ErrInvalid
	}
	return nil
}

type RepositoryBindingManagementPage struct {
	Items []RepositoryBindingManagementItem
	Page  ManagementPage
	Total int64
}

type EnvironmentBlueprintManagementQuery struct {
	TenantID            string
	Page                ManagementPage
	Sort                ManagementSort
	ExecutionProfile    string
	CodingAgentProvider string
	Active              ManagementActiveFilter
}

func (value EnvironmentBlueprintManagementQuery) HasValidPagination() bool {
	return ValidTenantID(value.TenantID) && value.Page.Validate() == nil && value.Sort.Validate(map[string]struct{}{
		"updated_at": {}, "created_at": {}, "blueprint_id": {}, "display_name": {}, "execution_profile": {},
	}) == nil
}

func (value EnvironmentBlueprintManagementQuery) HasValidOptionalProfile() bool {
	return value.ExecutionProfile == "" || ValidScopeIdentifier(value.ExecutionProfile)
}

func (value EnvironmentBlueprintManagementQuery) HasValidOptionalProvider() bool {
	return value.CodingAgentProvider == "" || ValidScopeIdentifier(value.CodingAgentProvider)
}

func (value EnvironmentBlueprintManagementQuery) Validate() error {
	if !value.HasValidPagination() || !value.HasValidOptionalProfile() ||
		!value.HasValidOptionalProvider() || value.Active.ValidateOptional() != nil {
		return ErrInvalid
	}
	return nil
}

type EnvironmentBlueprintManagementItem struct {
	BlueprintID               string
	Version                   uint64
	DisplayName               string
	RepositoryBindingID       string
	RepositoryBindingRevision string
	ExecutionProfile          string
	WorkspaceDiskBytes        uint64
	CodingAgentProvider       string
	CodingAgentMode           CodingAgentMode
	RequestedModelID          string
	Revision                  string
	Active                    bool
	CreatedByUserID           string
	CreatedAt                 time.Time
	UpdatedAt                 time.Time
}

func (value EnvironmentBlueprintManagementItem) Validate() error {
	blueprint, err := NewEnvironmentBlueprint("validation", value.BlueprintID, value.Version, value.DisplayName, value.RepositoryBindingID,
		value.RepositoryBindingRevision, value.ExecutionProfile, value.WorkspaceDiskBytes, value.CodingAgentProvider,
		value.CodingAgentMode, value.RequestedModelID, value.CreatedByUserID, value.Active, value.CreatedAt)
	if err != nil || blueprint.Revision != value.Revision || value.UpdatedAt.Before(value.CreatedAt) {
		return ErrInvalid
	}
	return nil
}

type EnvironmentBlueprintManagementPage struct {
	Items []EnvironmentBlueprintManagementItem
	Page  ManagementPage
	Total int64
}

type EnvironmentManagementQuery struct {
	TenantID    string
	Page        ManagementPage
	Sort        ManagementSort
	OwnerUserID string
	BlueprintID string
	Active      ManagementActiveFilter
}

func (value EnvironmentManagementQuery) HasValidPagination() bool {
	return ValidTenantID(value.TenantID) && value.Page.Validate() == nil && value.Sort.Validate(map[string]struct{}{
		"updated_at": {}, "created_at": {}, "environment_id": {}, "display_name": {}, "owner_user_id": {},
	}) == nil
}

func (value EnvironmentManagementQuery) HasValidOptionalOwner() bool {
	return value.OwnerUserID == "" || ValidScopeIdentifier(value.OwnerUserID)
}

func (value EnvironmentManagementQuery) HasValidOptionalBlueprint() bool {
	return value.BlueprintID == "" || ValidScopeIdentifier(value.BlueprintID)
}

func (value EnvironmentManagementQuery) Validate() error {
	if !value.HasValidPagination() || !value.HasValidOptionalOwner() ||
		!value.HasValidOptionalBlueprint() || value.Active.ValidateOptional() != nil {
		return ErrInvalid
	}
	return nil
}

type EnvironmentManagementItem struct {
	EnvironmentID     string
	OwnerUserID       string
	DisplayName       string
	BlueprintID       string
	BlueprintVersion  uint64
	BlueprintRevision string
	Revision          string
	Active            bool
	CreatedAt         time.Time
	UpdatedAt         time.Time
}

func (value EnvironmentManagementItem) Validate() error {
	environment, err := NewEnvironment("validation", value.EnvironmentID, value.OwnerUserID, value.DisplayName, value.BlueprintID,
		value.BlueprintVersion, value.BlueprintRevision, value.Active, value.CreatedAt)
	if err != nil || environment.Revision != value.Revision || value.UpdatedAt.Before(value.CreatedAt) {
		return ErrInvalid
	}
	return nil
}

type EnvironmentManagementPage struct {
	Items []EnvironmentManagementItem
	Page  ManagementPage
	Total int64
}

type ManagementRateLimitRequest struct {
	TenantID string
	UserID   string
	PolicyID string
	Limit    int64
	Window   time.Duration
	Now      time.Time
}

func (value ManagementRateLimitRequest) HasValidScope() bool {
	return ValidTenantID(value.TenantID) && ValidScopeIdentifier(value.UserID) && ValidScopeIdentifier(value.PolicyID)
}

func (value ManagementRateLimitRequest) HasValidLimit() bool {
	return value.Limit >= 1 && value.Limit <= 1_000_000
}

func (value ManagementRateLimitRequest) HasValidWindow() bool {
	return value.Window >= time.Second && value.Window <= 24*time.Hour && !value.Now.IsZero()
}

func (value ManagementRateLimitRequest) Validate() error {
	if !value.HasValidScope() || !value.HasValidLimit() || !value.HasValidWindow() {
		return ErrInvalid
	}
	return nil
}

type ManagementRateLimitDecision struct {
	Allowed    bool
	RetryAfter time.Duration
}

func (value ManagementRateLimitDecision) HasValidRetryAfter() bool {
	if value.Allowed {
		return value.RetryAfter == 0
	}
	return value.RetryAfter > 0 && value.RetryAfter <= 24*time.Hour
}

func (value ManagementRateLimitDecision) Validate() error {
	if !value.HasValidRetryAfter() {
		return ErrInvalid
	}
	return nil
}

type ManagementMethod string

const (
	ManagementMethodGet     ManagementMethod = "GET"
	ManagementMethodPost    ManagementMethod = "POST"
	ManagementMethodPut     ManagementMethod = "PUT"
	ManagementMethodPatch   ManagementMethod = "PATCH"
	ManagementMethodDelete  ManagementMethod = "DELETE"
	ManagementMethodOptions ManagementMethod = "OPTIONS"
)

func ParseManagementMethod(value string) (ManagementMethod, error) {
	method := ManagementMethod(value)
	if method.Validate() != nil {
		return "", ErrInvalid
	}
	return method, nil
}

func (value ManagementMethod) Validate() error {
	switch value {
	case ManagementMethodGet, ManagementMethodPost, ManagementMethodPut, ManagementMethodPatch, ManagementMethodDelete, ManagementMethodOptions:
		return nil
	default:
		return ErrInvalid
	}
}

type ManagementSecurityEvent struct {
	EventID               string
	PolicyID              string
	Method                ManagementMethod
	Reason                string
	TenantID              string
	UserID                string
	AuthorizationRevision string
	OriginDigest          string
	OccurredAt            time.Time
}

func (value ManagementSecurityEvent) HasValidEventHeader() bool {
	return ValidHexDigest(value.EventID) && ValidScopeIdentifier(value.PolicyID) && value.Method.Validate() == nil
}

func (value ManagementSecurityEvent) HasValidReasonAndTime() bool {
	return ValidScopeIdentifier(value.Reason) && !value.OccurredAt.IsZero()
}

func (value ManagementSecurityEvent) Validate() error {
	if !value.HasValidEventHeader() || !value.HasValidReasonAndTime() {
		return ErrInvalid
	}
	if value.TenantID == "" || value.UserID == "" || value.AuthorizationRevision == "" {
		if value.TenantID != "" || value.UserID != "" || value.AuthorizationRevision != "" {
			return ErrInvalid
		}
	} else if !ValidTenantID(value.TenantID) || !ValidScopeIdentifier(value.UserID) || !ValidScopeIdentifier(value.AuthorizationRevision) {
		return ErrInvalid
	}
	if value.OriginDigest != "" && !ValidHexDigest(value.OriginDigest) {
		return ErrInvalid
	}
	return nil
}

func ValidHexDigest(value string) bool {
	if len(value) != 64 || strings.ToLower(value) != value {
		return false
	}
	decoded, err := hex.DecodeString(value)
	return err == nil && len(decoded) == 32
}
