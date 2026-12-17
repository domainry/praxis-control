import assert from "node:assert/strict";
import test from "node:test";
import {
  ApiFailure, createEnvironment, createEnvironmentBlueprint, createGitConnection, createRepositoryBinding, getToolPolicy,
  listEnvironmentBlueprints, listEnvironments, listGitConnections, listInfrastructureStatus, listRepositoryBindings, listRuntimes, listSessionLocator, listWorkspaces,
  parseEnvironmentBlueprintPage, parseEnvironmentPage, parseGitConnectionPage, parseInfrastructureStatusPage, parseRepositoryBindingPage,
  parseRuntimePage, parseSessionLocatorPage, parseToolPolicy, parseWorkspacePage, updateToolPolicy,
} from "./project-client";
import type { BrokerRequest, PraxisControlHost } from "./contracts";
import { runtimeWire, workspaceWire } from "./test/fixtures";

test("runtime parser accepts the low-sensitivity projection and rejects leaked authority fields", () => {
  assert.equal(parseRuntimePage({ items: [runtimeWire], page: 1, page_size: 25, total: 1 }).items[0]?.runtimeId, "runtime-a");
  for (const field of ["tenant_id", "owner_key", "endpoint", "runtime_token", "secret_value", "tool_output"]) {
    assert.throws(() => parseRuntimePage({ items: [{ ...runtimeWire, [field]: "sensitive" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
  }
});

test("workspace projections accept the lifecycle states defined by Runtime Control", () => {
  const states = ["pending", "starting", "ready", "stopping", "stopped", "sleeping", "unavailable", "failed", "deleting"];
  const page = { page: 1, page_size: 25, total: 1 };
  for (const state of states) {
    assert.equal(parseWorkspacePage({ ...page, items: [{ ...workspaceWire, state }] }).items[0]?.state, state);
  }
  assert.throws(() => parseWorkspacePage({ ...page, items: [{ ...workspaceWire, state: "invalid" }] }), ApiFailure);
});

test("workspace parser binds the relative path to the workspace and rejects host paths", () => {
  assert.equal(parseWorkspacePage({ items: [workspaceWire], page: 1, page_size: 25, total: 1 }).items[0]?.workspaceId, "workspace-a");
  assert.throws(() => parseWorkspacePage({ items: [{ ...workspaceWire, relative_path: "/var/lib/workspace-a" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
  assert.throws(() => parseWorkspacePage({ items: [{ ...workspaceWire, tenant_id: "tenant-a" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
});

test("client uses the Console broker without self-reported identity or credentials", async () => {
  const requests: BrokerRequest[] = [];
  const host: PraxisControlHost = { locale: "en-US", hasCapability: () => true, async request(input) { requests.push(input); return jsonResponse({ items: [runtimeWire], page: 1, page_size: 25, total: 1 }); } };
  await listRuntimes(host, { page: 1, pageSize: 25, sort: "updated_at", direction: "desc", state: "ready", userId: "user-a" });
  assert.equal(requests[0]?.audience, "praxis-control");
  assert.match(requests[0]?.path ?? "", /^\/api\/control-management\/v1\/runtimes\?/);
  assert.equal(requests[0]?.path.includes("tenant"), false);
  const headers = new Headers(requests[0]?.init?.headers);
  assert.equal(headers.has("Authorization"), false);
  assert.equal(headers.has("Cookie"), false);
  assert.equal(headers.has("X-Tenant-ID"), false);
  assert.equal(requests[0]?.init?.method, "GET");
  assert.equal(requests[0]?.init?.body, undefined);
});

test("workspace runtime filter is explicit and never creates a tenant selector", async () => {
  const requests: BrokerRequest[] = [];
  const host: PraxisControlHost = { locale: "en-US", hasCapability: () => true, async request(input) { requests.push(input); return jsonResponse({ items: [workspaceWire], page: 1, page_size: 100, total: 1 }); } };
  await listWorkspaces(host, { page: 1, pageSize: 100, sort: "created_at", direction: "asc", runtimeId: "runtime-a" });
  assert.equal(requests[0]?.path.includes("runtime_id=runtime-a"), true);
  assert.equal(requests[0]?.path.includes("tenant"), false);
  await assert.rejects(() => listRuntimes(host, { page: 1, pageSize: 25, sort: "updated_at", direction: "desc", runtimeId: "runtime-a" }), ApiFailure);
});

test("infrastructure status parser and broker omit shared topology and browser identity", async () => {
  assert.equal(parseInfrastructureStatusPage({ items: [infrastructureWire], page: 1, page_size: 25, total: 1 }).items[0]?.readiness, "ready");
  for (const field of ["tenant_id", "node_id", "public_key", "endpoint", "capacity", "route_id", "ticket", "access_token", "capabilities_json"]) {
    assert.throws(() => parseInfrastructureStatusPage({ items: [{ ...infrastructureWire, [field]: "sensitive" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
  }
  const requests: BrokerRequest[] = [];
  const host: PraxisControlHost = { locale: "en-US", hasCapability: () => true, async request(input) { requests.push(input); return jsonResponse({ items: [infrastructureWire], page: 1, page_size: 25, total: 1 }); } };
  await listInfrastructureStatus(host, { page: 1, pageSize: 25, sort: "updated_at", direction: "desc", driver: "remote_docker", userId: "user-a" });
  assert.match(requests[0]?.path ?? "", /^\/api\/control-management\/v1\/infrastructure-status\?/);
  assert.equal(requests[0]?.path.includes("tenant"), false);
  const headers = new Headers(requests[0]?.init?.headers);
  assert.equal(headers.has("Authorization"), false);
  assert.equal(headers.has("Cookie"), false);
  assert.equal(headers.has("X-Tenant-ID"), false);
});

test("repository parsers reject credential references and authority fields in list responses", () => {
  assert.equal(parseGitConnectionPage({ items: [gitConnectionWire], page: 1, page_size: 25, total: 1 }).items[0]?.credentialConfigured, true);
  assert.equal(parseRepositoryBindingPage({ items: [repositoryBindingWire], page: 1, page_size: 25, total: 1 }).items[0]?.repositoryPath, "acme/repository");
  for (const field of ["tenant_id", "credential_secret_id", "credential_grant_id", "access_token", "secret_value", "runtime_endpoint"]) {
    assert.throws(() => parseGitConnectionPage({ items: [{ ...gitConnectionWire, [field]: "sensitive" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
    assert.throws(() => parseRepositoryBindingPage({ items: [{ ...repositoryBindingWire, [field]: "sensitive" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
  }
  assert.throws(() => parseGitConnectionPage({ items: [{ ...gitConnectionWire, provider: "public", credential_configured: true }], page: 1, page_size: 25, total: 1 }), ApiFailure);
  assert.throws(() => parseRepositoryBindingPage({ items: [{ ...repositoryBindingWire, repository_path: "../other" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
});

test("repository client keeps tenant and browser credentials out of broker requests", async () => {
  const requests: BrokerRequest[] = [];
  const host: PraxisControlHost = {
    locale: "en-US", hasCapability: () => true,
    async request(input) {
      requests.push(input);
      if (input.path.includes("repository-bindings") && input.init?.method === "POST") return jsonResponse(createdRepositoryBindingWire, {}, 201);
      if (input.path.includes("repository-bindings")) return jsonResponse({ items: [repositoryBindingWire], page: 1, page_size: 25, total: 1 });
      if (input.init?.method === "POST") return jsonResponse(createdGitConnectionWire, {}, 201);
      return jsonResponse({ items: [gitConnectionWire], page: 1, page_size: 25, total: 1 });
    },
  };
  await listGitConnections(host, { page: 1, pageSize: 25, sort: "updated_at", direction: "desc", provider: "github", active: "true" });
  await listRepositoryBindings(host, { page: 1, pageSize: 25, sort: "repository_path", direction: "asc", connectionId: "connection-a" });
  await createGitConnection(host, { connectionId: "connection-b", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "secret-reference", credentialGrantId: "grant-reference", active: true }, "repository-connection-0123456789abcdef0123456789abcdef");
  await createRepositoryBinding(host, { repositoryBindingId: "binding-b", connectionId: "connection-b", repositoryPath: "acme/other", defaultBranch: "main", access: "read_only", active: true }, "repository-binding-0123456789abcdef0123456789abcdef");
  assert.equal(requests.length, 4);
  for (const request of requests) {
    assert.equal(request.path.includes("tenant"), false);
    const headers = new Headers(request.init?.headers);
    assert.equal(headers.has("Authorization"), false);
    assert.equal(headers.has("Cookie"), false);
    assert.equal(headers.has("X-Tenant-ID"), false);
  }
  assert.deepEqual(Object.keys(JSON.parse(String(requests[2]?.init?.body))).sort(), ["active", "connection_id", "credential_grant_id", "credential_secret_id", "provider", "upstream_origin"]);
  await assert.rejects(() => createGitConnection(host, { connectionId: "public-a", provider: "public", upstreamOrigin: "https://github.com", credentialSecretId: "secret-reference", credentialGrantId: "grant-reference", active: true }, "repository-connection-abcdef0123456789abcdef0123456789"), ApiFailure);
});

test("environment parsers reject authority, secret, topology, and executable fields", () => {
  assert.equal(parseEnvironmentBlueprintPage({ items: [environmentBlueprintWire], page: 1, page_size: 25, total: 1 }).items[0]?.executionProfile, "standard");
  assert.equal(parseEnvironmentPage({ items: [environmentWire], page: 1, page_size: 25, total: 1 }).items[0]?.ownerUserId, "user-a");
  for (const field of ["tenant_id", "secret_id", "grant_id", "provider_token", "environment_variables", "runtime_id", "node_id", "endpoint", "tool_payload", "template_code"]) {
    assert.throws(() => parseEnvironmentBlueprintPage({ items: [{ ...environmentBlueprintWire, [field]: "sensitive" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
    assert.throws(() => parseEnvironmentPage({ items: [{ ...environmentWire, [field]: "sensitive" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
  }
  assert.throws(() => parseEnvironmentBlueprintPage({ items: [{ ...environmentBlueprintWire, display_name: "<script>" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
});

test("environment client derives identity server-side and sends only immutable non-secret configuration", async () => {
  const requests: BrokerRequest[] = [];
  const host: PraxisControlHost = {
    locale: "en-US", hasCapability: () => true,
    async request(input) {
      requests.push(input);
      if (input.init?.method === "POST" && input.path.includes("environment-blueprints")) return jsonResponse(environmentBlueprintWire, {}, 201);
      if (input.init?.method === "POST") return jsonResponse(environmentWire, {}, 201);
      if (input.path.includes("environment-blueprints")) return jsonResponse({ items: [environmentBlueprintWire], page: 1, page_size: 100, total: 1 });
      return jsonResponse({ items: [environmentWire], page: 1, page_size: 25, total: 1 });
    },
  };
  await listEnvironmentBlueprints(host, { page: 1, pageSize: 100, sort: "updated_at", direction: "desc", active: "true" });
  await listEnvironments(host, { page: 1, pageSize: 25, sort: "updated_at", direction: "desc", active: "true" });
  await createEnvironmentBlueprint(host, {
    blueprintId: "blueprint-a", version: 1, displayName: "Standard", repositoryBindingId: "binding-a",
    executionProfile: "standard", workspaceDiskBytes: 20 * 1024 ** 3, codingAgentProvider: "codex-acp",
    codingAgentMode: "smart_approve", requestedModelId: "model-a",
  }, "environment-blueprint-0123456789abcdef0123456789abcdef");
  await createEnvironment(host, {
    environmentId: "environment-a", displayName: "Primary", blueprintId: "blueprint-a", blueprintVersion: 1,
  }, "environment-environment-0123456789abcdef0123456789abcdef");
  assert.equal(requests.length, 4);
  for (const request of requests) {
    assert.equal(request.path.includes("tenant"), false);
    const headers = new Headers(request.init?.headers);
    assert.equal(headers.has("Authorization"), false);
    assert.equal(headers.has("Cookie"), false);
    assert.equal(headers.has("X-Tenant-ID"), false);
  }
  const blueprintBody = JSON.parse(String(requests[2]?.init?.body)) as Record<string, unknown>;
  const environmentBody = JSON.parse(String(requests[3]?.init?.body)) as Record<string, unknown>;
  assert.deepEqual(Object.keys(blueprintBody).sort(), ["blueprint_id", "coding_agent_mode", "coding_agent_provider", "display_name", "execution_profile", "repository_binding_id", "requested_model_id", "version", "workspace_disk_bytes"]);
  assert.deepEqual(Object.keys(environmentBody).sort(), ["blueprint_id", "blueprint_version", "display_name", "environment_id"]);
  for (const body of [blueprintBody, environmentBody]) {
    for (const forbidden of ["tenant_id", "owner_user_id", "secret_id", "grant_id", "token", "runtime_id", "node_id", "environment_variables"]) {
      assert.equal(forbidden in body, false);
    }
  }
});

test("Session Locator parser rejects conversation content, execution, credentials, and topology", () => {
  assert.equal(parseSessionLocatorPage({ items: [sessionLocatorWire], page: 1, page_size: 25, total: 1 }).items[0]?.sessionId, "session-a");
  for (const field of ["tenant_id", "prompt", "response", "title", "summary", "message_id", "run_id", "tool_output", "trace_id", "token", "secret_id", "runtime_id", "node_id", "endpoint", "context"]) {
    assert.throws(() => parseSessionLocatorPage({ items: [{ ...sessionLocatorWire, [field]: "sensitive" }], page: 1, page_size: 25, total: 1 }), ApiFailure);
  }
});

test("Session Locator client sends exact typed filters through the broker without browser authority", async () => {
  const requests: BrokerRequest[] = [];
  const host: PraxisControlHost = {
    locale: "en-US", hasCapability: () => true,
    async request(input) { requests.push(input); return jsonResponse({ items: [sessionLocatorWire], page: 1, page_size: 25, total: 1 }); },
  };
  await listSessionLocator(host, {
    page: 1, pageSize: 25, sort: "last_observed_at", direction: "desc",
    sessionId: "session-a", workspaceId: "workspace-a", userId: "user-a",
  });
  assert.equal(requests.length, 1);
  assert.equal(requests[0]?.audience, "praxis-control");
  assert.match(requests[0]?.path ?? "", /^\/api\/control-management\/v1\/session-locator\?/);
  assert.equal(requests[0]?.path.includes("tenant"), false);
  const headers = new Headers(requests[0]?.init?.headers);
  assert.equal(headers.has("Authorization"), false);
  assert.equal(headers.has("Cookie"), false);
  assert.equal(headers.has("X-Tenant-ID"), false);
  assert.equal(requests[0]?.init?.body, undefined);
});

test("Tool Policy parser accepts only low-sensitivity rule facts", () => {
  const parsed = parseToolPolicy(toolPolicyWire);
  assert.equal(parsed.defaultAction, "require_approval");
  assert.equal(parsed.rules[0]?.capability, "workspace_read");
  for (const field of ["tenant_id", "prompt", "tool_output", "access_token", "secret_value", "runtime_endpoint"]) {
    assert.throws(() => parseToolPolicy({ ...toolPolicyWire, [field]: "sensitive" }), ApiFailure);
    assert.throws(() => parseToolPolicy({ ...toolPolicyWire, rules: [{ ...toolPolicyWire.rules[0], [field]: "sensitive" }] }), ApiFailure);
  }
  assert.throws(() => parseToolPolicy({ ...toolPolicyWire, default_action: "allow" }), ApiFailure);
  assert.throws(() => parseToolPolicy({ ...toolPolicyWire, rules: [...toolPolicyWire.rules, toolPolicyWire.rules[0]] }), ApiFailure);
});

test("Tool Policy client binds reads and writes to ETag without self-reported tenant identity", async () => {
  const requests: BrokerRequest[] = [];
  const host: PraxisControlHost = {
    locale: "en-US", hasCapability: () => true,
    async request(input) { requests.push(input); return jsonResponse(toolPolicyWire, { ETag: `"${toolPolicyWire.revision}"` }); },
  };
  const current = await getToolPolicy(host);
  await updateToolPolicy(host, current.revision, { defaultAction: "deny", rules: current.rules }, "tool-policy-idempotency-1");
  assert.equal(requests.length, 2);
  assert.equal(requests[0]?.init?.method, "GET");
  assert.equal(requests[1]?.init?.method, "POST");
  const headers = new Headers(requests[1]?.init?.headers);
  assert.equal(headers.get("If-Match"), `"${toolPolicyWire.revision}"`);
  assert.equal(headers.get("Idempotency-Key"), "tool-policy-idempotency-1");
  assert.equal(headers.has("Authorization"), false);
  assert.equal(headers.has("X-Tenant-ID"), false);
  const body = JSON.parse(String(requests[1]?.init?.body)) as Record<string, unknown>;
  assert.deepEqual(Object.keys(body).sort(), ["default_action", "rules"]);
  assert.equal(JSON.stringify(body).includes("tenant"), false);
});

test("Tool Policy client rejects a response whose ETag is not bound to the revision", async () => {
  const host: PraxisControlHost = { locale: "en-US", hasCapability: () => true, async request() { return jsonResponse(toolPolicyWire, { ETag: `"different"` }); } };
  await assert.rejects(() => getToolPolicy(host), ApiFailure);
});

const toolPolicyWire = {
  revision: "default-require-approval-v1", default_action: "require_approval",
  rules: [{ rule_id: "rule-workspace-read", origin: "runtime_tool", capability: "workspace_read", action: "allow" }],
  updated_by: "praxis-control", updated_at_ms: 1765368000000,
} as const;

const gitConnectionWire = {
  connection_id: "connection-a", provider: "github", upstream_origin: "https://github.com", credential_configured: true,
  revision: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", active: true,
  created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
} as const;
const repositoryBindingWire = {
  repository_binding_id: "binding-a", connection_id: "connection-a", repository_path: "acme/repository", default_branch: "main",
  access: "read_only", revision: "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", active: true,
  created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
} as const;
const environmentBlueprintWire = {
  blueprint_id: "blueprint-a", version: 1, display_name: "Standard", repository_binding_id: "binding-a",
  repository_binding_revision: "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  execution_profile: "standard", workspace_disk_bytes: 20 * 1024 ** 3, coding_agent_provider: "codex-acp",
  coding_agent_mode: "smart_approve", requested_model_id: "model-a",
  revision: "sha256:cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc", active: true,
  created_by_user_id: "admin-a", created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
} as const;
const environmentWire = {
  environment_id: "environment-a", owner_user_id: "user-a", display_name: "Primary", blueprint_id: "blueprint-a", blueprint_version: 1,
  blueprint_revision: environmentBlueprintWire.revision,
  revision: "sha256:dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd", active: true,
  created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
} as const;
const sessionLocatorWire = {
  session_id: "session-a", workspace_id: "workspace-a", user_id: "user-a",
  first_observed_at_ms: 1765364400000, last_observed_at_ms: 1765368000000,
} as const;
const createdGitConnectionWire = (({ created_at_ms: _created, updated_at_ms: _updated, ...value }) => value)(gitConnectionWire);
const createdRepositoryBindingWire = (({ created_at_ms: _created, updated_at_ms: _updated, ...value }) => value)(repositoryBindingWire);
const infrastructureWire = {
  runtime_id: "runtime-a", user_id: "user-a", execution_profile: "standard", driver: "remote_docker", runtime_state: "ready",
  node_state: "online", node_last_seen_at_ms: 1765367999000, connection_mode: "encrypted_relay", readiness: "ready", reason: "ready",
  updated_at_ms: 1765368000000,
} as const;

function jsonResponse(value: unknown, headers: Record<string, string> = {}, status = 200): Response { return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json", ...headers } }); }

test("two private bindings have distinct grants pinned to Control revisions", async () => {
  const connectionRevision = "sha256:7e3528b1e249ab3f472e08c3a7a1ce89cfec7bbaa36721c591cfdd8b5be918b9";
  const revisions: Record<string, string> = {
    one: "sha256:3f6c1328623b2bd0f666d446f8e68f3c61ddcaa68bc2ec35bffa5d47e0aa5dff",
    two: "sha256:65c9699c82cbb75e9ffe33fb88dd45eaa253c21d597d850538a7d82d6d7e8e3e",
  };
  const written: string[] = [];
  const host: PraxisControlHost = {
    locale: "en-US", hasCapability: () => true,
    async issueRouteGrant(scope) {
      assert.deepEqual(scope, { requestId: "grant-binding-"+scope.routeKey, routeKey: scope.routeKey, routeRevision: revisions[scope.routeKey],
        connectionKey: "github-main", connectionRevision, secretId: "secret-a" });
      return "grant-" + scope.routeKey;
    },
    async request(input) {
      const body = JSON.parse(String(input.init?.body));
      assert.equal(body.credential_grant_id, "grant-" + body.repository_binding_id);
      assert.equal(body.binding_revision, revisions[body.repository_binding_id]);
      assert.equal(body.credential_secret_id, undefined);
      written.push(body.credential_grant_id);
      return jsonResponse(createdRepositoryBindingWire, {}, 201);
    },
  };
  for (const key of Object.keys(revisions)) {
    await createRepositoryBinding(host, {repositoryBindingId: key, connectionId: "github-main",
      repositoryPath: "org/"+key, defaultBranch: "main", access: "read_only", active: true},
      "binding-"+key, undefined, {secretId:"secret-a", connectionRevision});
  }
  assert.deepEqual(written, ["grant-one","grant-two"]);
});
