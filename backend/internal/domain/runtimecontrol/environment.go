package runtimecontrol

import (
	"crypto/sha256"
	"encoding/hex"
	"strconv"
	"strings"
	"time"
)

type EnvironmentBlueprint struct {
	TenantID                  string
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

func NewEnvironmentBlueprint(
	tenantID string,
	blueprintID string,
	version uint64,
	displayName string,
	repositoryBindingID string,
	repositoryBindingRevision string,
	executionProfile string,
	workspaceDiskBytes uint64,
	codingAgentProvider string,
	codingAgentMode CodingAgentMode,
	requestedModelID string,
	createdByUserID string,
	active bool,
	now time.Time,
) (EnvironmentBlueprint, error) {
	value := EnvironmentBlueprint{
		TenantID:                  strings.TrimSpace(tenantID),
		BlueprintID:               strings.TrimSpace(blueprintID),
		Version:                   version,
		DisplayName:               strings.TrimSpace(displayName),
		RepositoryBindingID:       strings.TrimSpace(repositoryBindingID),
		RepositoryBindingRevision: strings.TrimSpace(repositoryBindingRevision),
		ExecutionProfile:          strings.TrimSpace(executionProfile),
		WorkspaceDiskBytes:        workspaceDiskBytes,
		CodingAgentProvider:       strings.TrimSpace(codingAgentProvider),
		CodingAgentMode:           codingAgentMode,
		RequestedModelID:          strings.TrimSpace(requestedModelID),
		Active:                    active,
		CreatedByUserID:           strings.TrimSpace(createdByUserID),
		CreatedAt:                 now.UTC(),
		UpdatedAt:                 now.UTC(),
	}
	value.Revision = value.expectedRevision()
	return value, value.Validate()
}

func (value EnvironmentBlueprint) HasValidIdentity() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.BlueprintID) && value.HasValidVersion()
}

func (value EnvironmentBlueprint) HasValidVersion() bool {
	return value.Version > 0 && value.Version <= uint64(1<<63-1)
}

func (value EnvironmentBlueprint) HasValidRepositoryBinding() bool {
	return validText(value.DisplayName, 1, 128) && validIdentifier(value.RepositoryBindingID) && validPolicyRevision(value.RepositoryBindingRevision)
}

func (value EnvironmentBlueprint) HasValidExecutionResources() bool {
	return validIdentifier(value.ExecutionProfile) && value.WorkspaceDiskBytes > 0 && value.WorkspaceDiskBytes <= uint64(MaxVolumeBytes)
}

func (value EnvironmentBlueprint) HasValidCodingAgentConfig() bool {
	return value.HasValidCodingAgentProvider() && value.CodingAgentMode.Validate() == nil && validOptionalText(value.RequestedModelID, 256)
}

func (value EnvironmentBlueprint) HasValidCodingAgentProvider() bool {
	return validIdentifier(value.CodingAgentProvider) && len(value.CodingAgentProvider) <= 128
}

func (value EnvironmentBlueprint) HasValidAuditMetadata() bool {
	return validPolicyRevision(value.Revision) && validIdentifier(value.CreatedByUserID) && value.HasValidTimestamps()
}

func (value EnvironmentBlueprint) HasValidTimestamps() bool {
	return !value.CreatedAt.IsZero() && !value.UpdatedAt.Before(value.CreatedAt)
}

func (value EnvironmentBlueprint) Validate() error {
	if !value.HasValidIdentity() || !value.HasValidRepositoryBinding() ||
		!value.HasValidExecutionResources() || !value.HasValidCodingAgentConfig() ||
		!value.HasValidAuditMetadata() {
		return ErrInvalid
	}
	if value.expectedRevision() != value.Revision {
		return ErrInvalid
	}
	return nil
}

func (value EnvironmentBlueprint) expectedRevision() string {
	return environmentRevision(
		value.BlueprintID,
		strconv.FormatUint(value.Version, 10),
		value.DisplayName,
		value.RepositoryBindingID,
		value.RepositoryBindingRevision,
		value.ExecutionProfile,
		strconv.FormatUint(value.WorkspaceDiskBytes, 10),
		value.CodingAgentProvider,
		string(value.CodingAgentMode),
		value.RequestedModelID,
		strconv.FormatBool(value.Active),
	)
}

type Environment struct {
	TenantID          string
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

func NewEnvironment(
	tenantID string,
	environmentID string,
	ownerUserID string,
	displayName string,
	blueprintID string,
	blueprintVersion uint64,
	blueprintRevision string,
	active bool,
	now time.Time,
) (Environment, error) {
	value := Environment{
		TenantID:          strings.TrimSpace(tenantID),
		EnvironmentID:     strings.TrimSpace(environmentID),
		OwnerUserID:       strings.TrimSpace(ownerUserID),
		DisplayName:       strings.TrimSpace(displayName),
		BlueprintID:       strings.TrimSpace(blueprintID),
		BlueprintVersion:  blueprintVersion,
		BlueprintRevision: strings.TrimSpace(blueprintRevision),
		Active:            active,
		CreatedAt:         now.UTC(),
		UpdatedAt:         now.UTC(),
	}
	value.Revision = value.expectedRevision()
	return value, value.Validate()
}

func (value Environment) HasValidIdentity() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.EnvironmentID) && validIdentifier(value.OwnerUserID)
}

func (value Environment) HasValidBlueprintReference() bool {
	return validText(value.DisplayName, 1, 128) && validIdentifier(value.BlueprintID) && value.BlueprintVersion > 0
}

func (value Environment) HasValidRevisions() bool {
	return validPolicyRevision(value.BlueprintRevision) && validPolicyRevision(value.Revision)
}

func (value Environment) HasValidTimestamps() bool {
	return !value.CreatedAt.IsZero() && !value.UpdatedAt.Before(value.CreatedAt)
}

func (value Environment) MatchesActiveBlueprint(blueprint EnvironmentBlueprint) bool {
	return value.Active && blueprint.Active && value.MatchesBlueprintIdentity(blueprint)
}

func (value Environment) MatchesBlueprintIdentity(blueprint EnvironmentBlueprint) bool {
	return value.BlueprintID == blueprint.BlueprintID &&
		value.BlueprintVersion == blueprint.Version &&
		value.BlueprintRevision == blueprint.Revision
}

func (value Environment) Validate() error {
	if !value.HasValidIdentity() || !value.HasValidBlueprintReference() ||
		!value.HasValidRevisions() || !value.HasValidTimestamps() {
		return ErrInvalid
	}
	if value.expectedRevision() != value.Revision {
		return ErrInvalid
	}
	return nil
}

func (value Environment) expectedRevision() string {
	return environmentRevision(
		value.EnvironmentID,
		value.OwnerUserID,
		value.DisplayName,
		value.BlueprintID,
		strconv.FormatUint(value.BlueprintVersion, 10),
		value.BlueprintRevision,
		strconv.FormatBool(value.Active),
	)
}

func environmentRevision(parts ...string) string {
	hash := sha256.New()
	for _, part := range parts {
		_, _ = hash.Write([]byte(strconv.Itoa(len(part))))
		_, _ = hash.Write([]byte{':'})
		_, _ = hash.Write([]byte(part))
		_, _ = hash.Write([]byte{'\n'})
	}
	return "sha256:" + hex.EncodeToString(hash.Sum(nil))
}
