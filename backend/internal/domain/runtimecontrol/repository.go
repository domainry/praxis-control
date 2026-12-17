package runtimecontrol

import (
	"crypto/sha256"
	"encoding/hex"
	"net/url"
	"strings"
)

type GitProvider string

const (
	GitProviderGitHub GitProvider = "github"
	GitProviderGitLab GitProvider = "gitlab"
	GitProviderGitea  GitProvider = "gitea"
	GitProviderPublic GitProvider = "public"
)

func (value GitProvider) Validate() error {
	switch value {
	case GitProviderGitHub, GitProviderGitLab, GitProviderGitea, GitProviderPublic:
		return nil
	default:
		return ErrInvalid
	}
}

type RepositoryAccess string

const (
	RepositoryReadOnly  RepositoryAccess = "read_only"
	RepositoryReadWrite RepositoryAccess = "read_write"
)

func (value RepositoryAccess) Validate() error {
	if value != RepositoryReadOnly && value != RepositoryReadWrite {
		return ErrInvalid
	}
	return nil
}

type GitProviderConnection struct {
	TenantID           string
	ConnectionID       string
	Provider           GitProvider
	UpstreamOrigin     string
	CredentialSecretID string
	CredentialGrantID  string
	Revision           string
	Active             bool
}

func (value GitProviderConnection) HasValidIdentity() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.ConnectionID) && value.Provider.Validate() == nil
}

func (value GitProviderConnection) Validate() error {
	parsed, err := url.Parse(value.UpstreamOrigin)
	if err != nil || !value.HasValidIdentity() || !(gitOriginURL{parsed: parsed}).IsCanonicalOrigin() || !validPolicyRevision(value.Revision) {
		return ErrInvalid
	}
	if value.Provider == GitProviderPublic {
		if value.CredentialSecretID != "" || value.CredentialGrantID != "" {
			return ErrInvalid
		}
	} else if !validIdentifier(value.CredentialSecretID) || !validIdentifier(value.CredentialGrantID) {
		return ErrInvalid
	}
	return nil
}

func NewGitProviderConnection(tenantID, connectionID string, provider GitProvider, upstreamOrigin, secretID, grantID string, active bool) (GitProviderConnection, error) {
	value := GitProviderConnection{
		TenantID: tenantID, ConnectionID: connectionID, Provider: provider, UpstreamOrigin: strings.TrimSpace(upstreamOrigin),
		CredentialSecretID: secretID, CredentialGrantID: grantID, Active: active,
	}
	value.Revision = repositoryRevision(string(provider), value.UpstreamOrigin, secretID, grantID)
	return value, value.Validate()
}

type RepositoryBinding struct {
	CredentialGrantID   string
	TenantID            string
	RepositoryBindingID string
	ConnectionID        string
	RepositoryPath      string
	DefaultBranch       string
	Access              RepositoryAccess
	Revision            string
	Active              bool
}

func (value RepositoryBinding) HasValidIdentity() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.RepositoryBindingID) && validIdentifier(value.ConnectionID)
}

func (value RepositoryBinding) HasValidRepositoryConfig() bool {
	return validRepositoryPath(value.RepositoryPath) && validOptionalText(value.DefaultBranch, 255) && value.Access.Validate() == nil
}

func (value RepositoryBinding) Validate() error {
	if (value.CredentialGrantID != "" && !validIdentifier(value.CredentialGrantID)) || !value.HasValidIdentity() || !value.HasValidRepositoryConfig() || !validPolicyRevision(value.Revision) {
		return ErrInvalid
	}
	return nil
}

// A grant authorizes one binding revision, never every repository on the connection.
func (value RepositoryBinding) MatchesCredentials(connection GitProviderConnection) bool {
	if value.TenantID != connection.TenantID || value.ConnectionID != connection.ConnectionID {
		return false
	}
	if connection.Provider == GitProviderPublic {
		return value.CredentialGrantID == ""
	}
	return validIdentifier(value.CredentialGrantID) && value.CredentialGrantID != connection.CredentialGrantID
}

func NewRepositoryBinding(tenantID, bindingID, connectionID, repositoryPath, defaultBranch string, access RepositoryAccess, active bool) (RepositoryBinding, error) {
	value := RepositoryBinding{
		TenantID: tenantID, RepositoryBindingID: bindingID, ConnectionID: connectionID,
		RepositoryPath: strings.Trim(strings.TrimSpace(repositoryPath), "/"), DefaultBranch: strings.TrimSpace(defaultBranch), Access: access, Active: active,
	}
	value.Revision = repositoryRevision(connectionID, value.RepositoryPath, value.DefaultBranch, string(access))
	return value, value.Validate()
}

type repositoryPath string

func (path repositoryPath) HasValidEnvelope() bool {
	return path != "" && len(path) <= 512 && string(path) == strings.Trim(string(path), "/")
}

func (path repositoryPath) HasTraversalOrEmptySegment() bool {
	return strings.Contains(string(path), "//") || strings.Contains(string(path), "/../") || path.HasRelativeBoundary()
}

func (path repositoryPath) HasRelativeBoundary() bool {
	return strings.HasPrefix(string(path), "../") || strings.HasSuffix(string(path), "/..")
}

type repositoryPathRune rune

func (character repositoryPathRune) IsAlpha() bool {
	return character.IsLowerAlpha() || character.IsUpperAlpha()
}

func (character repositoryPathRune) IsLowerAlpha() bool {
	return character >= 'a' && character <= 'z'
}

func (character repositoryPathRune) IsUpperAlpha() bool {
	return character >= 'A' && character <= 'Z'
}

func (character repositoryPathRune) IsDigit() bool {
	return character >= '0' && character <= '9'
}

func (character repositoryPathRune) IsPathPunctuation() bool {
	return character == '-' || character == '_' || character == '.'
}

func (character repositoryPathRune) IsAllowed() bool {
	return character.IsAlpha() || character.IsDigit() || character.IsPathPunctuation() || character == '/'
}

func validRepositoryPath(value string) bool {
	path := repositoryPath(value)
	if !path.HasValidEnvelope() || path.HasTraversalOrEmptySegment() {
		return false
	}
	for _, character := range value {
		if !repositoryPathRune(character).IsAllowed() {
			return false
		}
	}
	return true
}

func repositoryRevision(parts ...string) string {
	hash := sha256.New()
	for _, part := range parts {
		_, _ = hash.Write([]byte(part))
		_, _ = hash.Write([]byte{0})
	}
	return "sha256:" + hex.EncodeToString(hash.Sum(nil))
}

// Discovery is authorized before a secret grant ID exists. Bind it to the immutable destination.
func (value GitProviderConnection) DiscoveryRevision() string {
	return repositoryRevision("git_discovery", string(value.Provider), value.UpstreamOrigin, value.ConnectionID)
}
