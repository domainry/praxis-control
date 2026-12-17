package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"strconv"
	"strings"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type RepositoryManagementPrincipal = domain.RepositoryManagementPrincipal
type RepositoryMutation = domain.RepositoryMutation

type CreateGitConnectionCapabilities interface {
	CreateGitProviderConnection(context.Context, domain.GitProviderConnection, RepositoryMutation) (domain.GitProviderConnection, bool, error)
}

type CreateRepositoryBindingCapabilities interface {
	CreateRepositoryBinding(context.Context, domain.RepositoryBinding, RepositoryMutation) (domain.RepositoryBinding, bool, error)
}

type CreateGitConnectionRequest = domain.CreateGitConnectionRequest

func CreateGitConnection(
	ctx context.Context,
	capabilities CreateGitConnectionCapabilities,
	input CreateGitConnectionRequest,
) (domain.GitProviderConnection, bool, error) {
	if ctx == nil || capabilities == nil || !input.HasValidMutationEnvelope() {
		return domain.GitProviderConnection{}, false, domain.ErrInvalid
	}
	value, err := domain.NewGitProviderConnection(
		input.Principal.TenantID, strings.TrimSpace(input.ConnectionID), input.Provider, input.UpstreamOrigin,
		strings.TrimSpace(input.CredentialSecretID), strings.TrimSpace(input.CredentialGrantID), input.Active,
	)
	if err != nil {
		return domain.GitProviderConnection{}, false, domain.ErrInvalid
	}
	mutation := RepositoryMutation{
		TenantID: input.Principal.TenantID, UserID: input.Principal.UserID, AuthorizationRevision: input.Principal.AuthorizationRevision,
		IdempotencyKey: input.IdempotencyKey, RequestDigest: repositoryManagementDigest(
			"git_connection.create", value.ConnectionID, string(value.Provider), value.UpstreamOrigin,
			value.CredentialSecretID, value.CredentialGrantID, strconv.FormatBool(value.Active),
		),
		EventID: input.EventID, Operation: "git_connection.created", ResourceID: value.ConnectionID,
		ResourceRevision: value.Revision, OccurredAt: input.OccurredAt.UTC(),
	}
	if mutation.Validate() != nil {
		return domain.GitProviderConnection{}, false, domain.ErrInvalid
	}
	return capabilities.CreateGitProviderConnection(ctx, value, mutation)
}

type CreateRepositoryBindingRequest = domain.CreateRepositoryBindingRequest

func CreateRepositoryBindingResource(
	ctx context.Context,
	capabilities CreateRepositoryBindingCapabilities,
	input CreateRepositoryBindingRequest,
) (domain.RepositoryBinding, bool, error) {
	if ctx == nil || capabilities == nil || !input.HasValidMutationEnvelope() {
		return domain.RepositoryBinding{}, false, domain.ErrInvalid
	}
	value, err := domain.NewRepositoryBinding(
		input.Principal.TenantID, strings.TrimSpace(input.RepositoryBindingID), strings.TrimSpace(input.ConnectionID),
		input.RepositoryPath, input.DefaultBranch, input.Access, input.Active,
	)
	if err != nil {
		return domain.RepositoryBinding{}, false, domain.ErrInvalid
	}
	value.CredentialGrantID = input.CredentialGrantID
	if value.Validate() != nil || (input.CredentialGrantID != "" && input.BindingRevision != value.Revision) {
		return domain.RepositoryBinding{}, false, domain.ErrInvalid
	}
	mutation := RepositoryMutation{
		TenantID: input.Principal.TenantID, UserID: input.Principal.UserID, AuthorizationRevision: input.Principal.AuthorizationRevision,
		IdempotencyKey: input.IdempotencyKey, RequestDigest: repositoryManagementDigest(
			"repository_binding.create", value.CredentialGrantID, value.RepositoryBindingID, value.ConnectionID, value.RepositoryPath,
			value.DefaultBranch, string(value.Access), strconv.FormatBool(value.Active),
		),
		EventID: input.EventID, Operation: "repository_binding.created", ResourceID: value.RepositoryBindingID,
		ResourceRevision: value.Revision, OccurredAt: input.OccurredAt.UTC(),
	}
	if mutation.Validate() != nil {
		return domain.RepositoryBinding{}, false, domain.ErrInvalid
	}
	return capabilities.CreateRepositoryBinding(ctx, value, mutation)
}

func repositoryManagementDigest(parts ...string) string {
	hash := sha256.New()
	for _, part := range parts {
		_, _ = hash.Write([]byte(strconv.Itoa(len(part))))
		_, _ = hash.Write([]byte{':'})
		_, _ = hash.Write([]byte(part))
		_, _ = hash.Write([]byte{'\n'})
	}
	return "sha256:" + hex.EncodeToString(hash.Sum(nil))
}
