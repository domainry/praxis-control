package runtimecontrol

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"net"
	"net/http"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttp "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

const (
	ManagementBasePath                   = "/api/control-management/v1"
	PermissionControlResourceRead        = "code.control_resources.read"
	PermissionInfrastructureRead         = "code.infrastructure.read"
	PermissionRepositoryRead             = "code.repositories.read"
	PermissionRepositoryConnectionManage = "code.repository_connections.manage"
	PermissionRepositoryBindingManage    = "code.repository_bindings.manage"
	PermissionEnvironmentRead            = "code.environments.read"
	PermissionSessionRead                = "code.sessions.read"
	PermissionEnvironmentBlueprintManage = "code.environment_blueprints.manage"
	PermissionEnvironmentManage          = "code.environments.manage"
	PermissionRuntimeSnapshotManage      = "code.runtime_snapshots.manage"
	PermissionToolPolicyRead             = "code.tool_policy.read"
	PermissionToolPolicyManage           = "code.tool_policy.manage"
	managementAudience                   = "praxis-control"
	managementMinimumACR                 = "identity.authenticated"
	readRequestsPerMinute                = int64(120)
	writeRequestsPerMinute               = int64(30)
	maximumManagementBodyBytes           = int64(16 << 10)
	policyRuntimeList                    = "control.runtime.list"
	policyWorkspaceList                  = "control.workspace.list"
	policyInfrastructureStatusList       = "control.infrastructure_status.list"
	policyGitConnectionList              = "control.git_connection.list"
	policyRepositoryBindingList          = "control.repository_binding.list"
	policyReadRequest                    = "control.github.access"
	policyReview                         = "control.github.review"
	policyGovernance                     = "control.github.change"
	policyAccount                        = "control.github.account"
	policyAccountChange                  = "control.github.account_change"
	policyGitHubReadiness                = "control.github.readiness"
	policyGitHubSources                  = "control.github.sources"
	policyGitHubAudit                    = "control.github.audit"
	policyDashboard                      = "control.github.inventory"
	policyGitImpact                      = "control.git_connection.impact"
	policyRuntimeAction                  = "control.runtime.action"
	policyGitChange                      = "control.git_connection.change"
	policyGitStack                       = "control.git_repository.stack"
	policyGitSync                        = "control.git_connection.sync"
	policyGitDiscovery                   = "control.git_connection.discover"
	policyGitConnectionCreate            = "control.git_connection.create"
	policyRepositoryBindingCreate        = "control.repository_binding.create"
	policyEnvironmentBlueprintList       = "control.environment_blueprint.list"
	policyEnvironmentBlueprintCreate     = "control.environment_blueprint.create"
	policyEnvironmentList                = "control.environment.list"
	policyEnvironmentCreate              = "control.environment.create"
	policySessionLocatorList             = "control.session_locator.list"
	policyRuntimeSnapshotCreate          = "control.runtime_snapshot.create"
	policyToolPolicyRead                 = "control.tool_policy.read"
	policyToolPolicyUpdate               = "control.tool_policy.update"
)

type ManagementEndpointPolicy struct {
	protocol.ManagementEndpointSecurityPolicy
}

const myProjectRead = "control.project.mine"
const myProjectWrite = "control.project.apply"
const projectRead = "control.project.list"
const projectWrite = "control.project.change"

var managementPolicyTemplates = []ManagementEndpointPolicy{
	readManagementPolicy(myProjectRead, ManagementBasePath+"/my-projects", PermissionWorkspaceRead, "control.project.mine.v1", "control.project.viewed", stringSet()),
	mutationManagementPolicy(myProjectWrite, protocol.ManagementEndpointWrite, ManagementBasePath+"/my-projects", PermissionWorkspaceManage, "control.project.apply.v1", "control.project.applied", []protocol.ManagementFieldPolicy{
		managementEnumField("/action", "request", "request_upgrade", "request_cloud", "cleanup_space", "register_local", "register_remote", "remove_device", "cancel", "start", "tools"),
		managementField("/access", protocol.ManagementContentOpaqueID, 0, 16),
		managementField("/profile", protocol.ManagementContentOpaqueID, 0, 191),
		managementField("/environment", protocol.ManagementContentOpaqueID, 0, 191),
		managementField("/source", protocol.ManagementContentPlainText, 0, 191),
		managementField("/reason", protocol.ManagementContentPlainText, 1, 512),
		managementField("/revision", protocol.ManagementContentOpaqueID, 1, 20),
	}),
	readManagementPolicy(projectRead, ManagementBasePath+"/projects", PermissionRepositoryRead, "control.project.list.v1", "control.project.listed", stringSet()),
	mutationManagementPolicy(projectWrite, protocol.ManagementEndpointWrite, ManagementBasePath+"/projects", PermissionRepositoryBindingManage, "control.project.change.v1", "control.project.changed", []protocol.ManagementFieldPolicy{
		managementEnumField("/action", "grant_repository", "revoke_repository", "placement", "auto_placement", "register_node", "remove_node", "pause_node", "resume_node", "set_isolation_tier", "exit", "request", "request_upgrade", "cancel", "approve", "reject", "revoke"),
		managementField("/access", protocol.ManagementContentOpaqueID, 0, 16),
		managementField("/revision", protocol.ManagementContentOpaqueID, 1, 20),
		managementField("/reason", protocol.ManagementContentPlainText, 1, 512),

		managementField("/user", protocol.ManagementContentOpaqueID, 0, 191),
		managementField("/source", protocol.ManagementContentPlainText, 0, 191),
		managementField("/until", protocol.ManagementContentPlainText, 0, 40),
		managementField("/nodes/*/id", protocol.ManagementContentOpaqueID, 0, 191),
		managementField("/repos/*/access", protocol.ManagementContentOpaqueID, 0, 16),
		managementField("/repos/*/id", protocol.ManagementContentOpaqueID, 0, 191),
	}),
	readManagementPolicy(policyAccount, ManagementBasePath+"/github/account", PermissionRepositoryRead, "control.github.account.v1", "control.github.account_read", stringSet()),
	mutationManagementPolicy(policyAccountChange, protocol.ManagementEndpointWrite, ManagementBasePath+"/github/account", PermissionRepositoryRead, "control.github.account_change.v1", "control.github.account_changed", []protocol.ManagementFieldPolicy{
		managementEnumField("/action", "link", "unlink"),
		managementField("/revision", protocol.ManagementContentOpaqueID, 1, 20),
		managementField("/github_code", protocol.ManagementContentSecret, 0, 128),
		managementField("/github_verifier", protocol.ManagementContentSecret, 0, 43),
		managementField("/github_id", protocol.ManagementContentOpaqueID, 0, 20),
		managementField("/github_login", protocol.ManagementContentOpaqueID, 0, 100),
		managementField("/assurance", protocol.ManagementContentSecret, 1, 6),
		managementField("/challenge_provider", protocol.ManagementContentOpaqueID, 0, 191),
		managementField("/challenge_state", protocol.ManagementContentSecret, 0, 2048),
	}),
	mutationManagementPolicy(policyReadRequest, protocol.ManagementEndpointWrite, ManagementBasePath+"/github/access-requests", PermissionRepositoryRead, "control.github.access.v1", "control.github.requested", []protocol.ManagementFieldPolicy{
		managementField("/repository_id", protocol.ManagementContentOpaqueID, 1, 20),
		managementField("/subject", protocol.ManagementContentOpaqueID, 1, 191),
		managementField("/revision", protocol.ManagementContentOpaqueID, 1, 64),
		managementField("/reason", protocol.ManagementContentPlainText, 1, 512),
		managementEnumField("/action", "request-read", "cancel-read"),
	}),
	mutationManagementPolicy(policyReview, protocol.ManagementEndpointWrite, ManagementBasePath+"/github/reviews", PermissionRepositoryRead, "control.github.review.v1", "control.github.reviewed", []protocol.ManagementFieldPolicy{
		managementField("/repository_id", protocol.ManagementContentOpaqueID, 1, 20),
		managementField("/subject", protocol.ManagementContentOpaqueID, 1, 191),
		managementField("/revision", protocol.ManagementContentOpaqueID, 1, 64),
		managementField("/reason", protocol.ManagementContentPlainText, 1, 512),
		managementField("/github_code", protocol.ManagementContentSecret, 0, 128),
		managementField("/github_verifier", protocol.ManagementContentSecret, 0, 43),
		managementField("/assurance", protocol.ManagementContentSecret, 0, 6),
		managementField("/challenge_provider", protocol.ManagementContentOpaqueID, 0, 191),
		managementField("/challenge_state", protocol.ManagementContentSecret, 0, 2048),
		managementEnumField("/action", "review", "changes", "merge"),
	}),
	mutationManagementPolicy(policyGovernance, protocol.ManagementEndpointWrite, ManagementBasePath+"/github/changes", PermissionRepositoryConnectionManage, "control.github.change.v1", "control.github.changed", []protocol.ManagementFieldPolicy{
		managementField("/repository_id", protocol.ManagementContentOpaqueID, 1, 20),
		managementField("/subject", protocol.ManagementContentOpaqueID, 1, 191),
		managementField("/revision", protocol.ManagementContentOpaqueID, 1, 64),
		managementField("/reason", protocol.ManagementContentPlainText, 1, 512),
		managementField("/assurance", protocol.ManagementContentSecret, 0, 6),
		managementField("/challenge_provider", protocol.ManagementContentOpaqueID, 0, 191),
		managementField("/challenge_state", protocol.ManagementContentSecret, 0, 2048),
		managementEnumField("/action", "read", "rules", "team-read", "team-write", "member-read", "member-write", "revoke", "freeze", "unfreeze", "approve", "reject", "withdraw"),
	}),
	readManagementPolicy(policyGitHubReadiness, ManagementBasePath+"/github/readiness", PermissionRepositoryRead, "control.github.readiness.v1", "control.github.readiness_checked", stringSet("repository_id", "pull")),
	readManagementPolicy(policyGitHubSources, ManagementBasePath+"/github/sources", PermissionRepositoryConnectionManage, "control.github.sources.v1", "control.github.sources_checked", stringSet("repository_id", "member_id")),
	readManagementPolicy(policyGitHubAudit, ManagementBasePath+"/github/audit", PermissionRepositoryConnectionManage, "control.github.audit.v1", "control.github.audit_read", stringSet("repository_id", "before", "pull", "task")),
	readManagementPolicy(policyDashboard, ManagementBasePath+"/github/inventory", PermissionRepositoryRead, "control.github.inventory.v1", "control.github.inspected", stringSet("repository_id")),
	readManagementPolicy(policyGitImpact, ManagementBasePath+"/git-connections/impact", PermissionRepositoryConnectionManage,
		"control.git_connection.impact.v1", "control.git_connection.inspected", stringSet("connection_id")),
	mutationManagementPolicy(policyRuntimeAction, protocol.ManagementEndpointWrite, ManagementBasePath+"/runtimes/action", PermissionWorkspaceManage,
		"control.runtime.action.v1", "control.runtime.requested", []protocol.ManagementFieldPolicy{
			managementField("/runtime_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/execution_profile", protocol.ManagementContentOpaqueID, 1, 191),
			managementEnumField("/action", "start", "stop", "delete"),
		}),
	mutationManagementPolicy(policyGitChange, protocol.ManagementEndpointWrite, ManagementBasePath+"/git-connections/change", PermissionRepositoryConnectionManage,
		"control.git_connection.change.v1", "control.git_connection.changed", []protocol.ManagementFieldPolicy{
			managementField("/connection_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/fingerprint", protocol.ManagementContentOpaqueID, 1, 71),
			managementEnumField("/action", "enable", "disable", "delete", "edit"),
			{JSONPointer: "/upstream_origin", Kind: protocol.ManagementContentURL, MaximumBytes: 512, AllowedSchemes: []string{"https"}},
			managementField("/credential_secret_id", protocol.ManagementContentOpaqueID, 0, 191),
			managementField("/credential_grant_id", protocol.ManagementContentOpaqueID, 0, 191),
			managementField("/grants/*/id", protocol.ManagementContentOpaqueID, 0, 191),
			managementField("/grants/*/grant_id", protocol.ManagementContentOpaqueID, 0, 191),
		}),
	readManagementPolicy(
		policyRuntimeList, ManagementBasePath+"/runtimes", PermissionControlResourceRead, "control.runtime.list.v1", "control.runtime.listed",
		stringSet("page", "page_size", "sort", "direction", "state", "driver", "user_id", "execution_profile"),
	),
	readManagementPolicy(
		policyWorkspaceList, ManagementBasePath+"/workspaces", PermissionControlResourceRead, "control.workspace.list.v1", "control.workspace.listed",
		stringSet("page", "page_size", "sort", "direction", "state", "runtime_id", "user_id", "execution_profile"),
	),
	readManagementPolicy(
		policyInfrastructureStatusList, ManagementBasePath+"/infrastructure-status", PermissionInfrastructureRead,
		"control.infrastructure_status.list.v1", "control.infrastructure_status.listed",
		stringSet("page", "page_size", "sort", "direction", "driver", "user_id", "execution_profile"),
	),
	readManagementPolicy(
		policyGitConnectionList, ManagementBasePath+"/git-connections", PermissionRepositoryRead,
		"control.git_connection.list.v1", "control.git_connection.listed",
		stringSet("page", "page_size", "sort", "direction", "provider", "active"),
	),
	readManagementPolicy(
		policyRepositoryBindingList, ManagementBasePath+"/repository-bindings", PermissionRepositoryRead,
		"control.repository_binding.list.v1", "control.repository_binding.listed",
		stringSet("page", "page_size", "sort", "direction", "connection_id", "access", "active"),
	),
	readManagementPolicy(
		policyEnvironmentBlueprintList, ManagementBasePath+"/environment-blueprints", PermissionEnvironmentRead,
		"control.environment_blueprint.list.v1", "control.environment_blueprint.listed",
		stringSet("page", "page_size", "sort", "direction", "execution_profile", "coding_agent_provider", "active"),
	),
	readManagementPolicy(
		policyEnvironmentList, ManagementBasePath+"/environments", PermissionEnvironmentRead,
		"control.environment.list.v1", "control.environment.listed",
		stringSet("page", "page_size", "sort", "direction", "owner_user_id", "blueprint_id", "active"),
	),
	readManagementPolicy(
		policySessionLocatorList, ManagementBasePath+"/session-locator", PermissionSessionRead,
		"control.session_locator.list.v1", "control.session_locator.listed",
		stringSet("page", "page_size", "sort", "direction", "session_id", "workspace_id", "user_id"),
	),
	mutationManagementPolicy(
		policyGitStack, protocol.ManagementEndpointWrite, ManagementBasePath+"/git-repositories/stack", PermissionEnvironmentBlueprintManage,
		"control.git_repository.stack.v1", "control.git_repository.inspected", []protocol.ManagementFieldPolicy{
			managementField("/repository_binding_id", protocol.ManagementContentOpaqueID, 1, 191),
		},
	),
	mutationManagementPolicy(
		policyGitSync, protocol.ManagementEndpointWrite, ManagementBasePath+"/git-repositories/sync", PermissionRepositoryConnectionManage,
		"control.git_connection.sync.v1", "control.git_connection.synced", []protocol.ManagementFieldPolicy{
			managementField("/expected_secret", protocol.ManagementContentOpaqueID, 0, 191),
			managementField("/expected_grant", protocol.ManagementContentOpaqueID, 0, 191),
			managementField("/connection_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/revision", protocol.ManagementContentOpaqueID, 1, 191),
		},
	),
	mutationManagementPolicy(
		policyGitDiscovery, protocol.ManagementEndpointWrite, ManagementBasePath+"/git-repositories/discover", PermissionRepositoryConnectionManage,
		"control.git_connection.discover.v1", "control.git_connection.discovered", []protocol.ManagementFieldPolicy{
			managementEnumField("/provider", "github", "gitlab", "gitea"),
			managementURLField("/upstream_origin", "https"),
			managementField("/token", protocol.ManagementContentSecret, 1, 4096),
		},
	),
	mutationManagementPolicy(
		policyGitConnectionCreate, protocol.ManagementEndpointWrite, ManagementBasePath+"/git-connections", PermissionRepositoryConnectionManage,
		"control.git_connection.create.v1", "control.git_connection.created", []protocol.ManagementFieldPolicy{
			managementField("/connection_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementEnumField("/provider", "github", "gitlab", "gitea", "public"),
			managementURLField("/upstream_origin", "https"),
			managementField("/credential_secret_id", protocol.ManagementContentOpaqueID, 0, 191),
			managementField("/credential_grant_id", protocol.ManagementContentOpaqueID, 0, 191),
		},
	),
	mutationManagementPolicy(
		policyRepositoryBindingCreate, protocol.ManagementEndpointWrite, ManagementBasePath+"/repository-bindings", PermissionRepositoryBindingManage,
		"control.repository_binding.create.v1", "control.repository_binding.created", []protocol.ManagementFieldPolicy{
			managementField("/repository_binding_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/connection_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/credential_grant_id", protocol.ManagementContentOpaqueID, 0, 191),
			managementField("/binding_revision", protocol.ManagementContentOpaqueID, 0, 191),
			managementField("/repository_path", protocol.ManagementContentPlainText, 1, 512),
			managementField("/default_branch", protocol.ManagementContentPlainText, 0, 255),
			managementEnumField("/access", "read_only", "read_write"),
		},
	),
	mutationManagementPolicy(
		policyEnvironmentBlueprintCreate, protocol.ManagementEndpointWrite, ManagementBasePath+"/environment-blueprints", PermissionEnvironmentBlueprintManage,
		"control.environment_blueprint.create.v1", "control.environment_blueprint.created", []protocol.ManagementFieldPolicy{
			managementField("/blueprint_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/display_name", protocol.ManagementContentPlainText, 1, 128),
			managementField("/repository_binding_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/execution_profile", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/coding_agent_provider", protocol.ManagementContentOpaqueID, 1, 128),
			managementEnumField("/coding_agent_mode", string(domain.CodingAgentAuto), string(domain.CodingAgentApprove), string(domain.CodingAgentSmartApprove)),
			managementField("/requested_model_id", protocol.ManagementContentPlainText, 0, 256),
		},
	),
	mutationManagementPolicy(
		policyEnvironmentCreate, protocol.ManagementEndpointWrite, ManagementBasePath+"/environments", PermissionEnvironmentManage,
		"control.environment.create.v1", "control.environment.created", []protocol.ManagementFieldPolicy{
			managementField("/environment_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/display_name", protocol.ManagementContentPlainText, 1, 128),
			managementField("/blueprint_id", protocol.ManagementContentOpaqueID, 1, 191),
		},
	),
	mutationManagementPolicy(
		policyRuntimeSnapshotCreate, protocol.ManagementEndpointAction, ManagementBasePath+"/runtime-snapshots", PermissionRuntimeSnapshotManage,
		"control.runtime_snapshot.create.v1", "control.runtime_snapshot.requested", []protocol.ManagementFieldPolicy{
			managementField("/command_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/runtime_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementField("/snapshot_id", protocol.ManagementContentOpaqueID, 1, 191),
		},
	),
	readManagementPolicy(
		policyToolPolicyRead, ManagementBasePath+"/tool-policy", PermissionToolPolicyRead, "control.tool_policy.read.v1", "control.tool_policy.read",
		stringSet(),
	),
	mutationManagementPolicy(
		policyToolPolicyUpdate, protocol.ManagementEndpointWrite, ManagementBasePath+"/tool-policy", PermissionToolPolicyManage,
		"control.tool_policy.update.v1", "control.tool_policy.updated", []protocol.ManagementFieldPolicy{
			managementEnumField("/default_action", string(domain.ToolPolicyDeny), string(domain.ToolPolicyRequireApproval)),
			managementField("/rules/*/rule_id", protocol.ManagementContentOpaqueID, 1, 191),
			managementEnumField("/rules/*/origin", string(domain.ToolOriginExternalCodingAgent), string(domain.ToolOriginRuntimeTool)),
			managementEnumField("/rules/*/capability",
				string(domain.ToolCapabilityWorkspaceRead), string(domain.ToolCapabilityWorkspaceChange), string(domain.ToolCapabilityProcessExecution),
				string(domain.ToolCapabilityNetworkAccess), string(domain.ToolCapabilityIntegrationCall), string(domain.ToolCapabilityExternalAgentAction), string(domain.ToolCapabilityUnknown),
			),
			managementField("/rules/*/provider", protocol.ManagementContentOpaqueID, 0, 191),
			managementEnumField("/rules/*/action", string(domain.ToolPolicyAllow), string(domain.ToolPolicyDeny), string(domain.ToolPolicyRequireApproval)),
		},
	),
}

func readManagementPolicy(id, path, permission, dtoPolicyID, successEvent string, allowedQuery map[string]struct{}) ManagementEndpointPolicy {
	resource, action := splitManagementPermission(permission)
	return ManagementEndpointPolicy{
		ManagementEndpointSecurityPolicy: protocol.ManagementEndpointSecurityPolicy{
			ContractVersion: protocol.ManagementEndpointSecurityContractVersion, ID: id, Kind: protocol.ManagementEndpointRead,
			Method: protocol.ManagementMethodGet, PathPattern: path, Audience: managementAudience,
			ExactPermission:        protocol.ManagementPermission{Resource: resource, Action: action},
			Assurance:              protocol.ManagementAssurancePolicy{MinimumACR: managementMinimumACR},
			CredentialMode:         protocol.ManagementCredentialBearerOnly,
			CORS:                   protocol.ManagementCORSPolicy{Mode: protocol.ManagementCORSExactOrigins},
			CSRF:                   protocol.ManagementCSRFNotApplicableBearerOnly,
			AllowedQueryParameters: sortedStringSet(allowedQuery),
			Body:                   protocol.ManagementBodyPolicy{DTOPolicyID: dtoPolicyID},
			Idempotency:            protocol.ManagementIdempotencyNotApplicable,
			RateLimit:              protocol.ManagementRateLimitPolicy{MaximumRequests: uint64(readRequestsPerMinute), WindowSeconds: 60},
			Audit:                  protocol.ManagementAuditPolicy{SuccessEvent: successEvent, RejectionEvent: "control.management.rejected"},
		},
	}
}

func mutationManagementPolicy(
	id string,
	kind protocol.ManagementEndpointKind,
	path string,
	permission string,
	dtoPolicyID string,
	successEvent string,
	fields []protocol.ManagementFieldPolicy,
) ManagementEndpointPolicy {
	resource, action := splitManagementPermission(permission)
	contentType := "application/json"
	bodyLimit := uint64(maximumManagementBodyBytes)
	if id == policyGitChange {
		bodyLimit = 2 << 20
	}
	return ManagementEndpointPolicy{
		ManagementEndpointSecurityPolicy: protocol.ManagementEndpointSecurityPolicy{
			ContractVersion: protocol.ManagementEndpointSecurityContractVersion, ID: id, Kind: kind,
			Method: protocol.ManagementMethodPost, PathPattern: path, Audience: managementAudience,
			ExactPermission:        protocol.ManagementPermission{Resource: resource, Action: action},
			Assurance:              protocol.ManagementAssurancePolicy{MinimumACR: managementMinimumACR, ReauthorizationRequired: true},
			CredentialMode:         protocol.ManagementCredentialBearerOnly,
			CORS:                   protocol.ManagementCORSPolicy{Mode: protocol.ManagementCORSExactOrigins, RequireOrigin: true},
			CSRF:                   protocol.ManagementCSRFNotApplicableBearerOnly,
			AllowedQueryParameters: []string{},
			Body: protocol.ManagementBodyPolicy{
				MaximumBytes: bodyLimit, ContentType: &contentType, StrictJSON: true, DTOPolicyID: dtoPolicyID, Fields: fields,
			},
			Idempotency: protocol.ManagementIdempotencyRequired,
			RateLimit:   protocol.ManagementRateLimitPolicy{MaximumRequests: uint64(writeRequestsPerMinute), WindowSeconds: 60},
			Audit:       protocol.ManagementAuditPolicy{SuccessEvent: successEvent, RejectionEvent: "control.management.rejected"},
		},
	}
}

func managementField(pointer string, kind protocol.ManagementContentKind, minimum, maximum uint64) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{JSONPointer: pointer, Kind: kind, Required: minimum > 0, MinimumBytes: minimum, MaximumBytes: maximum}
}

func managementEnumField(pointer string, values ...string) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{JSONPointer: pointer, Kind: protocol.ManagementContentEnum, Required: true, MinimumBytes: 1, MaximumBytes: 191, AllowedValues: values}
}

func managementURLField(pointer string, schemes ...string) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{JSONPointer: pointer, Kind: protocol.ManagementContentURL, Required: true, MinimumBytes: 1, MaximumBytes: 512, AllowedSchemes: schemes}
}

func splitManagementPermission(permission string) (string, string) {
	separator := strings.LastIndexByte(permission, '.')
	if separator <= 0 || separator == len(permission)-1 {
		return "", ""
	}
	return permission[:separator], permission[separator+1:]
}

func managementPermission(policy ManagementEndpointPolicy) string {
	return policy.ExactPermission.Resource + "." + policy.ExactPermission.Action
}

type ManagementRateLimitRequest = domain.ManagementRateLimitRequest
type ManagementRateLimitDecision = domain.ManagementRateLimitDecision
type SecurityEvent = domain.ManagementSecurityEvent

type ManagementRateLimiterCapabilities interface {
	AllowManagementRequest(context.Context, domain.ManagementRateLimitRequest) (domain.ManagementRateLimitDecision, error)
}

type SecurityEventRecorder interface {
	RecordManagementSecurityEvent(context.Context, domain.ManagementSecurityEvent) error
}

type ManagementApplication interface {
	ListRuntimes(context.Context, domain.RuntimeManagementQuery) (domain.RuntimeManagementPage, error)
	ListWorkspaces(context.Context, domain.WorkspaceManagementQuery) (domain.WorkspaceManagementPage, error)
	ListInfrastructureStatus(context.Context, domain.InfrastructureStatusQuery, bool, time.Time) (domain.InfrastructureStatusPage, error)
	ListGitConnections(context.Context, domain.GitConnectionManagementQuery) (domain.GitConnectionManagementPage, error)
	ListRepositoryBindings(context.Context, domain.RepositoryBindingManagementQuery) (domain.RepositoryBindingManagementPage, error)
	ListEnvironmentBlueprints(context.Context, domain.EnvironmentBlueprintManagementQuery) (domain.EnvironmentBlueprintManagementPage, error)
	ListEnvironments(context.Context, domain.EnvironmentManagementQuery) (domain.EnvironmentManagementPage, error)
	ListSessionLocators(context.Context, domain.SessionLocatorQuery) (domain.SessionLocatorPage, error)
	CreateGitConnection(context.Context, domain.CreateGitConnectionRequest) (domain.GitProviderConnection, bool, error)
	CreateRepositoryBinding(context.Context, domain.CreateRepositoryBindingRequest) (domain.RepositoryBinding, bool, error)
	CreateEnvironmentBlueprint(context.Context, domain.CreateEnvironmentBlueprintRequest) (domain.EnvironmentBlueprint, bool, error)
	CreateEnvironment(context.Context, domain.CreateEnvironmentRequest) (domain.Environment, bool, error)
	GetManagedToolPolicy(context.Context, string, time.Time) (domain.ToolPolicy, error)
	PutManagedToolPolicy(context.Context, domain.PutManagedToolPolicyInput, time.Time) (domain.ToolPolicy, bool, error)
}

type Clock interface{ Now() time.Time }

type githubCommand func(context.Context, string, string, string, gov.Command) (gov.Event, error)
type Config struct {
	GitHubAccounts           GitHubAccounts
	GitHubAssurance          identitysdk.ActionAssurance
	GitHubChallenges         GitHubChallengeStore
	GitHubCommand            githubCommand
	ApplyRuntimeAction       runtimeActionFunc
	StackBinding             stackLoader
	GitLifecycle             GitLifecycle
	GitHubReadiness          func(context.Context, string, string, int64, int64) (any, error)
	GitHubSources            func(context.Context, string, string, int64, int64) (any, error)
	GitHubAudit              func(context.Context, string, string, gov.AuditQuery) (gov.AuditPage, error)
	Projects                 domain.ProjectStore
	ProjectTools             func(context.Context, string, string, string) (map[string]string, error)
	GitHubDashboard          func(context.Context, string, string, int64, bool) (any, error)
	GitDiscovery             discoveryLoader
	AllowedOrigins           []string
	Development              bool
	RuntimeGatewayConfigured bool
	Clock                    Clock
	RequestSnapshot          func(context.Context, domain.SnapshotRequestPrincipal, protocol.CreateRuntimeSnapshotRequest, time.Time) (protocol.SnapshotCommandAccepted, error)
}

type managementHandler struct {
	gitHubAccounts           GitHubAccounts
	gitHubAssurance          identitysdk.ActionAssurance
	gitHubChallenges         GitHubChallengeStore
	gitHubCommand            githubCommand
	applyRuntimeAction       runtimeActionFunc
	stackBinding             stackLoader
	gitLifecycle             GitLifecycle
	discoveryTransport       http.RoundTripper
	gitHubReadiness          func(context.Context, string, string, int64, int64) (any, error)
	gitHubSources            func(context.Context, string, string, int64, int64) (any, error)
	gitHubAudit              func(context.Context, string, string, gov.AuditQuery) (gov.AuditPage, error)
	projects                 domain.ProjectStore
	projectTools             func(context.Context, string, string, string) (map[string]string, error)
	gitHubDashboard          func(context.Context, string, string, int64, bool) (any, error)
	gitDiscovery             discoveryLoader
	transport                http.Handler
	authentication           *identityhttp.Middleware
	application              ManagementApplication
	rateLimiter              ManagementRateLimiterCapabilities
	securityEvents           SecurityEventRecorder
	clock                    Clock
	runtimeGatewayConfigured bool
	requestSnapshot          func(context.Context, domain.SnapshotRequestPrincipal, protocol.CreateRuntimeSnapshotRequest, time.Time) (protocol.SnapshotCommandAccepted, error)
	policiesByID             map[string]ManagementEndpointPolicy
	policies                 []ManagementEndpointPolicy
}

func NewManagementHandler(
	config Config,
	authenticator identitysdk.PrincipalAuthenticator,
	authorization identitysdk.Authorization,
	application ManagementApplication,
	rateLimiter ManagementRateLimiterCapabilities,
	securityEvents SecurityEventRecorder,
) (http.Handler, error) {
	if authenticator == nil || authorization == nil || application == nil || rateLimiter == nil || securityEvents == nil || config.RequestSnapshot == nil {
		return nil, errors.New("control management dependencies are required")
	}
	origins, err := parseAllowedOrigins(config.AllowedOrigins, config.Development)
	if err != nil {
		return nil, err
	}
	policies, err := buildManagementEndpointPolicies(sortedStringSet(origins))
	if err != nil {
		return nil, err
	}
	clock := config.Clock
	if clock == nil {
		clock = systemClock{}
	}
	handler := &managementHandler{
		gitHubAccounts:     config.GitHubAccounts,
		gitHubAssurance:    config.GitHubAssurance,
		gitHubChallenges:   config.GitHubChallenges,
		gitLifecycle:       config.GitLifecycle,
		applyRuntimeAction: config.ApplyRuntimeAction,
		stackBinding:       config.StackBinding,
		gitDiscovery:       config.GitDiscovery,
		gitHubReadiness:    config.GitHubReadiness,
		gitHubSources:      config.GitHubSources,
		gitHubAudit:        config.GitHubAudit,
		projects:           config.Projects, projectTools: config.ProjectTools,
		gitHubDashboard: config.GitHubDashboard,
		gitHubCommand:   config.GitHubCommand,
		application:     application, rateLimiter: rateLimiter, securityEvents: securityEvents,
		clock: clock, runtimeGatewayConfigured: config.RuntimeGatewayConfigured,
		requestSnapshot: config.RequestSnapshot,
		policiesByID:    map[string]ManagementEndpointPolicy{}, policies: policies,
	}
	handler.authentication, err = identityhttp.New(
		authenticator,
		identityhttp.WithAuthorization(authorization),
		identityhttp.WithErrorWriter(handler.identityError),
	)
	if err != nil {
		return nil, err
	}
	if err := handler.register(); err != nil {
		return nil, err
	}
	return handler, nil
}

func buildManagementEndpointPolicies(origins []string) ([]ManagementEndpointPolicy, error) {
	policies := make([]ManagementEndpointPolicy, len(managementPolicyTemplates))
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(managementPolicyTemplates))
	for index, template := range managementPolicyTemplates {
		policy := template
		policy.CORS.AllowedOrigins = append([]string(nil), origins...)
		policy.AllowedQueryParameters = append([]string(nil), template.AllowedQueryParameters...)
		policy.Body.Fields = cloneManagementFields(template.Body.Fields)
		policies[index] = policy
		securityPolicies[index] = policy.ManagementEndpointSecurityPolicy
	}
	if err := (protocol.ManagementSecurityAPISchema{Policies: securityPolicies}).Validate(); err != nil {
		return nil, errors.New("control management endpoint policy is invalid")
	}
	return policies, nil
}

func (handler *managementHandler) register() error {
	if len(handler.policies) != len(managementPolicyTemplates) {
		return errors.New("control management endpoint policy registry is incomplete")
	}
	for _, policy := range handler.policies {
		if !strings.HasPrefix(policy.PathPattern, ManagementBasePath+"/") || policy.Audience != managementAudience {
			return errors.New("control management endpoint ownership is invalid")
		}
		if _, exists := handler.policiesByID[policy.ID]; exists {
			return errors.New("control management endpoint policy is duplicated")
		}
		handler.policiesByID[policy.ID] = policy
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(handler.policies))
	for index, policy := range handler.policies {
		securityPolicies[index] = policy.ManagementEndpointSecurityPolicy
	}
	registry, err := managementhttp.New(managementhttp.Config{
		Policies: securityPolicies,
		Observe:  handler.observeTransportRejection,
		Principal: func(ctx context.Context) managementhttp.PrincipalFacts {
			principal, ok := identitysdk.PrincipalFromContext(ctx)
			if !ok {
				return managementhttp.PrincipalFacts{}
			}
			return managementhttp.PrincipalFacts{
				TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
			}
		},
	})
	if err != nil {
		return err
	}
	endpoints := []struct {
		policyID string
		handler  http.Handler
	}{
		{policyRuntimeList, http.HandlerFunc(handler.listRuntimes)},
		{policyWorkspaceList, http.HandlerFunc(handler.listWorkspaces)},
		{policyInfrastructureStatusList, http.HandlerFunc(handler.listInfrastructureStatus)},
		{policyGitConnectionList, http.HandlerFunc(handler.listGitConnections)},
		{policyRepositoryBindingList, http.HandlerFunc(handler.listRepositoryBindings)},
		{policyEnvironmentBlueprintList, http.HandlerFunc(handler.listEnvironmentBlueprints)},
		{policyEnvironmentList, http.HandlerFunc(handler.listEnvironments)},
		{policySessionLocatorList, http.HandlerFunc(handler.listSessionLocator)},
		{policyRuntimeAction, http.HandlerFunc(handler.runtimeAction)},
		{policyGitChange, http.HandlerFunc(handler.changeGitConnection)},
		{policyGitImpact, http.HandlerFunc(handler.gitConnectionImpact)},
		{policyGitHubReadiness, http.HandlerFunc(handler.githubReadiness)},
		{policyGitHubSources, http.HandlerFunc(handler.githubSources)},
		{policyGitHubAudit, http.HandlerFunc(handler.githubAudit)},
		{myProjectRead, http.HandlerFunc(handler.projectsHTTP)}, {myProjectWrite, http.HandlerFunc(handler.projectsHTTP)},
		{projectRead, http.HandlerFunc(handler.projectsHTTP)}, {projectWrite, http.HandlerFunc(handler.projectsHTTP)},
		{policyDashboard, http.HandlerFunc(handler.githubInventory)},
		{policyAccount, http.HandlerFunc(handler.githubAccount)},
		{policyAccountChange, http.HandlerFunc(handler.githubAccount)},
		{policyGovernance, handler.githubChange(policyGovernance)},
		{policyReadRequest, handler.githubChange(policyReadRequest)},
		{policyReview, handler.githubChange(policyReview)},
		{policyGitStack, http.HandlerFunc(handler.repositoryStack)},
		{policyGitSync, http.HandlerFunc(handler.discoverGitRepositories)},
		{policyGitDiscovery, http.HandlerFunc(handler.discoverGitRepositories)},
		{policyGitConnectionCreate, http.HandlerFunc(handler.createGitConnection)},
		{policyRepositoryBindingCreate, http.HandlerFunc(handler.createRepositoryBinding)},
		{policyEnvironmentBlueprintCreate, http.HandlerFunc(handler.createEnvironmentBlueprint)},
		{policyEnvironmentCreate, http.HandlerFunc(handler.createEnvironment)},
		{policyRuntimeSnapshotCreate, http.HandlerFunc(handler.createRuntimeSnapshot)},
		{policyToolPolicyRead, http.HandlerFunc(handler.getToolPolicy)},
		{policyToolPolicyUpdate, http.HandlerFunc(handler.putToolPolicy)},
	}
	for _, endpoint := range endpoints {
		policy, exists := handler.policiesByID[endpoint.policyID]
		if !exists {
			return errors.New("control management endpoint policy is missing")
		}
		if err := handler.registerEndpoint(registry, policy, endpoint.handler); err != nil {
			return err
		}
	}
	handler.transport, err = registry.Handler()
	return err
}

func unknownManagementPolicy() ManagementEndpointPolicy {
	return ManagementEndpointPolicy{ManagementEndpointSecurityPolicy: protocol.ManagementEndpointSecurityPolicy{ID: "control.unknown"}}
}

type createRuntimeSnapshotRequest struct {
	CommandID  string `json:"command_id"`
	RuntimeID  string `json:"runtime_id"`
	SnapshotID string `json:"snapshot_id"`
}

type createRuntimeSnapshotResponse struct {
	CommandID      protocol.CommandID      `json:"command_id"`
	RuntimeID      protocol.RuntimeID      `json:"runtime_id"`
	SnapshotID     protocol.SnapshotID     `json:"snapshot_id"`
	ObservedStatus protocol.SnapshotStatus `json:"observed_status"`
}

func (handler *managementHandler) createRuntimeSnapshot(response http.ResponseWriter, request *http.Request) {
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	policy := handler.policiesByID[policyRuntimeSnapshotCreate]
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	var input createRuntimeSnapshotRequest
	if managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input) != nil ||
		strings.TrimSpace(request.Header.Get("Idempotency-Key")) != input.CommandID {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "request_body_invalid")
		return
	}
	accepted, err := handler.requestSnapshot(request.Context(), domain.SnapshotRequestPrincipal{
		TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
	}, protocol.CreateRuntimeSnapshotRequest{
		CommandID: protocol.CommandID(input.CommandID), RuntimeID: protocol.RuntimeID(input.RuntimeID), SnapshotID: protocol.SnapshotID(input.SnapshotID),
	}, handler.clock.Now().UTC())
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrInvalid):
			handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "snapshot_invalid")
		case errors.Is(err, domain.ErrNotFound):
			handler.reject(response, request, policy, http.StatusNotFound, "not_found", "runtime_not_found")
		case errors.Is(err, domain.ErrConflict):
			handler.reject(response, request, policy, http.StatusConflict, "conflict", "snapshot_conflict")
		default:
			writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		}
		return
	}
	writeJSON(response, http.StatusAccepted, createRuntimeSnapshotResponse{
		CommandID: accepted.CommandID, RuntimeID: accepted.RuntimeID, SnapshotID: accepted.SnapshotID,
		ObservedStatus: accepted.ObservedStatus,
	})
}

func (handler *managementHandler) registerEndpoint(registry *managementhttp.Registry, policy ManagementEndpointPolicy, endpoint http.Handler) error {
	endpoint = handler.requireManagementPermission(policy, endpoint)
	if policy.Assurance.ReauthorizationRequired {
		endpoint = handler.authentication.RequireReauthorization(identitysdk.AccessRequest{
			ObjectKey: policy.ExactPermission.Resource,
			Action:    policy.ExactPermission.Action,
		}, func(r *http.Request) identitysdk.ResourceFacts {
			principal, ok := identitysdk.PrincipalFromContext(r.Context())
			if !ok || !principal.Known {
				return nil
			}
			facts := identitysdk.ResourceFacts{"tenant_id": principal.TenantID, "user_id": principal.UserID, "authorization_revision": principal.AuthorizationRevision, "endpoint_policy": policy.ID}
			if policy.ID == policyRuntimeAction || policy.ID == myProjectRead || policy.ID == myProjectWrite {
				facts["owner_user_id"] = principal.UserID
			}
			return facts
		}, endpoint)
	}
	endpoint = handler.authentication.RequirePasswordChanged(endpoint)
	endpoint = handler.authentication.Authenticate(endpoint)
	return registry.Handle(policy.ID, endpoint)
}

func (handler *managementHandler) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	handler.transport.ServeHTTP(response, request)
}

func (handler *managementHandler) listRuntimes(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyRuntimeList]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	query, err := parseRuntimeQuery(request.URL.Query(), principal.TenantID)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "query_invalid")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	page, err := handler.application.ListRuntimes(request.Context(), query)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	items := make([]runtimeResponse, len(page.Items))
	for index, item := range page.Items {
		items[index] = runtimeResponseFrom(item)
	}
	writeJSON(response, http.StatusOK, pageResponse[runtimeResponse]{Items: items, Page: page.Page.Number, PageSize: page.Page.Size, Total: page.Total})
}

func (handler *managementHandler) listWorkspaces(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyWorkspaceList]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	query, err := parseWorkspaceQuery(request.URL.Query(), principal.TenantID)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "query_invalid")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	page, err := handler.application.ListWorkspaces(request.Context(), query)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	items := make([]workspaceResponse, len(page.Items))
	for index, item := range page.Items {
		items[index] = workspaceResponseFrom(item)
	}
	writeJSON(response, http.StatusOK, pageResponse[workspaceResponse]{Items: items, Page: page.Page.Number, PageSize: page.Page.Size, Total: page.Total})
}

type infrastructureStatusResponse struct {
	RuntimeID                  string `json:"runtime_id"`
	UserID                     string `json:"user_id"`
	ExecutionProfile           string `json:"execution_profile"`
	Driver                     string `json:"driver"`
	RuntimeState               string `json:"runtime_state"`
	NodeState                  string `json:"node_state"`
	NodeLastSeenAtMilliseconds int64  `json:"node_last_seen_at_ms,omitempty"`
	ConnectionMode             string `json:"connection_mode"`
	Readiness                  string `json:"readiness"`
	Reason                     string `json:"reason"`
	UpdatedAtMilliseconds      int64  `json:"updated_at_ms"`
}

func (handler *managementHandler) listInfrastructureStatus(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyInfrastructureStatusList]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	query, err := parseInfrastructureStatusQuery(request.URL.Query(), principal.TenantID)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "query_invalid")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	page, err := handler.application.ListInfrastructureStatus(
		request.Context(), query, handler.runtimeGatewayConfigured, handler.clock.Now().UTC(),
	)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	items := make([]infrastructureStatusResponse, len(page.Items))
	for index, item := range page.Items {
		nodeLastSeenAt := int64(0)
		if !item.NodeLastSeenAt.IsZero() {
			nodeLastSeenAt = item.NodeLastSeenAt.UnixMilli()
		}
		items[index] = infrastructureStatusResponse{
			RuntimeID: string(item.RuntimeID), UserID: item.UserID, ExecutionProfile: item.ExecutionProfile,
			Driver: string(item.Driver), RuntimeState: string(item.RuntimeState), NodeState: string(item.NodeState),
			NodeLastSeenAtMilliseconds: nodeLastSeenAt, ConnectionMode: string(item.ConnectionMode),
			Readiness: string(item.Readiness), Reason: string(item.Reason), UpdatedAtMilliseconds: item.UpdatedAt.UnixMilli(),
		}
	}
	writeJSON(response, http.StatusOK, pageResponse[infrastructureStatusResponse]{Items: items, Page: page.Page.Number, PageSize: page.Page.Size, Total: page.Total})
}

type gitConnectionManagementResponse struct {
	ConnectionID          string `json:"connection_id"`
	Provider              string `json:"provider"`
	UpstreamOrigin        string `json:"upstream_origin"`
	CredentialConfigured  bool   `json:"credential_configured"`
	Revision              string `json:"revision"`
	Active                bool   `json:"active"`
	CreatedAtMilliseconds int64  `json:"created_at_ms"`
	UpdatedAtMilliseconds int64  `json:"updated_at_ms"`
}

func (handler *managementHandler) listGitConnections(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyGitConnectionList]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	query, err := parseGitConnectionQuery(request.URL.Query(), principal.TenantID)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "query_invalid")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	page, err := handler.application.ListGitConnections(request.Context(), query)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	items := make([]gitConnectionManagementResponse, len(page.Items))
	for index, item := range page.Items {
		items[index] = gitConnectionManagementResponse{
			ConnectionID: item.ConnectionID, Provider: string(item.Provider), UpstreamOrigin: item.UpstreamOrigin,
			CredentialConfigured: item.CredentialConfigured, Revision: item.Revision, Active: item.Active,
			CreatedAtMilliseconds: item.CreatedAt.UnixMilli(), UpdatedAtMilliseconds: item.UpdatedAt.UnixMilli(),
		}
	}
	writeJSON(response, http.StatusOK, pageResponse[gitConnectionManagementResponse]{Items: items, Page: page.Page.Number, PageSize: page.Page.Size, Total: page.Total})
}

type repositoryBindingManagementResponse struct {
	RepositoryBindingID   string `json:"repository_binding_id"`
	ConnectionID          string `json:"connection_id"`
	RepositoryPath        string `json:"repository_path"`
	DefaultBranch         string `json:"default_branch"`
	Access                string `json:"access"`
	Revision              string `json:"revision"`
	Active                bool   `json:"active"`
	CreatedAtMilliseconds int64  `json:"created_at_ms"`
	UpdatedAtMilliseconds int64  `json:"updated_at_ms"`
}

func (handler *managementHandler) listRepositoryBindings(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyRepositoryBindingList]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	query, err := parseRepositoryBindingQuery(request.URL.Query(), principal.TenantID)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "query_invalid")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	if !principal.HasPermission(PermissionRepositoryConnectionManage) || principal.AccessBundle == nil || !hasTenantWideDataScope(*principal.AccessBundle, PermissionRepositoryConnectionManage) {
		query.ViewerID = principal.UserID
	}
	page, err := handler.application.ListRepositoryBindings(request.Context(), query)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	items := make([]repositoryBindingManagementResponse, len(page.Items))
	for index, item := range page.Items {
		items[index] = repositoryBindingManagementResponse{
			RepositoryBindingID: item.RepositoryBindingID, ConnectionID: item.ConnectionID, RepositoryPath: item.RepositoryPath,
			DefaultBranch: item.DefaultBranch, Access: string(item.Access), Revision: item.Revision, Active: item.Active,
			CreatedAtMilliseconds: item.CreatedAt.UnixMilli(), UpdatedAtMilliseconds: item.UpdatedAt.UnixMilli(),
		}
	}
	writeJSON(response, http.StatusOK, pageResponse[repositoryBindingManagementResponse]{Items: items, Page: page.Page.Number, PageSize: page.Page.Size, Total: page.Total})
}

type environmentBlueprintManagementResponse struct {
	BlueprintID               string `json:"blueprint_id"`
	Version                   uint64 `json:"version"`
	DisplayName               string `json:"display_name"`
	RepositoryBindingID       string `json:"repository_binding_id"`
	RepositoryBindingRevision string `json:"repository_binding_revision"`
	ExecutionProfile          string `json:"execution_profile"`
	WorkspaceDiskBytes        uint64 `json:"workspace_disk_bytes"`
	CodingAgentProvider       string `json:"coding_agent_provider"`
	CodingAgentMode           string `json:"coding_agent_mode"`
	RequestedModelID          string `json:"requested_model_id"`
	Revision                  string `json:"revision"`
	Active                    bool   `json:"active"`
	CreatedByUserID           string `json:"created_by_user_id"`
	CreatedAtMilliseconds     int64  `json:"created_at_ms"`
	UpdatedAtMilliseconds     int64  `json:"updated_at_ms"`
}

func environmentBlueprintResponseFrom(value domain.EnvironmentBlueprintManagementItem) environmentBlueprintManagementResponse {
	return environmentBlueprintManagementResponse{
		BlueprintID: value.BlueprintID, Version: value.Version, DisplayName: value.DisplayName,
		RepositoryBindingID: value.RepositoryBindingID, RepositoryBindingRevision: value.RepositoryBindingRevision,
		ExecutionProfile: value.ExecutionProfile, WorkspaceDiskBytes: value.WorkspaceDiskBytes,
		CodingAgentProvider: value.CodingAgentProvider, CodingAgentMode: string(value.CodingAgentMode), RequestedModelID: value.RequestedModelID,
		Revision: value.Revision, Active: value.Active, CreatedByUserID: value.CreatedByUserID,
		CreatedAtMilliseconds: value.CreatedAt.UnixMilli(), UpdatedAtMilliseconds: value.UpdatedAt.UnixMilli(),
	}
}

func (handler *managementHandler) listEnvironmentBlueprints(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyEnvironmentBlueprintList]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	query, err := parseEnvironmentBlueprintQuery(request.URL.Query(), principal.TenantID)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "query_invalid")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	page, err := handler.application.ListEnvironmentBlueprints(request.Context(), query)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	items := make([]environmentBlueprintManagementResponse, len(page.Items))
	for index, item := range page.Items {
		items[index] = environmentBlueprintResponseFrom(item)
	}
	writeJSON(response, http.StatusOK, pageResponse[environmentBlueprintManagementResponse]{Items: items, Page: page.Page.Number, PageSize: page.Page.Size, Total: page.Total})
}

type environmentManagementResponse struct {
	EnvironmentID         string `json:"environment_id"`
	OwnerUserID           string `json:"owner_user_id"`
	DisplayName           string `json:"display_name"`
	BlueprintID           string `json:"blueprint_id"`
	BlueprintVersion      uint64 `json:"blueprint_version"`
	BlueprintRevision     string `json:"blueprint_revision"`
	Revision              string `json:"revision"`
	Active                bool   `json:"active"`
	CreatedAtMilliseconds int64  `json:"created_at_ms"`
	UpdatedAtMilliseconds int64  `json:"updated_at_ms"`
}

func environmentResponseFrom(value domain.EnvironmentManagementItem) environmentManagementResponse {
	return environmentManagementResponse{
		EnvironmentID: value.EnvironmentID, OwnerUserID: value.OwnerUserID, DisplayName: value.DisplayName,
		BlueprintID: value.BlueprintID, BlueprintVersion: value.BlueprintVersion, BlueprintRevision: value.BlueprintRevision,
		Revision: value.Revision, Active: value.Active,
		CreatedAtMilliseconds: value.CreatedAt.UnixMilli(), UpdatedAtMilliseconds: value.UpdatedAt.UnixMilli(),
	}
}

func (handler *managementHandler) listEnvironments(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyEnvironmentList]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	query, err := parseEnvironmentQuery(request.URL.Query(), principal.TenantID)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "query_invalid")
		return
	}
	if query.OwnerUserID == "" {
		query.OwnerUserID = principal.UserID
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	page, err := handler.application.ListEnvironments(request.Context(), query)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	items := make([]environmentManagementResponse, len(page.Items))
	for index, item := range page.Items {
		items[index] = environmentResponseFrom(item)
	}
	writeJSON(response, http.StatusOK, pageResponse[environmentManagementResponse]{Items: items, Page: page.Page.Number, PageSize: page.Page.Size, Total: page.Total})
}

type sessionLocatorResponse struct {
	SessionID                   string `json:"session_id"`
	WorkspaceID                 string `json:"workspace_id"`
	UserID                      string `json:"user_id"`
	FirstObservedAtMilliseconds int64  `json:"first_observed_at_ms"`
	LastObservedAtMilliseconds  int64  `json:"last_observed_at_ms"`
}

func (handler *managementHandler) listSessionLocator(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policySessionLocatorList]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	input, err := parseSessionLocatorQuery(request.URL.Query(), principal.TenantID)
	if err != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "query_invalid")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	page, err := handler.application.ListSessionLocators(request.Context(), input)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	items := make([]sessionLocatorResponse, len(page.Items))
	for index, item := range page.Items {
		items[index] = sessionLocatorResponse{
			SessionID: item.SessionID, WorkspaceID: string(item.WorkspaceID), UserID: item.UserID,
			FirstObservedAtMilliseconds: item.FirstObservedAt.UnixMilli(), LastObservedAtMilliseconds: item.LastObservedAt.UnixMilli(),
		}
	}
	writeJSON(response, http.StatusOK, pageResponse[sessionLocatorResponse]{Items: items, Page: page.Page.Number, PageSize: page.Page.Size, Total: page.Total})
}

type createGitConnectionRequest struct {
	ConnectionID       string `json:"connection_id"`
	Provider           string `json:"provider"`
	UpstreamOrigin     string `json:"upstream_origin"`
	CredentialSecretID string `json:"credential_secret_id"`
	CredentialGrantID  string `json:"credential_grant_id"`
	Active             bool   `json:"active"`
}

type gitConnectionResponse struct {
	ConnectionID         string `json:"connection_id"`
	Provider             string `json:"provider"`
	UpstreamOrigin       string `json:"upstream_origin"`
	CredentialConfigured bool   `json:"credential_configured"`
	Revision             string `json:"revision"`
	Active               bool   `json:"active"`
}

func (handler *managementHandler) createGitConnection(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyGitConnectionCreate]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	var input createGitConnectionRequest
	if managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input) != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "request_body_invalid")
		return
	}
	eventID, ok := randomManagementEventID()
	if !ok {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	value, replayed, err := handler.application.CreateGitConnection(request.Context(), domain.CreateGitConnectionRequest{
		Principal: domain.RepositoryManagementPrincipal{
			TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
		},
		ConnectionID: input.ConnectionID, Provider: domain.GitProvider(input.Provider), UpstreamOrigin: input.UpstreamOrigin,
		CredentialSecretID: input.CredentialSecretID, CredentialGrantID: input.CredentialGrantID, Active: input.Active,
		IdempotencyKey: strings.TrimSpace(request.Header.Get("Idempotency-Key")), EventID: eventID, OccurredAt: handler.clock.Now().UTC(),
	})
	if err != nil {
		handler.writeManagementMutationError(response, request, policy, err)
		return
	}
	if replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	status := http.StatusCreated
	if replayed {
		status = http.StatusOK
	}
	writeJSON(response, status, gitConnectionResponse{
		ConnectionID: value.ConnectionID, Provider: string(value.Provider), UpstreamOrigin: value.UpstreamOrigin,
		CredentialConfigured: value.CredentialSecretID != "", Revision: value.Revision, Active: value.Active,
	})
}

type createRepositoryBindingRequest struct {
	CredentialGrantID   string `json:"credential_grant_id"`
	BindingRevision     string `json:"binding_revision"`
	RepositoryBindingID string `json:"repository_binding_id"`
	ConnectionID        string `json:"connection_id"`
	RepositoryPath      string `json:"repository_path"`
	DefaultBranch       string `json:"default_branch"`
	Access              string `json:"access"`
	Active              bool   `json:"active"`
}

type repositoryBindingResponse struct {
	RepositoryBindingID string `json:"repository_binding_id"`
	ConnectionID        string `json:"connection_id"`
	RepositoryPath      string `json:"repository_path"`
	DefaultBranch       string `json:"default_branch"`
	Access              string `json:"access"`
	Revision            string `json:"revision"`
	Active              bool   `json:"active"`
}

func (handler *managementHandler) createRepositoryBinding(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyRepositoryBindingCreate]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	var input createRepositoryBindingRequest
	if managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input) != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "request_body_invalid")
		return
	}
	eventID, ok := randomManagementEventID()
	if !ok {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	value, replayed, err := handler.application.CreateRepositoryBinding(request.Context(), domain.CreateRepositoryBindingRequest{
		Principal: domain.RepositoryManagementPrincipal{
			TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
		},
		CredentialGrantID: input.CredentialGrantID, BindingRevision: input.BindingRevision, RepositoryBindingID: input.RepositoryBindingID, ConnectionID: input.ConnectionID, RepositoryPath: input.RepositoryPath,
		DefaultBranch: input.DefaultBranch, Access: domain.RepositoryAccess(input.Access), Active: input.Active,
		IdempotencyKey: strings.TrimSpace(request.Header.Get("Idempotency-Key")), EventID: eventID, OccurredAt: handler.clock.Now().UTC(),
	})
	if err != nil {
		handler.writeManagementMutationError(response, request, policy, err)
		return
	}
	if replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	status := http.StatusCreated
	if replayed {
		status = http.StatusOK
	}
	writeJSON(response, status, repositoryBindingResponse{
		RepositoryBindingID: value.RepositoryBindingID, ConnectionID: value.ConnectionID, RepositoryPath: value.RepositoryPath,
		DefaultBranch: value.DefaultBranch, Access: string(value.Access), Revision: value.Revision, Active: value.Active,
	})
}

type createEnvironmentBlueprintRequest struct {
	BlueprintID         string `json:"blueprint_id"`
	Version             uint64 `json:"version"`
	DisplayName         string `json:"display_name"`
	RepositoryBindingID string `json:"repository_binding_id"`
	ExecutionProfile    string `json:"execution_profile"`
	WorkspaceDiskBytes  uint64 `json:"workspace_disk_bytes"`
	CodingAgentProvider string `json:"coding_agent_provider"`
	CodingAgentMode     string `json:"coding_agent_mode"`
	RequestedModelID    string `json:"requested_model_id"`
}

func (handler *managementHandler) createEnvironmentBlueprint(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyEnvironmentBlueprintCreate]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	var input createEnvironmentBlueprintRequest
	if managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input) != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "request_body_invalid")
		return
	}
	eventID, ok := randomManagementEventID()
	if !ok {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	value, replayed, err := handler.application.CreateEnvironmentBlueprint(
		request.Context(), domain.CreateEnvironmentBlueprintRequest{
			Principal: domain.EnvironmentManagementPrincipal{
				TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
			},
			BlueprintID: input.BlueprintID, Version: input.Version, DisplayName: input.DisplayName,
			RepositoryBindingID: input.RepositoryBindingID, ExecutionProfile: input.ExecutionProfile,
			WorkspaceDiskBytes: input.WorkspaceDiskBytes, CodingAgentProvider: input.CodingAgentProvider,
			CodingAgentMode: domain.CodingAgentMode(input.CodingAgentMode), RequestedModelID: input.RequestedModelID,
			IdempotencyKey: strings.TrimSpace(request.Header.Get("Idempotency-Key")), EventID: eventID, OccurredAt: handler.clock.Now().UTC(),
		},
	)
	if err != nil {
		handler.writeManagementMutationError(response, request, policy, err)
		return
	}
	if replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	status := http.StatusCreated
	if replayed {
		status = http.StatusOK
	}
	writeJSON(response, status, environmentBlueprintManagementResponse{
		BlueprintID: value.BlueprintID, Version: value.Version, DisplayName: value.DisplayName,
		RepositoryBindingID: value.RepositoryBindingID, RepositoryBindingRevision: value.RepositoryBindingRevision,
		ExecutionProfile: value.ExecutionProfile, WorkspaceDiskBytes: value.WorkspaceDiskBytes,
		CodingAgentProvider: value.CodingAgentProvider, CodingAgentMode: string(value.CodingAgentMode), RequestedModelID: value.RequestedModelID,
		Revision: value.Revision, Active: value.Active, CreatedByUserID: value.CreatedByUserID,
		CreatedAtMilliseconds: value.CreatedAt.UnixMilli(), UpdatedAtMilliseconds: value.UpdatedAt.UnixMilli(),
	})
}

type createEnvironmentRequest struct {
	EnvironmentID    string `json:"environment_id"`
	DisplayName      string `json:"display_name"`
	BlueprintID      string `json:"blueprint_id"`
	BlueprintVersion uint64 `json:"blueprint_version"`
}

func (handler *managementHandler) createEnvironment(response http.ResponseWriter, request *http.Request) {
	policy := handler.policiesByID[policyEnvironmentCreate]
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	if !ok {
		handler.reject(response, request, policy, http.StatusUnauthorized, "unauthorized", "principal_missing")
		return
	}
	if !handler.allowRate(response, request, policy, principal) {
		return
	}
	var input createEnvironmentRequest
	if managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input) != nil {
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "request_body_invalid")
		return
	}
	eventID, ok := randomManagementEventID()
	if !ok {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	value, replayed, err := handler.application.CreateEnvironment(
		request.Context(), domain.CreateEnvironmentRequest{
			Principal: domain.EnvironmentManagementPrincipal{
				TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
			},
			EnvironmentID: input.EnvironmentID, DisplayName: input.DisplayName,
			BlueprintID: input.BlueprintID, BlueprintVersion: input.BlueprintVersion,
			IdempotencyKey: strings.TrimSpace(request.Header.Get("Idempotency-Key")), EventID: eventID, OccurredAt: handler.clock.Now().UTC(),
		},
	)
	if err != nil {
		handler.writeManagementMutationError(response, request, policy, err)
		return
	}
	if replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	status := http.StatusCreated
	if replayed {
		status = http.StatusOK
	}
	writeJSON(response, status, environmentManagementResponse{
		EnvironmentID: value.EnvironmentID, OwnerUserID: value.OwnerUserID, DisplayName: value.DisplayName,
		BlueprintID: value.BlueprintID, BlueprintVersion: value.BlueprintVersion, BlueprintRevision: value.BlueprintRevision,
		Revision: value.Revision, Active: value.Active,
		CreatedAtMilliseconds: value.CreatedAt.UnixMilli(), UpdatedAtMilliseconds: value.UpdatedAt.UnixMilli(),
	})
}

func (handler *managementHandler) writeManagementMutationError(
	response http.ResponseWriter,
	request *http.Request,
	policy ManagementEndpointPolicy,
	err error,
) {
	switch {
	case errors.Is(err, domain.ErrInvalid):
		handler.reject(response, request, policy, http.StatusBadRequest, "invalid_request", "resource_invalid")
	case errors.Is(err, domain.ErrConflict), errors.Is(err, domain.ErrIdempotencyConflict):
		handler.reject(response, request, policy, http.StatusConflict, "conflict", "resource_conflict")
	default:
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
	}
}

func randomManagementEventID() (string, bool) {
	value := make([]byte, sha256.Size)
	if _, err := rand.Read(value); err != nil {
		return "", false
	}
	return hex.EncodeToString(value), true
}

func (handler *managementHandler) requireManagementPermission(policy ManagementEndpointPolicy, next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		permission := managementPermission(policy)
		principal, ok := identitysdk.PrincipalFromContext(request.Context())
		if !ok || principal.AccessBundle == nil || principal.AccessBundle.Validate(handler.clock.Now().UTC()) != nil || !principal.HasPermission(permission) ||
			!hasManagementScope(*principal.AccessBundle, permission, policy.ID == policyRuntimeAction || policy.ID == myProjectRead || policy.ID == myProjectWrite) {
			handler.reject(response, request, policy, http.StatusForbidden, "forbidden", "tenant_wide_scope_required")
			return
		}
		next.ServeHTTP(response, request)
	})
}

func hasTenantWideDataScope(bundle identitysdk.AccessBundle, permission string) bool {
	return hasManagementScope(bundle, permission, false)
}

// Runtime actions resolve the owner from the authenticated principal, never from the payload.
func hasManagementScope(bundle identitysdk.AccessBundle, permission string, allowOwner bool) bool {
	separator := strings.LastIndexByte(permission, '.')
	if separator <= 0 || separator == len(permission)-1 {
		return false
	}
	resource, action := permission[:separator], permission[separator+1:]
	allowed := false
	for _, policy := range bundle.DataPolicies {
		if string(policy.Resource) != resource || string(policy.Action) != action {
			continue
		}
		if policy.Effect == identitysdk.EffectDeny {
			return false
		}
		if policy.Effect != identitysdk.EffectAllow {
			continue
		}
		for _, scope := range policy.DataScopes {
			if scope == identitysdk.DataScopeAll || (allowOwner && scope == identitysdk.DataScopeOwner) {
				allowed = true
			}
		}
	}
	return allowed
}

func (handler *managementHandler) allowRate(response http.ResponseWriter, request *http.Request, policy ManagementEndpointPolicy, principal identitysdk.Principal) bool {
	decision, err := handler.rateLimiter.AllowManagementRequest(request.Context(), ManagementRateLimitRequest{
		TenantID: principal.TenantID, UserID: principal.UserID, PolicyID: policy.ID,
		Limit: int64(policy.RateLimit.MaximumRequests), Window: time.Duration(policy.RateLimit.WindowSeconds) * time.Second, Now: handler.clock.Now().UTC(),
	})
	if err != nil {
		handler.reject(response, request, policy, http.StatusServiceUnavailable, "rate_limit_unavailable", "rate_limit_unavailable")
		return false
	}
	if !decision.Allowed {
		seconds := int64((decision.RetryAfter + time.Second - 1) / time.Second)
		if seconds < 1 {
			seconds = 1
		}
		response.Header().Set("Retry-After", strconv.FormatInt(seconds, 10))
		handler.reject(response, request, policy, http.StatusTooManyRequests, "rate_limited", "rate_limited")
		return false
	}
	return true
}

func (handler *managementHandler) identityError(response http.ResponseWriter, request *http.Request, status int, _ string) {
	if status >= http.StatusInternalServerError {
		status = http.StatusServiceUnavailable
	}
	code := "unauthorized"
	if status == http.StatusForbidden {
		code = "forbidden"
	} else if status == http.StatusServiceUnavailable {
		code = "identity_unavailable"
	}
	policy := unknownManagementPolicy()
	if transportPolicy, ok := managementhttp.PolicyFromContext(request.Context()); ok {
		if known, exists := handler.policiesByID[transportPolicy.ID]; exists {
			policy = known
		}
	}
	handler.reject(response, request, policy, status, code, "authentication_failed")
}

func (handler *managementHandler) observeTransportRejection(event managementhttp.RejectionEvent) {
	eventID, ok := randomManagementEventID()
	if !ok {
		return
	}
	method, err := domain.ParseManagementMethod(string(event.Method))
	if err != nil {
		return
	}
	securityEvent := SecurityEvent{
		EventID: eventID, TenantID: event.Principal.TenantID, UserID: event.Principal.UserID,
		AuthorizationRevision: event.Principal.AuthorizationRevision, PolicyID: event.PolicyID,
		Method: method, Reason: event.Reason, OriginDigest: event.OriginDigest, OccurredAt: handler.clock.Now().UTC(),
	}
	ctx, cancel := context.WithTimeout(context.Background(), 500*time.Millisecond)
	defer cancel()
	_ = handler.securityEvents.RecordManagementSecurityEvent(ctx, securityEvent)
}

func (handler *managementHandler) reject(response http.ResponseWriter, request *http.Request, policy ManagementEndpointPolicy, status int, code, reason string) {
	if status == http.StatusUnauthorized {
		response.Header().Set("WWW-Authenticate", "Bearer")
	}
	handler.recordSecurityEvent(request, policy, reason)
	writeError(response, status, code)
}

func (handler *managementHandler) recordSecurityEvent(request *http.Request, policy ManagementEndpointPolicy, reason string) {
	now := handler.clock.Now().UTC()
	method, err := domain.ParseManagementMethod(request.Method)
	if err != nil {
		return
	}
	random := make([]byte, sha256.Size)
	if _, err := rand.Read(random); err != nil {
		return
	}
	event := SecurityEvent{EventID: hex.EncodeToString(random), PolicyID: policy.ID, Method: method, Reason: reason, OccurredAt: now}
	if origin := request.Header.Get("Origin"); origin != "" {
		digest := sha256.Sum256([]byte(origin))
		event.OriginDigest = hex.EncodeToString(digest[:])
	}
	if principal, ok := identitysdk.PrincipalFromContext(request.Context()); ok {
		event.TenantID, event.UserID, event.AuthorizationRevision = principal.TenantID, principal.UserID, principal.AuthorizationRevision
	}
	ctx, cancel := context.WithTimeout(context.WithoutCancel(request.Context()), 500*time.Millisecond)
	defer cancel()
	_ = handler.securityEvents.RecordManagementSecurityEvent(ctx, event)
}

func parseRuntimeQuery(values url.Values, tenantID string) (domain.RuntimeManagementQuery, error) {
	page, sortValue, err := parsePageAndSort(values, "updated_at")
	if err != nil {
		return domain.RuntimeManagementQuery{}, err
	}
	query := domain.RuntimeManagementQuery{
		TenantID: tenantID, Page: page, Sort: sortValue, State: domain.RuntimeState(values.Get("state")),
		Driver: domain.DriverKind(values.Get("driver")), UserID: values.Get("user_id"), ExecutionProfile: values.Get("execution_profile"),
	}
	return query, query.Validate()
}

func parseWorkspaceQuery(values url.Values, tenantID string) (domain.WorkspaceManagementQuery, error) {
	page, sortValue, err := parsePageAndSort(values, "updated_at")
	if err != nil {
		return domain.WorkspaceManagementQuery{}, err
	}
	query := domain.WorkspaceManagementQuery{
		TenantID: tenantID, Page: page, Sort: sortValue, State: domain.WorkspaceState(values.Get("state")),
		RuntimeID: domain.RuntimeID(values.Get("runtime_id")), UserID: values.Get("user_id"), ExecutionProfile: values.Get("execution_profile"),
	}
	return query, query.Validate()
}

func parseInfrastructureStatusQuery(values url.Values, tenantID string) (domain.InfrastructureStatusQuery, error) {
	page, sortValue, err := parsePageAndSort(values, "updated_at")
	if err != nil {
		return domain.InfrastructureStatusQuery{}, err
	}
	value := domain.InfrastructureStatusQuery{
		TenantID: tenantID, Page: page, Sort: sortValue, Driver: domain.DriverKind(values.Get("driver")),
		UserID: values.Get("user_id"), ExecutionProfile: values.Get("execution_profile"),
	}
	return value, value.Validate()
}

func parseGitConnectionQuery(values url.Values, tenantID string) (domain.GitConnectionManagementQuery, error) {
	page, sortValue, err := parsePageAndSort(values, "updated_at")
	if err != nil {
		return domain.GitConnectionManagementQuery{}, err
	}
	query := domain.GitConnectionManagementQuery{
		TenantID: tenantID, Page: page, Sort: sortValue, Provider: domain.GitProvider(values.Get("provider")),
		Active: domain.ManagementActiveFilter(values.Get("active")),
	}
	return query, query.Validate()
}

func parseRepositoryBindingQuery(values url.Values, tenantID string) (domain.RepositoryBindingManagementQuery, error) {
	page, sortValue, err := parsePageAndSort(values, "updated_at")
	if err != nil {
		return domain.RepositoryBindingManagementQuery{}, err
	}
	query := domain.RepositoryBindingManagementQuery{
		TenantID: tenantID, Page: page, Sort: sortValue, ConnectionID: values.Get("connection_id"),
		Access: domain.RepositoryAccess(values.Get("access")), Active: domain.ManagementActiveFilter(values.Get("active")),
	}
	return query, query.Validate()
}

func parseEnvironmentBlueprintQuery(values url.Values, tenantID string) (domain.EnvironmentBlueprintManagementQuery, error) {
	page, sortValue, err := parsePageAndSort(values, "updated_at")
	if err != nil {
		return domain.EnvironmentBlueprintManagementQuery{}, err
	}
	query := domain.EnvironmentBlueprintManagementQuery{
		TenantID: tenantID, Page: page, Sort: sortValue, ExecutionProfile: values.Get("execution_profile"),
		CodingAgentProvider: values.Get("coding_agent_provider"), Active: domain.ManagementActiveFilter(values.Get("active")),
	}
	return query, query.Validate()
}

func parseEnvironmentQuery(values url.Values, tenantID string) (domain.EnvironmentManagementQuery, error) {
	page, sortValue, err := parsePageAndSort(values, "updated_at")
	if err != nil {
		return domain.EnvironmentManagementQuery{}, err
	}
	query := domain.EnvironmentManagementQuery{
		TenantID: tenantID, Page: page, Sort: sortValue, OwnerUserID: values.Get("owner_user_id"),
		BlueprintID: values.Get("blueprint_id"), Active: domain.ManagementActiveFilter(values.Get("active")),
	}
	return query, query.Validate()
}

func parseSessionLocatorQuery(values url.Values, tenantID string) (domain.SessionLocatorQuery, error) {
	page, sortValue, err := parsePageAndSort(values, "last_observed_at")
	if err != nil {
		return domain.SessionLocatorQuery{}, err
	}
	input := domain.SessionLocatorQuery{
		TenantID: tenantID, Page: page, Sort: sortValue, SessionID: values.Get("session_id"),
		WorkspaceID: domain.WorkspaceID(values.Get("workspace_id")), UserID: values.Get("user_id"),
	}
	return input, input.Validate()
}

func parsePageAndSort(values url.Values, defaultSort string) (domain.ManagementPage, domain.ManagementSort, error) {
	for _, candidates := range values {
		if len(candidates) != 1 {
			return domain.ManagementPage{}, domain.ManagementSort{}, domain.ErrInvalid
		}
	}
	page, size := 1, domain.DefaultManagementPageSize
	var err error
	if raw := values.Get("page"); raw != "" {
		page, err = strconv.Atoi(raw)
		if err != nil {
			return domain.ManagementPage{}, domain.ManagementSort{}, err
		}
	}
	if raw := values.Get("page_size"); raw != "" {
		size, err = strconv.Atoi(raw)
		if err != nil {
			return domain.ManagementPage{}, domain.ManagementSort{}, err
		}
	}
	field, direction := values.Get("sort"), values.Get("direction")
	if field == "" {
		field = defaultSort
	}
	if direction == "" {
		direction = "desc"
	}
	return domain.ManagementPage{Number: page, Size: size}, domain.ManagementSort{Field: field, Direction: direction}, nil
}

type pageResponse[T any] struct {
	Items    []T   `json:"items"`
	Page     int   `json:"page"`
	PageSize int   `json:"page_size"`
	Total    int64 `json:"total"`
}

type runtimeResponse struct {
	RuntimeID               string `json:"runtime_id"`
	UserID                  string `json:"user_id"`
	ExecutionProfile        string `json:"execution_profile"`
	Driver                  string `json:"driver"`
	ImageReference          string `json:"image_reference"`
	ImageDigest             string `json:"image_digest"`
	CPUCount                uint16 `json:"cpu_count"`
	MemoryBytes             int64  `json:"memory_bytes"`
	VolumeBytes             int64  `json:"volume_bytes"`
	PIDLimit                uint32 `json:"pid_limit"`
	IdleTimeoutMilliseconds int64  `json:"idle_timeout_ms"`
	ReadOnlyRootFS          bool   `json:"read_only_root_fs"`
	SecurityProfileRevision string `json:"security_profile_revision"`
	NetworkPolicyRevision   string `json:"network_policy_revision"`
	FencingRevision         uint64 `json:"fencing_revision"`
	State                   string `json:"state"`
	ObservedAtMilliseconds  int64  `json:"observed_at_ms,omitempty"`
	CreatedAtMilliseconds   int64  `json:"created_at_ms"`
	UpdatedAtMilliseconds   int64  `json:"updated_at_ms"`
}

func runtimeResponseFrom(item domain.RuntimeManagementItem) runtimeResponse {
	observedAt := int64(0)
	if !item.ObservedAt.IsZero() {
		observedAt = item.ObservedAt.UnixMilli()
	}
	return runtimeResponse{
		RuntimeID: string(item.RuntimeID), UserID: item.UserID, ExecutionProfile: item.ExecutionProfile, Driver: string(item.Driver),
		ImageReference: item.ImageReference, ImageDigest: item.ImageDigest, CPUCount: item.CPUCount, MemoryBytes: item.MemoryBytes,
		VolumeBytes: item.VolumeBytes, PIDLimit: item.PIDLimit, IdleTimeoutMilliseconds: item.IdleTimeout.Milliseconds(), ReadOnlyRootFS: item.ReadOnlyRootFS,
		SecurityProfileRevision: item.SecurityProfileRevision, NetworkPolicyRevision: item.NetworkPolicyRevision, FencingRevision: item.FencingRevision,
		State: string(item.State), ObservedAtMilliseconds: observedAt, CreatedAtMilliseconds: item.CreatedAt.UnixMilli(), UpdatedAtMilliseconds: item.UpdatedAt.UnixMilli(),
	}
}

type workspaceResponse struct {
	WorkspaceID           string `json:"workspace_id"`
	RuntimeID             string `json:"runtime_id"`
	UserID                string `json:"user_id"`
	ExecutionProfile      string `json:"execution_profile"`
	RelativePath          string `json:"relative_path"`
	State                 string `json:"state"`
	CreatedAtMilliseconds int64  `json:"created_at_ms"`
	UpdatedAtMilliseconds int64  `json:"updated_at_ms"`
}

func workspaceResponseFrom(item domain.WorkspaceManagementItem) workspaceResponse {
	return workspaceResponse{
		WorkspaceID: string(item.WorkspaceID), RuntimeID: string(item.RuntimeID), UserID: item.UserID, ExecutionProfile: item.ExecutionProfile,
		RelativePath: item.RelativePath, State: string(item.State), CreatedAtMilliseconds: item.CreatedAt.UnixMilli(), UpdatedAtMilliseconds: item.UpdatedAt.UnixMilli(),
	}
}

func parseAllowedOrigins(values []string, development bool) (map[string]struct{}, error) {
	result := map[string]struct{}{}
	for _, value := range values {
		origin, err := canonicalOrigin(value, development)
		if err != nil {
			return nil, err
		}
		result[origin] = struct{}{}
	}
	if len(result) == 0 {
		return nil, errors.New("at least one control management origin is required")
	}
	return result, nil
}

func sortedStringSet(source map[string]struct{}) []string {
	result := make([]string, 0, len(source))
	for value := range source {
		result = append(result, value)
	}
	sort.Strings(result)
	return result
}

func canonicalOrigin(raw string, development bool) (string, error) {
	parsed, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || parsed.User != nil || parsed.Host == "" || parsed.Path != "" || parsed.RawPath != "" || parsed.RawQuery != "" || parsed.Fragment != "" {
		return "", errors.New("control management origin is invalid")
	}
	host := strings.ToLower(strings.TrimSuffix(parsed.Hostname(), "."))
	scheme := strings.ToLower(parsed.Scheme)
	loopback := host == "localhost" || host == "127.0.0.1" || host == "::1"
	if host == "" || scheme != "https" && (!development || scheme != "http" || !loopback) {
		return "", errors.New("control management origin must use HTTPS")
	}
	port := parsed.Port()
	if port == "" {
		if scheme == "https" {
			port = "443"
		} else {
			port = "80"
		}
	}
	if _, err := strconv.ParseUint(port, 10, 16); err != nil {
		return "", errors.New("control management origin port is invalid")
	}
	hostPort := host
	if strings.Contains(host, ":") {
		hostPort = "[" + host + "]"
	}
	if !(scheme == "https" && port == "443" || scheme == "http" && port == "80") {
		hostPort = net.JoinHostPort(host, port)
	}
	return scheme + "://" + hostPort, nil
}

func stringSet(values ...string) map[string]struct{} {
	result := make(map[string]struct{}, len(values))
	for _, value := range values {
		result[value] = struct{}{}
	}
	return result
}

func cloneManagementFields(source []protocol.ManagementFieldPolicy) []protocol.ManagementFieldPolicy {
	result := make([]protocol.ManagementFieldPolicy, len(source))
	for index, field := range source {
		field.AllowedValues = append([]string(nil), field.AllowedValues...)
		field.AllowedSchemes = append([]string(nil), field.AllowedSchemes...)
		field.AllowedOrigins = append([]string(nil), field.AllowedOrigins...)
		result[index] = field
	}
	return result
}

func writeError(response http.ResponseWriter, status int, code string) {
	httpresponse.WriteError(response, nil, httpresponse.Failure{Status: status, Code: "control." + code, Message: code})
}

func writeJSON(response http.ResponseWriter, status int, value any) {
	httpresponse.WriteJSON(response, status, value)
}

type systemClock struct{}

func (systemClock) Now() time.Time { return time.Now().UTC() }

func (h *managementHandler) githubInventory(w http.ResponseWriter, r *http.Request) {
	policy := h.policiesByID[policyDashboard]
	principal, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok {
		h.reject(w, r, policy, 401, "unauthorized", "principal_missing")
		return
	}
	if !h.allowRate(w, r, policy, principal) {
		return
	}
	if h.gitHubDashboard == nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	ids := r.URL.Query()["repository_id"]
	var id int64
	if len(ids) > 0 {
		n, err := strconv.ParseInt(ids[0], 10, 64)
		if len(ids) != 1 || err != nil || n <= 0 {
			h.reject(w, r, policy, 400, "invalid_request", "query_invalid")
			return
		}
		id = n
	}
	result, err := h.gitHubDashboard(r.Context(), principal.TenantID, principal.UserID, id, principal.HasPermission(PermissionRepositoryConnectionManage) && principal.AccessBundle != nil && hasTenantWideDataScope(*principal.AccessBundle, PermissionRepositoryConnectionManage))
	if err != nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, 200, result)
}

func (h *managementHandler) githubChange(policyID string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		policy := h.policiesByID[policyID]
		principal, ok := identitysdk.PrincipalFromContext(r.Context())
		if !ok {
			h.reject(w, r, policy, 401, "unauthorized", "principal_missing")
			return
		}
		if !h.allowRate(w, r, policy, principal) {
			return
		}
		if h.gitHubCommand == nil {
			writeError(w, 503, "control_unavailable")
			return
		}
		var cmd githubInput
		if managementhttp.DecodeStrictJSON(r, policy.ManagementEndpointSecurityPolicy, &cmd) != nil {
			h.reject(w, r, policy, 400, "invalid_request", "request_body_invalid")
			return
		}
		review := cmd.Action == "review" || cmd.Action == "changes" || cmd.Action == "merge"
		access := cmd.Action == "request-read" || cmd.Action == "cancel-read"
		if cmd.ChangesAccount() || cmd.ID != "" || cmd.Login != "" || (policyID == policyReview) != review || (policyID == policyReadRequest) != access {
			h.reject(w, r, policy, 403, "forbidden", "permission_denied")
			return
		}
		if !h.verifyGitHubAction(w, r, policy, &cmd) {
			return
		}
		cmd.Command.Manager = principal.User.ManagerUserID
		cmd.Command.ApplicantName = principal.User.Name
		result, err := h.gitHubCommand(r.Context(), principal.TenantID, principal.UserID, r.Header.Get("Idempotency-Key"), cmd.Command)
		switch {
		case errors.Is(err, gov.ErrDenied):
			h.reject(w, r, policy, 403, "forbidden", "permission_denied")
		case errors.Is(err, gov.ErrStale):
			writeError(w, 409, "conflict")
		case errors.Is(err, gov.ErrInvalid):
			writeError(w, 400, "invalid_request")
		case err != nil:
			writeError(w, 503, "control_unavailable")
		default:
			w.Header().Set("Cache-Control", "no-store")
			writeJSON(w, 200, result)
		}
	}

}

func (h *managementHandler) githubAudit(w http.ResponseWriter, r *http.Request) {
	policy := h.policiesByID[policyGitHubAudit]
	principal, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || principal.AccessBundle == nil || !hasTenantWideDataScope(*principal.AccessBundle, PermissionRepositoryConnectionManage) {
		h.reject(w, r, policy, 403, "forbidden", "permission_denied")
		return
	}
	if !h.allowRate(w, r, policy, principal) {
		return
	}
	params := r.URL.Query()
	q := gov.AuditQuery{Task: params.Get("task")}
	for name, dst := range map[string]*int64{"repository_id": &q.Repository, "before": &q.Before, "pull": &q.Pull} {
		if !params.Has(name) {
			continue
		}
		n, err := strconv.ParseInt(params.Get(name), 10, 64)
		if len(params[name]) != 1 || err != nil || n <= 0 {
			h.reject(w, r, policy, 400, "invalid_request", "query_invalid")
			return
		}
		*dst = n
	}
	if len(params["task"]) > 1 || !q.Valid() {
		h.reject(w, r, policy, 400, "invalid_request", "query_invalid")
		return
	}
	if h.gitHubAudit == nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	page, err := h.gitHubAudit(r.Context(), principal.TenantID, principal.UserID, q)
	if errors.Is(err, gov.ErrDenied) {
		h.reject(w, r, policy, 403, "forbidden", "permission_denied")
		return
	}
	if err != nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, 200, page)
}

func (h *managementHandler) githubReadiness(w http.ResponseWriter, r *http.Request) {
	h.githubInspection(w, r, policyGitHubReadiness, "pull", h.gitHubReadiness)
}

func (h *managementHandler) githubSources(w http.ResponseWriter, r *http.Request) {
	h.githubInspection(w, r, policyGitHubSources, "member_id", h.gitHubSources)
}

func (h *managementHandler) githubInspection(w http.ResponseWriter, r *http.Request, policyID string, field string, lookup func(context.Context, string, string, int64, int64) (any, error)) {
	policy := h.policiesByID[policyID]
	principal, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok {
		h.reject(w, r, policy, 401, "unauthorized", "principal_missing")
		return
	}
	if !h.allowRate(w, r, policy, principal) {
		return
	}
	q := r.URL.Query()
	var id, number int64
	for name, dst := range map[string]*int64{"repository_id": &id, field: &number} {
		n, err := strconv.ParseInt(q.Get(name), 10, 64)
		if len(q[name]) != 1 || err != nil || n <= 0 {
			h.reject(w, r, policy, 400, "invalid_request", "query_invalid")
			return
		}
		*dst = n
	}
	if lookup == nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	data, err := lookup(r.Context(), principal.TenantID, principal.UserID, id, number)
	if errors.Is(err, gov.ErrDenied) {
		h.reject(w, r, policy, 403, "forbidden", "permission_denied")
		return
	}
	if err != nil {
		writeError(w, 409, "unverified")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, 200, data)
}

func (h *managementHandler) projectsHTTP(w http.ResponseWriter, r *http.Request) {
	id := projectRead
	if r.Method == http.MethodPost {
		id = projectWrite
	}
	mine := r.URL.Path == ManagementBasePath+"/my-projects"
	if mine {
		if r.Method == "POST" {
			id = myProjectWrite
		} else {
			id = myProjectRead
		}
	}
	policy := h.policiesByID[id]
	p, ok := identitysdk.PrincipalFromContext(r.Context())
	if !ok || p.AccessBundle == nil {
		writeError(w, 401, "unauthorized")
		return
	}
	if !h.allowRate(w, r, policy, p) {
		return
	}
	if h.projects == nil {
		writeError(w, 503, "control_unavailable")
		return
	}
	admin := !mine && p.HasPermission(PermissionRepositoryBindingManage) && hasTenantWideDataScope(*p.AccessBundle, PermissionRepositoryBindingManage) && p.HasPermission(PermissionRepositoryConnectionManage) && hasTenantWideDataScope(*p.AccessBundle, PermissionRepositoryConnectionManage)
	var c *domain.ProjectChange
	if id == projectWrite || id == myProjectWrite {
		c = new(domain.ProjectChange)
		if managementhttp.DecodeStrictJSON(r, policy.ManagementEndpointSecurityPolicy, c) != nil {
			h.reject(w, r, policy, 400, "invalid_request", "request_body_invalid")
			return
		}
	}
	if c != nil {
		if c.Action == "approve" || c.Action == "reject" {
			writeError(w, 403, "workflow_required")
			return
		}
		c.Manager = p.User.ManagerUserID
		c.ApplicantName = p.User.Name
	}
	if c != nil && (c.Action == "exit" || c.Action == "placement" || c.Action == "auto_placement" || c.Action == "register_node" || c.Action == "remove_node" || c.Action == "pause_node" || c.Action == "resume_node" || len(c.Nodes) > 0) && (!admin || !p.HasPermission(PermissionEnvironmentManage) || !hasTenantWideDataScope(*p.AccessBundle, PermissionEnvironmentManage)) {
		h.reject(w, r, policy, 403, "forbidden", "project_denied")
		return
	}
	if c != nil && mine && c.Action != "request_upgrade" && c.Action != "request_cloud" && c.Source == "" {
		writeError(w, 400, "invalid_request")
		return
	}
	if c != nil && mine && c.Action == "tools" {
		if h.projectTools == nil || !p.HasPermission(PermissionWorkspaceRead) || domain.WorkspaceID(c.Source).Validate() != nil {
			writeError(w, 403, "forbidden")
			return
		}
		result, e := h.projectTools(r.Context(), p.TenantID, p.UserID, c.Source)
		if e != nil {
			writeError(w, 403, "workspace_unavailable")
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		writeJSON(w, 200, result)
		return
	}
	if c != nil && c.Action == "start" && mine {
		h.startProject(w, r, p, c.Source)
		return
	}
	if c != nil && !mine && c.Action == "revoke" && (!p.HasPermission(PermissionEnvironmentManage) || !hasTenantWideDataScope(*p.AccessBundle, PermissionEnvironmentManage)) {
		current, e := h.projects.ProjectPlan(r.Context(), p.TenantID, p.UserID, admin, "", nil)
		if e != nil || !admin {
			writeError(w, 403, "forbidden")
			return
		}
		for _, a := range current.Requests {
			if a.ID == c.Source && a.CPU > 0 {
				writeError(w, 403, "forbidden")
				return
			}
		}
	}
	plan, err := h.projects.ProjectPlan(r.Context(), p.TenantID, p.UserID, admin, r.Header.Get("Idempotency-Key"), c)
	switch {
	case errors.Is(err, domain.ErrProjectDenied):
		h.reject(w, r, policy, 403, "forbidden", "project_denied")
		return
	case errors.Is(err, domain.ErrProjectConflict):
		writeError(w, 409, "project_conflict")
		return
	case errors.Is(err, domain.ErrInvalid):
		writeError(w, 400, "invalid_request")
		return
	case err != nil:
		writeError(w, 503, "control_unavailable")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	if admin && (!p.HasPermission(PermissionControlResourceRead) || !hasTenantWideDataScope(*p.AccessBundle, PermissionControlResourceRead)) {
		plan.Machines = nil
	}
	writeJSON(w, 200, struct {
		Admin bool
		domain.ProjectPlan
	}{admin, plan})
}

// The caller can only start the fixed standard preset against a currently granted
// binding. No owner, runtime profile or credential is accepted from the browser.
func (h *managementHandler) startProject(w http.ResponseWriter, r *http.Request, p identitysdk.Principal, binding string) {
	ctx := r.Context()
	plan, err := h.projects.ProjectPlan(ctx, p.TenantID, p.UserID, false, "", nil)
	if h.stackBinding == nil || err != nil || !plan.Has(p.UserID, binding, time.Now()) {
		writeError(w, 403, "forbidden")
		return
	}
	machine, ok := plan.Machines[p.UserID]
	if !ok {
		writeError(w, 403, "cloud_approval_required")
		return
	}
	b, _, err := h.stackBinding(ctx, p.TenantID, p.UserID, binding)
	if err != nil {
		writeError(w, 403, "binding_unavailable")
		return
	}
	hash := sha256.Sum256([]byte(p.TenantID + "\x00" + p.UserID + "\x00" + binding + "\x00" + b.Revision))
	key := hex.EncodeToString(hash[:16])
	user := domain.EnvironmentManagementPrincipal{TenantID: p.TenantID, UserID: p.UserID, AuthorizationRevision: p.AuthorizationRevision}
	name := "Project " + b.RepositoryPath
	if len(name) > 120 {
		name = "Project workspace"
	}
	now := time.Now().UTC()
	blueprint, _, err := h.application.CreateEnvironmentBlueprint(ctx, domain.CreateEnvironmentBlueprintRequest{Principal: user, BlueprintID: "bp-" + key, Version: 1, DisplayName: name, RepositoryBindingID: binding, ExecutionProfile: machine.ExecutionProfile, WorkspaceDiskBytes: uint64(machine.VolumeBytes), CodingAgentProvider: "codex-acp", CodingAgentMode: "smart_approve", IdempotencyKey: "bp-" + key, EventID: "bp-" + key, OccurredAt: now})
	if err != nil {
		writeError(w, 409, "project_blueprint_unavailable")
		return
	}
	env, _, err := h.application.CreateEnvironment(ctx, domain.CreateEnvironmentRequest{Principal: user, EnvironmentID: "env-" + key, DisplayName: name, BlueprintID: blueprint.BlueprintID, BlueprintVersion: 1, IdempotencyKey: "env-" + key, EventID: "env-" + key, OccurredAt: now})
	if err != nil {
		writeError(w, 409, "project_environment_unavailable")
		return
	}
	writeJSON(w, 200, map[string]string{"environment": env.EnvironmentID, "workspace": "ws-" + key})
}
