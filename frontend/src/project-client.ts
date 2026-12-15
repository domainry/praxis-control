import { controlAudience, type PraxisControlHost } from "./contracts";

export type RuntimeState = "provisioning" | "ready" | "stopping" | "stopped" | "failed";
export const workspaceStateOptions = [
  "pending", "starting", "ready", "stopping", "stopped", "sleeping", "unavailable", "failed", "deleting",
] as const;
export type WorkspaceState = typeof workspaceStateOptions[number];
export type DriverKind = "local_docker" | "remote_docker" | "kubernetes";
export type SortDirection = "asc" | "desc";
export type SortField = "updated_at" | "created_at" | "state" | "user_id";
export type GitProvider = "github" | "gitlab" | "gitea" | "public";
export type RepositoryAccess = "read_only" | "read_write";
export type ActiveFilter = "true" | "false";
export type GitConnectionSortField = "updated_at" | "created_at" | "connection_id" | "provider";
export type RepositoryBindingSortField = "updated_at" | "created_at" | "repository_binding_id" | "repository_path" | "access";
export type CodingAgentMode = "auto" | "approve" | "smart_approve";
export type EnvironmentBlueprintSortField = "updated_at" | "created_at" | "blueprint_id" | "display_name" | "execution_profile";
export type EnvironmentSortField = "updated_at" | "created_at" | "environment_id" | "display_name" | "owner_user_id";
export type SessionLocatorSortField = "last_observed_at" | "first_observed_at" | "user_id";
export type InfrastructureSortField = "updated_at" | "state" | "user_id";
export type InfrastructureNodeState = "not_applicable" | "online" | "busy" | "sleeping" | "offline" | "stale" | "unknown";
export type InfrastructureConnectionMode = "runtime_gateway" | "encrypted_relay";
export type InfrastructureReadiness = "ready" | "waiting" | "unavailable";
export type InfrastructureReason = "ready" | "runtime_not_ready" | "gateway_not_configured" | "node_unregistered" | "node_stale" | "node_offline" | "relay_unsupported";

export interface PageQuery {
  page: number;
  pageSize: number;
  sort: SortField;
  direction: SortDirection;
  state?: RuntimeState | WorkspaceState;
  driver?: DriverKind;
  runtimeId?: string;
  userId?: string;
  executionProfile?: string;
}

export interface RuntimeItem {
  runtimeId: string;
  userId: string;
  executionProfile: string;
  driver: DriverKind;
  imageReference: string;
  imageDigest: string;
  cpuCount: number;
  memoryBytes: number;
  volumeBytes: number;
  pidLimit: number;
  idleTimeoutMilliseconds: number;
  readOnlyRootFS: boolean;
  securityProfileRevision: string;
  networkPolicyRevision: string;
  fencingRevision: number;
  state: RuntimeState;
  observedAtMilliseconds?: number;
  createdAtMilliseconds: number;
  updatedAtMilliseconds: number;
}

export interface WorkspaceItem {
  workspaceId: string;
  runtimeId: string;
  userId: string;
  executionProfile: string;
  relativePath: string;
  state: WorkspaceState;
  createdAtMilliseconds: number;
  updatedAtMilliseconds: number;
}

export interface GitConnectionQuery {
  page: number;
  pageSize: number;
  sort: GitConnectionSortField;
  direction: SortDirection;
  provider?: GitProvider;
  active?: ActiveFilter;
}

export interface RepositoryBindingQuery {
  page: number;
  pageSize: number;
  sort: RepositoryBindingSortField;
  direction: SortDirection;
  connectionId?: string;
  access?: RepositoryAccess;
  active?: ActiveFilter;
}

export interface GitConnectionItem {
  connectionId: string;
  provider: GitProvider;
  upstreamOrigin: string;
  credentialConfigured: boolean;
  revision: string;
  active: boolean;
  createdAtMilliseconds: number;
  updatedAtMilliseconds: number;
}

export interface RepositoryBindingItem {
  repositoryBindingId: string;
  connectionId: string;
  repositoryPath: string;
  defaultBranch: string;
  access: RepositoryAccess;
  revision: string;
  active: boolean;
  createdAtMilliseconds: number;
  updatedAtMilliseconds: number;
}

export interface EnvironmentBlueprintQuery {
  page: number;
  pageSize: number;
  sort: EnvironmentBlueprintSortField;
  direction: SortDirection;
  executionProfile?: string;
  codingAgentProvider?: string;
  active?: ActiveFilter;
}

export interface EnvironmentQuery {
  page: number;
  pageSize: number;
  sort: EnvironmentSortField;
  direction: SortDirection;
  ownerUserId?: string;
  blueprintId?: string;
  active?: ActiveFilter;
}

export interface EnvironmentBlueprintItem {
  blueprintId: string;
  version: number;
  displayName: string;
  repositoryBindingId: string;
  repositoryBindingRevision: string;
  executionProfile: string;
  workspaceDiskBytes: number;
  codingAgentProvider: string;
  codingAgentMode: CodingAgentMode;
  requestedModelId: string;
  revision: string;
  active: boolean;
  createdByUserId: string;
  createdAtMilliseconds: number;
  updatedAtMilliseconds: number;
}

export interface EnvironmentItem {
  environmentId: string;
  ownerUserId: string;
  displayName: string;
  blueprintId: string;
  blueprintVersion: number;
  blueprintRevision: string;
  revision: string;
  active: boolean;
  createdAtMilliseconds: number;
  updatedAtMilliseconds: number;
}

export interface SessionLocatorQuery {
  page: number;
  pageSize: number;
  sort: SessionLocatorSortField;
  direction: SortDirection;
  sessionId?: string;
  workspaceId?: string;
  userId?: string;
}

export interface SessionLocatorItem {
  sessionId: string;
  workspaceId: string;
  userId: string;
  firstObservedAtMilliseconds: number;
  lastObservedAtMilliseconds: number;
}

export interface InfrastructureStatusQuery {
  page: number;
  pageSize: number;
  sort: InfrastructureSortField;
  direction: SortDirection;
  driver?: DriverKind;
  userId?: string;
  executionProfile?: string;
}

export interface InfrastructureStatusItem {
  runtimeId: string;
  userId: string;
  executionProfile: string;
  driver: DriverKind;
  runtimeState: RuntimeState;
  nodeState: InfrastructureNodeState;
  nodeLastSeenAtMilliseconds?: number;
  connectionMode: InfrastructureConnectionMode;
  readiness: InfrastructureReadiness;
  reason: InfrastructureReason;
  updatedAtMilliseconds: number;
}

export interface CreateGitConnectionInput {
  connectionId: string;
  provider: GitProvider;
  upstreamOrigin: string;
  credentialSecretId: string;
  credentialGrantId: string;
  active: boolean;
}

export interface CreateRepositoryBindingInput {
  repositoryBindingId: string;
  connectionId: string;
  repositoryPath: string;
  defaultBranch: string;
  access: RepositoryAccess;
  active: boolean;
}

export interface CreateEnvironmentBlueprintInput {
  blueprintId: string;
  version: number;
  displayName: string;
  repositoryBindingId: string;
  executionProfile: string;
  workspaceDiskBytes: number;
  codingAgentProvider: string;
  codingAgentMode: CodingAgentMode;
  requestedModelId: string;
}

export interface CreateEnvironmentInput {
  environmentId: string;
  displayName: string;
  blueprintId: string;
  blueprintVersion: number;
}

export interface Page<T> { items: T[]; page: number; pageSize: number; total: number }

export type ToolPolicyAction = "allow" | "deny" | "require_approval";
export type ToolRequestOrigin = "external_coding_agent" | "runtime_tool";
export type ToolCapability = "workspace_read" | "workspace_change" | "process_execution" | "network_access" | "integration_call" | "external_agent_action" | "unknown";
export interface ToolPolicyRule { ruleId: string; origin: ToolRequestOrigin; capability: ToolCapability; provider?: string; action: ToolPolicyAction }
export interface ToolPolicy { revision: string; defaultAction: Exclude<ToolPolicyAction, "allow">; rules: ToolPolicyRule[]; updatedBy: string; updatedAtMilliseconds: number }
export interface ToolPolicyDraft { defaultAction: Exclude<ToolPolicyAction, "allow">; rules: ToolPolicyRule[] }

export class ApiFailure extends Error {
  constructor(readonly status: number, readonly code: string, readonly retryAfterSeconds?: number) {
    super(code);
    this.name = "ApiFailure";
  }
}

const basePath = "/api/control-management/v1";
const identifier = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u;
const runtimeStates = new Set<RuntimeState>(["provisioning", "ready", "stopping", "stopped", "failed"]);
const workspaceStates = new Set<WorkspaceState>(workspaceStateOptions);
const drivers = new Set<DriverKind>(["local_docker", "remote_docker", "kubernetes"]);
const gitProviders = new Set<GitProvider>(["github", "gitlab", "gitea", "public"]);
const repositoryAccesses = new Set<RepositoryAccess>(["read_only", "read_write"]);
const codingAgentModes = new Set<CodingAgentMode>(["auto", "approve", "smart_approve"]);
const activeFilters = new Set<ActiveFilter>(["true", "false"]);
const toolPolicyActions = new Set<ToolPolicyAction>(["allow", "deny", "require_approval"]);
const toolPolicyDefaults = new Set<ToolPolicy["defaultAction"]>(["deny", "require_approval"]);
const toolOrigins = new Set<ToolRequestOrigin>(["external_coding_agent", "runtime_tool"]);
const toolCapabilities = new Set<ToolCapability>(["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"]);
const toolIdentifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/;
const infrastructureNodeStates = new Set<InfrastructureNodeState>(["not_applicable", "online", "busy", "sleeping", "offline", "stale", "unknown"]);
const infrastructureConnectionModes = new Set<InfrastructureConnectionMode>(["runtime_gateway", "encrypted_relay"]);
const infrastructureReadinessValues = new Set<InfrastructureReadiness>(["ready", "waiting", "unavailable"]);
const infrastructureReasons = new Set<InfrastructureReason>(["ready", "runtime_not_ready", "gateway_not_configured", "node_unregistered", "node_stale", "node_offline", "relay_unsupported"]);

export async function listRuntimes(host: PraxisControlHost, query: PageQuery, signal?: AbortSignal): Promise<Page<RuntimeItem>> {
  const response = await request(host, `/runtimes?${queryString(query, "runtime")}`, signal);
  return parseRuntimePage(await responseJSON(response));
}

export async function listWorkspaces(host: PraxisControlHost, query: PageQuery, signal?: AbortSignal): Promise<Page<WorkspaceItem>> {
  const response = await request(host, `/workspaces?${queryString(query, "workspace")}`, signal);
  return parseWorkspacePage(await responseJSON(response));
}

export async function listInfrastructureStatus(host: PraxisControlHost, query: InfrastructureStatusQuery, signal?: AbortSignal): Promise<Page<InfrastructureStatusItem>> {
  const response = await request(host, `/infrastructure-status?${infrastructureStatusQueryString(query)}`, signal);
  return parseInfrastructureStatusPage(await responseJSON(response));
}

export async function listGitConnections(host: PraxisControlHost, query: GitConnectionQuery, signal?: AbortSignal): Promise<Page<GitConnectionItem>> {
  const response = await request(host, `/git-connections?${gitConnectionQueryString(query)}`, signal);
  return parseGitConnectionPage(await responseJSON(response));
}

export async function listRepositoryBindings(host: PraxisControlHost, query: RepositoryBindingQuery, signal?: AbortSignal): Promise<Page<RepositoryBindingItem>> {
  const response = await request(host, `/repository-bindings?${repositoryBindingQueryString(query)}`, signal);
  return parseRepositoryBindingPage(await responseJSON(response));
}

export async function listEnvironmentBlueprints(host: PraxisControlHost, query: EnvironmentBlueprintQuery, signal?: AbortSignal): Promise<Page<EnvironmentBlueprintItem>> {
  const response = await request(host, `/environment-blueprints?${environmentBlueprintQueryString(query)}`, signal);
  return parseEnvironmentBlueprintPage(await responseJSON(response));
}

export async function listEnvironments(host: PraxisControlHost, query: EnvironmentQuery, signal?: AbortSignal): Promise<Page<EnvironmentItem>> {
  const response = await request(host, `/environments?${environmentQueryString(query)}`, signal);
  return parseEnvironmentPage(await responseJSON(response));
}

export async function listSessionLocator(host: PraxisControlHost, query: SessionLocatorQuery, signal?: AbortSignal): Promise<Page<SessionLocatorItem>> {
  const response = await request(host, `/session-locator?${sessionLocatorQueryString(query)}`, signal);
  return parseSessionLocatorPage(await responseJSON(response));
}

export async function createGitConnection(host: PraxisControlHost, input: CreateGitConnectionInput, idempotencyKey: string, signal?: AbortSignal): Promise<void> {
  const normalized = normalizeGitConnection(input);
  const response = await host.request({
    audience: controlAudience,
    path: `${basePath}/git-connections`,
    init: {
      method: "POST", signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({
        connection_id: normalized.connectionId, provider: normalized.provider, upstream_origin: normalized.upstreamOrigin,
        credential_secret_id: normalized.credentialSecretId, credential_grant_id: normalized.credentialGrantId, active: normalized.active,
      }),
    },
  });
  parseCreatedGitConnection(await responseJSON(response));
}

export async function createRepositoryBinding(host: PraxisControlHost, input: CreateRepositoryBindingInput, idempotencyKey: string, signal?: AbortSignal): Promise<void> {
  const normalized = normalizeRepositoryBinding(input);
  const response = await host.request({
    audience: controlAudience,
    path: `${basePath}/repository-bindings`,
    init: {
      method: "POST", signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({
        repository_binding_id: normalized.repositoryBindingId, connection_id: normalized.connectionId,
        repository_path: normalized.repositoryPath, default_branch: normalized.defaultBranch, access: normalized.access, active: normalized.active,
      }),
    },
  });
  parseCreatedRepositoryBinding(await responseJSON(response));
}

export async function createEnvironmentBlueprint(host: PraxisControlHost, input: CreateEnvironmentBlueprintInput, idempotencyKey: string, signal?: AbortSignal): Promise<EnvironmentBlueprintItem> {
  const normalized = normalizeEnvironmentBlueprint(input);
  const response = await host.request({
    audience: controlAudience,
    path: `${basePath}/environment-blueprints`,
    init: {
      method: "POST", signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({
        blueprint_id: normalized.blueprintId, version: normalized.version, display_name: normalized.displayName,
        repository_binding_id: normalized.repositoryBindingId, execution_profile: normalized.executionProfile,
        workspace_disk_bytes: normalized.workspaceDiskBytes, coding_agent_provider: normalized.codingAgentProvider,
        coding_agent_mode: normalized.codingAgentMode, requested_model_id: normalized.requestedModelId,
      }),
    },
  });
  return parseEnvironmentBlueprint(await responseJSON(response));
}

export async function createEnvironment(host: PraxisControlHost, input: CreateEnvironmentInput, idempotencyKey: string, signal?: AbortSignal): Promise<EnvironmentItem> {
  const normalized = normalizeEnvironment(input);
  const response = await host.request({
    audience: controlAudience,
    path: `${basePath}/environments`,
    init: {
      method: "POST", signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({
        environment_id: normalized.environmentId, display_name: normalized.displayName,
        blueprint_id: normalized.blueprintId, blueprint_version: normalized.blueprintVersion,
      }),
    },
  });
  return parseEnvironment(await responseJSON(response));
}

export function createEnvironmentIdempotencyKey(kind: "blueprint" | "environment"): string {
  const random = globalThis.crypto?.getRandomValues?.bind(globalThis.crypto);
  if (!random) throw new ApiFailure(503, "browser_crypto_unavailable");
  const bytes = random(new Uint8Array(16));
  return `environment-${kind}-${Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("")}`;
}

export function createRepositoryIdempotencyKey(kind: "connection" | "binding"): string {
  const random = globalThis.crypto?.getRandomValues?.bind(globalThis.crypto);
  if (!random) throw new ApiFailure(503, "browser_crypto_unavailable");
  const bytes = random(new Uint8Array(16));
  return `repository-${kind}-${Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("")}`;
}

export async function getToolPolicy(host: PraxisControlHost, signal?: AbortSignal): Promise<ToolPolicy> {
  const response = await host.request({ audience: controlAudience, path: `${basePath}/tool-policy`, init: { method: "GET", headers: { Accept: "application/json" }, signal } });
  const value = parseToolPolicy(await responseJSON(response));
  requirePolicyETag(response, value.revision);
  return value;
}

export async function updateToolPolicy(host: PraxisControlHost, expectedRevision: string, draft: ToolPolicyDraft, idempotencyKey: string, signal?: AbortSignal): Promise<ToolPolicy> {
  if (!toolIdentifier.test(expectedRevision) || !toolIdentifier.test(idempotencyKey)) throw new ApiFailure(400, "invalid_request");
  const normalized = normalizeToolPolicyDraft(draft);
  const response = await host.request({
    audience: controlAudience,
    path: `${basePath}/tool-policy`,
    init: {
      method: "POST", signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", "If-Match": `"${expectedRevision}"`, "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({ default_action: normalized.defaultAction, rules: normalized.rules.map((rule) => ({ rule_id: rule.ruleId, origin: rule.origin, capability: rule.capability, ...(rule.provider ? { provider: rule.provider } : {}), action: rule.action })) }),
    },
  });
  const value = parseToolPolicy(await responseJSON(response));
  requirePolicyETag(response, value.revision);
  return value;
}

export function createToolPolicyIdempotencyKey(): string {
  const random = globalThis.crypto?.getRandomValues?.bind(globalThis.crypto);
  if (!random) throw new ApiFailure(503, "browser_crypto_unavailable");
  const bytes = random(new Uint8Array(16));
  return `tool-policy-${Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("")}`;
}

export function parseToolPolicy(value: unknown): ToolPolicy {
  if (!isRecord(value) || !exactKeys(value, ["revision", "default_action", "rules", "updated_by", "updated_at_ms"]) ||
      !toolIdentifier.test(String(value.revision)) || !toolPolicyDefaults.has(value.default_action as ToolPolicy["defaultAction"]) ||
      !Array.isArray(value.rules) || value.rules.length > 256 || !toolIdentifier.test(String(value.updated_by)) || !validTimestamp(value.updated_at_ms)) invalidResponse();
  const rules = value.rules.map(parseToolPolicyRule); const identifiers = new Set(rules.map((rule) => rule.ruleId));
  if (identifiers.size !== rules.length) invalidResponse();
  return { revision: value.revision as string, defaultAction: value.default_action as ToolPolicy["defaultAction"], rules, updatedBy: value.updated_by as string, updatedAtMilliseconds: value.updated_at_ms as number };
}

function parseToolPolicyRule(value: unknown): ToolPolicyRule {
  if (!isRecord(value) || !exactOptionalKeys(value, ["rule_id", "origin", "capability", "action"], ["provider"]) ||
      !toolIdentifier.test(String(value.rule_id)) || !toolOrigins.has(value.origin as ToolRequestOrigin) || !toolCapabilities.has(value.capability as ToolCapability) ||
      !toolPolicyActions.has(value.action as ToolPolicyAction) || ("provider" in value && !toolIdentifier.test(String(value.provider)))) invalidResponse();
  return { ruleId: value.rule_id as string, origin: value.origin as ToolRequestOrigin, capability: value.capability as ToolCapability, ...(typeof value.provider === "string" ? { provider: value.provider } : {}), action: value.action as ToolPolicyAction };
}

function normalizeToolPolicyDraft(value: ToolPolicyDraft): ToolPolicyDraft {
  if (!value || !toolPolicyDefaults.has(value.defaultAction) || !Array.isArray(value.rules) || value.rules.length > 256) throw new ApiFailure(400, "invalid_request");
  const identifiers = new Set<string>();
  const rules = value.rules.map((rule) => {
    const normalized = { ...rule, ruleId: rule.ruleId.trim(), provider: rule.provider?.trim() || undefined };
    if (!toolIdentifier.test(normalized.ruleId) || identifiers.has(normalized.ruleId) || !toolOrigins.has(normalized.origin) || !toolCapabilities.has(normalized.capability) ||
        !toolPolicyActions.has(normalized.action) || (normalized.provider !== undefined && !toolIdentifier.test(normalized.provider))) throw new ApiFailure(400, "invalid_request");
    identifiers.add(normalized.ruleId); return normalized;
  });
  return { defaultAction: value.defaultAction, rules };
}

function requirePolicyETag(response: Response, revision: string): void { if (response.headers.get("ETag") !== `"${revision}"`) invalidResponse(); }

function request(host: PraxisControlHost, path: string, signal?: AbortSignal): Promise<Response> {
  return host.request({
    audience: controlAudience,
    path: basePath + path,
    init: { method: "GET", headers: { Accept: "application/json" }, signal },
  });
}

export function parseRuntimePage(value: unknown): Page<RuntimeItem> {
  const page = parsePage(value);
  return { ...page, items: page.items.map(parseRuntime) };
}

export function parseWorkspacePage(value: unknown): Page<WorkspaceItem> {
  const page = parsePage(value);
  return { ...page, items: page.items.map(parseWorkspace) };
}

export function parseInfrastructureStatusPage(value: unknown): Page<InfrastructureStatusItem> {
  const page = parsePage(value);
  return { ...page, items: page.items.map(parseInfrastructureStatus) };
}

export function parseGitConnectionPage(value: unknown): Page<GitConnectionItem> {
  const page = parsePage(value);
  return { ...page, items: page.items.map(parseGitConnection) };
}

export function parseRepositoryBindingPage(value: unknown): Page<RepositoryBindingItem> {
  const page = parsePage(value);
  return { ...page, items: page.items.map(parseRepositoryBinding) };
}

export function parseEnvironmentBlueprintPage(value: unknown): Page<EnvironmentBlueprintItem> {
  const page = parsePage(value);
  return { ...page, items: page.items.map(parseEnvironmentBlueprint) };
}

export function parseEnvironmentPage(value: unknown): Page<EnvironmentItem> {
  const page = parsePage(value);
  return { ...page, items: page.items.map(parseEnvironment) };
}

export function parseSessionLocatorPage(value: unknown): Page<SessionLocatorItem> {
  const page = parsePage(value);
  return { ...page, items: page.items.map(parseSessionLocator) };
}

function parsePage(value: unknown): Page<unknown> {
  if (!isRecord(value) || !exactKeys(value, ["items", "page", "page_size", "total"]) || !Array.isArray(value.items) || value.items.length > 100 ||
      !positiveInteger(value.page) || !positiveInteger(value.page_size) || value.page_size > 100 || !nonNegativeInteger(value.total) ||
      value.items.length > value.page_size || value.page > 100_000) invalidResponse();
  return { items: value.items, page: value.page, pageSize: value.page_size, total: value.total };
}

function parseRuntime(value: unknown): RuntimeItem {
  if (!isRecord(value)) invalidResponse();
  const required = ["runtime_id", "user_id", "execution_profile", "driver", "image_reference", "image_digest", "cpu_count", "memory_bytes", "volume_bytes", "pid_limit", "idle_timeout_ms", "read_only_root_fs", "security_profile_revision", "network_policy_revision", "fencing_revision", "state", "created_at_ms", "updated_at_ms"];
  const optional = ["observed_at_ms"];
  if (!exactOptionalKeys(value, required, optional) || !validIdentifier(value.runtime_id) || !validIdentifier(value.user_id) || !validIdentifier(value.execution_profile) ||
      !drivers.has(value.driver as DriverKind) || !validText(value.image_reference, 512) || !validDigest(value.image_digest) ||
      !positiveInteger(value.cpu_count) || value.cpu_count > 64 || !positiveInteger(value.memory_bytes) || !positiveInteger(value.volume_bytes) ||
      !positiveInteger(value.pid_limit) || value.pid_limit > 32_768 || !positiveInteger(value.idle_timeout_ms) || typeof value.read_only_root_fs !== "boolean" ||
      !validIdentifier(value.security_profile_revision) || !validIdentifier(value.network_policy_revision) || !positiveInteger(value.fencing_revision) ||
      !runtimeStates.has(value.state as RuntimeState) || !validTimestamp(value.created_at_ms) || !validTimestamp(value.updated_at_ms) || value.updated_at_ms < value.created_at_ms ||
      ("observed_at_ms" in value && (!validTimestamp(value.observed_at_ms) || value.observed_at_ms < value.created_at_ms))) invalidResponse();
  const driver = value.driver as DriverKind;
  if (value.state === "ready" && !("observed_at_ms" in value)) invalidResponse();
  return {
    runtimeId: value.runtime_id as string, userId: value.user_id as string, executionProfile: value.execution_profile as string,
    driver, imageReference: value.image_reference as string,
    imageDigest: value.image_digest as string, cpuCount: value.cpu_count as number, memoryBytes: value.memory_bytes as number,
    volumeBytes: value.volume_bytes as number, pidLimit: value.pid_limit as number, idleTimeoutMilliseconds: value.idle_timeout_ms as number,
    readOnlyRootFS: value.read_only_root_fs as boolean, securityProfileRevision: value.security_profile_revision as string,
    networkPolicyRevision: value.network_policy_revision as string, fencingRevision: value.fencing_revision as number,
    state: value.state as RuntimeState, ...(typeof value.observed_at_ms === "number" ? { observedAtMilliseconds: value.observed_at_ms } : {}),
    createdAtMilliseconds: value.created_at_ms as number, updatedAtMilliseconds: value.updated_at_ms as number,
  };
}

function parseInfrastructureStatus(value: unknown): InfrastructureStatusItem {
  const required = ["runtime_id", "user_id", "execution_profile", "driver", "runtime_state", "node_state", "connection_mode", "readiness", "reason", "updated_at_ms"];
  if (!isRecord(value) || !exactOptionalKeys(value, required, ["node_last_seen_at_ms"]) || !validIdentifier(value.runtime_id) ||
      !validIdentifier(value.user_id) || !validIdentifier(value.execution_profile) || !drivers.has(value.driver as DriverKind) ||
      !runtimeStates.has(value.runtime_state as RuntimeState) || !infrastructureNodeStates.has(value.node_state as InfrastructureNodeState) ||
      !infrastructureConnectionModes.has(value.connection_mode as InfrastructureConnectionMode) ||
      !infrastructureReadinessValues.has(value.readiness as InfrastructureReadiness) || !infrastructureReasons.has(value.reason as InfrastructureReason) ||
      !validTimestamp(value.updated_at_ms) || ("node_last_seen_at_ms" in value && !validTimestamp(value.node_last_seen_at_ms))) invalidResponse();
  const driver = value.driver as DriverKind; const nodeState = value.node_state as InfrastructureNodeState;
  if (driver === "remote_docker") {
    if (value.connection_mode !== "encrypted_relay" || nodeState === "not_applicable" || (nodeState === "unknown") !== !("node_last_seen_at_ms" in value)) invalidResponse();
  } else if (value.connection_mode !== "runtime_gateway" || nodeState !== "not_applicable" || "node_last_seen_at_ms" in value) invalidResponse();
  if (value.readiness === "ready" ? value.reason !== "ready" : value.readiness === "waiting" ? value.reason !== "runtime_not_ready" : value.reason === "ready" || value.reason === "runtime_not_ready") invalidResponse();
  return {
    runtimeId: value.runtime_id as string, userId: value.user_id as string, executionProfile: value.execution_profile as string,
    driver, runtimeState: value.runtime_state as RuntimeState, nodeState,
    ...(typeof value.node_last_seen_at_ms === "number" ? { nodeLastSeenAtMilliseconds: value.node_last_seen_at_ms } : {}),
    connectionMode: value.connection_mode as InfrastructureConnectionMode, readiness: value.readiness as InfrastructureReadiness,
    reason: value.reason as InfrastructureReason, updatedAtMilliseconds: value.updated_at_ms as number,
  };
}

function parseWorkspace(value: unknown): WorkspaceItem {
  const keys = ["workspace_id", "runtime_id", "user_id", "execution_profile", "relative_path", "state", "created_at_ms", "updated_at_ms"];
  if (!isRecord(value) || !exactKeys(value, keys) || !validIdentifier(value.workspace_id) || !validIdentifier(value.runtime_id) ||
      !validIdentifier(value.user_id) || !validIdentifier(value.execution_profile) || value.relative_path !== `/workspaces/${value.workspace_id}` ||
      !workspaceStates.has(value.state as WorkspaceState) || !validTimestamp(value.created_at_ms) || !validTimestamp(value.updated_at_ms) || value.updated_at_ms < value.created_at_ms) invalidResponse();
  return {
    workspaceId: value.workspace_id, runtimeId: value.runtime_id, userId: value.user_id, executionProfile: value.execution_profile,
    relativePath: value.relative_path, state: value.state as WorkspaceState, createdAtMilliseconds: value.created_at_ms, updatedAtMilliseconds: value.updated_at_ms,
  } as WorkspaceItem;
}

function parseGitConnection(value: unknown): GitConnectionItem {
  const keys = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active", "created_at_ms", "updated_at_ms"];
  if (!isRecord(value) || !exactKeys(value, keys) || !validIdentifier(value.connection_id) || !gitProviders.has(value.provider as GitProvider) ||
      !validHTTPSOrigin(value.upstream_origin) || typeof value.credential_configured !== "boolean" || !validDigest(value.revision) || typeof value.active !== "boolean" ||
      !validTimestamp(value.created_at_ms) || !validTimestamp(value.updated_at_ms) || value.updated_at_ms < value.created_at_ms ||
      value.credential_configured === (value.provider === "public")) invalidResponse();
  return {
    connectionId: value.connection_id, provider: value.provider, upstreamOrigin: value.upstream_origin,
    credentialConfigured: value.credential_configured, revision: value.revision, active: value.active,
    createdAtMilliseconds: value.created_at_ms, updatedAtMilliseconds: value.updated_at_ms,
  } as GitConnectionItem;
}

function parseRepositoryBinding(value: unknown): RepositoryBindingItem {
  const keys = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active", "created_at_ms", "updated_at_ms"];
  if (!isRecord(value) || !exactKeys(value, keys) || !validIdentifier(value.repository_binding_id) || !validIdentifier(value.connection_id) ||
      !validRepositoryPath(value.repository_path) || !validOptionalText(value.default_branch, 255) || !repositoryAccesses.has(value.access as RepositoryAccess) ||
      !validDigest(value.revision) || typeof value.active !== "boolean" || !validTimestamp(value.created_at_ms) || !validTimestamp(value.updated_at_ms) ||
      value.updated_at_ms < value.created_at_ms) invalidResponse();
  return {
    repositoryBindingId: value.repository_binding_id, connectionId: value.connection_id, repositoryPath: value.repository_path,
    defaultBranch: value.default_branch, access: value.access, revision: value.revision, active: value.active,
    createdAtMilliseconds: value.created_at_ms, updatedAtMilliseconds: value.updated_at_ms,
  } as RepositoryBindingItem;
}

export function parseEnvironmentBlueprint(value: unknown): EnvironmentBlueprintItem {
  const keys = [
    "blueprint_id", "version", "display_name", "repository_binding_id", "repository_binding_revision", "execution_profile",
    "workspace_disk_bytes", "coding_agent_provider", "coding_agent_mode", "requested_model_id", "revision", "active",
    "created_by_user_id", "created_at_ms", "updated_at_ms",
  ];
  if (!isRecord(value) || !exactKeys(value, keys) || !validIdentifier(value.blueprint_id) || !positiveInteger(value.version) ||
      !validPlainText(value.display_name, 128) || !validIdentifier(value.repository_binding_id) || !validDigest(value.repository_binding_revision) ||
      !validIdentifier(value.execution_profile) || !positiveInteger(value.workspace_disk_bytes) || !validIdentifier(value.coding_agent_provider) ||
      !codingAgentModes.has(value.coding_agent_mode as CodingAgentMode) || !validOptionalPlainText(value.requested_model_id, 256) ||
      !validDigest(value.revision) || typeof value.active !== "boolean" || !validIdentifier(value.created_by_user_id) ||
      !validTimestamp(value.created_at_ms) || !validTimestamp(value.updated_at_ms) || value.updated_at_ms < value.created_at_ms) invalidResponse();
  return {
    blueprintId: value.blueprint_id, version: value.version, displayName: value.display_name,
    repositoryBindingId: value.repository_binding_id, repositoryBindingRevision: value.repository_binding_revision,
    executionProfile: value.execution_profile, workspaceDiskBytes: value.workspace_disk_bytes,
    codingAgentProvider: value.coding_agent_provider, codingAgentMode: value.coding_agent_mode,
    requestedModelId: value.requested_model_id, revision: value.revision, active: value.active,
    createdByUserId: value.created_by_user_id, createdAtMilliseconds: value.created_at_ms, updatedAtMilliseconds: value.updated_at_ms,
  } as EnvironmentBlueprintItem;
}

export function parseEnvironment(value: unknown): EnvironmentItem {
  const keys = [
    "environment_id", "owner_user_id", "display_name", "blueprint_id", "blueprint_version", "blueprint_revision",
    "revision", "active", "created_at_ms", "updated_at_ms",
  ];
  if (!isRecord(value) || !exactKeys(value, keys) || !validIdentifier(value.environment_id) || !validIdentifier(value.owner_user_id) ||
      !validPlainText(value.display_name, 128) || !validIdentifier(value.blueprint_id) || !positiveInteger(value.blueprint_version) ||
      !validDigest(value.blueprint_revision) || !validDigest(value.revision) || typeof value.active !== "boolean" ||
      !validTimestamp(value.created_at_ms) || !validTimestamp(value.updated_at_ms) || value.updated_at_ms < value.created_at_ms) invalidResponse();
  return {
    environmentId: value.environment_id, ownerUserId: value.owner_user_id, displayName: value.display_name,
    blueprintId: value.blueprint_id, blueprintVersion: value.blueprint_version, blueprintRevision: value.blueprint_revision,
    revision: value.revision, active: value.active, createdAtMilliseconds: value.created_at_ms, updatedAtMilliseconds: value.updated_at_ms,
  } as EnvironmentItem;
}

function parseSessionLocator(value: unknown): SessionLocatorItem {
  const keys = ["session_id", "workspace_id", "user_id", "first_observed_at_ms", "last_observed_at_ms"];
  if (!isRecord(value) || !exactKeys(value, keys) || !validIdentifier(value.session_id) || !validIdentifier(value.workspace_id) ||
      !validIdentifier(value.user_id) || !validTimestamp(value.first_observed_at_ms) || !validTimestamp(value.last_observed_at_ms) ||
      value.last_observed_at_ms < value.first_observed_at_ms) invalidResponse();
  return {
    sessionId: value.session_id, workspaceId: value.workspace_id, userId: value.user_id,
    firstObservedAtMilliseconds: value.first_observed_at_ms, lastObservedAtMilliseconds: value.last_observed_at_ms,
  } as SessionLocatorItem;
}

function parseCreatedGitConnection(value: unknown): void {
  const keys = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active"];
  if (!isRecord(value) || !exactKeys(value, keys) || !validIdentifier(value.connection_id) || !gitProviders.has(value.provider as GitProvider) ||
      !validHTTPSOrigin(value.upstream_origin) || typeof value.credential_configured !== "boolean" || !validDigest(value.revision) || typeof value.active !== "boolean" ||
      value.credential_configured === (value.provider === "public")) invalidResponse();
}

function parseCreatedRepositoryBinding(value: unknown): void {
  const keys = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active"];
  if (!isRecord(value) || !exactKeys(value, keys) || !validIdentifier(value.repository_binding_id) || !validIdentifier(value.connection_id) ||
      !validRepositoryPath(value.repository_path) || !validOptionalText(value.default_branch, 255) || !repositoryAccesses.has(value.access as RepositoryAccess) ||
      !validDigest(value.revision) || typeof value.active !== "boolean") invalidResponse();
}

function queryString(query: PageQuery, resource: "runtime" | "workspace"): string {
  if (!positiveInteger(query.page) || query.page > 100_000 || !positiveInteger(query.pageSize) || query.pageSize > 100 ||
      !["updated_at", "created_at", "state", "user_id"].includes(query.sort) || !["asc", "desc"].includes(query.direction)) throw new ApiFailure(400, "invalid_request");
  const values = new URLSearchParams({ page: String(query.page), page_size: String(query.pageSize), sort: query.sort, direction: query.direction });
  if (resource === "runtime" && query.runtimeId || resource === "workspace" && query.driver) throw new ApiFailure(400, "invalid_request");
  if (query.state) values.set("state", query.state);
  if (resource === "runtime" && query.driver) values.set("driver", query.driver);
  if (resource === "workspace" && query.runtimeId) { assertIdentifier(query.runtimeId); values.set("runtime_id", query.runtimeId); }
  if (query.userId) { assertIdentifier(query.userId); values.set("user_id", query.userId); }
  if (query.executionProfile) { assertIdentifier(query.executionProfile); values.set("execution_profile", query.executionProfile); }
  return values.toString();
}

function gitConnectionQueryString(query: GitConnectionQuery): string {
  const values = repositoryPageQuery(query, ["updated_at", "created_at", "connection_id", "provider"]);
  if (query.provider) { if (!gitProviders.has(query.provider)) throw new ApiFailure(400, "invalid_request"); values.set("provider", query.provider); }
  if (query.active) { if (!activeFilters.has(query.active)) throw new ApiFailure(400, "invalid_request"); values.set("active", query.active); }
  return values.toString();
}

function repositoryBindingQueryString(query: RepositoryBindingQuery): string {
  const values = repositoryPageQuery(query, ["updated_at", "created_at", "repository_binding_id", "repository_path", "access"]);
  if (query.connectionId) { assertIdentifier(query.connectionId); values.set("connection_id", query.connectionId); }
  if (query.access) { if (!repositoryAccesses.has(query.access)) throw new ApiFailure(400, "invalid_request"); values.set("access", query.access); }
  if (query.active) { if (!activeFilters.has(query.active)) throw new ApiFailure(400, "invalid_request"); values.set("active", query.active); }
  return values.toString();
}

function environmentBlueprintQueryString(query: EnvironmentBlueprintQuery): string {
  const values = repositoryPageQuery(query, ["updated_at", "created_at", "blueprint_id", "display_name", "execution_profile"]);
  if (query.executionProfile) { assertIdentifier(query.executionProfile); values.set("execution_profile", query.executionProfile); }
  if (query.codingAgentProvider) { assertIdentifier(query.codingAgentProvider); values.set("coding_agent_provider", query.codingAgentProvider); }
  if (query.active) { if (!activeFilters.has(query.active)) throw new ApiFailure(400, "invalid_request"); values.set("active", query.active); }
  return values.toString();
}

function environmentQueryString(query: EnvironmentQuery): string {
  const values = repositoryPageQuery(query, ["updated_at", "created_at", "environment_id", "display_name", "owner_user_id"]);
  if (query.ownerUserId) { assertIdentifier(query.ownerUserId); values.set("owner_user_id", query.ownerUserId); }
  if (query.blueprintId) { assertIdentifier(query.blueprintId); values.set("blueprint_id", query.blueprintId); }
  if (query.active) { if (!activeFilters.has(query.active)) throw new ApiFailure(400, "invalid_request"); values.set("active", query.active); }
  return values.toString();
}

function sessionLocatorQueryString(query: SessionLocatorQuery): string {
  const values = repositoryPageQuery(query, ["last_observed_at", "first_observed_at", "user_id"]);
  if (query.sessionId) { assertIdentifier(query.sessionId); values.set("session_id", query.sessionId); }
  if (query.workspaceId) { assertIdentifier(query.workspaceId); values.set("workspace_id", query.workspaceId); }
  if (query.userId) { assertIdentifier(query.userId); values.set("user_id", query.userId); }
  return values.toString();
}

function infrastructureStatusQueryString(query: InfrastructureStatusQuery): string {
  const values = repositoryPageQuery(query, ["updated_at", "state", "user_id"]);
  if (query.driver) { if (!drivers.has(query.driver)) throw new ApiFailure(400, "invalid_request"); values.set("driver", query.driver); }
  if (query.userId) { assertIdentifier(query.userId); values.set("user_id", query.userId); }
  if (query.executionProfile) { assertIdentifier(query.executionProfile); values.set("execution_profile", query.executionProfile); }
  return values.toString();
}

function repositoryPageQuery(query: { page: number; pageSize: number; sort: string; direction: SortDirection }, sortFields: string[]): URLSearchParams {
  if (!positiveInteger(query.page) || query.page > 100_000 || !positiveInteger(query.pageSize) || query.pageSize > 100 ||
      !sortFields.includes(query.sort) || !["asc", "desc"].includes(query.direction)) throw new ApiFailure(400, "invalid_request");
  return new URLSearchParams({ page: String(query.page), page_size: String(query.pageSize), sort: query.sort, direction: query.direction });
}

function normalizeGitConnection(input: CreateGitConnectionInput): CreateGitConnectionInput {
  const value = {
    ...input, connectionId: input.connectionId.trim(), upstreamOrigin: input.upstreamOrigin.trim(),
    credentialSecretId: input.credentialSecretId.trim(), credentialGrantId: input.credentialGrantId.trim(),
  };
  if (!validIdentifier(value.connectionId) || !gitProviders.has(value.provider) || !validHTTPSOrigin(value.upstreamOrigin) || typeof value.active !== "boolean" ||
      value.provider === "public" && (value.credentialSecretId !== "" || value.credentialGrantId !== "") ||
      value.provider !== "public" && (!validIdentifier(value.credentialSecretId) || !validIdentifier(value.credentialGrantId))) throw new ApiFailure(400, "invalid_request");
  return value;
}

function normalizeRepositoryBinding(input: CreateRepositoryBindingInput): CreateRepositoryBindingInput {
  const value = {
    ...input, repositoryBindingId: input.repositoryBindingId.trim(), connectionId: input.connectionId.trim(),
    repositoryPath: input.repositoryPath.trim().replace(/^\/+|\/+$/g, ""), defaultBranch: input.defaultBranch.trim(),
  };
  if (!validIdentifier(value.repositoryBindingId) || !validIdentifier(value.connectionId) || !validRepositoryPath(value.repositoryPath) ||
      !validOptionalText(value.defaultBranch, 255) || !repositoryAccesses.has(value.access) || typeof value.active !== "boolean") throw new ApiFailure(400, "invalid_request");
  return value;
}

function normalizeEnvironmentBlueprint(input: CreateEnvironmentBlueprintInput): CreateEnvironmentBlueprintInput {
  const value = {
    ...input,
    blueprintId: input.blueprintId.trim(), displayName: input.displayName.trim(), repositoryBindingId: input.repositoryBindingId.trim(),
    executionProfile: input.executionProfile.trim(), codingAgentProvider: input.codingAgentProvider.trim(), requestedModelId: input.requestedModelId.trim(),
  };
  if (!validIdentifier(value.blueprintId) || !positiveInteger(value.version) || !validPlainText(value.displayName, 128) ||
      !validIdentifier(value.repositoryBindingId) || !validIdentifier(value.executionProfile) || !positiveInteger(value.workspaceDiskBytes) ||
      value.workspaceDiskBytes > 4 * 1024 ** 4 || !validIdentifier(value.codingAgentProvider) || !codingAgentModes.has(value.codingAgentMode) ||
      !validOptionalPlainText(value.requestedModelId, 256)) throw new ApiFailure(400, "invalid_request");
  return value;
}

function normalizeEnvironment(input: CreateEnvironmentInput): CreateEnvironmentInput {
  const value = {
    ...input,
    environmentId: input.environmentId.trim(), displayName: input.displayName.trim(), blueprintId: input.blueprintId.trim(),
  };
  if (!validIdentifier(value.environmentId) || !validPlainText(value.displayName, 128) || !validIdentifier(value.blueprintId) ||
      !positiveInteger(value.blueprintVersion)) throw new ApiFailure(400, "invalid_request");
  return value;
}

async function responseJSON(response: Response): Promise<unknown> {
  if (!response.ok) throw await failureFrom(response);
  if (response.headers.get("Content-Type")?.split(";", 1)[0]?.trim().toLowerCase() !== "application/json") invalidResponse();
  const text = await readLimitedText(response, 256 * 1024);
  try { return JSON.parse(text) as unknown; } catch { invalidResponse(); }
}

async function failureFrom(response: Response): Promise<ApiFailure> {
  let code = "request_failed";
  try {
    const value = JSON.parse(await readLimitedText(response, 8 * 1024)) as unknown;
    if (isRecord(value) && exactKeys(value, ["error"]) && validErrorCode(value.error)) code = value.error;
  } catch { /* Dependency details intentionally collapse to a stable local failure. */ }
  const retryAfter = Number(response.headers.get("Retry-After"));
  return new ApiFailure(response.status, code, Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter, 3600) : undefined);
}

async function readLimitedText(response: Response, limit: number): Promise<string> {
  const declared = Number(response.headers.get("Content-Length"));
  if (Number.isFinite(declared) && declared > limit) throw new ApiFailure(502, "response_too_large");
  if (!response.body) return "";
  const reader = response.body.getReader(); const decoder = new TextDecoder(); let size = 0; let result = "";
  for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > limit) { await reader.cancel(); throw new ApiFailure(502, "response_too_large"); } result += decoder.decode(value, { stream: true }); }
  return result + decoder.decode();
}

function assertIdentifier(value: string): void { if (!validIdentifier(value)) throw new ApiFailure(400, "invalid_request"); }
function validIdentifier(value: unknown): value is string { return typeof value === "string" && identifier.test(value); }
function validText(value: unknown, maximum: number): value is string { return typeof value === "string" && value.length > 0 && value.length <= maximum && !/[\u0000-\u001f\u007f]/.test(value); }
function validOptionalText(value: unknown, maximum: number): value is string { return value === "" || validText(value, maximum); }
function validPlainText(value: unknown, maximum: number): value is string { return validText(value, maximum) && !/[<>]/.test(value); }
function validOptionalPlainText(value: unknown, maximum: number): value is string { return value === "" || validPlainText(value, maximum); }
function validRepositoryPath(value: unknown): value is string { return typeof value === "string" && value.length > 0 && value.length <= 512 && /^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(value) && !value.split("/").includes(".."); }
function validHTTPSOrigin(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 1024 || !/^https:\/\/[^/?#]+$/.test(value)) return false;
  try { const parsed = new URL(value); return parsed.protocol === "https:" && parsed.username === "" && parsed.password === "" && parsed.pathname === "/" && parsed.search === "" && parsed.hash === ""; } catch { return false; }
}
function validDigest(value: unknown): value is string { return typeof value === "string" && /^sha256:[0-9a-f]{64}$/.test(value); }
function validTimestamp(value: unknown): value is number { return nonNegativeInteger(value) && value >= 946684800000 && value <= 4102444800000; }
function positiveInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value > 0; }
function nonNegativeInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value >= 0; }
function validErrorCode(value: unknown): value is string { return typeof value === "string" && /^[a-z][a-z0-9_]{0,63}$/.test(value); }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function exactKeys(value: Record<string, unknown>, expected: string[]): boolean { const actual = Object.keys(value).sort(); const sorted = [...expected].sort(); return actual.length === sorted.length && actual.every((key, index) => key === sorted[index]); }
function exactOptionalKeys(value: Record<string, unknown>, required: string[], optional: string[]): boolean { const keys = Object.keys(value); return required.every((key) => keys.includes(key)) && keys.every((key) => required.includes(key) || optional.includes(key)); }
function invalidResponse(): never { throw new ApiFailure(502, "invalid_response"); }
