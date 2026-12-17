#!/usr/bin/env bash
set -euo pipefail

repository_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
backend_root="$repository_root/backend"

if [[ -e "$repository_root/go.mod" || -e "$repository_root/go.sum" || -d "$repository_root/cmd" || -d "$repository_root/internal" ]]; then
  echo "root Go module or source tree is forbidden; use backend/" >&2
  exit 1
fi
if [[ ! -f "$backend_root/go.mod" || ! -f "$backend_root/go.sum" || ! -f "$backend_root/cmd/runtime/main.go" || ! -d "$backend_root/internal" ]]; then
  echo "backend module, runtime entry, or internal source is missing" >&2
  exit 1
fi
if find "$repository_root" -path '*/node_modules' -prune -o \( -name go.work -o -name vendor \) -print | grep -q .; then
  echo "go.work and vendored dependency source are forbidden" >&2
  exit 1
fi
module_count="$(find "$repository_root" -name go.mod -not -path '*/node_modules/*' | wc -l | tr -d ' ')"
if [[ "$module_count" != "1" ]]; then
  echo "exactly one Go module is required" >&2
  exit 1
fi
if grep -Eq '^[[:space:]]*replace([[:space:](]|$)' "$backend_root/go.mod"; then
  echo "local or remote replace directives are forbidden" >&2
  exit 1
fi
if ! grep -Eq '^[[:space:]]*github\.com/domainry/praxis-identity-sdk[[:space:]]+v[0-9]+\.[0-9]+\.[0-9]+$' "$backend_root/go.mod" ||
  rg -n 'github\.com/domainry/praxis-identity/(runtimeidentity|serviceidentity|securefile)' "$backend_root" --glob '*.go' >/dev/null; then
  echo "released Praxis Identity SDK dependency is required; Identity service packages are forbidden" >&2
  exit 1
fi
identity_client="$backend_root/internal/composition/identityclient/client.go"
legacy_identity_sources="$(rg -l 'IDENTITY_(SERVICE_ACCESS_TOKEN|APPLICATION_SERVICE_VERIFIER_ACCESS_TOKEN|TENANT_ID)' "$backend_root" --glob '*.go' --glob '!*_test.go' | LC_ALL=C sort || true)"
if [[ "$legacy_identity_sources" != "$identity_client" ]] ||
  ! grep -Fq 'praxis-control rejects long-lived Identity credentials' "$identity_client" ||
  ! grep -Fq 'praxis-control requires a global Identity application binding' "$identity_client"; then
  echo "legacy Identity credentials may only exist as fail-closed startup rejection" >&2
  exit 1
fi
if ! grep -Eq '^[[:space:]]*github\.com/domainry/domainry-monitoring-sdk[[:space:]]+v[0-9]+\.[0-9]+\.[0-9]+$' "$backend_root/go.mod" ||
  rg -n 'github\.com/domainry/domainry-monitoring-sdk/targethttp' "$backend_root" --glob '*.go' >/dev/null; then
  echo "released Monitoring SDK contract dependency is required; global targethttp authorization is forbidden" >&2
  exit 1
fi
while IFS= read -r directory; do
  case "$(basename "$directory")" in
    cmd|internal) ;;
    *)
      echo "unexpected backend directory: $directory" >&2
      exit 1
      ;;
  esac
done < <(find "$backend_root" -mindepth 1 -maxdepth 1 -type d | LC_ALL=C sort)
while IFS= read -r file; do
  case "$(basename "$file")" in
    go.mod|go.sum|model.json) ;;
    *)
      echo "unexpected backend file: $file" >&2
      exit 1
      ;;
  esac
done < <(find "$backend_root" -mindepth 1 -maxdepth 1 -type f | LC_ALL=C sort)
if rg -n '"(net/http|database/sql|[^"]*domainry-orm[^"]*|[^"]*/httpapi/[^"]*|[^"]*/runtimebindings/[^"]*|[^"]*/composition/[^"]*)"' "$backend_root/internal/handlers" --glob '*.go' --glob '!*_test.go' >/dev/null; then
  echo "handler imports infrastructure" >&2
  exit 1
fi
if rg -n '^type [A-Za-z0-9_]*(Application|Service|Manager|Repository)[[:space:]]' "$backend_root/internal/handlers" --glob '*.go' --glob '!*_test.go' >/dev/null; then
  echo "handler dependency-holding object is forbidden" >&2
  exit 1
fi
if [[ ! -f "$repository_root/frontend/src/project-client.ts" || -e "$repository_root/frontend/src/api.ts" ]]; then
  echo "one function-oriented project-client.ts is required" >&2
  exit 1
fi
if rg -n 'export class [A-Za-z0-9_]*Client|new [A-Za-z0-9_]*Client' "$repository_root/frontend/src" --glob '*.{ts,tsx}' >/dev/null; then
  echo "frontend client classes are forbidden" >&2
  exit 1
fi
if rg -n '<(button|input|select|textarea)\b' "$repository_root/frontend/src" --glob '*.tsx' --glob '!**/components/ui/**' >/dev/null; then
  echo "raw interactive controls outside shared UI primitives are forbidden" >&2
  exit 1
fi
if rg -n '(^|[^.[:alnum:]_])(fetch|XMLHttpRequest)[[:space:]]*\(' "$repository_root/frontend/src" --glob '*.{ts,tsx}' --glob '!*test*' >/dev/null ||
  rg -n '(Authorization|Bearer[[:space:]]|localStorage|sessionStorage|dangerouslySetInnerHTML|\.innerHTML|eval\(|new Function\()' "$repository_root/frontend/src" --glob '*.{ts,tsx}' --glob '!*test*' >/dev/null; then
  echo "frontend direct transport, credential access, storage, or executable HTML sink is forbidden" >&2
  exit 1
fi
for required in \
  "$repository_root/docs/ui-design/control-resource-management.md" \
  "$repository_root/docs/ui-design/repository-management.md" \
  "$repository_root/docs/ui-design/tool-policy.md" \
  "$repository_root/docs/ui-design/infrastructure-status.md" \
  "$repository_root/docs/ui-design/environment-management.md" \
  "$repository_root/docs/ui-design/session-locator.md" \
  "$repository_root/frontend/src/locales/en-US.ts" \
  "$repository_root/frontend/src/locales/zh-CN.ts" \
  "$repository_root/frontend/src/locales/ja-JP.ts" \
  "$repository_root/frontend/src/RepositoryManagementPage.tsx" \
  "$repository_root/frontend/src/InfrastructureStatusPage.tsx" \
  "$repository_root/frontend/src/EnvironmentManagementPage.tsx" \
  "$repository_root/frontend/src/SessionLocatorPage.tsx" \
  "$backend_root/internal/httpapi/frontendmodule/assets/module.json" \
  "$backend_root/internal/httpapi/frontendmodule/assets/praxis-control-module.v0.5.24.js"; do
  if [[ ! -f "$required" ]]; then
    echo "required Source Owner artifact is missing: $required" >&2
    exit 1
  fi
done
grep -q 'host.request({' "$repository_root/frontend/src/project-client.ts"
grep -q 'audience: controlAudience' "$repository_root/frontend/src/project-client.ts"
grep -q 'mountPraxisControlRepositoriesModule' "$repository_root/frontend/src/index.tsx"
grep -q 'mountPraxisControlInfrastructureModule' "$repository_root/frontend/src/index.tsx"
grep -q 'mountPraxisControlEnvironmentsModule' "$repository_root/frontend/src/index.tsx"
grep -q 'mountPraxisControlSessionsModule' "$repository_root/frontend/src/index.tsx"
grep -q 'ownerService: "praxis-control"' "$repository_root/frontend/src/index.tsx"
grep -q '"path": "/code/repositories"' "$backend_root/internal/httpapi/frontendmodule/assets/module.json"
grep -q '"path": "/code/infrastructure"' "$backend_root/internal/httpapi/frontendmodule/assets/module.json"
grep -q '"path": "/code/environments"' "$backend_root/internal/httpapi/frontendmodule/assets/module.json"
grep -q '"path": "/code/sessions"' "$backend_root/internal/httpapi/frontendmodule/assets/module.json"
grep -q '"code.infrastructure.read"' "$backend_root/internal/httpapi/frontendmodule/assets/module.json"
grep -q '"code.repositories.read"' "$backend_root/internal/httpapi/frontendmodule/assets/module.json"
grep -q '"code.environments.read"' "$backend_root/internal/httpapi/frontendmodule/assets/module.json"
grep -q '"code.sessions.read"' "$backend_root/internal/httpapi/frontendmodule/assets/module.json"
grep -q '<DialogContent' "$repository_root/frontend/src/RepositoryManagementPage.tsx"
grep -q '<SheetContent' "$repository_root/frontend/src/RepositoryManagementPage.tsx"
grep -q '<SheetContent' "$repository_root/frontend/src/InfrastructureStatusPage.tsx"
grep -q '<DialogContent' "$repository_root/frontend/src/EnvironmentManagementPage.tsx"
grep -q '<SheetContent' "$repository_root/frontend/src/EnvironmentManagementPage.tsx"
grep -q '<SheetContent' "$repository_root/frontend/src/SessionLocatorPage.tsx"

repository_management="$backend_root/internal/runtimebindings/runtimecontrol/sql_repository_management.go"
repository_management_query="$backend_root/internal/runtimebindings/runtimecontrol/sql_repository_management_query.go"
repository_management_http="$backend_root/internal/httpapi/runtimecontrol/management.go"
infrastructure_status_query="$backend_root/internal/runtimebindings/runtimecontrol/sql_infrastructure_status.go"
environment_management="$backend_root/internal/runtimebindings/runtimecontrol/sql_environment_management.go"
environment_management_query="$backend_root/internal/runtimebindings/runtimecontrol/sql_environment_management_query.go"
session_locator="$backend_root/internal/runtimebindings/runtimecontrol/sql_session_locator.go"
tool_policy="$backend_root/internal/runtimebindings/runtimecontrol/sql_tool_policy.go"
snapshot_handler="$backend_root/internal/handlers/runtimecontrol/snapshot.go"
schema_file="$backend_root/internal/runtimebindings/runtimecontrol/sql_schema.go"
artifact_security_domain="$backend_root/internal/domain/runtimecontrol/artifact_security.go"
artifact_security_store="$backend_root/internal/runtimebindings/runtimecontrol/sql_artifact_security.go"
artifact_upload_store="$backend_root/internal/runtimebindings/runtimecontrol/sql_snapshot.go"
grep -q 'existing.AuthorizationRevision != mutation.AuthorizationRevision' "$repository_management"
grep -q '"authorization_revision", "operation", "resource_id"' "$repository_management"
grep -q 'QualifiedColumn("c", "tenant_id"), input.TenantID' "$repository_management_query"
grep -q 'QualifiedColumn("b", "tenant_id"), input.TenantID' "$repository_management_query"
grep -q 'PermissionRepositoryRead.*"code.repositories.read"' "$repository_management_http"
grep -q 'CredentialConfigured bool.*json:"credential_configured"' "$repository_management_http"
grep -q 'QualifiedColumn("r", "tenant_id"), input.TenantID' "$infrastructure_status_query"
grep -q 'PermissionInfrastructureRead.*"code.infrastructure.read"' "$repository_management_http"
grep -q 'PermissionEnvironmentRead.*"code.environments.read"' "$repository_management_http"
grep -q 'PermissionSessionRead.*"code.sessions.read"' "$repository_management_http"
grep -q 'EnvironmentForUser(context.Context, string, string, string)' "$backend_root/internal/handlers/runtimecontrol/workspace_commands.go"
grep -q 'func buildEnvironmentForUserQuery' "$environment_management"
grep -q 'query.Equal("tenant_id", tenantID)' "$environment_management"
grep -q 'query.Equal("owner_user_id", userID)' "$environment_management"
grep -q 'query.Equal("environment_id", environmentID)' "$environment_management"
grep -q 'QualifiedColumn("b", "tenant_id"), input.TenantID' "$environment_management_query"
grep -q 'QualifiedColumn("e", "tenant_id"), input.TenantID' "$environment_management_query"
grep -q 'QualifiedColumn("s", "tenant_id"), input.TenantID' "$session_locator"
grep -q 'query.Equal("tenant_id", observation.TenantID)' "$session_locator"
grep -q 'query.Equal("workspace_id", string(observation.WorkspaceID))' "$session_locator"
grep -q 'query.Equal("user_id", observation.UserID)' "$session_locator"
if sed -n '/type gitConnectionManagementResponse struct {/,/^}/p' "$repository_management_http" | rg -n '(Secret|Grant|Tenant|Authorization)' >/dev/null ||
  sed -n '/type repositoryBindingManagementResponse struct {/,/^}/p' "$repository_management_http" | rg -n '(Secret|Grant|Tenant|Authorization)' >/dev/null; then
  echo "repository list DTO exposes authority or credential references" >&2
  exit 1
fi
if sed -n '/type sessionLocatorResponse struct {/,/^}/p' "$repository_management_http" | rg -n '(Tenant|Prompt|Summary|Message|RunID|Tool|Token|Secret|Endpoint|Node|Runtime)' >/dev/null; then
  echo "session locator DTO exposes content, authority, credential, or topology facts" >&2
  exit 1
fi
if sed -n '/type infrastructureStatusResponse struct {/,/^}/p' "$repository_management_http" | rg -n '(Tenant|NodeID|Endpoint|Ticket|Token|Secret|Capacity|PublicKey|Capabilities)' >/dev/null; then
  echo "infrastructure status DTO exposes shared topology or sensitive transport facts" >&2
  exit 1
fi
if sed -n '/type environmentBlueprintManagementResponse struct {/,/^}/p' "$repository_management_http" | rg -n '(Tenant|Secret|Grant|Credential|Token|Endpoint|Node|RuntimeOwner|Prompt|ToolPayload)' >/dev/null ||
  sed -n '/type environmentManagementResponse struct {/,/^}/p' "$repository_management_http" | rg -n '(Tenant|Secret|Grant|Credential|Token|Endpoint|Node|RuntimeOwner|Prompt|ToolPayload)' >/dev/null; then
  echo "environment DTO exposes authority, credential, topology, or payload facts" >&2
  exit 1
fi
for forbidden in endpoint public_key descriptor_json; do
  if rg -n "qualified\(\"[rn]\", \"$forbidden\"\)|QualifiedColumn\(\"[rn]\", \"$forbidden\"\)" "$infrastructure_status_query" >/dev/null; then
    echo "infrastructure status query projects $forbidden" >&2
    exit 1
  fi
done
grep -q 'replayManagedToolPolicyMutation' "$tool_policy"
grep -q 'authorizationRevision.*mutation.Principal.AuthorizationRevision' "$tool_policy"
grep -q 'existing.AuthorizationRevision != principal.AuthorizationRevision' "$snapshot_handler"
grep -q 'schema.Column("requested_by"' "$schema_file"
grep -q 'schema.Column("authorization_revision"' "$schema_file"
if [[ ! -f "$artifact_security_domain" || ! -f "$artifact_security_store" ]] ||
  ! rg -q 'type ArtifactSecurityEvent struct' "$artifact_security_domain" ||
  ! rg -q 'func \(event ArtifactSecurityEvent\) GoString\(\) string' "$artifact_security_domain" ||
  ! rg -q 'func \(value ArtifactUploadCapability\) GoString\(\) string' "$backend_root/internal/domain/runtimecontrol/snapshot.go" ||
  ! rg -q 'func appendArtifactSecurityEvent' "$artifact_security_store" ||
  ! rg -q 'subtle\.ConstantTimeCompare' "$artifact_security_store" ||
  ! rg -q 'domain\.ArtifactCapabilityIssued' "$artifact_upload_store" ||
  ! rg -q 'domain\.ArtifactCapabilityRevoked' "$artifact_upload_store" ||
  ! rg -q 'domain\.ArtifactCapabilityUsed' "$artifact_upload_store" ||
  ! rg -q 'domain\.ArtifactUploadCompleted' "$artifact_upload_store" ||
  ! rg -q 'domain\.ArtifactUploadFailed' "$artifact_upload_store"; then
  echo "Artifact capability issuance, revocation, use, rejection, completion, and failure require typed redacted audit facts" >&2
  exit 1
fi
artifact_security_schema="$(sed -n '/schema.NewTable(repository.renderer, artifactSecurityEventTable)/,/PrimaryKey("event_id")/p' "$schema_file")"
if [[ -z "$artifact_security_schema" ]] ||
  grep -Eq 'schema\.Column\("[^" ]*(token|secret|credential|object_path|content_digest|body|header)[^" ]*"' <<<"$artifact_security_schema"; then
  echo "Artifact security audit must store resource digests, not bearer, object, content, or request material" >&2
  exit 1
fi

monitoring_routes="$backend_root/internal/httpapi/controlmonitoring/routes.go"
monitoring_provider="$backend_root/internal/runtimebindings/controlmonitoring/provider.go"
monitoring_sql="$backend_root/internal/runtimebindings/runtimecontrol/sql_monitoring.go"
grep -q 'snapshotCaller.*= "praxis-monitoring"' "$monitoring_routes"
grep -q 'metricsCaller.*= "praxis-prometheus-scraper"' "$monitoring_routes"
grep -q 'authorize(metricsCaller, metricsGrant, routes.metrics)' "$monitoring_routes"
grep -q 'authorize(snapshotCaller, snapshotGrant, routes.snapshot)' "$monitoring_routes"
grep -q 'routes.installationHost(now)' "$monitoring_routes"
grep -q 'func NewTenantProvider' "$monitoring_provider"
grep -q 'func NewInstallationProvider' "$monitoring_provider"
grep -q 'ReadControlInstallationMonitoring' "$monitoring_sql"
if grep -n 'func (routes \*Routes) metrics' -A12 "$monitoring_routes" | grep -q 'tenantHost'; then
  echo "Control metrics cannot use a Tenant snapshot host" >&2
  exit 1
fi

GOWORK=off go run "$repository_root/scripts/quality/backend-domain-predicate-gate.go" --project "$backend_root"

