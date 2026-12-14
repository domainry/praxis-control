package runtimecontrol

import (
	"errors"
	"net/http"

	"github.com/domainry/domainry-foundation/action"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/praxis-identity-sdk/serviceidentity"
)

func NewPermissionUsageRoutes(verifier *serviceidentity.Verifier, catalogTenant string) (http.Handler, error) {
	registry := action.NewRegistry()
	// Reuse the policy table that enforces each permission at the HTTP boundary.
	for _, definition := range PermissionDefinitions() {
		usage, err := permissionUsage(definition)
		if err != nil {
			return nil, err
		}
		if err := registry.Register(usage); err != nil {
			return nil, err
		}
	}
	if err := registry.Freeze(); err != nil {
		return nil, err
	}
	return serviceidentity.NewPermissionUsageHandler(verifier, registry, managementAudience, catalogTenant)
}

func permissionUsage(definition identitysdk.PermissionDefinition) (action.ActionDefinition, error) {
	for _, policy := range managementPolicyTemplates {
		if managementPermission(policy) == definition.PermissionKey {
			return serviceidentity.PermissionAction(PermissionSourceOwner(), definition, string(policy.Method), policy.PathPattern, string(policy.Method) != http.MethodGet), nil
		}
	}
	switch definition.PermissionKey {
	case PermissionWorkspaceRead:
		return serviceidentity.PermissionAction(PermissionSourceOwner(), definition, http.MethodGet, CodeBasePath+"/config", false), nil
	case PermissionWorkspaceManage:
		return serviceidentity.PermissionAction(PermissionSourceOwner(), definition, http.MethodPost, CodeBasePath+"/workspaces/command", true), nil
	case PermissionRuntimeExecute, PermissionGitRepositoryProxy:
		// These permissions are checked during Runtime audience exchange. The
		// exchange endpoint also enforces the authenticated Runtime holder.
		usage := serviceidentity.PermissionAction(PermissionSourceOwner(), definition, "", "", true)
		usage.HTTP = nil
		usage.Exposures = []action.Exposure{action.ExposureOps}
		usage.Authorization.PolicyKey = "runtime_audience_exchange"
		usage.NonHTTP = []action.NonHTTPBinding{{Kind: "runtime_audience", InvocationKey: definition.PermissionKey}}
		usage.IdempotencyDecision = "not_applicable"
		return usage, nil
	default:
		return action.ActionDefinition{}, errors.New("Control permission has no executable usage")
	}
}
