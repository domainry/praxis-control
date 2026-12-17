package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"strconv"
	"strings"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type EnvironmentManagementPrincipal = domain.EnvironmentManagementPrincipal
type EnvironmentMutation = domain.EnvironmentMutation

type EnvironmentBlueprintPolicyCapabilities interface {
	WorkspaceDiskLimit(string) (uint64, bool)
	AllowsCodingAgent(string, domain.CodingAgentMode) bool
}

type CreateEnvironmentBlueprintCapabilities interface {
	WorkspaceBindingForUser(context.Context, string, string, string) (domain.RepositoryBinding, error)
	CreateEnvironmentBlueprint(context.Context, domain.EnvironmentBlueprint, EnvironmentMutation) (domain.EnvironmentBlueprint, bool, error)
}

type CreateEnvironmentCapabilities interface {
	WorkspaceBindingForUser(context.Context, string, string, string) (domain.RepositoryBinding, error)
	EnvironmentBlueprint(context.Context, string, string, uint64) (domain.EnvironmentBlueprint, error)
	CreateEnvironment(context.Context, domain.Environment, EnvironmentMutation) (domain.Environment, bool, error)
}

type CreateEnvironmentBlueprintRequest = domain.CreateEnvironmentBlueprintRequest

func CreateEnvironmentBlueprint(
	ctx context.Context,
	capabilities CreateEnvironmentBlueprintCapabilities,
	policy EnvironmentBlueprintPolicyCapabilities,
	input CreateEnvironmentBlueprintRequest,
) (domain.EnvironmentBlueprint, bool, error) {
	if ctx == nil || capabilities == nil || policy == nil {
		return domain.EnvironmentBlueprint{}, false, domain.ErrInvalid
	}
	if !input.HasValidMutationEnvelope() {
		return domain.EnvironmentBlueprint{}, false, domain.ErrInvalid
	}
	binding, err := capabilities.WorkspaceBindingForUser(ctx, input.Principal.TenantID, input.Principal.UserID, strings.TrimSpace(input.RepositoryBindingID))
	if err != nil || !binding.Active {
		return domain.EnvironmentBlueprint{}, false, domain.ErrInvalid
	}
	workspaceDiskLimit, found := policy.WorkspaceDiskLimit(strings.TrimSpace(input.ExecutionProfile))
	if !found || input.WorkspaceDiskBytes == 0 || input.WorkspaceDiskBytes > workspaceDiskLimit {
		return domain.EnvironmentBlueprint{}, false, domain.ErrInvalid
	}
	if !policy.AllowsCodingAgent(strings.TrimSpace(input.CodingAgentProvider), input.CodingAgentMode) {
		return domain.EnvironmentBlueprint{}, false, domain.ErrInvalid
	}
	value, err := domain.NewEnvironmentBlueprint(
		input.Principal.TenantID,
		input.BlueprintID,
		input.Version,
		input.DisplayName,
		binding.RepositoryBindingID,
		binding.Revision,
		input.ExecutionProfile,
		input.WorkspaceDiskBytes,
		input.CodingAgentProvider,
		input.CodingAgentMode,
		input.RequestedModelID,
		input.Principal.UserID,
		true,
		input.OccurredAt,
	)
	if err != nil {
		return domain.EnvironmentBlueprint{}, false, domain.ErrInvalid
	}
	mutation := EnvironmentMutation{
		TenantID: input.Principal.TenantID, UserID: input.Principal.UserID, AuthorizationRevision: input.Principal.AuthorizationRevision,
		IdempotencyKey: input.IdempotencyKey,
		RequestDigest: environmentManagementDigest(
			"environment_blueprint.create", value.BlueprintID, strconv.FormatUint(value.Version, 10), value.DisplayName, value.RepositoryBindingID,
			value.RepositoryBindingRevision, value.ExecutionProfile, strconv.FormatUint(value.WorkspaceDiskBytes, 10),
			value.CodingAgentProvider, string(value.CodingAgentMode), value.RequestedModelID,
		),
		EventID: input.EventID, Operation: "environment_blueprint.created", ResourceID: value.BlueprintID,
		ResourceRevision: value.Revision, OccurredAt: input.OccurredAt.UTC(),
	}
	if mutation.Validate() != nil {
		return domain.EnvironmentBlueprint{}, false, domain.ErrInvalid
	}
	return capabilities.CreateEnvironmentBlueprint(ctx, value, mutation)
}

type CreateEnvironmentRequest = domain.CreateEnvironmentRequest

func CreateEnvironment(
	ctx context.Context,
	capabilities CreateEnvironmentCapabilities,
	policy EnvironmentBlueprintPolicyCapabilities,
	input CreateEnvironmentRequest,
) (domain.Environment, bool, error) {
	if ctx == nil || capabilities == nil || policy == nil {
		return domain.Environment{}, false, domain.ErrInvalid
	}
	if !input.HasValidMutationEnvelope() {
		return domain.Environment{}, false, domain.ErrInvalid
	}
	blueprint, err := capabilities.EnvironmentBlueprint(
		ctx, input.Principal.TenantID, strings.TrimSpace(input.BlueprintID), input.BlueprintVersion,
	)
	if err != nil || !blueprint.Active {
		return domain.Environment{}, false, domain.ErrInvalid
	}
	binding, err := capabilities.WorkspaceBindingForUser(ctx, input.Principal.TenantID, input.Principal.UserID, blueprint.RepositoryBindingID)
	if err != nil || !binding.Active || binding.Revision != blueprint.RepositoryBindingRevision {
		return domain.Environment{}, false, domain.ErrInvalid
	}
	workspaceDiskLimit, found := policy.WorkspaceDiskLimit(blueprint.ExecutionProfile)
	if !found || blueprint.WorkspaceDiskBytes > workspaceDiskLimit ||
		!policy.AllowsCodingAgent(blueprint.CodingAgentProvider, blueprint.CodingAgentMode) {
		return domain.Environment{}, false, domain.ErrInvalid
	}
	value, err := domain.NewEnvironment(
		input.Principal.TenantID,
		input.EnvironmentID,
		input.Principal.UserID,
		input.DisplayName,
		blueprint.BlueprintID,
		blueprint.Version,
		blueprint.Revision,
		true,
		input.OccurredAt,
	)
	if err != nil {
		return domain.Environment{}, false, domain.ErrInvalid
	}
	mutation := EnvironmentMutation{
		TenantID: input.Principal.TenantID, UserID: input.Principal.UserID, AuthorizationRevision: input.Principal.AuthorizationRevision,
		IdempotencyKey: input.IdempotencyKey,
		RequestDigest: environmentManagementDigest(
			"environment.create", value.EnvironmentID, value.DisplayName, value.BlueprintID,
			strconv.FormatUint(value.BlueprintVersion, 10), value.BlueprintRevision,
		),
		EventID: input.EventID, Operation: "environment.created", ResourceID: value.EnvironmentID,
		ResourceRevision: value.Revision, OccurredAt: input.OccurredAt.UTC(),
	}
	if mutation.Validate() != nil {
		return domain.Environment{}, false, domain.ErrInvalid
	}
	return capabilities.CreateEnvironment(ctx, value, mutation)
}

func environmentManagementDigest(parts ...string) string {
	hash := sha256.New()
	for _, part := range parts {
		_, _ = hash.Write([]byte(strconv.Itoa(len(part))))
		_, _ = hash.Write([]byte{':'})
		_, _ = hash.Write([]byte(part))
		_, _ = hash.Write([]byte{'\n'})
	}
	return "sha256:" + hex.EncodeToString(hash.Sum(nil))
}
