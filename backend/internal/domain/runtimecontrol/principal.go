package runtimecontrol

import (
	"fmt"
	"strings"
	"time"
)

const RuntimePrincipalAudience = "praxis-runtime"

type RuntimeIdentityBootstrap struct {
	IdentityEndpoint string
	BootstrapID      string
	BootstrapSecret  string
	Audience         string
	ExecutionProfile string
	ExpiresAt        time.Time
}

func (value RuntimeIdentityBootstrap) HasValidEndpoint() bool {
	return value.IdentityEndpoint != "" && len(value.IdentityEndpoint) <= 2<<10 && !strings.ContainsAny(value.IdentityEndpoint, "\x00\r\n")
}

func (value RuntimeIdentityBootstrap) HasValidBootstrapSecret() bool {
	return value.BootstrapSecret != "" && value.BootstrapSecret == strings.TrimSpace(value.BootstrapSecret) && value.HasSafeSecretChars()
}

func (value RuntimeIdentityBootstrap) HasSafeSecretChars() bool {
	return len(value.BootstrapSecret) <= 16<<10 && !strings.ContainsAny(value.BootstrapSecret, " \t\r\n")
}

func (value RuntimeIdentityBootstrap) HasValidScope() bool {
	return validIdentifier(value.BootstrapID) && value.Audience == RuntimePrincipalAudience && validIdentifier(value.ExecutionProfile)
}

func (value RuntimeIdentityBootstrap) IsUnexpiredAt(now time.Time) bool {
	return !value.ExpiresAt.IsZero() && value.ExpiresAt.UTC().After(now.UTC())
}

func (value RuntimeIdentityBootstrap) Validate(now time.Time) error {
	if !value.HasValidEndpoint() || !value.HasValidBootstrapSecret() || !value.HasValidScope() || !value.IsUnexpiredAt(now) {
		return ErrInvalid
	}
	return nil
}

func (value RuntimeIdentityBootstrap) String() string {
	return fmt.Sprintf("RuntimeIdentityBootstrap{identity_endpoint:%q, bootstrap_id:%q, bootstrap_secret:[redacted], audience:%q, execution_profile:%q, expires_at:%s}",
		value.IdentityEndpoint, value.BootstrapID, value.Audience, value.ExecutionProfile, value.ExpiresAt.UTC().Format(time.RFC3339))
}

func (value RuntimeIdentityBootstrap) GoString() string { return value.String() }

type RuntimeAssignment struct {
	Owner                    Owner
	Spec                     RuntimeSpec
	PrincipalFencingRevision string
}

func (value RuntimeAssignment) HasValidOwnerAndSpec() bool {
	return value.Owner.Validate() == nil && value.Spec.Validate() == nil && value.Owner.TenantID == value.Spec.TenantID
}

func (value RuntimeAssignment) Validate() error {
	if !value.HasValidOwnerAndSpec() || !validAuthorizationValue(value.PrincipalFencingRevision) {
		return ErrInvalid
	}
	return nil
}

type RuntimePrincipal struct {
	TenantID              string
	UserID                string
	RuntimeID             RuntimeID
	ExecutionProfile      string
	NodeID                NodeID
	ImageDigest           string
	Audience              string
	FencingRevision       string
	AuthorizationRevision string
	PublicKeyThumbprint   string
	ExpiresAt             time.Time
}

func (value RuntimePrincipal) HasValidIdentity() bool {
	return validIdentifier(value.TenantID) && validIdentifier(value.UserID) && value.RuntimeID.Validate() == nil
}

func (value RuntimePrincipal) HasValidRuntimeBinding() bool {
	return validIdentifier(value.ExecutionProfile) && value.NodeID.Validate() == nil &&
		(Image{Reference: "principal", Digest: value.ImageDigest}).Validate() == nil
}

func (value RuntimePrincipal) HasValidAuthorizations() bool {
	return validAuthorizationValue(value.FencingRevision) &&
		validAuthorizationValue(value.AuthorizationRevision) &&
		validAuthorizationValue(value.PublicKeyThumbprint)
}

func (value RuntimePrincipal) IsUnexpiredAt(now time.Time) bool {
	return !value.ExpiresAt.IsZero() && value.ExpiresAt.UTC().After(now)
}

func (value RuntimePrincipal) Validate(now time.Time) error {
	now = now.UTC()
	if !value.HasValidIdentity() || !value.HasValidRuntimeBinding() ||
		value.Audience != RuntimePrincipalAudience || !value.HasValidAuthorizations() || !value.IsUnexpiredAt(now) {
		return ErrInvalid
	}
	return nil
}

func (value RuntimeAssignment) MatchesPrincipalOwner(principal RuntimePrincipal) bool {
	return principal.TenantID == value.Owner.TenantID &&
		principal.UserID == value.Owner.UserID &&
		principal.ExecutionProfile == value.Owner.ExecutionProfile
}

func (value RuntimeAssignment) MatchesPrincipalRuntime(principal RuntimePrincipal) bool {
	return principal.RuntimeID == value.Spec.RuntimeID &&
		principal.NodeID == value.Spec.NodeID &&
		principal.ImageDigest == value.Spec.Image.Digest
}

func (value RuntimeAssignment) AcceptsPrincipal(principal RuntimePrincipal, now time.Time) error {
	if value.Validate() != nil || principal.Validate(now) != nil ||
		!value.MatchesPrincipalOwner(principal) || !value.MatchesPrincipalRuntime(principal) ||
		principal.FencingRevision != value.PrincipalFencingRevision {
		return ErrObservationDrift
	}
	return nil
}

type authorizationToken string

func (token authorizationToken) HasBoundedLength() bool {
	return token != "" && len(token) <= 256
}

func (token authorizationToken) HasCleanFormat() bool {
	return string(token) == strings.TrimSpace(string(token)) && !strings.ContainsAny(string(token), "\x00\r\n")
}

type RuntimePrincipalObservation struct {
	RuntimeID       RuntimeID
	OwnerKey        OwnerKey
	NodeID          NodeID
	FencingRevision uint64
	AccessToken     string
	Audience        string
}

func (value RuntimePrincipalObservation) HasValidRuntimeTarget() bool {
	return value.RuntimeID.Validate() == nil && value.OwnerKey.Validate() == nil && value.HasValidNodeAndFence()
}

func (value RuntimePrincipalObservation) HasValidNodeAndFence() bool {
	return value.NodeID != "" && value.NodeID.Validate() == nil && value.FencingRevision > 0
}

func (value RuntimePrincipalObservation) HasValidAccessToken() bool {
	return value.AccessToken != "" && value.AccessToken == strings.TrimSpace(value.AccessToken) && !strings.ContainsAny(value.AccessToken, " \t\r\n")
}

func (value RuntimePrincipalObservation) Validate() error {
	if !value.HasValidRuntimeTarget() || !value.HasValidAccessToken() || value.Audience != RuntimePrincipalAudience {
		return ErrInvalid
	}
	return nil
}

func validAuthorizationValue(value string) bool {
	token := authorizationToken(value)
	return token.HasBoundedLength() && token.HasCleanFormat()
}
