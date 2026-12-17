package runtimecontrol

import (
	"sort"
	"strconv"
)

type GitBindingImpact struct {
	ID       string `json:"id"`
	Path     string `json:"path"`
	Revision string `json:"revision"`
}
type GitEnvironmentImpact struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}
type GitImpact struct {
	Revision     string                 `json:"revision"`
	Active       bool                   `json:"active"`
	UpdatedAt    int64                  `json:"updated_at_ms"`
	Fingerprint  string                 `json:"fingerprint"`
	Bindings     []GitBindingImpact     `json:"bindings"`
	Environments []GitEnvironmentImpact `json:"environments"`
}

func (impact *GitImpact) Seal(tenant, id string) {
	sort.Slice(impact.Bindings, func(i, j int) bool { return impact.Bindings[i].ID < impact.Bindings[j].ID })
	sort.Slice(impact.Environments, func(i, j int) bool { return impact.Environments[i].ID < impact.Environments[j].ID })
	parts := []string{tenant, id, impact.Revision, strconv.FormatBool(impact.Active), strconv.FormatInt(impact.UpdatedAt, 10)}
	for _, b := range impact.Bindings {
		parts = append(parts, "binding", b.ID, b.Revision, b.Path)
	}
	for _, e := range impact.Environments {
		parts = append(parts, "environment", e.ID, e.Name)
	}
	impact.Fingerprint = repositoryRevision(parts...)
}

type GitBindingGrant struct {
	ID      string `json:"id"`
	GrantID string `json:"grant_id"`
}

type GitChange struct {
	ID          string            `json:"connection_id"`
	Action      string            `json:"action"`
	Fingerprint string            `json:"fingerprint"`
	Origin      string            `json:"upstream_origin,omitempty"`
	SecretID    string            `json:"credential_secret_id,omitempty"`
	GrantID     string            `json:"credential_grant_id,omitempty"`
	Grants      []GitBindingGrant `json:"grants,omitempty"`
}

func (change GitChange) Validate() error {
	if !validIdentifier(change.ID) || !validPolicyRevision(change.Fingerprint) {
		return ErrInvalid
	}
	switch change.Action {
	case "enable", "disable", "delete":
		if change.Origin != "" || change.hasCredentials() {
			return ErrInvalid
		}
	case "edit":
		if change.Origin == "" {
			return ErrInvalid
		}
		seen := map[string]bool{}
		grants := map[string]bool{change.GrantID: true}
		for _, g := range change.Grants {
			if !g.validIDs() || seen[g.ID] || grants[g.GrantID] {
				return ErrInvalid
			}
			seen[g.ID] = true
			grants[g.GrantID] = true
		}
	default:
		return ErrInvalid
	}
	return nil
}

func (change GitChange) Digest() string {
	parts := []string{change.ID, change.Action, change.Fingerprint, change.Origin, change.SecretID, change.GrantID}
	for _, g := range change.Grants {
		parts = append(parts, g.ID, g.GrantID)
	}
	return repositoryRevision(parts...)
}

func (change GitChange) Apply(current GitProviderConnection, impact GitImpact) (GitProviderConnection, error) {
	if change.Validate() != nil || current.Validate() != nil || change.ID != current.ConnectionID {
		return GitProviderConnection{}, ErrInvalid
	}
	if change.Fingerprint != impact.Fingerprint || impact.Revision != current.Revision || impact.Active != current.Active {
		return GitProviderConnection{}, ErrConflict
	}
	switch change.Action {
	case "edit":
		next, err := NewGitProviderConnection(current.TenantID, current.ConnectionID, current.Provider, change.Origin, change.SecretID, change.GrantID, current.Active)
		if err != nil {
			return GitProviderConnection{}, ErrInvalid
		}
		if current.Provider != GitProviderPublic {
			if len(change.Grants) != len(impact.Bindings) || current.CredentialGrantID == next.CredentialGrantID {
				return GitProviderConnection{}, ErrConflict
			}
			for i, b := range impact.Bindings {
				if change.Grants[i].ID != b.ID {
					return GitProviderConnection{}, ErrConflict
				}
			}
		} else if len(change.Grants) != 0 {
			return GitProviderConnection{}, ErrInvalid
		}
		return next, nil
	case "enable":
		current.Active = true
	case "disable", "delete":
		current.Active = false
	}
	return current, nil
}

func (change GitChange) hasCredentials() bool {
	return change.SecretID != "" || change.GrantID != "" || len(change.Grants) != 0
}

func (g GitBindingGrant) validIDs() bool { return validIdentifier(g.ID) && validIdentifier(g.GrantID) }
