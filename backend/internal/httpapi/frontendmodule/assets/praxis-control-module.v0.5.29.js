var ty = (t) => {
  throw TypeError(t);
};
var ny = (t, r, a) => r.has(t) || ty("Cannot " + a);
var Lt = (t, r, a) => (ny(t, r, "read from private field"), a ? a.call(t) : r.get(t)), iy = (t, r, a) => r.has(t) ? ty("Cannot add the same private member more than once") : r instanceof WeakSet ? r.add(t) : r.set(t, a), zf = (t, r, a, o) => (ny(t, r, "write to private field"), o ? o.call(t, a) : r.set(t, a), a);
function Y1(t, r) {
  for (var a = 0; a < r.length; a++) {
    const o = r[a];
    if (typeof o != "string" && !Array.isArray(o)) {
      for (const c in o)
        if (c !== "default" && !(c in t)) {
          const f = Object.getOwnPropertyDescriptor(o, c);
          f && Object.defineProperty(t, c, f.get ? f : {
            enumerable: !0,
            get: () => o[c]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(t, Symbol.toStringTag, { value: "Module" }));
}
function X1(t) {
  return t && t.__esModule && Object.prototype.hasOwnProperty.call(t, "default") ? t.default : t;
}
var kf = { exports: {} }, po = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var ry;
function K1() {
  if (ry) return po;
  ry = 1;
  var t = Symbol.for("react.transitional.element"), r = Symbol.for("react.fragment");
  function a(o, c, f) {
    var p = null;
    if (f !== void 0 && (p = "" + f), c.key !== void 0 && (p = "" + c.key), "key" in c) {
      f = {};
      for (var g in c)
        g !== "key" && (f[g] = c[g]);
    } else f = c;
    return c = f.ref, {
      $$typeof: t,
      type: o,
      key: p,
      ref: c !== void 0 ? c : null,
      props: f
    };
  }
  return po.Fragment = r, po.jsx = a, po.jsxs = a, po;
}
var ay;
function Q1() {
  return ay || (ay = 1, kf.exports = K1()), kf.exports;
}
var s = Q1();
const fi = "praxis-control", Lp = "code.control_resources.read", Z1 = "code.infrastructure.read", Cc = "code.repositories.read", jc = "code.repository_connections.manage", J1 = "code.repository_bindings.manage", ob = "code.environments.read", sb = "code.environment_blueprints.manage", Rc = "code.environments.manage", W1 = "code.sessions.read", eC = "code.tool_policy.manage";
function tC(t) {
  if (!t || typeof t.locale != "string" || typeof t.hasCapability != "function" || typeof t.request != "function")
    throw new TypeError("Praxis Control host contract is invalid");
}
const nC = [
  "pending",
  "starting",
  "ready",
  "stopping",
  "stopped",
  "sleeping",
  "unavailable",
  "failed",
  "deleting"
];
class ve extends Error {
  constructor(r, a, o) {
    super(a), this.status = r, this.code = a, this.retryAfterSeconds = o, this.name = "ApiFailure";
  }
}
const pi = "/api/control-management/v1", iC = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u, cb = /* @__PURE__ */ new Set(["provisioning", "ready", "stopping", "stopped", "failed"]), rC = new Set(nC), Up = /* @__PURE__ */ new Set(["local_docker", "remote_docker", "kubernetes"]), Pc = /* @__PURE__ */ new Set(["github", "gitlab", "gitea", "public"]), Lc = /* @__PURE__ */ new Set(["read_only", "read_write"]), ub = /* @__PURE__ */ new Set(["auto", "approve", "smart_approve"]), Uc = /* @__PURE__ */ new Set(["true", "false"]), db = /* @__PURE__ */ new Set(["allow", "deny", "require_approval"]), fb = /* @__PURE__ */ new Set(["deny", "require_approval"]), pb = /* @__PURE__ */ new Set(["external_coding_agent", "runtime_tool"]), gb = /* @__PURE__ */ new Set(["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"]), xr = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/, aC = /* @__PURE__ */ new Set(["not_applicable", "online", "busy", "sleeping", "offline", "stale", "unknown"]), lC = /* @__PURE__ */ new Set(["runtime_gateway", "encrypted_relay"]), oC = /* @__PURE__ */ new Set(["ready", "waiting", "unavailable"]), sC = /* @__PURE__ */ new Set(["ready", "runtime_not_ready", "gateway_not_configured", "node_unregistered", "node_stale", "node_offline", "relay_unsupported"]);
async function Gp(t, r, a) {
  const o = await an(t, `/runtimes?${Cb(r, "runtime")}`, a);
  return xC(await dt(o));
}
async function mb(t, r, a) {
  const o = await an(t, `/workspaces?${Cb(r, "workspace")}`, a);
  return yC(await dt(o));
}
async function cC(t, r, a) {
  const o = await an(t, `/infrastructure-status?${PC(r)}`, a);
  return bC(await dt(o));
}
async function Fp(t, r, a) {
  const o = await an(t, `/git-connections?${MC(r)}`, a);
  return SC(await dt(o));
}
async function Gc(t, r, a) {
  const o = await an(t, `/repository-bindings?${zC(r)}`, a);
  return wC(await dt(o));
}
async function hb(t, r, a) {
  const o = await an(t, `/environment-blueprints?${kC(r)}`, a);
  return _C(await dt(o));
}
async function uC(t, r, a) {
  const o = await an(t, `/environments?${BC(r)}`, a);
  return CC(await dt(o));
}
async function dC(t, r, a) {
  const o = await an(t, `/session-locator?${HC(r)}`, a);
  return jC(await dt(o));
}
async function fC(t, r, a, o) {
  const c = LC(r), f = await t.request({
    audience: fi,
    path: `${pi}/git-connections`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": a },
      body: JSON.stringify({
        connection_id: c.connectionId,
        provider: c.provider,
        upstream_origin: c.upstreamOrigin,
        credential_secret_id: c.credentialSecretId,
        credential_grant_id: c.credentialGrantId,
        active: c.active
      })
    }
  });
  return NC(await dt(f));
}
async function yo(...t) {
  const r = new TextEncoder().encode(t.join("\0") + "\0"), a = new Uint8Array(await crypto.subtle.digest("SHA-256", r));
  return "sha256:" + Array.from(a, (o) => o.toString(16).padStart(2, "0")).join("");
}
async function vb(t, r, a, o, c) {
  const f = UC(r);
  let p;
  if (c) {
    if (!t.issueRouteGrant) throw new ve(403, "forbidden");
    const h = await yo(f.connectionId, f.repositoryPath, f.defaultBranch, f.access), m = await t.issueRouteGrant({
      secretId: c.secretId,
      connectionKey: f.connectionId,
      connectionRevision: c.connectionRevision,
      routeKey: f.repositoryBindingId,
      routeRevision: h,
      requestId: "grant-" + a
    });
    Ae(m) || at(), p = { credential_grant_id: m, binding_revision: h };
  }
  const g = await t.request({
    audience: fi,
    path: `${pi}/repository-bindings`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": a },
      body: JSON.stringify({
        ...p,
        repository_binding_id: f.repositoryBindingId,
        connection_id: f.connectionId,
        repository_path: f.repositoryPath,
        default_branch: f.defaultBranch,
        access: f.access,
        active: f.active
      })
    }
  });
  IC(await dt(g));
}
async function xb(t, r, a, o) {
  const c = GC(r), f = await t.request({
    audience: fi,
    path: `${pi}/environment-blueprints`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": a },
      body: JSON.stringify({
        blueprint_id: c.blueprintId,
        version: c.version,
        display_name: c.displayName,
        repository_binding_id: c.repositoryBindingId,
        execution_profile: c.executionProfile,
        workspace_disk_bytes: c.workspaceDiskBytes,
        coding_agent_provider: c.codingAgentProvider,
        coding_agent_mode: c.codingAgentMode,
        requested_model_id: c.requestedModelId
      })
    }
  });
  return wb(await dt(f));
}
async function yb(t, r, a, o) {
  const c = FC(r), f = await t.request({
    audience: fi,
    path: `${pi}/environments`,
    init: {
      method: "POST",
      signal: o,
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": a },
      body: JSON.stringify({
        environment_id: c.environmentId,
        display_name: c.displayName,
        blueprint_id: c.blueprintId,
        blueprint_version: c.blueprintVersion
      })
    }
  });
  return _b(await dt(f));
}
function Ec(t) {
  var o, c;
  const r = (c = (o = globalThis.crypto) == null ? void 0 : o.getRandomValues) == null ? void 0 : c.bind(globalThis.crypto);
  if (!r) throw new ve(503, "browser_crypto_unavailable");
  const a = r(new Uint8Array(16));
  return `environment-${t}-${Array.from(a, (f) => f.toString(16).padStart(2, "0")).join("")}`;
}
function il(t) {
  var o, c;
  const r = (c = (o = globalThis.crypto) == null ? void 0 : o.getRandomValues) == null ? void 0 : c.bind(globalThis.crypto);
  if (!r) throw new ve(503, "browser_crypto_unavailable");
  const a = r(new Uint8Array(16));
  return `repository-${t}-${Array.from(a, (f) => f.toString(16).padStart(2, "0")).join("")}`;
}
async function pC(t, r) {
  const a = await t.request({ audience: fi, path: `${pi}/tool-policy`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), o = bb(await dt(a));
  return Sb(a, o.revision), o;
}
async function gC(t, r, a, o, c) {
  if (!xr.test(r) || !xr.test(o)) throw new ve(400, "invalid_request");
  const f = vC(a), p = await t.request({
    audience: fi,
    path: `${pi}/tool-policy`,
    init: {
      method: "POST",
      signal: c,
      headers: { Accept: "application/json", "Content-Type": "application/json", "If-Match": `"${r}"`, "Idempotency-Key": o },
      body: JSON.stringify({ default_action: f.defaultAction, rules: f.rules.map((h) => ({ rule_id: h.ruleId, origin: h.origin, capability: h.capability, ...h.provider ? { provider: h.provider } : {}, action: h.action })) })
    }
  }), g = bb(await dt(p));
  return Sb(p, g.revision), g;
}
function mC() {
  var a, o;
  const t = (o = (a = globalThis.crypto) == null ? void 0 : a.getRandomValues) == null ? void 0 : o.bind(globalThis.crypto);
  if (!t) throw new ve(503, "browser_crypto_unavailable");
  const r = t(new Uint8Array(16));
  return `tool-policy-${Array.from(r, (c) => c.toString(16).padStart(2, "0")).join("")}`;
}
function bb(t) {
  (!gt(t) || !$n(t, ["revision", "default_action", "rules", "updated_by", "updated_at_ms"]) || !xr.test(String(t.revision)) || !fb.has(t.default_action) || !Array.isArray(t.rules) || t.rules.length > 256 || !xr.test(String(t.updated_by)) || !It(t.updated_at_ms)) && at();
  const r = t.rules.map(hC);
  return new Set(r.map((o) => o.ruleId)).size !== r.length && at(), { revision: t.revision, defaultAction: t.default_action, rules: r, updatedBy: t.updated_by, updatedAtMilliseconds: t.updated_at_ms };
}
function hC(t) {
  return (!gt(t) || !Yp(t, ["rule_id", "origin", "capability", "action"], ["provider"]) || !xr.test(String(t.rule_id)) || !pb.has(t.origin) || !gb.has(t.capability) || !db.has(t.action) || "provider" in t && !xr.test(String(t.provider))) && at(), { ruleId: t.rule_id, origin: t.origin, capability: t.capability, ...typeof t.provider == "string" ? { provider: t.provider } : {}, action: t.action };
}
function vC(t) {
  if (!t || !fb.has(t.defaultAction) || !Array.isArray(t.rules) || t.rules.length > 256) throw new ve(400, "invalid_request");
  const r = /* @__PURE__ */ new Set(), a = t.rules.map((o) => {
    var f;
    const c = { ...o, ruleId: o.ruleId.trim(), provider: ((f = o.provider) == null ? void 0 : f.trim()) || void 0 };
    if (!xr.test(c.ruleId) || r.has(c.ruleId) || !pb.has(c.origin) || !gb.has(c.capability) || !db.has(c.action) || c.provider !== void 0 && !xr.test(c.provider)) throw new ve(400, "invalid_request");
    return r.add(c.ruleId), c;
  });
  return { defaultAction: t.defaultAction, rules: a };
}
function Sb(t, r) {
  t.headers.get("ETag") !== `"${r}"` && at();
}
function an(t, r, a) {
  return t.request({
    audience: fi,
    path: pi + r,
    init: { method: "GET", headers: { Accept: "application/json" }, signal: a }
  });
}
function xC(t) {
  const r = _r(t);
  return { ...r, items: r.items.map(RC) };
}
function yC(t) {
  const r = _r(t);
  return { ...r, items: r.items.map(DC) };
}
function bC(t) {
  const r = _r(t);
  return { ...r, items: r.items.map(EC) };
}
function SC(t) {
  const r = _r(t);
  return { ...r, items: r.items.map(AC) };
}
function wC(t) {
  const r = _r(t);
  return { ...r, items: r.items.map(TC) };
}
function _C(t) {
  const r = _r(t);
  return { ...r, items: r.items.map(wb) };
}
function CC(t) {
  const r = _r(t);
  return { ...r, items: r.items.map(_b) };
}
function jC(t) {
  const r = _r(t);
  return { ...r, items: r.items.map(OC) };
}
function _r(t) {
  return (!gt(t) || !$n(t, ["items", "page", "page_size", "total"]) || !Array.isArray(t.items) || t.items.length > 100 || !Et(t.page) || !Et(t.page_size) || t.page_size > 100 || !Rb(t.total) || t.items.length > t.page_size || t.page > 1e5) && at(), { items: t.items, page: t.page, pageSize: t.page_size, total: t.total };
}
function RC(t) {
  gt(t) || at(), (!Yp(t, ["runtime_id", "user_id", "execution_profile", "driver", "image_reference", "image_digest", "cpu_count", "memory_bytes", "volume_bytes", "pid_limit", "idle_timeout_ms", "read_only_root_fs", "security_profile_revision", "network_policy_revision", "fencing_revision", "state", "created_at_ms", "updated_at_ms"], ["observed_at_ms"]) || !Ae(t.runtime_id) || !Ae(t.user_id) || !Ae(t.execution_profile) || !Up.has(t.driver) || !Vp(t.image_reference, 512) || !zn(t.image_digest) || !Et(t.cpu_count) || t.cpu_count > 64 || !Et(t.memory_bytes) || !Et(t.volume_bytes) || !Et(t.pid_limit) || t.pid_limit > 32768 || !Et(t.idle_timeout_ms) || typeof t.read_only_root_fs != "boolean" || !Ae(t.security_profile_revision) || !Ae(t.network_policy_revision) || !Et(t.fencing_revision) || !cb.has(t.state) || !It(t.created_at_ms) || !It(t.updated_at_ms) || t.updated_at_ms < t.created_at_ms || "observed_at_ms" in t && (!It(t.observed_at_ms) || t.observed_at_ms < t.created_at_ms)) && at();
  const o = t.driver;
  return t.state === "ready" && !("observed_at_ms" in t) && at(), {
    runtimeId: t.runtime_id,
    userId: t.user_id,
    executionProfile: t.execution_profile,
    driver: o,
    imageReference: t.image_reference,
    imageDigest: t.image_digest,
    cpuCount: t.cpu_count,
    memoryBytes: t.memory_bytes,
    volumeBytes: t.volume_bytes,
    pidLimit: t.pid_limit,
    idleTimeoutMilliseconds: t.idle_timeout_ms,
    readOnlyRootFS: t.read_only_root_fs,
    securityProfileRevision: t.security_profile_revision,
    networkPolicyRevision: t.network_policy_revision,
    fencingRevision: t.fencing_revision,
    state: t.state,
    ...typeof t.observed_at_ms == "number" ? { observedAtMilliseconds: t.observed_at_ms } : {},
    createdAtMilliseconds: t.created_at_ms,
    updatedAtMilliseconds: t.updated_at_ms
  };
}
function EC(t) {
  const r = ["runtime_id", "user_id", "execution_profile", "driver", "runtime_state", "node_state", "connection_mode", "readiness", "reason", "updated_at_ms"];
  (!gt(t) || !Yp(t, r, ["node_last_seen_at_ms"]) || !Ae(t.runtime_id) || !Ae(t.user_id) || !Ae(t.execution_profile) || !Up.has(t.driver) || !cb.has(t.runtime_state) || !aC.has(t.node_state) || !lC.has(t.connection_mode) || !oC.has(t.readiness) || !sC.has(t.reason) || !It(t.updated_at_ms) || "node_last_seen_at_ms" in t && !It(t.node_last_seen_at_ms)) && at();
  const a = t.driver, o = t.node_state;
  return a === "remote_docker" ? (t.connection_mode !== "encrypted_relay" || o === "not_applicable" || o === "unknown" != !("node_last_seen_at_ms" in t)) && at() : (t.connection_mode !== "runtime_gateway" || o !== "not_applicable" || "node_last_seen_at_ms" in t) && at(), (t.readiness === "ready" ? t.reason !== "ready" : t.readiness === "waiting" ? t.reason !== "runtime_not_ready" : t.reason === "ready" || t.reason === "runtime_not_ready") && at(), {
    runtimeId: t.runtime_id,
    userId: t.user_id,
    executionProfile: t.execution_profile,
    driver: a,
    runtimeState: t.runtime_state,
    nodeState: o,
    ...typeof t.node_last_seen_at_ms == "number" ? { nodeLastSeenAtMilliseconds: t.node_last_seen_at_ms } : {},
    connectionMode: t.connection_mode,
    readiness: t.readiness,
    reason: t.reason,
    updatedAtMilliseconds: t.updated_at_ms
  };
}
function DC(t) {
  const r = ["workspace_id", "runtime_id", "user_id", "execution_profile", "relative_path", "state", "created_at_ms", "updated_at_ms"];
  return (!gt(t) || !$n(t, r) || !Ae(t.workspace_id) || !Ae(t.runtime_id) || !Ae(t.user_id) || !Ae(t.execution_profile) || t.relative_path !== `/workspaces/${t.workspace_id}` || !rC.has(t.state) || !It(t.created_at_ms) || !It(t.updated_at_ms) || t.updated_at_ms < t.created_at_ms) && at(), {
    workspaceId: t.workspace_id,
    runtimeId: t.runtime_id,
    userId: t.user_id,
    executionProfile: t.execution_profile,
    relativePath: t.relative_path,
    state: t.state,
    createdAtMilliseconds: t.created_at_ms,
    updatedAtMilliseconds: t.updated_at_ms
  };
}
function AC(t) {
  const r = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active", "created_at_ms", "updated_at_ms"];
  return (!gt(t) || !$n(t, r) || !Ae(t.connection_id) || !Pc.has(t.provider) || !Eo(t.upstream_origin) || typeof t.credential_configured != "boolean" || !zn(t.revision) || typeof t.active != "boolean" || !It(t.created_at_ms) || !It(t.updated_at_ms) || t.updated_at_ms < t.created_at_ms || t.credential_configured === (t.provider === "public")) && at(), {
    connectionId: t.connection_id,
    provider: t.provider,
    upstreamOrigin: t.upstream_origin,
    credentialConfigured: t.credential_configured,
    revision: t.revision,
    active: t.active,
    createdAtMilliseconds: t.created_at_ms,
    updatedAtMilliseconds: t.updated_at_ms
  };
}
function TC(t) {
  const r = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active", "created_at_ms", "updated_at_ms"];
  return (!gt(t) || !$n(t, r) || !Ae(t.repository_binding_id) || !Ae(t.connection_id) || !Fc(t.repository_path) || !qp(t.default_branch, 255) || !Lc.has(t.access) || !zn(t.revision) || typeof t.active != "boolean" || !It(t.created_at_ms) || !It(t.updated_at_ms) || t.updated_at_ms < t.created_at_ms) && at(), {
    repositoryBindingId: t.repository_binding_id,
    connectionId: t.connection_id,
    repositoryPath: t.repository_path,
    defaultBranch: t.default_branch,
    access: t.access,
    revision: t.revision,
    active: t.active,
    createdAtMilliseconds: t.created_at_ms,
    updatedAtMilliseconds: t.updated_at_ms
  };
}
function wb(t) {
  const r = [
    "blueprint_id",
    "version",
    "display_name",
    "repository_binding_id",
    "repository_binding_revision",
    "execution_profile",
    "workspace_disk_bytes",
    "coding_agent_provider",
    "coding_agent_mode",
    "requested_model_id",
    "revision",
    "active",
    "created_by_user_id",
    "created_at_ms",
    "updated_at_ms"
  ];
  return (!gt(t) || !$n(t, r) || !Ae(t.blueprint_id) || !Et(t.version) || !Ro(t.display_name, 128) || !Ae(t.repository_binding_id) || !zn(t.repository_binding_revision) || !Ae(t.execution_profile) || !Et(t.workspace_disk_bytes) || !Ae(t.coding_agent_provider) || !ub.has(t.coding_agent_mode) || !$p(t.requested_model_id, 256) || !zn(t.revision) || typeof t.active != "boolean" || !Ae(t.created_by_user_id) || !It(t.created_at_ms) || !It(t.updated_at_ms) || t.updated_at_ms < t.created_at_ms) && at(), {
    blueprintId: t.blueprint_id,
    version: t.version,
    displayName: t.display_name,
    repositoryBindingId: t.repository_binding_id,
    repositoryBindingRevision: t.repository_binding_revision,
    executionProfile: t.execution_profile,
    workspaceDiskBytes: t.workspace_disk_bytes,
    codingAgentProvider: t.coding_agent_provider,
    codingAgentMode: t.coding_agent_mode,
    requestedModelId: t.requested_model_id,
    revision: t.revision,
    active: t.active,
    createdByUserId: t.created_by_user_id,
    createdAtMilliseconds: t.created_at_ms,
    updatedAtMilliseconds: t.updated_at_ms
  };
}
function _b(t) {
  const r = [
    "environment_id",
    "owner_user_id",
    "display_name",
    "blueprint_id",
    "blueprint_version",
    "blueprint_revision",
    "revision",
    "active",
    "created_at_ms",
    "updated_at_ms"
  ];
  return (!gt(t) || !$n(t, r) || !Ae(t.environment_id) || !Ae(t.owner_user_id) || !Ro(t.display_name, 128) || !Ae(t.blueprint_id) || !Et(t.blueprint_version) || !zn(t.blueprint_revision) || !zn(t.revision) || typeof t.active != "boolean" || !It(t.created_at_ms) || !It(t.updated_at_ms) || t.updated_at_ms < t.created_at_ms) && at(), {
    environmentId: t.environment_id,
    ownerUserId: t.owner_user_id,
    displayName: t.display_name,
    blueprintId: t.blueprint_id,
    blueprintVersion: t.blueprint_version,
    blueprintRevision: t.blueprint_revision,
    revision: t.revision,
    active: t.active,
    createdAtMilliseconds: t.created_at_ms,
    updatedAtMilliseconds: t.updated_at_ms
  };
}
function OC(t) {
  const r = ["session_id", "workspace_id", "user_id", "first_observed_at_ms", "last_observed_at_ms"];
  return (!gt(t) || !$n(t, r) || !Ae(t.session_id) || !Ae(t.workspace_id) || !Ae(t.user_id) || !It(t.first_observed_at_ms) || !It(t.last_observed_at_ms) || t.last_observed_at_ms < t.first_observed_at_ms) && at(), {
    sessionId: t.session_id,
    workspaceId: t.workspace_id,
    userId: t.user_id,
    firstObservedAtMilliseconds: t.first_observed_at_ms,
    lastObservedAtMilliseconds: t.last_observed_at_ms
  };
}
function NC(t) {
  const r = ["connection_id", "provider", "upstream_origin", "credential_configured", "revision", "active"];
  return (!gt(t) || !$n(t, r) || !Ae(t.connection_id) || !Pc.has(t.provider) || !Eo(t.upstream_origin) || typeof t.credential_configured != "boolean" || !zn(t.revision) || typeof t.active != "boolean" || t.credential_configured === (t.provider === "public")) && at(), t.revision;
}
function IC(t) {
  const r = ["repository_binding_id", "connection_id", "repository_path", "default_branch", "access", "revision", "active"];
  (!gt(t) || !$n(t, r) || !Ae(t.repository_binding_id) || !Ae(t.connection_id) || !Fc(t.repository_path) || !qp(t.default_branch, 255) || !Lc.has(t.access) || !zn(t.revision) || typeof t.active != "boolean") && at();
}
function Cb(t, r) {
  if (!Et(t.page) || t.page > 1e5 || !Et(t.pageSize) || t.pageSize > 100 || !["updated_at", "created_at", "state", "user_id"].includes(t.sort) || !["asc", "desc"].includes(t.direction)) throw new ve(400, "invalid_request");
  const a = new URLSearchParams({ page: String(t.page), page_size: String(t.pageSize), sort: t.sort, direction: t.direction });
  if (r === "runtime" && t.runtimeId || r === "workspace" && t.driver) throw new ve(400, "invalid_request");
  return t.state && a.set("state", t.state), r === "runtime" && t.driver && a.set("driver", t.driver), r === "workspace" && t.runtimeId && (bn(t.runtimeId), a.set("runtime_id", t.runtimeId)), t.userId && (bn(t.userId), a.set("user_id", t.userId)), t.executionProfile && (bn(t.executionProfile), a.set("execution_profile", t.executionProfile)), a.toString();
}
function MC(t) {
  const r = ol(t, ["updated_at", "created_at", "connection_id", "provider"]);
  if (t.provider) {
    if (!Pc.has(t.provider)) throw new ve(400, "invalid_request");
    r.set("provider", t.provider);
  }
  if (t.active) {
    if (!Uc.has(t.active)) throw new ve(400, "invalid_request");
    r.set("active", t.active);
  }
  return r.toString();
}
function zC(t) {
  const r = ol(t, ["updated_at", "created_at", "repository_binding_id", "repository_path", "access"]);
  if (t.connectionId && (bn(t.connectionId), r.set("connection_id", t.connectionId)), t.access) {
    if (!Lc.has(t.access)) throw new ve(400, "invalid_request");
    r.set("access", t.access);
  }
  if (t.active) {
    if (!Uc.has(t.active)) throw new ve(400, "invalid_request");
    r.set("active", t.active);
  }
  return r.toString();
}
function kC(t) {
  const r = ol(t, ["updated_at", "created_at", "blueprint_id", "display_name", "execution_profile"]);
  if (t.executionProfile && (bn(t.executionProfile), r.set("execution_profile", t.executionProfile)), t.codingAgentProvider && (bn(t.codingAgentProvider), r.set("coding_agent_provider", t.codingAgentProvider)), t.active) {
    if (!Uc.has(t.active)) throw new ve(400, "invalid_request");
    r.set("active", t.active);
  }
  return r.toString();
}
function BC(t) {
  const r = ol(t, ["updated_at", "created_at", "environment_id", "display_name", "owner_user_id"]);
  if (t.ownerUserId && (bn(t.ownerUserId), r.set("owner_user_id", t.ownerUserId)), t.blueprintId && (bn(t.blueprintId), r.set("blueprint_id", t.blueprintId)), t.active) {
    if (!Uc.has(t.active)) throw new ve(400, "invalid_request");
    r.set("active", t.active);
  }
  return r.toString();
}
function HC(t) {
  const r = ol(t, ["last_observed_at", "first_observed_at", "user_id"]);
  return t.sessionId && (bn(t.sessionId), r.set("session_id", t.sessionId)), t.workspaceId && (bn(t.workspaceId), r.set("workspace_id", t.workspaceId)), t.userId && (bn(t.userId), r.set("user_id", t.userId)), r.toString();
}
function PC(t) {
  const r = ol(t, ["updated_at", "state", "user_id"]);
  if (t.driver) {
    if (!Up.has(t.driver)) throw new ve(400, "invalid_request");
    r.set("driver", t.driver);
  }
  return t.userId && (bn(t.userId), r.set("user_id", t.userId)), t.executionProfile && (bn(t.executionProfile), r.set("execution_profile", t.executionProfile)), r.toString();
}
function ol(t, r) {
  if (!Et(t.page) || t.page > 1e5 || !Et(t.pageSize) || t.pageSize > 100 || !r.includes(t.sort) || !["asc", "desc"].includes(t.direction)) throw new ve(400, "invalid_request");
  return new URLSearchParams({ page: String(t.page), page_size: String(t.pageSize), sort: t.sort, direction: t.direction });
}
function LC(t) {
  const r = {
    ...t,
    connectionId: t.connectionId.trim(),
    upstreamOrigin: t.upstreamOrigin.trim(),
    credentialSecretId: t.credentialSecretId.trim(),
    credentialGrantId: t.credentialGrantId.trim()
  };
  if (!Ae(r.connectionId) || !Pc.has(r.provider) || !Eo(r.upstreamOrigin) || typeof r.active != "boolean" || r.provider === "public" && (r.credentialSecretId !== "" || r.credentialGrantId !== "") || r.provider !== "public" && (!Ae(r.credentialSecretId) || !Ae(r.credentialGrantId))) throw new ve(400, "invalid_request");
  return r;
}
function UC(t) {
  const r = {
    ...t,
    repositoryBindingId: t.repositoryBindingId.trim(),
    connectionId: t.connectionId.trim(),
    repositoryPath: t.repositoryPath.trim().replace(/^\/+|\/+$/g, ""),
    defaultBranch: t.defaultBranch.trim()
  };
  if (!Ae(r.repositoryBindingId) || !Ae(r.connectionId) || !Fc(r.repositoryPath) || !qp(r.defaultBranch, 255) || !Lc.has(r.access) || typeof r.active != "boolean") throw new ve(400, "invalid_request");
  return r;
}
function GC(t) {
  const r = {
    ...t,
    blueprintId: t.blueprintId.trim(),
    displayName: t.displayName.trim(),
    repositoryBindingId: t.repositoryBindingId.trim(),
    executionProfile: t.executionProfile.trim(),
    codingAgentProvider: t.codingAgentProvider.trim(),
    requestedModelId: t.requestedModelId.trim()
  };
  if (!Ae(r.blueprintId) || !Et(r.version) || !Ro(r.displayName, 128) || !Ae(r.repositoryBindingId) || !Ae(r.executionProfile) || !Et(r.workspaceDiskBytes) || r.workspaceDiskBytes > 4 * 1024 ** 4 || !Ae(r.codingAgentProvider) || !ub.has(r.codingAgentMode) || !$p(r.requestedModelId, 256)) throw new ve(400, "invalid_request");
  return r;
}
function FC(t) {
  const r = {
    ...t,
    environmentId: t.environmentId.trim(),
    displayName: t.displayName.trim(),
    blueprintId: t.blueprintId.trim()
  };
  if (!Ae(r.environmentId) || !Ro(r.displayName, 128) || !Ae(r.blueprintId) || !Et(r.blueprintVersion)) throw new ve(400, "invalid_request");
  return r;
}
async function dt(t, r = 256 * 1024) {
  var o, c;
  if (!t.ok) throw await VC(t);
  ((c = (o = t.headers.get("Content-Type")) == null ? void 0 : o.split(";", 1)[0]) == null ? void 0 : c.trim().toLowerCase()) !== "application/json" && at();
  const a = await jb(t, r);
  try {
    return JSON.parse(a);
  } catch {
    at();
  }
}
async function VC(t) {
  let r = "request_failed";
  try {
    const o = JSON.parse(await jb(t, 8192));
    gt(o) && $n(o, ["error"]) && qC(o.error) && (r = o.error);
  } catch {
  }
  const a = Number(t.headers.get("Retry-After"));
  return new ve(t.status, r, Number.isFinite(a) && a > 0 ? Math.min(a, 3600) : void 0);
}
async function jb(t, r) {
  const a = Number(t.headers.get("Content-Length"));
  if (Number.isFinite(a) && a > r) throw new ve(502, "response_too_large");
  if (!t.body) return "";
  const o = t.body.getReader(), c = new TextDecoder();
  let f = 0, p = "";
  for (; ; ) {
    const { done: g, value: h } = await o.read();
    if (g) break;
    if (f += h.byteLength, f > r)
      throw await o.cancel(), new ve(502, "response_too_large");
    p += c.decode(h, { stream: !0 });
  }
  return p + c.decode();
}
function bn(t) {
  if (!Ae(t)) throw new ve(400, "invalid_request");
}
function Ae(t) {
  return typeof t == "string" && iC.test(t);
}
function Vp(t, r) {
  return typeof t == "string" && t.length > 0 && t.length <= r && !/[\u0000-\u001f\u007f]/.test(t);
}
function qp(t, r) {
  return t === "" || Vp(t, r);
}
function Ro(t, r) {
  return Vp(t, r) && !/[<>]/.test(t);
}
function $p(t, r) {
  return t === "" || Ro(t, r);
}
function Fc(t) {
  return typeof t == "string" && t.length > 0 && t.length <= 512 && /^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(t) && !t.split("/").includes("..");
}
function Eo(t) {
  if (typeof t != "string" || t.length > 1024 || !/^https:\/\/[^/?#]+$/.test(t)) return !1;
  try {
    const r = new URL(t);
    return r.protocol === "https:" && r.username === "" && r.password === "" && r.pathname === "/" && r.search === "" && r.hash === "";
  } catch {
    return !1;
  }
}
function zn(t) {
  return typeof t == "string" && /^sha256:[0-9a-f]{64}$/.test(t);
}
function It(t) {
  return Rb(t) && t >= 9466848e5 && t <= 41024448e5;
}
function Et(t) {
  return typeof t == "number" && Number.isSafeInteger(t) && t > 0;
}
function Rb(t) {
  return typeof t == "number" && Number.isSafeInteger(t) && t >= 0;
}
function qC(t) {
  return typeof t == "string" && /^[a-z][a-z0-9_]{0,63}$/.test(t);
}
function gt(t) {
  return typeof t == "object" && t !== null && !Array.isArray(t);
}
function $n(t, r) {
  const a = Object.keys(t).sort(), o = [...r].sort();
  return a.length === o.length && a.every((c, f) => c === o[f]);
}
function Yp(t, r, a) {
  const o = Object.keys(t);
  return r.every((c) => o.includes(c)) && o.every((c) => r.includes(c) || a.includes(c));
}
function at() {
  throw new ve(502, "invalid_response");
}
async function $C(t, r, a) {
  const o = await dt(await an(t, "/git-connections/impact?connection_id=" + encodeURIComponent(r.connectionId), a), 4194304);
  if ((!gt(o) || !zn(o.fingerprint) || !zn(o.revision) || typeof o.active != "boolean" || !Et(o.updated_at_ms) || !Array.isArray(o.bindings) || !Array.isArray(o.environments) || o.bindings.some((c) => !gt(c) || !Ae(c.id) || !Fc(c.path) || !zn(c.revision)) || o.environments.some((c) => !gt(c) || !Ae(c.id) || !$p(c.name, 128))) && at(), o.active !== r.active || o.revision !== r.revision || o.updated_at_ms !== r.updatedAtMilliseconds) throw new ve(409, "conflict");
  return o;
}
async function YC(t, r, a, o, c, f) {
  const p = await dt(await t.request({
    audience: fi,
    path: pi + "/git-connections/change",
    init: {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": c },
      body: JSON.stringify({ connection_id: r, action: a, fingerprint: o.fingerprint, ...f })
    }
  }));
  (!gt(p) || p.connection_id !== r || p.action !== a) && at();
}
async function Eb(t, r, a) {
  const o = await dt(await an(t, "/github/inventory" + (a ? "?repository_id=" + a : ""), r), 4194304);
  if (!Array.isArray(o) || o.some((c) => !c || !Number.isSafeInteger(c.ID) || c.ID <= 0 || typeof c.FullName != "string" || !/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(c.FullName))) throw new Error("invalid inventory");
  return o;
}
async function Db(t, r, a, o, c, f, p, g) {
  const h = ["review", "changes", "merge"].includes(o), m = ["request-read", "cancel-read"].includes(o);
  return dt(await t.request({
    audience: fi,
    path: pi + (m ? "/github/access-requests" : h ? "/github/reviews" : "/github/changes"),
    init: {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": p },
      body: JSON.stringify({ repository_id: String(r), revision: a, action: o, subject: c, reason: f, ...g })
    }
  }));
}
async function XC(t, r, a, o, c, f, p) {
  const g = await Db(t, r, a, o, c, f, p, { assurance: "begin" });
  if (!gt(g) || typeof g.provider != "string" || typeof g.state != "string" || typeof g.destination != "string" || g.destination.length > 256 || typeof g.expires_at != "string" || !(Date.parse(g.expires_at) > Date.now())) throw new Error("challenge_invalid");
  return { provider: g.provider, state: g.state, destination: g.destination };
}
async function Ab(t, r, a, o, c, f, p, g) {
  const h = g ? "challenge" in g ? { assurance: g.otp, challenge_provider: g.challenge.provider, challenge_state: g.challenge.state } : { github_code: g.code, github_verifier: g.verifier } : {}, m = await Db(t, r, a, o, c, f, p, h);
  if (!gt(m) || typeof m.Kind != "string" || m.Kind === "unverified" || m.Kind === "executing") throw new Error("unverified");
  return m.Kind;
}
async function Bf(t, r, a, o, c) {
  var h;
  const f = new URLSearchParams({ repository_id: String(r) });
  a.startsWith("#") ? f.set("pull", a.slice(1)) : a && f.set("task", a), o && f.set("before", String(o));
  const p = await dt(await an(t, "/github/audit?" + f.toString(), c), 4 * 1024 * 1024);
  if (!p || p.Repository !== r || !Array.isArray(p.Entries) || p.Entries.length > 100 || !Number.isSafeInteger(p.Next) || p.Next < 0 || p.Next && p.Next !== ((h = p.Entries.at(-1)) == null ? void 0 : h.Sequence)) throw new Error("invalid audit page");
  let g = o || Number.MAX_SAFE_INTEGER;
  for (const m of p.Entries) {
    if (!Number.isSafeInteger(m.Sequence) || m.Sequence < 1 || m.Sequence >= g) throw new Error("invalid audit order");
    g = m.Sequence;
  }
  return p;
}
async function KC(t, r, a, o) {
  const c = await dt(await an(t, "/github/readiness?repository_id=" + r + "&pull=" + a, o));
  if (!c || c.Repository !== r || c.Number !== a || !Number.isSafeInteger(c.ChangedFiles) || c.ChangedFiles < 1 || !Array.isArray(c.Files) || c.Files.length !== Math.min(c.ChangedFiles, 20) || c.Files.some((f) => !f || !f.Filename || typeof f.Sensitive != "boolean") || !Number.isSafeInteger(c.Required) || c.Required < 1 || !Number.isSafeInteger(c.Accepted) || c.Accepted < 0 || c.Sensitive && (!Number.isSafeInteger(c.OwnerCandidates) || !Number.isSafeInteger(c.SecurityCandidates) || typeof c.CanFillBothRoles != "boolean") || c.ChecksVerified && !Array.isArray(c.FailedChecks)) throw new Error("invalid readiness");
  return c;
}
async function QC(t, r, a, o) {
  const c = await dt(await an(t, "/github/sources?repository_id=" + r + "&member_id=" + a, o));
  if (!c || c.Repository !== r || c.Member !== a || !c.Login || typeof c.Partial != "boolean" || typeof c.TeamReadUnverified != "boolean" || ![c.Grants, c.Sources, c.Allowed].every((f) => f === null || Array.isArray(f))) throw new Error("invalid access report");
  return c;
}
function Tb(t) {
  if (!gt(t) || typeof t.ClientID != "string" || typeof t.Active != "boolean" || typeof t.Revision != "string" || !/^\d+$/.test(t.Revision) || typeof t.ID != "string" || typeof t.Login != "string" || t.Active && (!/^\d+$/.test(t.ID) || !/^[a-zA-Z0-9_-]{1,100}$/.test(t.Login))) throw new Error("invalid_account");
  return { ClientID: t.ClientID, ID: t.ID, Login: t.Login, Revision: t.Revision, Active: t.Active };
}
async function ZC(t, r) {
  return Tb(await dt(await an(t, "/github/account", r)));
}
async function Ob(t, r, a, o) {
  return dt(await t.request({
    audience: fi,
    path: pi + "/github/account",
    init: {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": a },
      body: JSON.stringify({ action: r.Active ? "unlink" : "link", revision: r.Revision, ...o })
    }
  }));
}
async function JC(t, r, a) {
  const o = { assurance: "begin" };
  if (!r.Active) {
    if (!t.authorizeReview || !r.ClientID) throw new Error("missing_authorization");
    const p = await t.authorizeReview(r.ClientID);
    o.github_code = p.code, o.github_verifier = p.verifier;
  }
  const c = await Ob(t, r, a, o);
  if (!gt(c) || typeof c.provider != "string" || typeof c.state != "string" || typeof c.destination != "string" || typeof c.expires_at != "string" || !(Date.parse(c.expires_at) > Date.now())) throw new Error("invalid_challenge");
  const f = { provider: c.provider, state: c.state, destination: c.destination };
  if (r.Active) return f;
  if (typeof c.github_id != "string" || !/^\d+$/.test(c.github_id) || typeof c.github_login != "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(c.github_login)) throw new Error("invalid_candidate");
  return { ...f, github_id: c.github_id, github_login: c.github_login };
}
async function WC(t, r, a, o, c) {
  const f = { assurance: c, challenge_provider: o.provider, challenge_state: o.state };
  !r.Active && o.github_id && o.github_login && (f.github_id = o.github_id, f.github_login = o.github_login);
  const p = Tb(await Ob(t, r, a, f));
  if (p.Active === r.Active || p.ID !== (r.Active ? r.ID : o.github_id)) throw new Error("account_unverified");
  return p;
}
const si = { pageSize: 100, sort: "updated_at", direction: "desc" };
async function Cr(t, r) {
  const a = [];
  for (let o = 1; ; o++) {
    r.throwIfAborted();
    const c = await t(o);
    if (a.push(...c.items), a.length >= c.total || !c.items.length) return a;
  }
}
async function ej(t, r, a) {
  if (r !== "workspaces" && r !== "playgroundWorkspaces") throw new Error("unknown_choice");
  const o = await Cr((c) => mb(t, { ...si, page: c, userId: t.userId }, a), a);
  return r === "playgroundWorkspaces" ? o.filter((c) => c.userId === t.userId && c.state === "ready").map((c) => ({
    value: c.workspaceId,
    label: c.relativePath + " · " + c.executionProfile,
    meta: { runtimeId: c.runtimeId }
  })) : o.filter((c) => c.userId === t.userId && c.state !== "deleting").map((c) => ({ value: c.workspaceId, label: c.workspaceId, detail: c.relativePath + " · " + c.executionProfile }));
}
async function tj(t, r, a) {
  return (await Cr((c) => mb(t, { ...si, page: c, userId: a || void 0 }, r), r)).map((c) => ({ value: c.workspaceId, label: c.workspaceId, detail: c.relativePath + " · " + c.userId }));
}
async function Nb(t, r, a) {
  const c = (await Cr((h) => Fp(t, { ...si, page: h, active: "true" }, a), a)).find((h) => h.connectionId === r && h.active);
  if (!c) throw new ve(404, "not_found");
  if (c.provider === "public") return;
  const { gitSecrets: f, gitGrants: p } = t.choices ?? {};
  if (!t.issueRouteGrant || !f || !p) throw new ve(403, "forbidden");
  const g = await f(a);
  g.sort((h, m) => +(m.label === "git-" + r) - +(h.label === "git-" + r));
  for (const h of g)
    for (const m of await p(a, h.value))
      if (await yo(c.provider, c.upstreamOrigin, h.value, m.value) === c.revision)
        return { secretId: h.value, connectionRevision: c.revision };
  throw new ve(403, "forbidden");
}
async function Ib(t, r, a) {
  return (await Cr((c) => Fp(t, { ...si, page: c, active: a ? "true" : void 0 }, r), r)).filter((c) => !a || c.active).map((c) => ({
    value: c.connectionId,
    label: c.connectionId,
    detail: c.provider + " · " + c.upstreamOrigin
  }));
}
async function nj(t, r, a) {
  for (let o = 1; ; o++) {
    a.throwIfAborted();
    const c = await Gc(t, { ...si, page: o, active: "false" }, a), f = c.items.find((p) => p.repositoryBindingId === r && !p.active);
    if (f || !c.items.length || o * si.pageSize >= c.total) return f;
  }
}
async function ij(t, r) {
  return (await Cr((o) => Gc(t, { ...si, page: o, active: "true" }, r), r)).filter((o) => o.active).map((o) => ({
    value: o.repositoryBindingId,
    label: o.repositoryPath,
    detail: o.defaultBranch + " · " + o.connectionId
  }));
}
function Mb(t, r) {
  return Cr((a) => hb(t, { ...si, page: a, active: "true" }, r), r);
}
async function Xp(t, r) {
  if (!t.hasCapability(Lp)) return [];
  const a = await Cr((o) => Gp(t, { ...si, page: o }, r), r);
  return Dc(a.map((o) => o.executionProfile));
}
function Dc(t) {
  return [...new Set(t.filter(Boolean))].map((r) => ({ value: r, label: r }));
}
async function ly(t, r, a) {
  const o = await Cr((c) => Gc(t, { ...si, connectionId: r, page: c }, a), a);
  return new Set(o.map((c) => c.repositoryPath));
}
var Hf = { exports: {} }, go = {}, Pf = { exports: {} }, Lf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var oy;
function rj() {
  return oy || (oy = 1, (function(t) {
    function r(Q, K) {
      var J = Q.length;
      Q.push(K);
      e: for (; 0 < J; ) {
        var se = J - 1 >>> 1, ie = Q[se];
        if (0 < c(ie, K))
          Q[se] = K, Q[J] = ie, J = se;
        else break e;
      }
    }
    function a(Q) {
      return Q.length === 0 ? null : Q[0];
    }
    function o(Q) {
      if (Q.length === 0) return null;
      var K = Q[0], J = Q.pop();
      if (J !== K) {
        Q[0] = J;
        e: for (var se = 0, ie = Q.length, xe = ie >>> 1; se < xe; ) {
          var _e = 2 * (se + 1) - 1, De = Q[_e], M = _e + 1, P = Q[M];
          if (0 > c(De, J))
            M < ie && 0 > c(P, De) ? (Q[se] = P, Q[M] = J, se = M) : (Q[se] = De, Q[_e] = J, se = _e);
          else if (M < ie && 0 > c(P, J))
            Q[se] = P, Q[M] = J, se = M;
          else break e;
        }
      }
      return K;
    }
    function c(Q, K) {
      var J = Q.sortIndex - K.sortIndex;
      return J !== 0 ? J : Q.id - K.id;
    }
    if (t.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      t.unstable_now = function() {
        return f.now();
      };
    } else {
      var p = Date, g = p.now();
      t.unstable_now = function() {
        return p.now() - g;
      };
    }
    var h = [], m = [], y = 1, x = null, w = 3, b = !1, R = !1, C = !1, j = !1, D = typeof setTimeout == "function" ? setTimeout : null, _ = typeof clearTimeout == "function" ? clearTimeout : null, T = typeof setImmediate < "u" ? setImmediate : null;
    function A(Q) {
      for (var K = a(m); K !== null; ) {
        if (K.callback === null) o(m);
        else if (K.startTime <= Q)
          o(m), K.sortIndex = K.expirationTime, r(h, K);
        else break;
        K = a(m);
      }
    }
    function O(Q) {
      if (C = !1, A(Q), !R)
        if (a(h) !== null)
          R = !0, N || (N = !0, ae());
        else {
          var K = a(m);
          K !== null && ge(O, K.startTime - Q);
        }
    }
    var N = !1, z = -1, V = 5, L = -1;
    function q() {
      return j ? !0 : !(t.unstable_now() - L < V);
    }
    function te() {
      if (j = !1, N) {
        var Q = t.unstable_now();
        L = Q;
        var K = !0;
        try {
          e: {
            R = !1, C && (C = !1, _(z), z = -1), b = !0;
            var J = w;
            try {
              t: {
                for (A(Q), x = a(h); x !== null && !(x.expirationTime > Q && q()); ) {
                  var se = x.callback;
                  if (typeof se == "function") {
                    x.callback = null, w = x.priorityLevel;
                    var ie = se(
                      x.expirationTime <= Q
                    );
                    if (Q = t.unstable_now(), typeof ie == "function") {
                      x.callback = ie, A(Q), K = !0;
                      break t;
                    }
                    x === a(h) && o(h), A(Q);
                  } else o(h);
                  x = a(h);
                }
                if (x !== null) K = !0;
                else {
                  var xe = a(m);
                  xe !== null && ge(
                    O,
                    xe.startTime - Q
                  ), K = !1;
                }
              }
              break e;
            } finally {
              x = null, w = J, b = !1;
            }
            K = void 0;
          }
        } finally {
          K ? ae() : N = !1;
        }
      }
    }
    var ae;
    if (typeof T == "function")
      ae = function() {
        T(te);
      };
    else if (typeof MessageChannel < "u") {
      var ue = new MessageChannel(), pe = ue.port2;
      ue.port1.onmessage = te, ae = function() {
        pe.postMessage(null);
      };
    } else
      ae = function() {
        D(te, 0);
      };
    function ge(Q, K) {
      z = D(function() {
        Q(t.unstable_now());
      }, K);
    }
    t.unstable_IdlePriority = 5, t.unstable_ImmediatePriority = 1, t.unstable_LowPriority = 4, t.unstable_NormalPriority = 3, t.unstable_Profiling = null, t.unstable_UserBlockingPriority = 2, t.unstable_cancelCallback = function(Q) {
      Q.callback = null;
    }, t.unstable_forceFrameRate = function(Q) {
      0 > Q || 125 < Q ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : V = 0 < Q ? Math.floor(1e3 / Q) : 5;
    }, t.unstable_getCurrentPriorityLevel = function() {
      return w;
    }, t.unstable_next = function(Q) {
      switch (w) {
        case 1:
        case 2:
        case 3:
          var K = 3;
          break;
        default:
          K = w;
      }
      var J = w;
      w = K;
      try {
        return Q();
      } finally {
        w = J;
      }
    }, t.unstable_requestPaint = function() {
      j = !0;
    }, t.unstable_runWithPriority = function(Q, K) {
      switch (Q) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          Q = 3;
      }
      var J = w;
      w = Q;
      try {
        return K();
      } finally {
        w = J;
      }
    }, t.unstable_scheduleCallback = function(Q, K, J) {
      var se = t.unstable_now();
      switch (typeof J == "object" && J !== null ? (J = J.delay, J = typeof J == "number" && 0 < J ? se + J : se) : J = se, Q) {
        case 1:
          var ie = -1;
          break;
        case 2:
          ie = 250;
          break;
        case 5:
          ie = 1073741823;
          break;
        case 4:
          ie = 1e4;
          break;
        default:
          ie = 5e3;
      }
      return ie = J + ie, Q = {
        id: y++,
        callback: K,
        priorityLevel: Q,
        startTime: J,
        expirationTime: ie,
        sortIndex: -1
      }, J > se ? (Q.sortIndex = J, r(m, Q), a(h) === null && Q === a(m) && (C ? (_(z), z = -1) : C = !0, ge(O, J - se))) : (Q.sortIndex = ie, r(h, Q), R || b || (R = !0, N || (N = !0, ae()))), Q;
    }, t.unstable_shouldYield = q, t.unstable_wrapCallback = function(Q) {
      var K = w;
      return function() {
        var J = w;
        w = K;
        try {
          return Q.apply(this, arguments);
        } finally {
          w = J;
        }
      };
    };
  })(Lf)), Lf;
}
var sy;
function aj() {
  return sy || (sy = 1, Pf.exports = rj()), Pf.exports;
}
var Uf = { exports: {} }, Ee = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var cy;
function lj() {
  if (cy) return Ee;
  cy = 1;
  var t = Symbol.for("react.transitional.element"), r = Symbol.for("react.portal"), a = Symbol.for("react.fragment"), o = Symbol.for("react.strict_mode"), c = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), p = Symbol.for("react.context"), g = Symbol.for("react.forward_ref"), h = Symbol.for("react.suspense"), m = Symbol.for("react.memo"), y = Symbol.for("react.lazy"), x = Symbol.for("react.activity"), w = Symbol.for("react.view_transition"), b = Symbol.iterator;
  function R(M) {
    return M === null || typeof M != "object" ? null : (M = b && M[b] || M["@@iterator"], typeof M == "function" ? M : null);
  }
  var C = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, j = Object.assign, D = {};
  function _(M, P, k) {
    this.props = M, this.context = P, this.refs = D, this.updater = k || C;
  }
  _.prototype.isReactComponent = {}, _.prototype.setState = function(M, P) {
    if (typeof M != "object" && typeof M != "function" && M != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, M, P, "setState");
  }, _.prototype.forceUpdate = function(M) {
    this.updater.enqueueForceUpdate(this, M, "forceUpdate");
  };
  function T() {
  }
  T.prototype = _.prototype;
  function A(M, P, k) {
    this.props = M, this.context = P, this.refs = D, this.updater = k || C;
  }
  var O = A.prototype = new T();
  O.constructor = A, j(O, _.prototype), O.isPureReactComponent = !0;
  var N = Array.isArray;
  function z() {
  }
  var V = { H: null, A: null, T: null, S: null }, L = Object.prototype.hasOwnProperty;
  function q(M, P, k) {
    var $ = k.ref;
    return {
      $$typeof: t,
      type: M,
      key: P,
      ref: $ !== void 0 ? $ : null,
      props: k
    };
  }
  function te(M, P) {
    return q(M.type, P, M.props);
  }
  function ae(M) {
    return typeof M == "object" && M !== null && M.$$typeof === t;
  }
  function ue(M) {
    var P = { "=": "=0", ":": "=2" };
    return "$" + M.replace(/[=:]/g, function(k) {
      return P[k];
    });
  }
  var pe = /\/+/g;
  function ge(M, P) {
    return typeof M == "object" && M !== null && M.key != null ? ue("" + M.key) : P.toString(36);
  }
  function Q(M) {
    switch (M.status) {
      case "fulfilled":
        return M.value;
      case "rejected":
        throw M.reason;
      default:
        switch (typeof M.status == "string" ? M.then(z, z) : (M.status = "pending", M.then(
          function(P) {
            M.status === "pending" && (M.status = "fulfilled", M.value = P);
          },
          function(P) {
            M.status === "pending" && (M.status = "rejected", M.reason = P);
          }
        )), M.status) {
          case "fulfilled":
            return M.value;
          case "rejected":
            throw M.reason;
        }
    }
    throw M;
  }
  function K(M, P, k, $, Z) {
    var fe = typeof M;
    (fe === "undefined" || fe === "boolean") && (M = null);
    var oe = !1;
    if (M === null) oe = !0;
    else
      switch (fe) {
        case "bigint":
        case "string":
        case "number":
          oe = !0;
          break;
        case "object":
          switch (M.$$typeof) {
            case t:
            case r:
              oe = !0;
              break;
            case y:
              return oe = M._init, K(
                oe(M._payload),
                P,
                k,
                $,
                Z
              );
          }
      }
    if (oe)
      return Z = Z(M), oe = $ === "" ? "." + ge(M, 0) : $, N(Z) ? (k = "", oe != null && (k = oe.replace(pe, "$&/") + "/"), K(Z, P, k, "", function(Ce) {
        return Ce;
      })) : Z != null && (ae(Z) && (Z = te(
        Z,
        k + (Z.key == null || M && M.key === Z.key ? "" : ("" + Z.key).replace(
          pe,
          "$&/"
        ) + "/") + oe
      )), P.push(Z)), 1;
    oe = 0;
    var ce = $ === "" ? "." : $ + ":";
    if (N(M))
      for (var me = 0; me < M.length; me++)
        $ = M[me], fe = ce + ge($, me), oe += K(
          $,
          P,
          k,
          fe,
          Z
        );
    else if (me = R(M), typeof me == "function")
      for (M = me.call(M), me = 0; !($ = M.next()).done; )
        $ = $.value, fe = ce + ge($, me++), oe += K(
          $,
          P,
          k,
          fe,
          Z
        );
    else if (fe === "object") {
      if (typeof M.then == "function")
        return K(
          Q(M),
          P,
          k,
          $,
          Z
        );
      throw P = String(M), Error(
        "Objects are not valid as a React child (found: " + (P === "[object Object]" ? "object with keys {" + Object.keys(M).join(", ") + "}" : P) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return oe;
  }
  function J(M, P, k) {
    if (M == null) return M;
    var $ = [], Z = 0;
    return K(M, $, "", "", function(fe) {
      return P.call(k, fe, Z++);
    }), $;
  }
  function se(M) {
    if (M._status === -1) {
      var P = M._result, k = P();
      k.then(
        function($) {
          (M._status === 0 || M._status === -1) && (M._status = 1, M._result = $, k.status === void 0 && (k.status = "fulfilled", k.value = $));
        },
        function($) {
          (M._status === 0 || M._status === -1) && (M._status = 2, M._result = $, k.status === void 0 && (k.status = "rejected", k.reason = $));
        }
      ), M._status === -1 && (M._status = 0, M._result = k);
    }
    if (M._status === 1) return M._result.default;
    throw M._result;
  }
  var ie = typeof reportError == "function" ? reportError : function(M) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var P = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof M == "object" && M !== null && typeof M.message == "string" ? String(M.message) : String(M),
        error: M
      });
      if (!window.dispatchEvent(P)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", M);
      return;
    }
    console.error(M);
  };
  function xe(M) {
    var P = V.T, k = {};
    k.types = P !== null ? P.types : null, V.T = k;
    try {
      var $ = M(), Z = V.S;
      Z !== null && Z(k, $), typeof $ == "object" && $ !== null && typeof $.then == "function" && $.then(z, ie);
    } catch (fe) {
      ie(fe);
    } finally {
      P !== null && k.types !== null && (P.types = k.types), V.T = P;
    }
  }
  function _e(M) {
    var P = V.T;
    if (P !== null) {
      var k = P.types;
      k === null ? P.types = [M] : k.indexOf(M) === -1 && k.push(M);
    } else xe(_e.bind(null, M));
  }
  var De = {
    map: J,
    forEach: function(M, P, k) {
      J(
        M,
        function() {
          P.apply(this, arguments);
        },
        k
      );
    },
    count: function(M) {
      var P = 0;
      return J(M, function() {
        P++;
      }), P;
    },
    toArray: function(M) {
      return J(M, function(P) {
        return P;
      }) || [];
    },
    only: function(M) {
      if (!ae(M))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return M;
    }
  };
  return Ee.Activity = x, Ee.Children = De, Ee.Component = _, Ee.Fragment = a, Ee.Profiler = c, Ee.PureComponent = A, Ee.StrictMode = o, Ee.Suspense = h, Ee.ViewTransition = w, Ee.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = V, Ee.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(M) {
      return V.H.useMemoCache(M);
    }
  }, Ee.addTransitionType = _e, Ee.cache = function(M) {
    return function() {
      return M.apply(null, arguments);
    };
  }, Ee.cacheSignal = function() {
    return null;
  }, Ee.cloneElement = function(M, P, k) {
    if (M == null)
      throw Error(
        "The argument must be a React element, but you passed " + M + "."
      );
    var $ = j({}, M.props), Z = M.key;
    if (P != null)
      for (fe in P.key !== void 0 && (Z = "" + P.key), P)
        !L.call(P, fe) || fe === "key" || fe === "__self" || fe === "__source" || fe === "ref" && P.ref === void 0 || ($[fe] = P[fe]);
    var fe = arguments.length - 2;
    if (fe === 1) $.children = k;
    else if (1 < fe) {
      for (var oe = Array(fe), ce = 0; ce < fe; ce++)
        oe[ce] = arguments[ce + 2];
      $.children = oe;
    }
    return q(M.type, Z, $);
  }, Ee.createContext = function(M) {
    return M = {
      $$typeof: p,
      _currentValue: M,
      _currentValue2: M,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, M.Provider = M, M.Consumer = {
      $$typeof: f,
      _context: M
    }, M;
  }, Ee.createElement = function(M, P, k) {
    var $, Z = {}, fe = null;
    if (P != null)
      for ($ in P.key !== void 0 && (fe = "" + P.key), P)
        L.call(P, $) && $ !== "key" && $ !== "__self" && $ !== "__source" && (Z[$] = P[$]);
    var oe = arguments.length - 2;
    if (oe === 1) Z.children = k;
    else if (1 < oe) {
      for (var ce = Array(oe), me = 0; me < oe; me++)
        ce[me] = arguments[me + 2];
      Z.children = ce;
    }
    if (M && M.defaultProps)
      for ($ in oe = M.defaultProps, oe)
        Z[$] === void 0 && (Z[$] = oe[$]);
    return q(M, fe, Z);
  }, Ee.createRef = function() {
    return { current: null };
  }, Ee.forwardRef = function(M) {
    return { $$typeof: g, render: M };
  }, Ee.isValidElement = ae, Ee.lazy = function(M) {
    return {
      $$typeof: y,
      _payload: { _status: -1, _result: M },
      _init: se
    };
  }, Ee.memo = function(M, P) {
    return {
      $$typeof: m,
      type: M,
      compare: P === void 0 ? null : P
    };
  }, Ee.startTransition = xe, Ee.unstable_useCacheRefresh = function() {
    return V.H.useCacheRefresh();
  }, Ee.use = function(M) {
    return V.H.use(M);
  }, Ee.useActionState = function(M, P, k) {
    return V.H.useActionState(M, P, k);
  }, Ee.useCallback = function(M, P) {
    return V.H.useCallback(M, P);
  }, Ee.useContext = function(M) {
    return V.H.useContext(M);
  }, Ee.useDebugValue = function() {
  }, Ee.useDeferredValue = function(M, P) {
    return V.H.useDeferredValue(M, P);
  }, Ee.useEffect = function(M, P) {
    return V.H.useEffect(M, P);
  }, Ee.useEffectEvent = function(M) {
    return V.H.useEffectEvent(M);
  }, Ee.useId = function() {
    return V.H.useId();
  }, Ee.useImperativeHandle = function(M, P, k) {
    return V.H.useImperativeHandle(M, P, k);
  }, Ee.useInsertionEffect = function(M, P) {
    return V.H.useInsertionEffect(M, P);
  }, Ee.useLayoutEffect = function(M, P) {
    return V.H.useLayoutEffect(M, P);
  }, Ee.useMemo = function(M, P) {
    return V.H.useMemo(M, P);
  }, Ee.useOptimistic = function(M, P) {
    return V.H.useOptimistic(M, P);
  }, Ee.useReducer = function(M, P, k) {
    return V.H.useReducer(M, P, k);
  }, Ee.useRef = function(M) {
    return V.H.useRef(M);
  }, Ee.useState = function(M) {
    return V.H.useState(M);
  }, Ee.useSyncExternalStore = function(M, P, k) {
    return V.H.useSyncExternalStore(
      M,
      P,
      k
    );
  }, Ee.useTransition = function() {
    return V.H.useTransition();
  }, Ee.version = "19.3.1", Ee;
}
var uy;
function Kp() {
  return uy || (uy = 1, Uf.exports = lj()), Uf.exports;
}
var Gf = { exports: {} }, Ut = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var dy;
function oj() {
  if (dy) return Ut;
  dy = 1;
  var t = Kp();
  function r(y) {
    var x = "https://react.dev/errors/" + y;
    if (1 < arguments.length) {
      x += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var w = 2; w < arguments.length; w++)
        x += "&args[]=" + encodeURIComponent(arguments[w]);
    }
    return "Minified React error #" + y + "; visit " + x + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function a() {
  }
  var o = {
    d: {
      f: a,
      r: function() {
        throw Error(r(522));
      },
      D: a,
      C: a,
      L: a,
      m: a,
      X: a,
      S: a,
      M: a
    },
    p: 0,
    findDOMNode: null
  }, c = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), p = Symbol.for("react.optimistic_key");
  function g(y, x, w) {
    var b = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: b == null ? null : b === p ? p : "" + b,
      children: y,
      containerInfo: x,
      implementation: w
    };
  }
  var h = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function m(y, x) {
    if (y === "font") return "";
    if (typeof x == "string")
      return x === "use-credentials" ? x : "";
  }
  return Ut.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, Ut.browser = function(y) {
    return { $$typeof: f, _reason: y };
  }, Ut.createPortal = function(y, x) {
    var w = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!x || x.nodeType !== 1 && x.nodeType !== 9 && x.nodeType !== 11)
      throw Error(r(299));
    return g(y, x, null, w);
  }, Ut.flushSync = function(y) {
    var x = h.T, w = o.p;
    try {
      if (h.T = null, o.p = 2, y) return y();
    } finally {
      h.T = x, o.p = w, o.d.f();
    }
  }, Ut.preconnect = function(y, x) {
    typeof y == "string" && (x ? (x = x.crossOrigin, x = typeof x == "string" ? x === "use-credentials" ? x : "" : void 0) : x = null, o.d.C(y, x));
  }, Ut.prefetchDNS = function(y) {
    typeof y == "string" && o.d.D(y);
  }, Ut.preinit = function(y, x) {
    if (typeof y == "string" && x && typeof x.as == "string") {
      var w = x.as, b = m(w, x.crossOrigin), R = typeof x.integrity == "string" ? x.integrity : void 0, C = typeof x.fetchPriority == "string" ? x.fetchPriority : void 0;
      w === "style" ? o.d.S(
        y,
        typeof x.precedence == "string" ? x.precedence : void 0,
        {
          crossOrigin: b,
          integrity: R,
          fetchPriority: C
        }
      ) : w === "script" && o.d.X(y, {
        crossOrigin: b,
        integrity: R,
        fetchPriority: C,
        nonce: typeof x.nonce == "string" ? x.nonce : void 0
      });
    }
  }, Ut.preinitModule = function(y, x) {
    if (typeof y == "string")
      if (typeof x == "object" && x !== null) {
        if (x.as == null || x.as === "script") {
          var w = m(
            x.as,
            x.crossOrigin
          );
          o.d.M(y, {
            crossOrigin: w,
            integrity: typeof x.integrity == "string" ? x.integrity : void 0,
            nonce: typeof x.nonce == "string" ? x.nonce : void 0,
            fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
          });
        }
      } else x == null && o.d.M(y);
  }, Ut.preload = function(y, x) {
    if (typeof y == "string" && typeof x == "object" && x !== null && typeof x.as == "string") {
      var w = x.as, b = m(w, x.crossOrigin);
      o.d.L(y, w, {
        crossOrigin: b,
        integrity: typeof x.integrity == "string" ? x.integrity : void 0,
        nonce: typeof x.nonce == "string" ? x.nonce : void 0,
        type: typeof x.type == "string" ? x.type : void 0,
        fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0,
        referrerPolicy: typeof x.referrerPolicy == "string" ? x.referrerPolicy : void 0,
        imageSrcSet: typeof x.imageSrcSet == "string" ? x.imageSrcSet : void 0,
        imageSizes: typeof x.imageSizes == "string" ? x.imageSizes : void 0,
        media: typeof x.media == "string" ? x.media : void 0
      });
    }
  }, Ut.preloadModule = function(y, x) {
    if (typeof y == "string")
      if (x) {
        var w = m(x.as, x.crossOrigin);
        o.d.m(y, {
          as: typeof x.as == "string" && x.as !== "script" ? x.as : void 0,
          crossOrigin: w,
          integrity: typeof x.integrity == "string" ? x.integrity : void 0,
          nonce: typeof x.nonce == "string" ? x.nonce : void 0,
          fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
        });
      } else o.d.m(y);
  }, Ut.requestFormReset = function(y) {
    o.d.r(y);
  }, Ut.unstable_batchedUpdates = function(y, x) {
    return y(x);
  }, Ut.useFormState = function(y, x, w) {
    return h.H.useFormState(y, x, w);
  }, Ut.useFormStatus = function() {
    return h.H.useHostTransitionStatus();
  }, Ut.version = "19.3.1", Ut;
}
var fy;
function zb() {
  if (fy) return Gf.exports;
  fy = 1;
  function t() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(t);
      } catch (r) {
        console.error(r);
      }
  }
  return t(), Gf.exports = oj(), Gf.exports;
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var py;
function sj() {
  if (py) return go;
  py = 1;
  var t = aj(), r = Kp(), a = zb();
  function o(e) {
    var n = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      n += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        n += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + e + "; visit " + n + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function c(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    for (var n = e, i = n; i && !i.alternate; )
      n = i, (n.flags & 4098) !== 0 && (e = n.return), i = n.return;
    for (; n.return; ) n = n.return;
    return n.tag === 3 ? e : null;
  }
  function p(e) {
    if (e.tag === 13) {
      var n = e.memoizedState;
      if (n === null && (e = e.alternate, e !== null && (n = e.memoizedState)), n !== null) return n.dehydrated;
    }
    return null;
  }
  function g(e) {
    if (e.tag === 31) {
      var n = e.memoizedState;
      if (n === null && (e = e.alternate, e !== null && (n = e.memoizedState)), n !== null) return n.dehydrated;
    }
    return null;
  }
  function h(e) {
    if (f(e) !== e)
      throw Error(o(188));
  }
  function m(e) {
    var n = e.alternate;
    if (!n) {
      if (n = f(e), n === null) throw Error(o(188));
      return n !== e ? null : e;
    }
    for (var i = e, l = n; ; ) {
      var u = i.return;
      if (u === null) break;
      var d = u.alternate;
      if (d === null) {
        if (l = u.return, l !== null) {
          i = l;
          continue;
        }
        break;
      }
      if (u.child === d.child) {
        for (d = u.child; d; ) {
          if (d === i) return h(u), e;
          if (d === l) return h(u), n;
          d = d.sibling;
        }
        throw Error(o(188));
      }
      if (i.return !== l.return) i = u, l = d;
      else {
        for (var v = !1, E = u.child; E; ) {
          if (E === i) {
            v = !0, i = u, l = d;
            break;
          }
          if (E === l) {
            v = !0, l = u, i = d;
            break;
          }
          E = E.sibling;
        }
        if (!v) {
          for (E = d.child; E; ) {
            if (E === i) {
              v = !0, i = d, l = u;
              break;
            }
            if (E === l) {
              v = !0, l = d, i = u;
              break;
            }
            E = E.sibling;
          }
          if (!v) throw Error(o(189));
        }
      }
      if (i.alternate !== l) throw Error(o(190));
    }
    if (i.tag !== 3) throw Error(o(188));
    return i.stateNode.current === i ? e : n;
  }
  function y(e) {
    var n = e.tag;
    if (n === 5 || n === 26 || n === 27 || n === 6) return e;
    for (e = e.child; e !== null; ) {
      if (n = y(e), n !== null) return n;
      e = e.sibling;
    }
    return null;
  }
  function x(e, n, i, l, u, d) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, l, u, d) || (e.tag !== 22 || e.memoizedState === null) && (n || e.tag !== 5 && e.tag !== 27) && x(
        e.child,
        n,
        i,
        l,
        u,
        d
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function w(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function b(e) {
    var n = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (n = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return n;
  }
  function R(e) {
    var n = [null, null], i = w(e);
    return i === null || C(
      n,
      e,
      i.child,
      { foundSelf: !1 }
    ), n;
  }
  function C(e, n, i, l) {
    for (; i !== null; ) {
      if (i === n) l.foundSelf = !0;
      else if (i.tag === 5 || i.tag === 27 || i.tag === 6) {
        if (l.foundSelf) return e[1] = i, !0;
        e[0] = i;
      } else if ((i.tag !== 22 || i.memoizedState === null) && C(
        e,
        n,
        i.child,
        l
      ))
        return !0;
      i = i.sibling;
    }
    return !1;
  }
  function j(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(o(559));
    }
  }
  var D = null, _ = null;
  function T(e, n, i) {
    return e === i ? !0 : e === n ? (D = e, !0) : !1;
  }
  function A(e, n, i) {
    return e === i ? (_ = e, !1) : e === n ? (_ !== null && (D = e), !0) : !1;
  }
  function O(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function N(e, n, i) {
    for (var l = 0, u = e; u; u = i(u)) l++;
    u = 0;
    for (var d = n; d; d = i(d)) u++;
    for (; 0 < l - u; ) e = i(e), l--;
    for (; 0 < u - l; ) n = i(n), u--;
    for (; l--; ) {
      if (e === n || n !== null && e === n.alternate)
        return e;
      e = i(e), n = i(n);
    }
    return null;
  }
  var z = Object.assign, V = Symbol.for("react.element"), L = Symbol.for("react.transitional.element"), q = Symbol.for("react.portal"), te = Symbol.for("react.fragment"), ae = Symbol.for("react.strict_mode"), ue = Symbol.for("react.profiler"), pe = Symbol.for("react.consumer"), ge = Symbol.for("react.context"), Q = Symbol.for("react.forward_ref"), K = Symbol.for("react.suspense"), J = Symbol.for("react.suspense_list"), se = Symbol.for("react.memo"), ie = Symbol.for("react.lazy"), xe = Symbol.for("react.activity"), _e = Symbol.for("react.legacy_hidden"), De = Symbol.for("react.memo_cache_sentinel"), M = Symbol.for("react.view_transition"), P = Symbol.for("react.recoverable"), k = Symbol.iterator;
  function $(e) {
    return e === null || typeof e != "object" ? null : (e = k && e[k] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var Z = Symbol.for("react.client.reference");
  function fe(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === Z ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case te:
        return "Fragment";
      case ue:
        return "Profiler";
      case ae:
        return "StrictMode";
      case K:
        return "Suspense";
      case J:
        return "SuspenseList";
      case xe:
        return "Activity";
      case M:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case q:
          return "Portal";
        case ge:
          return e.displayName || "Context";
        case pe:
          return (e._context.displayName || "Context") + ".Consumer";
        case Q:
          var n = e.render;
          return e = e.displayName, e || (e = n.displayName || n.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case se:
          return n = e.displayName || null, n !== null ? n : fe(e.type) || "Memo";
        case ie:
          n = e._payload, e = e._init;
          try {
            return fe(e(n));
          } catch {
          }
      }
    return null;
  }
  var oe = Array.isArray, ce = r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, me = a.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ce = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Ne = [], ze = -1;
  function mt(e) {
    return { current: e };
  }
  function We(e) {
    0 > ze || (e.current = Ne[ze], Ne[ze] = null, ze--);
  }
  function le(e, n) {
    ze++, Ne[ze] = e.current, e.current = n;
  }
  var ke = mt(null), Se = mt(null), st = mt(null), tt = mt(null);
  function vi(e, n) {
    switch (le(st, n), le(Se, e), le(ke, null), n.nodeType) {
      case 9:
      case 11:
        e = (e = n.documentElement) && (e = e.namespaceURI) ? ux(e) : 0;
        break;
      default:
        if (e = n.tagName, n = n.namespaceURI)
          n = ux(n), e = dx(n, e);
        else
          switch (e) {
            case "svg":
              e = 1;
              break;
            case "math":
              e = 2;
              break;
            default:
              e = 0;
          }
    }
    We(ke), le(ke, e);
  }
  function Bn() {
    We(ke), We(Se), We(st);
  }
  function Yn(e) {
    var n = e.memoizedState;
    n !== null && (Xa._currentValue = n.memoizedState, le(tt, e)), n = ke.current;
    var i = dx(n, e.type);
    n !== i && (le(Se, e), le(ke, i));
  }
  function qt(e) {
    Se.current === e && (We(ke), We(Se)), tt.current === e && (We(tt), Xa._currentValue = Ce);
  }
  var on, oa;
  function Ze(e) {
    if (on === void 0)
      try {
        throw Error();
      } catch (i) {
        var n = i.stack.trim().match(/\n( *(at )?)/);
        on = n && n[1] || "", oa = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + on + e + oa;
  }
  var _n = !1;
  function Qt(e, n) {
    if (!e || _n) return "";
    _n = !0;
    var i = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var l = {
        DetermineComponentFrameRoot: function() {
          try {
            if (n) {
              var ee = function() {
                throw Error();
              };
              if (Object.defineProperty(ee.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(ee, []);
                } catch (de) {
                  var H = de;
                }
                Reflect.construct(e, [], ee);
              } else {
                try {
                  ee.call();
                } catch (de) {
                  H = de;
                }
                ee = !1;
                try {
                  var Y = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), ee = !0, new e();
                } finally {
                  ee && (Y !== void 0 ? Object.defineProperty(e.prototype, "props", Y) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (de) {
                H = de;
              }
              (ee = e()) && typeof ee.catch == "function" && ee.catch(function() {
              });
            }
          } catch (de) {
            if (de && H && typeof de.stack == "string")
              return [de.stack, H.stack];
          }
          return [null, null];
        }
      };
      l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var u = Object.getOwnPropertyDescriptor(
        l.DetermineComponentFrameRoot,
        "name"
      );
      u && u.configurable && Object.defineProperty(
        l.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var d = l.DetermineComponentFrameRoot(), v = d[0], E = d[1];
      if (v && E) {
        var I = v.split(`
`), G = E.split(`
`);
        for (u = l = 0; l < I.length && !I[l].includes("DetermineComponentFrameRoot"); )
          l++;
        for (; u < G.length && !G[u].includes(
          "DetermineComponentFrameRoot"
        ); )
          u++;
        if (l === I.length || u === G.length)
          for (l = I.length - 1, u = G.length - 1; 1 <= l && 0 <= u && I[l] !== G[u]; )
            u--;
        for (; 1 <= l && 0 <= u; l--, u--)
          if (I[l] !== G[u]) {
            if (l !== 1 || u !== 1)
              do
                if (l--, u--, 0 > u || I[l] !== G[u]) {
                  var X = `
` + I[l].replace(" at new ", " at ");
                  return e.displayName && X.includes("<anonymous>") && (X = X.replace("<anonymous>", e.displayName)), X;
                }
              while (1 <= l && 0 <= u);
            break;
          }
      }
    } finally {
      _n = !1, Error.prepareStackTrace = i;
    }
    return (i = e ? e.displayName || e.name : "") ? Ze(i) : "";
  }
  function Oo(e, n) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return Ze(e.type);
      case 16:
        return Ze("Lazy");
      case 13:
        return e.child !== n && n !== null ? Ze("Suspense Fallback") : Ze("Suspense");
      case 19:
        return Ze("SuspenseList");
      case 0:
      case 15:
        return Qt(e.type, !1);
      case 11:
        return Qt(e.type.render, !1);
      case 1:
        return Qt(e.type, !0);
      case 31:
        return Ze("Activity");
      case 30:
        return Ze("ViewTransition");
      default:
        return "";
    }
  }
  function Ng(e) {
    try {
      var n = "", i = null;
      do
        n += Oo(e, i), i = e, e = e.return;
      while (e);
      return n;
    } catch (l) {
      return `
Error generating stack: ` + l.message + `
` + l.stack;
    }
  }
  var ru = Object.prototype.hasOwnProperty, au = t.unstable_scheduleCallback, lu = t.unstable_cancelCallback, JS = t.unstable_shouldYield, WS = t.unstable_requestPaint, sn = t.unstable_now, ew = t.unstable_getCurrentPriorityLevel, Ig = t.unstable_ImmediatePriority, Mg = t.unstable_UserBlockingPriority, No = t.unstable_NormalPriority, tw = t.unstable_LowPriority, zg = t.unstable_IdlePriority, nw = t.log, iw = t.unstable_setDisableYieldValue, yl = null, cn = null;
  function Fi(e) {
    if (typeof nw == "function" && iw(e), cn && typeof cn.setStrictMode == "function")
      try {
        cn.setStrictMode(yl, e);
      } catch {
      }
  }
  var un = Math.clz32 ? Math.clz32 : lw, rw = Math.log, aw = Math.LN2;
  function lw(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (rw(e) / aw | 0) | 0;
  }
  var Io = 256, Mo = 262144, zo = 4194304;
  function Tr(e) {
    var n = e & 42;
    if (n !== 0) return n;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & -e;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function ko(e, n, i) {
    var l = e.pendingLanes;
    if (l === 0) return 0;
    var u = 0, d = e.suspendedLanes, v = e.pingedLanes;
    e = e.warmLanes;
    var E = l & 134217727;
    return E !== 0 ? (l = E & ~d, l !== 0 ? u = Tr(l) : (v &= E, v !== 0 ? u = Tr(v) : i || (i = E & ~e, i !== 0 && (u = Tr(i))))) : (E = l & ~d, E !== 0 ? u = Tr(E) : v !== 0 ? u = Tr(v) : i || (i = l & ~e, i !== 0 && (u = Tr(i)))), u === 0 ? 0 : n !== 0 && n !== u && (n & d) === 0 && (d = u & -u, i = n & -n, d >= i || d === 32 && (i & 4194048) !== 0) ? n : u;
  }
  function bl(e, n) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & n) === 0;
  }
  function kg(e, n) {
    (n & 8) !== 0 && (n |= n & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= n; 0 < i; ) {
        var l = 31 - un(i), u = 1 << l;
        n |= e[l], i &= ~u;
      }
    return n;
  }
  function ow(e, n) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return n + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return n + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function Bg() {
    var e = zo;
    return zo <<= 1, (zo & 62914560) === 0 && (zo = 4194304), e;
  }
  function ou(e) {
    for (var n = [], i = 0; 31 > i; i++) n.push(e);
    return n;
  }
  function Sl(e, n) {
    e.pendingLanes |= n, n !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function sw(e, n, i, l, u, d) {
    var v = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var E = e.entanglements, I = e.expirationTimes, G = e.hiddenUpdates;
    for (i = v & ~i; 0 < i; ) {
      var X = 31 - un(i), ee = 1 << X;
      E[X] = 0, I[X] = -1;
      var H = G[X];
      if (H !== null)
        for (G[X] = null, X = 0; X < H.length; X++) {
          var Y = H[X];
          Y !== null && (Y.lane &= -536870913);
        }
      i &= ~ee;
    }
    l !== 0 && Hg(e, l, 0), d !== 0 && u === 0 && e.tag !== 0 && (e.suspendedLanes |= d & ~(v & ~n));
  }
  function Hg(e, n, i) {
    e.pendingLanes |= n, e.suspendedLanes &= ~n;
    var l = 31 - un(n);
    e.entangledLanes |= n, e.entanglements[l] = e.entanglements[l] | 1073741824 | i & 261930;
  }
  function Pg(e, n) {
    var i = e.entangledLanes |= n;
    for (e = e.entanglements; i; ) {
      var l = 31 - un(i), u = 1 << l;
      u & n | e[l] & n && (e[l] |= n), i &= ~u;
    }
  }
  function Lg(e, n) {
    var i = n & -n;
    return i = (i & 42) !== 0 ? 1 : su(i), (i & (e.suspendedLanes | n)) !== 0 ? 0 : i;
  }
  function su(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function cu(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Ug() {
    var e = me.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : Xx(e.type));
  }
  function Gg(e, n) {
    var i = me.p;
    try {
      return me.p = e, n();
    } finally {
      me.p = i;
    }
  }
  var xi = Math.random().toString(36).slice(2), Mt = "__reactFiber$" + xi, Zt = "__reactProps$" + xi, sa = "__reactContainer$" + xi, Fg = "__reactEvents$" + xi, cw = "__reactListeners$" + xi, uw = "__reactHandles$" + xi, Vg = "__reactResources$" + xi, wl = "__reactMarker$" + xi, Bo = "__reactLoad$" + xi;
  function Ho(e) {
    delete e[Mt], delete e[Zt], delete e[cw], delete e[uw];
  }
  function Or(e) {
    var n;
    if (n = e[Mt]) return n;
    for (var i = e.parentNode; i; ) {
      if (n = i[sa] || i[Mt]) {
        if (i = n.alternate, n.child !== null || i !== null && i.child !== null)
          for (e = Dx(e); e !== null; ) {
            if (i = e[Mt]) return i;
            e = Dx(e);
          }
        return n;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function ca(e) {
    if (e = e[Mt] || e[sa]) {
      var n = e.tag;
      if (n === 5 || n === 6 || n === 13 || n === 31 || n === 26 || n === 27 || n === 3)
        return e;
    }
    return null;
  }
  function _l(e) {
    var n = e.tag;
    if (n === 5 || n === 26 || n === 27 || n === 6) return e.stateNode;
    throw Error(o(33));
  }
  function ua(e) {
    var n = e[Vg];
    return n || (n = e[Vg] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), n;
  }
  function At(e) {
    e[wl] = !0;
  }
  function qg(e) {
    e[Bo] = void 0;
  }
  var $g = /* @__PURE__ */ new Set(), Yg = {};
  function Nr(e, n) {
    da(e, n), da(e + "Capture", n);
  }
  function da(e, n) {
    for (Yg[e] = n, e = 0; e < n.length; e++)
      $g.add(n[e]);
  }
  var dw = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Xg = {}, Kg = {};
  function fw(e) {
    return ru.call(Kg, e) ? !0 : ru.call(Xg, e) ? !1 : dw.test(e) ? Kg[e] = !0 : (Xg[e] = !0, !1);
  }
  var Ge = !1;
  function Qg() {
    var e = Ge;
    return Ge = !1, e;
  }
  function Po(e, n, i) {
    if (fw(n))
      if (i === null) e.removeAttribute(n);
      else {
        switch (typeof i) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(n);
            return;
          case "boolean":
            var l = n.toLowerCase().slice(0, 5);
            if (l !== "data-" && l !== "aria-") {
              e.removeAttribute(n);
              return;
            }
        }
        e.setAttribute(n, i);
      }
  }
  function Lo(e, n, i) {
    if (i === null) e.removeAttribute(n);
    else {
      switch (typeof i) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttribute(n, i);
    }
  }
  function yi(e, n, i, l) {
    if (l === null) e.removeAttribute(i);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(i);
          return;
      }
      e.setAttributeNS(n, i, l);
    }
  }
  function dn(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function Zg(e) {
    var n = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (n === "checkbox" || n === "radio");
  }
  function pw(e, n, i) {
    var l = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      n
    );
    if (!e.hasOwnProperty(n) && typeof l < "u" && typeof l.get == "function" && typeof l.set == "function") {
      var u = l.get, d = l.set;
      return Object.defineProperty(e, n, {
        configurable: !0,
        get: function() {
          return u.call(this);
        },
        set: function(v) {
          i = "" + v, d.call(this, v);
        }
      }), Object.defineProperty(e, n, {
        enumerable: l.enumerable
      }), {
        getValue: function() {
          return i;
        },
        setValue: function(v) {
          i = "" + v;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[n];
        }
      };
    }
  }
  function uu(e) {
    if (!e._valueTracker) {
      var n = Zg(e) ? "checked" : "value";
      e._valueTracker = pw(
        e,
        n,
        "" + e[n]
      );
    }
  }
  function Jg(e) {
    if (!e) return !1;
    var n = e._valueTracker;
    if (!n) return !0;
    var i = n.getValue(), l = "";
    return e && (l = Zg(e) ? e.checked ? "true" : "false" : e.value), e = l, e !== i ? (n.setValue(e), !0) : !1;
  }
  var gw = /[\n"\\]/g;
  function Cn(e) {
    return e.replace(
      gw,
      function(n) {
        return "\\" + n.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function du(e, n, i, l, u, d, v, E) {
    e.name = "", v != null && typeof v != "function" && typeof v != "symbol" && typeof v != "boolean" ? e.type = v : e.removeAttribute("type"), n != null ? v === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + dn(n)) : e.value !== "" + dn(n) && (e.value = "" + dn(n)) : v !== "submit" && v !== "reset" || e.removeAttribute("value"), n != null ? v === "number" && e.value == n ? fu(e, dn(e.value)) : fu(e, dn(n)) : i != null ? fu(e, dn(i)) : l != null && e.removeAttribute("value"), u == null && d != null && (e.defaultChecked = !!d), u != null && (e.checked = u && typeof u != "function" && typeof u != "symbol"), E != null && typeof E != "function" && typeof E != "symbol" && typeof E != "boolean" ? e.name = "" + dn(E) : e.removeAttribute("name");
  }
  function Wg(e, n, i, l, u, d, v, E) {
    if (d != null && typeof d != "function" && typeof d != "symbol" && typeof d != "boolean" && (e.type = d), n != null || i != null) {
      if (!(d !== "submit" && d !== "reset" || n != null)) {
        uu(e);
        return;
      }
      i = i != null ? "" + dn(i) : "", n = n != null ? "" + dn(n) : i, E || n === e.value || (e.value = n), e.defaultValue = n;
    }
    l = l ?? u, l = typeof l != "function" && typeof l != "symbol" && !!l, e.checked = E ? e.checked : !!l, e.defaultChecked = !!l, v != null && typeof v != "function" && typeof v != "symbol" && typeof v != "boolean" && (e.name = v), uu(e);
  }
  function fu(e, n) {
    e.defaultValue !== "" + n && (e.defaultValue = "" + n);
  }
  function fa(e, n, i, l) {
    if (e = e.options, n) {
      n = {};
      for (var u = 0; u < i.length; u++)
        n["$" + i[u]] = !0;
      for (i = 0; i < e.length; i++)
        u = n.hasOwnProperty("$" + e[i].value), e[i].selected !== u && (e[i].selected = u), u && l && (e[i].defaultSelected = !0);
    } else {
      for (i = "" + dn(i), n = null, u = 0; u < e.length; u++) {
        if (e[u].value === i) {
          e[u].selected = !0, l && (e[u].defaultSelected = !0);
          return;
        }
        n !== null || e[u].disabled || (n = e[u]);
      }
      n !== null && (n.selected = !0);
    }
  }
  function em(e, n, i) {
    if (n != null && (n = "" + dn(n), n !== e.value && (e.value = n), i == null)) {
      e.defaultValue !== n && (e.defaultValue = n);
      return;
    }
    e.defaultValue = i != null ? "" + dn(i) : "";
  }
  function tm(e, n, i, l) {
    if (n == null) {
      if (l != null) {
        if (i != null) throw Error(o(92));
        if (oe(l)) {
          if (1 < l.length) throw Error(o(93));
          l = l[0];
        }
        i = l;
      }
      i == null && (i = ""), n = i;
    }
    i = dn(n), e.defaultValue = i, l = e.textContent, l === i && l !== "" && l !== null && (e.value = l), uu(e);
  }
  function pa(e, n) {
    if (n) {
      var i = e.firstChild;
      if (i && i === e.lastChild && i.nodeType === 3) {
        i.nodeValue = n;
        return;
      }
    }
    e.textContent = n;
  }
  var mw = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function nm(e, n, i) {
    var l = n.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? l ? e.setProperty(n, "") : n === "float" ? e.cssFloat = "" : e[n] = "" : l ? e.setProperty(n, i) : typeof i != "number" || i === 0 || mw.has(n) ? n === "float" ? e.cssFloat = i : e[n] = ("" + i).trim() : e[n] = i + "px";
  }
  function im(e, n, i) {
    if (n != null && typeof n != "object")
      throw Error(o(62));
    if (e = e.style, i != null) {
      for (var l in i)
        !i.hasOwnProperty(l) || n != null && n.hasOwnProperty(l) || (l.indexOf("--") === 0 ? e.setProperty(l, "") : l === "float" ? e.cssFloat = "" : e[l] = "", Ge = !0);
      for (var u in n)
        l = n[u], n.hasOwnProperty(u) && i[u] !== l && (nm(e, u, l), Ge = !0);
    } else
      for (var d in n)
        n.hasOwnProperty(d) && nm(e, d, n[d]);
  }
  function pu(e) {
    if (e.indexOf("-") === -1) return !1;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var hw = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), vw = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Uo(e) {
    return vw.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Xn() {
  }
  var gu = null;
  function mu(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var ga = null, ma = null;
  function rm(e) {
    var n = ca(e);
    if (n && (e = n.stateNode)) {
      var i = e[Zt] || null;
      e: switch (e = n.stateNode, n.type) {
        case "input":
          if (du(
            e,
            i.value,
            i.defaultValue,
            i.defaultValue,
            i.checked,
            i.defaultChecked,
            i.type,
            i.name
          ), n = i.name, i.type === "radio" && n != null) {
            for (i = e; i.parentNode; ) i = i.parentNode;
            for (i = i.querySelectorAll(
              'input[name="' + Cn(
                "" + n
              ) + '"][type="radio"]'
            ), n = 0; n < i.length; n++) {
              var l = i[n];
              if (l !== e && l.form === e.form) {
                var u = l[Zt] || null;
                if (!u) throw Error(o(90));
                du(
                  l,
                  u.value,
                  u.defaultValue,
                  u.defaultValue,
                  u.checked,
                  u.defaultChecked,
                  u.type,
                  u.name
                );
              }
            }
            for (n = 0; n < i.length; n++)
              l = i[n], l.form === e.form && Jg(l);
          }
          break e;
        case "textarea":
          em(e, i.value, i.defaultValue);
          break e;
        case "select":
          n = i.value, n != null && fa(e, !!i.multiple, n, !1);
      }
    }
  }
  var hu = !1;
  function am(e, n, i) {
    if (hu) return e(n, i);
    hu = !0;
    try {
      var l = e(n);
      return l;
    } finally {
      if (hu = !1, (ga !== null || ma !== null) && (Us(), ga && (n = ga, e = ma, ma = ga = null, rm(n), e)))
        for (n = 0; n < e.length; n++) rm(e[n]);
    }
  }
  function Cl(e, n) {
    var i = e.stateNode;
    if (i === null) return null;
    var l = i[Zt] || null;
    if (l === null) return null;
    i = l[n];
    e: switch (n) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (l = !l.disabled) || (e = e.type, l = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !l;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (i && typeof i != "function")
      throw Error(
        o(231, n, typeof i)
      );
    return i;
  }
  var bi = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), vu = !1;
  if (bi)
    try {
      var jl = {};
      Object.defineProperty(jl, "passive", {
        get: function() {
          vu = !0;
        }
      }), window.addEventListener("test", jl, jl), window.removeEventListener("test", jl, jl);
    } catch {
      vu = !1;
    }
  var Vi = null, xu = null, Go = null;
  function lm() {
    if (Go) return Go;
    var e, n = xu, i = n.length, l, u = "value" in Vi ? Vi.value : Vi.textContent, d = u.length;
    for (e = 0; e < i && n[e] === u[e]; e++) ;
    var v = i - e;
    for (l = 1; l <= v && n[i - l] === u[d - l]; l++) ;
    return Go = u.slice(e, 1 < l ? 1 - l : void 0);
  }
  function Fo(e) {
    var n = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && n === 13 && (e = 13)) : e = n, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Vo() {
    return !0;
  }
  function om() {
    return !1;
  }
  function $t(e) {
    function n(i, l, u, d, v) {
      this._reactName = i, this._targetInst = u, this.type = l, this.nativeEvent = d, this.target = v, this.currentTarget = null;
      for (var E in e)
        e.hasOwnProperty(E) && (i = e[E], this[E] = i ? i(d) : d[E]);
      return this.isDefaultPrevented = (d.defaultPrevented != null ? d.defaultPrevented : d.returnValue === !1) ? Vo : om, this.isPropagationStopped = om, this;
    }
    return z(n.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var i = this.nativeEvent;
        i && (i.preventDefault ? i.preventDefault() : typeof i.returnValue != "unknown" && (i.returnValue = !1), this.isDefaultPrevented = Vo);
      },
      stopPropagation: function() {
        var i = this.nativeEvent;
        i && (i.stopPropagation ? i.stopPropagation() : typeof i.cancelBubble != "unknown" && (i.cancelBubble = !0), this.isPropagationStopped = Vo);
      },
      persist: function() {
      },
      isPersistent: Vo
    }), n;
  }
  var qi = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, qo = $t(qi), Rl = z({}, qi, { view: 0, detail: 0 }), xw = $t(Rl), yu, bu, El, $o = z({}, Rl, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: wu,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== El && (El && e.type === "mousemove" ? (yu = e.screenX - El.screenX, bu = e.screenY - El.screenY) : bu = yu = 0, El = e), yu);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : bu;
    }
  }), sm = $t($o), yw = z({}, $o, { dataTransfer: 0 }), bw = $t(yw), Sw = z({}, Rl, { relatedTarget: 0 }), Su = $t(Sw), ww = z({}, qi, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), _w = $t(ww), Cw = z({}, qi, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), jw = $t(Cw), Rw = z({}, qi, { data: 0 }), cm = $t(Rw), Ew = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, Dw = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, Aw = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function Tw(e) {
    var n = this.nativeEvent;
    return n.getModifierState ? n.getModifierState(e) : (e = Aw[e]) ? !!n[e] : !1;
  }
  function wu() {
    return Tw;
  }
  var Ow = z({}, Rl, {
    key: function(e) {
      if (e.key) {
        var n = Ew[e.key] || e.key;
        if (n !== "Unidentified") return n;
      }
      return e.type === "keypress" ? (e = Fo(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Dw[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: wu,
    charCode: function(e) {
      return e.type === "keypress" ? Fo(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Fo(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), Nw = $t(Ow), Iw = z({}, $o, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), um = $t(Iw), Mw = z({}, qi, { submitter: 0 }), zw = $t(Mw), kw = z({}, Rl, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: wu
  }), Bw = $t(kw), Hw = z({}, qi, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Pw = $t(Hw), Lw = z({}, $o, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), Uw = $t(Lw), Gw = z({}, qi, {
    newState: 0,
    oldState: 0,
    source: 0
  }), Fw = $t(Gw), Vw = [9, 13, 27, 32], _u = bi && "CompositionEvent" in window, Dl = null;
  bi && "documentMode" in document && (Dl = document.documentMode);
  var qw = bi && "TextEvent" in window && !Dl, dm = bi && (!_u || Dl && 8 < Dl && 11 >= Dl), fm = " ", pm = !1;
  function gm(e, n) {
    switch (e) {
      case "keyup":
        return Vw.indexOf(n.keyCode) !== -1;
      case "keydown":
        return n.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function mm(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var ha = !1;
  function $w(e, n) {
    switch (e) {
      case "compositionend":
        return mm(n);
      case "keypress":
        return n.which !== 32 ? null : (pm = !0, fm);
      case "textInput":
        return e = n.data, e === fm && pm ? null : e;
      default:
        return null;
    }
  }
  function Yw(e, n) {
    if (ha)
      return e === "compositionend" || !_u && gm(e, n) ? (e = lm(), Go = xu = Vi = null, ha = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(n.ctrlKey || n.altKey || n.metaKey) || n.ctrlKey && n.altKey) {
          if (n.char && 1 < n.char.length)
            return n.char;
          if (n.which) return String.fromCharCode(n.which);
        }
        return null;
      case "compositionend":
        return dm && n.locale !== "ko" ? null : n.data;
      default:
        return null;
    }
  }
  var Xw = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function hm(e) {
    var n = e && e.nodeName && e.nodeName.toLowerCase();
    return n === "input" ? !!Xw[e.type] : n === "textarea";
  }
  function vm(e, n, i, l) {
    ga ? ma ? ma.push(l) : ma = [l] : ga = l, n = Ys(n, "onChange"), 0 < n.length && (i = new qo(
      "onChange",
      "change",
      null,
      i,
      l
    ), e.push({ event: i, listeners: n }));
  }
  var Al = null, Tl = null;
  function Kw(e) {
    rx(e, 0);
  }
  function Yo(e) {
    var n = _l(e);
    if (Jg(n)) return e;
  }
  function xm(e, n) {
    if (e === "change") return n;
  }
  var ym = !1;
  if (bi) {
    var Cu;
    if (bi) {
      var ju = "oninput" in document;
      if (!ju) {
        var bm = document.createElement("div");
        bm.setAttribute("oninput", "return;"), ju = typeof bm.oninput == "function";
      }
      Cu = ju;
    } else Cu = !1;
    ym = Cu && (!document.documentMode || 9 < document.documentMode);
  }
  function Sm() {
    Al && (Al.detachEvent("onpropertychange", wm), Tl = Al = null);
  }
  function wm(e) {
    if (e.propertyName === "value" && Yo(Tl)) {
      var n = [];
      vm(
        n,
        Tl,
        e,
        mu(e)
      ), am(Kw, n);
    }
  }
  function Qw(e, n, i) {
    e === "focusin" ? (Sm(), Al = n, Tl = i, Al.attachEvent("onpropertychange", wm)) : e === "focusout" && Sm();
  }
  function Zw(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Yo(Tl);
  }
  function Jw(e, n) {
    if (e === "click") return Yo(n);
  }
  function Ww(e, n) {
    if (e === "input" || e === "change")
      return Yo(n);
  }
  function e_(e, n) {
    return e === n && (e !== 0 || 1 / e === 1 / n) || e !== e && n !== n;
  }
  var fn = typeof Object.is == "function" ? Object.is : e_;
  function Ol(e, n) {
    if (fn(e, n)) return !0;
    if (typeof e != "object" || e === null || typeof n != "object" || n === null)
      return !1;
    var i = Object.keys(e), l = Object.keys(n);
    if (i.length !== l.length) return !1;
    for (l = 0; l < i.length; l++) {
      var u = i[l];
      if (!ru.call(n, u) || !fn(e[u], n[u]))
        return !1;
    }
    return !0;
  }
  function Ru(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function _m(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Cm(e, n) {
    var i = _m(e);
    e = 0;
    for (var l; i; ) {
      if (i.nodeType === 3) {
        if (l = e + i.textContent.length, e <= n && l >= n)
          return { node: i, offset: n - e };
        e = l;
      }
      e: {
        for (; i; ) {
          if (i.nextSibling) {
            i = i.nextSibling;
            break e;
          }
          i = i.parentNode;
        }
        i = void 0;
      }
      i = _m(i);
    }
  }
  function jm(e, n) {
    return e && n ? e === n ? !0 : e && e.nodeType === 3 ? !1 : n && n.nodeType === 3 ? jm(e, n.parentNode) : "contains" in e ? e.contains(n) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(n) & 16) : !1 : !1;
  }
  function Rm(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var n = Ru(e.document); n instanceof e.HTMLIFrameElement; ) {
      try {
        var i = typeof n.contentWindow.location.href == "string";
      } catch {
        i = !1;
      }
      if (i) e = n.contentWindow;
      else break;
      n = Ru(e.document);
    }
    return n;
  }
  function Eu(e) {
    var n = e && e.nodeName && e.nodeName.toLowerCase();
    return n && (n === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || n === "textarea" || e.contentEditable === "true");
  }
  var t_ = bi && "documentMode" in document && 11 >= document.documentMode, va = null, Du = null, Nl = null, Au = !1;
  function Em(e, n, i) {
    var l = i.window === i ? i.document : i.nodeType === 9 ? i : i.ownerDocument;
    Au || va == null || va !== Ru(l) || (l = va, "selectionStart" in l && Eu(l) ? l = { start: l.selectionStart, end: l.selectionEnd } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = {
      anchorNode: l.anchorNode,
      anchorOffset: l.anchorOffset,
      focusNode: l.focusNode,
      focusOffset: l.focusOffset
    }), Nl && Ol(Nl, l) || (Nl = l, l = Ys(Du, "onSelect"), 0 < l.length && (n = new qo(
      "onSelect",
      "select",
      null,
      n,
      i
    ), e.push({ event: n, listeners: l }), n.target = va)));
  }
  function Ir(e, n) {
    var i = {};
    return i[e.toLowerCase()] = n.toLowerCase(), i["Webkit" + e] = "webkit" + n, i["Moz" + e] = "moz" + n, i;
  }
  var xa = {
    animationend: Ir("Animation", "AnimationEnd"),
    animationiteration: Ir("Animation", "AnimationIteration"),
    animationstart: Ir("Animation", "AnimationStart"),
    transitionrun: Ir("Transition", "TransitionRun"),
    transitionstart: Ir("Transition", "TransitionStart"),
    transitioncancel: Ir("Transition", "TransitionCancel"),
    transitionend: Ir("Transition", "TransitionEnd")
  }, Tu = {}, Dm = {};
  bi && (Dm = document.createElement("div").style, "AnimationEvent" in window || (delete xa.animationend.animation, delete xa.animationiteration.animation, delete xa.animationstart.animation), "TransitionEvent" in window || delete xa.transitionend.transition);
  function Mr(e) {
    if (Tu[e]) return Tu[e];
    if (!xa[e]) return e;
    var n = xa[e], i;
    for (i in n)
      if (n.hasOwnProperty(i) && i in Dm)
        return Tu[e] = n[i];
    return e;
  }
  var Am = Mr("animationend"), Tm = Mr("animationiteration"), Om = Mr("animationstart"), n_ = Mr("transitionrun"), i_ = Mr("transitionstart"), r_ = Mr("transitioncancel"), Nm = Mr("transitionend"), Im = /* @__PURE__ */ new Map(), Ou = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Ou.push("scrollEnd");
  function Hn(e, n) {
    Im.set(e, n), Nr(n, [e]);
  }
  var a_ = 0;
  function Si(e, n) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (n.autoName !== null) return n.autoName;
    e = Gn.identifierPrefix;
    var i = a_++;
    return e = "_" + e + "t_" + i.toString(32) + "_", n.autoName = e;
  }
  function Mm(e) {
    if (e == null || typeof e == "string")
      return e;
    var n = null, i = Ha;
    if (i !== null)
      for (var l = 0; l < i.length; l++) {
        var u = e[i[l]];
        if (u != null) {
          if (u === "none") return "none";
          n = n == null ? u : n + (" " + u);
        }
      }
    return n ?? e.default;
  }
  function wi(e, n) {
    return e = Mm(e), n = Mm(n), n == null ? e === "auto" ? null : e : n === "auto" ? null : n;
  }
  var Xo = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var n = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(n)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, jn = [], ya = 0, Nu = 0;
  function Ko() {
    for (var e = ya, n = Nu = ya = 0; n < e; ) {
      var i = jn[n];
      jn[n++] = null;
      var l = jn[n];
      jn[n++] = null;
      var u = jn[n];
      jn[n++] = null;
      var d = jn[n];
      if (jn[n++] = null, l !== null && u !== null) {
        var v = l.pending;
        v === null ? u.next = u : (u.next = v.next, v.next = u), l.pending = u;
      }
      d !== 0 && zm(i, u, d);
    }
  }
  function Qo(e, n, i, l) {
    jn[ya++] = e, jn[ya++] = n, jn[ya++] = i, jn[ya++] = l, Nu |= l, e.lanes |= l, e = e.alternate, e !== null && (e.lanes |= l);
  }
  function Iu(e, n, i, l) {
    return Qo(e, n, i, l), Zo(e);
  }
  function zr(e, n) {
    return Qo(e, null, null, n), Zo(e);
  }
  function zm(e, n, i) {
    e.lanes |= i;
    var l = e.alternate;
    l !== null && (l.lanes |= i);
    for (var u = !1, d = e.return; d !== null; )
      d.childLanes |= i, l = d.alternate, l !== null && (l.childLanes |= i), d.tag === 22 && (e = d.stateNode, e === null || e._visibility & 1 || (u = !0)), e = d, d = d.return;
    return e.tag === 3 ? (d = e.stateNode, u && n !== null && (u = 31 - un(i), e = d.hiddenUpdates, l = e[u], l === null ? e[u] = [n] : l.push(n), n.lane = i | 536870912), d) : null;
  }
  function Zo(e) {
    if (50 < eo)
      throw eo = 0, Ls = null, Error(o(185));
    for (var n = e.return; n !== null; )
      e = n, n = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var ba = {};
  function l_(e, n, i, l) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = n, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Jt(e, n, i, l) {
    return new l_(e, n, i, l);
  }
  function Mu(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function _i(e, n) {
    var i = e.alternate;
    return i === null ? (i = Jt(
      e.tag,
      n,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = n, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, n = e.dependencies, i.dependencies = n === null ? null : { lanes: n.lanes, firstContext: n.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function km(e, n) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = n, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, n = i.dependencies, e.dependencies = n === null ? null : {
      lanes: n.lanes,
      firstContext: n.firstContext
    }), e;
  }
  function Jo(e, n, i, l, u, d) {
    var v = 0;
    if (l = e, typeof l == "function") Mu(l) && (v = 1);
    else if (typeof l == "string")
      v = M1(
        e,
        i,
        ke.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (l) {
        case xe:
          return e = Jt(31, i, n, u), e.elementType = xe, e.lanes = d, e;
        case te:
          return kr(i.children, u, d, n);
        case ae:
          v = 8, u |= 24;
          break;
        case ue:
          return e = Jt(12, i, n, u | 2), e.elementType = ue, e.lanes = d, e;
        case K:
          return e = Jt(13, i, n, u), e.elementType = K, e.lanes = d, e;
        case J:
          return e = Jt(19, i, n, u), e.elementType = J, e.lanes = d, e;
        case _e:
        case M:
          return e = u | 32, e = Jt(30, i, n, e), e.elementType = M, e.lanes = d, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof l == "object" && l !== null)
            switch (l.$$typeof) {
              case ge:
                v = 10;
                break e;
              case pe:
                v = 9;
                break e;
              case Q:
                v = 11;
                break e;
              case se:
                v = 14;
                break e;
              case ie:
                v = 16, l = null;
                break e;
            }
          v = 29, i = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), l = null;
      }
    return n = Jt(v, i, n, u), n.elementType = e, n.type = l, n.lanes = d, n;
  }
  function kr(e, n, i, l) {
    return e = Jt(7, e, l, n), e.lanes = i, e;
  }
  function zu(e, n, i) {
    return e = Jt(6, e, null, n), e.lanes = i, e;
  }
  function Bm(e) {
    var n = Jt(18, null, null, 0);
    return n.stateNode = e, n;
  }
  function ku(e, n, i) {
    return n = Jt(
      4,
      e.children !== null ? e.children : [],
      e.key,
      n
    ), n.lanes = i, n.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, n;
  }
  var Hm = /* @__PURE__ */ new WeakMap();
  function Rn(e, n) {
    if (typeof e == "object" && e !== null) {
      var i = Hm.get(e);
      return i !== void 0 ? i : (n = {
        value: e,
        source: n,
        stack: Ng(n)
      }, Hm.set(e, n), n);
    }
    return {
      value: e,
      source: n,
      stack: Ng(n)
    };
  }
  var Sa = [], wa = 0, Wo = null, Il = 0, En = [], Dn = 0, $i = null, Kn = 1, Qn = "";
  function Ci(e, n) {
    Sa[wa++] = Il, Sa[wa++] = Wo, Wo = e, Il = n;
  }
  function Pm(e, n, i) {
    En[Dn++] = Kn, En[Dn++] = Qn, En[Dn++] = $i, $i = e;
    var l = Kn;
    e = Qn;
    var u = 32 - un(l) - 1;
    l &= ~(1 << u), i += 1;
    var d = 32 - un(n) + u;
    if (30 < d) {
      var v = u - u % 5;
      d = (l & (1 << v) - 1).toString(32), l >>= v, u -= v, Kn = 1 << 32 - un(n) + u | i << u | l, Qn = d + e;
    } else
      Kn = 1 << d | i << u | l, Qn = e;
  }
  function es(e) {
    e.return !== null && (Ci(e, 1), Pm(e, 1, 0));
  }
  function Bu(e) {
    for (; e === Wo; )
      Wo = Sa[--wa], Sa[wa] = null, Il = Sa[--wa], Sa[wa] = null;
    for (; e === $i; )
      $i = En[--Dn], En[Dn] = null, Qn = En[--Dn], En[Dn] = null, Kn = En[--Dn], En[Dn] = null;
  }
  function Lm(e, n) {
    En[Dn++] = Kn, En[Dn++] = Qn, En[Dn++] = $i, Kn = n.id, Qn = n.overflow, $i = e;
  }
  var Tt = null, nt = null, Me = !1, Yi = null, An = !1, Hu = Error(o(519));
  function Xi(e) {
    var n = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Ml(Rn(n, e)), Hu;
  }
  function Um(e) {
    var n = e.stateNode, i = e.type, l = e.memoizedProps;
    switch (n[Mt] = e, n[Zt] = l, i) {
      case "dialog":
        He("cancel", n), He("close", n);
        break;
      case "iframe":
      case "object":
      case "embed":
        He("load", n);
        break;
      case "video":
      case "audio":
        for (i = 0; i < no.length; i++)
          He(no[i], n);
        break;
      case "source":
        He("error", n);
        break;
      case "img":
      case "image":
      case "link":
        He("error", n), He("load", n);
        break;
      case "details":
        He("toggle", n);
        break;
      case "input":
        He("invalid", n), Wg(
          n,
          l.value,
          l.defaultValue,
          l.checked,
          l.defaultChecked,
          l.type,
          l.name,
          !0
        );
        break;
      case "select":
        He("invalid", n);
        break;
      case "textarea":
        He("invalid", n), tm(n, l.value, l.defaultValue, l.children);
    }
    i = l.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || n.textContent === "" + i || l.suppressHydrationWarning === !0 || sx(n.textContent, i) ? (l.popover != null && (He("beforetoggle", n), He("toggle", n)), l.onScroll != null && He("scroll", n), l.onScrollEnd != null && He("scrollend", n), l.onClick != null && (n.onclick = Xn), n = !0) : n = !1, n || Xi(e, !0);
  }
  function ts(e) {
    for (Tt = e.return; Tt; )
      switch (Tt.tag) {
        case 5:
        case 31:
        case 13:
          An = !1;
          return;
        case 27:
        case 3:
          An = !0;
          return;
        default:
          Tt = Tt.return;
      }
  }
  function _a(e) {
    if (e !== Tt) return !1;
    if (!Me) return ts(e), Me = !0, !1;
    var n = e.tag, i;
    if ((i = n !== 3 && n !== 27) && ((i = n === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || mf(e.type, e.memoizedProps)), i = !i), i && nt && Xi(e), ts(e), n === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      nt = Ex(e);
    } else if (n === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      nt = Ex(e);
    } else
      n === 27 ? (n = nt, ur(e.type) ? (e = Cf, Cf = null, nt = e) : nt = n) : nt = Tt ? On(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Br() {
    nt = Tt = null, Me = !1;
  }
  function Pu() {
    var e = Yi;
    return e !== null && (tn === null ? tn = e : tn.push.apply(
      tn,
      e
    ), Yi = null), e;
  }
  function Ml(e) {
    Yi === null ? Yi = [e] : Yi.push(e);
  }
  var Lu = mt(null), Hr = null, ji = null;
  function Ki(e, n, i) {
    le(Lu, n._currentValue), n._currentValue = i;
  }
  function Ri(e) {
    e._currentValue = Lu.current, We(Lu);
  }
  function ns(e, n, i) {
    for (; e !== null; ) {
      var l = e.alternate;
      if ((e.childLanes & n) !== n ? (e.childLanes |= n, l !== null && (l.childLanes |= n)) : l !== null && (l.childLanes & n) !== n && (l.childLanes |= n), e === i) break;
      e = e.return;
    }
  }
  function Uu(e, n, i, l) {
    var u = e.child;
    for (u !== null && (u.return = e); u !== null; ) {
      var d = u.dependencies;
      if (d !== null) {
        var v = u.child;
        d = d.firstContext;
        e: for (; d !== null; ) {
          var E = d;
          d = u;
          for (var I = 0; I < n.length; I++)
            if (E.context === n[I]) {
              d.lanes |= i, E = d.alternate, E !== null && (E.lanes |= i), ns(
                d.return,
                i,
                e
              ), l || (v = null);
              break e;
            }
          d = E.next;
        }
      } else if (u.tag === 18) {
        if (v = u.return, v === null) throw Error(o(341));
        v.lanes |= i, d = v.alternate, d !== null && (d.lanes |= i), ns(v, i, e), v = null;
      } else
        u.tag === 13 && u.memoizedState !== null && u.memoizedState.dehydrated === null ? (u.lanes |= i, v = u.alternate, v !== null && (v.lanes |= i), ns(
          u.return,
          i,
          e
        ), v = u.child, v = v !== null ? v.sibling : null) : v = u.child;
      if (v !== null) v.return = u;
      else
        for (v = u; v !== null; ) {
          if (v === e) {
            v = null;
            break;
          }
          if (u = v.sibling, u !== null) {
            u.return = v.return, v = u;
            break;
          }
          v = v.return;
        }
      u = v;
    }
  }
  function Pr(e, n, i, l) {
    e = null;
    for (var u = n, d = !1; u !== null; ) {
      if (!d) {
        if ((u.flags & 524288) !== 0) d = !0;
        else if ((u.flags & 262144) !== 0) break;
      }
      if (u.tag === 10) {
        var v = u.alternate;
        if (v === null) throw Error(o(387));
        if (v = v.memoizedProps, v !== null) {
          var E = u.type;
          fn(u.pendingProps.value, v.value) || (e !== null ? e.push(E) : e = [E]);
        }
      } else if (u === tt.current) {
        if (v = u.alternate, v === null) throw Error(o(387));
        v.memoizedState.memoizedState !== u.memoizedState.memoizedState && (e !== null ? e.push(Xa) : e = [Xa]);
      }
      u = u.return;
    }
    return e !== null && Uu(
      n,
      e,
      i,
      l
    ), n.flags |= 262144, e !== null;
  }
  function is(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!fn(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Lr(e) {
    Hr = e, ji = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function zt(e) {
    return Gm(Hr, e);
  }
  function rs(e, n) {
    return Hr === null && Lr(e), Gm(e, n);
  }
  function Gm(e, n) {
    var i = n._currentValue;
    if (n = { context: n, memoizedValue: i, next: null }, ji === null) {
      if (e === null) throw Error(o(308));
      ji = n, e.dependencies = { lanes: 0, firstContext: n }, e.flags |= 524288;
    } else ji = ji.next = n;
    return i;
  }
  var o_ = typeof AbortController < "u" ? AbortController : function() {
    var e = [], n = this.signal = {
      aborted: !1,
      addEventListener: function(i, l) {
        e.push(l);
      }
    };
    this.abort = function() {
      n.aborted = !0, e.forEach(function(i) {
        return i();
      });
    };
  }, s_ = t.unstable_scheduleCallback, c_ = t.unstable_NormalPriority, bt = {
    $$typeof: ge,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Gu() {
    return {
      controller: new o_(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function zl(e) {
    e.refCount--, e.refCount === 0 && s_(c_, function() {
      e.controller.abort();
    });
  }
  function Fm(e, n) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < n.length; e++) {
        var l = n[e];
        i.indexOf(l) === -1 && i.push(l);
      }
    }
  }
  var kl = null;
  function u_(e) {
    var n = e.transitionTypes;
    return e.transitionTypes = null, n;
  }
  var Bl = null, Fu = 0, Ur = 0, Ca = null;
  function d_(e, n) {
    if (Bl === null) {
      var i = Bl = [];
      Fu = 0, Ur = lf(), Ca = {
        status: "pending",
        value: void 0,
        then: function(l) {
          i.push(l);
        }
      };
    }
    return Fu++, n.then(Vm, Vm), n;
  }
  function Vm() {
    if (--Fu === 0 && (kl = null, Bl !== null)) {
      Ca !== null && (Ca.status = "fulfilled");
      var e = Bl;
      Bl = null, Ur = 0, Ca = null;
      for (var n = 0; n < e.length; n++) (0, e[n])();
    }
  }
  function f_(e, n) {
    var i = [], l = {
      status: "pending",
      value: null,
      reason: null,
      then: function(u) {
        i.push(u);
      }
    };
    return e.then(
      function() {
        l.status = "fulfilled", l.value = n;
        for (var u = 0; u < i.length; u++) (0, i[u])(n);
      },
      function(u) {
        for (l.status = "rejected", l.reason = u, u = 0; u < i.length; u++)
          (0, i[u])(void 0);
      }
    ), l;
  }
  var qm = ce.S;
  ce.S = function(e, n) {
    if (Bv = sn(), typeof n == "object" && n !== null && typeof n.then == "function" && d_(e, n), kl !== null)
      for (var i = Ga; i !== null; )
        Fm(i, kl), i = i.next;
    if (i = e.types, i !== null) {
      for (var l = Ga; l !== null; )
        Fm(l, i), l = l.next;
      if (Ur !== 0) {
        l = kl, l === null && (l = kl = []);
        for (var u = 0; u < i.length; u++) {
          var d = i[u];
          l.indexOf(d) === -1 && l.push(d);
        }
      }
    }
    qm !== null && qm(e, n);
  };
  var Gr = mt(null);
  function Vu() {
    var e = Gr.current;
    return e !== null ? e : et.pooledCache;
  }
  function as(e, n) {
    n === null ? le(Gr, Gr.current) : le(Gr, n.pool);
  }
  function $m() {
    var e = Vu();
    return e === null ? null : { parent: bt._currentValue, pool: e };
  }
  var ja = Error(o(460)), qu = Error(o(474)), ls = Error(o(542)), os = { then: function() {
  } };
  function Ym(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function Xm(e, n, i) {
    switch (i = e[i], i === void 0 ? e.push(n) : i !== n && (n.then(Xn, Xn), n = i), n.status) {
      case "fulfilled":
        return n.value;
      case "rejected":
        throw e = n.reason, Qm(e), e === void 0 && !("reason" in n) ? Error(o(600)) : e;
      default:
        if (typeof n.status == "string") n.then(Xn, Xn);
        else {
          if (e = et, e !== null && 100 < e.shellSuspendCounter)
            throw Error(o(482));
          e = n, e.status = "pending", e.then(
            function(l) {
              if (n.status === "pending") {
                var u = n;
                u.status = "fulfilled", u.value = l;
              }
            },
            function(l) {
              if (n.status === "pending") {
                var u = n;
                u.status = "rejected", u.reason = l;
              }
            }
          );
        }
        switch (n.status) {
          case "fulfilled":
            return n.value;
          case "rejected":
            throw e = n.reason, Qm(e), e;
        }
        throw Vr = n, ja;
    }
  }
  function Fr(e) {
    try {
      var n = e._init;
      return n(e._payload);
    } catch (i) {
      throw i !== null && typeof i == "object" && typeof i.then == "function" ? (Vr = i, ja) : i;
    }
  }
  var Vr = null;
  function Km() {
    if (Vr === null) throw Error(o(459));
    var e = Vr;
    return Vr = null, e;
  }
  function Qm(e) {
    if (e === ja || e === ls)
      throw Error(o(483));
  }
  var Ra = null, Hl = 0;
  function ss(e) {
    var n = Hl;
    return Hl += 1, Ra === null && (Ra = []), Xm(Ra, e, n);
  }
  function Qi(e, n) {
    n = n.props.ref, e.ref = n !== void 0 ? n : null;
  }
  function cs(e, n) {
    throw n.$$typeof === V ? Error(o(525)) : (e = Object.prototype.toString.call(n), Error(
      o(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e
      )
    ));
  }
  function Zm(e) {
    function n(U, B) {
      if (e) {
        var F = U.deletions;
        F === null ? (U.deletions = [B], U.flags |= 16) : F.push(B);
      }
    }
    function i(U, B) {
      if (!e) return null;
      for (; B !== null; )
        n(U, B), B = B.sibling;
      return null;
    }
    function l(U) {
      for (var B = /* @__PURE__ */ new Map(); U !== null; )
        U.key === null ? B.set(U.index, U) : B.set(U.key, U), U = U.sibling;
      return B;
    }
    function u(U, B) {
      return U = _i(U, B), U.index = 0, U.sibling = null, U;
    }
    function d(U, B, F) {
      return U.index = F, e ? (F = U.alternate, F !== null ? (F = F.index, F < B ? (U.flags |= 2, B) : F) : (U.flags |= 134217730, B)) : (U.flags |= 1048576, B);
    }
    function v(U) {
      return e && U.alternate === null && (U.flags |= 134217730), U;
    }
    function E(U, B, F, W) {
      return B === null || B.tag !== 6 ? (B = zu(F, U.mode, W), B.return = U, B) : (B = u(B, F), B.return = U, B);
    }
    function I(U, B, F, W) {
      var he = F.type;
      return he === te ? (U = X(
        U,
        B,
        F.props.children,
        W,
        F.key
      ), Qi(U, F), U) : B !== null && (B.elementType === he || typeof he == "object" && he !== null && he.$$typeof === ie && Fr(he) === B.type) ? (B = u(B, F.props), Qi(B, F), B.return = U, B) : (B = Jo(
        F.type,
        F.key,
        F.props,
        null,
        U.mode,
        W
      ), Qi(B, F), B.return = U, B);
    }
    function G(U, B, F, W) {
      return B === null || B.tag !== 4 || B.stateNode.containerInfo !== F.containerInfo || B.stateNode.implementation !== F.implementation ? (B = ku(F, U.mode, W), B.return = U, B) : (B = u(B, F.children || []), B.return = U, B);
    }
    function X(U, B, F, W, he) {
      return B === null || B.tag !== 7 ? (B = kr(
        F,
        U.mode,
        W,
        he
      ), B.return = U, B) : (B = u(B, F), B.return = U, B);
    }
    function ee(U, B, F) {
      if (typeof B == "string" && B !== "" || typeof B == "number" || typeof B == "bigint")
        return B = zu(
          "" + B,
          U.mode,
          F
        ), B.return = U, B;
      if (typeof B == "object" && B !== null) {
        switch (B.$$typeof) {
          case L:
            return F = Jo(
              B.type,
              B.key,
              B.props,
              null,
              U.mode,
              F
            ), Qi(F, B), F.return = U, F;
          case q:
            return B = ku(
              B,
              U.mode,
              F
            ), B.return = U, B;
          case ie:
            return B = Fr(B), ee(U, B, F);
        }
        if (oe(B) || $(B))
          return B = kr(
            B,
            U.mode,
            F,
            null
          ), B.return = U, B;
        if (typeof B.then == "function")
          return ee(U, ss(B), F);
        if (B.$$typeof === ge)
          return ee(
            U,
            rs(U, B),
            F
          );
        cs(U, B);
      }
      return null;
    }
    function H(U, B, F, W) {
      var he = B !== null ? B.key : null;
      if (typeof F == "string" && F !== "" || typeof F == "number" || typeof F == "bigint")
        return he !== null ? null : E(U, B, "" + F, W);
      if (typeof F == "object" && F !== null) {
        switch (F.$$typeof) {
          case L:
            return F.key === he ? I(U, B, F, W) : null;
          case q:
            return F.key === he ? G(U, B, F, W) : null;
          case ie:
            return F = Fr(F), H(U, B, F, W);
        }
        if (oe(F) || $(F))
          return he !== null ? null : X(U, B, F, W, null);
        if (typeof F.then == "function")
          return H(
            U,
            B,
            ss(F),
            W
          );
        if (F.$$typeof === ge)
          return H(
            U,
            B,
            rs(U, F),
            W
          );
        cs(U, F);
      }
      return null;
    }
    function Y(U, B, F, W, he) {
      if (typeof W == "string" && W !== "" || typeof W == "number" || typeof W == "bigint")
        return U = U.get(F) || null, E(B, U, "" + W, he);
      if (typeof W == "object" && W !== null) {
        switch (W.$$typeof) {
          case L:
            return U = U.get(
              W.key === null ? F : W.key
            ) || null, I(B, U, W, he);
          case q:
            return U = U.get(
              W.key === null ? F : W.key
            ) || null, G(B, U, W, he);
          case ie:
            return W = Fr(W), Y(
              U,
              B,
              F,
              W,
              he
            );
        }
        if (oe(W) || $(W))
          return U = U.get(F) || null, X(B, U, W, he, null);
        if (typeof W.then == "function")
          return Y(
            U,
            B,
            F,
            ss(W),
            he
          );
        if (W.$$typeof === ge)
          return Y(
            U,
            B,
            F,
            rs(B, W),
            he
          );
        cs(B, W);
      }
      return null;
    }
    function de(U, B, F, W) {
      for (var he = null, Le = null, be = B, we = B = 0, _t = null; be !== null && we < F.length; we++) {
        be.index > we ? (_t = be, be = null) : _t = be.sibling;
        var Ue = H(
          U,
          be,
          F[we],
          W
        );
        if (Ue === null) {
          be === null && (be = _t);
          break;
        }
        e && be && Ue.alternate === null && n(U, be), B = d(Ue, B, we), Le === null ? he = Ue : Le.sibling = Ue, Le = Ue, be = _t;
      }
      if (we === F.length)
        return i(U, be), Me && Ci(U, we), he;
      if (be === null) {
        for (; we < F.length; we++)
          be = ee(U, F[we], W), be !== null && (B = d(
            be,
            B,
            we
          ), Le === null ? he = be : Le.sibling = be, Le = be);
        return Me && Ci(U, we), he;
      }
      for (be = l(be); we < F.length; we++)
        _t = Y(
          be,
          U,
          we,
          F[we],
          W
        ), _t !== null && (e && (Ue = _t.alternate, Ue !== null && be.delete(Ue.key === null ? we : Ue.key)), B = d(
          _t,
          B,
          we
        ), Le === null ? he = _t : Le.sibling = _t, Le = _t);
      return e && be.forEach(function(mr) {
        return n(U, mr);
      }), Me && Ci(U, we), he;
    }
    function ye(U, B, F, W) {
      if (F == null) throw Error(o(151));
      for (var he = null, Le = null, be = B, we = B = 0, _t = null, Ue = F.next(); be !== null && !Ue.done; we++, Ue = F.next()) {
        be.index > we ? (_t = be, be = null) : _t = be.sibling;
        var mr = H(U, be, Ue.value, W);
        if (mr === null) {
          be === null && (be = _t);
          break;
        }
        e && be && mr.alternate === null && n(U, be), B = d(mr, B, we), Le === null ? he = mr : Le.sibling = mr, Le = mr, be = _t;
      }
      if (Ue.done)
        return i(U, be), Me && Ci(U, we), he;
      if (be === null) {
        for (; !Ue.done; we++, Ue = F.next())
          Ue = ee(U, Ue.value, W), Ue !== null && (B = d(Ue, B, we), Le === null ? he = Ue : Le.sibling = Ue, Le = Ue);
        return Me && Ci(U, we), he;
      }
      for (be = l(be); !Ue.done; we++, Ue = F.next())
        Ue = Y(be, U, we, Ue.value, W), Ue !== null && (e && (_t = Ue.alternate, _t !== null && be.delete(
          _t.key === null ? we : _t.key
        )), B = d(Ue, B, we), Le === null ? he = Ue : Le.sibling = Ue, Le = Ue);
      return e && be.forEach(function($1) {
        return n(U, $1);
      }), Me && Ci(U, we), he;
    }
    function Oe(U, B, F, W) {
      if (typeof F == "object" && F !== null && F.type === te && F.key === null && F.props.ref === void 0 && (F = F.props.children), typeof F == "object" && F !== null) {
        switch (F.$$typeof) {
          case L:
            e: {
              for (var he = F.key; B !== null; ) {
                if (B.key === he) {
                  if (he = F.type, he === te) {
                    if (B.tag === 7) {
                      i(
                        U,
                        B.sibling
                      ), W = u(
                        B,
                        F.props.children
                      ), Qi(W, F), W.return = U, U = W;
                      break e;
                    }
                  } else if (B.elementType === he || typeof he == "object" && he !== null && he.$$typeof === ie && Fr(he) === B.type) {
                    i(
                      U,
                      B.sibling
                    ), W = u(B, F.props), Qi(W, F), W.return = U, U = W;
                    break e;
                  }
                  i(U, B);
                  break;
                } else n(U, B);
                B = B.sibling;
              }
              F.type === te ? (W = kr(
                F.props.children,
                U.mode,
                W,
                F.key
              ), Qi(W, F), W.return = U, U = W) : (W = Jo(
                F.type,
                F.key,
                F.props,
                null,
                U.mode,
                W
              ), Qi(W, F), W.return = U, U = W);
            }
            return v(U);
          case q:
            e: {
              for (he = F.key; B !== null; ) {
                if (B.key === he)
                  if (B.tag === 4 && B.stateNode.containerInfo === F.containerInfo && B.stateNode.implementation === F.implementation) {
                    i(
                      U,
                      B.sibling
                    ), W = u(B, F.children || []), W.return = U, U = W;
                    break e;
                  } else {
                    i(U, B);
                    break;
                  }
                else n(U, B);
                B = B.sibling;
              }
              W = ku(F, U.mode, W), W.return = U, U = W;
            }
            return v(U);
          case ie:
            return F = Fr(F), Oe(
              U,
              B,
              F,
              W
            );
        }
        if (oe(F))
          return de(
            U,
            B,
            F,
            W
          );
        if ($(F)) {
          if (he = $(F), typeof he != "function") throw Error(o(150));
          return F = he.call(F), ye(
            U,
            B,
            F,
            W
          );
        }
        if (typeof F.then == "function")
          return Oe(
            U,
            B,
            ss(F),
            W
          );
        if (F.$$typeof === ge)
          return Oe(
            U,
            B,
            rs(U, F),
            W
          );
        cs(U, F);
      }
      return typeof F == "string" && F !== "" || typeof F == "number" || typeof F == "bigint" ? (F = "" + F, B !== null && B.tag === 6 ? (i(U, B.sibling), W = u(B, F), W.return = U, U = W) : (i(U, B), W = zu(F, U.mode, W), W.return = U, U = W), v(U)) : i(U, B);
    }
    return function(U, B, F, W) {
      try {
        Hl = 0;
        var he = Oe(
          U,
          B,
          F,
          W
        );
        return Ra = null, he;
      } catch (be) {
        if (be === ja || be === ls) throw be;
        var Le = Jt(29, be, null, U.mode);
        return Le.lanes = W, Le.return = U, Le;
      } finally {
      }
    };
  }
  var qr = Zm(!0), Jm = Zm(!1), Zi = !1;
  function $u(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Yu(e, n) {
    e = e.updateQueue, n.updateQueue === e && (n.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Ji(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function Wi(e, n, i) {
    var l = e.updateQueue;
    if (l === null) return null;
    if (l = l.shared, (Ve & 2) !== 0) {
      var u = l.pending;
      return u === null ? n.next = n : (n.next = u.next, u.next = n), l.pending = n, n = Zo(e), zm(e, null, i), n;
    }
    return Qo(e, l, n, i), Zo(e);
  }
  function Pl(e, n, i) {
    if (n = n.updateQueue, n !== null && (n = n.shared, (i & 4194048) !== 0)) {
      var l = n.lanes;
      l &= e.pendingLanes, i |= l, n.lanes = i, Pg(e, i);
    }
  }
  function Xu(e, n) {
    var i = e.updateQueue, l = e.alternate;
    if (l !== null && (l = l.updateQueue, i === l)) {
      var u = null, d = null;
      if (i = i.firstBaseUpdate, i !== null) {
        do {
          var v = {
            lane: i.lane,
            tag: i.tag,
            payload: i.payload,
            callback: null,
            next: null
          };
          d === null ? u = d = v : d = d.next = v, i = i.next;
        } while (i !== null);
        d === null ? u = d = n : d = d.next = n;
      } else u = d = n;
      i = {
        baseState: l.baseState,
        firstBaseUpdate: u,
        lastBaseUpdate: d,
        shared: l.shared,
        callbacks: l.callbacks
      }, e.updateQueue = i;
      return;
    }
    e = i.lastBaseUpdate, e === null ? i.firstBaseUpdate = n : e.next = n, i.lastBaseUpdate = n;
  }
  var Ku = !1;
  function Ll() {
    if (Ku) {
      var e = Ca;
      if (e !== null) throw e;
    }
  }
  function Ul(e, n, i, l) {
    Ku = !1;
    var u = e.updateQueue;
    Zi = !1;
    var d = u.firstBaseUpdate, v = u.lastBaseUpdate, E = u.shared.pending;
    if (E !== null) {
      u.shared.pending = null;
      var I = E, G = I.next;
      I.next = null, v === null ? d = G : v.next = G, v = I;
      var X = e.alternate;
      X !== null && (X = X.updateQueue, E = X.lastBaseUpdate, E !== v && (E === null ? X.firstBaseUpdate = G : E.next = G, X.lastBaseUpdate = I));
    }
    if (d !== null) {
      var ee = u.baseState;
      v = 0, X = G = I = null, E = d;
      do {
        var H = E.lane & -536870913, Y = H !== E.lane;
        if (Y ? (Pe & H) === H : (l & H) === H) {
          H !== 0 && H === Ur && (Ku = !0), X !== null && (X = X.next = {
            lane: 0,
            tag: E.tag,
            payload: E.payload,
            callback: null,
            next: null
          });
          e: {
            var de = e, ye = E;
            H = n;
            var Oe = i;
            switch (ye.tag) {
              case 1:
                if (de = ye.payload, typeof de == "function") {
                  ee = de.call(Oe, ee, H);
                  break e;
                }
                ee = de;
                break e;
              case 3:
                de.flags = de.flags & -65537 | 128;
              case 0:
                if (de = ye.payload, H = typeof de == "function" ? de.call(Oe, ee, H) : de, H == null) break e;
                ee = z({}, ee, H);
                break e;
              case 2:
                Zi = !0;
            }
          }
          H = E.callback, H !== null && (e.flags |= 64, Y && (e.flags |= 8192), Y = u.callbacks, Y === null ? u.callbacks = [H] : Y.push(H));
        } else
          Y = {
            lane: H,
            tag: E.tag,
            payload: E.payload,
            callback: E.callback,
            next: null
          }, X === null ? (G = X = Y, I = ee) : X = X.next = Y, v |= H;
        if (E = E.next, E === null) {
          if (E = u.shared.pending, E === null)
            break;
          Y = E, E = Y.next, Y.next = null, u.lastBaseUpdate = Y, u.shared.pending = null;
        }
      } while (!0);
      X === null && (I = ee), u.baseState = I, u.firstBaseUpdate = G, u.lastBaseUpdate = X, d === null && (u.shared.lanes = 0), lr |= v, e.lanes = v, e.memoizedState = ee;
    }
  }
  function Wm(e, n) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(n);
  }
  function eh(e, n) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        Wm(i[e], n);
  }
  var er = mt(null), us = mt(0);
  function th(e, n) {
    e = Oi, le(us, e), le(er, n), Oi = e | n.baseLanes;
  }
  function Qu() {
    le(us, Oi), le(er, er.current);
  }
  function Zu() {
    Oi = us.current, We(er), We(us);
  }
  var kt = mt(null), Ft = null;
  function tr(e) {
    var n = e.alternate;
    le(Bt, Bt.current & 1), le(kt, e), Ft === null && (n === null || er.current !== null || n.memoizedState !== null) && (Ft = e);
  }
  function Ju(e) {
    le(Bt, Bt.current), le(kt, e), Ft === null && (Ft = e);
  }
  function nh(e) {
    e.tag === 22 ? (le(Bt, Bt.current), le(kt, e), Ft === null && (Ft = e)) : nr();
  }
  function nr() {
    le(Bt, Bt.current), le(kt, kt.current);
  }
  function pn(e) {
    We(kt), Ft === e && (Ft = null), We(Bt);
  }
  var Bt = mt(0);
  function Gl(e, n) {
    le(kt, kt.current), le(Bt, n);
  }
  function Wu(e) {
    We(Bt), We(kt), Ft === e && (Ft = null);
  }
  function ds(e) {
    for (var n = e; n !== null; ) {
      if (n.tag === 13) {
        var i = n.memoizedState;
        if (i !== null && (i = i.dehydrated, i === null || wf(i) || _f(i)))
          return n;
      } else if (n.tag === 19 && n.memoizedProps.revealOrder !== "independent") {
        if ((n.flags & 128) !== 0) return n;
      } else if (n.child !== null) {
        n.child.return = n, n = n.child;
        continue;
      }
      if (n === e) break;
      for (; n.sibling === null; ) {
        if (n.return === null || n.return === e) return null;
        n = n.return;
      }
      n.sibling.return = n.return, n = n.sibling;
    }
    return null;
  }
  var Ei = 0, Te = null, Je = null, St = null, fs = !1, Ea = !1, $r = !1, ps = 0, Fl = 0, Da = null, p_ = 0;
  function ft() {
    throw Error(o(321));
  }
  function ed(e, n) {
    if (n === null) return !1;
    for (var i = 0; i < n.length && i < e.length; i++)
      if (!fn(e[i], n[i])) return !1;
    return !0;
  }
  function td(e, n, i, l, u, d) {
    return Ei = d, Te = n, n.memoizedState = null, n.updateQueue = null, n.lanes = 0, ce.H = e === null || e.memoizedState === null ? Ph : Lh, $r = !1, d = i(l, u), $r = !1, Ea && (d = rh(
      n,
      i,
      l,
      u
    )), ih(e), d;
  }
  function ih(e) {
    ce.H = bs;
    var n = Je !== null && Je.next !== null;
    if (Ei = 0, St = Je = Te = null, fs = !1, Fl = 0, Da = null, n) throw Error(o(300));
    e === null || wt || (e = e.dependencies, e !== null && is(e) && (wt = !0));
  }
  function rh(e, n, i, l) {
    Te = e;
    var u = 0;
    do {
      if (Ea && (Da = null), Fl = 0, Ea = !1, 25 <= u) throw Error(o(301));
      if (u += 1, St = Je = null, e.updateQueue != null) {
        var d = e.updateQueue;
        d.lastEffect = null, d.events = null, d.stores = null, d.memoCache != null && (d.memoCache.index = 0);
      }
      ce.H = S_, d = n(i, l);
    } while (Ea);
    return d;
  }
  function g_() {
    var e = ce.H, n = e.useState()[0];
    return n = typeof n.then == "function" ? Vl(n) : n, e = e.useState()[0], (Je !== null ? Je.memoizedState : null) !== e && (Te.flags |= 1024), n;
  }
  function nd() {
    var e = ps !== 0;
    return ps = 0, e;
  }
  function id(e, n, i) {
    n.updateQueue = e.updateQueue, n.flags &= -2053, e.lanes &= ~i;
  }
  function rd(e) {
    if (fs) {
      for (e = e.memoizedState; e !== null; ) {
        var n = e.queue;
        n !== null && (n.pending = null), e = e.next;
      }
      fs = !1;
    }
    Ei = 0, St = Je = Te = null, Ea = !1, Fl = ps = 0, Da = null;
  }
  function Yt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return St === null ? Te.memoizedState = St = e : St = St.next = e, St;
  }
  function ht() {
    if (Je === null) {
      var e = Te.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Je.next;
    var n = St === null ? Te.memoizedState : St.next;
    if (n !== null)
      St = n, Je = e;
    else {
      if (e === null)
        throw Te.alternate === null ? Error(o(467)) : Error(o(310));
      Je = e, e = {
        memoizedState: Je.memoizedState,
        baseState: Je.baseState,
        baseQueue: Je.baseQueue,
        queue: Je.queue,
        next: null
      }, St === null ? Te.memoizedState = St = e : St = St.next = e;
    }
    return St;
  }
  function gs() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Vl(e) {
    var n = Fl;
    return Fl += 1, Da === null && (Da = []), e = Xm(Da, e, n), n = Te, (St === null ? n.memoizedState : St.next) === null && (n = n.alternate, ce.H = n === null || n.memoizedState === null ? Ph : Lh), e;
  }
  function ms(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Vl(e);
      if (e.$$typeof === P) return;
      if (e.$$typeof === ge) return zt(e);
    }
    throw Error(o(438, String(e)));
  }
  function ad(e) {
    var n = null, i = Te.updateQueue;
    if (i !== null && (n = i.memoCache), n == null) {
      var l = Te.alternate;
      l !== null && (l = l.updateQueue, l !== null && (l = l.memoCache, l != null && (n = {
        data: l.data.map(function(u) {
          return u.slice();
        }),
        index: 0
      })));
    }
    if (n == null && (n = { data: [], index: 0 }), i === null && (i = gs(), Te.updateQueue = i), i.memoCache = n, i = n.data[n.index], i === void 0)
      for (i = n.data[n.index] = Array(e), l = 0; l < e; l++)
        i[l] = De;
    return n.index++, i;
  }
  function Di(e, n) {
    return typeof n == "function" ? n(e) : n;
  }
  function hs(e) {
    var n = ht();
    return ld(n, Je, e);
  }
  function ld(e, n, i) {
    var l = e.queue;
    if (l === null) throw Error(o(311));
    l.lastRenderedReducer = i;
    var u = e.baseQueue, d = l.pending;
    if (d !== null) {
      if (u !== null) {
        var v = u.next;
        u.next = d.next, d.next = v;
      }
      n.baseQueue = u = d, l.pending = null;
    }
    if (d = e.baseState, u === null) e.memoizedState = d;
    else {
      n = u.next;
      var E = v = null, I = null, G = n, X = !1;
      do {
        var ee = G.lane & -536870913;
        if (ee !== G.lane ? (Pe & ee) === ee : (Ei & ee) === ee) {
          var H = G.revertLane;
          if (H === 0)
            I !== null && (I = I.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: G.action,
              hasEagerState: G.hasEagerState,
              eagerState: G.eagerState,
              next: null
            }), ee === Ur && (X = !0);
          else if ((Ei & H) === H) {
            G = G.next, H === Ur && (X = !0);
            continue;
          } else
            ee = {
              lane: 0,
              revertLane: G.revertLane,
              gesture: null,
              action: G.action,
              hasEagerState: G.hasEagerState,
              eagerState: G.eagerState,
              next: null
            }, I === null ? (E = I = ee, v = d) : I = I.next = ee, Te.lanes |= H, lr |= H;
          ee = G.action, $r && i(d, ee), d = G.hasEagerState ? G.eagerState : i(d, ee);
        } else
          H = {
            lane: ee,
            revertLane: G.revertLane,
            gesture: G.gesture,
            action: G.action,
            hasEagerState: G.hasEagerState,
            eagerState: G.eagerState,
            next: null
          }, I === null ? (E = I = H, v = d) : I = I.next = H, Te.lanes |= ee, lr |= ee;
        G = G.next;
      } while (G !== null && G !== n);
      if (I === null ? v = d : I.next = E, !fn(d, e.memoizedState) && (wt = !0, X && (i = Ca, i !== null)))
        throw i;
      e.memoizedState = d, e.baseState = v, e.baseQueue = I, l.lastRenderedState = d;
    }
    return u === null && (l.lanes = 0), [e.memoizedState, l.dispatch];
  }
  function od(e) {
    var n = ht(), i = n.queue;
    if (i === null) throw Error(o(311));
    i.lastRenderedReducer = e;
    var l = i.dispatch, u = i.pending, d = n.memoizedState;
    if (u !== null) {
      i.pending = null;
      var v = u = u.next;
      do
        d = e(d, v.action), v = v.next;
      while (v !== u);
      fn(d, n.memoizedState) || (wt = !0), n.memoizedState = d, n.baseQueue === null && (n.baseState = d), i.lastRenderedState = d;
    }
    return [d, l];
  }
  function ah(e, n, i) {
    var l = Te, u = ht(), d = Me;
    if (d) {
      if (i === void 0) throw Error(o(407));
      i = i();
    } else i = n();
    var v = !fn(
      (Je || u).memoizedState,
      i
    );
    if (v && (u.memoizedState = i, wt = !0), u = u.queue, ud(sh.bind(null, l, u, e), [
      e
    ]), e = u.getSnapshot !== n || v || St !== null && (St.memoizedState.tag & 1) !== 0, Aa(
      e ? 9 : 8,
      { destroy: void 0 },
      oh.bind(null, l, u, i, n),
      null
    ), e) {
      if (l.flags |= 2048, et === null) throw Error(o(349));
      d || (Ei & 127) !== 0 || lh(l, n, i);
    }
    return i;
  }
  function lh(e, n, i) {
    e.flags |= 16384, e = { getSnapshot: n, value: i }, n = Te.updateQueue, n === null ? (n = gs(), Te.updateQueue = n, n.stores = [e]) : (i = n.stores, i === null ? n.stores = [e] : i.push(e));
  }
  function oh(e, n, i, l) {
    n.value = i, n.getSnapshot = l, ch(n) && uh(e);
  }
  function sh(e, n, i) {
    return i(function() {
      ch(n) && uh(e);
    });
  }
  function ch(e) {
    var n = e.getSnapshot;
    e = e.value;
    try {
      var i = n();
      return !fn(e, i);
    } catch {
      return !0;
    }
  }
  function uh(e) {
    var n = zr(e, 2);
    n !== null && nn(n, e, 2);
  }
  function sd(e) {
    var n = Yt();
    if (typeof e == "function") {
      var i = e;
      if (e = i(), $r) {
        Fi(!0);
        try {
          i();
        } finally {
          Fi(!1);
        }
      }
    }
    return n.memoizedState = n.baseState = e, n.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Di,
      lastRenderedState: e
    }, n;
  }
  function dh(e, n, i, l) {
    return e.baseState = i, ld(
      e,
      Je,
      typeof l == "function" ? l : Di
    );
  }
  function m_(e, n, i, l, u) {
    if (ys(e)) throw Error(o(485));
    if (e = n.action, e !== null) {
      var d = {
        payload: u,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(v) {
          d.listeners.push(v);
        }
      };
      ce.T !== null ? i(!0) : d.isTransition = !1, l(d), i = n.pending, i === null ? (d.next = n.pending = d, fh(n, d)) : (d.next = i.next, n.pending = i.next = d);
    }
  }
  function fh(e, n) {
    var i = n.action, l = n.payload, u = e.state;
    if (n.isTransition) {
      var d = ce.T, v = {};
      v.types = d !== null ? d.types : null, ce.T = v;
      try {
        var E = i(u, l), I = ce.S;
        I !== null && I(v, E), ph(e, n, E);
      } catch (G) {
        cd(e, n, G);
      } finally {
        d !== null && v.types !== null && (d.types = v.types), ce.T = d;
      }
    } else
      try {
        d = i(u, l), ph(e, n, d);
      } catch (G) {
        cd(e, n, G);
      }
  }
  function ph(e, n, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(l) {
        gh(e, n, l);
      },
      function(l) {
        return cd(e, n, l);
      }
    ) : gh(e, n, i);
  }
  function gh(e, n, i) {
    n.status = "fulfilled", n.value = i, mh(n), e.state = i, n = e.pending, n !== null && (i = n.next, i === n ? e.pending = null : (i = i.next, n.next = i, fh(e, i)));
  }
  function cd(e, n, i) {
    var l = e.pending;
    if (e.pending = null, l !== null) {
      l = l.next;
      do
        n.status = "rejected", n.reason = i, mh(n), n = n.next;
      while (n !== l);
    }
    e.action = null;
  }
  function mh(e) {
    e = e.listeners;
    for (var n = 0; n < e.length; n++) (0, e[n])();
  }
  function hh(e, n) {
    return n;
  }
  function vh(e, n) {
    if (Me) {
      var i = et.formState;
      if (i !== null) {
        e: {
          var l = Te;
          if (Me) {
            if (nt) {
              t: {
                for (var u = nt, d = An; u.nodeType !== 8; ) {
                  if (!d) {
                    u = null;
                    break t;
                  }
                  if (u = On(
                    u.nextSibling
                  ), u === null) {
                    u = null;
                    break t;
                  }
                }
                d = u.data, u = d === "F!" || d === "F" ? u : null;
              }
              if (u) {
                nt = On(
                  u.nextSibling
                ), l = u.data === "F!";
                break e;
              }
            }
            Xi(l);
          }
          l = !1;
        }
        l && (n = i[0]);
      }
    }
    return i = Yt(), i.memoizedState = i.baseState = n, l = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: hh,
      lastRenderedState: n
    }, i.queue = l, i = kh.bind(
      null,
      Te,
      l
    ), l.dispatch = i, l = sd(!1), d = md.bind(
      null,
      Te,
      !1,
      l.queue
    ), l = Yt(), u = {
      state: n,
      dispatch: null,
      action: e,
      pending: null
    }, l.queue = u, i = m_.bind(
      null,
      Te,
      u,
      d,
      i
    ), u.dispatch = i, l.memoizedState = e, [n, i, !1];
  }
  function xh(e) {
    var n = ht();
    return yh(n, Je, e);
  }
  function yh(e, n, i) {
    if (n = ld(
      e,
      n,
      hh
    )[0], e = hs(Di)[0], typeof n == "object" && n !== null && typeof n.then == "function")
      try {
        var l = Vl(n);
      } catch (v) {
        throw v === ja ? ls : v;
      }
    else l = n;
    n = ht();
    var u = n.queue, d = u.dispatch;
    return i !== n.memoizedState && (Te.flags |= 2048, Aa(
      9,
      { destroy: void 0 },
      h_.bind(null, u, i),
      null
    )), [l, d, e];
  }
  function h_(e, n) {
    e.action = n;
  }
  function bh(e) {
    var n = ht(), i = Je;
    if (i !== null)
      return yh(n, i, e);
    ht(), n = n.memoizedState, i = ht();
    var l = i.queue.dispatch;
    return i.memoizedState = e, [n, l, !1];
  }
  function Aa(e, n, i, l) {
    return e = { tag: e, create: i, deps: l, inst: n, next: null }, n = Te.updateQueue, n === null && (n = gs(), Te.updateQueue = n), i = n.lastEffect, i === null ? n.lastEffect = e.next = e : (l = i.next, i.next = e, e.next = l, n.lastEffect = e), e;
  }
  function Sh() {
    return ht().memoizedState;
  }
  function vs(e, n, i, l) {
    var u = Yt();
    Te.flags |= e, u.memoizedState = Aa(
      1 | n,
      { destroy: void 0 },
      i,
      l === void 0 ? null : l
    );
  }
  function xs(e, n, i, l) {
    var u = ht();
    l = l === void 0 ? null : l;
    var d = u.memoizedState.inst;
    Je !== null && l !== null && ed(l, Je.memoizedState.deps) ? u.memoizedState = Aa(n, d, i, l) : (Te.flags |= e, u.memoizedState = Aa(
      1 | n,
      d,
      i,
      l
    ));
  }
  function wh(e, n) {
    vs(8390656, 8, e, n);
  }
  function ud(e, n) {
    xs(2048, 8, e, n);
  }
  function v_(e) {
    Te.flags |= 4;
    var n = Te.updateQueue;
    if (n === null)
      n = gs(), Te.updateQueue = n, n.events = [e];
    else {
      var i = n.events;
      i === null ? n.events = [e] : i.push(e);
    }
  }
  function _h(e) {
    var n = ht().memoizedState;
    return v_({ ref: n, nextImpl: e }), function() {
      if ((Ve & 2) !== 0) throw Error(o(440));
      return n.impl.apply(void 0, arguments);
    };
  }
  function Ch(e, n) {
    return xs(4, 2, e, n);
  }
  function jh(e, n) {
    return xs(4, 4, e, n);
  }
  function Rh(e, n) {
    if (typeof n == "function") {
      e = e();
      var i = n(e);
      return function() {
        typeof i == "function" ? i() : n(null);
      };
    }
    if (n != null)
      return e = e(), n.current = e, function() {
        n.current = null;
      };
  }
  function Eh(e, n, i) {
    i = i != null ? i.concat([e]) : null, xs(4, 4, Rh.bind(null, n, e), i);
  }
  function dd() {
  }
  function Dh(e, n) {
    var i = ht();
    n = n === void 0 ? null : n;
    var l = i.memoizedState;
    return n !== null && ed(n, l[1]) ? l[0] : (i.memoizedState = [e, n], e);
  }
  function Ah(e, n) {
    var i = ht();
    n = n === void 0 ? null : n;
    var l = i.memoizedState;
    if (n !== null && ed(n, l[1]))
      return l[0];
    if (l = e(), $r) {
      Fi(!0);
      try {
        e();
      } finally {
        Fi(!1);
      }
    }
    return i.memoizedState = [l, n], l;
  }
  function fd(e, n, i) {
    return i === void 0 || (Ei & 1073741824) !== 0 && (Pe & 261930) === 0 ? e.memoizedState = n : (e.memoizedState = i, e = Pv(), Te.lanes |= e, lr |= e, i);
  }
  function Th(e, n, i, l) {
    return fn(i, n) ? i : er.current !== null ? (e = fd(e, i, l), fn(e, n) || (wt = !0), e) : (Ei & 106) === 0 || (Ei & 1073741824) !== 0 && (Pe & 261930) === 0 ? (wt = !0, e.memoizedState = i) : (e = Pv(), Te.lanes |= e, lr |= e, n);
  }
  function Oh(e, n, i, l, u) {
    var d = me.p;
    me.p = d !== 0 && 8 > d ? d : 8;
    var v = ce.T, E = {};
    E.types = v !== null ? v.types : null, ce.T = E, md(e, !1, n, i);
    try {
      var I = u(), G = ce.S;
      if (G !== null && G(E, I), I !== null && typeof I == "object" && typeof I.then == "function") {
        var X = f_(
          I,
          l
        );
        ql(
          e,
          n,
          X,
          vn(e)
        );
      } else
        ql(
          e,
          n,
          l,
          vn(e)
        );
    } catch (ee) {
      ql(
        e,
        n,
        { then: function() {
        }, status: "rejected", reason: ee },
        vn()
      );
    } finally {
      me.p = d, v !== null && E.types !== null && (v.types = E.types), ce.T = v;
    }
  }
  function x_() {
  }
  function pd(e, n, i, l) {
    if (e.tag !== 5) throw Error(o(476));
    var u = Nh(e).queue;
    Oh(
      e,
      u,
      n,
      Ce,
      i === null ? x_ : function() {
        return Ih(e), i(l);
      }
    );
  }
  function Nh(e) {
    var n = e.memoizedState;
    if (n !== null) return n;
    n = {
      memoizedState: Ce,
      baseState: Ce,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Di,
        lastRenderedState: Ce
      },
      next: null
    };
    var i = {};
    return n.next = {
      memoizedState: i,
      baseState: i,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Di,
        lastRenderedState: i
      },
      next: null
    }, e.memoizedState = n, e = e.alternate, e !== null && (e.memoizedState = n), n;
  }
  function Ih(e) {
    var n = Nh(e);
    n.next === null && (n = e.alternate.memoizedState), ql(
      e,
      n.next.queue,
      {},
      vn()
    );
  }
  function gd() {
    return zt(Xa);
  }
  function Mh() {
    return ht().memoizedState;
  }
  function zh() {
    return ht().memoizedState;
  }
  function y_(e) {
    for (var n = e.return; n !== null; ) {
      switch (n.tag) {
        case 24:
        case 3:
          var i = vn();
          e = Ji(i);
          var l = Wi(n, e, i);
          l !== null && (nn(l, n, i), Pl(l, n, i)), n = { cache: Gu() }, e.payload = n;
          return;
      }
      n = n.return;
    }
  }
  function b_(e, n, i) {
    var l = vn();
    i = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ys(e) ? Bh(n, i) : (i = Iu(e, n, i, l), i !== null && (nn(i, e, l), Hh(i, n, l)));
  }
  function kh(e, n, i) {
    var l = vn();
    ql(e, n, i, l);
  }
  function ql(e, n, i, l) {
    var u = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (ys(e)) Bh(n, u);
    else {
      var d = e.alternate;
      if (e.lanes === 0 && (d === null || d.lanes === 0) && (d = n.lastRenderedReducer, d !== null))
        try {
          var v = n.lastRenderedState, E = d(v, i);
          if (u.hasEagerState = !0, u.eagerState = E, fn(E, v))
            return Qo(e, n, u, 0), et === null && Ko(), !1;
        } catch {
        } finally {
        }
      if (i = Iu(e, n, u, l), i !== null)
        return nn(i, e, l), Hh(i, n, l), !0;
    }
    return !1;
  }
  function md(e, n, i, l) {
    if (l = {
      lane: 2,
      revertLane: lf(),
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ys(e)) {
      if (n) throw Error(o(479));
    } else
      n = Iu(
        e,
        i,
        l,
        2
      ), n !== null && nn(n, e, 2);
  }
  function ys(e) {
    var n = e.alternate;
    return e === Te || n !== null && n === Te;
  }
  function Bh(e, n) {
    Ea = fs = !0;
    var i = e.pending;
    i === null ? n.next = n : (n.next = i.next, i.next = n), e.pending = n;
  }
  function Hh(e, n, i) {
    if ((i & 4194048) !== 0) {
      var l = n.lanes;
      l &= e.pendingLanes, i |= l, n.lanes = i, Pg(e, i);
    }
  }
  var bs = {
    readContext: zt,
    use: ms,
    useCallback: ft,
    useContext: ft,
    useEffect: ft,
    useImperativeHandle: ft,
    useLayoutEffect: ft,
    useInsertionEffect: ft,
    useMemo: ft,
    useReducer: ft,
    useRef: ft,
    useState: ft,
    useDebugValue: ft,
    useDeferredValue: ft,
    useTransition: ft,
    useSyncExternalStore: ft,
    useId: ft,
    useHostTransitionStatus: ft,
    useFormState: ft,
    useActionState: ft,
    useOptimistic: ft,
    useMemoCache: ft,
    useCacheRefresh: ft,
    useEffectEvent: ft
  }, Ph = {
    readContext: zt,
    use: ms,
    useCallback: function(e, n) {
      return Yt().memoizedState = [
        e,
        n === void 0 ? null : n
      ], e;
    },
    useContext: zt,
    useEffect: wh,
    useImperativeHandle: function(e, n, i) {
      i = i != null ? i.concat([e]) : null, vs(
        4194308,
        4,
        Rh.bind(null, n, e),
        i
      );
    },
    useLayoutEffect: function(e, n) {
      return vs(4194308, 4, e, n);
    },
    useInsertionEffect: function(e, n) {
      vs(4, 2, e, n);
    },
    useMemo: function(e, n) {
      var i = Yt();
      n = n === void 0 ? null : n;
      var l = e();
      if ($r) {
        Fi(!0);
        try {
          e();
        } finally {
          Fi(!1);
        }
      }
      return i.memoizedState = [l, n], l;
    },
    useReducer: function(e, n, i) {
      var l = Yt();
      if (i !== void 0) {
        var u = i(n);
        if ($r) {
          Fi(!0);
          try {
            i(n);
          } finally {
            Fi(!1);
          }
        }
      } else u = n;
      return l.memoizedState = l.baseState = u, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: u
      }, l.queue = e, e = e.dispatch = b_.bind(
        null,
        Te,
        e
      ), [l.memoizedState, e];
    },
    useRef: function(e) {
      var n = Yt();
      return e = { current: e }, n.memoizedState = e;
    },
    useState: function(e) {
      e = sd(e);
      var n = e.queue, i = kh.bind(null, Te, n);
      return n.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: dd,
    useDeferredValue: function(e, n) {
      var i = Yt();
      return fd(i, e, n);
    },
    useTransition: function() {
      var e = sd(!1);
      return e = Oh.bind(
        null,
        Te,
        e.queue,
        !0,
        !1
      ), Yt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, n, i) {
      var l = Te, u = Yt();
      if (Me) {
        if (i === void 0)
          throw Error(o(407));
        i = i();
      } else {
        if (i = n(), et === null)
          throw Error(o(349));
        (Pe & 127) !== 0 || lh(l, n, i);
      }
      u.memoizedState = i;
      var d = { value: i, getSnapshot: n };
      return u.queue = d, wh(sh.bind(null, l, d, e), [
        e
      ]), l.flags |= 2048, Aa(
        9,
        { destroy: void 0 },
        oh.bind(
          null,
          l,
          d,
          i,
          n
        ),
        null
      ), i;
    },
    useId: function() {
      var e = Yt(), n = et.identifierPrefix;
      if (Me) {
        var i = Qn, l = Kn;
        i = (l & ~(1 << 32 - un(l) - 1)).toString(32) + i, n = "_" + n + "R_" + i, i = ps++, 0 < i && (n += "H" + i.toString(32)), n += "_";
      } else
        i = p_++, n = "_" + n + "r_" + i.toString(32) + "_";
      return e.memoizedState = n;
    },
    useHostTransitionStatus: gd,
    useFormState: vh,
    useActionState: vh,
    useOptimistic: function(e) {
      var n = Yt();
      n.memoizedState = n.baseState = e;
      var i = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return n.queue = i, n = md.bind(
        null,
        Te,
        !0,
        i
      ), i.dispatch = n, [e, n];
    },
    useMemoCache: ad,
    useCacheRefresh: function() {
      return Yt().memoizedState = y_.bind(
        null,
        Te
      );
    },
    useEffectEvent: function(e) {
      var n = Yt(), i = { impl: e };
      return n.memoizedState = i, function() {
        if ((Ve & 2) !== 0)
          throw Error(o(440));
        return i.impl.apply(void 0, arguments);
      };
    }
  }, Lh = {
    readContext: zt,
    use: ms,
    useCallback: Dh,
    useContext: zt,
    useEffect: ud,
    useImperativeHandle: Eh,
    useInsertionEffect: Ch,
    useLayoutEffect: jh,
    useMemo: Ah,
    useReducer: hs,
    useRef: Sh,
    useState: function() {
      return hs(Di);
    },
    useDebugValue: dd,
    useDeferredValue: function(e, n) {
      var i = ht();
      return Th(
        i,
        Je.memoizedState,
        e,
        n
      );
    },
    useTransition: function() {
      var e = hs(Di)[0], n = ht().memoizedState;
      return [
        typeof e == "boolean" ? e : Vl(e),
        n
      ];
    },
    useSyncExternalStore: ah,
    useId: Mh,
    useHostTransitionStatus: gd,
    useFormState: xh,
    useActionState: xh,
    useOptimistic: function(e, n) {
      var i = ht();
      return dh(i, Je, e, n);
    },
    useMemoCache: ad,
    useCacheRefresh: zh,
    useEffectEvent: _h
  }, S_ = {
    readContext: zt,
    use: ms,
    useCallback: Dh,
    useContext: zt,
    useEffect: ud,
    useImperativeHandle: Eh,
    useInsertionEffect: Ch,
    useLayoutEffect: jh,
    useMemo: Ah,
    useReducer: od,
    useRef: Sh,
    useState: function() {
      return od(Di);
    },
    useDebugValue: dd,
    useDeferredValue: function(e, n) {
      var i = ht();
      return Je === null ? fd(i, e, n) : Th(
        i,
        Je.memoizedState,
        e,
        n
      );
    },
    useTransition: function() {
      var e = od(Di)[0], n = ht().memoizedState;
      return [
        typeof e == "boolean" ? e : Vl(e),
        n
      ];
    },
    useSyncExternalStore: ah,
    useId: Mh,
    useHostTransitionStatus: gd,
    useFormState: bh,
    useActionState: bh,
    useOptimistic: function(e, n) {
      var i = ht();
      return Je !== null ? dh(i, Je, e, n) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: ad,
    useCacheRefresh: zh,
    useEffectEvent: _h
  };
  function hd(e, n, i, l) {
    n = e.memoizedState, i = i(l, n), i = i == null ? n : z({}, n, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var vd = {
    enqueueSetState: function(e, n, i) {
      e = e._reactInternals;
      var l = vn(), u = Ji(l);
      u.payload = n, i != null && (u.callback = i), n = Wi(e, u, l), n !== null && (nn(n, e, l), Pl(n, e, l));
    },
    enqueueReplaceState: function(e, n, i) {
      e = e._reactInternals;
      var l = vn(), u = Ji(l);
      u.tag = 1, u.payload = n, i != null && (u.callback = i), n = Wi(e, u, l), n !== null && (nn(n, e, l), Pl(n, e, l));
    },
    enqueueForceUpdate: function(e, n) {
      e = e._reactInternals;
      var i = vn(), l = Ji(i);
      l.tag = 2, n != null && (l.callback = n), n = Wi(e, l, i), n !== null && (nn(n, e, i), Pl(n, e, i));
    }
  };
  function Uh(e, n, i, l, u, d, v) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(l, d, v) : n.prototype && n.prototype.isPureReactComponent ? !Ol(i, l) || !Ol(u, d) : !0;
  }
  function Gh(e, n, i, l) {
    e = n.state, typeof n.componentWillReceiveProps == "function" && n.componentWillReceiveProps(i, l), typeof n.UNSAFE_componentWillReceiveProps == "function" && n.UNSAFE_componentWillReceiveProps(i, l), n.state !== e && vd.enqueueReplaceState(n, n.state, null);
  }
  function Yr(e, n) {
    var i = n;
    if ("ref" in n) {
      i = {};
      for (var l in n)
        l !== "ref" && (i[l] = n[l]);
    }
    if (e = e.defaultProps) {
      i === n && (i = z({}, i));
      for (var u in e)
        i[u] === void 0 && (i[u] = e[u]);
    }
    return i;
  }
  function Fh(e) {
    Xo(e);
  }
  function Vh(e) {
    console.error(e);
  }
  function qh(e) {
    Xo(e);
  }
  function Ss(e, n) {
    try {
      var i = e.onUncaughtError;
      i(n.value, { componentStack: n.stack });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function $h(e, n, i) {
    try {
      var l = e.onCaughtError;
      l(i.value, {
        componentStack: i.stack,
        errorBoundary: n.tag === 1 ? n.stateNode : null
      });
    } catch (u) {
      setTimeout(function() {
        throw u;
      });
    }
  }
  function xd(e, n, i) {
    return i = Ji(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      Ss(e, n);
    }, i;
  }
  function Yh(e) {
    return e = Ji(e), e.tag = 3, e;
  }
  function Xh(e, n, i, l) {
    var u = i.type.getDerivedStateFromError;
    if (typeof u == "function") {
      var d = l.value;
      e.payload = function() {
        return u(d);
      }, e.callback = function() {
        $h(n, i, l);
      };
    }
    var v = i.stateNode;
    v !== null && typeof v.componentDidCatch == "function" && (e.callback = function() {
      $h(n, i, l), typeof u != "function" && (or === null ? or = /* @__PURE__ */ new Set([this]) : or.add(this));
      var E = l.stack;
      this.componentDidCatch(l.value, {
        componentStack: E !== null ? E : ""
      });
    });
  }
  function w_(e, n, i, l, u) {
    if (i.flags |= 32768, l !== null && typeof l == "object" && typeof l.then == "function") {
      if (n = i.alternate, n !== null && Pr(
        n,
        i,
        u,
        !0
      ), i = kt.current, i !== null) {
        switch (i.tag) {
          case 31:
          case 13:
          case 19:
            return Ft === null ? Gs() : i.alternate === null && pt === 0 && (pt = 3), i.flags &= -257, i.flags |= 65536, i.lanes = u, l === os ? i.flags |= 16384 : (n = i.updateQueue, n === null ? i.updateQueue = /* @__PURE__ */ new Set([l]) : n.add(l), nf(e, l, u)), !1;
          case 22:
            return i.flags |= 65536, l === os ? i.flags |= 16384 : (n = i.updateQueue, n === null ? (n = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([l])
            }, i.updateQueue = n) : (i = n.retryQueue, i === null ? n.retryQueue = /* @__PURE__ */ new Set([l]) : i.add(l)), nf(e, l, u)), !1;
        }
        throw Error(o(435, i.tag));
      }
      return nf(e, l, u), Gs(), !1;
    }
    if (Me)
      return n = kt.current, n !== null ? ((n.flags & 65536) === 0 && (n.flags |= 256), n.flags |= 65536, n.lanes = u, l !== Hu && (e = Error(o(422), { cause: l }), Ml(Rn(e, i)))) : (l !== Hu && (n = Error(o(423), {
        cause: l
      }), Ml(
        Rn(n, i)
      )), e = e.current.alternate, e.flags |= 65536, u &= -u, e.lanes |= u, l = Rn(l, i), u = xd(
        e.stateNode,
        l,
        u
      ), Xu(e, u), pt !== 4 && (pt = 2)), !1;
    var d = Error(o(520), { cause: l });
    if (d = Rn(d, i), Wl === null ? Wl = [d] : Wl.push(d), pt !== 4 && (pt = 2), n === null) return !0;
    l = Rn(l, i), i = n;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = u & -u, i.lanes |= e, e = xd(i.stateNode, l, e), Xu(i, e), !1;
        case 1:
          if (n = i.type, d = i.stateNode, (i.flags & 128) === 0 && (typeof n.getDerivedStateFromError == "function" || d !== null && typeof d.componentDidCatch == "function" && (or === null || !or.has(d))))
            return i.flags |= 65536, u &= -u, i.lanes |= u, u = Yh(u), Xh(
              u,
              e,
              i,
              l
            ), Xu(i, u), !1;
          break;
        case 22:
          if (i.memoizedState !== null)
            return i.flags |= 65536, !1;
      }
      i = i.return;
    } while (i !== null);
    return !1;
  }
  var yd = Error(o(461)), wt = !1;
  function jt(e, n, i, l) {
    n.child = e === null ? Jm(n, null, i, l) : qr(
      n,
      e.child,
      i,
      l
    );
  }
  function Kh(e, n, i, l, u) {
    i = i.render;
    var d = n.ref;
    if ("ref" in l) {
      var v = {};
      for (var E in l)
        E !== "ref" && (v[E] = l[E]);
    } else v = l;
    return Lr(n), l = td(
      e,
      n,
      i,
      v,
      d,
      u
    ), E = nd(), e !== null && !wt ? (id(e, n, u), Ai(e, n, u)) : (Me && E && es(n), n.flags |= 1, jt(e, n, l, u), n.child);
  }
  function Qh(e, n, i, l, u) {
    if (e === null) {
      var d = i.type;
      return typeof d == "function" && !Mu(d) && d.defaultProps === void 0 && i.compare === null ? (n.tag = 15, n.type = d, Zh(
        e,
        n,
        d,
        l,
        u
      )) : (e = Jo(
        i.type,
        null,
        l,
        n,
        n.mode,
        u
      ), e.ref = n.ref, e.return = n, n.child = e);
    }
    if (d = e.child, !Ed(e, u)) {
      var v = d.memoizedProps;
      if (i = i.compare, i = i !== null ? i : Ol, i(v, l) && e.ref === n.ref)
        return Ai(e, n, u);
    }
    return n.flags |= 1, e = _i(d, l), e.ref = n.ref, e.return = n, n.child = e;
  }
  function Zh(e, n, i, l, u) {
    if (e !== null) {
      var d = e.memoizedProps;
      if (Ol(d, l) && e.ref === n.ref)
        if (wt = !1, n.pendingProps = l = d, Ed(e, u))
          (e.flags & 131072) !== 0 && (wt = !0);
        else
          return n.lanes = e.lanes, Ai(e, n, u);
    }
    return bd(
      e,
      n,
      i,
      l,
      u
    );
  }
  function Jh(e, n, i, l) {
    var u = l.children, d = e !== null ? e.memoizedState : null;
    if (e === null && n.stateNode === null && (n.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), l.mode === "hidden") {
      if ((n.flags & 128) !== 0) {
        if (d = d !== null ? d.baseLanes | i : i, e !== null) {
          for (l = n.child = e.child, u = 0; l !== null; )
            u = u | l.lanes | l.childLanes, l = l.sibling;
          l = u & ~d;
        } else l = 0, n.child = null;
        return Wh(
          e,
          n,
          d,
          i,
          l
        );
      }
      if ((i & 536870912) !== 0)
        n.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && as(
          n,
          d !== null ? d.cachePool : null
        ), d !== null ? th(n, d) : Qu(), nh(n);
      else
        return l = n.lanes = 536870912, Wh(
          e,
          n,
          d !== null ? d.baseLanes | i : i,
          i,
          l
        );
    } else
      d !== null ? (as(n, d.cachePool), th(n, d), nr(), n.memoizedState = null) : (e !== null && as(n, null), Qu(), nr());
    return jt(e, n, u, i), n.child;
  }
  function $l(e, n) {
    return e !== null && e.tag === 22 || n.stateNode !== null || (n.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), n.sibling;
  }
  function Wh(e, n, i, l, u) {
    var d = Vu();
    return d = d === null ? null : { parent: bt._currentValue, pool: d }, n.memoizedState = {
      baseLanes: i,
      cachePool: d
    }, e !== null && as(n, null), Qu(), nh(n), e !== null && Pr(e, n, l, !0), n.childLanes = u, null;
  }
  function ws(e, n) {
    return n = _s(
      { mode: n.mode, children: n.children },
      e.mode
    ), n.ref = e.ref, e.child = n, n.return = e, n;
  }
  function ev(e, n, i) {
    return qr(n, e.child, null, i), e = ws(n, n.pendingProps), e.flags |= 2, pn(n), n.memoizedState = null, e;
  }
  function __(e, n, i) {
    var l = n.pendingProps, u = (n.flags & 128) !== 0;
    if (n.flags &= -129, e === null) {
      if (Me) {
        if (l.mode === "hidden")
          return e = ws(n, l), n.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, $l(null, e);
        if (Ju(n), (e = nt) ? (e = Rx(
          e,
          An
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (n.memoizedState = {
          dehydrated: e,
          treeContext: $i !== null ? { id: Kn, overflow: Qn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = Bm(e), i.return = n, n.child = i, Tt = n, nt = null)) : e = null, e === null) throw Xi(n);
        return n.lanes = 536870912, null;
      }
      return ws(n, l);
    }
    var d = e.memoizedState;
    if (d !== null) {
      var v = d.dehydrated;
      if (Ju(n), u)
        if (n.flags & 256)
          n.flags &= -257, n = ev(
            e,
            n,
            i
          );
        else if (n.memoizedState !== null)
          n.child = e.child, n.flags |= 128, n = null;
        else throw Error(o(558));
      else if (wt || Pr(e, n, i, !1), u = (i & e.childLanes) !== 0, wt || u) {
        if (er.current === null) {
          if (l = et, l !== null && (v = Lg(l, i), v !== 0 && v !== d.retryLane))
            throw d.retryLane = v, zr(e, v), nn(l, e, v), yd;
          Gs();
        }
        n = ev(
          e,
          n,
          i
        );
      } else
        e = d.treeContext, nt = On(v.nextSibling), Tt = n, Me = !0, Yi = null, An = !1, e !== null && Lm(n, e), n = ws(n, l), n.flags |= 134221824;
      return n;
    }
    return e = _i(e.child, {
      mode: l.mode,
      children: l.children
    }), e.ref = n.ref, n.child = e, e.return = n, e;
  }
  function Ta(e, n) {
    var i = n.ref;
    if (i === null)
      e !== null && e.ref !== null && (n.flags |= 4194816);
    else {
      if (typeof i != "function" && typeof i != "object")
        throw Error(o(284));
      (e === null || e.ref !== i) && (n.flags |= 4194816);
    }
  }
  function bd(e, n, i, l, u) {
    return Lr(n), i = td(
      e,
      n,
      i,
      l,
      void 0,
      u
    ), l = nd(), e !== null && !wt ? (id(e, n, u), Ai(e, n, u)) : (Me && l && es(n), n.flags |= 1, jt(e, n, i, u), n.child);
  }
  function tv(e, n, i, l, u, d) {
    return Lr(n), n.updateQueue = null, i = rh(
      n,
      l,
      i,
      u
    ), ih(e), l = nd(), e !== null && !wt ? (id(e, n, d), Ai(e, n, d)) : (Me && l && es(n), n.flags |= 1, jt(e, n, i, d), n.child);
  }
  function nv(e, n, i, l, u) {
    if (Lr(n), n.stateNode === null) {
      var d = ba, v = i.contextType;
      typeof v == "object" && v !== null && (d = zt(v)), d = new i(l, d), n.memoizedState = d.state !== null && d.state !== void 0 ? d.state : null, d.updater = vd, n.stateNode = d, d._reactInternals = n, d = n.stateNode, d.props = l, d.state = n.memoizedState, d.refs = {}, $u(n), v = i.contextType, d.context = typeof v == "object" && v !== null ? zt(v) : ba, d.state = n.memoizedState, v = i.getDerivedStateFromProps, typeof v == "function" && (hd(
        n,
        i,
        v,
        l
      ), d.state = n.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof d.getSnapshotBeforeUpdate == "function" || typeof d.UNSAFE_componentWillMount != "function" && typeof d.componentWillMount != "function" || (v = d.state, typeof d.componentWillMount == "function" && d.componentWillMount(), typeof d.UNSAFE_componentWillMount == "function" && d.UNSAFE_componentWillMount(), v !== d.state && vd.enqueueReplaceState(d, d.state, null), Ul(n, l, d, u), Ll(), d.state = n.memoizedState), typeof d.componentDidMount == "function" && (n.flags |= 4194308), l = !0;
    } else if (e === null) {
      d = n.stateNode;
      var E = n.memoizedProps, I = Yr(i, E);
      d.props = I;
      var G = d.context, X = i.contextType;
      v = ba, typeof X == "object" && X !== null && (v = zt(X));
      var ee = i.getDerivedStateFromProps;
      X = typeof ee == "function" || typeof d.getSnapshotBeforeUpdate == "function", E = n.pendingProps !== E, X || typeof d.UNSAFE_componentWillReceiveProps != "function" && typeof d.componentWillReceiveProps != "function" || (E || G !== v) && Gh(
        n,
        d,
        l,
        v
      ), Zi = !1;
      var H = n.memoizedState;
      d.state = H, Ul(n, l, d, u), Ll(), G = n.memoizedState, E || H !== G || Zi ? (typeof ee == "function" && (hd(
        n,
        i,
        ee,
        l
      ), G = n.memoizedState), (I = Zi || Uh(
        n,
        i,
        I,
        l,
        H,
        G,
        v
      )) ? (X || typeof d.UNSAFE_componentWillMount != "function" && typeof d.componentWillMount != "function" || (typeof d.componentWillMount == "function" && d.componentWillMount(), typeof d.UNSAFE_componentWillMount == "function" && d.UNSAFE_componentWillMount()), typeof d.componentDidMount == "function" && (n.flags |= 4194308)) : (typeof d.componentDidMount == "function" && (n.flags |= 4194308), n.memoizedProps = l, n.memoizedState = G), d.props = l, d.state = G, d.context = v, l = I) : (typeof d.componentDidMount == "function" && (n.flags |= 4194308), l = !1);
    } else {
      d = n.stateNode, Yu(e, n), v = n.memoizedProps, X = Yr(i, v), d.props = X, ee = n.pendingProps, H = d.context, G = i.contextType, I = ba, typeof G == "object" && G !== null && (I = zt(G)), E = i.getDerivedStateFromProps, (G = typeof E == "function" || typeof d.getSnapshotBeforeUpdate == "function") || typeof d.UNSAFE_componentWillReceiveProps != "function" && typeof d.componentWillReceiveProps != "function" || (v !== ee || H !== I) && Gh(
        n,
        d,
        l,
        I
      ), Zi = !1, H = n.memoizedState, d.state = H, Ul(n, l, d, u), Ll();
      var Y = n.memoizedState;
      v !== ee || H !== Y || Zi || e !== null && e.dependencies !== null && is(e.dependencies) ? (typeof E == "function" && (hd(
        n,
        i,
        E,
        l
      ), Y = n.memoizedState), (X = Zi || Uh(
        n,
        i,
        X,
        l,
        H,
        Y,
        I
      ) || e !== null && e.dependencies !== null && is(e.dependencies)) ? (G || typeof d.UNSAFE_componentWillUpdate != "function" && typeof d.componentWillUpdate != "function" || (typeof d.componentWillUpdate == "function" && d.componentWillUpdate(l, Y, I), typeof d.UNSAFE_componentWillUpdate == "function" && d.UNSAFE_componentWillUpdate(
        l,
        Y,
        I
      )), typeof d.componentDidUpdate == "function" && (n.flags |= 4), typeof d.getSnapshotBeforeUpdate == "function" && (n.flags |= 1024)) : (typeof d.componentDidUpdate != "function" || v === e.memoizedProps && H === e.memoizedState || (n.flags |= 4), typeof d.getSnapshotBeforeUpdate != "function" || v === e.memoizedProps && H === e.memoizedState || (n.flags |= 1024), n.memoizedProps = l, n.memoizedState = Y), d.props = l, d.state = Y, d.context = I, l = X) : (typeof d.componentDidUpdate != "function" || v === e.memoizedProps && H === e.memoizedState || (n.flags |= 4), typeof d.getSnapshotBeforeUpdate != "function" || v === e.memoizedProps && H === e.memoizedState || (n.flags |= 1024), l = !1);
    }
    return d = l, Ta(e, n), l = (n.flags & 128) !== 0, d || l ? (d = n.stateNode, i = l && typeof i.getDerivedStateFromError != "function" ? null : d.render(), n.flags |= 1, e !== null && l ? (n.child = qr(
      n,
      e.child,
      null,
      u
    ), n.child = qr(
      n,
      null,
      i,
      u
    )) : jt(e, n, i, u), n.memoizedState = d.state, e = n.child) : e = Ai(
      e,
      n,
      u
    ), e;
  }
  function iv(e, n, i, l) {
    return Br(), n.flags |= 256, jt(e, n, i, l), n.child;
  }
  var Sd = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function wd(e) {
    return { baseLanes: e, cachePool: $m() };
  }
  function _d(e, n, i) {
    return e = e !== null ? e.childLanes & ~i : 0, n && (e |= hn), e;
  }
  function rv(e, n, i) {
    var l = n.pendingProps, u = !1, d = (n.flags & 128) !== 0, v;
    if ((v = d) || (v = e !== null && e.memoizedState === null ? !1 : (Bt.current & 2) !== 0), v && (u = !0, n.flags &= -129), v = (n.flags & 32) !== 0, n.flags &= -33, e === null) {
      if (Me) {
        if (u ? tr(n) : nr(), (e = nt) ? (e = Rx(
          e,
          An
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (n.memoizedState = {
          dehydrated: e,
          treeContext: $i !== null ? { id: Kn, overflow: Qn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = Bm(e), i.return = n, n.child = i, Tt = n, nt = null)) : e = null, e === null) throw Xi(n);
        return _f(e) ? n.lanes = 32 : n.lanes = 536870912, null;
      }
      return d = l.children, l = l.fallback, u ? (nr(), u = n.mode, d = _s(
        { mode: "hidden", children: d },
        u
      ), l = kr(
        l,
        u,
        i,
        null
      ), d.return = n, l.return = n, d.sibling = l, n.child = d, l = n.child, l.memoizedState = wd(i), l.childLanes = _d(
        e,
        v,
        i
      ), n.memoizedState = Sd, $l(null, l)) : (tr(n), Cd(n, d));
    }
    var E = e.memoizedState;
    if (E !== null) {
      var I = E.dehydrated;
      if (I !== null)
        return C_(
          e,
          n,
          d,
          v,
          l,
          I,
          E,
          i
        );
    }
    return u ? (nr(), u = l.fallback, d = n.mode, E = e.child, I = E.sibling, l = _i(E, {
      mode: "hidden",
      children: l.children
    }), l.subtreeFlags = E.subtreeFlags & 1206910976, I !== null ? u = _i(I, u) : (u = kr(
      u,
      d,
      i,
      null
    ), u.flags |= 2), u.return = n, l.return = n, l.sibling = u, n.child = l, $l(null, l), l = n.child, u = e.child.memoizedState, u === null ? u = wd(i) : (d = u.cachePool, d !== null ? (E = bt._currentValue, d = d.parent !== E ? { parent: E, pool: E } : d) : d = $m(), u = {
      baseLanes: u.baseLanes | i,
      cachePool: d
    }), l.memoizedState = u, l.childLanes = _d(
      e,
      v,
      i
    ), n.memoizedState = Sd, $l(e.child, l)) : (tr(n), i = e.child, e = i.sibling, i = _i(i, {
      mode: "visible",
      children: l.children
    }), i.return = n, i.sibling = null, e !== null && (v = n.deletions, v === null ? (n.deletions = [e], n.flags |= 16) : v.push(e)), n.child = i, n.memoizedState = null, i);
  }
  function Cd(e, n) {
    return n = _s(
      { mode: "visible", children: n },
      e.mode
    ), n.return = e, e.child = n;
  }
  function _s(e, n) {
    return e = Jt(22, e, null, n), e.lanes = 0, e;
  }
  function Cs(e, n, i) {
    return qr(n, e.child, null, i), e = Cd(
      n,
      n.pendingProps.children
    ), e.flags |= 2, n.memoizedState = null, e;
  }
  function C_(e, n, i, l, u, d, v, E) {
    if (i)
      return n.flags & 256 ? (tr(n), n.flags &= -257, Cs(
        e,
        n,
        E
      )) : n.memoizedState !== null ? (nr(), n.child = e.child, n.flags |= 128, null) : (nr(), d = u.fallback, v = n.mode, u = _s(
        { mode: "visible", children: u.children },
        v
      ), d = kr(
        d,
        v,
        E,
        null
      ), d.flags |= 2, u.return = n, d.return = n, u.sibling = d, n.child = u, qr(n, e.child, null, E), u = n.child, u.memoizedState = wd(E), u.childLanes = _d(
        e,
        l,
        E
      ), n.memoizedState = Sd, $l(null, u));
    if (tr(n), _f(d)) {
      if (l = d.nextSibling && d.nextSibling.dataset, l) var I = l.dgst;
      return l = I, l !== "" && (u = Error(o(419)), u.stack = "", u.digest = l, Ml({ value: u, source: null, stack: null })), Cs(
        e,
        n,
        E
      );
    }
    if (wt || Pr(e, n, E, !1), l = (E & e.childLanes) !== 0, wt || l) {
      if (er.current !== null)
        return Cs(
          e,
          n,
          E
        );
      if (l = et, l !== null && (u = Lg(
        l,
        E
      ), u !== 0 && u !== v.retryLane))
        throw v.retryLane = u, zr(e, u), nn(l, e, u), yd;
      return wf(d) || Gs(), Cs(
        e,
        n,
        E
      );
    }
    return wf(d) ? (n.flags |= 192, n.child = e.child, null) : (e = v.treeContext, nt = On(d.nextSibling), Tt = n, Me = !0, Yi = null, An = !1, e !== null && Lm(n, e), n = Cd(
      n,
      u.children
    ), n.flags |= 134221824, n);
  }
  function av(e, n, i) {
    e.lanes |= n;
    var l = e.alternate;
    l !== null && (l.lanes |= n), ns(e.return, n, i);
  }
  function lv(e) {
    for (var n = null; e !== null; ) {
      var i = e.alternate;
      i !== null && ds(i) === null && (n = e), e = e.sibling;
    }
    return n;
  }
  function js(e, n, i, l, u, d) {
    var v = e.memoizedState;
    v === null ? e.memoizedState = {
      isBackwards: n,
      rendering: null,
      renderingStartTime: 0,
      last: l,
      tail: i,
      tailMode: u,
      treeForkCount: d
    } : (v.isBackwards = n, v.rendering = null, v.renderingStartTime = 0, v.last = l, v.tail = i, v.tailMode = u, v.treeForkCount = d);
  }
  function jd(e) {
    var n = e.child;
    for (e.child = null; n !== null; ) {
      var i = n.sibling;
      n.sibling = e.child, e.child = n, n = i;
    }
  }
  function Rd(e, n, i) {
    var l = n.pendingProps, u = l.revealOrder, d = l.tail;
    l = l.children;
    var v = Bt.current;
    if (n.flags & 128)
      return Gl(n, v), null;
    var E = (v & 2) !== 0;
    if (E ? (v = v & 1 | 2, n.flags |= 128) : v &= 1, Gl(n, v), u === "backwards" && e !== null ? (jd(e), jt(e, n, l, i), jd(e)) : jt(e, n, l, i), l = Me ? Il : 0, !E && e !== null && (e.flags & 128) !== 0)
      e: for (e = n.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && av(e, i, n);
        else if (e.tag === 19)
          av(e, i, n);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === n) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === n)
            break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    switch (u) {
      case "backwards":
        i = lv(n.child), i === null ? (u = n.child, n.child = null) : (u = i.sibling, i.sibling = null, jd(n)), js(
          n,
          !0,
          u,
          null,
          d,
          l
        );
        break;
      case "unstable_legacy-backwards":
        for (i = null, u = n.child, n.child = null; u !== null; ) {
          if (e = u.alternate, e !== null && ds(e) === null) {
            n.child = u;
            break;
          }
          e = u.sibling, u.sibling = i, i = u, u = e;
        }
        js(
          n,
          !0,
          i,
          null,
          d,
          l
        );
        break;
      case "together":
        js(
          n,
          !1,
          null,
          null,
          void 0,
          l
        );
        break;
      case "independent":
        n.memoizedState = null;
        break;
      default:
        i = lv(n.child), i === null ? (u = n.child, n.child = null) : (u = i.sibling, i.sibling = null), js(
          n,
          !1,
          u,
          i,
          d,
          l
        );
    }
    return n.child;
  }
  function ov(e, n, i) {
    var l = n.pendingProps;
    return Ki(n, n.type, l.value), jt(e, n, l.children, i), n.child;
  }
  function Ai(e, n, i) {
    if (e !== null && (n.dependencies = e.dependencies), lr |= n.lanes, (i & n.childLanes) === 0)
      if (e !== null) {
        if (Pr(
          e,
          n,
          i,
          !1
        ), (i & n.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && n.child !== e.child)
      throw Error(o(153));
    if (n.child !== null) {
      for (e = n.child, i = _i(e, e.pendingProps), n.child = i, i.return = n; e.sibling !== null; )
        e = e.sibling, i = i.sibling = _i(e, e.pendingProps), i.return = n;
      i.sibling = null;
    }
    return n.child;
  }
  function Ed(e, n) {
    return (e.lanes & n) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && is(e)));
  }
  function j_(e, n, i) {
    switch (n.tag) {
      case 3:
        vi(n, n.stateNode.containerInfo), Ki(n, bt, e.memoizedState.cache), Br();
        break;
      case 27:
      case 5:
        Yn(n);
        break;
      case 4:
        vi(n, n.stateNode.containerInfo);
        break;
      case 10:
        Ki(
          n,
          n.type,
          n.memoizedProps.value
        );
        break;
      case 31:
        if (n.memoizedState !== null)
          return n.flags |= 128, Ju(n), null;
        break;
      case 13:
        var l = n.memoizedState;
        if (l !== null) {
          if (l.dehydrated !== null)
            return tr(n), n.flags |= 128, null;
          l = Pr(
            e,
            n,
            i,
            !1
          );
          var u = n.child.childLanes;
          return l || (i & u) !== 0 ? rv(e, n, i) : (tr(n), e = Ai(
            e,
            n,
            i
          ), e !== null ? e.sibling : null);
        }
        tr(n);
        break;
      case 19:
        if (n.flags & 128)
          return Rd(
            e,
            n,
            i
          );
        if (u = (e.flags & 128) !== 0, l = (i & n.childLanes) !== 0, l || (Pr(
          e,
          n,
          i,
          !1
        ), l = (i & n.childLanes) !== 0), u) {
          if (l)
            return Rd(
              e,
              n,
              i
            );
          n.flags |= 128;
        }
        if (u = n.memoizedState, u !== null && (u.rendering = null, u.tail = null, u.lastEffect = null), Gl(n, Bt.current), l) break;
        return null;
      case 22:
        return n.lanes = 0, Jh(
          e,
          n,
          i,
          n.pendingProps
        );
      case 24:
        Ki(n, bt, e.memoizedState.cache);
    }
    return Ai(e, n, i);
  }
  function sv(e, n, i) {
    if (e !== null)
      if (e.memoizedProps !== n.pendingProps)
        wt = !0;
      else {
        if (!Ed(e, i) && (n.flags & 128) === 0)
          return wt = !1, j_(
            e,
            n,
            i
          );
        wt = (e.flags & 131072) !== 0;
      }
    else
      wt = !1, Me && (n.flags & 1048576) !== 0 && Pm(n, Il, n.index);
    switch (n.lanes = 0, n.tag) {
      case 16:
        e: {
          var l = n.pendingProps;
          if (e = Fr(n.elementType), n.type = e, typeof e == "function")
            Mu(e) ? (l = Yr(e, l), n.tag = 1, n = nv(
              null,
              n,
              e,
              l,
              i
            )) : (n.tag = 0, n = bd(
              null,
              n,
              e,
              l,
              i
            ));
          else {
            if (e != null) {
              var u = e.$$typeof;
              if (u === Q) {
                n.tag = 11, n = Kh(
                  null,
                  n,
                  e,
                  l,
                  i
                );
                break e;
              } else if (u === se) {
                n.tag = 14, n = Qh(
                  null,
                  n,
                  e,
                  l,
                  i
                );
                break e;
              } else if (u === ge) {
                n.tag = 10, n.type = e, n = ov(
                  null,
                  n,
                  i
                );
                break e;
              }
            }
            throw n = fe(e) || e, Error(o(306, n, ""));
          }
        }
        return n;
      case 0:
        return bd(
          e,
          n,
          n.type,
          n.pendingProps,
          i
        );
      case 1:
        return l = n.type, u = Yr(
          l,
          n.pendingProps
        ), nv(
          e,
          n,
          l,
          u,
          i
        );
      case 3:
        e: {
          if (vi(
            n,
            n.stateNode.containerInfo
          ), e === null) throw Error(o(387));
          l = n.pendingProps;
          var d = n.memoizedState;
          u = d.element, Yu(e, n), Ul(n, l, null, i);
          var v = n.memoizedState;
          if (l = v.cache, Ki(n, bt, l), l !== d.cache && Uu(
            n,
            [bt],
            i,
            !0
          ), Ll(), l = v.element, d.isDehydrated)
            if (d = {
              element: l,
              isDehydrated: !1,
              cache: v.cache
            }, n.updateQueue.baseState = d, n.memoizedState = d, n.flags & 256) {
              n = iv(
                e,
                n,
                l,
                i
              );
              break e;
            } else if (l !== u) {
              u = Rn(
                Error(o(424)),
                n
              ), Ml(u), n = iv(
                e,
                n,
                l,
                i
              );
              break e;
            } else {
              switch (e = n.stateNode.containerInfo, e.nodeType) {
                case 9:
                  e = e.body;
                  break;
                default:
                  e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
              }
              for (nt = On(e.firstChild), Tt = n, Me = !0, Yi = null, An = !0, i = Jm(
                n,
                null,
                l,
                i
              ), n.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (Br(), l === u) {
              n = Ai(
                e,
                n,
                i
              );
              break e;
            }
            jt(e, n, l, i);
          }
          n = n.child;
        }
        return n;
      case 26:
        return Ta(e, n), e === null ? (i = Ix(
          n.type,
          null,
          n.pendingProps,
          null
        )) ? n.memoizedState = i : Me || (n.stateNode = fx(
          n.type,
          n.pendingProps,
          st.current,
          n
        )) : n.memoizedState = Ix(
          n.type,
          e.memoizedProps,
          n.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Yn(n), e === null && Me && (l = n.stateNode = Ax(
          n.type,
          n.pendingProps,
          st.current
        ), Tt = n, An = !0, u = nt, ur(n.type) ? (Cf = u, nt = On(l.firstChild)) : nt = u), jt(
          e,
          n,
          n.pendingProps.children,
          i
        ), Ta(e, n), e === null && (n.flags |= 4194304), n.child;
      case 5:
        return e === null && Me && ((u = l = nt) && (l = y1(
          l,
          n.type,
          n.pendingProps,
          An
        ), l !== null ? (n.stateNode = l, Tt = n, nt = On(l.firstChild), An = !1, u = !0) : u = !1), u || Xi(n)), Yn(n), u = n.type, d = n.pendingProps, v = e !== null ? e.memoizedProps : null, l = d.children, mf(u, d) ? l = null : v !== null && mf(u, v) && (n.flags |= 32), n.memoizedState !== null && (u = td(
          e,
          n,
          g_,
          null,
          null,
          i
        ), Xa._currentValue = u), Ta(e, n), jt(e, n, l, i), n.child;
      case 6:
        return e === null && Me && ((e = i = nt) && (i = b1(
          i,
          n.pendingProps,
          An
        ), i !== null ? (n.stateNode = i, Tt = n, nt = null, e = !0) : e = !1), e || Xi(n)), null;
      case 13:
        return rv(e, n, i);
      case 4:
        return vi(
          n,
          n.stateNode.containerInfo
        ), l = n.pendingProps, e === null ? n.child = qr(
          n,
          null,
          l,
          i
        ) : jt(e, n, l, i), n.child;
      case 11:
        return Kh(
          e,
          n,
          n.type,
          n.pendingProps,
          i
        );
      case 7:
        return l = n.pendingProps, Ta(e, n), jt(e, n, l, i), n.child;
      case 8:
        return jt(
          e,
          n,
          n.pendingProps.children,
          i
        ), n.child;
      case 12:
        return jt(
          e,
          n,
          n.pendingProps.children,
          i
        ), n.child;
      case 10:
        return ov(e, n, i);
      case 9:
        return u = n.type._context, l = n.pendingProps.children, Lr(n), u = zt(u), l = l(u), n.flags |= 1, jt(e, n, l, i), n.child;
      case 14:
        return Qh(
          e,
          n,
          n.type,
          n.pendingProps,
          i
        );
      case 15:
        return Zh(
          e,
          n,
          n.type,
          n.pendingProps,
          i
        );
      case 19:
        return Rd(e, n, i);
      case 31:
        return __(e, n, i);
      case 22:
        return Jh(
          e,
          n,
          i,
          n.pendingProps
        );
      case 24:
        return Lr(n), l = zt(bt), e === null ? (u = Vu(), u === null && (u = et, d = Gu(), u.pooledCache = d, d.refCount++, d !== null && (u.pooledCacheLanes |= i), u = d), n.memoizedState = { parent: l, cache: u }, $u(n), Ki(n, bt, u)) : ((e.lanes & i) !== 0 && (Yu(e, n), Ul(n, null, null, i), Ll()), u = e.memoizedState, d = n.memoizedState, u.parent !== l ? (u = { parent: l, cache: l }, n.memoizedState = u, n.lanes === 0 && (n.memoizedState = n.updateQueue.baseState = u), Ki(n, bt, l)) : (l = d.cache, Ki(n, bt, l), l !== u.cache && Uu(
          n,
          [bt],
          i,
          !0
        ))), jt(
          e,
          n,
          n.pendingProps.children,
          i
        ), n.child;
      case 30:
        return n.stateNode === null && (n.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), l = n.pendingProps, l.name != null && l.name !== "auto" ? n.flags |= e === null ? 18882560 : 18874368 : Me && es(n), e !== null && e.memoizedProps.name !== l.name ? n.flags |= 4194816 : Ta(e, n), jt(e, n, l.children, i), n.child;
      case 29:
        throw n.pendingProps;
    }
    throw Error(o(156, n.tag));
  }
  function Ti(e) {
    e.flags |= 4;
  }
  function Dd(e, n, i, l, u) {
    var d;
    if ((d = (e.mode & 32) !== 0) && (d = i === null ? Bx(n, l) : Bx(n, l) && (l.src !== i.src || l.srcSet !== i.srcSet)), d) {
      if (e.flags |= 16777216, (u & 335544128) === u)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (Fv()) e.flags |= 8192;
        else
          throw Vr = os, qu;
    } else e.flags &= -16777217;
  }
  function cv(e, n) {
    if (n.type !== "stylesheet" || (n.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !Hx(n))
      if (Fv()) e.flags |= 8192;
      else
        throw Vr = os, qu;
  }
  function Rs(e, n) {
    n !== null && (e.flags |= 4), e.flags & 16384 && (n = e.tag !== 22 ? Bg() : 536870912, e.lanes |= n, za |= n);
  }
  function Yl(e, n) {
    if (!Me)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var i = e.tail, l = null; i !== null; )
            i.alternate !== null && (l = i), i = i.sibling;
          l === null ? n || e.tail === null ? e.tail = null : e.tail.sibling = null : l.sibling = null;
          break;
        default:
          for (n = e.tail, i = null; n !== null; )
            n.alternate !== null && (i = n), n = n.sibling;
          i === null ? e.tail = null : i.sibling = null;
      }
  }
  function it(e) {
    var n = e.alternate !== null && e.alternate.child === e.child, i = 0, l = 0;
    if (n)
      for (var u = e.child; u !== null; )
        i |= u.lanes | u.childLanes, l |= u.subtreeFlags & 1206910976, l |= u.flags & 1206910976, u.return = e, u = u.sibling;
    else
      for (u = e.child; u !== null; )
        i |= u.lanes | u.childLanes, l |= u.subtreeFlags, l |= u.flags, u.return = e, u = u.sibling;
    return e.subtreeFlags |= l, e.childLanes = i, n;
  }
  function R_(e, n, i) {
    var l = n.pendingProps;
    switch (Bu(n), n.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return it(n), null;
      case 1:
        return it(n), null;
      case 3:
        return i = n.stateNode, l = null, e !== null && (l = e.memoizedState.cache), n.memoizedState.cache !== l && (n.flags |= 2048), Ri(bt), Bn(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (_a(n) ? Ti(n) : e === null || e.memoizedState.isDehydrated && (n.flags & 256) === 0 || (n.flags |= 1024, Pu())), it(n), null;
      case 26:
        var u = n.type, d = n.memoizedState;
        return e === null ? (Ti(n), d !== null ? (it(n), cv(n, d)) : (it(n), Dd(
          n,
          u,
          null,
          l,
          i
        ))) : d ? d !== e.memoizedState ? (Ti(n), it(n), cv(n, d)) : (it(n), n.flags &= -16777217) : (e = e.memoizedProps, e !== l && Ti(n), it(n), Dd(
          n,
          u,
          e,
          l,
          i
        )), null;
      case 27:
        if (qt(n), i = st.current, u = n.type, e !== null && n.stateNode != null)
          e.memoizedProps !== l && Ti(n);
        else {
          if (!l) {
            if (n.stateNode === null)
              throw Error(o(166));
            return it(n), n.subtreeFlags &= -33554433, null;
          }
          e = ke.current, _a(n) ? Um(n) : (e = Ax(u, l, i), n.stateNode = e, Ti(n));
        }
        return it(n), n.subtreeFlags &= -33554433, null;
      case 5:
        if (qt(n), u = n.type, e !== null && n.stateNode != null)
          e.memoizedProps !== l && Ti(n);
        else {
          if (!l) {
            if (n.stateNode === null)
              throw Error(o(166));
            return it(n), n.subtreeFlags &= -33554433, null;
          }
          if (d = ke.current, _a(n))
            Um(n);
          else {
            var v = ro(
              st.current
            );
            switch (d) {
              case 1:
                d = v.createElementNS(
                  "http://www.w3.org/2000/svg",
                  u
                );
                break;
              case 2:
                d = v.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  u
                );
                break;
              default:
                switch (u) {
                  case "svg":
                    d = v.createElementNS(
                      "http://www.w3.org/2000/svg",
                      u
                    );
                    break;
                  case "math":
                    d = v.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      u
                    );
                    break;
                  case "script":
                    d = v.createElement("div"), d.innerHTML = "<script><\/script>", d = d.removeChild(
                      d.firstChild
                    );
                    break;
                  case "select":
                    d = typeof l.is == "string" ? v.createElement("select", {
                      is: l.is
                    }) : v.createElement("select"), l.multiple ? d.multiple = !0 : l.size && (d.size = l.size);
                    break;
                  default:
                    d = typeof l.is == "string" ? v.createElement(u, { is: l.is }) : v.createElement(u);
                }
            }
            d[Mt] = n, d[Zt] = l;
            e: for (v = n.child; v !== null; ) {
              if (v.tag === 5 || v.tag === 6)
                d.appendChild(v.stateNode);
              else if (v.tag !== 4 && v.tag !== 27 && v.child !== null) {
                v.child.return = v, v = v.child;
                continue;
              }
              if (v === n) break e;
              for (; v.sibling === null; ) {
                if (v.return === null || v.return === n)
                  break e;
                v = v.return;
              }
              v.sibling.return = v.return, v = v.sibling;
            }
            n.stateNode = d;
            e: switch (Pt(d, u, l), u) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                l = !!l.autoFocus;
                break e;
              case "img":
                l = !0;
                break e;
              default:
                l = !1;
            }
            l && Ti(n);
          }
        }
        return it(n), n.subtreeFlags &= -33554433, Dd(
          n,
          n.type,
          e === null ? null : e.memoizedProps,
          n.pendingProps,
          i
        ), null;
      case 6:
        if (e && n.stateNode != null)
          e.memoizedProps !== l && Ti(n);
        else {
          if (typeof l != "string" && n.stateNode === null)
            throw Error(o(166));
          if (e = st.current, _a(n)) {
            if (e = n.stateNode, i = n.memoizedProps, l = null, u = Tt, u !== null)
              switch (u.tag) {
                case 27:
                case 5:
                  l = u.memoizedProps;
              }
            e[Mt] = n, e = !!(e.nodeValue === i || l !== null && l.suppressHydrationWarning === !0 || sx(e.nodeValue, i)), e || Xi(n, !0);
          } else
            e = ro(e).createTextNode(
              l
            ), e[Mt] = n, n.stateNode = e;
        }
        return it(n), null;
      case 31:
        if (i = n.memoizedState, e === null || e.memoizedState !== null) {
          if (l = _a(n), i !== null) {
            if (e === null) {
              if (!l) throw Error(o(318));
              if (e = n.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[Mt] = n;
            } else
              Br(), (n.flags & 128) === 0 && (n.memoizedState = null), n.flags |= 4;
            it(n), e = !1;
          } else
            i = Pu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), e = !0;
          if (!e)
            return n.flags & 256 ? (pn(n), n) : (pn(n), null);
          if ((n.flags & 128) !== 0)
            throw Error(o(558));
        }
        return it(n), null;
      case 13:
        if (l = n.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (u = _a(n), l !== null && l.dehydrated !== null) {
            if (e === null) {
              if (!u) throw Error(o(318));
              if (u = n.memoizedState, u = u !== null ? u.dehydrated : null, !u) throw Error(o(317));
              u[Mt] = n;
            } else
              Br(), (n.flags & 128) === 0 && (n.memoizedState = null), n.flags |= 4;
            it(n), u = !1;
          } else
            u = Pu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = u), u = !0;
          if (!u)
            return n.flags & 256 ? (pn(n), n) : (pn(n), null);
        }
        return pn(n), (n.flags & 128) !== 0 ? (n.lanes = i, n) : (i = l !== null, e = e !== null && e.memoizedState !== null, i && (l = n.child, u = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (u = l.alternate.memoizedState.cachePool.pool), d = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (d = l.memoizedState.cachePool.pool), d !== u && (l.flags |= 2048)), i !== e && i && (n.child.flags |= 8192), Rs(n, n.updateQueue), it(n), null);
      case 4:
        return Bn(), e === null && uf(n.stateNode.containerInfo), n.flags |= 67108864, it(n), null;
      case 10:
        return Ri(n.type), it(n), null;
      case 19:
        if (Wu(n), l = n.memoizedState, l === null) return it(n), null;
        if (u = (n.flags & 128) !== 0, d = l.rendering, d === null)
          if (u) Yl(l, !1);
          else {
            if (pt !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = n.child; e !== null; ) {
                if (d = ds(e), d !== null) {
                  for (n.flags |= 128, Yl(l, !1), e = d.updateQueue, n.updateQueue = e, Rs(n, e), n.subtreeFlags = 0, e = i, i = n.child; i !== null; )
                    km(i, e), i = i.sibling;
                  return Gl(
                    n,
                    Bt.current & 1 | 2
                  ), Me && Ci(n, l.treeForkCount), n.child;
                }
                e = e.sibling;
              }
            l.tail !== null && sn() > Hs && (n.flags |= 128, u = !0, Yl(l, !1), n.lanes = 4194304);
          }
        else {
          if (!u)
            if (e = ds(d), e !== null) {
              if (n.flags |= 128, u = !0, e = e.updateQueue, n.updateQueue = e, Rs(n, e), Yl(l, !0), l.tail === null && l.tailMode !== "collapsed" && l.tailMode !== "visible" && !d.alternate && !Me)
                return it(n), null;
            } else
              2 * sn() - l.renderingStartTime > Hs && i !== 536870912 && (n.flags |= 128, u = !0, Yl(l, !1), n.lanes = 4194304);
          l.isBackwards ? (d.sibling = n.child, n.child = d) : (e = l.last, e !== null ? e.sibling = d : n.child = d, l.last = d);
        }
        if (l.tail !== null) {
          e = l.tail;
          e: {
            for (i = e; i !== null; ) {
              if (i.alternate !== null) {
                i = !1;
                break e;
              }
              i = i.sibling;
            }
            i = !0;
          }
          return l.rendering = e, l.tail = e.sibling, l.renderingStartTime = sn(), e.sibling = null, d = Bt.current, d = u ? d & 1 | 2 : d & 1, l.tailMode === "visible" || l.tailMode === "collapsed" || !i || Me ? Gl(n, d) : (i = d, le(kt, n), le(Bt, i), Ft === null && (Ft = n)), Me && Ci(n, l.treeForkCount), e;
        }
        return it(n), null;
      case 22:
      case 23:
        return pn(n), Zu(), l = n.memoizedState !== null, e !== null ? e.memoizedState !== null !== l && (n.flags |= 8192) : l && (n.flags |= 8192), l ? (i & 536870912) !== 0 && (n.flags & 128) === 0 && (it(n), n.subtreeFlags & 6 && (n.flags |= 8192)) : it(n), i = n.updateQueue, i !== null && Rs(n, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), l = null, n.memoizedState !== null && n.memoizedState.cachePool !== null && (l = n.memoizedState.cachePool.pool), l !== i && (n.flags |= 2048), e !== null && We(Gr), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), n.memoizedState.cache !== i && (n.flags |= 2048), Ri(bt), it(n), null;
      case 25:
        return null;
      case 30:
        return n.flags |= 33554432, it(n), null;
    }
    throw Error(o(156, n.tag));
  }
  function E_(e, n) {
    switch (Bu(n), n.tag) {
      case 1:
        return e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, n) : null;
      case 3:
        return Ri(bt), Bn(), e = n.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (n.flags = e & -65537 | 128, n) : null;
      case 26:
      case 27:
      case 5:
        return qt(n), null;
      case 31:
        if (n.memoizedState !== null) {
          if (pn(n), n.alternate === null)
            throw Error(o(340));
          Br();
        }
        return e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, n) : null;
      case 13:
        if (pn(n), e = n.memoizedState, e !== null && e.dehydrated !== null) {
          if (n.alternate === null)
            throw Error(o(340));
          Br();
        }
        return e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, n) : null;
      case 19:
        return Wu(n), e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, e = n.memoizedState, e !== null && (e.rendering = null, e.tail = null), n.flags |= 4, n) : null;
      case 4:
        return Bn(), null;
      case 10:
        return Ri(n.type), null;
      case 22:
      case 23:
        return pn(n), Zu(), e !== null && We(Gr), e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, n) : null;
      case 24:
        return Ri(bt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function uv(e, n) {
    switch (Bu(n), n.tag) {
      case 3:
        Ri(bt), Bn();
        break;
      case 26:
      case 27:
      case 5:
        qt(n);
        break;
      case 4:
        Bn();
        break;
      case 31:
        n.memoizedState !== null && pn(n);
        break;
      case 13:
        pn(n);
        break;
      case 19:
        Wu(n);
        break;
      case 10:
        Ri(n.type);
        break;
      case 22:
      case 23:
        pn(n), Zu(), e !== null && We(Gr);
        break;
      case 24:
        Ri(bt);
    }
  }
  function Xl(e, n) {
    try {
      var i = n.updateQueue, l = i !== null ? i.lastEffect : null;
      if (l !== null) {
        var u = l.next;
        i = u;
        do {
          if ((i.tag & e) === e) {
            l = void 0;
            var d = i.create, v = i.inst;
            l = d(), v.destroy = l;
          }
          i = i.next;
        } while (i !== u);
      }
    } catch (E) {
      Xe(n, n.return, E);
    }
  }
  function ir(e, n, i) {
    try {
      var l = n.updateQueue, u = l !== null ? l.lastEffect : null;
      if (u !== null) {
        var d = u.next;
        l = d;
        do {
          if ((l.tag & e) === e) {
            var v = l.inst, E = v.destroy;
            if (E !== void 0) {
              v.destroy = void 0, u = n;
              var I = i, G = E;
              try {
                G();
              } catch (X) {
                Xe(
                  u,
                  I,
                  X
                );
              }
            }
          }
          l = l.next;
        } while (l !== d);
      }
    } catch (X) {
      Xe(n, n.return, X);
    }
  }
  function dv(e) {
    var n = e.updateQueue;
    if (n !== null) {
      var i = e.stateNode;
      try {
        eh(n, i);
      } catch (l) {
        Xe(e, e.return, l);
      }
    }
  }
  function fv(e, n, i) {
    i.props = Yr(
      e.type,
      e.memoizedProps
    ), i.state = e.memoizedState;
    try {
      i.componentWillUnmount();
    } catch (l) {
      Xe(e, n, l);
    }
  }
  function Zn(e, n) {
    try {
      var i = e.ref;
      if (i !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var l = e.stateNode;
            break;
          case 30:
            var u = e.stateNode, d = Si(e.memoizedProps, u);
            (u.ref === null || u.ref.name !== d) && (u.ref = yx(d)), l = u.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var v = new xn(e);
              x(
                e.child,
                !1,
                v1,
                v,
                void 0,
                void 0
              ), e.stateNode = v;
            }
            l = e.stateNode;
            break;
          default:
            l = e.stateNode;
        }
        typeof i == "function" ? e.refCleanup = i(l) : i.current = l;
      }
    } catch (E) {
      Xe(e, n, E);
    }
  }
  function Ht(e, n) {
    var i = e.ref, l = e.refCleanup;
    if (i !== null)
      if (typeof l == "function")
        try {
          l();
        } catch (u) {
          Xe(e, n, u);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof i == "function")
        try {
          i(null);
        } catch (u) {
          Xe(e, n, u);
        }
      else i.current = null;
  }
  function Es(e, n) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && n !== null)
      for (var i = 0; i < n.length; i++)
        jx(
          e.stateNode,
          n[i]
        );
  }
  function pv(e) {
    for (var n = e.return; n !== null && (Td(n) && jx(e.stateNode, n.stateNode), !Ad(n)); )
      n = n.return;
  }
  function Kl(e) {
    for (var n = e.return; n !== null && (Td(n) && x1(e.stateNode, n.stateNode), !Ad(n)); )
      n = n.return;
  }
  function Ad(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Td(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Od(e) {
    var n = e.type, i = e.memoizedProps, l = e.stateNode;
    try {
      e: switch (n) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          i.autoFocus && l.focus();
          break e;
        case "img":
          i.src ? l.src = i.src : i.srcSet && (l.srcset = i.srcSet);
      }
    } catch (u) {
      Xe(e, e.return, u);
    }
  }
  function Nd(e, n, i) {
    try {
      var l = e.stateNode;
      W_(l, e.type, i, n), l[Zt] = n;
    } catch (u) {
      Xe(e, e.return, u);
    }
  }
  function gv(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && ur(e.type) || e.tag === 4;
  }
  function Id(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || gv(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && ur(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Md(e, n, i, l) {
    var u = e.tag;
    if (u === 5 || u === 6)
      u = e.stateNode, n ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(u, n) : (n = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, n.appendChild(u), i = i._reactRootContainer, i != null || n.onclick !== null || (n.onclick = Xn)), Es(e, l), Ge = !0;
    else if (u !== 4 && (u === 27 && (Es(e, l), l = null, ur(e.type) && (i = e.stateNode, n = null)), e = e.child, e !== null))
      for (Md(
        e,
        n,
        i,
        l
      ), e = e.sibling; e !== null; )
        Md(
          e,
          n,
          i,
          l
        ), e = e.sibling;
  }
  function Ds(e, n, i, l) {
    var u = e.tag;
    if (u === 5 || u === 6)
      u = e.stateNode, n ? i.insertBefore(u, n) : i.appendChild(u), Es(e, l), Ge = !0;
    else if (u !== 4 && (u === 27 && (Es(e, l), l = null, ur(e.type) && (i = e.stateNode)), e = e.child, e !== null))
      for (Ds(
        e,
        n,
        i,
        l
      ), e = e.sibling; e !== null; )
        Ds(
          e,
          n,
          i,
          l
        ), e = e.sibling;
  }
  function mv(e) {
    var n = e.stateNode, i = e.memoizedProps;
    try {
      for (var l = e.type, u = n.attributes; u.length; )
        n.removeAttributeNode(u[0]);
      Pt(n, l, i), n[Mt] = e, n[Zt] = i;
    } catch (d) {
      Xe(e, e.return, d);
    }
  }
  var As = !1, gn = null;
  function hv(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (As = !0);
  }
  var Jn = null;
  function vv() {
    var e = Jn;
    return Jn = null, e;
  }
  var Wt = 0;
  function Oa(e, n, i, l, u) {
    return Wt = 0, xv(
      e.child,
      n,
      i,
      l,
      u
    );
  }
  function xv(e, n, i, l, u) {
    for (var d = !1; e !== null; ) {
      if (e.tag === 5) {
        var v = e.stateNode;
        if (l !== null) {
          var E = xf(v);
          l.push(E), E.view && (d = !0);
        } else
          d || xf(v).view && (d = !0);
        As = !0, vx(
          v,
          Wt === 0 ? n : n + "_" + Wt,
          i
        ), Wt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && u || xv(
        e.child,
        n,
        i,
        l,
        u
      ) && (d = !0));
      e = e.sibling;
    }
    return d;
  }
  function Wn(e, n) {
    for (; e !== null; )
      e.tag === 5 ? xx(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && n || Wn(
        e.child,
        n
      )), e = e.sibling;
  }
  function Ts(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (Ts(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var n = e.memoizedProps;
          if (n.name == null || n.name === "auto")
            throw Error(o(544));
          var i = n.name;
          n = wi(n.default, n.share), n !== "none" && (Oa(
            e,
            i,
            n,
            null,
            !1
          ) || Wn(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function zd(e, n) {
    if (e.tag === 30) {
      var i = e.stateNode, l = e.memoizedProps, u = Si(l, i), d = wi(
        l.default,
        i.paired ? l.share : l.enter
      );
      d !== "none" ? Oa(e, u, d, null, !1) ? (Ts(e), i.paired || n || Pa(e, l.onEnter)) : Wn(e.child, !1) : Ts(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        zd(e, n), e = e.sibling;
    else Ts(e);
  }
  function kd(e) {
    if (gn !== null && gn.size !== 0) {
      var n = gn;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var i = e.memoizedProps, l = i.name;
              if (l != null && l !== "auto") {
                var u = n.get(l);
                if (u !== void 0) {
                  var d = wi(
                    i.default,
                    i.share
                  );
                  if (d !== "none" && (Oa(
                    e,
                    l,
                    d,
                    null,
                    !1
                  ) ? (d = e.stateNode, u.paired = d, d.paired = u, Pa(e, i.onShare)) : Wn(e.child, !1)), n.delete(l), n.size === 0) break;
                }
              }
            }
            kd(e);
          }
          e = e.sibling;
        }
    }
  }
  function Bd(e) {
    if (e.tag === 30) {
      var n = e.memoizedProps, i = Si(n, e.stateNode), l = gn !== null ? gn.get(i) : void 0, u = wi(
        n.default,
        l !== void 0 ? n.share : n.exit
      );
      u !== "none" && (Oa(e, i, u, null, !1) ? l !== void 0 ? (u = e.stateNode, l.paired = u, u.paired = l, gn.delete(i), Pa(e, n.onShare)) : Pa(e, n.onExit) : Wn(e.child, !1)), gn !== null && kd(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Bd(e), e = e.sibling;
    else
      gn !== null && kd(e);
  }
  function yv(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var n = e.memoizedProps, i = Si(n, e.stateNode);
        n = wi(n.default, n.update), e.flags &= -5, n !== "none" && Oa(
          e,
          i,
          n,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && yv(e);
      e = e.sibling;
    }
  }
  function Hd(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var n = e.stateNode;
            n.paired !== null && (n.paired = null, Wn(e.child, !1));
          }
          Hd(e);
        }
        e = e.sibling;
      }
  }
  function Os(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, Wn(e.child, !1), Hd(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Os(e), e = e.sibling;
    else Hd(e);
  }
  function bv(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? Wn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && bv(e), e = e.sibling;
  }
  function Pd(e, n, i, l, u, d, v) {
    for (var E = !1; n !== null; ) {
      if (n.tag === 5) {
        var I = n.stateNode;
        if (d !== null && Wt < d.length) {
          var G = d[Wt], X = xf(I);
          (G.view || X.view) && (E = !0);
          var ee;
          if (ee = (e.flags & 4) === 0)
            if (X.clip) ee = !0;
            else {
              ee = G.rect;
              var H = X.rect;
              ee = ee.y !== H.y || ee.x !== H.x || ee.height !== H.height || ee.width !== H.width;
            }
          ee && (e.flags |= 4), X.abs ? X = !G.abs : (G = G.rect, X = X.rect, X = G.height !== X.height || G.width !== X.width), X && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && vx(
          I,
          Wt === 0 ? i : i + "_" + Wt,
          u
        ), E && (e.flags & 4) !== 0 || (Jn === null && (Jn = []), Jn.push(
          I,
          Wt === 0 ? l : l + "_" + Wt,
          n.memoizedProps
        )), Wt++;
      } else (n.tag !== 22 || n.memoizedState === null) && (n.tag === 30 && v ? e.flags |= n.flags & 32 : Pd(
        e,
        n.child,
        i,
        l,
        u,
        d,
        v
      ) && (E = !0));
      n = n.sibling;
    }
    return E;
  }
  function Sv(e, n) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, l = e.stateNode, u = Si(i, l), d = wi(i.default, i.update), v;
        v = e.memoizedState, e.memoizedState = null, l = e;
        var E = e.child;
        Wt = 0, u = Pd(
          l,
          E,
          u,
          u,
          d,
          v,
          !1
        ), (e.flags & 4) !== 0 && u && Pa(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Sv(e);
      e = e.sibling;
    }
  }
  var Ot = !1, $e = !1, ei = !1, Ld = !1, wv = typeof WeakSet == "function" ? WeakSet : Set, Nt = null, ti = !1, Ql = !1, Ns = !1, Ud = !1;
  function D_(e, n, i) {
    if (e = e.containerInfo, pf = Ka, e = Rm(e), Eu(e)) {
      if ("selectionStart" in e)
        var l = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          l = (l = e.ownerDocument) && l.defaultView || window;
          var u = l.getSelection && l.getSelection();
          if (u && u.rangeCount !== 0) {
            l = u.anchorNode;
            var d = u.anchorOffset, v = u.focusNode;
            u = u.focusOffset;
            try {
              l.nodeType, v.nodeType;
            } catch {
              l = null;
              break e;
            }
            var E = 0, I = -1, G = -1, X = 0, ee = 0, H = e, Y = null;
            t: for (; ; ) {
              for (var de; H !== l || d !== 0 && H.nodeType !== 3 || (I = E + d), H !== v || u !== 0 && H.nodeType !== 3 || (G = E + u), H.nodeType === 3 && (E += H.nodeValue.length), (de = H.firstChild) !== null; )
                Y = H, H = de;
              for (; ; ) {
                if (H === e) break t;
                if (Y === l && ++X === d && (I = E), Y === v && ++ee === u && (G = E), (de = H.nextSibling) !== null) break;
                H = Y, Y = H.parentNode;
              }
              H = de;
            }
            l = I === -1 || G === -1 ? null : { start: I, end: G };
          } else l = null;
        }
      l = l || { start: 0, end: 0 };
    } else l = null;
    for (gf = { focusedElem: e, selectionRange: l }, Ka = !1, i = (i & 335544064) === i, Nt = n, n = i ? 9270 : 1024; Nt !== null; ) {
      if (e = Nt, i && (l = e.deletions, l !== null))
        for (d = 0; d < l.length; d++)
          i && Bd(l[d]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && hv(e), Is(i);
      else {
        if (e.tag === 22) {
          if (l = e.alternate, e.memoizedState !== null) {
            l !== null && l.memoizedState === null && i && Bd(l), Is(i);
            continue;
          } else if (l !== null && l.memoizedState !== null) {
            i && hv(e), Is(i);
            continue;
          }
        }
        l = e.child, (e.subtreeFlags & n) !== 0 && l !== null ? (l.return = e, Nt = l) : (i && yv(e), Is(i));
      }
    }
    gn = null;
  }
  function Is(e) {
    for (; Nt !== null; ) {
      var n = Nt, i = e, l = n.alternate, u = n.flags;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((u & 1024) !== 0 && l !== null) {
            i = void 0, u = l.memoizedProps, l = l.memoizedState;
            var d = n.stateNode;
            try {
              var v = Yr(
                n.type,
                u
              );
              i = d.getSnapshotBeforeUpdate(
                v,
                l
              ), d.__reactInternalSnapshotBeforeUpdate = i;
            } catch (E) {
              Xe(n, n.return, E);
            }
          }
          break;
        case 3:
          if ((u & 1024) !== 0) {
            if (l = n.stateNode.containerInfo, i = l.nodeType, i === 9)
              Sf(l);
            else if (i === 1)
              switch (l.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Sf(l);
                  break;
                default:
                  l.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          i && l !== null && (i = Si(
            l.memoizedProps,
            l.stateNode
          ), u = n.memoizedProps, u = wi(u.default, u.update), u !== "none" && Oa(
            l,
            i,
            u,
            l.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((u & 1024) !== 0) throw Error(o(163));
      }
      if (l = n.sibling, l !== null) {
        l.return = n.return, Nt = l;
        break;
      }
      Nt = n.return;
    }
  }
  function _v(e, n, i) {
    var l = i.flags;
    switch (i.tag) {
      case 0:
      case 11:
      case 15:
        ni(e, i), l & 4 && Xl(5, i);
        break;
      case 1:
        if (ni(e, i), l & 4)
          if (e = i.stateNode, n === null)
            try {
              e.componentDidMount();
            } catch (v) {
              Xe(i, i.return, v);
            }
          else {
            var u = Yr(
              i.type,
              n.memoizedProps
            );
            n = n.memoizedState;
            try {
              e.componentDidUpdate(
                u,
                n,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (v) {
              Xe(
                i,
                i.return,
                v
              );
            }
          }
        l & 64 && dv(i), l & 512 && Zn(i, i.return);
        break;
      case 3:
        if (ni(e, i), l & 64 && (e = i.updateQueue, e !== null)) {
          if (n = null, i.child !== null)
            switch (i.child.tag) {
              case 27:
              case 5:
                n = i.child.stateNode;
                break;
              case 1:
                n = i.child.stateNode;
            }
          try {
            eh(e, n);
          } catch (v) {
            Xe(i, i.return, v);
          }
        }
        break;
      case 27:
        n === null && l & 4 && mv(i);
      case 26:
      case 5:
        ni(e, i), n === null && l & 4 && Od(i), l & 512 && Zn(i, i.return);
        break;
      case 12:
        ni(e, i);
        break;
      case 31:
        ni(e, i), l & 4 && Ev(e, i);
        break;
      case 13:
        ni(e, i), l & 4 && Dv(e, i), l & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = L_.bind(
          null,
          i
        ), S1(e, i))));
        break;
      case 22:
        if (l = i.memoizedState !== null || Ot, !l) {
          var d = n !== null && n.memoizedState !== null || $e;
          n = Ot, u = $e, Ot = l, ($e = d) && !u ? (l = 2, (i.subtreeFlags & 8772) !== 0 && (l |= 1), Un(
            e,
            i,
            l
          )) : ni(e, i), Ot = n, $e = u;
        }
        break;
      case 30:
        ni(e, i), l & 512 && Zn(i, i.return);
        break;
      case 7:
        l & 512 && Zn(i, i.return);
      default:
        ni(e, i);
    }
  }
  function Gd(e, n) {
    for (e = e.child; e !== null; )
      Cv(e, n), e = e.sibling;
  }
  function Cv(e, n) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var i = e.stateNode;
          if (n) {
            var l = i.style;
            typeof l.setProperty == "function" ? l.setProperty("display", "none", "important") : l.display = "none";
          } else {
            var u = e.stateNode, d = e.memoizedProps.style, v = d != null && d.hasOwnProperty("display") ? d.display : null;
            u.style.display = v == null || typeof v == "boolean" ? "" : ("" + v).trim();
          }
        } catch (I) {
          Xe(e, e.return, I);
        }
        Fd(e, n);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = n ? "" : e.memoizedProps, Ge = !0;
        } catch (I) {
          Xe(e, e.return, I);
        }
        break;
      case 18:
        try {
          var E = e.stateNode;
          n ? hx(E, !0) : hx(e.stateNode, !1);
        } catch (I) {
          Xe(e, e.return, I);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && Gd(e, n);
        break;
      default:
        Gd(e, n);
    }
  }
  function Fd(e, n) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, l = n;
          switch (i.tag) {
            case 4:
              Cv(i, l);
              break e;
            case 22:
              i.memoizedState === null && Fd(i, l);
              break e;
            default:
              Fd(i, l);
          }
        }
        e = e.sibling;
      }
  }
  function jv(e) {
    var n = e.alternate;
    n !== null && (e.alternate = null, jv(n)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (n = e.stateNode, n !== null && Ho(n)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var lt = null, en = !1;
  function Pn(e, n, i) {
    for (i = i.child; i !== null; )
      Rv(e, n, i), i = i.sibling;
  }
  function Rv(e, n, i) {
    if (cn && typeof cn.onCommitFiberUnmount == "function")
      try {
        cn.onCommitFiberUnmount(yl, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        $e || Ht(i, n), Pn(
          e,
          n,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !$e && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        $e || Ht(i, n), Kl(i);
        var l = lt, u = en;
        ur(i.type) && (lt = i.stateNode, en = !1), Pn(
          e,
          n,
          i
        ), Tx(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), lt = l, en = u;
        break;
      case 5:
        $e || Ht(i, n), Kl(i);
      case 6:
        if (i.tag === 6 && Kl(i), l = lt, u = en, lt = null, Pn(
          e,
          n,
          i
        ), lt = l, en = u, lt !== null)
          if (en)
            try {
              (lt.nodeType === 9 ? lt.body : lt.nodeName === "HTML" ? lt.ownerDocument.body : lt).removeChild(i.stateNode), Ge = !0;
            } catch (d) {
              Xe(
                i,
                n,
                d
              );
            }
          else
            try {
              lt.removeChild(i.stateNode), Ge = !0;
            } catch (d) {
              Xe(
                i,
                n,
                d
              );
            }
        break;
      case 18:
        lt !== null && (en ? (e = lt, mx(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), Qa(e)) : mx(lt, i.stateNode));
        break;
      case 4:
        l = lt, u = en, lt = i.stateNode.containerInfo, en = !0, Pn(
          e,
          n,
          i
        ), lt = l, en = u;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        ir(2, i, n), $e || ir(4, i, n), Pn(
          e,
          n,
          i
        );
        break;
      case 1:
        $e || (Ht(i, n), l = i.stateNode, typeof l.componentWillUnmount == "function" && fv(
          i,
          n,
          l
        )), Pn(
          e,
          n,
          i
        );
        break;
      case 21:
        Pn(
          e,
          n,
          i
        );
        break;
      case 22:
        $e = (l = $e) || i.memoizedState !== null, Pn(
          e,
          n,
          i
        ), $e = l;
        break;
      case 30:
        Ht(i, n), Pn(
          e,
          n,
          i
        );
        break;
      case 7:
        $e || Ht(i, n), Pn(
          e,
          n,
          i
        );
        break;
      default:
        Pn(
          e,
          n,
          i
        );
    }
  }
  function Ev(e, n) {
    if (n.memoizedState === null && (e = n.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Qa(e);
      } catch (i) {
        Xe(n, n.return, i);
      }
    }
  }
  function Dv(e, n) {
    if (n.memoizedState === null && (e = n.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Qa(e);
      } catch (i) {
        Xe(n, n.return, i);
      }
  }
  function A_(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var n = e.stateNode;
        return n === null && (n = e.stateNode = new wv()), n;
      case 22:
        return e = e.stateNode, n = e._retryCache, n === null && (n = e._retryCache = new wv()), n;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function Ms(e, n) {
    var i = A_(e);
    n.forEach(function(l) {
      if (!i.has(l)) {
        i.add(l);
        var u = U_.bind(null, e, l);
        l.then(u, u);
      }
    });
  }
  function Xt(e, n, i) {
    var l = n.deletions;
    if (l !== null)
      for (var u = 0; u < l.length; u++) {
        var d = l[u], v = e, E = n, I = E;
        e: for (; I !== null; ) {
          switch (I.tag) {
            case 27:
              if (ur(I.type)) {
                lt = I.stateNode, en = !1;
                break e;
              }
              break;
            case 5:
              lt = I.stateNode, en = !1;
              break e;
            case 3:
            case 4:
              lt = I.stateNode.containerInfo, en = !0;
              break e;
          }
          I = I.return;
        }
        if (lt === null) throw Error(o(160));
        Rv(v, E, d), lt = null, en = !1, v = d.alternate, v !== null && (v.return = null), d.return = null;
      }
    if (n.subtreeFlags & 13886)
      for (n = n.child; n !== null; )
        Av(n, e, i), n = n.sibling;
  }
  var Ln = null;
  function Av(e, n, i) {
    var l = e.alternate, u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (u & 4 && (l = e.updateQueue, l = l !== null ? l.events : null, l !== null))
          for (var d = 0; d < l.length; d++) {
            var v = l[d];
            v.ref.impl = v.nextImpl;
          }
        Xt(n, e, i), Kt(e), u & 4 && (ir(3, e, e.return), Xl(3, e), ir(5, e, e.return));
        break;
      case 1:
        Xt(n, e, i), Kt(e), u & 512 && ($e || l === null || Ht(l, l.return)), u & 64 && Ot && (e = e.updateQueue, e !== null && (n = e.callbacks, n !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? n : i.concat(n))));
        break;
      case 26:
        if (d = Ln, Xt(n, e, i), Kt(e), u & 512 && ($e || l === null || Ht(l, l.return)), u & 4)
          if (u = l !== null ? l.memoizedState : null, i = e.memoizedState, l === null)
            if (i === null)
              if (e.stateNode === null)
                if (Ot)
                  e.stateNode = fx(
                    e.type,
                    e.memoizedProps,
                    n.containerInfo,
                    e
                  );
                else {
                  e: {
                    n = e.type, i = e.memoizedProps, u = d.ownerDocument || d;
                    t: switch (n) {
                      case "title":
                        l = u.getElementsByTagName("title")[0], (!l || l[wl] || l[Mt] || l.namespaceURI === "http://www.w3.org/2000/svg" || l.hasAttribute("itemprop")) && (l = u.createElement(n), u.head.insertBefore(
                          l,
                          u.querySelector("head > title")
                        )), Pt(l, n, i), l[Mt] = e, At(l), n = l;
                        break e;
                      case "link":
                        if (d = kx(
                          "link",
                          "href",
                          u
                        ).get(n + (i.href || ""))) {
                          for (v = 0; v < d.length; v++)
                            if (l = d[v], l.getAttribute("href") === (i.href == null || i.href === "" ? null : i.href) && l.getAttribute("rel") === (i.rel == null ? null : i.rel) && l.getAttribute("title") === (i.title == null ? null : i.title) && l.getAttribute("crossorigin") === (i.crossOrigin == null ? null : i.crossOrigin)) {
                              d.splice(v, 1);
                              break t;
                            }
                        }
                        l = u.createElement(n), Pt(l, n, i), u.head.appendChild(l);
                        break;
                      case "meta":
                        if (d = kx(
                          "meta",
                          "content",
                          u
                        ).get(n + (i.content || ""))) {
                          for (v = 0; v < d.length; v++)
                            if (l = d[v], l.getAttribute("content") === (i.content == null ? null : "" + i.content) && l.getAttribute("name") === (i.name == null ? null : i.name) && l.getAttribute("property") === (i.property == null ? null : i.property) && l.getAttribute("http-equiv") === (i.httpEquiv == null ? null : i.httpEquiv) && l.getAttribute("charset") === (i.charSet == null ? null : i.charSet)) {
                              d.splice(v, 1);
                              break t;
                            }
                        }
                        l = u.createElement(n), Pt(l, n, i), u.head.appendChild(l);
                        break;
                      default:
                        throw Error(o(468, n));
                    }
                    l[Mt] = e, At(l), n = l;
                  }
                  e.stateNode = n;
                }
              else
                Ot || Df(d, e.type, e.stateNode);
            else
              e.stateNode = zx(
                d,
                i,
                e.memoizedProps
              );
          else
            u !== i ? (u === null ? (n = l.stateNode, n === null || $e || n.parentNode.removeChild(n)) : u.count--, i === null ? Ot || Df(d, e.type, e.stateNode) : zx(d, i, e.memoizedProps)) : i === null && e.stateNode !== null && Nd(
              e,
              e.memoizedProps,
              l.memoizedProps
            );
        break;
      case 27:
        Xt(n, e, i), Kt(e), u & 512 && ($e || l === null || Ht(l, l.return)), l !== null && u & 4 && Nd(
          e,
          e.memoizedProps,
          l.memoizedProps
        );
        break;
      case 5:
        if (d = ei, ei = !1, Xt(n, e, i), ei = d, Kt(e), u & 512 && ($e || l === null || Ht(l, l.return)), e.flags & 32) {
          n = e.stateNode;
          try {
            pa(n, ""), Ge = !0;
          } catch (X) {
            Xe(e, e.return, X);
          }
        }
        u & 4 && e.stateNode != null && (n = e.memoizedProps, Nd(
          e,
          n,
          l !== null ? l.memoizedProps : n
        )), u & 1024 && (Ld = !0);
        break;
      case 6:
        if (Xt(n, e, i), Kt(e), u & 4) {
          if (e.stateNode === null)
            throw Error(o(162));
          n = e.memoizedProps, i = e.stateNode;
          try {
            i.nodeValue = n, Ge = !0;
          } catch (X) {
            Xe(e, e.return, X);
          }
        }
        break;
      case 3:
        if (Ge = !1, Ks = null, d = Ln, Ln = ao(n.containerInfo), Xt(n, e, i), Ln = d, Kt(e), u & 4 && l !== null && l.memoizedState.isDehydrated)
          try {
            Qa(n.containerInfo);
          } catch (X) {
            Xe(e, e.return, X);
          }
        Ld && (Ld = !1, Tv(e)), Ge = !1;
        break;
      case 4:
        u = ei, ei = Ot, l = Qg(), d = Ln, Ln = ao(
          e.stateNode.containerInfo
        ), Xt(n, e, i), Kt(e), Ln = d, Ge && Ql && (Ns = !0), Ge = l, ei = u;
        break;
      case 12:
        Xt(n, e, i), Kt(e);
        break;
      case 31:
        Xt(n, e, i), Kt(e), u & 4 && (n = e.updateQueue, n !== null && (e.updateQueue = null, Ms(e, n)));
        break;
      case 13:
        Xt(n, e, i), Kt(e), e.child.flags & 8192 && e.memoizedState !== null != (l !== null && l.memoizedState !== null) && (Bs = sn()), u & 4 && (n = e.updateQueue, n !== null && (e.updateQueue = null, Ms(e, n)));
        break;
      case 22:
        d = e.memoizedState !== null, v = l !== null && l.memoizedState !== null;
        var E = Ot, I = $e, G = ei;
        Ot = E || d, ei = G || d, $e = I || v, Xt(n, e, i), $e = I, ei = G, Ot = E, Kt(e), u & 8192 && (n = e.stateNode, n._visibility = d ? n._visibility & -2 : n._visibility | 1, !d || l === null || v || Ot || $e || (n = v || $e, i = Ot, l = $e, Ot = d || Ot, $e = n, rr(e, 2), Ot = i, $e = l), !d && ei || Gd(e, d)), u & 4 && (n = e.updateQueue, n !== null && (i = n.retryQueue, i !== null && (n.retryQueue = null, Ms(e, i))));
        break;
      case 19:
        Xt(n, e, i), Kt(e), u & 4 && (n = e.updateQueue, n !== null && (e.updateQueue = null, Ms(e, n)));
        break;
      case 30:
        u & 512 && ($e || l === null || Ht(l, l.return)), u = Qg(), d = Ql, v = (i & 335544064) === i, E = e.memoizedProps, Ql = v && wi(
          E.default,
          E.update
        ) !== "none", Xt(n, e, i), Kt(e), v && l !== null && Ge && (e.flags |= 4), Ql = d, Ge = u;
        break;
      case 21:
        break;
      case 7:
        u & 512 && ($e || l === null || Ht(l, l.return)), l && l.stateNode !== null && (l.stateNode._fragmentFiber = e);
      default:
        Xt(n, e, i), Kt(e);
    }
  }
  function Kt(e) {
    var n = e.flags;
    if (n & 2) {
      try {
        for (var i, l = e.return; l !== null; ) {
          if (gv(l)) {
            i = l;
            break;
          }
          l = l.return;
        }
        l = null;
        for (var u = e.return; u !== null; ) {
          if (Td(u)) {
            var d = u.stateNode;
            l === null ? l = [d] : l.push(d);
          }
          if (Ad(u)) break;
          u = u.return;
        }
        var v = l;
        if (i == null) throw Error(o(160));
        switch (i.tag) {
          case 27:
            var E = i.stateNode, I = Id(e);
            Ds(
              e,
              I,
              E,
              v
            );
            break;
          case 5:
            var G = i.stateNode;
            i.flags & 32 && (pa(G, ""), i.flags &= -33);
            var X = Id(e);
            Ds(
              e,
              X,
              G,
              v
            );
            break;
          case 3:
          case 4:
            var ee = i.stateNode.containerInfo, H = Id(e);
            Md(
              e,
              H,
              ee,
              v
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (Y) {
        Xe(e, e.return, Y);
      }
      e.flags &= -3;
    }
    n & 4096 && (e.flags &= -4097);
  }
  function Tv(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var n = e;
        Tv(n), n.tag === 5 && n.flags & 1024 && (n = n.stateNode, Ka = !0, n.reset(), Ka = !1), e = e.sibling;
      }
  }
  function Na(e, n) {
    if (n.subtreeFlags & 9270)
      for (n = n.child; n !== null; )
        Ov(n, e), n = n.sibling;
    else Sv(n);
  }
  function Ov(e, n) {
    var i = e.alternate;
    if (i === null) zd(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Ud = ti = !1, vv(), Na(n, e), !ti && !Ns) {
            if (e = Jn, e !== null)
              for (var l = 0; l < e.length; l += 3) {
                i = e[l];
                var u = e[l + 1];
                xx(i, e[l + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + u + ")"
                  }
                );
              }
            e = n.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), e.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), Ud = !0;
          }
          Jn = null;
          break;
        case 5:
          Na(n, e);
          break;
        case 4:
          l = ti, ti = !1, Na(n, e), ti && (Ns = !0), ti = l;
          break;
        case 22:
          e.memoizedState === null && (i.memoizedState !== null ? zd(e, !1) : Na(n, e));
          break;
        case 30:
          l = ti, u = vv(), ti = !1, Na(n, e), ti && (e.flags |= 4);
          var d = e.memoizedProps, v = e.stateNode;
          n = Si(d, v), v = Si(i.memoizedProps, v);
          var E = wi(d.default, d.update);
          E === "none" ? n = !1 : (d = i.memoizedState, i.memoizedState = null, i = e.child, Wt = 0, n = Pd(
            e,
            i,
            n,
            v,
            E,
            d,
            !0
          ), Wt !== (d === null ? 0 : d.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && n ? (Pa(
            e,
            e.memoizedProps.onUpdate
          ), Jn = u) : u !== null && (u.push.apply(u, Jn), Jn = u), ti = (e.flags & 32) !== 0 ? !0 : l;
          break;
        default:
          Na(n, e);
      }
  }
  function ni(e, n) {
    if (n.subtreeFlags & 8772)
      for (n = n.child; n !== null; )
        _v(e, n.alternate, n), n = n.sibling;
  }
  function rr(e, n) {
    for (e = e.child; e !== null; ) {
      var i = e, l = n;
      switch (i.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          ir(4, i, i.return), rr(
            i,
            l
          );
          break;
        case 1:
          Ht(i, i.return);
          var u = i.stateNode;
          typeof u.componentWillUnmount == "function" && fv(
            i,
            i.return,
            u
          ), rr(
            i,
            l
          );
          break;
        case 27:
          (l & 2) !== 0 && Tx(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          Ht(i, i.return), i.tag !== 5 && i.tag !== 27 || Kl(i), rr(
            i,
            l
          );
          break;
        case 6:
          Kl(i);
          break;
        case 26:
          Ht(i, i.return), u = i.stateNode, i.memoizedState !== null || u === null || $e || u.parentNode.removeChild(u), rr(
            i,
            l
          );
          break;
        case 22:
          i.memoizedState === null && rr(
            i,
            l
          );
          break;
        case 30:
          Ht(i, i.return), rr(
            i,
            l
          );
          break;
        case 7:
          Ht(i, i.return);
        default:
          rr(
            i,
            l
          );
      }
      e = e.sibling;
    }
  }
  function Un(e, n, i) {
    for (i = (n.subtreeFlags & 8772) !== 0 ? i : i & -2, n = n.child; n !== null; ) {
      var l = n.alternate, u = e, d = n, v = d.flags, E = (i & 1) !== 0;
      switch (d.tag) {
        case 0:
        case 11:
        case 15:
          Un(
            u,
            d,
            i
          ), Xl(4, d);
          break;
        case 1:
          if (Un(
            u,
            d,
            i
          ), l = d, u = l.stateNode, typeof u.componentDidMount == "function")
            try {
              u.componentDidMount();
            } catch (X) {
              Xe(l, l.return, X);
            }
          if (l = d, u = l.updateQueue, u !== null) {
            var I = l.stateNode;
            try {
              var G = u.shared.hiddenCallbacks;
              if (G !== null)
                for (u.shared.hiddenCallbacks = null, u = 0; u < G.length; u++)
                  Wm(G[u], I);
            } catch (X) {
              Xe(l, l.return, X);
            }
          }
          E && v & 64 && dv(d), Zn(d, d.return);
          break;
        case 27:
          (i & 2) !== 0 && mv(d);
        case 5:
          d.tag !== 5 && d.tag !== 27 || pv(d), Un(
            u,
            d,
            i
          ), E && l === null && v & 4 && Od(d), Zn(d, d.return);
          break;
        case 6:
          pv(d);
          break;
        case 26:
          I = d.stateNode, d.memoizedState !== null || I === null || Ot || Df(
            ao(I.ownerDocument),
            d.type,
            I
          ), Un(
            u,
            d,
            i
          ), E && l === null && v & 4 && Od(d), Zn(d, d.return);
          break;
        case 12:
          Un(
            u,
            d,
            i
          );
          break;
        case 31:
          Un(
            u,
            d,
            i
          ), E && v & 4 && Ev(u, d);
          break;
        case 13:
          Un(
            u,
            d,
            i
          ), E && v & 4 && Dv(u, d);
          break;
        case 22:
          d.memoizedState === null && Un(
            u,
            d,
            i
          ), Zn(d, d.return);
          break;
        case 30:
          Un(
            u,
            d,
            i
          ), Zn(d, d.return);
          break;
        case 7:
          Zn(d, d.return);
        default:
          Un(
            u,
            d,
            i
          );
      }
      n = n.sibling;
    }
  }
  function Vd(e, n) {
    var i = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), e = null, n.memoizedState !== null && n.memoizedState.cachePool !== null && (e = n.memoizedState.cachePool.pool), e !== i && (e != null && e.refCount++, i != null && zl(i));
  }
  function qd(e, n) {
    e = null, n.alternate !== null && (e = n.alternate.memoizedState.cache), n = n.memoizedState.cache, n !== e && (n.refCount++, e != null && zl(e));
  }
  function Tn(e, n, i, l) {
    var u = (i & 335544064) === i;
    if (n.subtreeFlags & (u ? 10262 : 10256))
      for (n = n.child; n !== null; )
        Nv(
          e,
          n,
          i,
          l
        ), n = n.sibling;
    else u && bv(n);
  }
  function Nv(e, n, i, l) {
    var u = (i & 335544064) === i;
    u && n.alternate === null && n.return !== null && n.return.alternate !== null && Os(n);
    var d = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        Tn(
          e,
          n,
          i,
          l
        ), d & 2048 && Xl(9, n);
        break;
      case 1:
        Tn(
          e,
          n,
          i,
          l
        );
        break;
      case 3:
        Tn(
          e,
          n,
          i,
          l
        ), u && Ud && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), d & 2048 && (d = null, n.alternate !== null && (d = n.alternate.memoizedState.cache), n = n.memoizedState.cache, n !== d && (n.refCount++, d != null && zl(d)));
        break;
      case 12:
        if (d & 2048) {
          Tn(
            e,
            n,
            i,
            l
          ), d = n.stateNode;
          try {
            var v = n.memoizedProps, E = v.id, I = v.onPostCommit;
            typeof I == "function" && I(
              E,
              n.alternate === null ? "mount" : "update",
              d.passiveEffectDuration,
              -0
            );
          } catch (G) {
            Xe(n, n.return, G);
          }
        } else
          Tn(
            e,
            n,
            i,
            l
          );
        break;
      case 31:
        Tn(
          e,
          n,
          i,
          l
        );
        break;
      case 13:
        Tn(
          e,
          n,
          i,
          l
        );
        break;
      case 23:
        break;
      case 22:
        v = n.stateNode, E = n.alternate, n.memoizedState !== null ? (u && E !== null && E.memoizedState === null && Os(E), v._visibility & 2 ? Tn(
          e,
          n,
          i,
          l
        ) : Zl(
          e,
          n
        )) : (u && E !== null && E.memoizedState !== null && Os(n), v._visibility & 2 ? Tn(
          e,
          n,
          i,
          l
        ) : (v._visibility |= 2, Ia(
          e,
          n,
          i,
          l,
          (n.subtreeFlags & 10256) !== 0 || !1
        ))), d & 2048 && Vd(E, n);
        break;
      case 24:
        Tn(
          e,
          n,
          i,
          l
        ), d & 2048 && qd(n.alternate, n);
        break;
      case 30:
        u && (d = n.alternate, d !== null && (Wn(d.child, !0), Wn(n.child, !0))), Tn(
          e,
          n,
          i,
          l
        );
        break;
      default:
        Tn(
          e,
          n,
          i,
          l
        );
    }
  }
  function Ia(e, n, i, l, u) {
    for (u = u && ((n.subtreeFlags & 10256) !== 0 || !1), n = n.child; n !== null; ) {
      var d = e, v = n, E = i, I = l, G = v.flags;
      switch (v.tag) {
        case 0:
        case 11:
        case 15:
          Ia(
            d,
            v,
            E,
            I,
            u
          ), Xl(8, v);
          break;
        case 23:
          break;
        case 22:
          var X = v.stateNode;
          v.memoizedState !== null ? X._visibility & 2 ? Ia(
            d,
            v,
            E,
            I,
            u
          ) : Zl(
            d,
            v
          ) : (X._visibility |= 2, Ia(
            d,
            v,
            E,
            I,
            u
          )), u && G & 2048 && Vd(
            v.alternate,
            v
          );
          break;
        case 24:
          Ia(
            d,
            v,
            E,
            I,
            u
          ), u && G & 2048 && qd(v.alternate, v);
          break;
        default:
          Ia(
            d,
            v,
            E,
            I,
            u
          );
      }
      n = n.sibling;
    }
  }
  function Zl(e, n) {
    if (n.subtreeFlags & 10256)
      for (n = n.child; n !== null; ) {
        var i = e, l = n, u = l.flags;
        switch (l.tag) {
          case 22:
            Zl(i, l), u & 2048 && Vd(
              l.alternate,
              l
            );
            break;
          case 24:
            Zl(i, l), u & 2048 && qd(l.alternate, l);
            break;
          default:
            Zl(i, l);
        }
        n = n.sibling;
      }
  }
  var Xr = 8192;
  function Kr(e, n, i) {
    if (e.subtreeFlags & Xr)
      for (e = e.child; e !== null; )
        Iv(
          e,
          n,
          i
        ), e = e.sibling;
  }
  function Iv(e, n, i) {
    switch (e.tag) {
      case 26:
        Kr(
          e,
          n,
          i
        ), e.flags & Xr && (e.memoizedState !== null ? z1(
          i,
          Ln,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (n & 335544128) === n && Lx(i, e)));
        break;
      case 5:
        Kr(
          e,
          n,
          i
        ), e.flags & Xr && (e = e.stateNode, (n & 335544128) === n && Lx(i, e));
        break;
      case 3:
      case 4:
        var l = Ln;
        Ln = ao(e.stateNode.containerInfo), Kr(
          e,
          n,
          i
        ), Ln = l;
        break;
      case 22:
        e.memoizedState === null && (l = e.alternate, l !== null && l.memoizedState !== null ? (l = Xr, Xr = 16777216, Kr(
          e,
          n,
          i
        ), Xr = l) : Kr(
          e,
          n,
          i
        ));
        break;
      case 30:
        if ((e.flags & Xr) !== 0 && (l = e.memoizedProps.name, l != null && l !== "auto")) {
          var u = e.stateNode;
          u.paired = null, gn === null && (gn = /* @__PURE__ */ new Map()), gn.set(l, u);
        }
        Kr(
          e,
          n,
          i
        );
        break;
      default:
        Kr(
          e,
          n,
          i
        );
    }
  }
  function Mv(e) {
    var n = e.alternate;
    if (n !== null && (e = n.child, e !== null)) {
      n.child = null;
      do
        n = e.sibling, e.sibling = null, e = n;
      while (e !== null);
    }
  }
  function Jl(e) {
    var n = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (n !== null)
        for (var i = 0; i < n.length; i++) {
          var l = n[i];
          Nt = l, kv(
            l,
            e
          );
        }
      Mv(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        zv(e), e = e.sibling;
  }
  function zv(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Jl(e), e.flags & 2048 && ir(9, e, e.return);
        break;
      case 3:
        Jl(e);
        break;
      case 12:
        Jl(e);
        break;
      case 22:
        var n = e.stateNode;
        e.memoizedState !== null && n._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (n._visibility &= -3, zs(e)) : Jl(e);
        break;
      default:
        Jl(e);
    }
  }
  function zs(e) {
    var n = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (n !== null)
        for (var i = 0; i < n.length; i++) {
          var l = n[i];
          Nt = l, kv(
            l,
            e
          );
        }
      Mv(e);
    }
    for (e = e.child; e !== null; ) {
      switch (n = e, n.tag) {
        case 0:
        case 11:
        case 15:
          ir(8, n, n.return), zs(n);
          break;
        case 22:
          i = n.stateNode, i._visibility & 2 && (i._visibility &= -3, zs(n));
          break;
        default:
          zs(n);
      }
      e = e.sibling;
    }
  }
  function kv(e, n) {
    for (; Nt !== null; ) {
      var i = Nt;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          ir(8, i, n);
          break;
        case 23:
        case 22:
          if (i.memoizedState !== null && i.memoizedState.cachePool !== null) {
            var l = i.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          zl(i.memoizedState.cache);
      }
      if (l = i.child, l !== null) l.return = i, Nt = l;
      else
        e: for (i = e; Nt !== null; ) {
          l = Nt;
          var u = l.sibling, d = l.return;
          if (jv(l), l === i) {
            Nt = null;
            break e;
          }
          if (u !== null) {
            u.return = d, Nt = u;
            break e;
          }
          Nt = d;
        }
    }
  }
  var T_ = {
    getCacheForType: function(e) {
      var n = zt(bt), i = n.data.get(e);
      return i === void 0 && (i = e(), n.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return zt(bt).controller.signal;
    }
  }, O_ = typeof WeakMap == "function" ? WeakMap : Map, Ve = 0, et = null, Be = null, Pe = 0, Ye = 0, mn = null, ar = !1, Ma = !1, $d = !1, Oi = 0, pt = 0, lr = 0, Qr = 0, ks = 0, hn = 0, za = 0, Wl = null, tn = null, Yd = !1, Bs = 0, Bv = 0, Hs = 1 / 0, Ps = null, or = null, ct = 0, Gn = null, Zr = null, ii = 0, Xd = 0, Kd = null, Hv = null, ka = null, Ba = null, Ha = null, eo = 0, Ls = null;
  function vn() {
    return (Ve & 2) !== 0 && Pe !== 0 ? Pe & -Pe : ce.T !== null ? lf() : Ug();
  }
  function Pv() {
    if (hn === 0)
      if ((Pe & 536870912) === 0 || Me) {
        var e = Mo;
        Mo <<= 1, (Mo & 3932160) === 0 && (Mo = 262144), hn = e;
      } else hn = 536870912;
    return e = kt.current, e !== null && (e.flags |= 32), hn;
  }
  function Pa(e, n) {
    if (n != null) {
      var i = e.stateNode, l = i.ref;
      l === null && (l = i.ref = yx(
        Si(e.memoizedProps, i)
      )), Ba === null && (Ba = []), Ba.push(n.bind(null, l));
    }
  }
  function nn(e, n, i) {
    (e === et && (Ye === 2 || Ye === 9) || e.cancelPendingCommit !== null) && (La(e, 0), sr(
      e,
      Pe,
      hn,
      !1
    )), Sl(e, i), ((Ve & 2) === 0 || e !== et) && (e === et && ((Ve & 2) === 0 && (Qr |= i), pt === 4 && sr(
      e,
      Pe,
      hn,
      !1
    )), ri(e));
  }
  function Lv(e, n, i) {
    if ((Ve & 6) !== 0) throw Error(o(327));
    var l = !i && (n & 127) === 0 && (n & e.expiredLanes) === 0 || bl(e, n), u = l ? M_(e, n) : Zd(e, n, !0), d = l;
    do {
      if (u === 0) {
        Ma && !l && sr(e, n, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, d && !N_(i)) {
          u = Zd(e, n, !1), d = !1;
          continue;
        }
        if (u === 2) {
          if (d = n, e.errorRecoveryDisabledLanes & d)
            var v = 0;
          else
            v = e.pendingLanes & -536870913, v = v !== 0 ? v : v & 536870912 ? 536870912 : 0;
          if (v !== 0) {
            n = v;
            e: {
              var E = e;
              u = Wl;
              var I = E.current.memoizedState.isDehydrated;
              if (I && (La(E, v).flags |= 256), v = Zd(
                E,
                v,
                !1
              ), v !== 2 && v !== 6) {
                if ($d && !I) {
                  E.errorRecoveryDisabledLanes |= d, Qr |= d, u = 4;
                  break e;
                }
                d = tn, tn = u, d !== null && (tn === null ? tn = d : tn.push.apply(
                  tn,
                  d
                ));
              }
              u = v;
            }
            if (d = !1, u !== 2) continue;
          }
        }
        if (u === 1) {
          La(e, 0), sr(e, n, 0, !0);
          break;
        }
        e: {
          switch (l = e, d = u, d) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((n & 4194048) !== n && (n & 62914560) !== n)
                break;
            case 6:
              sr(
                l,
                n,
                hn,
                !ar
              );
              break e;
            case 2:
              tn = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((n & 62914560) === n && (u = Bs + 300 - sn(), 10 < u)) {
            if (sr(
              l,
              n,
              hn,
              !ar
            ), ko(l, 0, !0) !== 0) break e;
            ii = n, l.timeoutHandle = vf(
              Uv.bind(
                null,
                l,
                i,
                tn,
                Ps,
                Yd,
                n,
                hn,
                Qr,
                za,
                ar,
                d,
                "Throttled",
                -0,
                0
              ),
              u
            );
            break e;
          }
          Uv(
            l,
            i,
            tn,
            Ps,
            Yd,
            n,
            hn,
            Qr,
            za,
            ar,
            d,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    ri(e);
  }
  function Uv(e, n, i, l, u, d, v, E, I, G, X, ee, H, Y) {
    e.timeoutHandle = -1;
    var de = n.subtreeFlags, ye = (d & 335544064) === d;
    if (ee = null, (ye || de & 8192 || (de & 16785408) === 16785408) && (ee = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Xn
    }, gn = null, Iv(
      n,
      d,
      ee
    ), ye && (de = ee, ye = e.containerInfo, ye = (ye.nodeType === 9 ? ye : ye.ownerDocument).__reactViewTransition, ye != null && (de.count++, de.waitingForViewTransition = !0, de = so.bind(de), ye.finished.then(de, de))), de = (d & 62914560) === d ? Bs - sn() : (d & 4194048) === d ? Bv - sn() : 0, de = k1(
      ee,
      de
    ), de !== null)) {
      ii = d, e.cancelPendingCommit = de(
        Kv.bind(
          null,
          e,
          n,
          d,
          i,
          l,
          u,
          v,
          E,
          I,
          G,
          X,
          ee,
          null,
          H,
          Y
        )
      ), sr(e, d, v, !G);
      return;
    }
    Kv(
      e,
      n,
      d,
      i,
      l,
      u,
      v,
      E,
      I,
      G,
      X,
      ee
    );
  }
  function N_(e) {
    for (var n = e; ; ) {
      var i = n.tag;
      if ((i === 0 || i === 11 || i === 15) && n.flags & 16384 && (i = n.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var l = 0; l < i.length; l++) {
          var u = i[l], d = u.getSnapshot;
          u = u.value;
          try {
            if (!fn(d(), u)) return !1;
          } catch {
            return !1;
          }
        }
      if (i = n.child, n.subtreeFlags & 16384 && i !== null)
        i.return = n, n = i;
      else {
        if (n === e) break;
        for (; n.sibling === null; ) {
          if (n.return === null || n.return === e) return !0;
          n = n.return;
        }
        n.sibling.return = n.return, n = n.sibling;
      }
    }
    return !0;
  }
  function sr(e, n, i, l) {
    n = kg(e, n), n &= ~ks, n &= ~Qr, e.suspendedLanes |= n, e.pingedLanes &= ~n, l && (e.warmLanes |= n), l = e.expirationTimes;
    for (var u = n; 0 < u; ) {
      var d = 31 - un(u), v = 1 << d;
      l[d] = -1, u &= ~v;
    }
    i !== 0 && Hg(e, i, n);
  }
  function Us() {
    return (Ve & 6) === 0 ? (to(0), !1) : !0;
  }
  function Qd() {
    if (Be !== null) {
      if (Ye === 0)
        var e = Be.return;
      else
        e = Be, ji = Hr = null, rd(e), Ra = null, Hl = 0, e = Be;
      for (; e !== null; )
        uv(e.alternate, e), e = e.return;
      Be = null;
    }
  }
  function La(e, n) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, n1(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), ii = 0, Qd(), et = e, Be = i = _i(e.current, null), Pe = n, Ye = 0, mn = null, ar = !1, Ma = bl(e, n), $d = !1, za = hn = ks = Qr = lr = pt = 0, tn = Wl = null, Yd = !1, Oi = kg(e, n), Ko(), i;
  }
  function Gv(e, n) {
    Te = null, ce.H = bs, n === ja || n === ls ? (n = Km(), Ye = 3) : n === qu ? (n = Km(), Ye = 4) : Ye = n === yd ? 8 : n !== null && typeof n == "object" && typeof n.then == "function" ? 6 : 1, mn = n, Be === null && (pt = 1, Ss(
      e,
      Rn(n, e.current)
    ));
  }
  function Fv() {
    var e = kt.current;
    return e === null ? !0 : (Pe & 4194048) === Pe ? Ft === null : (Pe & 62914560) === Pe || (Pe & 536870912) !== 0 ? e === Ft : !1;
  }
  function Vv() {
    var e = ce.H;
    return ce.H = bs, e === null ? bs : e;
  }
  function qv() {
    var e = ce.A;
    return ce.A = T_, e;
  }
  function Gs() {
    pt = 4, ar || (Pe & 4194048) !== Pe && kt.current !== null || (Ma = !0), (lr & 134217727) === 0 && (Qr & 134217727) === 0 || et === null || sr(
      et,
      Pe,
      hn,
      !1
    );
  }
  function Zd(e, n, i) {
    var l = Ve;
    Ve |= 2;
    var u = Vv(), d = qv();
    (et !== e || Pe !== n) && (Ps = null, La(e, n)), n = !1;
    var v = pt;
    e: do
      try {
        if (Ye !== 0 && Be !== null) {
          var E = Be, I = mn;
          switch (Ye) {
            case 8:
              Qd(), v = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              kt.current === null && (n = !0);
              var G = Ye;
              if (Ye = 0, mn = null, Ua(e, E, I, G), i && Ma) {
                v = 0;
                break e;
              }
              break;
            default:
              G = Ye, Ye = 0, mn = null, Ua(e, E, I, G);
          }
        }
        I_(), v = pt;
        break;
      } catch (X) {
        Gv(e, X);
      }
    while (!0);
    return n && e.shellSuspendCounter++, ji = Hr = null, Ve = l, ce.H = u, ce.A = d, Be === null && (et = null, Pe = 0, Ko()), v;
  }
  function I_() {
    for (; Be !== null; ) $v(Be);
  }
  function M_(e, n) {
    var i = Ve;
    Ve |= 2;
    var l = Vv(), u = qv();
    et !== e || Pe !== n ? (Ps = null, Hs = sn() + 500, La(e, n)) : Ma = bl(
      e,
      n
    );
    e: do
      try {
        if (Ye !== 0 && Be !== null) {
          n = Be;
          var d = mn;
          t: switch (Ye) {
            case 1:
              Ye = 0, mn = null, Ua(e, n, d, 1);
              break;
            case 2:
            case 9:
              if (Ym(d)) {
                Ye = 0, mn = null, Yv(n);
                break;
              }
              n = function() {
                Ye !== 2 && Ye !== 9 || et !== e || (Ye = 7), ri(e);
              }, d.then(n, n);
              break e;
            case 3:
              Ye = 7;
              break e;
            case 4:
              Ye = 5;
              break e;
            case 7:
              Ym(d) ? (Ye = 0, mn = null, Yv(n)) : (Ye = 0, mn = null, Ua(e, n, d, 7));
              break;
            case 5:
              var v = null;
              switch (Be.tag) {
                case 26:
                  v = Be.memoizedState;
                case 5:
                case 27:
                  var E = Be;
                  if (v ? Hx(v) : E.stateNode.complete) {
                    Ye = 0, mn = null;
                    var I = E.sibling;
                    if (I !== null) Be = I;
                    else {
                      var G = E.return;
                      G !== null ? (Be = G, Fs(G)) : Be = null;
                    }
                    break t;
                  }
              }
              Ye = 0, mn = null, Ua(e, n, d, 5);
              break;
            case 6:
              Ye = 0, mn = null, Ua(e, n, d, 6);
              break;
            case 8:
              Qd(), pt = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        z_();
        break;
      } catch (X) {
        Gv(e, X);
      }
    while (!0);
    return ji = Hr = null, ce.H = l, ce.A = u, Ve = i, Be !== null ? 0 : (et = null, Pe = 0, Ko(), pt);
  }
  function z_() {
    for (; Be !== null && !JS(); )
      $v(Be);
  }
  function $v(e) {
    var n = sv(e.alternate, e, Oi);
    e.memoizedProps = e.pendingProps, n === null ? Fs(e) : Be = n;
  }
  function Yv(e) {
    var n = e, i = n.alternate;
    switch (n.tag) {
      case 15:
      case 0:
        n = tv(
          i,
          n,
          n.pendingProps,
          n.type,
          void 0,
          Pe
        );
        break;
      case 11:
        n = tv(
          i,
          n,
          n.pendingProps,
          n.type.render,
          n.ref,
          Pe
        );
        break;
      case 5:
        rd(n);
        var l = n;
        l === Tt && (Me ? (ts(l), l.tag === 5 && l.stateNode != null && (nt = l.stateNode)) : (ts(l), Me = !0));
      default:
        uv(i, n), n = Be = km(n, Oi), n = sv(i, n, Oi);
    }
    e.memoizedProps = e.pendingProps, n === null ? Fs(e) : Be = n;
  }
  function Ua(e, n, i, l) {
    ji = Hr = null, rd(n), Ra = null, Hl = 0;
    var u = n.return;
    try {
      if (w_(
        e,
        u,
        n,
        i,
        Pe
      )) {
        pt = 1, Ss(
          e,
          Rn(i, e.current)
        ), Be = null;
        return;
      }
    } catch (d) {
      if (u !== null) throw Be = u, d;
      pt = 1, Ss(
        e,
        Rn(i, e.current)
      ), Be = null;
      return;
    }
    n.flags & 32768 ? (Me || l === 1 ? e = !0 : Ma || (Pe & 536870912) !== 0 ? e = !1 : (ar = e = !0, (l === 2 || l === 9 || l === 3 || l === 6) && (l = kt.current, l !== null && l.tag === 13 && (l.flags |= 16384))), Xv(n, e)) : Fs(n);
  }
  function Fs(e) {
    var n = e;
    do {
      if ((n.flags & 32768) !== 0) {
        Xv(
          n,
          ar
        );
        return;
      }
      e = n.return;
      var i = R_(
        n.alternate,
        n,
        Oi
      );
      if (i !== null) {
        Be = i;
        return;
      }
      if (n = n.sibling, n !== null) {
        Be = n;
        return;
      }
      Be = n = e;
    } while (n !== null);
    pt === 0 && (pt = 5);
  }
  function Xv(e, n) {
    do {
      var i = E_(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, Be = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !n && (e = e.sibling, e !== null)) {
        Be = e;
        return;
      }
      Be = e = i;
    } while (e !== null);
    pt = 6, Be = null;
  }
  function Kv(e, n, i, l, u, d, v, E, I, G, X, ee) {
    e.cancelPendingCommit = null;
    do
      Vs();
    while (ct !== 0);
    if ((Ve & 6) !== 0) throw Error(o(327));
    if (n !== null) {
      if (n === e.current) throw Error(o(177));
      e === et && (Be = et = null, Pe = 0), Zr = n, Gn = e, ii = i, Kd = u, Hv = l, k_(
        e,
        n,
        i,
        v,
        E,
        I,
        ee
      );
    }
  }
  function k_(e, n, i, l, u, d, v) {
    var E = n.lanes | n.childLanes;
    if (Xd = E, E |= Nu, sw(
      e,
      i,
      E,
      l,
      u,
      d
    ), Ba = null, (i & 335544064) === i ? (Ha = u_(e), l = 10262) : (Ha = null, l = 10256), (n.subtreeFlags & l) !== 0 || (n.flags & l) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, G_(No, function() {
      return tf(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), As = !1, l = (n.flags & 13878) !== 0, (n.subtreeFlags & 13878) !== 0 || l) {
      l = ce.T, ce.T = null, u = me.p, me.p = 2, d = Ve, Ve |= 4;
      try {
        D_(e, n, i);
      } finally {
        Ve = d, me.p = u, ce.T = l;
      }
    }
    ct = 1, As ? ka = s1(
      v,
      e.containerInfo,
      Ha,
      Jd,
      Wd,
      H_,
      ef,
      tf,
      B_
    ) : (Jd(), Wd(), ef());
  }
  function B_(e) {
    if (ct !== 0) {
      var n = Gn.onRecoverableError;
      n(e, { componentStack: null });
    }
  }
  function H_() {
    ct === 3 && (ct = 0, Ov(Zr, Gn), ct = 4);
  }
  function Jd() {
    if (ct === 1) {
      ct = 0;
      var e = Gn, n = Zr, i = ii, l = (n.flags & 13878) !== 0;
      if ((n.subtreeFlags & 13878) !== 0 || l) {
        l = ce.T, ce.T = null;
        var u = me.p;
        me.p = 2;
        var d = Ve;
        Ve |= 4;
        try {
          Ql = Ns = !1, Av(n, e, i), i = gf;
          var v = Rm(e.containerInfo), E = i.focusedElem, I = i.selectionRange;
          if (v !== E && E && E.ownerDocument && jm(
            E.ownerDocument.documentElement,
            E
          )) {
            if (I !== null && Eu(E)) {
              var G = I.start, X = I.end;
              if (X === void 0 && (X = G), "selectionStart" in E)
                E.selectionStart = G, E.selectionEnd = Math.min(
                  X,
                  E.value.length
                );
              else {
                var ee = E.ownerDocument || document, H = ee && ee.defaultView || window;
                if (H.getSelection) {
                  var Y = H.getSelection(), de = E.textContent.length, ye = Math.min(I.start, de), Oe = I.end === void 0 ? ye : Math.min(I.end, de);
                  !Y.extend && ye > Oe && (v = Oe, Oe = ye, ye = v);
                  var U = Cm(
                    E,
                    ye
                  ), B = Cm(
                    E,
                    Oe
                  );
                  if (U && B && (Y.rangeCount !== 1 || Y.anchorNode !== U.node || Y.anchorOffset !== U.offset || Y.focusNode !== B.node || Y.focusOffset !== B.offset)) {
                    var F = ee.createRange();
                    F.setStart(U.node, U.offset), Y.removeAllRanges(), ye > Oe ? (Y.addRange(F), Y.extend(B.node, B.offset)) : (F.setEnd(B.node, B.offset), Y.addRange(F));
                  }
                }
              }
            }
            for (ee = [], Y = E; Y = Y.parentNode; )
              Y.nodeType === 1 && ee.push({
                element: Y,
                left: Y.scrollLeft,
                top: Y.scrollTop
              });
            for (typeof E.focus == "function" && E.focus(), E = 0; E < ee.length; E++) {
              var W = ee[E];
              W.element.scrollLeft = W.left, W.element.scrollTop = W.top;
            }
          }
          Ka = !!pf, gf = pf = null;
        } finally {
          Ve = d, me.p = u, ce.T = l;
        }
      }
      e.current = n, ct = 2;
    }
  }
  function Wd() {
    if (ct === 2) {
      ct = 0;
      var e = Gn, n = Zr, i = (n.flags & 8772) !== 0;
      if ((n.subtreeFlags & 8772) !== 0 || i) {
        i = ce.T, ce.T = null;
        var l = me.p;
        me.p = 2;
        var u = Ve;
        Ve |= 4;
        try {
          _v(e, n.alternate, n);
        } finally {
          Ve = u, me.p = l, ce.T = i;
        }
      }
      ct = 3;
    }
  }
  function ef() {
    if (ct === 4 || ct === 3) {
      ct = 0;
      var e = ka;
      ka = null, WS();
      var n = Gn, i = Zr, l = ii, u = Hv, d = (l & 335544064) === l ? 10262 : 10256;
      if ((i.subtreeFlags & d) !== 0 || (i.flags & d) !== 0 ? ct = 5 : (ct = 0, Zr = Gn = null, Qv(n, n.pendingLanes)), d = n.pendingLanes, d === 0 && (or = null), cu(l), i = i.stateNode, cn && typeof cn.onCommitFiberRoot == "function")
        try {
          cn.onCommitFiberRoot(
            yl,
            i,
            void 0,
            (i.current.flags & 128) === 128
          );
        } catch {
        }
      if (u !== null) {
        i = ce.T, d = me.p, me.p = 2, ce.T = null;
        try {
          for (var v = n.onRecoverableError, E = 0; E < u.length; E++) {
            var I = u[E];
            v(I.value, {
              componentStack: I.stack
            });
          }
        } finally {
          ce.T = i, me.p = d;
        }
      }
      if (u = Ba, v = Ha, Ha = null, u !== null && (Ba = null, v === null && (v = []), e !== null))
        for (I = 0; I < u.length; I++)
          i = (0, u[I])(
            v
          ), i !== void 0 && e.finished.finally(i);
      (ii & 3) !== 0 && Vs(), ri(n), d = n.pendingLanes, (l & 261930) !== 0 && (d & 42) !== 0 ? n === Ls ? eo++ : (eo = 0, Ls = n) : (eo = 0, Ls = null), to(0);
    }
  }
  function Qv(e, n) {
    (e.pooledCacheLanes &= n) === 0 && (n = e.pooledCache, n != null && (e.pooledCache = null, zl(n)));
  }
  function Vs() {
    return ka !== null && (ka.skipTransition(), ka = null), Jd(), Wd(), ef(), tf();
  }
  function tf() {
    if (ct !== 5) return !1;
    var e = Gn, n = Xd;
    Xd = 0;
    var i = cu(ii), l = ce.T, u = me.p;
    try {
      me.p = 32 > i ? 32 : i, ce.T = null, i = Kd, Kd = null;
      var d = Gn, v = ii;
      if (ct = 0, Zr = Gn = null, ii = 0, (Ve & 6) !== 0) throw Error(o(331));
      var E = Ve;
      if (Ve |= 4, zv(d.current), Nv(
        d,
        d.current,
        v,
        i
      ), Ve = E, to(0, !1), cn && typeof cn.onPostCommitFiberRoot == "function")
        try {
          cn.onPostCommitFiberRoot(yl, d);
        } catch {
        }
      return !0;
    } finally {
      me.p = u, ce.T = l, Qv(e, n);
    }
  }
  function Zv(e, n, i) {
    n = Rn(i, n), n = xd(e.stateNode, n, 2), e = Wi(e, n, 2), e !== null && (Sl(e, 2), ri(e));
  }
  function Xe(e, n, i) {
    if (e.tag === 3)
      Zv(e, e, i);
    else
      for (; n !== null; ) {
        if (n.tag === 3) {
          Zv(
            n,
            e,
            i
          );
          break;
        } else if (n.tag === 1) {
          var l = n.stateNode;
          if (typeof n.type.getDerivedStateFromError == "function" || typeof l.componentDidCatch == "function" && (or === null || !or.has(l))) {
            e = Rn(i, e), i = Yh(2), l = Wi(n, i, 2), l !== null && (Xh(
              i,
              l,
              n,
              e
            ), Sl(l, 2), ri(l));
            break;
          }
        }
        n = n.return;
      }
  }
  function nf(e, n, i) {
    var l = e.pingCache;
    if (l === null) {
      l = e.pingCache = new O_();
      var u = /* @__PURE__ */ new Set();
      l.set(n, u);
    } else
      u = l.get(n), u === void 0 && (u = /* @__PURE__ */ new Set(), l.set(n, u));
    u.has(i) || ($d = !0, u.add(i), e = P_.bind(null, e, n, i), n.then(e, e));
  }
  function P_(e, n, i) {
    var l = e.pingCache;
    l !== null && l.delete(n), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, et === e && (Pe & i) === i && ((pt === 4 || pt === 3 && (Pe & 62914560) === Pe && 300 > sn() - Bs) && (Ve & 2) === 0 ? La(e, 0) : ks |= i, za === Pe && (za = 0)), ri(e);
  }
  function Jv(e, n) {
    n === 0 && (n = Bg()), e = zr(e, n), e !== null && (Sl(e, n), ri(e));
  }
  function L_(e) {
    var n = e.memoizedState, i = 0;
    n !== null && (i = n.retryLane), Jv(e, i);
  }
  function U_(e, n) {
    var i = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var l = e.stateNode, u = e.memoizedState;
        u !== null && (i = u.retryLane);
        break;
      case 19:
        l = e.stateNode;
        break;
      case 22:
        l = e.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    l !== null && l.delete(n), Jv(e, i);
  }
  function G_(e, n) {
    return au(e, n);
  }
  var Ga = null, Fa = null, rf = !1, qs = !1, af = !1, cr = 0;
  function ri(e) {
    e !== Fa && e.next === null && (Fa === null ? Ga = Fa = e : Fa = Fa.next = e), qs = !0, rf || (rf = !0, V_());
  }
  function to(e, n) {
    if (!af && qs) {
      af = !0;
      do
        for (var i = !1, l = Ga; l !== null; ) {
          if (e !== 0) {
            var u = l.pendingLanes;
            if (u === 0) var d = 0;
            else {
              var v = l.suspendedLanes, E = l.pingedLanes;
              d = (1 << 31 - un(42 | e) + 1) - 1, d &= u & ~(v & ~E), d = d & 201326741 ? d & 201326741 | 1 : d ? d | 2 : 0;
            }
            d !== 0 && (i = !0, nx(l, d));
          } else
            d = Pe, d = ko(
              l,
              l === et ? d : 0,
              l.cancelPendingCommit !== null || l.timeoutHandle !== -1
            ), (d & 3) === 0 || bl(l, d) || (i = !0, nx(l, d));
          l = l.next;
        }
      while (i);
      af = !1;
    }
  }
  function F_() {
    Wv();
  }
  function Wv() {
    qs = rf = !1;
    var e = 0;
    cr !== 0 && t1() && (e = cr);
    for (var n = sn(), i = null, l = Ga; l !== null; ) {
      var u = l.next, d = ex(l, n);
      d === 0 ? (l.next = null, i === null ? Ga = u : i.next = u, u === null && (Fa = i)) : (i = l, (e !== 0 || (d & 3) !== 0) && (qs = !0)), l = u;
    }
    ct !== 0 && ct !== 5 || to(e), cr !== 0 && (cr = 0);
  }
  function ex(e, n) {
    for (var i = e.suspendedLanes, l = e.pingedLanes, u = e.expirationTimes, d = e.pendingLanes & -62914561; 0 < d; ) {
      var v = 31 - un(d), E = 1 << v, I = u[v];
      I === -1 ? ((E & i) === 0 || (E & l) !== 0) && (u[v] = ow(E, n)) : I <= n && (e.expiredLanes |= E), d &= ~E;
    }
    if (n = et, i = Pe, i = ko(
      e,
      e === n ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l = e.callbackNode, i === 0 || e === n && (Ye === 2 || Ye === 9) || e.cancelPendingCommit !== null)
      return l !== null && l !== null && lu(l), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || bl(e, i)) {
      if (n = i & -i, n === e.callbackPriority) return n;
      switch (l !== null && lu(l), cu(i)) {
        case 2:
        case 8:
          i = Mg;
          break;
        case 32:
          i = No;
          break;
        case 268435456:
          i = zg;
          break;
        default:
          i = No;
      }
      return l = tx.bind(null, e), i = au(i, l), e.callbackPriority = n, e.callbackNode = i, n;
    }
    return l !== null && l !== null && lu(l), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function tx(e, n) {
    if (ct !== 0 && ct !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (Vs() && e.callbackNode !== i)
      return null;
    var l = Pe;
    return l = ko(
      e,
      e === et ? l : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l === 0 ? null : (Lv(e, l, n), ex(e, sn()), e.callbackNode != null && e.callbackNode === i ? tx.bind(null, e) : null);
  }
  function nx(e, n) {
    if (Vs()) return null;
    Lv(e, n, !0);
  }
  function V_() {
    i1(function() {
      (Ve & 6) !== 0 ? au(
        Ig,
        F_
      ) : Wv();
    });
  }
  function lf() {
    if (cr === 0) {
      var e = Ur;
      e === 0 && (e = Io, Io <<= 1, (Io & 261888) === 0 && (Io = 256)), cr = e;
    }
    return cr;
  }
  function ix(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Uo(e);
  }
  function q_(e, n, i, l, u) {
    if (n === "submit" && i && i.stateNode === u) {
      var d = ix(
        (u[Zt] || null).action
      ), v = l.submitter;
      v && (n = (n = v[Zt] || null) ? ix(n.formAction) : v.getAttribute("formAction"), n !== null && (d = n, v = null));
      var E = new qo(
        "action",
        "action",
        null,
        l,
        u
      );
      e.push({
        event: E,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (l.defaultPrevented) {
                if (cr !== 0) {
                  var I = new FormData(u, v);
                  pd(
                    i,
                    {
                      pending: !0,
                      data: I,
                      method: u.method,
                      action: d
                    },
                    null,
                    I
                  );
                }
              } else
                typeof d == "function" && (E.preventDefault(), I = new FormData(u, v), pd(
                  i,
                  {
                    pending: !0,
                    data: I,
                    method: u.method,
                    action: d
                  },
                  d,
                  I
                ));
            },
            currentTarget: u
          }
        ]
      });
    }
  }
  for (var of = 0; of < Ou.length; of++) {
    var sf = Ou[of], $_ = sf.toLowerCase(), Y_ = sf[0].toUpperCase() + sf.slice(1);
    Hn(
      $_,
      "on" + Y_
    );
  }
  Hn(Am, "onAnimationEnd"), Hn(Tm, "onAnimationIteration"), Hn(Om, "onAnimationStart"), Hn("dblclick", "onDoubleClick"), Hn("focusin", "onFocus"), Hn("focusout", "onBlur"), Hn(n_, "onTransitionRun"), Hn(i_, "onTransitionStart"), Hn(r_, "onTransitionCancel"), Hn(Nm, "onTransitionEnd"), da("onMouseEnter", ["mouseout", "mouseover"]), da("onMouseLeave", ["mouseout", "mouseover"]), da("onPointerEnter", ["pointerout", "pointerover"]), da("onPointerLeave", ["pointerout", "pointerover"]), Nr(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Nr(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Nr("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Nr(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Nr(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Nr(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var no = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), X_ = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(no)
  );
  function rx(e, n) {
    n = (n & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var l = e[i], u = l.event;
      l = l.listeners;
      e: {
        var d = void 0;
        if (n)
          for (var v = l.length - 1; 0 <= v; v--) {
            var E = l[v], I = E.instance, G = E.currentTarget;
            if (E = E.listener, I !== d && u.isPropagationStopped())
              break e;
            d = E, u.currentTarget = G;
            try {
              d(u);
            } catch (X) {
              Xo(X);
            }
            u.currentTarget = null, d = I;
          }
        else
          for (v = 0; v < l.length; v++) {
            if (E = l[v], I = E.instance, G = E.currentTarget, E = E.listener, I !== d && u.isPropagationStopped())
              break e;
            d = E, u.currentTarget = G;
            try {
              d(u);
            } catch (X) {
              Xo(X);
            }
            u.currentTarget = null, d = I;
          }
      }
    }
  }
  function He(e, n) {
    var i = n[Fg];
    i === void 0 && (i = n[Fg] = /* @__PURE__ */ new Set());
    var l = e + "__bubble";
    i.has(l) || (ax(n, e, 2, !1), i.add(l));
  }
  function cf(e, n, i) {
    var l = 0;
    n && (l |= 4), ax(
      i,
      e,
      l,
      n
    );
  }
  var $s = "_reactListening" + Math.random().toString(36).slice(2);
  function uf(e) {
    if (!e[$s]) {
      e[$s] = !0, $g.forEach(function(i) {
        i !== "selectionchange" && (X_.has(i) || cf(i, !1, e), cf(i, !0, e));
      });
      var n = e.nodeType === 9 ? e : e.ownerDocument;
      n === null || n[$s] || (n[$s] = !0, cf("selectionchange", !1, n));
    }
  }
  function ax(e, n, i, l) {
    switch (Xx(n)) {
      case 2:
        var u = L1;
        break;
      case 8:
        u = U1;
        break;
      default:
        u = Tf;
    }
    i = u.bind(
      null,
      n,
      i,
      e
    ), u = void 0, !vu || n !== "touchstart" && n !== "touchmove" && n !== "wheel" || (u = !0), l ? u !== void 0 ? e.addEventListener(n, i, {
      capture: !0,
      passive: u
    }) : e.addEventListener(n, i, !0) : u !== void 0 ? e.addEventListener(n, i, {
      passive: u
    }) : e.addEventListener(n, i, !1);
  }
  function df(e, n, i, l, u) {
    var d = l;
    if ((n & 1) === 0 && (n & 2) === 0 && l !== null)
      e: for (; ; ) {
        if (l === null) return;
        var v = l.tag;
        if (v === 3 || v === 4) {
          var E = l.stateNode.containerInfo;
          if (E === u) break;
          if (v === 4)
            for (v = l.return; v !== null; ) {
              var I = v.tag;
              if ((I === 3 || I === 4) && v.stateNode.containerInfo === u)
                return;
              v = v.return;
            }
          for (; E !== null; ) {
            if (v = Or(E), v === null) return;
            if (I = v.tag, I === 5 || I === 6 || I === 26 || I === 27) {
              l = d = v;
              continue e;
            }
            E = E.parentNode;
          }
        }
        l = l.return;
      }
    am(function() {
      var G = d, X = mu(i), ee = [];
      e: {
        var H = Im.get(e);
        if (H !== void 0) {
          var Y = qo, de = e;
          switch (e) {
            case "keypress":
              if (Fo(i) === 0) break e;
            case "keydown":
            case "keyup":
              Y = Nw;
              break;
            case "focusin":
              de = "focus", Y = Su;
              break;
            case "focusout":
              de = "blur", Y = Su;
              break;
            case "beforeblur":
            case "afterblur":
              Y = Su;
              break;
            case "click":
              if (i.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              Y = sm;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              Y = bw;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              Y = Bw;
              break;
            case Am:
            case Tm:
            case Om:
              Y = _w;
              break;
            case Nm:
              Y = Pw;
              break;
            case "scroll":
            case "scrollend":
              Y = xw;
              break;
            case "wheel":
              Y = Uw;
              break;
            case "copy":
            case "cut":
            case "paste":
              Y = jw;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              Y = um;
              break;
            case "submit":
              Y = zw;
              break;
            case "toggle":
            case "beforetoggle":
              Y = Fw;
          }
          var ye = (n & 4) !== 0, Oe = !ye && (e === "scroll" || e === "scrollend"), U = ye ? H !== null ? H + "Capture" : null : H;
          ye = [];
          for (var B = G, F; B !== null; ) {
            var W = B;
            if (F = W.stateNode, W = W.tag, W !== 5 && W !== 26 && W !== 27 || F === null || U === null || (W = Cl(B, U), W != null && ye.push(
              io(B, W, F)
            )), Oe) break;
            B = B.return;
          }
          0 < ye.length && (H = new Y(
            H,
            de,
            null,
            i,
            X
          ), ee.push({ event: H, listeners: ye }));
        }
      }
      if ((n & 7) === 0) {
        e: {
          if (Y = e === "mouseover" || e === "pointerover", H = e === "mouseout" || e === "pointerout", Y && i !== gu && (de = i.relatedTarget || i.fromElement) && (Or(de) || de[sa]))
            break e;
          (H || Y) && (de = X.window === X ? X : (Y = X.ownerDocument) ? Y.defaultView || Y.parentWindow : window, H ? (Y = i.relatedTarget || i.toElement, H = G, Y = Y ? Or(Y) : null, Y !== null && (Oe = f(Y), ye = Y.tag, Y !== Oe || ye !== 5 && ye !== 27 && ye !== 6) && (Y = null)) : (H = null, Y = G), H !== Y && (ye = sm, W = "onMouseLeave", U = "onMouseEnter", B = "mouse", (e === "pointerout" || e === "pointerover") && (ye = um, W = "onPointerLeave", U = "onPointerEnter", B = "pointer"), Oe = H == null ? de : _l(H), F = Y == null ? de : _l(Y), de = new ye(
            W,
            B + "leave",
            H,
            i,
            X
          ), de.target = Oe, de.relatedTarget = F, W = null, Or(X) === G && (ye = new ye(
            U,
            B + "enter",
            Y,
            i,
            X
          ), ye.target = F, ye.relatedTarget = Oe, W = ye), Oe = W, ye = H && Y ? N(
            H,
            Y,
            K_
          ) : null, H !== null && lx(
            ee,
            de,
            H,
            ye,
            !1
          ), Y !== null && Oe !== null && lx(
            ee,
            Oe,
            Y,
            ye,
            !0
          )));
        }
        e: {
          if (H = G ? _l(G) : window, Y = H.nodeName && H.nodeName.toLowerCase(), Y === "select" || Y === "input" && H.type === "file")
            var he = xm;
          else if (hm(H))
            if (ym)
              he = Ww;
            else {
              he = Zw;
              var Le = Qw;
            }
          else
            Y = H.nodeName, !Y || Y.toLowerCase() !== "input" || H.type !== "checkbox" && H.type !== "radio" ? G && pu(G.elementType) && (he = xm) : he = Jw;
          if (he && (he = he(e, G))) {
            vm(
              ee,
              he,
              i,
              X
            );
            break e;
          }
          Le && Le(e, H, G);
        }
        switch (Le = G ? _l(G) : window, e) {
          case "focusin":
            (hm(Le) || Le.contentEditable === "true") && (va = Le, Du = G, Nl = null);
            break;
          case "focusout":
            Nl = Du = va = null;
            break;
          case "mousedown":
            Au = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Au = !1, Em(ee, i, X);
            break;
          case "selectionchange":
            if (t_) break;
          case "keydown":
          case "keyup":
            Em(ee, i, X);
        }
        var be;
        if (_u)
          e: {
            switch (e) {
              case "compositionstart":
                var we = "onCompositionStart";
                break e;
              case "compositionend":
                we = "onCompositionEnd";
                break e;
              case "compositionupdate":
                we = "onCompositionUpdate";
                break e;
            }
            we = void 0;
          }
        else
          ha ? gm(e, i) && (we = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (we = "onCompositionStart");
        we && (dm && i.locale !== "ko" && (ha || we !== "onCompositionStart" ? we === "onCompositionEnd" && ha && (be = lm()) : (Vi = X, xu = "value" in Vi ? Vi.value : Vi.textContent, ha = !0)), Le = Ys(G, we), 0 < Le.length && (we = new cm(
          we,
          e,
          null,
          i,
          X
        ), ee.push({ event: we, listeners: Le }), be ? we.data = be : (be = mm(i), be !== null && (we.data = be)))), (be = qw ? $w(e, i) : Yw(e, i)) && (we = Ys(G, "onBeforeInput"), 0 < we.length && (Le = new cm(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          X
        ), ee.push({
          event: Le,
          listeners: we
        }), Le.data = be)), q_(
          ee,
          e,
          G,
          i,
          X
        );
      }
      rx(ee, n);
    });
  }
  function io(e, n, i) {
    return {
      instance: e,
      listener: n,
      currentTarget: i
    };
  }
  function Ys(e, n) {
    for (var i = n + "Capture", l = []; e !== null; ) {
      var u = e, d = u.stateNode;
      if (u = u.tag, u !== 5 && u !== 26 && u !== 27 || d === null || (u = Cl(e, i), u != null && l.unshift(
        io(e, u, d)
      ), u = Cl(e, n), u != null && l.push(
        io(e, u, d)
      )), e.tag === 3) return l;
      e = e.return;
    }
    return [];
  }
  function K_(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function lx(e, n, i, l, u) {
    for (var d = n._reactName, v = []; i !== null && i !== l; ) {
      var E = i, I = E.alternate, G = E.stateNode;
      if (E = E.tag, I !== null && I === l) break;
      E !== 5 && E !== 26 && E !== 27 || G === null || (I = G, u ? (G = Cl(i, d), G != null && v.unshift(
        io(i, G, I)
      )) : u || (G = Cl(i, d), G != null && v.push(
        io(i, G, I)
      ))), i = i.return;
    }
    v.length !== 0 && e.push({ event: n, listeners: v });
  }
  var Q_ = /\r\n?/g, Z_ = /\u0000|\uFFFD/g;
  function ox(e) {
    return (typeof e == "string" ? e : "" + e).replace(Q_, `
`).replace(Z_, "");
  }
  function sx(e, n) {
    return n = ox(n), ox(e) === n;
  }
  function Ke(e, n, i, l, u, d) {
    switch (i) {
      case "children":
        if (typeof l == "string")
          n === "body" || n === "textarea" && l === "" || pa(e, l);
        else if (typeof l == "number" || typeof l == "bigint")
          n !== "body" && pa(e, "" + l);
        else return;
        break;
      case "className":
        Lo(e, "class", l);
        break;
      case "tabIndex":
        Lo(e, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Lo(e, i, l);
        break;
      case "style":
        im(e, l, d);
        return;
      case "data":
        if (n !== "object") {
          Lo(e, "data", l);
          break;
        }
      case "src":
      case "href":
        if (l === "" && (n !== "a" || i !== "href")) {
          e.removeAttribute(i);
          break;
        }
        if (l == null || typeof l == "function" || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(i);
          break;
        }
        l = Uo(l), e.setAttribute(i, l);
        break;
      case "action":
      case "formAction":
        if (typeof l == "function") {
          e.setAttribute(
            i,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof d == "function" && (i === "formAction" ? (n !== "input" && Ke(e, n, "name", u.name, u, null), Ke(
            e,
            n,
            "formEncType",
            u.formEncType,
            u,
            null
          ), Ke(
            e,
            n,
            "formMethod",
            u.formMethod,
            u,
            null
          ), Ke(
            e,
            n,
            "formTarget",
            u.formTarget,
            u,
            null
          )) : (Ke(e, n, "encType", u.encType, u, null), Ke(e, n, "method", u.method, u, null), Ke(e, n, "target", u.target, u, null)));
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(i);
          break;
        }
        l = Uo(l), e.setAttribute(i, l);
        break;
      case "onClick":
        l != null && (e.onclick = Xn);
        return;
      case "onScroll":
        l != null && He("scroll", e);
        return;
      case "onScrollEnd":
        l != null && He("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(o(61));
          if (i = l.__html, i != null) {
            if (u.children != null) throw Error(o(60));
            (d != null ? d.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "multiple":
        e.multiple = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "muted":
        e.muted = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (l == null || typeof l == "function" || typeof l == "boolean" || typeof l == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        i = Uo(l), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          i
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(i, l) : e.removeAttribute(i);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        l && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(i, "") : e.removeAttribute(i);
        break;
      case "capture":
      case "download":
        l === !0 ? e.setAttribute(i, "") : l !== !1 && l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(i, l) : e.removeAttribute(i);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        l != null && typeof l != "function" && typeof l != "symbol" && !isNaN(l) && 1 <= l ? e.setAttribute(i, l) : e.removeAttribute(i);
        break;
      case "rowSpan":
      case "start":
        l == null || typeof l == "function" || typeof l == "symbol" || isNaN(l) ? e.removeAttribute(i) : e.setAttribute(i, l);
        break;
      case "popover":
        He("beforetoggle", e), He("toggle", e), Po(e, "popover", l);
        break;
      case "xlinkActuate":
        yi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          l
        );
        break;
      case "xlinkArcrole":
        yi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          l
        );
        break;
      case "xlinkRole":
        yi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          l
        );
        break;
      case "xlinkShow":
        yi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          l
        );
        break;
      case "xlinkTitle":
        yi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          l
        );
        break;
      case "xlinkType":
        yi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          l
        );
        break;
      case "xmlBase":
        yi(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          l
        );
        break;
      case "xmlLang":
        yi(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          l
        );
        break;
      case "xmlSpace":
        yi(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          l
        );
        break;
      case "is":
        Po(e, "is", l);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = hw.get(i) || i, Po(e, i, l);
        else return;
    }
    Ge = !0;
  }
  function ff(e, n, i, l, u, d) {
    switch (i) {
      case "style":
        im(e, l, d);
        return;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(o(61));
          if (i = l.__html, i != null) {
            if (u.children != null) throw Error(o(60));
            (d != null ? d.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "children":
        if (typeof l == "string") pa(e, l);
        else if (typeof l == "number" || typeof l == "bigint")
          pa(e, "" + l);
        else return;
        break;
      case "onScroll":
        l != null && He("scroll", e);
        return;
      case "onScrollEnd":
        l != null && He("scrollend", e);
        return;
      case "onClick":
        l != null && (e.onclick = Xn);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!Yg.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (u = i.endsWith("Capture"), d = i.slice(2, u ? i.length - 7 : void 0), n = e[Zt] || null, n = n != null ? n[i] : null, typeof n == "function" && e.removeEventListener(d, n, u), typeof l == "function")) {
              typeof n != "function" && n !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(d, l, u);
              break e;
            }
            Ge = !0, i in e ? e[i] = l : l === !0 ? e.setAttribute(i, "") : Po(e, i, l);
          }
        return;
    }
    Ge = !0;
  }
  function Pt(e, n, i) {
    switch (n) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        He("error", e), He("load", e);
        var l = !1, u = !1, d;
        for (d in i)
          if (i.hasOwnProperty(d)) {
            var v = i[d];
            if (v != null)
              switch (d) {
                case "src":
                  l = !0;
                  break;
                case "srcSet":
                  u = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, n));
                default:
                  Ke(e, n, d, v, i, null);
              }
          }
        u && Ke(e, n, "srcSet", i.srcSet, i, null), l && Ke(e, n, "src", i.src, i, null);
        return;
      case "input":
        He("invalid", e);
        var E = d = v = u = null, I = null, G = null;
        for (l in i)
          if (i.hasOwnProperty(l)) {
            var X = i[l];
            if (X != null)
              switch (l) {
                case "name":
                  u = X;
                  break;
                case "type":
                  v = X;
                  break;
                case "checked":
                  I = X;
                  break;
                case "defaultChecked":
                  G = X;
                  break;
                case "value":
                  d = X;
                  break;
                case "defaultValue":
                  E = X;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (X != null)
                    throw Error(o(137, n));
                  break;
                default:
                  Ke(e, n, l, X, i, null);
              }
          }
        Wg(
          e,
          d,
          E,
          I,
          G,
          v,
          u,
          !1
        );
        return;
      case "select":
        He("invalid", e), l = v = d = null;
        for (u in i)
          if (i.hasOwnProperty(u) && (E = i[u], E != null))
            switch (u) {
              case "value":
                d = E;
                break;
              case "defaultValue":
                v = E;
                break;
              case "multiple":
                l = E;
              default:
                Ke(e, n, u, E, i, null);
            }
        n = d, i = v, e.multiple = !!l, n != null ? fa(e, !!l, n, !1) : i != null && fa(e, !!l, i, !0);
        return;
      case "textarea":
        He("invalid", e), d = u = l = null;
        for (v in i)
          if (i.hasOwnProperty(v) && (E = i[v], E != null))
            switch (v) {
              case "value":
                l = E;
                break;
              case "defaultValue":
                u = E;
                break;
              case "children":
                d = E;
                break;
              case "dangerouslySetInnerHTML":
                if (E != null) throw Error(o(91));
                break;
              default:
                Ke(e, n, v, E, i, null);
            }
        tm(e, l, u, d);
        return;
      case "option":
        for (I in i)
          if (i.hasOwnProperty(I) && (l = i[I], l != null))
            switch (I) {
              case "selected":
                e.selected = l && typeof l != "function" && typeof l != "symbol";
                break;
              default:
                Ke(e, n, I, l, i, null);
            }
        return;
      case "dialog":
        He("beforetoggle", e), He("toggle", e), He("cancel", e), He("close", e);
        break;
      case "iframe":
      case "object":
        He("load", e);
        break;
      case "video":
      case "audio":
        for (l = 0; l < no.length; l++)
          He(no[l], e);
        break;
      case "image":
        He("error", e), He("load", e);
        break;
      case "details":
        He("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        He("error", e), He("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (G in i)
          if (i.hasOwnProperty(G) && (l = i[G], l != null))
            switch (G) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, n));
              default:
                Ke(e, n, G, l, i, null);
            }
        return;
      default:
        if (pu(n)) {
          for (X in i)
            i.hasOwnProperty(X) && (l = i[X], l !== void 0 && ff(
              e,
              n,
              X,
              l,
              i,
              void 0
            ));
          return;
        }
    }
    for (E in i)
      i.hasOwnProperty(E) && (l = i[E], l != null && Ke(e, n, E, l, i, null));
  }
  var J_ = {};
  function W_(e, n, i, l) {
    switch (n) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var u = null, d = null, v = null, E = null, I = null, G = null, X = null;
        for (Y in i) {
          var ee = i[Y];
          if (i.hasOwnProperty(Y) && ee != null)
            switch (Y) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                I = ee;
              default:
                l.hasOwnProperty(Y) || Ke(e, n, Y, null, l, ee);
            }
        }
        for (var H in l) {
          var Y = l[H];
          if (ee = i[H], l.hasOwnProperty(H) && (Y != null || ee != null))
            switch (H) {
              case "type":
                Y !== ee && (Ge = !0), d = Y;
                break;
              case "name":
                Y !== ee && (Ge = !0), u = Y;
                break;
              case "checked":
                Y !== ee && (Ge = !0), G = Y;
                break;
              case "defaultChecked":
                Y !== ee && (Ge = !0), X = Y;
                break;
              case "value":
                Y !== ee && (Ge = !0), v = Y;
                break;
              case "defaultValue":
                Y !== ee && (Ge = !0), E = Y;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (Y != null)
                  throw Error(o(137, n));
                break;
              default:
                Y !== ee && Ke(
                  e,
                  n,
                  H,
                  Y,
                  l,
                  ee
                );
            }
        }
        du(
          e,
          v,
          E,
          I,
          G,
          X,
          d,
          u
        );
        return;
      case "select":
        Y = v = E = H = null;
        for (d in i)
          if (I = i[d], i.hasOwnProperty(d) && I != null)
            switch (d) {
              case "value":
                break;
              case "multiple":
                Y = I;
              default:
                l.hasOwnProperty(d) || Ke(
                  e,
                  n,
                  d,
                  null,
                  l,
                  I
                );
            }
        for (u in l)
          if (d = l[u], I = i[u], l.hasOwnProperty(u) && (d != null || I != null))
            switch (u) {
              case "value":
                d !== I && (Ge = !0), H = d;
                break;
              case "defaultValue":
                d !== I && (Ge = !0), E = d;
                break;
              case "multiple":
                d !== I && (Ge = !0), v = d;
              default:
                d !== I && Ke(
                  e,
                  n,
                  u,
                  d,
                  l,
                  I
                );
            }
        n = E, i = v, l = Y, H != null ? fa(e, !!i, H, !1) : !!l != !!i && (n != null ? fa(e, !!i, n, !0) : fa(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        Y = H = null;
        for (E in i)
          if (u = i[E], i.hasOwnProperty(E) && u != null && !l.hasOwnProperty(E))
            switch (E) {
              case "value":
                break;
              case "children":
                break;
              default:
                Ke(e, n, E, null, l, u);
            }
        for (v in l)
          if (u = l[v], d = i[v], l.hasOwnProperty(v) && (u != null || d != null))
            switch (v) {
              case "value":
                u !== d && (Ge = !0), H = u;
                break;
              case "defaultValue":
                u !== d && (Ge = !0), Y = u;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (u != null) throw Error(o(91));
                break;
              default:
                u !== d && Ke(e, n, v, u, l, d);
            }
        em(e, H, Y);
        return;
      case "option":
        for (var de in i)
          if (H = i[de], i.hasOwnProperty(de) && H != null && !l.hasOwnProperty(de))
            switch (de) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Ke(
                  e,
                  n,
                  de,
                  null,
                  l,
                  H
                );
            }
        for (I in l)
          if (H = l[I], Y = i[I], l.hasOwnProperty(I) && H !== Y && (H != null || Y != null))
            switch (I) {
              case "selected":
                H !== Y && (Ge = !0), e.selected = H && typeof H != "function" && typeof H != "symbol";
                break;
              default:
                Ke(
                  e,
                  n,
                  I,
                  H,
                  l,
                  Y
                );
            }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var ye in i)
          H = i[ye], i.hasOwnProperty(ye) && H != null && !l.hasOwnProperty(ye) && Ke(e, n, ye, null, l, H);
        for (G in l)
          if (H = l[G], Y = i[G], l.hasOwnProperty(G) && H !== Y && (H != null || Y != null))
            switch (G) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (H != null)
                  throw Error(o(137, n));
                break;
              default:
                Ke(
                  e,
                  n,
                  G,
                  H,
                  l,
                  Y
                );
            }
        return;
      default:
        if (pu(n)) {
          for (var Oe in i)
            H = i[Oe], i.hasOwnProperty(Oe) && H !== void 0 && !l.hasOwnProperty(Oe) && ff(
              e,
              n,
              Oe,
              void 0,
              l,
              H
            );
          for (X in l)
            H = l[X], Y = i[X], !l.hasOwnProperty(X) || H === Y || H === void 0 && Y === void 0 || ff(
              e,
              n,
              X,
              H,
              l,
              Y
            );
          return;
        }
    }
    for (var U in i)
      H = i[U], i.hasOwnProperty(U) && H != null && !l.hasOwnProperty(U) && Ke(e, n, U, null, l, H);
    for (ee in l)
      H = l[ee], Y = i[ee], !l.hasOwnProperty(ee) || H === Y || H == null && Y == null || Ke(e, n, ee, H, l, Y);
  }
  function cx(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function e1() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, n = 0, i = performance.getEntriesByType("resource"), l = 0; l < i.length; l++) {
        var u = i[l], d = u.transferSize, v = u.initiatorType, E = u.duration;
        if (d && E && cx(v)) {
          for (v = 0, E = u.responseEnd, l += 1; l < i.length; l++) {
            var I = i[l], G = I.startTime;
            if (G > E) break;
            var X = I.transferSize, ee = I.initiatorType;
            X && cx(ee) && (I = I.responseEnd, v += X * (I < E ? 1 : (E - G) / (I - G)));
          }
          if (--l, n += 8 * (d + v) / (u.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return n / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var pf = null, gf = null;
  function ro(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function ux(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function dx(e, n) {
    if (e === 0)
      switch (n) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return e === 1 && n === "foreignObject" ? 0 : e;
  }
  function fx(e, n, i, l) {
    return i = ro(
      i
    ).createElement(e), i[Mt] = l, i[Zt] = n, Pt(i, e, n), At(i), i;
  }
  function mf(e, n) {
    return e === "textarea" || e === "noscript" || typeof n.children == "string" || typeof n.children == "number" || typeof n.children == "bigint" || typeof n.dangerouslySetInnerHTML == "object" && n.dangerouslySetInnerHTML !== null && n.dangerouslySetInnerHTML.__html != null;
  }
  var hf = null;
  function t1() {
    var e = window.event;
    return e && e.type === "popstate" ? e === hf ? !1 : (hf = e, !0) : (hf = null, !1);
  }
  var vf = typeof setTimeout == "function" ? setTimeout : void 0, n1 = typeof clearTimeout == "function" ? clearTimeout : void 0, px = typeof Promise == "function" ? Promise : void 0, gx = typeof requestAnimationFrame == "function" ? requestAnimationFrame : vf, i1 = typeof queueMicrotask == "function" ? queueMicrotask : typeof px < "u" ? function(e) {
    return px.resolve(null).then(e).catch(r1);
  } : vf;
  function r1(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function ur(e) {
    return e === "head";
  }
  function mx(e, n) {
    var i = n, l = 0;
    do {
      var u = i.nextSibling;
      if (e.removeChild(i), u && u.nodeType === 8)
        if (i = u.data, i === "/$" || i === "/&") {
          if (l === 0) {
            e.removeChild(u), Qa(n);
            return;
          }
          l--;
        } else if (i === "$" || i === "$?" || i === "$~" || i === "$!" || i === "&")
          l++;
        else if (i === "html")
          jf(
            e.ownerDocument.documentElement
          );
        else if (i === "head") {
          i = e.ownerDocument.head, jf(i);
          for (var d = i.firstChild; d; ) {
            var v = d.nextSibling, E = d.nodeName;
            d[wl] || E === "SCRIPT" || E === "STYLE" || E === "LINK" && d.rel.toLowerCase() === "stylesheet" || i.removeChild(d), d = v;
          }
        } else
          i === "body" && jf(e.ownerDocument.body);
      i = u;
    } while (i);
    Qa(n);
  }
  function hx(e, n) {
    var i = e;
    e = 0;
    do {
      var l = i.nextSibling;
      if (i.nodeType === 1 ? n ? (i._stashedDisplay = i.style.display, i.style.display = "none") : (i.style.display = i._stashedDisplay || "", i.getAttribute("style") === "" && i.removeAttribute("style")) : i.nodeType === 3 && (n ? (i._stashedText = i.nodeValue, i.nodeValue = "") : i.nodeValue = i._stashedText || ""), l && l.nodeType === 8)
        if (i = l.data, i === "/$") {
          if (e === 0) break;
          e--;
        } else
          i !== "$" && i !== "$?" && i !== "$~" && i !== "$!" || e++;
      i = l;
    } while (i);
  }
  function vx(e, n, i) {
    if (n = CSS.escape(n) !== n ? "r-" + btoa(n).replace(/=/g, "") : n, e.style.viewTransitionName = n, i != null && (e.style.viewTransitionClass = i), i = getComputedStyle(e), i.display === "inline") {
      if (n = e.getClientRects(), n.length === 1) var l = 1;
      else
        for (var u = l = 0; u < n.length; u++) {
          var d = n[u];
          0 < d.width && 0 < d.height && l++;
        }
      l === 1 && (e = e.style, e.display = n.length === 1 ? "inline-block" : "block", e.marginTop = "-" + i.paddingTop, e.marginBottom = "-" + i.paddingBottom);
    }
  }
  function xx(e, n) {
    e = e.style, n = n.style;
    var i = n != null ? n.hasOwnProperty("viewTransitionName") ? n.viewTransitionName : n.hasOwnProperty("view-transition-name") ? n["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = n != null ? n.hasOwnProperty("viewTransitionClass") ? n.viewTransitionClass : n.hasOwnProperty("view-transition-class") ? n["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (n == null ? e.display = e.margin = "" : (i = n.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = n.margin, i != null ? e.margin = i : (i = n.hasOwnProperty("marginTop") ? n.marginTop : n["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, n = n.hasOwnProperty("marginBottom") ? n.marginBottom : n["margin-bottom"], e.marginBottom = n == null || typeof n == "boolean" ? "" : n)));
  }
  function a1(e, n, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: n.position === "absolute" || n.position === "fixed",
      clip: n.clipPath !== "none" || n.overflow !== "visible" || n.filter !== "none" || n.mask !== "none" || n.mask !== "none" || n.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function xf(e) {
    var n = e.getBoundingClientRect(), i = getComputedStyle(e);
    return a1(n, i, e);
  }
  function l1(e) {
    return e.documentElement.clientHeight;
  }
  function o1(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function s1(e, n, i, l, u, d, v, E, I) {
    var G = n.nodeType === 9 ? n : n.ownerDocument;
    try {
      var X = G.startViewTransition({
        update: function() {
          var H = G.defaultView, Y = H.navigation && H.navigation.transition, de = G.fonts.status;
          l();
          var ye = [];
          if (de === "loaded" && (l1(G), G.fonts.status === "loading" && ye.push(G.fonts.ready)), de = ye.length, e !== null)
            for (var Oe = e.suspenseyImages, U = 0, B = 0; B < Oe.length; B++) {
              var F = Oe[B];
              if (!F.complete) {
                var W = F.getBoundingClientRect();
                if (0 < W.bottom && 0 < W.right && W.top < H.innerHeight && W.left < H.innerWidth) {
                  if (U += Px(F), U > Qs) {
                    ye.length = de;
                    break;
                  }
                  F = new Promise(
                    o1.bind(F)
                  ), ye.push(F);
                }
              }
            }
          if (0 < ye.length)
            return H = Promise.race([
              Promise.all(ye),
              new Promise(function(he) {
                return setTimeout(he, 500);
              })
            ]).then(u, u), (Y ? Promise.allSettled([Y.finished, H]) : H).then(d, d);
          if (u(), Y)
            return Y.finished.then(
              d,
              d
            );
          d();
        },
        types: i
      });
      G.__reactViewTransition = X;
      var ee = [];
      return X.ready.then(
        function() {
          for (var H = G.documentElement.getAnimations({
            subtree: !0
          }), Y = 0; Y < H.length; Y++) {
            var de = H[Y], ye = de.effect, Oe = ye.pseudoElement;
            if (Oe != null && Oe.startsWith("::view-transition")) {
              ee.push(de), de = ye.getKeyframes();
              for (var U = Oe = void 0, B = !0, F = 0; F < de.length; F++) {
                var W = de[F], he = W.width;
                if (Oe === void 0) Oe = he;
                else if (Oe !== he) {
                  B = !1;
                  break;
                }
                if (he = W.height, U === void 0) U = he;
                else if (U !== he) {
                  B = !1;
                  break;
                }
                delete W.width, delete W.height, W.transform === "none" && delete W.transform;
              }
              B && Oe !== void 0 && U !== void 0 && (ye.setKeyframes(de), B = getComputedStyle(
                ye.target,
                ye.pseudoElement
              ), B.width !== Oe || B.height !== U) && (B = de[0], B.width = Oe, B.height = U, B = de[de.length - 1], B.width = Oe, B.height = U, ye.setKeyframes(de));
            }
          }
          v();
        },
        function(H) {
          G.__reactViewTransition === X && (G.__reactViewTransition = null);
          try {
            if (typeof H == "object" && H !== null)
              switch (H.name) {
                case "InvalidStateError":
                  (H.message === "View transition was skipped because document visibility state is hidden." || H.message === "Skipping view transition because document visibility state has become hidden." || H.message === "Skipping view transition because viewport size changed." || H.message === "Transition was aborted because of invalid state") && (H = null);
              }
            H !== null && I(H);
          } finally {
            l(), u(), v();
          }
        }
      ), X.finished.finally(function() {
        for (var H = 0; H < ee.length; H++)
          ee[H].cancel();
        G.__reactViewTransition === X && (G.__reactViewTransition = null), E();
      }), X;
    } catch {
      return l(), u(), v(), null;
    }
  }
  function Jr(e, n) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + n + ")";
  }
  Jr.prototype.animate = function(e, n) {
    return n = typeof n == "number" ? { duration: n } : z({}, n), n.pseudoElement = this._selector, this._scope.animate(e, n);
  }, Jr.prototype.getAnimations = function() {
    for (var e = this._scope, n = this._selector, i = e.getAnimations({ subtree: !0 }), l = [], u = 0; u < i.length; u++) {
      var d = i[u].effect;
      d !== null && d.target === e && d.pseudoElement === n && l.push(i[u]);
    }
    return l;
  }, Jr.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function yx(e) {
    return {
      name: e,
      group: new Jr("group", e),
      imagePair: new Jr("image-pair", e),
      old: new Jr("old", e),
      new: new Jr("new", e)
    };
  }
  function xn(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  xn.prototype.addEventListener = function(e, n, i) {
    var l = null, u = null;
    if (!(i != null && typeof i != "boolean" && (l = i.signal || null, l !== null && l.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var d = this._eventListeners;
      if (Sx(d, e, n, i) === -1) {
        var v = this, E = n;
        i != null && typeof i != "boolean" && i.once === !0 && (E = function(I) {
          v.removeEventListener(
            e,
            n,
            i
          ), typeof n == "function" ? n.call(this, I) : n.handleEvent(I);
        }), l !== null && (u = v.removeEventListener.bind(
          v,
          e,
          n,
          i
        ), l.addEventListener("abort", u, { once: !0 }), u = l.removeEventListener.bind(l, "abort", u)), l = Va(i), d.push({
          type: e,
          listener: n,
          optionsOrUseCapture: i,
          attachedListener: E,
          cleanup: u
        }), x(
          this._fragmentFiber.child,
          !1,
          c1,
          e,
          E,
          l
        );
      }
      this._eventListeners = d;
    }
  };
  function c1(e, n, i, l) {
    return j(e).addEventListener(
      n,
      i,
      l
    ), !1;
  }
  xn.prototype.removeEventListener = function(e, n, i) {
    var l = this._eventListeners;
    if (l !== null && (n = Sx(
      l,
      e,
      n,
      i
    ), n !== -1)) {
      var u = l[n];
      i = u.attachedListener;
      var d = u.cleanup;
      u = Va(u.optionsOrUseCapture), x(
        this._fragmentFiber.child,
        !1,
        u1,
        e,
        i,
        u
      ), l.splice(n, 1), d !== null && d();
    }
  };
  function u1(e, n, i, l) {
    return j(e).removeEventListener(
      n,
      i,
      l
    ), !1;
  }
  function Va(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function bx(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Sx(e, n, i, l) {
    if (e.length === 0) return -1;
    l = bx(l);
    for (var u = 0; u < e.length; u++) {
      var d = e[u];
      if (d.type === n && d.listener === i && bx(d.optionsOrUseCapture) === l)
        return u;
    }
    return -1;
  }
  xn.prototype.dispatchEvent = function(e) {
    var n = w(
      this._fragmentFiber
    );
    if (n === null) return !0;
    n = j(n);
    var i = this._eventListeners;
    if (i !== null && 0 < i.length || !e.bubbles) {
      var l = n.nodeType === 9 ? n.createComment("") : document.createTextNode("");
      if (i)
        for (var u = 0; u < i.length; u++) {
          var d = i[u];
          l.addEventListener(
            d.type,
            d.attachedListener,
            Va(d.optionsOrUseCapture)
          );
        }
      if (n.appendChild(l), e = l.dispatchEvent(e), i)
        for (u = 0; u < i.length; u++)
          d = i[u], l.removeEventListener(
            d.type,
            d.attachedListener,
            Va(d.optionsOrUseCapture)
          );
      return n.removeChild(l), e;
    }
    return n.dispatchEvent(e);
  }, xn.prototype.focus = function(e) {
    x(
      this._fragmentFiber.child,
      !0,
      wx,
      e,
      void 0,
      void 0
    );
  };
  function wx(e, n) {
    return e.tag === 6 ? !1 : (e = j(e), w1(e, n));
  }
  xn.prototype.focusLast = function(e) {
    var n = [];
    x(
      this._fragmentFiber.child,
      !0,
      yf,
      n,
      void 0,
      void 0
    );
    for (var i = n.length - 1; 0 <= i && !wx(n[i], e); i--) ;
  };
  function yf(e, n) {
    return n.push(e), !1;
  }
  xn.prototype.blur = function() {
    var e = w(
      this._fragmentFiber
    );
    e !== null && (e = j(e), e = ro(e).activeElement, e !== null && x(
      this._fragmentFiber.child,
      !1,
      d1,
      e,
      void 0,
      void 0
    ));
  };
  function d1(e, n) {
    return e.tag === 6 ? !1 : (e = j(e), e === n || e.contains(n) ? (n.blur(), !0) : !1);
  }
  xn.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), x(
      this._fragmentFiber.child,
      !1,
      f1,
      e,
      void 0,
      void 0
    );
  };
  function f1(e, n) {
    return e.tag === 6 || (e = j(e), n.observe(e)), !1;
  }
  xn.prototype.unobserveUsing = function(e) {
    var n = this._observers;
    if (n !== null && n.has(e)) {
      n.delete(e), x(
        this._fragmentFiber.child,
        !1,
        p1,
        e,
        void 0,
        void 0
      );
      for (var i = n = 0; i < Fn.length; i++) {
        var l = Fn[i];
        l.fragmentInstance === this && l.observer === e ? e.unobserve(l.instance) : Fn[n++] = l;
      }
      Fn.length = n;
    }
  };
  function p1(e, n) {
    return e.tag === 6 || (e = j(e), n.unobserve(e)), !1;
  }
  var Fn = [], bf = !1;
  function g1(e, n, i) {
    Fn.push({
      fragmentInstance: e,
      observer: n,
      instance: i
    }), bf || (bf = !0, _1(function() {
      bf = !1;
      var l = Fn;
      Fn = [];
      for (var u = 0; u < l.length; u++) {
        var d = l[u];
        d.observer.unobserve(d.instance);
      }
    }));
  }
  xn.prototype.getClientRects = function() {
    var e = [];
    return x(
      this._fragmentFiber.child,
      !1,
      m1,
      e,
      void 0,
      void 0
    ), e;
  };
  function m1(e, n) {
    if (e.tag === 6) {
      e = e.stateNode;
      var i = e.ownerDocument.createRange();
      i.selectNodeContents(e), n.push.apply(n, i.getClientRects());
    } else
      e = j(e), n.push.apply(n, e.getClientRects());
    return !1;
  }
  xn.prototype.getRootNode = function(e) {
    var n = w(
      this._fragmentFiber
    );
    return n === null ? this : j(n).getRootNode(e);
  }, xn.prototype.compareDocumentPosition = function(e) {
    var n = w(
      this._fragmentFiber
    );
    if (n === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var i = [];
    x(
      this._fragmentFiber.child,
      !1,
      yf,
      i,
      void 0,
      void 0
    );
    var l = j(n);
    if (i.length === 0) {
      if (i = l, b(this._fragmentFiber)) {
        e: {
          for (n = this._fragmentFiber.return; n !== null; ) {
            if (n.tag === 4) {
              n = n.stateNode.containerInfo;
              break e;
            }
            if (n.tag === 3 || n.tag === 5 || n.tag === 27)
              break;
            n = n.return;
          }
          n = null;
        }
        n != null && (i = n);
      }
      n = this._fragmentFiber;
      var u = l = i.compareDocumentPosition(e);
      return i === e ? u = Node.DOCUMENT_POSITION_CONTAINS : l & Node.DOCUMENT_POSITION_CONTAINED_BY && (i = R(n)[1], i === null ? u = Node.DOCUMENT_POSITION_PRECEDING : (e = j(i).compareDocumentPosition(
        e
      ), u = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), u |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    n = j(i[0]), u = j(i[i.length - 1]);
    var d = b(this._fragmentFiber) ? n.parentElement : l;
    if (d == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    l = d.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_CONTAINED_BY, d = d.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var v = n.compareDocumentPosition(e), E = u.compareDocumentPosition(e), I = v & Node.DOCUMENT_POSITION_CONTAINED_BY || E & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return E = l && d && v & Node.DOCUMENT_POSITION_FOLLOWING && E & Node.DOCUMENT_POSITION_PRECEDING, n = l && n === e || d && u === e || I || E ? Node.DOCUMENT_POSITION_CONTAINED_BY : !l && n === e || !d && u === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : v, n & Node.DOCUMENT_POSITION_DISCONNECTED || n & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || h1(
      n,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? n : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function h1(e, n, i, l, u) {
    var d = Or(u);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (i = !!d)
        e: {
          for (; d !== null; ) {
            if (d.tag === 7 && (d === n || d.alternate === n)) {
              i = !0;
              break e;
            }
            d = d.return;
          }
          i = !1;
        }
      return i;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (d === null)
        return d = u.ownerDocument, u === d || u === d.documentElement || u === d.body;
      e: {
        for (d = n, n = w(n); d !== null; ) {
          if (!(d.tag !== 5 && d.tag !== 3 && d.tag !== 27 || d !== n && d.alternate !== n)) {
            d = !0;
            break e;
          }
          d = d.return;
        }
        d = !1;
      }
      return d;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((n = !!d) && !(n = d === i) && (n = N(
      i,
      d,
      O
    ), n === null ? n = !1 : (x(
      n,
      !0,
      T,
      d,
      i
    ), d = D, D = null, n = d !== null)), n) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((n = !!d) && !(n = d === l) && (n = N(
      l,
      d,
      O
    ), n === null ? n = !1 : (x(
      n,
      !0,
      A,
      d,
      l
    ), d = D, _ = D = null, n = d !== null)), n) : !1;
  }
  function _x(e, n) {
    var i = e.ownerDocument.createRange();
    i.selectNodeContents(e), e = i.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      n ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  xn.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(o(566));
    var n = [];
    x(
      this._fragmentFiber.child,
      !1,
      yf,
      n,
      void 0,
      void 0
    );
    var i = e !== !1;
    if (n.length === 0) {
      var l = R(
        this._fragmentFiber
      );
      if (l = i ? l[1] || l[0] || w(this._fragmentFiber) : l[0] || l[1], l === null) return;
      if (l.tag === 6) {
        e = j(l), _x(e, i);
        return;
      }
      if (l = j(l), l.nodeType !== 9) {
        if (l.nodeType === 11) {
          i = "host" in l ? l.host : null, i !== null && i.scrollIntoView(e);
          return;
        }
        l.scrollIntoView(e);
      }
    }
    for (l = i ? n.length - 1 : 0; l !== (i ? -1 : n.length); ) {
      var u = n[l];
      u.tag === 6 ? (u = j(u), _x(u, i)) : j(u).scrollIntoView(e), l += i ? -1 : 1;
    }
  };
  function v1(e, n) {
    return e = j(e), Cx(e, n), !1;
  }
  function Cx(e, n) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(n);
  }
  function jx(e, n) {
    var i = n._eventListeners;
    if (i !== null)
      for (var l = 0; l < i.length; l++) {
        var u = i[l];
        e.addEventListener(
          u.type,
          u.attachedListener,
          Va(u.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = n._observers, i !== null && i.forEach(function(d) {
      for (var v = 0, E = 0; E < Fn.length; E++) {
        var I = Fn[E];
        (I.fragmentInstance !== n || I.observer !== d || I.instance !== e) && (Fn[v++] = I);
      }
      Fn.length = v, d.observe(e);
    }), Cx(e, n));
  }
  function x1(e, n) {
    var i = n._eventListeners;
    if (i !== null)
      for (var l = 0; l < i.length; l++) {
        var u = i[l];
        e.removeEventListener(
          u.type,
          u.attachedListener,
          Va(u.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = n._observers, i !== null && i.forEach(function(d) {
      typeof d.rootMargin == "string" ? g1(
        n,
        d,
        e
      ) : d.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(n));
  }
  function Sf(e) {
    var n = e.firstChild;
    for (n && n.nodeType === 10 && (n = n.nextSibling); n; ) {
      var i = n;
      switch (n = n.nextSibling, i.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Sf(i), Ho(i);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (i.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(i);
    }
  }
  function y1(e, n, i, l) {
    for (; e.nodeType === 1; ) {
      var u = i;
      if (e.nodeName.toLowerCase() !== n.toLowerCase()) {
        if (!l && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (l) {
        if (!e[wl])
          switch (n) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (d = e.getAttribute("rel"), d === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (d !== u.rel || e.getAttribute("href") !== (u.href == null || u.href === "" ? null : u.href) || e.getAttribute("crossorigin") !== (u.crossOrigin == null ? null : u.crossOrigin) || e.getAttribute("title") !== (u.title == null ? null : u.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (d = e.getAttribute("src"), (d !== (u.src == null ? null : u.src) || e.getAttribute("type") !== (u.type == null ? null : u.type) || e.getAttribute("crossorigin") !== (u.crossOrigin == null ? null : u.crossOrigin)) && d && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (n === "input" && e.type === "hidden") {
        var d = u.name == null ? null : "" + u.name;
        if (u.type === "hidden" && e.getAttribute("name") === d)
          return e;
      } else return e;
      if (e = On(e.nextSibling), e === null) break;
    }
    return null;
  }
  function b1(e, n, i) {
    if (n === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = On(e.nextSibling), e === null)) return null;
    return e;
  }
  function Rx(e, n) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = On(e.nextSibling), e === null)) return null;
    return e;
  }
  function wf(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function _f(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function S1(e, n) {
    var i = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = n;
    else if (e.data !== "$?" || i.readyState !== "loading")
      n();
    else {
      var l = function() {
        n(), i.removeEventListener("DOMContentLoaded", l);
      };
      i.addEventListener("DOMContentLoaded", l), e._reactRetry = l;
    }
  }
  function On(e) {
    for (; e != null; e = e.nextSibling) {
      var n = e.nodeType;
      if (n === 1 || n === 3) break;
      if (n === 8) {
        if (n = e.data, n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&" || n === "F!" || n === "F")
          break;
        if (n === "/$" || n === "/&") return null;
      }
    }
    return e;
  }
  var Cf = null;
  function Ex(e) {
    e = e.nextSibling;
    for (var n = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "/$" || i === "/&") {
          if (n === 0)
            return On(e.nextSibling);
          n--;
        } else
          i !== "$" && i !== "$!" && i !== "$?" && i !== "$~" && i !== "&" || n++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function Dx(e) {
    e = e.previousSibling;
    for (var n = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "$" || i === "$!" || i === "$?" || i === "$~" || i === "&") {
          if (n === 0) return e;
          n--;
        } else i !== "/$" && i !== "/&" || n++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function w1(e, n) {
    function i() {
      l = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var l = !1;
    try {
      e.ownerDocument.addEventListener("focus", i, !0), (e.focus || HTMLElement.prototype.focus).call(e, n);
    } finally {
      e.ownerDocument.removeEventListener("focus", i, !0);
    }
    return l;
  }
  function _1(e) {
    gx(function() {
      gx(function(n) {
        return e(n);
      });
    });
  }
  function Ax(e, n, i) {
    switch (n = ro(i), e) {
      case "html":
        if (e = n.documentElement, !e) throw Error(o(452));
        return e;
      case "head":
        if (e = n.head, !e) throw Error(o(453));
        return e;
      case "body":
        if (e = n.body, !e) throw Error(o(454));
        return e;
      default:
        throw Error(o(451));
    }
  }
  function Tx(e, n, i) {
    for (var l in i) {
      var u = i[l];
      i.hasOwnProperty(l) && u != null && Ke(e, n, l, null, J_, u);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Xn && (e.onclick = null), Ho(e);
  }
  function jf(e) {
    for (var n = e.attributes; n.length; )
      e.removeAttributeNode(n[0]);
    Ho(e);
  }
  var Nn = /* @__PURE__ */ new Map(), Ox = /* @__PURE__ */ new Set();
  function ao(e) {
    if (typeof e.getRootNode == "function") {
      var n = e.getRootNode();
      if (n.nodeType === 9 || n.nodeType === 11) return n;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Ni = me.d;
  me.d = {
    f: C1,
    r: j1,
    D: R1,
    C: E1,
    L: D1,
    m: A1,
    X: O1,
    S: T1,
    M: N1
  };
  function C1() {
    var e = Ni.f(), n = Us();
    return e || n;
  }
  function j1(e) {
    var n = ca(e);
    n !== null && n.tag === 5 && n.type === "form" ? Ih(n) : Ni.r(e);
  }
  var qa = typeof document > "u" ? null : document;
  function Nx(e, n, i) {
    var l = qa;
    if (l && typeof n == "string" && n) {
      var u = Cn(n);
      u = 'link[rel="' + e + '"][href="' + u + '"]', typeof i == "string" && (u += '[crossorigin="' + i + '"]'), Ox.has(u) || (Ox.add(u), e = { rel: e, crossOrigin: i, href: n }, l.querySelector(u) === null && (n = l.createElement("link"), Pt(n, "link", e), At(n), l.head.appendChild(n)));
    }
  }
  function R1(e) {
    Ni.D(e), Nx("dns-prefetch", e, null);
  }
  function E1(e, n) {
    Ni.C(e, n), Nx("preconnect", e, n);
  }
  function D1(e, n, i) {
    Ni.L(e, n, i);
    var l = qa;
    if (l && e && n) {
      var u = 'link[rel="preload"][as="' + Cn(n) + '"]';
      n === "image" && i && i.imageSrcSet ? (u += '[imagesrcset="' + Cn(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (u += '[imagesizes="' + Cn(
        i.imageSizes
      ) + '"]')) : u += '[href="' + Cn(e) + '"]';
      var d = u;
      switch (n) {
        case "style":
          d = $a(e);
          break;
        case "script":
          d = Ya(e);
      }
      if (!(Nn.has(d) || (e = z(
        {
          rel: "preload",
          href: n === "image" && i && i.imageSrcSet ? void 0 : e,
          as: n
        },
        i
      ), Nn.set(d, e), l.querySelector(u) !== null || n === "style" && l.querySelector(lo(d)) || n === "script" && l.querySelector(oo(d))))) {
        var v = l.createElement("link");
        Pt(v, "link", e), n === "style" && (v[Bo] = !0, v.onload = v.onerror = function() {
          qg(v);
        }), At(v), l.head.appendChild(v);
      }
    }
  }
  function A1(e, n) {
    Ni.m(e, n);
    var i = qa;
    if (i && e) {
      var l = n && typeof n.as == "string" ? n.as : "script", u = 'link[rel="modulepreload"][as="' + Cn(l) + '"][href="' + Cn(e) + '"]', d = u;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          d = Ya(e);
      }
      if (!Nn.has(d) && (e = z({ rel: "modulepreload", href: e }, n), Nn.set(d, e), i.querySelector(u) === null)) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector(oo(d)))
              return;
        }
        l = i.createElement("link"), Pt(l, "link", e), At(l), i.head.appendChild(l);
      }
    }
  }
  function T1(e, n, i) {
    Ni.S(e, n, i);
    var l = qa;
    if (l && e) {
      var u = ua(l).hoistableStyles, d = $a(e);
      n = n || "default";
      var v = u.get(d);
      if (!v) {
        var E = { loading: 0, preload: null };
        if (v = l.querySelector(
          lo(d)
        ))
          E.loading = 5;
        else {
          e = z(
            { rel: "stylesheet", href: e, "data-precedence": n },
            i
          ), (i = Nn.get(d)) && Rf(e, i);
          var I = v = l.createElement("link");
          At(I), Pt(I, "link", e), I._p = new Promise(function(G, X) {
            I.onload = G, I.onerror = X;
          }), I.addEventListener("load", function() {
            E.loading |= 1;
          }), I.addEventListener("error", function() {
            E.loading |= 2;
          }), E.loading |= 4, Xs(v, n, l);
        }
        v = {
          type: "stylesheet",
          instance: v,
          count: 1,
          state: E
        }, u.set(d, v);
      }
    }
  }
  function O1(e, n) {
    Ni.X(e, n);
    var i = qa;
    if (i && e) {
      var l = ua(i).hoistableScripts, u = Ya(e), d = l.get(u);
      d || (d = i.querySelector(oo(u)), d || (e = z({ src: e, async: !0 }, n), (n = Nn.get(u)) && Ef(e, n), d = i.createElement("script"), At(d), Pt(d, "link", e), i.head.appendChild(d)), d = {
        type: "script",
        instance: d,
        count: 1,
        state: null
      }, l.set(u, d));
    }
  }
  function N1(e, n) {
    Ni.M(e, n);
    var i = qa;
    if (i && e) {
      var l = ua(i).hoistableScripts, u = Ya(e), d = l.get(u);
      d || (d = i.querySelector(oo(u)), d || (e = z({ src: e, async: !0, type: "module" }, n), (n = Nn.get(u)) && Ef(e, n), d = i.createElement("script"), At(d), Pt(d, "link", e), i.head.appendChild(d)), d = {
        type: "script",
        instance: d,
        count: 1,
        state: null
      }, l.set(u, d));
    }
  }
  function Ix(e, n, i, l) {
    var u = (u = st.current) ? ao(u) : null;
    if (!u) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof i.precedence == "string" && typeof i.href == "string" ? (i = $a(i.href), n = ua(
          u
        ).hoistableStyles, l = n.get(i), l || (l = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, n.set(i, l)), l) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (i.rel === "stylesheet" && typeof i.href == "string" && typeof i.precedence == "string") {
          e = $a(i.href);
          var d = ua(
            u
          ).hoistableStyles, v = d.get(e);
          if (v || (u = u.ownerDocument || u, v = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, d.set(e, v), (d = u.querySelector(
            lo(e)
          )) ? d._p || (v.instance = d, v.state.loading = 5) : (d = Nn.get(e), d || (d = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, Nn.set(e, d)), I1(
            u,
            e,
            d,
            v.state
          ))), n && l === null)
            throw Error(o(528, ""));
          return v;
        }
        if (n && l !== null)
          throw Error(o(529, ""));
        return null;
      case "script":
        return n = i.async, i = i.src, typeof i == "string" && n && typeof n != "function" && typeof n != "symbol" ? (i = Ya(i), n = ua(
          u
        ).hoistableScripts, l = n.get(i), l || (l = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, n.set(i, l)), l) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(o(444, e));
    }
  }
  function $a(e) {
    return 'href="' + Cn(e) + '"';
  }
  function lo(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function Mx(e) {
    return z({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function I1(e, n, i, l) {
    if (n = e.querySelector(
      'link[rel="preload"][as="style"][' + n + "]"
    )) {
      if (n[Bo] !== !0) {
        l.loading = 1;
        return;
      }
    } else
      n = e.createElement("link"), n[Bo] = !0, n.onload = n.onerror = qg.bind(null, n), Pt(n, "link", i), At(n), e.head.appendChild(n);
    l.preload = n, n.addEventListener("load", function() {
      return l.loading |= 1;
    }), n.addEventListener("error", function() {
      return l.loading |= 2;
    });
  }
  function Ya(e) {
    return '[src="' + Cn(e) + '"]';
  }
  function oo(e) {
    return "script[async]" + e;
  }
  function zx(e, n, i) {
    if (n.count++, n.instance === null)
      switch (n.type) {
        case "style":
          var l = e.querySelector(
            'style[data-href~="' + Cn(i.href) + '"]'
          );
          if (l)
            return n.instance = l, At(l), l;
          var u = z({}, i, {
            "data-href": i.href,
            "data-precedence": i.precedence,
            href: null,
            precedence: null
          });
          return l = (e.ownerDocument || e).createElement(
            "style"
          ), At(l), Pt(l, "style", u), Xs(l, i.precedence, e), n.instance = l;
        case "stylesheet":
          u = $a(i.href);
          var d = e.querySelector(
            lo(u)
          );
          if (d)
            return n.state.loading |= 4, n.instance = d, At(d), d;
          l = Mx(i), (u = Nn.get(u)) && Rf(l, u), d = (e.ownerDocument || e).createElement("link"), At(d);
          var v = d;
          return v._p = new Promise(function(E, I) {
            v.onload = E, v.onerror = I;
          }), Pt(d, "link", l), n.state.loading |= 4, Xs(d, i.precedence, e), n.instance = d;
        case "script":
          return d = Ya(i.src), (u = e.querySelector(
            oo(d)
          )) ? (n.instance = u, At(u), u) : (l = i, (u = Nn.get(d)) && (l = z({}, i), Ef(l, u)), e = e.ownerDocument || e, u = e.createElement("script"), At(u), Pt(u, "link", l), e.head.appendChild(u), n.instance = u);
        case "void":
          return null;
        default:
          throw Error(o(443, n.type));
      }
    else
      n.type === "stylesheet" && (n.state.loading & 4) === 0 && (l = n.instance, n.state.loading |= 4, Xs(l, i.precedence, e));
    return n.instance;
  }
  function Xs(e, n, i) {
    for (var l = i.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), u = l.length ? l[l.length - 1] : null, d = u, v = 0; v < l.length; v++) {
      var E = l[v];
      if (E.dataset.precedence === n) d = E;
      else if (d !== u) break;
    }
    d ? d.parentNode.insertBefore(e, d.nextSibling) : (n = i.nodeType === 9 ? i.head : i, n.insertBefore(e, n.firstChild));
  }
  function Rf(e, n) {
    e.crossOrigin == null && (e.crossOrigin = n.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = n.referrerPolicy), e.title == null && (e.title = n.title);
  }
  function Ef(e, n) {
    e.crossOrigin == null && (e.crossOrigin = n.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = n.referrerPolicy), e.integrity == null && (e.integrity = n.integrity);
  }
  var Ks = null;
  function kx(e, n, i) {
    if (Ks === null) {
      var l = /* @__PURE__ */ new Map(), u = Ks = /* @__PURE__ */ new Map();
      u.set(i, l);
    } else
      u = Ks, l = u.get(i), l || (l = /* @__PURE__ */ new Map(), u.set(i, l));
    if (l.has(e)) return l;
    for (l.set(e, null), i = i.getElementsByTagName(e), u = 0; u < i.length; u++) {
      var d = i[u];
      if (!(d[wl] || d[Mt] || e === "link" && d.getAttribute("rel") === "stylesheet") && d.namespaceURI !== "http://www.w3.org/2000/svg") {
        var v = d.getAttribute(n) || "";
        v = e + v;
        var E = l.get(v);
        E ? E.push(d) : l.set(v, [d]);
      }
    }
    return l;
  }
  function Df(e, n, i) {
    e = e.ownerDocument || e, e.head.insertBefore(
      i,
      n === "title" ? e.querySelector("head > title") : null
    );
  }
  function M1(e, n, i) {
    if (i === 1 || n.itemProp != null) return !1;
    switch (e) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof n.precedence != "string" || typeof n.href != "string" || n.href === "")
          break;
        return !0;
      case "link":
        if (typeof n.rel != "string" || typeof n.href != "string" || n.href === "" || n.onLoad || n.onError)
          break;
        switch (n.rel) {
          case "stylesheet":
            return e = n.disabled, typeof n.precedence == "string" && e == null;
          default:
            return !0;
        }
      case "script":
        if (n.async && typeof n.async != "function" && typeof n.async != "symbol" && !n.onLoad && !n.onError && n.src && typeof n.src == "string")
          return !0;
    }
    return !1;
  }
  function Bx(e, n) {
    return e === "img" && n.src != null && n.src !== "" && n.onLoad == null && n.loading !== "lazy";
  }
  function Hx(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function Px(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function Lx(e, n) {
    typeof n.decode == "function" && (e.imgCount++, n.complete || (e.imgBytes += Px(n), e.suspenseyImages.push(n)), e = B1.bind(e), n.decode().then(e, e));
  }
  function z1(e, n, i, l) {
    if (i.type === "stylesheet" && (typeof l.media != "string" || matchMedia(l.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var u = $a(l.href), d = n.querySelector(
          lo(u)
        );
        if (d) {
          n = d._p, n !== null && typeof n == "object" && typeof n.then == "function" && (e.count++, e = so.bind(e), n.then(e, e)), i.state.loading |= 4, i.instance = d, At(d);
          return;
        }
        d = n.ownerDocument || n, l = Mx(l), (u = Nn.get(u)) && Rf(l, u), d = d.createElement("link"), At(d);
        var v = d;
        v._p = new Promise(function(E, I) {
          v.onload = E, v.onerror = I;
        }), Pt(d, "link", l), i.instance = d;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, n), (n = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = so.bind(e), n.addEventListener("load", i), n.addEventListener("error", i));
    }
  }
  var Qs = 0;
  function k1(e, n) {
    return e.stylesheets && e.count === 0 && Js(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var l = setTimeout(function() {
        if (e.stylesheets && Js(e, e.stylesheets), e.unsuspend) {
          var d = e.unsuspend;
          e.unsuspend = null, d();
        }
      }, 6e4 + n);
      0 < e.imgBytes && Qs === 0 && (Qs = 62500 * e1());
      var u = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Js(e, e.stylesheets), e.unsuspend)) {
            var d = e.unsuspend;
            e.unsuspend = null, d();
          }
        },
        (e.imgBytes > Qs ? 50 : 800) + n
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(l), clearTimeout(u);
      };
    } : null;
  }
  function Ux(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Js(e, e.stylesheets);
      else if (e.unsuspend) {
        var n = e.unsuspend;
        e.unsuspend = null, n();
      }
    }
  }
  function so() {
    this.count--, Ux(this);
  }
  function B1() {
    this.imgCount--, Ux(this);
  }
  var Zs = null;
  function Js(e, n) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Zs = /* @__PURE__ */ new Map(), n.forEach(H1, e), Zs = null, so.call(e));
  }
  function H1(e, n) {
    if (!(n.state.loading & 4)) {
      var i = Zs.get(e);
      if (i) var l = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), Zs.set(e, i);
        for (var u = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), d = 0; d < u.length; d++) {
          var v = u[d];
          (v.nodeName === "LINK" || v.getAttribute("media") !== "not all") && (i.set(v.dataset.precedence, v), l = v);
        }
        l && i.set(null, l);
      }
      u = n.instance, v = u.getAttribute("data-precedence"), d = i.get(v) || l, d === l && i.set(null, u), i.set(v, u), this.count++, l = so.bind(this), u.addEventListener("load", l), u.addEventListener("error", l), d ? d.parentNode.insertBefore(u, d.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(u, e.firstChild)), n.state.loading |= 4;
    }
  }
  var Xa = {
    $$typeof: ge,
    Provider: null,
    Consumer: null,
    _currentValue: Ce,
    _currentValue2: Ce,
    _threadCount: 0
  };
  function P1(e, n, i, l, u, d, v, E, I) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = ou(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = ou(0), this.hiddenUpdates = ou(null), this.identifierPrefix = l, this.onUncaughtError = u, this.onCaughtError = d, this.onRecoverableError = v, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = I, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Gx(e, n, i, l, u, d, v, E, I, G, X, ee) {
    return e = new P1(
      e,
      n,
      i,
      v,
      I,
      G,
      X,
      ee,
      E
    ), n = 1, d === !0 && (n |= 24), d = Jt(3, null, null, n), e.current = d, d.stateNode = e, n = Gu(), n.refCount++, e.pooledCache = n, n.refCount++, d.memoizedState = {
      element: l,
      isDehydrated: i,
      cache: n
    }, $u(d), e;
  }
  function Fx(e) {
    return e ? (e = ba, e) : ba;
  }
  function Vx(e, n, i, l, u, d) {
    u = Fx(u), l.context === null ? l.context = u : l.pendingContext = u, l = Ji(n), l.payload = { element: i }, d = d === void 0 ? null : d, d !== null && (l.callback = d), i = Wi(e, l, n), i !== null && (nn(i, e, n), Pl(i, e, n));
  }
  function qx(e, n) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < n ? i : n;
    }
  }
  function Af(e, n) {
    qx(e, n), (e = e.alternate) && qx(e, n);
  }
  function $x(e) {
    if (e.tag === 13 || e.tag === 31) {
      var n = zr(e, 67108864);
      n !== null && nn(n, e, 67108864), Af(e, 67108864);
    }
  }
  function Yx(e) {
    if (e.tag === 13 || e.tag === 31) {
      var n = vn();
      n = su(n);
      var i = zr(e, n);
      i !== null && nn(i, e, n), Af(e, n);
    }
  }
  var Ka = !0;
  function L1(e, n, i, l) {
    var u = ce.T;
    ce.T = null;
    var d = me.p;
    try {
      me.p = 2, Tf(e, n, i, l);
    } finally {
      me.p = d, ce.T = u;
    }
  }
  function U1(e, n, i, l) {
    var u = ce.T;
    ce.T = null;
    var d = me.p;
    try {
      me.p = 8, Tf(e, n, i, l);
    } finally {
      me.p = d, ce.T = u;
    }
  }
  function Tf(e, n, i, l) {
    if (Ka) {
      var u = Of(l);
      if (u === null)
        df(
          e,
          n,
          l,
          Ws,
          i
        ), Kx(e, l);
      else if (F1(
        u,
        e,
        n,
        i,
        l
      ))
        l.stopPropagation();
      else if (Kx(e, l), n & 4 && -1 < G1.indexOf(e)) {
        for (; u !== null; ) {
          var d = ca(u);
          if (d !== null)
            switch (d.tag) {
              case 3:
                if (d = d.stateNode, d.current.memoizedState.isDehydrated) {
                  var v = Tr(d.pendingLanes);
                  if (v !== 0) {
                    var E = d;
                    for (E.pendingLanes |= 2, E.entangledLanes |= 2; v; ) {
                      var I = 1 << 31 - un(v);
                      E.entanglements[1] |= I, v &= ~I;
                    }
                    ri(d), (Ve & 6) === 0 && (Hs = sn() + 500, to(0));
                  }
                }
                break;
              case 31:
              case 13:
                E = zr(d, 2), E !== null && nn(E, d, 2), Us(), Af(d, 2);
            }
          if (d = Of(l), d === null && df(
            e,
            n,
            l,
            Ws,
            i
          ), d === u) break;
          u = d;
        }
        u !== null && l.stopPropagation();
      } else
        df(
          e,
          n,
          l,
          null,
          i
        );
    }
  }
  function Of(e) {
    return e = mu(e), Nf(e);
  }
  var Ws = null;
  function Nf(e) {
    if (Ws = null, e = Or(e), e !== null) {
      var n = f(e);
      if (n === null) e = null;
      else {
        var i = n.tag;
        if (i === 13) {
          if (e = p(n), e !== null) return e;
          e = null;
        } else if (i === 31) {
          if (e = g(n), e !== null) return e;
          e = null;
        } else if (i === 3) {
          if (n.stateNode.current.memoizedState.isDehydrated)
            return n.tag === 3 ? n.stateNode.containerInfo : null;
          e = null;
        } else n !== e && (e = null);
      }
    }
    return Ws = e, null;
  }
  function Xx(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (ew()) {
          case Ig:
            return 2;
          case Mg:
            return 8;
          case No:
          case tw:
            return 32;
          case zg:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var If = !1, dr = null, fr = null, pr = null, co = /* @__PURE__ */ new Map(), uo = /* @__PURE__ */ new Map(), gr = [], G1 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function Kx(e, n) {
    switch (e) {
      case "focusin":
      case "focusout":
        dr = null;
        break;
      case "dragenter":
      case "dragleave":
        fr = null;
        break;
      case "mouseover":
      case "mouseout":
        pr = null;
        break;
      case "pointerover":
      case "pointerout":
        co.delete(n.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        uo.delete(n.pointerId);
    }
  }
  function fo(e, n, i, l, u, d) {
    return e === null || e.nativeEvent !== d ? (e = {
      blockedOn: n,
      domEventName: i,
      eventSystemFlags: l,
      nativeEvent: d,
      targetContainers: [u]
    }, n !== null && (n = ca(n), n !== null && $x(n)), e) : (e.eventSystemFlags |= l, n = e.targetContainers, u !== null && n.indexOf(u) === -1 && n.push(u), e);
  }
  function F1(e, n, i, l, u) {
    switch (n) {
      case "focusin":
        return dr = fo(
          dr,
          e,
          n,
          i,
          l,
          u
        ), !0;
      case "dragenter":
        return fr = fo(
          fr,
          e,
          n,
          i,
          l,
          u
        ), !0;
      case "mouseover":
        return pr = fo(
          pr,
          e,
          n,
          i,
          l,
          u
        ), !0;
      case "pointerover":
        var d = u.pointerId;
        return co.set(
          d,
          fo(
            co.get(d) || null,
            e,
            n,
            i,
            l,
            u
          )
        ), !0;
      case "gotpointercapture":
        return d = u.pointerId, uo.set(
          d,
          fo(
            uo.get(d) || null,
            e,
            n,
            i,
            l,
            u
          )
        ), !0;
    }
    return !1;
  }
  function Qx(e) {
    var n = Or(e.target);
    if (n !== null) {
      var i = f(n);
      if (i !== null) {
        if (n = i.tag, n === 13) {
          if (n = p(i), n !== null) {
            e.blockedOn = n, Gg(e.priority, function() {
              Yx(i);
            });
            return;
          }
        } else if (n === 31) {
          if (n = g(i), n !== null) {
            e.blockedOn = n, Gg(e.priority, function() {
              Yx(i);
            });
            return;
          }
        } else if (n === 3 && i.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = i.tag === 3 ? i.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function ec(e) {
    if (e.blockedOn !== null) return !1;
    for (var n = e.targetContainers; 0 < n.length; ) {
      var i = Of(e.nativeEvent);
      if (i === null) {
        i = e.nativeEvent;
        var l = new i.constructor(
          i.type,
          i
        );
        gu = l, i.target.dispatchEvent(l), gu = null;
      } else
        return n = ca(i), n !== null && $x(n), e.blockedOn = i, !1;
      n.shift();
    }
    return !0;
  }
  function Zx(e, n, i) {
    ec(e) && i.delete(n);
  }
  function V1() {
    If = !1, dr !== null && ec(dr) && (dr = null), fr !== null && ec(fr) && (fr = null), pr !== null && ec(pr) && (pr = null), co.forEach(Zx), uo.forEach(Zx);
  }
  function tc(e, n) {
    e.blockedOn === n && (e.blockedOn = null, If || (If = !0, t.unstable_scheduleCallback(
      t.unstable_NormalPriority,
      V1
    )));
  }
  var nc = null;
  function Jx(e) {
    nc !== e && (nc = e, t.unstable_scheduleCallback(
      t.unstable_NormalPriority,
      function() {
        nc === e && (nc = null);
        for (var n = 0; n < e.length; n += 3) {
          var i = e[n], l = e[n + 1], u = e[n + 2];
          if (typeof l != "function") {
            if (Nf(l || i) === null)
              continue;
            break;
          }
          var d = ca(i);
          d !== null && (e.splice(n, 3), n -= 3, pd(
            d,
            {
              pending: !0,
              data: u,
              method: i.method,
              action: l
            },
            l,
            u
          ));
        }
      }
    ));
  }
  function Qa(e) {
    function n(I) {
      return tc(I, e);
    }
    dr !== null && tc(dr, e), fr !== null && tc(fr, e), pr !== null && tc(pr, e), co.forEach(n), uo.forEach(n);
    for (var i = 0; i < gr.length; i++) {
      var l = gr[i];
      l.blockedOn === e && (l.blockedOn = null);
    }
    for (; 0 < gr.length && (i = gr[0], i.blockedOn === null); )
      Qx(i), i.blockedOn === null && gr.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (l = 0; l < i.length; l += 3) {
        var u = i[l], d = i[l + 1], v = u[Zt] || null;
        if (typeof d == "function")
          v || Jx(i);
        else if (v) {
          var E = null;
          if (d && d.hasAttribute("formAction")) {
            if (u = d, v = d[Zt] || null)
              E = v.formAction;
            else if (Nf(u) !== null) continue;
          } else E = v.action;
          typeof E == "function" ? i[l + 1] = E : (i.splice(l, 3), l -= 3), Jx(i);
        }
      }
  }
  function Wx() {
    function e(d) {
      d.canIntercept && d.info === "react-transition" && d.intercept({
        handler: function() {
          return new Promise(function(v) {
            return u = v;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function n() {
      u !== null && (u(), u = null), l || setTimeout(i, 20);
    }
    function i() {
      if (!l && !navigation.transition) {
        var d = navigation.currentEntry;
        d && d.url != null && navigation.navigate(d.url, {
          state: d.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var l = !1, u = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", n), navigation.addEventListener("navigateerror", n), setTimeout(i, 100), function() {
        l = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", n), navigation.removeEventListener("navigateerror", n), u !== null && (u(), u = null);
      };
    }
  }
  function Mf(e) {
    this._internalRoot = e;
  }
  ic.prototype.render = Mf.prototype.render = function(e) {
    var n = this._internalRoot;
    if (n === null) throw Error(o(409));
    var i = n.current, l = vn();
    Vx(i, l, e, n, null, null);
  }, ic.prototype.unmount = Mf.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var n = e.containerInfo;
      Vx(e.current, 2, null, e, null, null), Us(), n[sa] = null;
    }
  };
  function ic(e) {
    this._internalRoot = e;
  }
  ic.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var n = Ug();
      e = { blockedOn: null, target: e, priority: n };
      for (var i = 0; i < gr.length && n !== 0 && n < gr[i].priority; i++) ;
      gr.splice(i, 0, e), i === 0 && Qx(e);
    }
  };
  var ey = r.version;
  if (ey !== "19.3.1")
    throw Error(
      o(
        527,
        ey,
        "19.3.1"
      )
    );
  me.findDOMNode = function(e) {
    var n = e._reactInternals;
    if (n === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = m(n), e = e !== null ? y(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var q1 = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: ce,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var rc = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!rc.isDisabled && rc.supportsFiber)
      try {
        yl = rc.inject(
          q1
        ), cn = rc;
      } catch {
      }
  }
  return go.createRoot = function(e, n) {
    if (!c(e)) throw Error(o(299));
    var i = !1, l = "", u = Fh, d = Vh, v = qh;
    return n != null && (n.unstable_strictMode === !0 && (i = !0), n.identifierPrefix !== void 0 && (l = n.identifierPrefix), n.onUncaughtError !== void 0 && (u = n.onUncaughtError), n.onCaughtError !== void 0 && (d = n.onCaughtError), n.onRecoverableError !== void 0 && (v = n.onRecoverableError)), n = Gx(
      e,
      1,
      !1,
      null,
      null,
      i,
      l,
      null,
      u,
      d,
      v,
      Wx
    ), e[sa] = n.current, uf(e), new Mf(n);
  }, go.hydrateRoot = function(e, n, i) {
    if (!c(e)) throw Error(o(299));
    var l = !1, u = "", d = Fh, v = Vh, E = qh, I = null;
    return i != null && (i.unstable_strictMode === !0 && (l = !0), i.identifierPrefix !== void 0 && (u = i.identifierPrefix), i.onUncaughtError !== void 0 && (d = i.onUncaughtError), i.onCaughtError !== void 0 && (v = i.onCaughtError), i.onRecoverableError !== void 0 && (E = i.onRecoverableError), i.formState !== void 0 && (I = i.formState)), n = Gx(
      e,
      1,
      !0,
      n,
      i ?? null,
      l,
      u,
      I,
      d,
      v,
      E,
      Wx
    ), n.context = Fx(null), i = n.current, l = vn(), l = su(l), u = Ji(l), u.callback = null, Wi(i, u, l), i = l, n.current.lanes = i, Sl(n, i), ri(n), e[sa] = n.current, uf(e), new ic(n);
  }, go.version = "19.3.1", go;
}
var gy;
function cj() {
  if (gy) return Hf.exports;
  gy = 1;
  function t() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(t);
      } catch (r) {
        console.error(r);
      }
  }
  return t(), Hf.exports = sj(), Hf.exports;
}
var uj = cj(), S = Kp();
const rl = /* @__PURE__ */ X1(S), jr = /* @__PURE__ */ Y1({
  __proto__: null,
  default: rl
}, [S]);
var dj = Object.defineProperty, Qp = (t, r) => dj(t, "name", { value: r, configurable: !0 });
function gp(t, r) {
  if (typeof t == "function")
    return t(r);
  t != null && (t.current = r);
}
Qp(gp, "setRef");
function kb(...t) {
  return (r) => {
    let a = !1;
    const o = t.map((c) => {
      const f = gp(c, r);
      return !a && typeof f == "function" && (a = !0), f;
    });
    if (a)
      return () => {
        for (let c = 0; c < o.length; c++) {
          const f = o[c];
          typeof f == "function" ? f() : gp(t[c], null);
        }
      };
  };
}
Qp(kb, "composeRefs");
function ut(...t) {
  return S.useCallback(kb(...t), t);
}
Qp(ut, "useComposedRefs");
var fj = Object.defineProperty, In = (t, r) => fj(t, "name", { value: r, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function pj(t, r) {
  const a = S.createContext(r);
  a.displayName = t + "Context";
  const o = /* @__PURE__ */ In((f) => {
    const { children: p, ...g } = f, h = S.useMemo(() => g, Object.values(g));
    return /* @__PURE__ */ s.jsx(a.Provider, { value: h, children: p });
  }, "Provider");
  o.displayName = t + "Provider";
  function c(f, p = {}) {
    const { optional: g = !1 } = p, h = S.useContext(a);
    if (h) return h;
    if (r !== void 0) return r;
    if (!g)
      throw new Error(`\`${f}\` must be used within \`${t}\``);
  }
  return In(c, "useContext"), [o, c];
}
In(pj, "createContext");
// @__NO_SIDE_EFFECTS__
function ra(t, r = []) {
  let a = [];
  function o(f, p) {
    const g = S.createContext(p);
    g.displayName = f + "Context";
    const h = a.length;
    a = [...a, p];
    const m = /* @__PURE__ */ In((x) => {
      var D;
      const { scope: w, children: b, ...R } = x, C = ((D = w == null ? void 0 : w[t]) == null ? void 0 : D[h]) || g, j = S.useMemo(() => R, Object.values(R));
      return /* @__PURE__ */ s.jsx(C.Provider, { value: j, children: b });
    }, "Provider");
    m.displayName = f + "Provider";
    function y(x, w, b = {}) {
      var D;
      const { optional: R = !1 } = b, C = ((D = w == null ? void 0 : w[t]) == null ? void 0 : D[h]) || g, j = S.useContext(C);
      if (j) return j;
      if (p !== void 0) return p;
      if (!R)
        throw new Error(`\`${x}\` must be used within \`${f}\``);
    }
    return In(y, "useContext"), [m, y];
  }
  In(o, "createContext");
  const c = /* @__PURE__ */ In(() => {
    const f = a.map((p) => S.createContext(p));
    return /* @__PURE__ */ In(function(g) {
      const h = (g == null ? void 0 : g[t]) || f;
      return S.useMemo(
        () => ({ [`__scope${t}`]: { ...g, [t]: h } }),
        [g, h]
      );
    }, "useScope");
  }, "createScope");
  return c.scopeName = t, [o, Bb(c, ...r)];
}
In(ra, "createContextScope");
function Bb(...t) {
  const r = t[0];
  if (t.length === 1) return r;
  const a = /* @__PURE__ */ In(() => {
    const o = t.map((c) => ({
      useScope: c(),
      scopeName: c.scopeName
    }));
    return /* @__PURE__ */ In(function(f) {
      const p = o.reduce((g, { useScope: h, scopeName: m }) => {
        const x = h(f)[`__scope${m}`];
        return { ...g, ...x };
      }, {});
      return S.useMemo(() => ({ [`__scope${r.scopeName}`]: p }), [p]);
    }, "useComposedScopes");
  }, "createScope");
  return a.scopeName = r.scopeName, a;
}
In(Bb, "composeContextScopes");
var Hb = !!(typeof window < "u" && window.document && window.document.createElement), gj = Object.defineProperty, sl = (t, r) => gj(t, "name", { value: r, configurable: !0 });
function rt(t, r, { checkForDefaultPrevented: a = !0 } = {}) {
  return /* @__PURE__ */ sl(function(c) {
    if (t == null || t(c), a === !1 || !c || !c.defaultPrevented)
      return r == null ? void 0 : r(c);
  }, "handleEvent");
}
sl(rt, "composeEventHandlers");
function mj(t) {
  var r;
  if (!Hb)
    throw new Error("Cannot access window outside of the DOM");
  return ((r = t == null ? void 0 : t.ownerDocument) == null ? void 0 : r.defaultView) ?? window;
}
sl(mj, "getOwnerWindow");
function mp(t) {
  if (!Hb)
    throw new Error("Cannot access document outside of the DOM");
  return (t == null ? void 0 : t.ownerDocument) ?? document;
}
sl(mp, "getOwnerDocument");
function Pb(t, r = !1) {
  const { activeElement: a } = mp(t);
  if (!(a != null && a.nodeName))
    return null;
  if (Lb(a) && a.contentDocument)
    return Pb(a.contentDocument.body, r);
  if (r) {
    const o = a.getAttribute("aria-activedescendant");
    if (o) {
      const c = mp(a).getElementById(o);
      if (c)
        return c;
    }
  }
  return a;
}
sl(Pb, "getActiveElement");
function Lb(t) {
  return t.tagName === "IFRAME";
}
sl(Lb, "isFrame");
var xt = globalThis != null && globalThis.document ? S.useLayoutEffect : () => {
}, hj = Object.defineProperty, vj = (t, r) => hj(t, "name", { value: r, configurable: !0 }), my = jr[" useEffectEvent ".trim().toString()], hy = jr[" useInsertionEffect ".trim().toString()];
function Ub(t) {
  if (typeof my == "function")
    return my(t);
  const r = S.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof hy == "function" ? hy(() => {
    r.current = t;
  }) : xt(() => {
    r.current = t;
  }), S.useMemo(() => ((...a) => {
    var o;
    return (o = r.current) == null ? void 0 : o.call(r, ...a);
  }), []);
}
vj(Ub, "useEffectEvent");
var xj = Object.defineProperty, Do = (t, r) => xj(t, "name", { value: r, configurable: !0 }), yj = jr[" useInsertionEffect ".trim().toString()] || xt;
function bo({
  prop: t,
  defaultProp: r,
  onChange: a = /* @__PURE__ */ Do(() => {
  }, "onChange"),
  caller: o
}) {
  const [c, f, p] = Gb({
    defaultProp: r,
    onChange: a
  }), g = t !== void 0, h = g ? t : c, m = S.useCallback(
    (y) => {
      var x;
      if (g) {
        const w = Fb(y) ? y(t) : y;
        w !== t && ((x = p.current) == null || x.call(p, w));
      } else
        f(y);
    },
    [g, t, f, p]
  );
  return [h, m];
}
Do(bo, "useControllableState");
function Gb({
  defaultProp: t,
  onChange: r
}) {
  const [a, o] = S.useState(t), c = S.useRef(a), f = S.useRef(r);
  return yj(() => {
    f.current = r;
  }, [r]), S.useEffect(() => {
    var p;
    c.current !== a && ((p = f.current) == null || p.call(f, a), c.current = a);
  }, [a, c]), [a, o, f];
}
Do(Gb, "useUncontrolledState");
function Fb(t) {
  return typeof t == "function";
}
Do(Fb, "isFunction");
var vy = Symbol("RADIX:SYNC_STATE");
function bj(t, r, a, o) {
  const { prop: c, defaultProp: f, onChange: p, caller: g } = r, h = c !== void 0, m = Ub(p), y = [{ ...a, state: f }];
  o && y.push(o);
  const [x, w] = S.useReducer(
    (j, D) => {
      if (D.type === vy)
        return { ...j, state: D.state };
      const _ = t(j, D);
      return h && !Object.is(_.state, j.state) && m(_.state), _;
    },
    ...y
  ), b = x.state, R = S.useRef(b);
  S.useEffect(() => {
    R.current !== b && (R.current = b, h || m(b));
  }, [b, R, h]);
  const C = S.useMemo(() => c !== void 0 ? { ...x, state: c } : x, [x, c]);
  return S.useEffect(() => {
    h && !Object.is(c, x.state) && w({ type: vy, state: c });
  }, [c, x.state, h]), [C, w];
}
Do(bj, "useControllableStateReducer");
var Sj = Object.defineProperty, Zp = (t, r) => Sj(t, "name", { value: r, configurable: !0 }), Ff = !1;
function Vb() {
  const [t, r] = S.useState(Ff);
  return S.useEffect(() => {
    Ff || (Ff = !0, r(!0));
  }, []), t;
}
Zp(Vb, "useIsHydrated");
var qb = jr[" useSyncExternalStore ".trim().toString()];
function $b() {
  return () => {
  };
}
Zp($b, "subscribe");
function Yb() {
  return qb(
    $b,
    () => !0,
    () => !1
  );
}
Zp(Yb, "useIsHydratedModern");
var wj = typeof qb == "function" ? Yb : Vb, _j = Object.defineProperty, Cj = (t, r) => _j(t, "name", { value: r, configurable: !0 });
function Jp(t) {
  const [r, a] = S.useState(void 0);
  return xt(() => {
    if (t) {
      a({ width: t.offsetWidth, height: t.offsetHeight });
      let o = 0;
      const c = new ResizeObserver((f) => {
        if (!Array.isArray(f) || !f.length)
          return;
        const p = f[0];
        window.cancelAnimationFrame(o), o = window.requestAnimationFrame(() => {
          let g, h;
          if ("borderBoxSize" in p) {
            const m = p.borderBoxSize, y = Array.isArray(m) ? m[0] : m;
            g = y.inlineSize, h = y.blockSize;
          } else
            g = t.offsetWidth, h = t.offsetHeight;
          a({ width: g, height: h });
        });
      });
      return c.observe(t, { box: "border-box" }), () => {
        window.cancelAnimationFrame(o), c.unobserve(t);
      };
    } else
      a(void 0);
  }, [t]), r;
}
Cj(Jp, "useSize");
var jj = Object.defineProperty, Bi = (t, r) => jj(t, "name", { value: r, configurable: !0 });
function Xb(t, r) {
  return S.useReducer((a, o) => r[a][o] ?? a, t);
}
Bi(Xb, "useStateMachine");
var Ao = /* @__PURE__ */ Bi((t) => {
  const { present: r, children: a } = t, o = Kb(r), c = typeof a == "function" ? a({ present: o.isPresent }) : S.Children.only(a), f = Qb(o.ref, Zb(c));
  return typeof a == "function" || o.isPresent ? S.cloneElement(c, { ref: f }) : null;
}, "Presence");
function Kb(t) {
  const [r, a] = S.useState(), o = S.useRef(null), c = S.useRef(t), f = S.useRef("none"), p = S.useRef(void 0), g = t ? "mounted" : "unmounted", [h, m] = Xb(g, {
    mounted: {
      UNMOUNT: "unmounted",
      ANIMATION_OUT: "unmountSuspended"
    },
    unmountSuspended: {
      MOUNT: "mounted",
      ANIMATION_END: "unmounted"
    },
    unmounted: {
      MOUNT: "mounted"
    }
  });
  return S.useEffect(() => {
    h === "mounted" ? (f.current = p.current ?? Wa(o.current), p.current = void 0) : f.current = "none";
  }, [h]), xt(() => {
    const y = o.current, x = c.current;
    if (x !== t) {
      const b = f.current, R = Wa(y);
      t ? (p.current = R, m("MOUNT")) : R === "none" || (y == null ? void 0 : y.display) === "none" ? m("UNMOUNT") : m(x && b !== R ? "ANIMATION_OUT" : "UNMOUNT"), c.current = t;
    }
  }, [t, m]), xt(() => {
    if (r) {
      let y;
      const x = r.ownerDocument.defaultView ?? window, w = /* @__PURE__ */ Bi((R) => {
        const j = Wa(o.current).includes(CSS.escape(R.animationName));
        if (R.target === r && j && (m("ANIMATION_END"), !c.current)) {
          const D = r.style.animationFillMode;
          r.style.animationFillMode = "forwards", y = x.setTimeout(() => {
            r.style.animationFillMode === "forwards" && (r.style.animationFillMode = D);
          });
        }
      }, "handleAnimationEnd"), b = /* @__PURE__ */ Bi((R) => {
        R.target === r && (f.current = Wa(o.current));
      }, "handleAnimationStart");
      return r.addEventListener("animationstart", b), r.addEventListener("animationcancel", w), r.addEventListener("animationend", w), () => {
        x.clearTimeout(y), r.removeEventListener("animationstart", b), r.removeEventListener("animationcancel", w), r.removeEventListener("animationend", w);
      };
    } else
      m("ANIMATION_END");
  }, [r, m]), {
    isPresent: ["mounted", "unmountSuspended"].includes(h),
    ref: S.useCallback((y) => {
      if (y) {
        const x = getComputedStyle(y);
        o.current = x, p.current = Wa(x);
      } else
        o.current = null;
      a(y);
    }, [])
  };
}
Bi(Kb, "usePresence");
function hp(t, r) {
  if (typeof t == "function")
    return t(r);
  t != null && (t.current = r);
}
Bi(hp, "setRef");
function Qb(...t) {
  const r = S.useRef(t);
  return r.current = t, S.useCallback((a) => {
    const o = r.current;
    let c = !1;
    const f = o.map((p) => {
      const g = hp(p, a);
      return !c && typeof g == "function" && (c = !0), g;
    });
    if (c)
      return () => {
        for (let p = 0; p < f.length; p++) {
          const g = f[p];
          typeof g == "function" ? g() : hp(o[p], null);
        }
      };
  }, []);
}
Bi(Qb, "useStableComposedRefs");
function Wa(t) {
  return (t == null ? void 0 : t.animationName) || "none";
}
Bi(Wa, "getAnimationName");
function Zb(t) {
  var o, c;
  let r = (o = Object.getOwnPropertyDescriptor(t.props, "ref")) == null ? void 0 : o.get, a = r && "isReactWarning" in r && r.isReactWarning;
  return a ? t.ref : (r = (c = Object.getOwnPropertyDescriptor(t, "ref")) == null ? void 0 : c.get, a = r && "isReactWarning" in r && r.isReactWarning, a ? t.props.ref : t.props.ref || t.ref);
}
Bi(Zb, "getElementRef");
var aa = zb(), Rj = Object.defineProperty, Jb = (t, r) => Rj(t, "name", { value: r, configurable: !0 });
function Ej(t) {
  return !(!t || {}.toString.call(t) !== "[object Function]");
}
Jb(Ej, "isFunction");
function Wb(t) {
  return typeof t == "object" && t !== null && "then" in t;
}
Jb(Wb, "isPromiseLike");
var Dj = Object.defineProperty, e0 = (t, r) => Dj(t, "name", { value: r, configurable: !0 }), xy = jr[" use ".trim().toString()], Aj = Symbol.for("react.lazy");
function Wp(t) {
  return t != null && typeof t == "object" && "$$typeof" in t && t.$$typeof === Aj && "_payload" in t && Wb(t._payload);
}
e0(Wp, "isLazyComponent");
function t0(t) {
  let r = t;
  for (; Wp(r) && typeof xy == "function"; )
    r = xy(r._payload);
  return r;
}
e0(t0, "useUnwrappedLazy");
var Tj = Object.defineProperty, gi = (t, r) => Tj(t, "name", { value: r, configurable: !0 }), yy = jr[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function yr(t) {
  const r = S.forwardRef((a, o) => {
    let { children: c, ...f } = a, p = null, g = !1;
    const h = [];
    c = t0(c), S.Children.forEach(c, (w) => {
      var b;
      if (a0(w)) {
        g = !0;
        const R = w;
        let C = "child" in R.props ? R.props.child : R.props.children;
        for (; Wp(C) && typeof yy == "function"; )
          C = yy(C._payload);
        p = Nj(R, C), h.push((b = p == null ? void 0 : p.props) == null ? void 0 : b.children);
      } else
        h.push(w);
    }), p ? p = S.cloneElement(p, void 0, h) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !g && S.Children.count(c) === 1 && S.isValidElement(c) && (p = c)
    );
    const m = p ? r0(p) : void 0, y = ut(o, m);
    if (!p) {
      if (c || c === 0)
        throw new Error(
          g ? Mj(t) : Ij(t)
        );
      return c;
    }
    const x = i0(f, p.props ?? {});
    return p.type !== S.Fragment && (x.ref = o ? y : m), S.cloneElement(p, x);
  });
  return r.displayName = `${t}.Slot`, r;
}
gi(yr, "createSlot");
var n0 = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Oj(t) {
  const r = /* @__PURE__ */ gi((a) => "child" in a ? a.children(a.child) : a.children, "Slottable");
  return r.displayName = `${t}.Slottable`, r.__radixId = n0, r;
}
gi(Oj, "createSlottable");
var Nj = /* @__PURE__ */ gi((t, r) => "child" in t.props ? S.isValidElement(r) ? S.cloneElement(r, void 0, t.props.children(r.props.children)) : null : S.isValidElement(r) ? r : null, "getSlottableElementFromSlottable");
function i0(t, r) {
  const a = { ...r };
  for (const o in r) {
    const c = t[o], f = r[o];
    /^on[A-Z]/.test(o) ? c && f ? a[o] = (...g) => {
      const h = f(...g);
      return c(...g), h;
    } : c && (a[o] = c) : o === "style" ? a[o] = { ...c, ...f } : o === "className" ? a[o] = [c, f].filter(Boolean).join(" ") : o === "aria-describedby" && (a[o] = l0(f, c));
  }
  return { ...t, ...a };
}
gi(i0, "mergeProps");
function r0(t) {
  var o, c;
  let r = (o = Object.getOwnPropertyDescriptor(t.props, "ref")) == null ? void 0 : o.get, a = r && "isReactWarning" in r && r.isReactWarning;
  return a ? t.ref : (r = (c = Object.getOwnPropertyDescriptor(t, "ref")) == null ? void 0 : c.get, a = r && "isReactWarning" in r && r.isReactWarning, a ? t.props.ref : t.props.ref || t.ref);
}
gi(r0, "getElementRef");
function a0(t) {
  return S.isValidElement(t) && typeof t.type == "function" && "__radixId" in t.type && t.type.__radixId === n0;
}
gi(a0, "isSlottable");
function l0(...t) {
  const r = /* @__PURE__ */ new Set();
  for (const a of t)
    if (typeof a == "string")
      for (const o of String(a).trim().split(/\s+/))
        o && r.add(o);
  return r.size > 0 ? Array.from(r).join(" ") : void 0;
}
gi(l0, "concatAriaDescribedby");
var Ij = /* @__PURE__ */ gi((t) => `${t} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), Mj = /* @__PURE__ */ gi((t) => `${t} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), zj = Object.defineProperty, kj = (t, r) => zj(t, "name", { value: r, configurable: !0 }), Bj = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
], yt = Bj.reduce((t, r) => {
  const a = /* @__PURE__ */ yr(`Primitive.${r}`), o = S.forwardRef((c, f) => {
    const { asChild: p, ...g } = c, h = p ? a : r;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ s.jsx(h, { ...g, ref: f });
  });
  return o.displayName = `Primitive.${r}`, { ...t, [r]: o };
}, {});
function o0(t, r) {
  t && aa.flushSync(() => t.dispatchEvent(r));
}
kj(o0, "dispatchDiscreteCustomEvent");
var Hj = Object.defineProperty, Hi = (t, r) => Hj(t, "name", { value: r, configurable: !0 }), eg = "Checkbox", [Pj, rO] = /* @__PURE__ */ ra(eg), [Lj, tg] = Pj(eg);
function s0(t) {
  const {
    __scopeCheckbox: r,
    checked: a,
    children: o,
    defaultChecked: c,
    disabled: f,
    form: p,
    name: g,
    onCheckedChange: h,
    required: m,
    value: y = "on",
    // @ts-expect-error
    internal_do_not_use_render: x
  } = t, [w, b] = bo({
    prop: a,
    defaultProp: c ?? !1,
    onChange: h,
    caller: eg
  }), [R, C] = S.useState(null), [j, D] = S.useState(null), [_, T] = S.useState(null), A = wj(), O = R ? !!p || !!R.closest("form") : (
    // We set this to true by default so that events bubble to forms without JS (SSR)
    !A
  ), N = {
    checked: w,
    disabled: f,
    setChecked: b,
    control: R,
    setControl: C,
    name: g,
    form: p,
    value: y,
    userClick: _,
    onUserClick: T,
    required: m,
    defaultChecked: Mn(c) ? !1 : c,
    isFormControl: O,
    bubbleInput: j,
    setBubbleInput: D
  };
  return /* @__PURE__ */ s.jsx(
    Lj,
    {
      scope: r,
      ...N,
      children: c0(x) ? x(N) : o
    }
  );
}
Hi(s0, "CheckboxProvider");
var Uj = "CheckboxTrigger", Gj = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Hi(function({ __scopeCheckbox: r, onKeyDown: a, onClick: o, ...c }, f) {
    const {
      control: p,
      value: g,
      disabled: h,
      checked: m,
      required: y,
      setControl: x,
      setChecked: w,
      onUserClick: b,
      isFormControl: R,
      bubbleInput: C
    } = tg(Uj, r), j = ut(f, x), D = S.useRef(m);
    return S.useEffect(() => {
      const _ = p == null ? void 0 : p.form;
      if (_) {
        const T = /* @__PURE__ */ Hi(() => w(D.current), "reset");
        return _.addEventListener("reset", T), () => _.removeEventListener("reset", T);
      }
    }, [p, w]), /* @__PURE__ */ s.jsx(
      yt.button,
      {
        type: "button",
        role: "checkbox",
        "aria-checked": Mn(m) ? "mixed" : m,
        "aria-required": y,
        "data-state": ng(m),
        "data-disabled": h ? "" : void 0,
        disabled: h,
        value: g,
        ...c,
        ref: j,
        onKeyDown: rt(a, (_) => {
          _.key === "Enter" && _.preventDefault();
        }),
        onClick: rt(o, (_) => {
          const T = _.isPropagationStopped();
          b({
            requestedChecked: Mn(m) ? !0 : !m,
            hasConsumerStoppedPropagation: T
          }), w((A) => Mn(A) ? !0 : !A), C && R && (T || _.stopPropagation());
        })
      }
    );
  }, "CheckboxTrigger")
), Fj = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Hi(function(r, a) {
    const {
      __scopeCheckbox: o,
      name: c,
      checked: f,
      defaultChecked: p,
      required: g,
      disabled: h,
      value: m,
      onCheckedChange: y,
      form: x,
      ...w
    } = r;
    return /* @__PURE__ */ s.jsx(
      s0,
      {
        __scopeCheckbox: o,
        checked: f,
        defaultChecked: p,
        disabled: h,
        required: g,
        onCheckedChange: y,
        name: c,
        form: x,
        value: m,
        internal_do_not_use_render: ({ isFormControl: b }) => /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(
            Gj,
            {
              ...w,
              ref: a,
              __scopeCheckbox: o
            }
          ),
          b && /* @__PURE__ */ s.jsx(
            Yj,
            {
              __scopeCheckbox: o
            }
          )
        ] })
      }
    );
  }, "Checkbox")
), Vj = "CheckboxIndicator", qj = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Hi(function(r, a) {
    const { __scopeCheckbox: o, forceMount: c, ...f } = r, p = tg(Vj, o);
    return /* @__PURE__ */ s.jsx(
      Ao,
      {
        present: c || Mn(p.checked) || p.checked === !0,
        children: /* @__PURE__ */ s.jsx(
          yt.span,
          {
            "data-state": ng(p.checked),
            "data-disabled": p.disabled ? "" : void 0,
            ...f,
            ref: a,
            style: { pointerEvents: "none", ...r.style }
          }
        )
      }
    );
  }, "CheckboxIndicator")
), $j = "CheckboxBubbleInput", Yj = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Hi(function({ __scopeCheckbox: r, onClick: a, ...o }, c) {
    const {
      control: f,
      userClick: p,
      checked: g,
      defaultChecked: h,
      required: m,
      disabled: y,
      name: x,
      value: w,
      form: b,
      bubbleInput: R,
      setBubbleInput: C
    } = tg($j, r), j = ut(c, C), D = Jp(f), _ = S.useRef(!1), T = S.useRef(g), A = S.useRef(p), O = S.useRef(null);
    S.useEffect(() => {
      const z = R;
      if (!z) return;
      const V = window.HTMLInputElement.prototype, q = Object.getOwnPropertyDescriptor(
        V,
        "checked"
      ).set;
      if (!q) return;
      const te = T.current !== g;
      T.current = g;
      const ae = p !== null && p !== A.current;
      if (A.current = p, ae)
        O.current = te ? null : p, te && (z.indeterminate = Mn(g), q.call(z, Mn(g) ? !1 : g)), z.dispatchEvent(
          new Event("click", { bubbles: !p.hasConsumerStoppedPropagation })
        );
      else if (te) {
        const ue = O.current;
        O.current = null;
        const pe = (ue == null ? void 0 : ue.requestedChecked) === g;
        _.current = !0, z.indeterminate = Mn(g), q.call(z, Mn(g) ? !1 : g), z.dispatchEvent(
          new Event("click", {
            bubbles: !(pe && ue.hasConsumerStoppedPropagation)
          })
        ), _.current = !1;
      }
    }, [R, g, p]);
    const N = S.useRef(Mn(g) ? !1 : g);
    return /* @__PURE__ */ s.jsx(
      yt.input,
      {
        type: "checkbox",
        "aria-hidden": !0,
        defaultChecked: h ?? N.current,
        required: m,
        disabled: y,
        name: x,
        value: w,
        form: b,
        ...o,
        tabIndex: -1,
        ref: j,
        onClick: rt(a, (z) => {
          _.current && z.stopPropagation();
        }),
        style: {
          ...o.style,
          ...D,
          position: "absolute",
          pointerEvents: "none",
          opacity: 0,
          margin: 0,
          // We transform because the input is absolutely positioned but we have
          // rendered it **after** the button. This pulls it back to sit on top
          // of the button.
          transform: "translateX(-100%)"
        }
      }
    );
  }, "CheckboxBubbleInput")
);
function c0(t) {
  return typeof t == "function";
}
Hi(c0, "isFunction");
function Mn(t) {
  return t === "indeterminate";
}
Hi(Mn, "isIndeterminate");
function ng(t) {
  return Mn(t) ? "indeterminate" : t ? "checked" : "unchecked";
}
Hi(ng, "getState");
var Xj = Object.defineProperty, Kj = (t, r) => Xj(t, "name", { value: r, configurable: !0 }), Qj = jr[" useId ".trim().toString()] || (() => {
}), Zj = 0;
function al(t) {
  const [r, a] = S.useState(Qj());
  return xt(() => {
    t || a((o) => o ?? String(Zj++));
  }, [t]), t || (r ? `radix-${r}` : "");
}
Kj(al, "useId");
var Jj = Object.defineProperty, Wj = (t, r) => Jj(t, "name", { value: r, configurable: !0 }), by = jr[" useInsertionEffect ".trim().toString()];
function ci(t) {
  const r = S.useRef(t);
  return typeof by == "function" ? by(() => {
    r.current = t;
  }) : xt(() => {
    r.current = t;
  }), S.useMemo(() => ((...a) => {
    var o;
    return (o = r.current) == null ? void 0 : o.call(r, ...a);
  }), []);
}
Wj(ci, "useCallbackRef");
var eR = Object.defineProperty, Rt = (t, r) => eR(t, "name", { value: r, configurable: !0 }), vp = "dismissableLayer.update", tR = "dismissableLayer.pointerDownOutside", nR = "dismissableLayer.focusOutside", Sy, u0 = S.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), d0 = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Rt(function(r, a) {
    const {
      disableOutsidePointerEvents: o = !1,
      deferPointerDownOutside: c = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: p,
      onFocusOutside: g,
      onInteractOutside: h,
      onDismiss: m,
      ...y
    } = r, x = S.useContext(u0), [w, b] = S.useState(null), R = (w == null ? void 0 : w.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, C] = S.useState({}), j = ut(a, b), D = Array.from(x.layers), [_] = [
      ...x.layersWithOutsidePointerEventsDisabled
    ].slice(-1), T = _ ? D.indexOf(_) : -1, A = w ? D.indexOf(w) : -1, O = x.layersWithOutsidePointerEventsDisabled.size > 0 || o, N = A >= T, z = S.useRef(!1), V = p0(
      (ae) => {
        p == null || p(ae), h == null || h(ae), ae.defaultPrevented || m == null || m();
      },
      {
        ownerDocument: R,
        deferPointerDownOutside: c,
        isDeferredPointerDownOutsideRef: z,
        dismissableSurfaces: x.dismissableSurfaces,
        shouldHandlePointerDownOutside: S.useCallback(
          (ae) => {
            if (!(ae instanceof Node))
              return !1;
            const ue = [...x.branches].some(
              (pe) => pe.contains(ae)
            );
            return N && !ue;
          },
          [x.branches, N]
        )
      }
    ), L = g0((ae) => {
      if (c && z.current)
        return;
      const ue = ae.target;
      [...x.branches].some((ge) => ge.contains(ue)) || (g == null || g(ae), h == null || h(ae), ae.defaultPrevented || m == null || m());
    }, R), q = w ? A === D.length - 1 : !1, te = ci((ae) => {
      ae.key === "Escape" && (ae.isComposing || ae.keyCode === 229 || (f == null || f(ae), !ae.defaultPrevented && m && (ae.preventDefault(), m())));
    });
    return S.useEffect(() => {
      if (q)
        return R.addEventListener("keydown", te, { capture: !0 }), () => R.removeEventListener("keydown", te, { capture: !0 });
    }, [R, q, te]), S.useEffect(() => {
      if (w)
        return o && (x.layersWithOutsidePointerEventsDisabled.size === 0 && (Sy = R.body.style.pointerEvents, R.body.style.pointerEvents = "none"), x.layersWithOutsidePointerEventsDisabled.add(w)), x.layers.add(w), xp(), () => {
          o && (x.layersWithOutsidePointerEventsDisabled.delete(w), x.layersWithOutsidePointerEventsDisabled.size === 0 && (R.body.style.pointerEvents = Sy));
        };
    }, [w, R, o, x]), S.useEffect(() => () => {
      w && (x.layers.delete(w), x.layersWithOutsidePointerEventsDisabled.delete(w), xp());
    }, [w, x]), S.useEffect(() => {
      const ae = /* @__PURE__ */ Rt(() => C({}), "handleUpdate");
      return document.addEventListener(vp, ae), () => document.removeEventListener(vp, ae);
    }, []), /* @__PURE__ */ s.jsx(
      yt.div,
      {
        ...y,
        ref: j,
        style: {
          pointerEvents: O ? N ? "auto" : "none" : void 0,
          ...r.style
        },
        onFocusCapture: rt(r.onFocusCapture, L.onFocusCapture),
        onBlurCapture: rt(r.onBlurCapture, L.onBlurCapture),
        onPointerDownCapture: rt(
          r.onPointerDownCapture,
          V.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), wy = /* @__PURE__ */ Rt(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function f0() {
  const t = S.useContext(u0), [r, a] = S.useState(null);
  return S.useEffect(() => {
    if (r)
      return t.dismissableSurfaces.add(r), r.addEventListener("click", wy), () => {
        t.dismissableSurfaces.delete(r), r.removeEventListener("click", wy);
      };
  }, [r, t.dismissableSurfaces]), a;
}
Rt(f0, "useDismissableLayerSurface");
var iR = /* @__PURE__ */ Rt(() => !0, "IS_TRUE");
function p0(t, r) {
  const {
    ownerDocument: a = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: o = !1,
    isDeferredPointerDownOutsideRef: c,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: p = iR
  } = r, g = ci(t), h = S.useRef(!1), m = S.useRef(!1), y = S.useRef(/* @__PURE__ */ new Map()), x = S.useRef((w) => {
  });
  return S.useEffect(() => {
    let w = !0;
    const b = /* @__PURE__ */ new Set();
    function R() {
      m.current = !1, c.current = !1, y.current.clear();
    }
    Rt(R, "resetOutsideInteraction");
    function C() {
      return Array.from(y.current.values()).some(Boolean);
    }
    Rt(C, "isOutsideInteractionIntercepted");
    function j(O) {
      if (!m.current)
        return;
      const N = O.target;
      if (N instanceof Node && [...f].some((V) => V.contains(N)) || y.current.set(O.type, !0), O.type === "click") {
        const V = window.setTimeout(() => {
          b.delete(V), m.current && x.current(O);
        }, 0);
        b.add(V);
      }
    }
    Rt(j, "handleInteractionCapture");
    function D(O) {
      m.current && y.current.set(O.type, !1);
    }
    Rt(D, "handleInteractionBubble");
    const _ = /* @__PURE__ */ Rt((O) => {
      if (O.target && !h.current) {
        let N = function() {
          a.removeEventListener("click", x.current);
          const V = C();
          R(), V || ig(
            tR,
            g,
            z,
            { discrete: !0 }
          );
        };
        if (Rt(N, "handleAndDispatchPointerDownOutsideEvent"), !p(O.target)) {
          a.removeEventListener("click", x.current), R(), h.current = !1;
          return;
        }
        const z = { originalEvent: O };
        m.current = !0, c.current = o && O.button === 0, y.current.clear(), !o || O.button !== 0 ? N() : (a.removeEventListener("click", x.current), x.current = (V) => {
          if (V.isTrusted) {
            N();
            return;
          }
          queueMicrotask(() => {
            w && m.current && N();
          });
        }, a.addEventListener("click", x.current, { once: !0 }));
      } else
        a.removeEventListener("click", x.current), R();
      h.current = !1;
    }, "handlePointerDown"), T = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const O of T)
      a.addEventListener(O, j, !0), a.addEventListener(O, D);
    const A = window.setTimeout(() => {
      b.delete(A), a.addEventListener("pointerdown", _);
    }, 0);
    return b.add(A), () => {
      w = !1, R();
      for (const O of b)
        window.clearTimeout(O);
      a.removeEventListener("pointerdown", _), a.removeEventListener("click", x.current);
      for (const O of T)
        a.removeEventListener(O, j, !0), a.removeEventListener(O, D);
    };
  }, [
    a,
    g,
    o,
    c,
    f,
    p
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ Rt(() => h.current = !0, "onPointerDownCapture")
  };
}
Rt(p0, "usePointerDownOutside");
function g0(t, r = globalThis == null ? void 0 : globalThis.document) {
  const a = ci(t), o = S.useRef(!1);
  return S.useEffect(() => {
    const c = /* @__PURE__ */ Rt((f) => {
      f.target && !o.current && ig(nR, a, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return r.addEventListener("focusin", c), () => r.removeEventListener("focusin", c);
  }, [r, a]), {
    onFocusCapture: /* @__PURE__ */ Rt(() => o.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ Rt(() => o.current = !1, "onBlurCapture")
  };
}
Rt(g0, "useFocusOutside");
function xp() {
  const t = new CustomEvent(vp);
  document.dispatchEvent(t);
}
Rt(xp, "dispatchUpdate");
function ig(t, r, a, { discrete: o }) {
  const c = a.originalEvent.target, f = new CustomEvent(t, { bubbles: !1, cancelable: !0, detail: a });
  r && c.addEventListener(t, r, { once: !0 }), o ? o0(c, f) : c.dispatchEvent(f);
}
Rt(ig, "handleAndDispatchCustomEvent");
var rR = Object.defineProperty, Ct = (t, r) => rR(t, "name", { value: r, configurable: !0 }), Vf = "focusScope.autoFocusOnMount", qf = "focusScope.autoFocusOnUnmount", _y = { bubbles: !1, cancelable: !0 }, m0 = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Ct(function(r, a) {
    const {
      loop: o = !1,
      trapped: c = !1,
      branches: f,
      onMountAutoFocus: p,
      onUnmountAutoFocus: g,
      ...h
    } = r, [m, y] = S.useState(null), x = ci(p), w = ci(g), b = S.useRef(null), R = ut(a, y), C = S.useRef(f);
    S.useEffect(() => {
      C.current = f;
    });
    const j = S.useCallback(
      (T) => {
        if (!T)
          return !1;
        if (m != null && m.contains(T))
          return !0;
        const A = C.current;
        return A ? A.some((O) => O.contains(T)) : !1;
      },
      [m]
    ), D = S.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    S.useEffect(() => {
      if (!c)
        return;
      function T(z) {
        if (D.paused || !m)
          return;
        const V = z.target;
        j(V) ? b.current = V : Ii(b.current, { select: !0 });
      }
      Ct(T, "handleFocusIn");
      function A(z) {
        if (D.paused || !m)
          return;
        const V = z.relatedTarget;
        V !== null && (j(V) || Ii(b.current, { select: !0 }));
      }
      Ct(A, "handleFocusOut");
      function O(z) {
        if (document.activeElement === document.body && !j(b.current)) {
          for (const L of z)
            if (L.removedNodes.length > 0) {
              Ii(m);
              return;
            }
        }
      }
      Ct(O, "handleMutations"), document.addEventListener("focusin", T), document.addEventListener("focusout", A);
      const N = new MutationObserver(O);
      return m && N.observe(m, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", T), document.removeEventListener("focusout", A), N.disconnect();
      };
    }, [c, m, D.paused, j]), S.useEffect(() => {
      if (m) {
        Cy.add(D);
        const T = document.activeElement;
        if (!m.contains(T)) {
          const O = new CustomEvent(Vf, _y);
          m.addEventListener(Vf, x), m.dispatchEvent(O), O.defaultPrevented || (y0(C0(rg(m)), { select: !0 }), document.activeElement === T && Ii(m));
        }
        return () => {
          m.removeEventListener(Vf, x);
          const O = m.ownerDocument, N = CustomEvent;
          setTimeout(() => {
            const z = new N(qf, _y);
            m.addEventListener(qf, w), m.dispatchEvent(z), z.defaultPrevented || Ii(T ?? O.body, { select: !0 }), m.removeEventListener(qf, w), Cy.remove(D);
          }, 0);
        };
      }
    }, [m, x, w, D]);
    const _ = S.useCallback(
      (T) => {
        if (!o && !c || D.paused || T.nativeEvent.isComposing || T.keyCode === 229)
          return;
        const A = T.key === "Tab" && !T.altKey && !T.ctrlKey && !T.metaKey, O = document.activeElement;
        if (A && O) {
          const N = T.currentTarget, [z, V] = b0(N);
          z && V ? !T.shiftKey && O === V ? (T.preventDefault(), o && Ii(z, { select: !0 })) : T.shiftKey && O === z && (T.preventDefault(), o && Ii(V, { select: !0 })) : O === N && T.preventDefault();
        }
      },
      [o, c, D.paused]
    );
    return /* @__PURE__ */ s.jsx(yt.div, { tabIndex: -1, ...h, ref: R, onKeyDown: _ });
  }, "FocusScope")
), h0 = S.createContext(null);
function v0({ registry: t, children: r }) {
  return t ? /* @__PURE__ */ s.jsx(h0.Provider, { value: t, children: r }) : r;
}
Ct(v0, "FocusScopeBranchProvider");
function x0() {
  const [t, r] = S.useState([]), a = S.useMemo(
    () => ({
      add: /* @__PURE__ */ Ct((o) => r((c) => c.includes(o) ? c : [...c, o]), "add"),
      remove: /* @__PURE__ */ Ct((o) => r((c) => c.filter((f) => f !== o)), "remove")
    }),
    []
  );
  return { nodes: t, registry: a };
}
Ct(x0, "useFocusScopeBranchRegistry");
function aR(t) {
  const r = S.useContext(h0);
  S.useEffect(() => {
    if (!(!t || !r))
      return r.add(t), () => r.remove(t);
  }, [t, r]);
}
Ct(aR, "useFocusScopeBranch");
function y0(t, { select: r = !1 } = {}) {
  const a = document.activeElement;
  for (const o of t)
    if (Ii(o, { select: r }), document.activeElement !== a) return;
}
Ct(y0, "focusFirst");
function b0(t) {
  const r = rg(t), a = yp(r, t), o = yp(r.reverse(), t);
  return [a, o];
}
Ct(b0, "getTabbableEdges");
function rg(t) {
  const r = [], o = t.ownerDocument.createTreeWalker(t, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ Ct((c) => {
      const f = c.tagName === "INPUT" && c.type === "hidden";
      return c.disabled || c.hidden || f ? NodeFilter.FILTER_SKIP : c.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; o.nextNode(); )
    r.push(o.currentNode);
  return r;
}
Ct(rg, "getTabbableCandidates");
function yp(t, r) {
  const a = typeof r.checkVisibility == "function" && r.checkVisibility({ checkVisibilityCSS: !0 });
  for (const o of t)
    if (!(a ? !o.checkVisibility({ checkVisibilityCSS: !0 }) : S0(o, { upTo: r })))
      return o;
}
Ct(yp, "findVisible");
function S0(t, { upTo: r }) {
  if (getComputedStyle(t).visibility === "hidden") return !0;
  for (; t; ) {
    if (r !== void 0 && t === r) return !1;
    if (getComputedStyle(t).display === "none") return !0;
    t = t.parentElement;
  }
  return !1;
}
Ct(S0, "isHidden");
function w0(t) {
  return t.tagName === "INPUT" && typeof t.select == "function";
}
Ct(w0, "isSelectableInput");
function Ii(t, { select: r = !1 } = {}) {
  if (t && t.focus) {
    const o = (t.ownerDocument ?? document).activeElement;
    t.focus({ preventScroll: !0 }), t !== o && w0(t) && r && t.select();
  }
}
Ct(Ii, "focus");
var Cy = _0();
function _0() {
  let t = [];
  return {
    add(r) {
      const a = t[0];
      r !== a && (a == null || a.pause()), t = bp(t, r), t.unshift(r);
    },
    remove(r) {
      var a;
      t = bp(t, r), (a = t[0]) == null || a.resume();
    }
  };
}
Ct(_0, "createFocusScopesStack");
function bp(t, r) {
  const a = [...t], o = a.indexOf(r);
  return o !== -1 && a.splice(o, 1), a;
}
Ct(bp, "arrayRemove");
function C0(t) {
  return t.filter((r) => r.tagName !== "A");
}
Ct(C0, "removeLinks");
var lR = Object.defineProperty, oR = (t, r) => lR(t, "name", { value: r, configurable: !0 }), j0 = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ oR(function(r, a) {
    var h;
    const { container: o, ...c } = r, [f, p] = S.useState(!1);
    xt(() => p(!0), []);
    const g = o || f && ((h = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : h.body);
    return g ? aa.createPortal(/* @__PURE__ */ s.jsx(yt.div, { ...c, ref: a }), g) : null;
  }, "Portal")
), sR = Object.defineProperty, ag = (t, r) => sR(t, "name", { value: r, configurable: !0 }), ac = 0, ai = null;
function cR(t) {
  return Vc(), t.children;
}
ag(cR, "FocusGuards");
function Vc() {
  S.useEffect(() => {
    ai || (ai = { start: Sp(), end: Sp() });
    const { start: t, end: r } = ai;
    return document.body.firstElementChild !== t && document.body.insertAdjacentElement("afterbegin", t), document.body.lastElementChild !== r && document.body.insertAdjacentElement("beforeend", r), ac++, () => {
      ac === 1 && (ai == null || ai.start.remove(), ai == null || ai.end.remove(), ai = null), ac = Math.max(0, ac - 1);
    };
  }, []);
}
ag(Vc, "useFocusGuards");
function Sp() {
  const t = document.createElement("span");
  return t.setAttribute("data-radix-focus-guard", ""), t.tabIndex = 0, t.style.outline = "none", t.style.opacity = "0", t.style.position = "fixed", t.style.pointerEvents = "none", t;
}
ag(Sp, "createFocusGuard");
var li = function() {
  return li = Object.assign || function(r) {
    for (var a, o = 1, c = arguments.length; o < c; o++) {
      a = arguments[o];
      for (var f in a) Object.prototype.hasOwnProperty.call(a, f) && (r[f] = a[f]);
    }
    return r;
  }, li.apply(this, arguments);
};
function R0(t, r) {
  var a = {};
  for (var o in t) Object.prototype.hasOwnProperty.call(t, o) && r.indexOf(o) < 0 && (a[o] = t[o]);
  if (t != null && typeof Object.getOwnPropertySymbols == "function")
    for (var c = 0, o = Object.getOwnPropertySymbols(t); c < o.length; c++)
      r.indexOf(o[c]) < 0 && Object.prototype.propertyIsEnumerable.call(t, o[c]) && (a[o[c]] = t[o[c]]);
  return a;
}
function uR(t, r, a) {
  if (a || arguments.length === 2) for (var o = 0, c = r.length, f; o < c; o++)
    (f || !(o in r)) && (f || (f = Array.prototype.slice.call(r, 0, o)), f[o] = r[o]);
  return t.concat(f || Array.prototype.slice.call(r));
}
var xc = "right-scroll-bar-position", yc = "width-before-scroll-bar", dR = "with-scroll-bars-hidden", fR = "--removed-body-scroll-bar-size";
function $f(t, r) {
  return typeof t == "function" ? t(r) : t && (t.current = r), t;
}
function pR(t, r) {
  var a = S.useState(function() {
    return {
      // value
      value: t,
      // last callback
      callback: r,
      // "memoized" public interface
      facade: {
        get current() {
          return a.value;
        },
        set current(o) {
          var c = a.value;
          c !== o && (a.value = o, a.callback(o, c));
        }
      }
    };
  })[0];
  return a.callback = r, a.facade;
}
var gR = typeof window < "u" ? S.useLayoutEffect : S.useEffect, jy = /* @__PURE__ */ new WeakMap();
function mR(t, r) {
  var a = pR(null, function(o) {
    return t.forEach(function(c) {
      return $f(c, o);
    });
  });
  return gR(function() {
    var o = jy.get(a);
    if (o) {
      var c = new Set(o), f = new Set(t), p = a.current;
      c.forEach(function(g) {
        f.has(g) || $f(g, null);
      }), f.forEach(function(g) {
        c.has(g) || $f(g, p);
      });
    }
    jy.set(a, t);
  }, [t]), a;
}
function hR(t) {
  return t;
}
function vR(t, r) {
  r === void 0 && (r = hR);
  var a = [], o = !1, c = {
    read: function() {
      if (o)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return a.length ? a[a.length - 1] : t;
    },
    useMedium: function(f) {
      var p = r(f, o);
      return a.push(p), function() {
        a = a.filter(function(g) {
          return g !== p;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (o = !0; a.length; ) {
        var p = a;
        a = [], p.forEach(f);
      }
      a = {
        push: function(g) {
          return f(g);
        },
        filter: function() {
          return a;
        }
      };
    },
    assignMedium: function(f) {
      o = !0;
      var p = [];
      if (a.length) {
        var g = a;
        a = [], g.forEach(f), p = a;
      }
      var h = function() {
        var y = p;
        p = [], y.forEach(f);
      }, m = function() {
        return Promise.resolve().then(h);
      };
      m(), a = {
        push: function(y) {
          p.push(y), m();
        },
        filter: function(y) {
          return p = p.filter(y), a;
        }
      };
    }
  };
  return c;
}
function xR(t) {
  t === void 0 && (t = {});
  var r = vR(null);
  return r.options = li({ async: !0, ssr: !1 }, t), r;
}
var E0 = function(t) {
  var r = t.sideCar, a = R0(t, ["sideCar"]);
  if (!r)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var o = r.read();
  if (!o)
    throw new Error("Sidecar medium not found");
  return S.createElement(o, li({}, a));
};
E0.isSideCarExport = !0;
function yR(t, r) {
  return t.useMedium(r), E0;
}
var D0 = xR(), Yf = function() {
}, qc = S.forwardRef(function(t, r) {
  var a = S.useRef(null), o = S.useState({
    onScrollCapture: Yf,
    onWheelCapture: Yf,
    onTouchMoveCapture: Yf
  }), c = o[0], f = o[1], p = t.forwardProps, g = t.children, h = t.className, m = t.removeScrollBar, y = t.enabled, x = t.shards, w = t.sideCar, b = t.noRelative, R = t.noIsolation, C = t.inert, j = t.allowPinchZoom, D = t.as, _ = D === void 0 ? "div" : D, T = t.gapMode, A = R0(t, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), O = w, N = mR([a, r]), z = li(li({}, A), c);
  return S.createElement(
    S.Fragment,
    null,
    y && S.createElement(O, { sideCar: D0, removeScrollBar: m, shards: x, noRelative: b, noIsolation: R, inert: C, setCallbacks: f, allowPinchZoom: !!j, lockRef: a, gapMode: T }),
    p ? S.cloneElement(S.Children.only(g), li(li({}, z), { ref: N })) : S.createElement(_, li({}, z, { className: h, ref: N }), g)
  );
});
qc.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
qc.classNames = {
  fullWidth: yc,
  zeroRight: xc
};
var bR = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function SR() {
  if (!document)
    return null;
  var t = document.createElement("style");
  t.type = "text/css";
  var r = bR();
  return r && t.setAttribute("nonce", r), t;
}
function wR(t, r) {
  t.styleSheet ? t.styleSheet.cssText = r : t.appendChild(document.createTextNode(r));
}
function _R(t) {
  var r = document.head || document.getElementsByTagName("head")[0];
  r.appendChild(t);
}
var CR = function() {
  var t = 0, r = null;
  return {
    add: function(a) {
      t == 0 && (r = SR()) && (wR(r, a), _R(r)), t++;
    },
    remove: function() {
      t--, !t && r && (r.parentNode && r.parentNode.removeChild(r), r = null);
    }
  };
}, jR = function() {
  var t = CR();
  return function(r, a) {
    S.useEffect(function() {
      return t.add(r), function() {
        t.remove();
      };
    }, [r && a]);
  };
}, A0 = function() {
  var t = jR(), r = function(a) {
    var o = a.styles, c = a.dynamic;
    return t(o, c), null;
  };
  return r;
}, RR = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, Xf = function(t) {
  return parseInt(t || "", 10) || 0;
}, ER = function(t) {
  var r = window.getComputedStyle(document.body), a = r[t === "padding" ? "paddingLeft" : "marginLeft"], o = r[t === "padding" ? "paddingTop" : "marginTop"], c = r[t === "padding" ? "paddingRight" : "marginRight"];
  return [Xf(a), Xf(o), Xf(c)];
}, DR = function(t) {
  if (t === void 0 && (t = "margin"), typeof window > "u")
    return RR;
  var r = ER(t), a = document.documentElement.clientWidth, o = window.innerWidth;
  return {
    left: r[0],
    top: r[1],
    right: r[2],
    gap: Math.max(0, o - a + r[2] - r[0])
  };
}, AR = A0(), el = "data-scroll-locked", TR = function(t, r, a, o) {
  var c = t.left, f = t.top, p = t.right, g = t.gap;
  return a === void 0 && (a = "margin"), `
  .`.concat(dR, ` {
   overflow: hidden `).concat(o, `;
   padding-right: `).concat(g, "px ").concat(o, `;
  }
  body[`).concat(el, `] {
    overflow: hidden `).concat(o, `;
    overscroll-behavior: contain;
    `).concat([
    r && "position: relative ".concat(o, ";"),
    a === "margin" && `
    padding-left: `.concat(c, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(p, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(g, "px ").concat(o, `;
    `),
    a === "padding" && "padding-right: ".concat(g, "px ").concat(o, ";")
  ].filter(Boolean).join(""), `
  }
  
  .`).concat(xc, ` {
    right: `).concat(g, "px ").concat(o, `;
  }
  
  .`).concat(yc, ` {
    margin-right: `).concat(g, "px ").concat(o, `;
  }
  
  .`).concat(xc, " .").concat(xc, ` {
    right: 0 `).concat(o, `;
  }
  
  .`).concat(yc, " .").concat(yc, ` {
    margin-right: 0 `).concat(o, `;
  }
  
  body[`).concat(el, `] {
    `).concat(fR, ": ").concat(g, `px;
  }
`);
}, Ry = function() {
  var t = parseInt(document.body.getAttribute(el) || "0", 10);
  return isFinite(t) ? t : 0;
}, OR = function() {
  S.useEffect(function() {
    return document.body.setAttribute(el, (Ry() + 1).toString()), function() {
      var t = Ry() - 1;
      t <= 0 ? document.body.removeAttribute(el) : document.body.setAttribute(el, t.toString());
    };
  }, []);
}, NR = function(t) {
  var r = t.noRelative, a = t.noImportant, o = t.gapMode, c = o === void 0 ? "margin" : o;
  OR();
  var f = S.useMemo(function() {
    return DR(c);
  }, [c]);
  return S.createElement(AR, { styles: TR(f, !r, c, a ? "" : "!important") });
}, wp = !1;
if (typeof window < "u")
  try {
    var lc = Object.defineProperty({}, "passive", {
      get: function() {
        return wp = !0, !0;
      }
    });
    window.addEventListener("test", lc, lc), window.removeEventListener("test", lc, lc);
  } catch {
    wp = !1;
  }
var Za = wp ? { passive: !1 } : !1, IR = function(t) {
  return t.tagName === "TEXTAREA";
}, T0 = function(t, r) {
  if (!(t instanceof Element))
    return !1;
  var a = window.getComputedStyle(t);
  return (
    // not-not-scrollable
    a[r] !== "hidden" && // contains scroll inside self
    !(a.overflowY === a.overflowX && !IR(t) && a[r] === "visible")
  );
}, MR = function(t) {
  return T0(t, "overflowY");
}, zR = function(t) {
  return T0(t, "overflowX");
}, Ey = function(t, r) {
  var a = r.ownerDocument, o = r;
  do {
    typeof ShadowRoot < "u" && o instanceof ShadowRoot && (o = o.host);
    var c = O0(t, o);
    if (c) {
      var f = N0(t, o), p = f[1], g = f[2];
      if (p > g)
        return !0;
    }
    o = o.parentNode;
  } while (o && o !== a.body);
  return !1;
}, kR = function(t) {
  var r = t.scrollTop, a = t.scrollHeight, o = t.clientHeight;
  return [
    r,
    a,
    o
  ];
}, BR = function(t) {
  var r = t.scrollLeft, a = t.scrollWidth, o = t.clientWidth;
  return [
    r,
    a,
    o
  ];
}, O0 = function(t, r) {
  return t === "v" ? MR(r) : zR(r);
}, N0 = function(t, r) {
  return t === "v" ? kR(r) : BR(r);
}, HR = function(t, r) {
  return t === "h" && r === "rtl" ? -1 : 1;
}, PR = function(t, r, a, o, c) {
  var f = HR(t, window.getComputedStyle(r).direction), p = f * o, g = a.target, h = r.contains(g), m = !1, y = p > 0, x = 0, w = 0;
  do {
    if (!g)
      break;
    var b = N0(t, g), R = b[0], C = b[1], j = b[2], D = C - j - f * R;
    (R || D) && O0(t, g) && (x += D, w += R);
    var _ = g.parentNode;
    g = _ && _.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? _.host : _;
  } while (
    // portaled content
    !h && g !== document.body || // self content
    h && (r.contains(g) || r === g)
  );
  return (y && Math.abs(x) < 1 || !y && Math.abs(w) < 1) && (m = !0), m;
}, oc = function(t) {
  return "changedTouches" in t ? [t.changedTouches[0].clientX, t.changedTouches[0].clientY] : [0, 0];
}, Dy = function(t) {
  return [t.deltaX, t.deltaY];
}, Ay = function(t) {
  return t && "current" in t ? t.current : t;
}, LR = function(t, r) {
  return t[0] === r[0] && t[1] === r[1];
}, UR = function(t) {
  return `
  .block-interactivity-`.concat(t, ` {pointer-events: none;}
  .allow-interactivity-`).concat(t, ` {pointer-events: all;}
`);
}, GR = 0, Ja = [];
function FR(t) {
  var r = S.useRef([]), a = S.useRef([0, 0]), o = S.useRef(), c = S.useState(GR++)[0], f = S.useState(A0)[0], p = S.useRef(t);
  S.useEffect(function() {
    p.current = t;
  }, [t]), S.useEffect(function() {
    if (t.inert) {
      document.body.classList.add("block-interactivity-".concat(c));
      var C = uR([t.lockRef.current], (t.shards || []).map(Ay), !0).filter(Boolean);
      return C.forEach(function(j) {
        return j.classList.add("allow-interactivity-".concat(c));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(c)), C.forEach(function(j) {
          return j.classList.remove("allow-interactivity-".concat(c));
        });
      };
    }
  }, [t.inert, t.lockRef.current, t.shards]);
  var g = S.useCallback(function(C, j) {
    if ("touches" in C && C.touches.length === 2 || C.type === "wheel" && C.ctrlKey)
      return !p.current.allowPinchZoom;
    var D = oc(C), _ = a.current, T = "deltaX" in C ? C.deltaX : _[0] - D[0], A = "deltaY" in C ? C.deltaY : _[1] - D[1], O, N = C.target, z = Math.abs(T) > Math.abs(A) ? "h" : "v";
    if ("touches" in C && z === "h" && N.type === "range")
      return !1;
    var V = window.getSelection(), L = V && V.anchorNode, q = L ? L === N || L.contains(N) : !1;
    if (q)
      return !1;
    var te = Ey(z, N);
    if (!te)
      return !0;
    if (te ? O = z : (O = z === "v" ? "h" : "v", te = Ey(z, N)), !te)
      return !1;
    if (!o.current && "changedTouches" in C && (T || A) && (o.current = O), !O)
      return !0;
    var ae = o.current || O;
    return PR(ae, j, C, ae === "h" ? T : A);
  }, []), h = S.useCallback(function(C) {
    var j = C;
    if (!(!Ja.length || Ja[Ja.length - 1] !== f)) {
      var D = "deltaY" in j ? Dy(j) : oc(j), _ = r.current.filter(function(O) {
        return O.name === j.type && (O.target === j.target || j.target === O.shadowParent) && LR(O.delta, D);
      })[0];
      if (_ && _.should) {
        j.cancelable && j.preventDefault();
        return;
      }
      if (!_) {
        var T = (p.current.shards || []).map(Ay).filter(Boolean).filter(function(O) {
          return O.contains(j.target);
        }), A = T.length > 0 ? g(j, T[0]) : !p.current.noIsolation;
        A && j.cancelable && j.preventDefault();
      }
    }
  }, []), m = S.useCallback(function(C, j, D, _) {
    var T = { name: C, delta: j, target: D, should: _, shadowParent: VR(D) };
    r.current.push(T), setTimeout(function() {
      r.current = r.current.filter(function(A) {
        return A !== T;
      });
    }, 1);
  }, []), y = S.useCallback(function(C) {
    a.current = oc(C), o.current = void 0;
  }, []), x = S.useCallback(function(C) {
    m(C.type, Dy(C), C.target, g(C, t.lockRef.current));
  }, []), w = S.useCallback(function(C) {
    m(C.type, oc(C), C.target, g(C, t.lockRef.current));
  }, []);
  S.useEffect(function() {
    return Ja.push(f), t.setCallbacks({
      onScrollCapture: x,
      onWheelCapture: x,
      onTouchMoveCapture: w
    }), document.addEventListener("wheel", h, Za), document.addEventListener("touchmove", h, Za), document.addEventListener("touchstart", y, Za), function() {
      Ja = Ja.filter(function(C) {
        return C !== f;
      }), document.removeEventListener("wheel", h, Za), document.removeEventListener("touchmove", h, Za), document.removeEventListener("touchstart", y, Za);
    };
  }, []);
  var b = t.removeScrollBar, R = t.inert;
  return S.createElement(
    S.Fragment,
    null,
    R ? S.createElement(f, { styles: UR(c) }) : null,
    b ? S.createElement(NR, { noRelative: t.noRelative, gapMode: t.gapMode }) : null
  );
}
function VR(t) {
  for (var r = null; t !== null; )
    t instanceof ShadowRoot && (r = t.host, t = t.host), t = t.parentNode;
  return r;
}
const qR = yR(D0, FR);
var lg = S.forwardRef(function(t, r) {
  return S.createElement(qc, li({}, t, { ref: r, sideCar: qR }));
});
lg.classNames = qc.classNames;
var $R = Object.defineProperty, Li = (t, r) => $R(t, "name", { value: r, configurable: !0 }), mo = /* @__PURE__ */ new WeakMap(), sc = /* @__PURE__ */ new WeakMap(), Kf = 0, Qf = /* @__PURE__ */ new Map(), YR = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), XR = "[aria-live], [data-radix-aria-hidden-exclude]", _p = "radix-aria-hidden-exclude-mount", Cp = "radix-aria-hidden-exclude-unmount";
function KR(t) {
  t.dispatchEvent(new Event(_p, { bubbles: !0, composed: !0 }));
}
Li(KR, "notifyExcludedElementMounted");
function QR(t) {
  t.dispatchEvent(
    new Event(Cp, { bubbles: !0, composed: !0 })
  );
}
Li(QR, "notifyExcludedElementUnmounting");
function og(t) {
  return t && (t.host || og(t.parentNode));
}
Li(og, "unwrapHost");
function I0(t, r) {
  const a = /* @__PURE__ */ new Set();
  for (const o of r)
    if (t.contains(o))
      a.add(o);
    else {
      const c = og(o);
      c && t.contains(c) && a.add(c);
    }
  return a;
}
Li(I0, "correctTargets");
function sg(t, r, a, o) {
  const c = I0(r, t), f = Qf.get(a) ?? /* @__PURE__ */ new WeakMap();
  Qf.set(a, f);
  const p = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new WeakSet(), h = new Set(c);
  for (const O of r.querySelectorAll(XR))
    h.add(O);
  let m = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Set(), x = !1;
  return w(r, h), Kf++, r.addEventListener(_p, D), r.addEventListener(Cp, _), () => {
    x = !0, r.removeEventListener(_p, D), r.removeEventListener(Cp, _);
    for (const O of p)
      R(O);
    Kf--, Kf || (mo = /* @__PURE__ */ new WeakMap(), sc = /* @__PURE__ */ new WeakMap(), Qf.clear());
  };
  function w(O, N) {
    m = /* @__PURE__ */ new Set(), y = new Set(h);
    for (const z of N)
      T(z);
    A(O), m.clear(), y.clear();
  }
  function b(O) {
    const N = O.getAttribute(o), z = o === "inert" ? N !== null : N !== null && N !== "false", V = (mo.get(O) || 0) + 1, L = (f.get(O) || 0) + 1;
    mo.set(O, V), f.set(O, L), p.add(O), V === 1 && z && sc.set(O, !0), L === 1 && O.setAttribute(a, "true"), z || O.setAttribute(o, "true");
  }
  function R(O) {
    const N = mo.get(O) - 1, z = f.get(O) - 1;
    mo.set(O, N), f.set(O, z), p.delete(O), N || (sc.has(O) || O.removeAttribute(o), sc.delete(O)), z || O.removeAttribute(a);
  }
  function C(O) {
    for (const N of h)
      if (O.contains(N))
        return !0;
    return !1;
  }
  function j(O) {
    for (const N of h)
      if (N.contains(O))
        return !0;
    return !1;
  }
  function D(O) {
    const N = O.target;
    let z = null, V = !1, L = N;
    for (; L && L !== r; ) {
      if (p.has(L)) {
        z = L;
        break;
      }
      g.has(L) && (V = !0), L = L.parentElement;
    }
    z ? (h.add(N), R(z), w(z, [N])) : V && h.add(N);
  }
  function _(O) {
    const N = O.target;
    if (!h.has(N))
      return;
    const z = [];
    let V = N.parentElement;
    for (; V && V !== r; )
      z.push(V), V = V.parentElement;
    queueMicrotask(() => {
      if (x || N.isConnected)
        return;
      h.delete(N);
      let L = null;
      for (const q of z)
        if (q.isConnected) {
          if (C(q) || j(q))
            break;
          g.has(q) && (L = q);
        }
      if (L) {
        for (const q of p)
          L.contains(q) && R(q);
        b(L);
      }
    });
  }
  function T(O) {
    !O || m.has(O) || (m.add(O), T(O.parentNode));
  }
  function A(O) {
    if (!(!O || y.has(O))) {
      g.add(O);
      for (const N of O.children)
        if (!YR.has(N.localName))
          if (m.has(N))
            A(N);
          else
            try {
              b(N);
            } catch {
            }
    }
  }
}
Li(sg, "applyAttributeToOthers");
function $c(t, r, a = "data-aria-hidden") {
  return sg(t, r, a, "aria-hidden");
}
Li($c, "hideOthers");
function M0(t, r, a = "data-inert-ed") {
  return sg(t, r, a, "inert");
}
Li(M0, "inertOthers");
function z0() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Li(z0, "supportsInert");
function ZR(t, r, a = "data-suppressed") {
  return (z0() ? M0 : $c)(t, r, a);
}
Li(ZR, "suppressOthers");
var JR = Object.defineProperty, ln = (t, r) => JR(t, "name", { value: r, configurable: !0 }), cg = "Dialog", [k0, aO] = /* @__PURE__ */ ra(cg), [WR, mi] = k0(cg), eE = /* @__PURE__ */ ln((t) => {
  const {
    __scopeDialog: r,
    children: a,
    open: o,
    defaultOpen: c,
    onOpenChange: f,
    modal: p = !0
  } = t, g = S.useRef(null), h = S.useRef(null), { nodes: m, registry: y } = x0(), [x, w] = bo({
    prop: o,
    defaultProp: c ?? !1,
    onChange: f,
    caller: cg
  }), b = al(), R = al(), [C, j] = S.useState(b), [D, _] = S.useState(R), [T, A] = S.useState(() => /* @__PURE__ */ new Set()), [O, N] = S.useState(0);
  return /* @__PURE__ */ s.jsx(
    WR,
    {
      scope: r,
      triggerRef: g,
      contentRef: h,
      contentId: D || R,
      setContentId: _,
      titleId: C || b,
      setTitleId: j,
      descriptionIds: T,
      setDescriptionIds: A,
      titlePresent: O > 0,
      descriptionPresent: T.size > 0,
      setTitleCount: N,
      open: x,
      onOpenChange: w,
      onOpenToggle: S.useCallback(() => w((z) => !z), [w]),
      modal: p,
      branchNodes: m,
      branchRegistry: y,
      children: a
    }
  );
}, "Dialog"), B0 = "DialogPortal", [tE, H0] = k0(B0, {
  forceMount: void 0
}), nE = /* @__PURE__ */ ln((t) => {
  const { __scopeDialog: r, forceMount: a, children: o, container: c } = t, f = mi(B0, r);
  return /* @__PURE__ */ s.jsx(tE, { scope: r, forceMount: a, children: S.Children.map(o, (p) => /* @__PURE__ */ s.jsx(Ao, { present: a || f.open, children: /* @__PURE__ */ s.jsx(j0, { asChild: !0, container: c, children: p }) })) });
}, "DialogPortal"), jp = "DialogOverlay", iE = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ ln(function(r, a) {
    const o = H0(jp, r.__scopeDialog), { forceMount: c = o.forceMount, ...f } = r, p = mi(jp, r.__scopeDialog);
    return p.modal ? /* @__PURE__ */ s.jsx(Ao, { present: c || p.open, children: /* @__PURE__ */ s.jsx(aE, { ...f, ref: a }) }) : null;
  }, "DialogOverlay")
), rE = /* @__PURE__ */ yr("DialogOverlay.RemoveScroll"), aE = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ln(function(r, a) {
    const { __scopeDialog: o, ...c } = r, f = mi(jp, o), p = f0(), g = ut(a, p);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ s.jsx(
        lg,
        {
          as: rE,
          allowPinchZoom: !0,
          shards: S.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((h) => ({ current: h }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ s.jsx(
            yt.div,
            {
              "data-state": ug(f.open),
              ...c,
              ref: g,
              style: { pointerEvents: "auto", ...c.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), So = "DialogContent", lE = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ ln(function(r, a) {
    const o = H0(So, r.__scopeDialog), { forceMount: c = o.forceMount, ...f } = r, p = mi(So, r.__scopeDialog);
    return /* @__PURE__ */ s.jsx(Ao, { present: c || p.open, children: p.modal ? /* @__PURE__ */ s.jsx(oE, { ...f, ref: a }) : /* @__PURE__ */ s.jsx(sE, { ...f, ref: a }) });
  }, "DialogContent")
), oE = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ln(function(r, a) {
    const o = mi(So, r.__scopeDialog), c = S.useRef(null), f = ut(a, o.contentRef, c);
    return S.useEffect(() => {
      const p = c.current;
      if (p) {
        const g = p.ownerDocument;
        return $c(/* @__PURE__ */ new Set([p]), g.body);
      }
    }, []), /* @__PURE__ */ s.jsx(
      P0,
      {
        ...r,
        ref: f,
        trapFocus: o.open,
        disableOutsidePointerEvents: o.open,
        onCloseAutoFocus: rt(r.onCloseAutoFocus, (p) => {
          var g;
          p.preventDefault(), (g = o.triggerRef.current) == null || g.focus();
        }),
        onPointerDownOutside: rt(r.onPointerDownOutside, (p) => {
          const g = p.detail.originalEvent, h = g.button === 0 && g.ctrlKey === !0;
          (g.button === 2 || h) && p.preventDefault();
        }),
        onFocusOutside: rt(
          r.onFocusOutside,
          (p) => p.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), sE = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ln(function(r, a) {
    const o = mi(So, r.__scopeDialog), c = S.useRef(!1), f = S.useRef(!1);
    return /* @__PURE__ */ s.jsx(
      P0,
      {
        ...r,
        ref: a,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (p) => {
          var g, h;
          (g = r.onCloseAutoFocus) == null || g.call(r, p), p.defaultPrevented || (c.current || (h = o.triggerRef.current) == null || h.focus(), p.preventDefault()), c.current = !1, f.current = !1;
        },
        onInteractOutside: (p) => {
          var m, y;
          (m = r.onInteractOutside) == null || m.call(r, p), p.defaultPrevented || (c.current = !0, p.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const g = p.target;
          ((y = o.triggerRef.current) == null ? void 0 : y.contains(g)) && p.preventDefault(), p.detail.originalEvent.type === "focusin" && f.current && p.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), P0 = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ln(function(r, a) {
    const {
      __scopeDialog: o,
      trapFocus: c,
      onOpenAutoFocus: f,
      onCloseAutoFocus: p,
      "aria-describedby": g,
      children: h,
      id: m,
      ...y
    } = r, x = mi(So, o);
    Vc();
    const { setContentId: w } = x;
    return xt(() => (w(Yc(m) || void 0), () => w(void 0)), [m, w]), /* @__PURE__ */ s.jsx(v0, { registry: x.branchRegistry, children: /* @__PURE__ */ s.jsx(
      m0,
      {
        asChild: !0,
        loop: !0,
        trapped: c,
        branches: x.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: p,
        children: /* @__PURE__ */ s.jsx(
          d0,
          {
            role: "dialog",
            id: x.contentId,
            "aria-labelledby": x.titlePresent ? x.titleId : void 0,
            "aria-describedby": x.descriptionPresent ? L0(g, ...x.descriptionIds) : g,
            "data-state": ug(x.open),
            ...y,
            ref: a,
            deferPointerDownOutside: !0,
            onDismiss: () => x.onOpenChange(!1),
            children: h
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), cE = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ ln(function(r, a) {
    const { __scopeDialog: o, id: c, ...f } = r, p = mi("DialogTitle", o), { setTitleCount: g, setTitleId: h } = p;
    return xt(() => (g((m) => m + 1), () => g((m) => m - 1)), [g]), xt(() => (h(Yc(c) || void 0), () => h(void 0)), [c, h]), /* @__PURE__ */ s.jsx(yt.h2, { id: p.titleId, ...f, ref: a });
  }, "DialogTitle")
), uE = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ln(function(r, a) {
    const { __scopeDialog: o, id: c, ...f } = r, p = mi("DialogDescription", o), { setDescriptionIds: g } = p, h = al(), m = Yc(c) || h;
    return xt(() => (g((y) => {
      if (y.has(m))
        return y;
      const x = new Set(y);
      return x.add(m), x;
    }), () => {
      g((y) => {
        const x = new Set(y);
        return x.delete(m), x.size === y.size ? y : x;
      });
    }), [g, m]), /* @__PURE__ */ s.jsx(yt.p, { id: m, ...f, ref: a });
  }, "DialogDescription")
), dE = "DialogClose", fE = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ ln(function(r, a) {
    const { __scopeDialog: o, ...c } = r, f = mi(dE, o);
    return /* @__PURE__ */ s.jsx(
      yt.button,
      {
        type: "button",
        ...c,
        ref: a,
        onClick: rt(r.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function L0(...t) {
  const r = /* @__PURE__ */ new Set();
  for (const a of t)
    if (typeof a == "string")
      for (const o of a.trim().split(/\s+/))
        o && r.add(o);
  return r.size > 0 ? Array.from(r).join(" ") : void 0;
}
ln(L0, "concatAriaDescribedby");
function ug(t) {
  return t ? "open" : "closed";
}
ln(ug, "getState");
function Yc(t) {
  return typeof t == "number" ? String(t) : t;
}
ln(Yc, "toValidId");
var pE = Object.defineProperty, Dt = (t, r) => pE(t, "name", { value: r, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function U0(t) {
  const r = t + "CollectionProvider", [a, o] = /* @__PURE__ */ ra(r), [c, f] = a(
    r,
    { collectionRef: { current: null }, itemMap: /* @__PURE__ */ new Map() }
  ), p = /* @__PURE__ */ Dt((C) => {
    const { scope: j, children: D } = C, _ = S.useRef(null), T = S.useRef(/* @__PURE__ */ new Map()).current;
    return /* @__PURE__ */ s.jsx(c, { scope: j, itemMap: T, collectionRef: _, children: D });
  }, "CollectionProvider");
  p.displayName = r;
  const g = t + "CollectionSlot", h = /* @__PURE__ */ yr(g), m = S.forwardRef(
    (C, j) => {
      const { scope: D, children: _ } = C, T = f(g, D), A = ut(j, T.collectionRef);
      return /* @__PURE__ */ s.jsx(h, { ref: A, children: _ });
    }
  );
  m.displayName = g;
  const y = t + "CollectionItemSlot", x = "data-radix-collection-item", w = /* @__PURE__ */ yr(y), b = S.forwardRef(
    (C, j) => {
      const { scope: D, children: _, ...T } = C, A = S.useRef(null), O = ut(j, A), N = f(y, D);
      return S.useEffect(() => (N.itemMap.set(A, { ref: A, ...T }), () => void N.itemMap.delete(A))), /* @__PURE__ */ s.jsx(w, { [x]: "", ref: O, children: _ });
    }
  );
  b.displayName = y;
  function R(C) {
    const j = f(t + "CollectionConsumer", C);
    return S.useCallback(() => {
      const _ = j.collectionRef.current;
      if (!_) return [];
      const T = Array.from(_.querySelectorAll(`[${x}]`));
      return Array.from(j.itemMap.values()).sort(
        (N, z) => T.indexOf(N.ref.current) - T.indexOf(z.ref.current)
      );
    }, [j.collectionRef, j.itemMap]);
  }
  return Dt(R, "useCollection"), [
    { Provider: p, Slot: m, ItemSlot: b },
    R,
    o
  ];
}
Dt(U0, "createCollection");
var Ty = /* @__PURE__ */ new WeakMap(), vt, yn, cc = (yn = class extends Map {
  constructor(a) {
    super(a);
    iy(this, vt);
    zf(this, vt, [...super.keys()]), Ty.set(this, !0);
  }
  set(a, o) {
    return Ty.get(this) && !this.has(a) && Lt(this, vt).push(a), super.set(a, o), this;
  }
  /**
   * Sets a key-value pair so that it ends up at the given index.
   * - Existing keys are moved
   * - Negative indices count from the end of the resulting dictionary, so
   *   inserting at -1 makes the item the last one, -2 the second to last, etc.
   * - Out-of-range indices are clamped
   */
  insert(a, o, c) {
    const f = this.has(o), p = f ? this.size : this.size + 1, g = dg(a), h = g >= 0 ? Math.min(g, p - 1) : Math.max(p + g, 0);
    if (f ? Lt(this, vt).indexOf(o) === h : h === this.size)
      return this.set(o, c), this;
    const m = Lt(this, vt).filter((x) => x !== o);
    m.splice(h, 0, o);
    const y = m.map((x) => [
      x,
      x === o ? c : this.get(x)
    ]);
    this.clear();
    for (const [x, w] of y)
      this.set(x, w);
    return this;
  }
  with(a, o, c) {
    const f = new yn(this);
    return f.insert(a, o, c), f;
  }
  before(a) {
    const o = Lt(this, vt).indexOf(a) - 1;
    if (!(o < 0))
      return this.entryAt(o);
  }
  /**
   * Sets a new key-value pair at the position before the given key.
   */
  setBefore(a, o, c) {
    const f = Lt(this, vt).indexOf(a);
    if (f === -1)
      return this;
    const p = Lt(this, vt).indexOf(o), g = p !== -1 && p < f ? f - 1 : f;
    return this.insert(g, o, c);
  }
  after(a) {
    let o = Lt(this, vt).indexOf(a);
    if (o = o === -1 || o === this.size - 1 ? -1 : o + 1, o !== -1)
      return this.entryAt(o);
  }
  /**
   * Sets a new key-value pair at the position after the given key.
   */
  setAfter(a, o, c) {
    const f = Lt(this, vt).indexOf(a);
    if (f === -1)
      return this;
    const p = Lt(this, vt).indexOf(o), g = p !== -1 && p <= f ? f : f + 1;
    return this.insert(g, o, c);
  }
  first() {
    return this.entryAt(0);
  }
  last() {
    return this.entryAt(-1);
  }
  clear() {
    return zf(this, vt, []), super.clear();
  }
  delete(a) {
    const o = super.delete(a);
    return o && Lt(this, vt).splice(Lt(this, vt).indexOf(a), 1), o;
  }
  deleteAt(a) {
    const o = this.keyAt(a);
    return o !== void 0 ? this.delete(o) : !1;
  }
  at(a) {
    const o = bc(Lt(this, vt), a);
    if (o !== void 0)
      return this.get(o);
  }
  entryAt(a) {
    const o = bc(Lt(this, vt), a);
    if (o !== void 0)
      return [o, this.get(o)];
  }
  indexOf(a) {
    return Lt(this, vt).indexOf(a);
  }
  keyAt(a) {
    return bc(Lt(this, vt), a);
  }
  from(a, o) {
    const c = this.indexOf(a);
    if (c === -1)
      return;
    let f = c + o;
    return f < 0 && (f = 0), f >= this.size && (f = this.size - 1), this.at(f);
  }
  keyFrom(a, o) {
    const c = this.indexOf(a);
    if (c === -1)
      return;
    let f = c + o;
    return f < 0 && (f = 0), f >= this.size && (f = this.size - 1), this.keyAt(f);
  }
  find(a, o) {
    let c = 0;
    for (const f of this) {
      if (Reflect.apply(a, o, [f, c, this]))
        return f;
      c++;
    }
  }
  findIndex(a, o) {
    let c = 0;
    for (const f of this) {
      if (Reflect.apply(a, o, [f, c, this]))
        return c;
      c++;
    }
    return -1;
  }
  filter(a, o) {
    const c = [];
    let f = 0;
    for (const p of this)
      Reflect.apply(a, o, [p, f, this]) && c.push(p), f++;
    return new yn(c);
  }
  map(a, o) {
    const c = [];
    let f = 0;
    for (const p of this)
      c.push([p[0], Reflect.apply(a, o, [p, f, this])]), f++;
    return new yn(c);
  }
  reduce(...a) {
    const [o, c] = a, f = a.length > 1;
    if (!f && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let p = 0, g = c;
    for (const h of this)
      p === 0 && !f ? g = h : g = Reflect.apply(o, this, [g, h, p, this]), p++;
    return g;
  }
  reduceRight(...a) {
    const [o, c] = a, f = a.length > 1;
    if (!f && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let p = c;
    for (let g = this.size - 1; g >= 0; g--) {
      const h = this.entryAt(g);
      g === this.size - 1 && !f ? p = h : p = Reflect.apply(o, this, [p, h, g, this]);
    }
    return p;
  }
  /**
   * Sorts the dictionary in place. This method mutates the dictionary and
   * returns a reference to the same object
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  sort(a) {
    if (typeof a != "function")
      throw new TypeError("OrderedDict.sort requires a compare function");
    const o = [...this.entries()].sort(a);
    this.clear();
    for (const [c, f] of o)
      this.set(c, f);
    return this;
  }
  /**
   * Returns a copy of the dictionary with its elements sorted.
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  toSorted(a) {
    if (typeof a != "function")
      throw new TypeError("OrderedDict.toSorted requires a compare function");
    const o = [...this.entries()].sort(a);
    return new yn(o);
  }
  toReversed() {
    const a = new yn();
    for (let o = this.size - 1; o >= 0; o--) {
      const c = this.keyAt(o), f = this.get(c);
      a.set(c, f);
    }
    return a;
  }
  toSpliced(...a) {
    const o = [...this.entries()];
    return o.splice(...a), new yn(o);
  }
  slice(a, o) {
    const c = new yn();
    for (const f of Lt(this, vt).slice(a, o))
      c.set(f, this.get(f));
    return c;
  }
  every(a, o) {
    let c = 0;
    for (const f of this) {
      if (!Reflect.apply(a, o, [f, c, this]))
        return !1;
      c++;
    }
    return !0;
  }
  some(a, o) {
    let c = 0;
    for (const f of this) {
      if (Reflect.apply(a, o, [f, c, this]))
        return !0;
      c++;
    }
    return !1;
  }
}, vt = new WeakMap(), Dt(yn, "OrderedDict"), yn);
function bc(t, r) {
  if ("at" in Array.prototype)
    return Array.prototype.at.call(t, r);
  const a = G0(t, r);
  return a === -1 ? void 0 : t[a];
}
Dt(bc, "at");
function G0(t, r) {
  const a = t.length, o = dg(r), c = o >= 0 ? o : a + o;
  return c < 0 || c >= a ? -1 : c;
}
Dt(G0, "toSafeIndex");
function dg(t) {
  return t !== t || t === 0 ? 0 : Math.trunc(t);
}
Dt(dg, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function gE(t) {
  const r = t + "CollectionProvider", [a, o] = /* @__PURE__ */ ra(r), [c, f] = a(r);
  c.displayName = t + "CollectionStableContextProvider";
  const [p, g] = a(r);
  p.displayName = t + "CollectionStatefulContextProvider";
  const h = /* @__PURE__ */ Dt(({ state: N, ...z }) => N ? /* @__PURE__ */ s.jsx(y, { ...z, state: N }) : /* @__PURE__ */ s.jsx(m, { ...z }), "CollectionProvider");
  h.displayName = r;
  const m = /* @__PURE__ */ Dt((N) => {
    const z = _();
    return /* @__PURE__ */ s.jsx(y, { ...N, state: z });
  }, "CollectionInit");
  m.displayName = t + "CollectionInit";
  const y = /* @__PURE__ */ Dt((N) => {
    const { scope: z, children: V, state: L } = N, q = S.useRef(null), [te, ae] = S.useState(
      null
    ), ue = ut(q, ae), [pe, ge] = L, Q = S.useRef(
      new cc()
    ), K = S.useCallback(() => {
      const J = Q.current;
      return q0(J) || J.sort(Sc), J;
    }, []);
    return S.useEffect(() => {
      if (!te)
        return;
      const J = $0(() => {
        ge((se) => {
          const ie = se.toSorted(Sc);
          return ie.some(([_e], De) => se.keyAt(De) !== _e) ? ie : se;
        });
      });
      return J.observe(te, {
        childList: !0,
        subtree: !0
      }), () => {
        J.disconnect();
      };
    }, [te, ge]), /* @__PURE__ */ s.jsx(
      c,
      {
        scope: z,
        collectionElementRef: ue,
        collectionElementRefObject: q,
        getCollection: K,
        setCollection: ge,
        registryRef: Q,
        children: /* @__PURE__ */ s.jsx(
          p,
          {
            scope: z,
            collectionElement: te,
            collection: pe,
            children: V
          }
        )
      }
    );
  }, "CollectionProviderImpl");
  y.displayName = t + "CollectionProviderImpl";
  const x = t + "CollectionSlot", w = /* @__PURE__ */ yr(x), b = S.forwardRef(
    (N, z) => {
      const { scope: V, children: L } = N, q = f(x, V), te = ut(z, q.collectionElementRef);
      return /* @__PURE__ */ s.jsx(w, { ref: te, children: L });
    }
  );
  b.displayName = x;
  const R = t + "CollectionItemSlot", C = "data-radix-collection-item", j = /* @__PURE__ */ yr(R), D = S.forwardRef(
    (N, z) => {
      const { scope: V, children: L, ...q } = N, te = S.useRef(null), ae = f(R, V), { setCollection: ue, registryRef: pe } = ae, ge = S.useRef(q);
      F0(ge.current, q) || (ge.current = q);
      const Q = ge.current, K = S.useCallback(
        (ie) => {
          const xe = pe.current;
          ie ? xe.set(ie, {
            ...ge.current,
            element: ie
          }) : te.current && xe.delete(te.current);
        },
        [pe]
      ), J = ut(z, K, te);
      xt(() => {
        const ie = te.current, xe = pe.current;
        ie && xe.has(ie) && xe.set(ie, { ...Q, element: ie });
      }, [Q, pe]);
      const se = S.useRef(null);
      return S.useEffect(() => {
        const ie = te.current, xe = se.current;
        ((xe == null ? void 0 : xe.element) ?? null) === ie && (!ie || (xe == null ? void 0 : xe.itemData) === Q) || (se.current = ie ? { element: ie, itemData: Q } : null, ue((_e) => {
          const De = new cc(_e);
          return xe && xe.element !== ie && De.delete(xe.element), ie && De.set(ie, { ...Q, element: ie }), De.sort(Sc);
        }));
      }), S.useEffect(() => () => {
        const ie = se.current;
        se.current = null, ie && ue((xe) => {
          if (!xe.has(ie.element))
            return xe;
          const _e = new cc(xe);
          return _e.delete(ie.element), _e;
        });
      }, [ue]), /* @__PURE__ */ s.jsx(j, { [C]: "", ref: J, children: L });
    }
  );
  D.displayName = R;
  function _() {
    return S.useState(new cc());
  }
  Dt(_, "useInitCollection");
  function T(N) {
    const { collection: z } = g(t + "CollectionConsumer", N);
    return z;
  }
  Dt(T, "useCollection");
  function A(N) {
    const { getCollection: z } = f(t + "CollectionConsumer", N);
    return z;
  }
  return Dt(A, "useGetCollection"), [
    { Provider: h, Slot: b, ItemSlot: D },
    {
      createCollectionScope: o,
      useCollection: T,
      useGetCollection: A,
      useInitCollection: _
    }
  ];
}
Dt(gE, "createCollection");
function F0(t, r) {
  if (t === r) return !0;
  if (typeof t != "object" || typeof r != "object" || t == null || r == null) return !1;
  const a = Object.keys(t), o = Object.keys(r);
  if (a.length !== o.length) return !1;
  for (const c of a)
    if (!Object.prototype.hasOwnProperty.call(r, c) || t[c] !== r[c]) return !1;
  return !0;
}
Dt(F0, "shallowEqual");
function V0(t, r) {
  return !!(r.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_PRECEDING);
}
Dt(V0, "isElementPreceding");
function q0(t) {
  let r;
  for (const a of t.keys()) {
    if (r) {
      const o = r.compareDocumentPosition(a);
      if (!(o & Node.DOCUMENT_POSITION_DISCONNECTED) && o & Node.DOCUMENT_POSITION_PRECEDING)
        return !1;
    }
    r = a;
  }
  return !0;
}
Dt(q0, "isInDocumentOrder");
function Sc(t, r) {
  return !t[1].element || !r[1].element ? 0 : V0(t[1].element, r[1].element) ? -1 : 1;
}
Dt(Sc, "sortByDocumentPosition");
function $0(t) {
  return new MutationObserver((a) => {
    for (const o of a)
      if (o.type === "childList") {
        t();
        return;
      }
  });
}
Dt($0, "getChildListObserver");
var mE = Object.defineProperty, hE = (t, r) => mE(t, "name", { value: r, configurable: !0 }), vE = {
  LTR: "ltr"
}, xE = S.createContext(void 0);
function Y0(t) {
  const r = S.useContext(xE);
  return t || r || vE.LTR;
}
hE(Y0, "useDirection");
const yE = ["top", "right", "bottom", "left"], br = Math.min, zi = Math.max, Ac = Math.round, uc = Math.floor, ki = (t) => ({
  x: t,
  y: t
}), bE = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function X0(t, r, a) {
  return zi(t, br(r, a));
}
function Pi(t, r) {
  return typeof t == "function" ? t(r) : t;
}
function Sr(t) {
  return t.split("-")[0];
}
function cl(t) {
  return t.split("-")[1];
}
function fg(t) {
  return t === "x" ? "y" : "x";
}
function pg(t) {
  return t === "y" ? "height" : "width";
}
function oi(t) {
  const r = t[0];
  return r === "t" || r === "b" ? "y" : "x";
}
function gg(t) {
  return fg(oi(t));
}
function SE(t, r, a) {
  a === void 0 && (a = !1);
  const o = cl(t), c = gg(t), f = pg(c);
  let p = c === "x" ? o === (a ? "end" : "start") ? "right" : "left" : o === "start" ? "bottom" : "top";
  return r.reference[f] > r.floating[f] && (p = Tc(p)), [p, Tc(p)];
}
function wE(t) {
  const r = Tc(t);
  return [Rp(t), r, Rp(r)];
}
function Rp(t) {
  return t.includes("start") ? t.replace("start", "end") : t.replace("end", "start");
}
const Oy = ["left", "right"], Ny = ["right", "left"], _E = ["top", "bottom"], CE = ["bottom", "top"];
function jE(t, r, a) {
  switch (t) {
    case "top":
    case "bottom":
      return a ? r ? Ny : Oy : r ? Oy : Ny;
    case "left":
    case "right":
      return r ? _E : CE;
    default:
      return [];
  }
}
function RE(t, r, a, o) {
  const c = cl(t);
  let f = jE(Sr(t), a === "start", o);
  return c && (f = f.map((p) => p + "-" + c), r && (f = f.concat(f.map(Rp)))), f;
}
function Tc(t) {
  const r = Sr(t);
  return bE[r] + t.slice(r.length);
}
function EE(t) {
  var r, a, o, c;
  return {
    top: (r = t.top) != null ? r : 0,
    right: (a = t.right) != null ? a : 0,
    bottom: (o = t.bottom) != null ? o : 0,
    left: (c = t.left) != null ? c : 0
  };
}
function K0(t) {
  return typeof t != "number" ? EE(t) : {
    top: t,
    right: t,
    bottom: t,
    left: t
  };
}
function Oc(t) {
  const {
    x: r,
    y: a,
    width: o,
    height: c
  } = t;
  return {
    width: o,
    height: c,
    top: a,
    left: r,
    right: r + o,
    bottom: a + c,
    x: r,
    y: a
  };
}
function Iy(t, r, a) {
  let {
    reference: o,
    floating: c
  } = t;
  const f = oi(r), p = gg(r), g = pg(p), h = Sr(r), m = f === "y", y = o.x + o.width / 2 - c.width / 2, x = o.y + o.height / 2 - c.height / 2, w = o[g] / 2 - c[g] / 2;
  let b;
  switch (h) {
    case "top":
      b = {
        x: y,
        y: o.y - c.height
      };
      break;
    case "bottom":
      b = {
        x: y,
        y: o.y + o.height
      };
      break;
    case "right":
      b = {
        x: o.x + o.width,
        y: x
      };
      break;
    case "left":
      b = {
        x: o.x - c.width,
        y: x
      };
      break;
    default:
      b = {
        x: o.x,
        y: o.y
      };
  }
  const R = cl(r);
  return R && (b[p] += w * (R === "end" ? 1 : -1) * (a && m ? -1 : 1)), b;
}
async function DE(t, r) {
  var a;
  r === void 0 && (r = {});
  const {
    x: o,
    y: c,
    platform: f,
    rects: p,
    elements: g,
    strategy: h
  } = t, {
    boundary: m = "clippingAncestors",
    rootBoundary: y = "viewport",
    elementContext: x = "floating",
    altBoundary: w = !1,
    padding: b = 0
  } = Pi(r, t), R = K0(b), j = g[w ? x === "floating" ? "reference" : "floating" : x], D = Oc(await f.getClippingRect({
    element: (a = await (f.isElement == null ? void 0 : f.isElement(j))) == null || a ? j : j.contextElement || await (f.getDocumentElement == null ? void 0 : f.getDocumentElement(g.floating)),
    boundary: m,
    rootBoundary: y,
    strategy: h
  })), _ = x === "floating" ? {
    x: o,
    y: c,
    width: p.floating.width,
    height: p.floating.height
  } : p.reference, T = await (f.getOffsetParent == null ? void 0 : f.getOffsetParent(g.floating)), A = await (f.isElement == null ? void 0 : f.isElement(T)) && await (f.getScale == null ? void 0 : f.getScale(T)) || {
    x: 1,
    y: 1
  }, O = Oc(f.convertOffsetParentRelativeRectToViewportRelativeRect ? await f.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements: g,
    rect: _,
    offsetParent: T,
    strategy: h
  }) : _);
  return {
    top: (D.top - O.top + R.top) / A.y,
    bottom: (O.bottom - D.bottom + R.bottom) / A.y,
    left: (D.left - O.left + R.left) / A.x,
    right: (O.right - D.right + R.right) / A.x
  };
}
const AE = 50, TE = async (t, r, a) => {
  const {
    placement: o = "bottom",
    strategy: c = "absolute",
    middleware: f = [],
    platform: p
  } = a, g = p.detectOverflow ? p : {
    ...p,
    detectOverflow: DE
  }, h = await (p.isRTL == null ? void 0 : p.isRTL(r));
  let m = await p.getElementRects({
    reference: t,
    floating: r,
    strategy: c
  }), {
    x: y,
    y: x
  } = Iy(m, o, h), w = o, b = 0;
  const R = {};
  for (let C = 0; C < f.length; C++) {
    const j = f[C];
    if (!j)
      continue;
    const {
      name: D,
      fn: _
    } = j, {
      x: T,
      y: A,
      data: O,
      reset: N
    } = await _({
      x: y,
      y: x,
      initialPlacement: o,
      placement: w,
      strategy: c,
      middlewareData: R,
      rects: m,
      platform: g,
      elements: {
        reference: t,
        floating: r
      }
    });
    y = T ?? y, x = A ?? x, R[D] = {
      ...R[D],
      ...O
    }, N && b < AE && (b++, typeof N == "object" && (N.placement && (w = N.placement), N.rects && (m = N.rects === !0 ? await p.getElementRects({
      reference: t,
      floating: r,
      strategy: c
    }) : N.rects), {
      x: y,
      y: x
    } = Iy(m, w, h)), C = -1);
  }
  return {
    x: y,
    y: x,
    placement: w,
    strategy: c,
    middlewareData: R
  };
}, OE = (t) => ({
  name: "arrow",
  options: t,
  async fn(r) {
    const {
      x: a,
      y: o,
      placement: c,
      rects: f,
      platform: p,
      elements: g,
      middlewareData: h
    } = r, {
      element: m,
      padding: y = 0
    } = Pi(t, r) || {};
    if (m == null)
      return {};
    const x = K0(y), w = {
      x: a,
      y: o
    }, b = gg(c), R = pg(b), C = await p.getDimensions(m), j = b === "y", D = j ? "top" : "left", _ = j ? "bottom" : "right", T = j ? "clientHeight" : "clientWidth", A = f.reference[R] + f.reference[b] - w[b] - f.floating[R], O = w[b] - f.reference[b], N = await (p.getOffsetParent == null ? void 0 : p.getOffsetParent(m));
    let z = N ? N[T] : 0;
    (!z || !await (p.isElement == null ? void 0 : p.isElement(N))) && (z = g.floating[T] || f.floating[R]);
    const V = A / 2 - O / 2, L = z / 2 - C[R] / 2 - 1, q = br(x[D], L), te = br(x[_], L), ae = z - C[R] - te, ue = z / 2 - C[R] / 2 + V, pe = X0(q, ue, ae), ge = !h.arrow && cl(c) != null && ue !== pe && f.reference[R] / 2 - (ue < q ? q : te) - C[R] / 2 < 0, Q = ge ? ue < q ? ue - q : ue - ae : 0;
    return {
      [b]: w[b] + Q,
      data: {
        [b]: pe,
        centerOffset: ue - pe - Q,
        ...ge && {
          alignmentOffset: Q
        }
      },
      reset: ge
    };
  }
}), NE = function(t) {
  return t === void 0 && (t = {}), {
    name: "flip",
    options: t,
    async fn(r) {
      var a, o;
      const {
        placement: c,
        middlewareData: f,
        rects: p,
        initialPlacement: g,
        platform: h,
        elements: m
      } = r, {
        mainAxis: y = !0,
        crossAxis: x = !0,
        fallbackPlacements: w,
        fallbackStrategy: b = "bestFit",
        fallbackAxisSideDirection: R = "none",
        flipAlignment: C = !0,
        ...j
      } = Pi(t, r);
      if ((a = f.arrow) != null && a.alignmentOffset)
        return {};
      const D = Sr(c), _ = oi(g), T = Sr(g) === g, A = await (h.isRTL == null ? void 0 : h.isRTL(m.floating)), O = w || (T || !C ? [Tc(g)] : wE(g)), N = R !== "none";
      !w && N && O.push(...RE(g, C, R, A));
      const z = [g, ...O], V = await h.detectOverflow(r, j), L = [];
      let q = ((o = f.flip) == null ? void 0 : o.overflows) || [];
      if (y && L.push(V[D]), x) {
        const pe = SE(c, p, A);
        L.push(V[pe[0]], V[pe[1]]);
      }
      if (q = [...q, {
        placement: c,
        overflows: L
      }], !L.every((pe) => pe <= 0)) {
        var te, ae;
        const pe = (((te = f.flip) == null ? void 0 : te.index) || 0) + 1, ge = z[pe];
        if (ge && (!(x === "alignment" ? _ !== oi(ge) : !1) || // We leave the current main axis only if every placement on that axis
        // overflows the main axis.
        q.every((J) => oi(J.placement) === _ ? J.overflows[0] > 0 : !0)))
          return {
            data: {
              index: pe,
              overflows: q
            },
            reset: {
              placement: ge
            }
          };
        let Q = (ae = q.filter((K) => K.overflows[0] <= 0).sort((K, J) => K.overflows[1] - J.overflows[1])[0]) == null ? void 0 : ae.placement;
        if (!Q)
          switch (b) {
            case "bestFit": {
              var ue;
              const K = (ue = q.filter((J) => {
                if (N) {
                  const se = oi(J.placement);
                  return se === _ || // Create a bias to the `y` side axis due to horizontal
                  // reading directions favoring greater width.
                  se === "y";
                }
                return !0;
              }).map((J) => [J.placement, J.overflows.filter((se) => se > 0).reduce((se, ie) => se + ie, 0)]).sort((J, se) => J[1] - se[1])[0]) == null ? void 0 : ue[0];
              K && (Q = K);
              break;
            }
            case "initialPlacement":
              Q = g;
              break;
          }
        if (c !== Q)
          return {
            reset: {
              placement: Q
            }
          };
      }
      return {};
    }
  };
};
function My(t, r) {
  return {
    top: t.top - r.height,
    right: t.right - r.width,
    bottom: t.bottom - r.height,
    left: t.left - r.width
  };
}
function zy(t) {
  return yE.some((r) => t[r] >= 0);
}
const IE = function(t) {
  return t === void 0 && (t = {}), {
    name: "hide",
    options: t,
    async fn(r) {
      const {
        rects: a,
        platform: o
      } = r, {
        strategy: c = "referenceHidden",
        ...f
      } = Pi(t, r);
      switch (c) {
        case "referenceHidden": {
          const p = await o.detectOverflow(r, {
            ...f,
            elementContext: "reference"
          }), g = My(p, a.reference);
          return {
            data: {
              referenceHiddenOffsets: g,
              referenceHidden: zy(g)
            }
          };
        }
        case "escaped": {
          const p = await o.detectOverflow(r, {
            ...f,
            altBoundary: !0
          }), g = My(p, a.floating);
          return {
            data: {
              escapedOffsets: g,
              escaped: zy(g)
            }
          };
        }
        default:
          return {};
      }
    }
  };
}, Q0 = /* @__PURE__ */ new Set(["left", "top"]);
async function ME(t, r) {
  const {
    placement: a,
    platform: o,
    elements: c
  } = t, f = await (o.isRTL == null ? void 0 : o.isRTL(c.floating)), p = Sr(a), g = cl(a), h = oi(a) === "y", m = Q0.has(p) ? -1 : 1, y = f && h ? -1 : 1, x = Pi(r, t);
  let {
    mainAxis: w,
    crossAxis: b,
    alignmentAxis: R
  } = typeof x == "number" ? {
    mainAxis: x,
    crossAxis: 0,
    alignmentAxis: null
  } : {
    mainAxis: x.mainAxis || 0,
    crossAxis: x.crossAxis || 0,
    alignmentAxis: x.alignmentAxis
  };
  return g && typeof R == "number" && (b = g === "end" ? R * -1 : R), h ? {
    x: b * y,
    y: w * m
  } : {
    x: w * m,
    y: b * y
  };
}
const zE = function(t) {
  return t === void 0 && (t = 0), {
    name: "offset",
    options: t,
    async fn(r) {
      var a, o;
      const {
        x: c,
        y: f,
        placement: p,
        middlewareData: g
      } = r, h = await ME(r, t);
      return p === ((a = g.offset) == null ? void 0 : a.placement) && (o = g.arrow) != null && o.alignmentOffset ? {} : {
        x: c + h.x,
        y: f + h.y,
        data: {
          ...h,
          placement: p
        }
      };
    }
  };
}, kE = function(t) {
  return t === void 0 && (t = {}), {
    name: "shift",
    options: t,
    async fn(r) {
      const {
        x: a,
        y: o,
        placement: c,
        platform: f
      } = r, {
        mainAxis: p = !0,
        crossAxis: g = !1,
        limiter: h = {
          fn: (_) => {
            let {
              x: T,
              y: A
            } = _;
            return {
              x: T,
              y: A
            };
          }
        },
        ...m
      } = Pi(t, r), y = {
        x: a,
        y: o
      }, x = await f.detectOverflow(r, m), w = oi(c), b = fg(w);
      let R = y[b], C = y[w];
      const j = (_, T) => X0(T + x[_ === "y" ? "top" : "left"], T, T - x[_ === "y" ? "bottom" : "right"]);
      p && (R = j(b, R)), g && (C = j(w, C));
      const D = h.fn({
        ...r,
        [b]: R,
        [w]: C
      });
      return {
        ...D,
        data: {
          x: D.x - a,
          y: D.y - o,
          enabled: {
            [b]: p,
            [w]: g
          }
        }
      };
    }
  };
}, BE = function(t) {
  return t === void 0 && (t = {}), {
    options: t,
    fn(r) {
      var a, o;
      const {
        x: c,
        y: f,
        placement: p,
        rects: g,
        middlewareData: h
      } = r, {
        offset: m = 0,
        mainAxis: y = !0,
        crossAxis: x = !0
      } = Pi(t, r), w = {
        x: c,
        y: f
      }, b = oi(p), R = fg(b);
      let C = w[R], j = w[b];
      const D = Pi(m, r), _ = typeof D == "number" ? {
        mainAxis: D,
        crossAxis: 0
      } : {
        mainAxis: (a = D.mainAxis) != null ? a : 0,
        crossAxis: (o = D.crossAxis) != null ? o : 0
      };
      if (y) {
        const O = R === "y" ? "height" : "width", N = g.reference[R] - g.floating[O] + _.mainAxis, z = g.reference[R] + g.reference[O] - _.mainAxis;
        C < N ? C = N : C > z && (C = z);
      }
      if (x) {
        var T, A;
        const O = R === "y" ? "width" : "height", N = Q0.has(Sr(p)), z = g.reference[b] - g.floating[O] + (N && ((T = h.offset) == null ? void 0 : T[b]) || 0) + (N ? 0 : _.crossAxis), V = g.reference[b] + g.reference[O] + (N ? 0 : ((A = h.offset) == null ? void 0 : A[b]) || 0) - (N ? _.crossAxis : 0);
        j < z ? j = z : j > V && (j = V);
      }
      return {
        [R]: C,
        [b]: j
      };
    }
  };
}, HE = function(t) {
  return t === void 0 && (t = {}), {
    name: "size",
    options: t,
    async fn(r) {
      const {
        placement: a,
        rects: o,
        platform: c,
        elements: f
      } = r, {
        apply: p = () => {
        },
        ...g
      } = Pi(t, r), h = await c.detectOverflow(r, g), m = Sr(a), y = cl(a), x = oi(a) === "y", {
        width: w,
        height: b
      } = o.floating;
      let R, C;
      m === "top" || m === "bottom" ? (R = m, C = y === (await (c.isRTL == null ? void 0 : c.isRTL(f.floating)) ? "start" : "end") ? "left" : "right") : (C = m, R = y === "end" ? "top" : "bottom");
      const j = b - h.top - h.bottom, D = w - h.left - h.right, _ = br(b - h[R], j), T = br(w - h[C], D), A = r.middlewareData.shift, O = !A;
      let N = _, z = T;
      A != null && A.enabled.x && (z = D), A != null && A.enabled.y && (N = j), O && !y && (x ? z = w - 2 * zi(h.left, h.right) : N = b - 2 * zi(h.top, h.bottom)), await p({
        ...r,
        availableWidth: z,
        availableHeight: N
      });
      const V = await c.getDimensions(f.floating);
      return w !== V.width || b !== V.height ? {
        reset: {
          rects: !0
        }
      } : {};
    }
  };
};
function Xc() {
  return typeof window < "u";
}
function ul(t) {
  return Z0(t) ? (t.nodeName || "").toLowerCase() : "#document";
}
function rn(t) {
  var r;
  return (t == null || (r = t.ownerDocument) == null ? void 0 : r.defaultView) || window;
}
function Ui(t) {
  var r;
  return (r = (Z0(t) ? t.ownerDocument : t.document) || window.document) == null ? void 0 : r.documentElement;
}
function Z0(t) {
  return Xc() ? t instanceof Node || t instanceof rn(t).Node : !1;
}
function ui(t) {
  return Xc() ? t instanceof Element || t instanceof rn(t).Element : !1;
}
function Rr(t) {
  return Xc() ? t instanceof HTMLElement || t instanceof rn(t).HTMLElement : !1;
}
function ky(t) {
  return !Xc() || typeof ShadowRoot > "u" ? !1 : t instanceof ShadowRoot || t instanceof rn(t).ShadowRoot;
}
function Kc(t) {
  const {
    overflow: r,
    overflowX: a,
    overflowY: o,
    display: c
  } = di(t);
  return /auto|scroll|overlay|hidden|clip/.test(r + o + a) && c !== "inline" && c !== "contents";
}
function PE(t) {
  return /^(table|td|th)$/.test(ul(t));
}
function Qc(t) {
  try {
    if (t.matches(":popover-open"))
      return !0;
  } catch {
  }
  try {
    return t.matches(":modal");
  } catch {
    return !1;
  }
}
const LE = /transform|translate|scale|rotate|perspective|filter/, UE = /paint|layout|strict|content/, Wr = (t) => !!t && t !== "none";
let Zf;
function mg(t) {
  const r = ui(t) ? di(t) : t;
  return Wr(r.transform) || Wr(r.translate) || Wr(r.scale) || Wr(r.rotate) || Wr(r.perspective) || !hg() && (Wr(r.backdropFilter) || Wr(r.filter)) || LE.test(r.willChange || "") || UE.test(r.contain || "");
}
function GE(t) {
  let r = ea(t);
  for (; Rr(r) && !wo(r); ) {
    if (mg(r))
      return r;
    if (Qc(r))
      return null;
    r = ea(r);
  }
  return null;
}
function hg() {
  return Zf == null && (Zf = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), Zf;
}
function wo(t) {
  return /^(html|body|#document)$/.test(ul(t));
}
function di(t) {
  return rn(t).getComputedStyle(t);
}
function Zc(t) {
  return ui(t) ? {
    scrollLeft: t.scrollLeft,
    scrollTop: t.scrollTop
  } : {
    scrollLeft: t.scrollX,
    scrollTop: t.scrollY
  };
}
function ea(t) {
  if (ul(t) === "html")
    return t;
  const r = (
    // Step into the shadow DOM of the parent of a slotted node.
    t.assignedSlot || // DOM Element detected.
    t.parentNode || // ShadowRoot detected.
    ky(t) && t.host || // Fallback.
    Ui(t)
  );
  return ky(r) ? r.host : r;
}
function J0(t) {
  const r = ea(t);
  return wo(r) ? (t.ownerDocument || t).body : Rr(r) && Kc(r) ? r : J0(r);
}
function _o(t, r, a) {
  var o;
  r === void 0 && (r = []), a === void 0 && (a = !0);
  const c = J0(t), f = c === ((o = t.ownerDocument) == null ? void 0 : o.body), p = rn(c);
  if (f) {
    const g = Ep(p);
    return r.concat(p, p.visualViewport || [], Kc(c) ? c : [], g && a ? _o(g) : []);
  } else
    return r.concat(c, _o(c, [], a));
}
function Ep(t) {
  return t.parent && Object.getPrototypeOf(t.parent) ? t.frameElement : null;
}
function W0(t) {
  const r = di(t);
  let a = parseFloat(r.width) || 0, o = parseFloat(r.height) || 0;
  const c = Rr(t), f = c ? t.offsetWidth : a, p = c ? t.offsetHeight : o, g = Ac(a) !== f || Ac(o) !== p;
  return g && (a = f, o = p), {
    width: a,
    height: o,
    $: g
  };
}
function vg(t) {
  return ui(t) ? t : t.contextElement;
}
function tl(t) {
  const r = vg(t);
  if (!Rr(r))
    return ki(1);
  const a = r.getBoundingClientRect(), {
    width: o,
    height: c,
    $: f
  } = W0(r);
  let p = (f ? Ac(a.width) : a.width) / o, g = (f ? Ac(a.height) : a.height) / c;
  return (!p || !Number.isFinite(p)) && (p = 1), (!g || !Number.isFinite(g)) && (g = 1), {
    x: p,
    y: g
  };
}
const FE = /* @__PURE__ */ ki(0);
function eS(t) {
  const r = rn(t);
  return !hg() || !r.visualViewport ? FE : {
    x: r.visualViewport.offsetLeft,
    y: r.visualViewport.offsetTop
  };
}
function VE(t, r, a) {
  return r === void 0 && (r = !1), !!a && r && a === rn(t);
}
function ta(t, r, a, o) {
  r === void 0 && (r = !1), a === void 0 && (a = !1);
  const c = t.getBoundingClientRect(), f = vg(t);
  let p = ki(1);
  r && (o ? ui(o) && (p = tl(o)) : p = tl(t));
  const g = VE(f, a, o) ? eS(f) : ki(0);
  let h = (c.left + g.x) / p.x, m = (c.top + g.y) / p.y, y = c.width / p.x, x = c.height / p.y;
  if (f && o) {
    const w = rn(f), b = ui(o) ? rn(o) : o;
    let R = w, C = Ep(R);
    for (; C && b !== R; ) {
      const j = tl(C), D = C.getBoundingClientRect(), _ = di(C), T = D.left + (C.clientLeft + parseFloat(_.paddingLeft)) * j.x, A = D.top + (C.clientTop + parseFloat(_.paddingTop)) * j.y;
      h *= j.x, m *= j.y, y *= j.x, x *= j.y, h += T, m += A, R = rn(C), C = Ep(R);
    }
  }
  return Oc({
    width: y,
    height: x,
    x: h,
    y: m
  });
}
function Jc(t, r) {
  const a = Zc(t).scrollLeft;
  return r ? r.left + a : ta(Ui(t)).left + a;
}
function tS(t, r) {
  const a = t.getBoundingClientRect(), o = a.left + r.scrollLeft - Jc(t, a), c = a.top + r.scrollTop;
  return {
    x: o,
    y: c
  };
}
function qE(t) {
  let {
    elements: r,
    rect: a,
    offsetParent: o,
    strategy: c
  } = t;
  const f = c === "fixed", p = Ui(o), g = r ? Qc(r.floating) : !1;
  if (o === p || g && f)
    return a;
  let h = {
    scrollLeft: 0,
    scrollTop: 0
  }, m = ki(1);
  const y = ki(0), x = Rr(o);
  if ((x || !f) && ((ul(o) !== "body" || Kc(p)) && (h = Zc(o)), x)) {
    const b = ta(o);
    m = tl(o), y.x = b.x + o.clientLeft, y.y = b.y + o.clientTop;
  }
  const w = p && !x && !f ? tS(p, h) : ki(0);
  return {
    width: a.width * m.x,
    height: a.height * m.y,
    x: a.x * m.x - h.scrollLeft * m.x + y.x + w.x,
    y: a.y * m.y - h.scrollTop * m.y + y.y + w.y
  };
}
function $E(t) {
  return t.getClientRects ? Array.from(t.getClientRects()) : [];
}
function YE(t) {
  const r = Zc(t), a = t.ownerDocument.body, o = zi(t.scrollWidth, t.clientWidth, a.scrollWidth, a.clientWidth), c = zi(t.scrollHeight, t.clientHeight, a.scrollHeight, a.clientHeight);
  let f = -r.scrollLeft + Jc(t);
  const p = -r.scrollTop;
  return di(a).direction === "rtl" && (f += zi(t.clientWidth, a.clientWidth) - o), {
    width: o,
    height: c,
    x: f,
    y: p
  };
}
const XE = 25;
function KE(t, r, a) {
  a === void 0 && (a = "viewport");
  const o = a === "layoutViewport", c = rn(t), f = Ui(t), p = c.visualViewport;
  let g = f.clientWidth, h = f.clientHeight, m = 0, y = 0;
  if (p) {
    const w = !hg() || r === "fixed";
    o ? w || (m = -p.offsetLeft, y = -p.offsetTop) : (g = p.width, h = p.height, w && (m = p.offsetLeft, y = p.offsetTop));
  }
  if (Jc(f) <= 0) {
    const w = f.ownerDocument, b = w.body, R = getComputedStyle(b), C = w.compatMode === "CSS1Compat" && parseFloat(R.marginLeft) + parseFloat(R.marginRight) || 0, j = Math.abs(f.clientWidth - b.clientWidth - C), D = getComputedStyle(f).scrollbarGutter === "stable both-edges" ? j / 2 : j;
    D <= XE && (g -= D);
  }
  return {
    width: g,
    height: h,
    x: m,
    y
  };
}
function QE(t, r) {
  const a = ta(t, !0, r === "fixed"), o = a.top + t.clientTop, c = a.left + t.clientLeft, f = tl(t), p = t.clientWidth * f.x, g = t.clientHeight * f.y, h = c * f.x, m = o * f.y;
  return {
    width: p,
    height: g,
    x: h,
    y: m
  };
}
function By(t, r, a) {
  let o;
  if (r === "viewport" || r === "layoutViewport")
    o = KE(t, a, r);
  else if (r === "document")
    o = YE(Ui(t));
  else if (ui(r))
    o = QE(r, a);
  else {
    const c = eS(t);
    o = {
      x: r.x - c.x,
      y: r.y - c.y,
      width: r.width,
      height: r.height
    };
  }
  return Oc(o);
}
function ZE(t, r) {
  const a = r.get(t);
  if (a)
    return a;
  let o = _o(t, [], !1).filter((g) => ui(g) && ul(g) !== "body"), c = null;
  const f = di(t).position === "fixed";
  let p = f ? ea(t) : t;
  for (; ui(p) && !wo(p); ) {
    const g = di(p), h = mg(p), m = c ? c.position : f ? "fixed" : "";
    !h && (m === "fixed" || m === "absolute" && g.position === "static") ? o = o.filter((x) => x !== p) : c = g, p = ea(p);
  }
  return r.set(t, o), o;
}
function JE(t) {
  let {
    element: r,
    boundary: a,
    rootBoundary: o,
    strategy: c
  } = t;
  const p = [...a === "clippingAncestors" ? Qc(r) ? [] : ZE(r, this._c) : [].concat(a), o], g = By(r, p[0], c);
  let h = g.top, m = g.right, y = g.bottom, x = g.left;
  for (let w = 1; w < p.length; w++) {
    const b = By(r, p[w], c);
    h = zi(b.top, h), m = br(b.right, m), y = br(b.bottom, y), x = zi(b.left, x);
  }
  return {
    width: m - x,
    height: y - h,
    x,
    y: h
  };
}
function WE(t) {
  const {
    width: r,
    height: a
  } = W0(t);
  return {
    width: r,
    height: a
  };
}
function eD(t, r, a) {
  const o = Rr(r), c = Ui(r), f = a === "fixed", p = ta(t, !0, f, r);
  let g = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const h = ki(0);
  if ((o || !f) && ((ul(r) !== "body" || Kc(c)) && (g = Zc(r)), o)) {
    const w = ta(r, !0, f, r);
    h.x = w.x + r.clientLeft, h.y = w.y + r.clientTop;
  }
  !o && c && (h.x = Jc(c));
  const m = c && !o && !f ? tS(c, g) : ki(0), y = p.left + g.scrollLeft - h.x - m.x, x = p.top + g.scrollTop - h.y - m.y;
  return {
    x: y,
    y: x,
    width: p.width,
    height: p.height
  };
}
function Jf(t) {
  return di(t).position === "static";
}
function Hy(t, r) {
  if (!Rr(t) || di(t).position === "fixed")
    return null;
  if (r)
    return r(t);
  let a = t.offsetParent;
  return Ui(t) === a && (a = a.ownerDocument.body), a;
}
function nS(t, r) {
  const a = rn(t);
  if (Qc(t))
    return a;
  if (!Rr(t)) {
    let c = ea(t);
    for (; c && !wo(c); ) {
      if (ui(c) && !Jf(c))
        return c;
      c = ea(c);
    }
    return a;
  }
  let o = Hy(t, r);
  for (; o && PE(o) && Jf(o); )
    o = Hy(o, r);
  return o && wo(o) && Jf(o) && !mg(o) ? a : o || GE(t) || a;
}
const tD = async function(t) {
  const r = this.getOffsetParent || nS, a = this.getDimensions, o = await a(t.floating);
  return {
    reference: eD(t.reference, await r(t.floating), t.strategy),
    floating: {
      x: 0,
      y: 0,
      width: o.width,
      height: o.height
    }
  };
};
function nD(t) {
  return di(t).direction === "rtl";
}
const iD = {
  convertOffsetParentRelativeRectToViewportRelativeRect: qE,
  getDocumentElement: Ui,
  getClippingRect: JE,
  getOffsetParent: nS,
  getElementRects: tD,
  getClientRects: $E,
  getDimensions: WE,
  getScale: tl,
  isElement: ui,
  isRTL: nD
};
function iS(t, r) {
  return t.x === r.x && t.y === r.y && t.width === r.width && t.height === r.height;
}
function rD(t, r, a) {
  let o = null, c;
  const f = Ui(t);
  function p() {
    var y;
    clearTimeout(c), (y = o) == null || y.disconnect(), o = null;
  }
  function g(y, x) {
    y === void 0 && (y = !1), x === void 0 && (x = 1), p();
    const w = t.getBoundingClientRect(), {
      left: b,
      top: R,
      width: C,
      height: j
    } = w;
    if (y || r(), !C || !j)
      return;
    const D = uc(R), _ = uc(f.clientWidth - (b + C)), T = uc(f.clientHeight - (R + j)), A = uc(b), N = {
      rootMargin: -D + "px " + -_ + "px " + -T + "px " + -A + "px",
      threshold: zi(0, br(1, x)) || 1
    };
    let z = !0;
    function V(L) {
      const q = L[0].intersectionRatio;
      if (!iS(w, t.getBoundingClientRect()))
        return g();
      if (q !== x) {
        if (!z)
          return g();
        q ? g(!1, q) : c = setTimeout(() => {
          g(!1, 1e-7);
        }, 1e3);
      }
      z = !1;
    }
    try {
      o = new IntersectionObserver(V, {
        ...N,
        // Handle <iframe>s
        root: f.ownerDocument
      });
    } catch {
      o = new IntersectionObserver(V, N);
    }
    o.observe(t);
  }
  const h = rn(t), m = () => g(a);
  return h.addEventListener("resize", m), g(!0), () => {
    h.removeEventListener("resize", m), p();
  };
}
function aD(t, r, a, o) {
  o === void 0 && (o = {});
  const {
    ancestorScroll: c = !0,
    ancestorResize: f = !0,
    elementResize: p = typeof ResizeObserver == "function",
    layoutShift: g = typeof IntersectionObserver == "function",
    animationFrame: h = !1
  } = o, m = vg(t), y = c || f ? [...m ? _o(m) : [], ...r ? _o(r) : []] : [];
  y.forEach((D) => {
    c && D.addEventListener("scroll", a), f && D.addEventListener("resize", a);
  });
  const x = m && g ? rD(m, a, f) : null;
  let w = -1, b = null;
  p && (b = new ResizeObserver((D) => {
    let [_] = D;
    _ && _.target === m && b && r && (b.unobserve(r), cancelAnimationFrame(w), w = requestAnimationFrame(() => {
      var T;
      (T = b) == null || T.observe(r);
    })), a();
  }), m && !h && b.observe(m), r && b.observe(r));
  let R, C = h ? ta(t) : null;
  h && j();
  function j() {
    const D = ta(t);
    C && !iS(C, D) && a(), C = D, R = requestAnimationFrame(j);
  }
  return a(), () => {
    var D;
    y.forEach((_) => {
      c && _.removeEventListener("scroll", a), f && _.removeEventListener("resize", a);
    }), x == null || x(), (D = b) == null || D.disconnect(), b = null, h && cancelAnimationFrame(R);
  };
}
const lD = zE, oD = kE, sD = NE, cD = HE, uD = IE, Py = OE, dD = BE, fD = (t, r, a) => {
  const o = /* @__PURE__ */ new Map(), c = a ?? {}, f = {
    ...iD,
    ...c.platform,
    _c: o
  };
  return TE(t, r, {
    ...c,
    platform: f
  });
};
var pD = typeof document < "u", gD = function() {
}, wc = pD ? S.useLayoutEffect : gD;
function Nc(t, r) {
  if (t === r)
    return !0;
  if (typeof t != typeof r)
    return !1;
  if (typeof t == "function" && t.toString() === r.toString())
    return !0;
  let a, o, c;
  if (t && r && typeof t == "object") {
    if (Array.isArray(t)) {
      if (a = t.length, a !== r.length) return !1;
      for (o = a; o-- !== 0; )
        if (!Nc(t[o], r[o]))
          return !1;
      return !0;
    }
    if (c = Object.keys(t), a = c.length, a !== Object.keys(r).length)
      return !1;
    for (o = a; o-- !== 0; )
      if (!{}.hasOwnProperty.call(r, c[o]))
        return !1;
    for (o = a; o-- !== 0; ) {
      const f = c[o];
      if (!(f === "_owner" && t.$$typeof) && !Nc(t[f], r[f]))
        return !1;
    }
    return !0;
  }
  return t !== t && r !== r;
}
function rS(t) {
  return typeof window > "u" ? 1 : (t.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function Ly(t, r) {
  const a = rS(t);
  return Math.round(r * a) / a;
}
function Wf(t) {
  const r = S.useRef(t);
  return wc(() => {
    r.current = t;
  }), r;
}
function mD(t) {
  t === void 0 && (t = {});
  const {
    placement: r = "bottom",
    strategy: a = "absolute",
    middleware: o = [],
    platform: c,
    elements: {
      reference: f,
      floating: p
    } = {},
    transform: g = !0,
    whileElementsMounted: h,
    open: m
  } = t, [y, x] = S.useState({
    x: 0,
    y: 0,
    strategy: a,
    placement: r,
    middlewareData: {},
    isPositioned: !1
  }), [w, b] = S.useState(o);
  Nc(w, o) || b(o);
  const [R, C] = S.useState(null), [j, D] = S.useState(null), _ = S.useCallback((J) => {
    J !== N.current && (N.current = J, C(J));
  }, []), T = S.useCallback((J) => {
    J !== z.current && (z.current = J, D(J));
  }, []), A = f || R, O = p || j, N = S.useRef(null), z = S.useRef(null), V = S.useRef(y), L = h != null, q = Wf(h), te = Wf(c), ae = Wf(m), ue = S.useCallback(() => {
    if (!N.current || !z.current)
      return;
    const J = {
      placement: r,
      strategy: a,
      middleware: w
    };
    te.current && (J.platform = te.current), fD(N.current, z.current, J).then((se) => {
      const ie = {
        ...se,
        // The floating element's position may be recomputed while it's closed
        // but still mounted (such as when transitioning out). To ensure
        // `isPositioned` will be `false` initially on the next open, avoid
        // setting it to `true` when `open === false` (must be specified).
        isPositioned: ae.current !== !1
      };
      pe.current && !Nc(V.current, ie) && (V.current = ie, aa.flushSync(() => {
        x(ie);
      }));
    });
  }, [w, r, a, te, ae]);
  wc(() => {
    m === !1 && V.current.isPositioned && (V.current.isPositioned = !1, x((J) => ({
      ...J,
      isPositioned: !1
    })));
  }, [m]);
  const pe = S.useRef(!1);
  wc(() => (pe.current = !0, () => {
    pe.current = !1;
  }), []), wc(() => {
    if (A && (N.current = A), O && (z.current = O), A && O) {
      if (q.current)
        return q.current(A, O, ue);
      ue();
    }
  }, [A, O, ue, q, L]);
  const ge = S.useMemo(() => ({
    reference: N,
    floating: z,
    setReference: _,
    setFloating: T
  }), [_, T]), Q = S.useMemo(() => ({
    reference: A,
    floating: O
  }), [A, O]), K = S.useMemo(() => {
    const J = {
      position: a,
      left: 0,
      top: 0
    };
    if (!Q.floating)
      return J;
    const se = Ly(Q.floating, y.x), ie = Ly(Q.floating, y.y);
    return g ? {
      ...J,
      transform: "translate(" + se + "px, " + ie + "px)",
      ...rS(Q.floating) >= 1.5 && {
        willChange: "transform"
      }
    } : {
      position: a,
      left: se,
      top: ie
    };
  }, [a, g, Q.floating, y.x, y.y]);
  return S.useMemo(() => ({
    ...y,
    update: ue,
    refs: ge,
    elements: Q,
    floatingStyles: K
  }), [y, ue, ge, Q, K]);
}
const hD = (t) => {
  function r(a) {
    return {}.hasOwnProperty.call(a, "current");
  }
  return {
    name: "arrow",
    options: t,
    fn(a) {
      const {
        element: o,
        padding: c
      } = typeof t == "function" ? t(a) : t;
      return o && r(o) ? o.current != null ? Py({
        element: o.current,
        padding: c
      }).fn(a) : {} : o ? Py({
        element: o,
        padding: c
      }).fn(a) : {};
    }
  };
}, vD = (t, r) => {
  const a = lD(t);
  return {
    name: a.name,
    fn: a.fn,
    options: [t, r]
  };
}, xD = (t, r) => {
  const a = oD(t);
  return {
    name: a.name,
    fn: a.fn,
    options: [t, r]
  };
}, yD = (t, r) => ({
  fn: dD(t).fn,
  options: [t, r]
}), bD = (t, r) => {
  const a = sD(t);
  return {
    name: a.name,
    fn: a.fn,
    options: [t, r]
  };
}, SD = (t, r) => {
  const a = cD(t);
  return {
    name: a.name,
    fn: a.fn,
    options: [t, r]
  };
}, wD = (t, r) => {
  const a = uD(t);
  return {
    name: a.name,
    fn: a.fn,
    options: [t, r]
  };
}, _D = (t, r) => {
  const a = hD(t);
  return {
    name: a.name,
    fn: a.fn,
    options: [t, r]
  };
};
var CD = Object.defineProperty, vr = (t, r) => CD(t, "name", { value: r, configurable: !0 }), Uy = {
  Partial: "partial"
}, Gy = {
  Optimized: "optimized",
  Always: "always"
}, aS = "Popper", [lS, oS] = /* @__PURE__ */ ra(aS), [jD, sS] = lS(aS), RD = /* @__PURE__ */ vr((t) => {
  const { __scopePopper: r, children: a } = t, [o, c] = S.useState(null), [f, p] = S.useState(void 0);
  return /* @__PURE__ */ s.jsx(
    jD,
    {
      scope: r,
      anchor: o,
      onAnchorChange: c,
      placementState: f,
      setPlacementState: p,
      children: a
    }
  );
}, "Popper"), ED = "PopperAnchor", DD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ vr(function(r, a) {
    const { __scopePopper: o, virtualRef: c, ...f } = r, p = sS(ED, o), g = S.useRef(null), h = p.onAnchorChange, m = S.useCallback(
      (C) => {
        g.current = C, C && h(C);
      },
      [h]
    ), y = ut(a, m), x = S.useRef(null);
    S.useEffect(() => {
      if (!c)
        return;
      const C = x.current;
      x.current = c.current, C !== x.current && h(x.current);
    });
    const w = p.placementState && Wc(p.placementState), b = w == null ? void 0 : w[0], R = w == null ? void 0 : w[1];
    return c ? null : /* @__PURE__ */ s.jsx(
      yt.div,
      {
        "data-radix-popper-side": b,
        "data-radix-popper-align": R,
        ...f,
        ref: y
      }
    );
  }, "PopperAnchor")
), cS = "PopperContent", [AD, lO] = lS(cS), TD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ vr(function(r, a) {
    var fe, oe, ce, me, Ce, Ne, ze;
    const {
      __scopePopper: o,
      side: c = "bottom",
      sideOffset: f = 0,
      align: p = "center",
      alignOffset: g = 0,
      arrowPadding: h = 0,
      avoidCollisions: m = !0,
      collisionBoundary: y = [],
      collisionPadding: x = 0,
      sticky: w = Uy.Partial,
      hideWhenDetached: b = !1,
      updatePositionStrategy: R = Gy.Optimized,
      onPlaced: C,
      ...j
    } = r, D = sS(cS, o), [_, T] = S.useState(null), A = ut(a, T), [O, N] = S.useState(null), z = Jp(O), V = (z == null ? void 0 : z.width) ?? 0, L = (z == null ? void 0 : z.height) ?? 0, q = c + (p !== "center" ? "-" + p : ""), te = typeof x == "number" ? x : { top: 0, right: 0, bottom: 0, left: 0, ...x }, ae = Array.isArray(y) ? y : [y], ue = ae.length > 0, pe = {
      padding: te,
      boundary: ae.filter(uS),
      // with `strategy: 'fixed'`, this is the only way to get it to respect boundaries
      altBoundary: ue
    }, { refs: ge, floatingStyles: Q, placement: K, isPositioned: J, middlewareData: se } = mD({
      // default to `fixed` strategy so users don't have to pick and we also avoid focus scroll issues
      strategy: "fixed",
      placement: q,
      whileElementsMounted: /* @__PURE__ */ vr((...mt) => aD(...mt, {
        animationFrame: R === Gy.Always
      }), "whileElementsMounted"),
      elements: {
        reference: D.anchor
      },
      middleware: [
        vD({ mainAxis: f + L, alignmentAxis: g }),
        m && xD({
          mainAxis: !0,
          crossAxis: !1,
          // Spread rather than passing `limiter: undefined`, which
          // `exactOptionalPropertyTypes` rejects for Floating UI's optional option.
          ...w === Uy.Partial ? { limiter: yD() } : {},
          ...pe
        }),
        m && bD({ ...pe }),
        SD({
          ...pe,
          apply: /* @__PURE__ */ vr(({ elements: mt, rects: We, availableWidth: le, availableHeight: ke }) => {
            const { width: Se, height: st } = We.reference, tt = mt.floating.style;
            tt.setProperty("--radix-popper-available-width", `${le}px`), tt.setProperty("--radix-popper-available-height", `${ke}px`), tt.setProperty("--radix-popper-anchor-width", `${Se}px`), tt.setProperty("--radix-popper-anchor-height", `${st}px`);
          }, "apply")
        }),
        O && _D({ element: O, padding: h }),
        OD({ arrowWidth: V, arrowHeight: L }),
        b && // `hide` detects whether the anchor (reference) is clipped, so when
        // no explicit `collisionBoundary` is set we omit `boundary` entirely
        // and fall back to Floating UI's default clipping ancestors (e.g. a
        // scrollable menu). This lets an occluded submenu hide once its anchor
        // scrolls out of view (#3237). The collision/size middlewares
        // deliberately keep the viewport-based default to avoid clamping
        // content rendered inside transformed or overflow-clipping portal
        // containers. The key is omitted rather than set to `undefined`
        // because `exactOptionalPropertyTypes` rejects the explicit value.
        wD(
          ue ? { strategy: "referenceHidden", ...pe } : {
            strategy: "referenceHidden",
            padding: pe.padding,
            altBoundary: pe.altBoundary
          }
        )
      ]
    }), ie = D.setPlacementState;
    xt(() => (ie(K), () => {
      ie(void 0);
    }), [K, ie]);
    const [xe, _e] = Wc(K), De = ci(C);
    xt(() => {
      J && (De == null || De());
    }, [J, De]);
    const M = (fe = se.arrow) == null ? void 0 : fe.x, P = (oe = se.arrow) == null ? void 0 : oe.y, k = ((ce = se.arrow) == null ? void 0 : ce.centerOffset) !== 0, [$, Z] = S.useState();
    return xt(() => {
      _ && Z(window.getComputedStyle(_).zIndex);
    }, [_]), /* @__PURE__ */ s.jsx(
      "div",
      {
        ref: ge.setFloating,
        "data-radix-popper-content-wrapper": "",
        style: {
          ...Q,
          transform: J ? Q.transform : "translate(0, -200%)",
          // keep off the page when measuring
          minWidth: "max-content",
          zIndex: $,
          "--radix-popper-transform-origin": [
            (me = se.transformOrigin) == null ? void 0 : me.x,
            (Ce = se.transformOrigin) == null ? void 0 : Ce.y
          ].join(" "),
          // hide the content if using the hide middleware and should be hidden
          // set visibility to hidden and disable pointer events so the UI behaves
          // as if the PopperContent isn't there at all
          ...((Ne = se.hide) == null ? void 0 : Ne.referenceHidden) && {
            visibility: "hidden",
            pointerEvents: "none"
          }
        },
        dir: r.dir,
        children: /* @__PURE__ */ s.jsx(
          AD,
          {
            scope: o,
            placedSide: xe,
            placedAlign: _e,
            onArrowChange: N,
            arrowX: M,
            arrowY: P,
            shouldHideArrow: k,
            children: /* @__PURE__ */ s.jsx(
              yt.div,
              {
                "data-side": xe,
                "data-align": _e,
                ...j,
                ref: A,
                style: {
                  ...j.style,
                  // if the PopperContent hasn't been placed yet (not all
                  // measurements done) we prevent animations so that users'
                  // animations don't kick in too early from the wrong sides.
                  animation: J ? (ze = j.style) == null ? void 0 : ze.animation : "none"
                }
              }
            )
          }
        )
      }
    );
  }, "PopperContent")
);
function uS(t) {
  return t !== null;
}
vr(uS, "isNotNull");
var OD = /* @__PURE__ */ vr((t) => ({
  name: "transformOrigin",
  options: t,
  fn(r) {
    var j, D, _;
    const { placement: a, rects: o, middlewareData: c } = r, p = ((j = c.arrow) == null ? void 0 : j.centerOffset) !== 0, g = p ? 0 : t.arrowWidth, h = p ? 0 : t.arrowHeight, [m, y] = Wc(a), x = { start: "0%", center: "50%", end: "100%" }[y], w = (((D = c.arrow) == null ? void 0 : D.x) ?? 0) + g / 2, b = (((_ = c.arrow) == null ? void 0 : _.y) ?? 0) + h / 2;
    let R = "", C = "";
    return m === "bottom" ? (R = p ? x : `${w}px`, C = `${-h}px`) : m === "top" ? (R = p ? x : `${w}px`, C = `${o.floating.height + h}px`) : m === "right" ? (R = `${-h}px`, C = p ? x : `${b}px`) : m === "left" && (R = `${o.floating.width + h}px`, C = p ? x : `${b}px`), { data: { x: R, y: C } };
  }
}), "transformOrigin");
function Wc(t) {
  const [r, a = "center"] = t.split("-");
  return [r, a];
}
vr(Wc, "getSideAndAlignFromPlacement");
var ND = Object.freeze({
  // See: https://github.com/twbs/bootstrap/blob/main/scss/mixins/_visually-hidden.scss
  position: "absolute",
  border: 0,
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  wordWrap: "normal"
}), ID = Object.defineProperty, dS = (t, r) => ID(t, "name", { value: r, configurable: !0 });
function MD(t, r) {
  return t.width === r.width && t.height === r.height && t.top === r.top && t.right === r.right && t.bottom === r.bottom && t.left === r.left;
}
dS(MD, "rectEquals");
function Dp(t, [r, a]) {
  return Math.min(a, Math.max(r, t));
}
dS(Dp, "clamp");
var zD = Object.defineProperty, Qe = (t, r) => zD(t, "name", { value: r, configurable: !0 }), Fy = {
  ItemAligned: "item-aligned",
  Popper: "popper"
}, kD = {
  RTL: "rtl"
}, BD = [" ", "Enter", "ArrowUp", "ArrowDown"], HD = [" ", "Enter"], ll = "Select", [eu, xg, PD] = /* @__PURE__ */ U0(ll), [la, oO] = /* @__PURE__ */ ra(ll, [
  PD,
  oS
]), yg = oS(), [LD, Er] = la(ll), [UD, GD] = la(ll);
function fS(t) {
  const {
    __scopeSelect: r,
    children: a,
    open: o,
    defaultOpen: c,
    onOpenChange: f,
    value: p,
    defaultValue: g,
    onValueChange: h,
    dir: m,
    name: y,
    autoComplete: x,
    disabled: w,
    required: b,
    form: R,
    // @ts-expect-error internal render prop used by `Select` to compose its default parts
    internal_do_not_use_render: C
  } = t, j = yg(r), [D, _] = S.useState(null), [T, A] = S.useState(null), [O, N] = S.useState(!1), z = Y0(m), [V, L] = bo({
    prop: o,
    defaultProp: c ?? !1,
    onChange: f,
    caller: ll
  }), [q, te] = bo({
    prop: p,
    defaultProp: g,
    onChange: h,
    caller: ll
  }), ae = S.useRef(null), ue = S.useRef(!1), [pe, ge] = S.useState(null), Q = /* @__PURE__ */ Qe((k) => {
    ge({
      value: k,
      hasConsumerStoppedPropagation: ue.current
    }), te(k);
  }, "handleUserSelect"), K = S.useRef(q);
  S.useEffect(() => {
    const k = R ? D == null ? void 0 : D.ownerDocument.getElementById(R) : D == null ? void 0 : D.form;
    if (k instanceof HTMLFormElement) {
      const $ = /* @__PURE__ */ Qe(() => te(K.current), "reset");
      return k.addEventListener("reset", $), () => k.removeEventListener("reset", $);
    }
  }, [R, D, te]);
  const J = D ? !!R || !!D.closest("form") : !0, [se, ie] = S.useState(/* @__PURE__ */ new Set()), xe = al(), _e = Array.from(se).map((k) => k.props.value).join(";"), De = S.useCallback((k) => {
    ie(($) => new Set($).add(k));
  }, []), M = S.useCallback((k) => {
    ie(($) => {
      const Z = new Set($);
      return Z.delete(k), Z;
    });
  }, []), P = {
    required: b,
    trigger: D,
    onTriggerChange: _,
    valueNode: T,
    onValueNodeChange: A,
    valueNodeHasChildren: O,
    onValueNodeHasChildrenChange: N,
    contentId: xe,
    value: q,
    onValueChange: te,
    hasConsumerStoppedPropagationRef: ue,
    userSelection: pe,
    onUserSelect: Q,
    open: V,
    onOpenChange: L,
    dir: z,
    triggerPointerDownPosRef: ae,
    disabled: w,
    name: y,
    autoComplete: x,
    form: R,
    nativeOptions: se,
    nativeSelectKey: _e,
    isFormControl: J
  };
  return /* @__PURE__ */ s.jsx(RD, { ...j, children: /* @__PURE__ */ s.jsx(LD, { scope: r, ...P, children: /* @__PURE__ */ s.jsx(eu.Provider, { scope: r, children: /* @__PURE__ */ s.jsx(
    UD,
    {
      scope: r,
      onNativeOptionAdd: De,
      onNativeOptionRemove: M,
      children: mS(C) ? C(P) : a
    }
  ) }) }) });
}
Qe(fS, "SelectProvider");
var FD = /* @__PURE__ */ Qe((t) => {
  const { __scopeSelect: r, children: a, ...o } = t;
  return /* @__PURE__ */ s.jsx(
    fS,
    {
      __scopeSelect: r,
      ...o,
      internal_do_not_use_render: ({ isFormControl: c }) => /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        a,
        c ? /* @__PURE__ */ s.jsx(
          gA,
          {
            __scopeSelect: r
          }
        ) : null
      ] })
    }
  );
}, "Select"), VD = "SelectTrigger", qD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Qe(function(r, a) {
    const { __scopeSelect: o, disabled: c = !1, ...f } = r, p = yg(o), g = Er(VD, o), h = g.disabled || c, m = ut(a, g.onTriggerChange), y = xg(o), x = S.useRef("touch"), [w, b, R] = bg((j) => {
      const D = y().filter((A) => !A.disabled), _ = D.find((A) => A.value === g.value), T = Sg(D, j, _);
      T !== void 0 && g.onUserSelect(T.value);
    }), C = /* @__PURE__ */ Qe((j) => {
      h || (g.onOpenChange(!0), R()), j && (g.triggerPointerDownPosRef.current = {
        x: Math.round(j.pageX),
        y: Math.round(j.pageY)
      });
    }, "handleOpen");
    return /* @__PURE__ */ s.jsx(DD, { asChild: !0, ...p, children: /* @__PURE__ */ s.jsx(
      yt.button,
      {
        type: "button",
        role: "combobox",
        "aria-controls": g.open ? g.contentId : void 0,
        "aria-expanded": g.open,
        "aria-required": g.required,
        "aria-autocomplete": "none",
        dir: g.dir,
        "data-state": g.open ? "open" : "closed",
        disabled: h,
        "data-disabled": h ? "" : void 0,
        "data-placeholder": To(g.value) ? "" : void 0,
        ...f,
        ref: m,
        onClick: rt(f.onClick, (j) => {
          j.currentTarget.focus(), x.current !== "mouse" && C(j);
        }),
        onPointerDown: rt(f.onPointerDown, (j) => {
          x.current = j.pointerType;
          const D = j.target;
          D.hasPointerCapture(j.pointerId) && D.releasePointerCapture(j.pointerId), j.button === 0 && j.ctrlKey === !1 && j.pointerType === "mouse" && (C(j), j.preventDefault());
        }),
        onKeyDown: rt(f.onKeyDown, (j) => {
          const D = w.current !== "";
          !(j.ctrlKey || j.altKey || j.metaKey) && j.key.length === 1 && (g.hasConsumerStoppedPropagationRef.current = j.isPropagationStopped(), b(j.key)), !(D && j.key === " ") && BD.includes(j.key) && (C(), j.preventDefault());
        })
      }
    ) });
  }, "SelectTrigger")
), $D = "SelectValue", YD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Qe(function(r, a) {
    const { __scopeSelect: o, className: c, style: f, children: p, placeholder: g = "", ...h } = r, m = Er($D, o), { onValueNodeHasChildrenChange: y } = m, x = p !== void 0, w = ut(a, m.onValueNodeChange);
    xt(() => {
      y(x);
    }, [y, x]);
    const b = To(m.value);
    return /* @__PURE__ */ s.jsx(
      yt.span,
      {
        ...h,
        asChild: b ? !1 : h.asChild,
        ref: w,
        style: { pointerEvents: "none" },
        children: /* @__PURE__ */ s.jsx(S.Fragment, { children: b ? g : p }, b ? "placeholder" : "value")
      }
    );
  }, "SelectValue")
), XD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Qe(function(r, a) {
    const { __scopeSelect: o, children: c, ...f } = r;
    return /* @__PURE__ */ s.jsx(yt.span, { "aria-hidden": !0, ...f, ref: a, children: c || "▼" });
  }, "SelectIcon")
), KD = "SelectPortal", [QD, ZD] = la(KD, {
  forceMount: void 0
}), JD = /* @__PURE__ */ Qe((t) => {
  const { __scopeSelect: r, forceMount: a, ...o } = t;
  return /* @__PURE__ */ s.jsx(QD, { scope: t.__scopeSelect, forceMount: a, children: /* @__PURE__ */ s.jsx(j0, { asChild: !0, ...o }) });
}, "SelectPortal"), na = "SelectContent", WD = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Qe(function(r, a) {
    const o = ZD(na, r.__scopeSelect), { forceMount: c = o.forceMount, ...f } = r, p = Er(na, r.__scopeSelect), [g, h] = S.useState();
    return xt(() => {
      h(new DocumentFragment());
    }, []), /* @__PURE__ */ s.jsx(Ao, { present: c || p.open, children: ({ present: m }) => m ? /* @__PURE__ */ s.jsx(nA, { ...f, ref: a }) : /* @__PURE__ */ s.jsx(eA, { ...f, fragment: g }) });
  }, "SelectContent")
), eA = /* @__PURE__ */ S.forwardRef(/* @__PURE__ */ Qe(function(r, a) {
  const { __scopeSelect: o, children: c, fragment: f } = r;
  return f ? aa.createPortal(
    /* @__PURE__ */ s.jsx(pS, { scope: o, children: /* @__PURE__ */ s.jsx(eu.Slot, { scope: o, children: /* @__PURE__ */ s.jsx("div", { ref: a, children: c }) }) }),
    f
  ) : null;
}, "SelectContentFragment")), Vn = 10, [pS, tu] = la(na), tA = /* @__PURE__ */ yr("SelectContent.RemoveScroll"), nA = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qe(function(r, a) {
    const { __scopeSelect: o } = r, {
      position: c = Fy.ItemAligned,
      onCloseAutoFocus: f,
      onEscapeKeyDown: p,
      onPointerDownOutside: g,
      //
      // PopperContent props
      side: h,
      sideOffset: m,
      align: y,
      alignOffset: x,
      arrowPadding: w,
      collisionBoundary: b,
      collisionPadding: R,
      sticky: C,
      hideWhenDetached: j,
      avoidCollisions: D,
      //
      ..._
    } = r, T = Er(na, o), [A, O] = S.useState(null), [N, z] = S.useState(null), V = ut(a, O), [L, q] = S.useState(null), [te, ae] = S.useState(
      null
    ), ue = xg(o), [pe, ge] = S.useState(!1), Q = S.useRef(!1), K = S.useRef(!1), J = S.useRef(!1);
    S.useEffect(() => {
      if (A) {
        const oe = A.ownerDocument;
        return $c(/* @__PURE__ */ new Set([A]), oe.body);
      }
    }, [A]), Vc();
    const se = S.useCallback(
      (oe) => {
        const [ce, ...me] = ue().map((ze) => ze.ref.current), [Ce] = me.slice(-1), Ne = document.activeElement;
        for (const ze of oe)
          if (ze === Ne || (ze == null || ze.scrollIntoView({ block: "nearest" }), ze === ce && N && (N.scrollTop = 0), ze === Ce && N && (N.scrollTop = N.scrollHeight), ze == null || ze.focus(), document.activeElement !== Ne)) return;
      },
      [ue, N]
    ), ie = S.useCallback(
      () => se([L, A]),
      [se, L, A]
    );
    S.useEffect(() => {
      pe && ie();
    }, [pe, ie]);
    const { onOpenChange: xe, triggerPointerDownPosRef: _e } = T;
    S.useEffect(() => {
      if (A) {
        let oe = { x: 0, y: 0 };
        const ce = /* @__PURE__ */ Qe((Ce) => {
          var Ne, ze;
          oe = {
            x: Math.abs(Math.round(Ce.pageX) - (((Ne = _e.current) == null ? void 0 : Ne.x) ?? 0)),
            y: Math.abs(Math.round(Ce.pageY) - (((ze = _e.current) == null ? void 0 : ze.y) ?? 0))
          };
        }, "handlePointerMove"), me = /* @__PURE__ */ Qe((Ce) => {
          oe.x <= 10 && oe.y <= 10 ? Ce.preventDefault() : Ce.composedPath().includes(A) || xe(!1), document.removeEventListener("pointermove", ce), _e.current = null;
        }, "handlePointerUp");
        return _e.current !== null && (document.addEventListener("pointermove", ce), document.addEventListener("pointerup", me, { capture: !0, once: !0 })), () => {
          document.removeEventListener("pointermove", ce), document.removeEventListener("pointerup", me, { capture: !0 });
        };
      }
    }, [A, xe, _e]), S.useEffect(() => {
      const oe = /* @__PURE__ */ Qe(() => xe(!1), "close");
      return window.addEventListener("blur", oe), window.addEventListener("resize", oe), () => {
        window.removeEventListener("blur", oe), window.removeEventListener("resize", oe);
      };
    }, [xe]);
    const [De, M] = bg((oe) => {
      const ce = ue().filter((Ne) => !Ne.disabled), me = ce.find((Ne) => Ne.ref.current === document.activeElement), Ce = Sg(ce, oe, me);
      Ce && setTimeout(() => {
        var Ne;
        return (Ne = Ce.ref.current) == null ? void 0 : Ne.focus();
      });
    }), P = S.useCallback(
      (oe, ce, me) => {
        const Ce = !K.current;
        Ce && (K.current = !0);
        const Ne = !Q.current && !me;
        T.value !== void 0 && T.value === ce || Ne ? (q(oe), Ne && (Q.current = !0)) : Ce && q(oe);
      },
      [T.value]
    ), k = S.useCallback(() => A == null ? void 0 : A.focus(), [A]), $ = S.useCallback(
      (oe, ce, me) => {
        if (!oe) return;
        const Ce = !J.current;
        Ce && (J.current = !0);
        const Ne = !Q.current && !me;
        (T.value !== void 0 && T.value === ce || Ne || Ce) && ae(oe);
      },
      [T.value]
    ), Z = c === Fy.Popper ? Vy : iA, fe = Z === Vy ? {
      side: h,
      sideOffset: m,
      align: y,
      alignOffset: x,
      arrowPadding: w,
      collisionBoundary: b,
      collisionPadding: R,
      sticky: C,
      hideWhenDetached: j,
      avoidCollisions: D
    } : {};
    return /* @__PURE__ */ s.jsx(
      pS,
      {
        scope: o,
        content: A,
        viewport: N,
        onViewportChange: z,
        itemRefCallback: P,
        selectedItem: L,
        onItemLeave: k,
        itemTextRefCallback: $,
        focusSelectedItem: ie,
        selectedItemText: te,
        position: c,
        isPositioned: pe,
        searchRef: De,
        children: /* @__PURE__ */ s.jsx(lg, { as: tA, allowPinchZoom: !0, children: /* @__PURE__ */ s.jsx(
          m0,
          {
            asChild: !0,
            trapped: T.open,
            onMountAutoFocus: (oe) => {
              oe.preventDefault();
            },
            onUnmountAutoFocus: rt(f, (oe) => {
              var ce;
              (ce = T.trigger) == null || ce.focus({ preventScroll: !0 }), oe.preventDefault();
            }),
            children: /* @__PURE__ */ s.jsx(
              d0,
              {
                asChild: !0,
                disableOutsidePointerEvents: !0,
                onEscapeKeyDown: p,
                onPointerDownOutside: g,
                onFocusOutside: (oe) => oe.preventDefault(),
                onDismiss: () => T.onOpenChange(!1),
                children: /* @__PURE__ */ s.jsx(
                  Z,
                  {
                    role: "listbox",
                    id: T.contentId,
                    "data-state": T.open ? "open" : "closed",
                    dir: T.dir,
                    onContextMenu: (oe) => oe.preventDefault(),
                    ..._,
                    ...fe,
                    onPlaced: () => ge(!0),
                    ref: V,
                    style: {
                      // flex layout so we can place the scroll buttons properly
                      display: "flex",
                      flexDirection: "column",
                      // reset the outline by default as the content MAY get focused
                      outline: "none",
                      ..._.style
                    },
                    onKeyDown: rt(_.onKeyDown, (oe) => {
                      const ce = oe.ctrlKey || oe.altKey || oe.metaKey;
                      if (oe.key === "Tab" && oe.preventDefault(), !ce && oe.key.length === 1 && M(oe.key), ["ArrowUp", "ArrowDown", "Home", "End"].includes(oe.key)) {
                        let Ce = ue().filter((Ne) => !Ne.disabled).map((Ne) => Ne.ref.current);
                        if (["ArrowUp", "End"].includes(oe.key) && (Ce = Ce.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(oe.key)) {
                          const Ne = oe.target, ze = Ce.indexOf(Ne);
                          Ce = Ce.slice(ze + 1);
                        }
                        setTimeout(() => se(Ce)), oe.preventDefault();
                      }
                    })
                  }
                )
              }
            )
          }
        ) })
      }
    );
  }, "SelectContentImpl")
), iA = /* @__PURE__ */ S.forwardRef(/* @__PURE__ */ Qe(function(r, a) {
  const { __scopeSelect: o, onPlaced: c, ...f } = r, p = Er(na, o), g = tu(na, o), [h, m] = S.useState(null), [y, x] = S.useState(null), w = ut(a, x), b = xg(o), R = S.useRef(!1), C = S.useRef(!0), { viewport: j, selectedItem: D, selectedItemText: _, focusSelectedItem: T } = g, A = S.useCallback(() => {
    if (p.trigger && p.valueNode && h && y && j && D && _) {
      const V = p.trigger.getBoundingClientRect(), L = y.getBoundingClientRect(), q = p.valueNode.getBoundingClientRect(), te = _.getBoundingClientRect();
      if (p.dir !== kD.RTL) {
        const me = te.left - L.left, Ce = q.left - me, Ne = V.left - Ce, ze = V.width + Ne, mt = Math.max(ze, L.width), We = window.innerWidth - Vn, le = Dp(Ce, [
          Vn,
          // Prevents the content from going off the starting edge of the
          // viewport. It may still go off the ending edge, but this can be
          // controlled by the user since they may want to manage overflow in a
          // specific way.
          // https://github.com/radix-ui/primitives/issues/2049
          Math.max(Vn, We - mt)
        ]);
        h.style.minWidth = ze + "px", h.style.left = le + "px";
      } else {
        const me = L.right - te.right, Ce = window.innerWidth - q.right - me, Ne = window.innerWidth - V.right - Ce, ze = V.width + Ne, mt = Math.max(ze, L.width), We = window.innerWidth - Vn, le = Dp(Ce, [
          Vn,
          Math.max(Vn, We - mt)
        ]);
        h.style.minWidth = ze + "px", h.style.right = le + "px";
      }
      const ae = b(), ue = window.innerHeight - Vn * 2, pe = j.scrollHeight, ge = window.getComputedStyle(y), Q = parseInt(ge.borderTopWidth, 10), K = parseInt(ge.paddingTop, 10), J = parseInt(ge.borderBottomWidth, 10), se = parseInt(ge.paddingBottom, 10), ie = Q + K + pe + se + J, xe = Math.min(D.offsetHeight * 5, ie), _e = window.getComputedStyle(j), De = parseInt(_e.paddingTop, 10), M = parseInt(_e.paddingBottom, 10), P = V.top + V.height / 2 - Vn, k = ue - P, $ = D.offsetHeight / 2, Z = D.offsetTop + $, fe = Q + K + Z, oe = ie - fe;
      if (fe <= P) {
        const me = ae.length > 0 && D === ae[ae.length - 1].ref.current;
        h.style.bottom = "0px";
        const Ce = y.clientHeight - j.offsetTop - j.offsetHeight, Ne = Math.max(
          k,
          $ + // viewport might have padding bottom, include it to avoid a scrollable viewport
          (me ? M : 0) + Ce + J
        ), ze = fe + Ne;
        h.style.height = ze + "px";
      } else {
        const me = ae.length > 0 && D === ae[0].ref.current;
        h.style.top = "0px";
        const Ne = Math.max(
          P,
          Q + j.offsetTop + // viewport might have padding top, include it to avoid a scrollable viewport
          (me ? De : 0) + $
        ) + oe;
        h.style.height = Ne + "px", j.scrollTop = fe - P + j.offsetTop;
      }
      h.style.margin = `${Vn}px 0`, h.style.minHeight = xe + "px", h.style.maxHeight = ue + "px", c == null || c(), requestAnimationFrame(() => R.current = !0);
    }
  }, [
    b,
    p.trigger,
    p.valueNode,
    h,
    y,
    j,
    D,
    _,
    p.dir,
    c
  ]);
  xt(() => A(), [A]);
  const [O, N] = S.useState();
  xt(() => {
    y && N(window.getComputedStyle(y).zIndex);
  }, [y]);
  const z = S.useCallback(
    (V) => {
      V && C.current === !0 && (A(), T == null || T(), C.current = !1);
    },
    [A, T]
  );
  return /* @__PURE__ */ s.jsx(
    rA,
    {
      scope: o,
      contentWrapper: h,
      shouldExpandOnScrollRef: R,
      onScrollButtonChange: z,
      children: /* @__PURE__ */ s.jsx(
        "div",
        {
          ref: m,
          style: {
            display: "flex",
            flexDirection: "column",
            position: "fixed",
            zIndex: O
          },
          children: /* @__PURE__ */ s.jsx(
            yt.div,
            {
              ...f,
              ref: w,
              style: {
                // When we get the height of the content, it includes borders. If we were to set
                // the height without having `boxSizing: 'border-box'` it would be too big.
                boxSizing: "border-box",
                // We need to ensure the content doesn't get taller than the wrapper
                maxHeight: "100%",
                ...f.style
              }
            }
          )
        }
      )
    }
  );
}, "SelectItemAlignedPosition")), Vy = /* @__PURE__ */ S.forwardRef(/* @__PURE__ */ Qe(function(r, a) {
  const {
    __scopeSelect: o,
    align: c = "start",
    collisionPadding: f = Vn,
    ...p
  } = r, g = yg(o);
  return /* @__PURE__ */ s.jsx(
    TD,
    {
      ...g,
      ...p,
      ref: a,
      align: c,
      collisionPadding: f,
      style: {
        // Ensure border-box for floating-ui calculations
        boxSizing: "border-box",
        ...p.style,
        "--radix-select-content-transform-origin": "var(--radix-popper-transform-origin)",
        "--radix-select-content-available-width": "var(--radix-popper-available-width)",
        "--radix-select-content-available-height": "var(--radix-popper-available-height)",
        "--radix-select-trigger-width": "var(--radix-popper-anchor-width)",
        "--radix-select-trigger-height": "var(--radix-popper-anchor-height)"
      }
    }
  );
}, "SelectPopperPosition")), [rA, aA] = la(na, {}), qy = "SelectViewport", lA = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Qe(function(r, a) {
    const { __scopeSelect: o, nonce: c, ...f } = r, p = tu(qy, o), g = aA(qy, o), h = ut(a, p.onViewportChange), m = S.useRef(0);
    return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(
        "style",
        {
          dangerouslySetInnerHTML: {
            __html: "[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}"
          },
          nonce: c
        }
      ),
      /* @__PURE__ */ s.jsx(eu.Slot, { scope: o, children: /* @__PURE__ */ s.jsx(
        yt.div,
        {
          "data-radix-select-viewport": "",
          role: "presentation",
          ...f,
          ref: h,
          style: {
            // we use position: 'relative' here on the `viewport` so that when we call
            // `selectedItem.offsetTop` in calculations, the offset is relative to the viewport
            // (independent of the scrollUpButton).
            position: "relative",
            flex: 1,
            // Viewport should only be scrollable in the vertical direction.
            // This won't work in vertical writing modes, so we'll need to
            // revisit this if/when that is supported
            // https://developer.chrome.com/blog/vertical-form-controls
            overflowX: "hidden",
            overflowY: "auto",
            ...f.style
          },
          onScroll: rt(f.onScroll, (y) => {
            const x = y.currentTarget, { contentWrapper: w, shouldExpandOnScrollRef: b } = g;
            if (b != null && b.current && w) {
              const R = Math.abs(m.current - x.scrollTop);
              if (R > 0) {
                const C = window.innerHeight - Vn * 2, j = parseFloat(w.style.minHeight), D = parseFloat(w.style.height), _ = Math.max(j, D);
                if (_ < C) {
                  const T = _ + R, A = Math.min(C, T), O = T - A;
                  w.style.height = A + "px", w.style.bottom === "0px" && (x.scrollTop = O > 0 ? O : 0, w.style.justifyContent = "flex-end");
                }
              }
            }
            m.current = x.scrollTop;
          })
        }
      ) })
    ] });
  }, "SelectViewport")
), oA = "SelectGroup", [sO, cO] = la(oA), Ap = "SelectItem", [sA, gS] = la(Ap), cA = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Qe(function(r, a) {
    const {
      __scopeSelect: o,
      value: c,
      disabled: f = !1,
      textValue: p,
      ...g
    } = r, h = Er(Ap, o), m = tu(Ap, o), y = h.value === c, [x, w] = S.useState(p ?? ""), [b, R] = S.useState(!1), C = ci(
      (A) => {
        var O;
        return (O = m.itemRefCallback) == null ? void 0 : O.call(m, A, c, f);
      }
    ), j = ut(a, C), D = al(), _ = S.useRef("touch");
    function T(A) {
      h.hasConsumerStoppedPropagationRef.current = A.isPropagationStopped(), h.onUserSelect(c), h.onOpenChange(!1);
    }
    return Qe(T, "handleSelect"), /* @__PURE__ */ s.jsx(
      sA,
      {
        scope: o,
        value: c,
        disabled: f,
        textId: D,
        isSelected: y,
        onItemTextChange: S.useCallback((A) => {
          w((O) => O || ((A == null ? void 0 : A.textContent) ?? "").trim());
        }, []),
        children: /* @__PURE__ */ s.jsx(
          eu.ItemSlot,
          {
            scope: o,
            value: c,
            disabled: f,
            textValue: x,
            children: /* @__PURE__ */ s.jsx(
              yt.div,
              {
                role: "option",
                "aria-labelledby": D,
                "data-highlighted": b ? "" : void 0,
                "aria-selected": y && b,
                "data-state": y ? "checked" : "unchecked",
                "aria-disabled": f || void 0,
                "data-disabled": f ? "" : void 0,
                tabIndex: f ? void 0 : -1,
                ...g,
                ref: j,
                onFocus: rt(g.onFocus, () => R(!0)),
                onBlur: rt(g.onBlur, () => R(!1)),
                onClick: rt(g.onClick, (A) => {
                  f || _.current !== "mouse" && T(A);
                }),
                onPointerUp: rt(g.onPointerUp, (A) => {
                  f || _.current === "mouse" && T(A);
                }),
                onPointerDown: rt(g.onPointerDown, (A) => {
                  _.current = A.pointerType;
                }),
                onPointerMove: rt(g.onPointerMove, (A) => {
                  var O;
                  _.current = A.pointerType, f ? (O = m.onItemLeave) == null || O.call(m) : _.current === "mouse" && A.currentTarget.focus({ preventScroll: !0 });
                }),
                onPointerLeave: rt(g.onPointerLeave, (A) => {
                  var O;
                  A.currentTarget === document.activeElement && ((O = m.onItemLeave) == null || O.call(m));
                }),
                onKeyDown: rt(g.onKeyDown, (A) => {
                  var N;
                  f || A.target !== A.currentTarget || ((N = m.searchRef) == null ? void 0 : N.current) !== "" && A.key === " " || (HD.includes(A.key) && T(A), A.key === " " && A.preventDefault());
                })
              }
            )
          }
        )
      }
    );
  }, "SelectItem")
), dc = "SelectItemText", uA = /* @__PURE__ */ S.forwardRef(
  /* @__PURE__ */ Qe(function(r, a) {
    const { __scopeSelect: o, className: c, style: f, ...p } = r, g = Er(dc, o), h = tu(dc, o), m = gS(dc, o), y = GD(dc, o), [x, w] = S.useState(null), b = ci(
      (T) => {
        var A;
        return (A = h.itemTextRefCallback) == null ? void 0 : A.call(h, T, m.value, m.disabled);
      }
    ), R = ut(
      a,
      w,
      m.onItemTextChange,
      b
    ), C = x == null ? void 0 : x.textContent, j = S.useMemo(
      () => /* @__PURE__ */ s.jsx("option", { value: m.value, disabled: m.disabled, children: C }, m.value),
      [m.disabled, m.value, C]
    ), { onNativeOptionAdd: D, onNativeOptionRemove: _ } = y;
    return xt(() => (D(j), () => _(j)), [D, _, j]), /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(yt.span, { id: m.textId, ...p, ref: R }),
      m.isSelected && g.valueNode && !g.valueNodeHasChildren && !To(g.value) ? aa.createPortal(p.children, g.valueNode) : null
    ] });
  }, "SelectItemText")
), dA = "SelectItemIndicator", fA = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qe(function(r, a) {
    const { __scopeSelect: o, ...c } = r;
    return gS(dA, o).isSelected ? /* @__PURE__ */ s.jsx(yt.span, { "aria-hidden": !0, ...c, ref: a }) : null;
  }, "SelectItemIndicator")
), pA = "SelectBubbleInput", gA = /* @__PURE__ */ S.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Qe(function({ __scopeSelect: r, ...a }, o) {
    const c = Er(pA, r), { value: f, onValueChange: p, required: g, disabled: h, name: m, autoComplete: y, form: x, userSelection: w } = c, { nativeOptions: b, nativeSelectKey: R } = c, C = S.useRef(null), j = ut(o, C), D = f ?? "", _ = S.useRef(D), T = S.useRef(w), A = S.useRef(!1), O = Array.from(b).some(
      (N) => (N.props.value ?? "") === ""
    );
    return S.useEffect(() => {
      const N = C.current;
      if (!N) return;
      const z = window.HTMLSelectElement.prototype, L = Object.getOwnPropertyDescriptor(
        z,
        "value"
      ).set, q = w !== null && w !== T.current;
      T.current = w;
      const te = _.current !== D;
      _.current = D;
      const ae = q && te;
      if (q && !te && w.value !== D && !w.hasConsumerStoppedPropagation && L) {
        A.current = !0;
        try {
          L.call(N, w.value), N.dispatchEvent(new Event("change", { bubbles: !0 }));
        } finally {
          A.current = !1, L.call(N, D);
        }
        return;
      }
      const ue = ae && !w.hasConsumerStoppedPropagation;
      if (te && L) {
        const pe = new Event("change", { bubbles: ue });
        L.call(N, D), N.dispatchEvent(pe);
      }
    }, [D, w]), /* @__PURE__ */ s.jsxs(
      yt.select,
      {
        "aria-hidden": !0,
        required: g,
        tabIndex: -1,
        name: m,
        autoComplete: y,
        disabled: h,
        form: x,
        onChange: (N) => {
          A.current || p(N.target.value);
        },
        ...a,
        style: { ...ND, ...a.style },
        ref: j,
        defaultValue: D,
        children: [
          To(f) && !O ? /* @__PURE__ */ s.jsx("option", { value: "" }) : null,
          Array.from(b)
        ]
      },
      R
    );
  }, "SelectBubbleInput")
);
function mS(t) {
  return typeof t == "function";
}
Qe(mS, "isFunction");
function To(t) {
  return t === "" || t === void 0;
}
Qe(To, "shouldShowPlaceholder");
function bg(t) {
  const r = ci(t), a = S.useRef(""), o = S.useRef(0), c = S.useCallback(
    (p) => {
      const g = a.current + p;
      r(g);
      function h(m) {
        a.current = m, window.clearTimeout(o.current), m !== "" && (o.current = window.setTimeout(() => h(""), 1e3));
      }
      Qe(h, "updateSearch"), h(g);
    },
    [r]
  ), f = S.useCallback(() => {
    a.current = "", window.clearTimeout(o.current);
  }, []);
  return S.useEffect(() => () => window.clearTimeout(o.current), []), [a, c, f];
}
Qe(bg, "useTypeaheadSearch");
function Sg(t, r, a) {
  const c = r.length > 1 && Array.from(r).every((m) => m === r[0]) ? r[0] : r, f = a ? t.indexOf(a) : -1;
  let p = hS(t, Math.max(f, 0));
  c.length === 1 && (p = p.filter((m) => m !== a));
  const h = p.find(
    (m) => m.textValue.toLowerCase().startsWith(c.toLowerCase())
  );
  return h !== a ? h : void 0;
}
Qe(Sg, "findNextItem");
function hS(t, r) {
  return t.map((a, o) => t[(r + o) % t.length]);
}
Qe(hS, "wrapArray");
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const mA = (t) => t.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), vS = (...t) => t.filter((r, a, o) => !!r && r.trim() !== "" && o.indexOf(r) === a).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var hA = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const vA = S.forwardRef(
  ({
    color: t = "currentColor",
    size: r = 24,
    strokeWidth: a = 2,
    absoluteStrokeWidth: o,
    className: c = "",
    children: f,
    iconNode: p,
    ...g
  }, h) => S.createElement(
    "svg",
    {
      ref: h,
      ...hA,
      width: r,
      height: r,
      stroke: t,
      strokeWidth: o ? Number(a) * 24 / Number(r) : a,
      className: vS("lucide", c),
      ...g
    },
    [
      ...p.map(([m, y]) => S.createElement(m, y)),
      ...Array.isArray(f) ? f : [f]
    ]
  )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const wn = (t, r) => {
  const a = S.forwardRef(
    ({ className: o, ...c }, f) => S.createElement(vA, {
      ref: f,
      iconNode: r,
      className: vS(`lucide-${mA(t)}`, o),
      ...c
    })
  );
  return a.displayName = `${t}`, a;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const xS = wn("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const xA = wn("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Dr = wn("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const yA = wn("Ellipsis", [
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
  ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
  ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const bA = wn("ExternalLink", [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "M10 14 21 3", key: "gplh6r" }],
  ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const SA = wn("PanelRightClose", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M15 3v18", key: "14nvp0" }],
  ["path", { d: "m8 9 3 3-3 3", key: "12hl5m" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const nu = wn("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const dl = wn("RefreshCw", [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const wA = wn("SearchX", [
  ["path", { d: "m13.5 8.5-5 5", key: "1cs55j" }],
  ["path", { d: "m8.5 8.5 5 5", key: "a8mexj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const _A = wn("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CA = wn("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const yS = wn("TriangleAlert", [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const jA = wn("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
function fl({ actions: t, moreLabel: r, maxInline: a = 3, className: o = "" }) {
  const c = t.filter((b) => !b.hidden), f = c.slice(0, a), p = c.slice(a), [g, h] = S.useState(!1), [m, y] = S.useState(), x = S.useRef(null), w = S.useRef(null);
  return S.useLayoutEffect(() => {
    var V;
    if (!g || !x.current) return;
    const b = x.current.getBoundingClientRect(), R = ((V = w.current) == null ? void 0 : V.offsetWidth) ?? 156, C = w.current ? w.current.scrollHeight + 2 : p.length * 34 + 10, j = window.innerWidth, D = window.innerHeight, _ = Math.max(8, Math.min(b.right - R, j - R - 8)), T = D - b.bottom - 12, A = b.top - 12, O = C <= T || T >= A, N = Math.max(0, O ? T : A), z = O ? b.bottom + 4 : b.top - Math.min(C, N) - 4;
    y({ top: z, left: _, maxHeight: N });
  }, [g, p.length]), S.useEffect(() => {
    if (!g) return;
    function b(j) {
      var _, T;
      const D = j.target;
      (_ = x.current) != null && _.contains(D) || (T = w.current) != null && T.contains(D) || h(!1);
    }
    function R(j) {
      var D;
      j.key === "Escape" && (j.stopPropagation(), h(!1), (D = x.current) == null || D.focus());
    }
    function C(j) {
      var D;
      j.target instanceof Node && ((D = w.current) != null && D.contains(j.target)) || h(!1);
    }
    return document.addEventListener("mousedown", b), document.addEventListener("keydown", R, !0), window.addEventListener("scroll", C, !0), window.addEventListener("resize", C), () => {
      document.removeEventListener("mousedown", b), document.removeEventListener("keydown", R, !0), window.removeEventListener("scroll", C, !0), window.removeEventListener("resize", C);
    };
  }, [g]), c.length === 0 ? null : /* @__PURE__ */ s.jsxs(
    "div",
    {
      className: `pc-row-actions ${o}`.trim(),
      onClick: (b) => b.stopPropagation(),
      onKeyDown: (b) => b.stopPropagation(),
      children: [
        f.map((b) => /* @__PURE__ */ s.jsx(
          "button",
          {
            type: "button",
            className: `pc-row-action${b.danger ? " pc-row-action--danger" : ""}`,
            "aria-label": b.ariaLabel,
            disabled: b.disabled,
            onClick: (R) => {
              R.stopPropagation(), b.onClick();
            },
            children: b.label
          },
          b.key
        )),
        p.length > 0 ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(
            "button",
            {
              ref: x,
              type: "button",
              className: "pc-row-action pc-row-action--more",
              "aria-label": r,
              "aria-haspopup": "menu",
              "aria-expanded": g,
              onClick: (b) => {
                b.stopPropagation(), h((R) => !R);
              },
              children: /* @__PURE__ */ s.jsx(yA, { "aria-hidden": "true", size: 15 })
            }
          ),
          g && typeof document < "u" ? aa.createPortal(
            /* @__PURE__ */ s.jsx(
              "div",
              {
                ref: w,
                role: "menu",
                className: "pc-row-actions__menu",
                style: m ?? { visibility: "hidden" },
                onClick: (b) => b.stopPropagation(),
                onKeyDown: (b) => b.stopPropagation(),
                children: p.map((b) => /* @__PURE__ */ s.jsx(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    className: `pc-row-actions__item${b.danger ? " pc-row-actions__item--danger" : ""}`,
                    "aria-label": b.ariaLabel,
                    disabled: b.disabled,
                    onClick: (R) => {
                      R.stopPropagation(), h(!1), b.onClick();
                    },
                    children: b.label
                  },
                  b.key
                ))
              }
            ),
            document.body
          ) : null
        ] }) : null
      ]
    }
  );
}
const bS = "__praxis_empty__", ep = (t) => t === "" ? bS : t, RA = (t) => t === bS ? "" : t;
function ne(t) {
  return null;
}
function SS(t) {
  const r = [];
  return rl.Children.forEach(t, (a) => {
    if (S.isValidElement(a)) {
      if (a.type === rl.Fragment) {
        r.push(...SS(a.props.children));
        return;
      }
      if (a.type === ne || a.type === "option") {
        const o = a.props, c = o.value === void 0 ? "" : String(o.value);
        r.push({ value: c, label: o.children ?? c, disabled: o.disabled });
      }
    }
  }), r;
}
const re = rl.forwardRef(
  function({ className: r = "", variant: a = "secondary", ...o }, c) {
    return /* @__PURE__ */ s.jsx("button", { ref: c, className: `pc-button pc-button--${a} ${r}`, ...o });
  }
);
function Fe({ className: t = "", ...r }) {
  return /* @__PURE__ */ s.jsx("input", { className: `pc-input ${t}`, ...r });
}
function nl({ className: t = "", onCheckedChange: r, onChange: a, ...o }) {
  function c(f) {
    const p = f === !0;
    r == null || r(p), a == null || a({ target: { checked: p }, currentTarget: { checked: p } });
  }
  return /* @__PURE__ */ s.jsx(Fj, { className: `pc-checkbox__control ${t}`.trim(), onCheckedChange: c, ...o, children: /* @__PURE__ */ s.jsx(qj, { className: "pc-checkbox__indicator", children: /* @__PURE__ */ s.jsx(xS, { "aria-hidden": "true", size: 12, strokeWidth: 2.75 }) }) });
}
function Ie({
  id: t,
  name: r,
  value: a,
  defaultValue: o,
  placeholder: c,
  disabled: f,
  required: p,
  className: g = "",
  "aria-label": h,
  "aria-labelledby": m,
  "aria-describedby": y,
  "aria-invalid": x,
  onValueChange: w,
  onChange: b,
  children: R
}) {
  const C = SS(R), j = a === void 0 ? void 0 : ep(String(a)), D = o === void 0 ? void 0 : ep(String(o));
  function _(T) {
    const A = RA(T);
    w == null || w(A), b == null || b({ target: { value: A }, currentTarget: { value: A } });
  }
  return /* @__PURE__ */ s.jsxs(FD, { name: r, value: j, defaultValue: D, disabled: f, required: p, onValueChange: _, children: [
    /* @__PURE__ */ s.jsxs(
      qD,
      {
        id: t,
        className: `pc-input pc-select-trigger ${g}`.trim(),
        "aria-label": h,
        "aria-labelledby": m,
        "aria-describedby": y,
        "aria-invalid": x,
        children: [
          /* @__PURE__ */ s.jsx(YD, { placeholder: c }),
          /* @__PURE__ */ s.jsx(XD, { className: "pc-select-icon", children: /* @__PURE__ */ s.jsx(xA, { "aria-hidden": "true", size: 15 }) })
        ]
      }
    ),
    /* @__PURE__ */ s.jsx(JD, { children: /* @__PURE__ */ s.jsx(WD, { className: "pc-select-content", position: "popper", sideOffset: 4, children: /* @__PURE__ */ s.jsx(lA, { className: "pc-select-viewport", children: C.map((T) => {
      const A = ep(T.value);
      return /* @__PURE__ */ s.jsxs(cA, { value: A, disabled: T.disabled, className: "pc-select-item", children: [
        /* @__PURE__ */ s.jsx(uA, { children: T.label }),
        /* @__PURE__ */ s.jsx(fA, { className: "pc-select-item-indicator", children: /* @__PURE__ */ s.jsx(xS, { "aria-hidden": "true", size: 14 }) })
      ] }, A);
    }) }) }) })
  ] });
}
function hi({ tone: t, children: r }) {
  return /* @__PURE__ */ s.jsx("span", { className: `pc-badge pc-badge--${t}`, children: r });
}
const wS = S.createContext(void 0), Tp = 460, EA = 340, DA = 720;
let fc = Tp;
function Gt({ onOpenChange: t, children: r, ...a }) {
  return /* @__PURE__ */ s.jsx(wS.Provider, { value: () => t == null ? void 0 : t(!1), children: /* @__PURE__ */ s.jsx(eE, { onOpenChange: t, ...a, children: r }) });
}
function qe({ label: t, help: r, error: a, htmlFor: o, children: c }) {
  const f = `${o}-help`, p = `${o}-error`, g = a ? p : r ? f : void 0, h = S.isValidElement(c) ? S.cloneElement(c, { "aria-describedby": [c.props["aria-describedby"], g].filter(Boolean).join(" ") || void 0 }) : c;
  return /* @__PURE__ */ s.jsxs("div", { className: "pc-field", children: [
    /* @__PURE__ */ s.jsxs("span", { className: "praxis-title", children: [
      /* @__PURE__ */ s.jsx("label", { htmlFor: o, children: t }),
      r ? /* @__PURE__ */ s.jsx("praxis-tip", { label: t, text: r, "description-id": f }) : null
    ] }),
    h,
    a ? /* @__PURE__ */ s.jsx("p", { id: p, role: "alert", children: a }) : null
  ] });
}
function Gi({ title: t, description: r, closeLabel: a, children: o }) {
  return /* @__PURE__ */ s.jsxs(nE, { children: [
    /* @__PURE__ */ s.jsx(iE, { className: "pc-overlay" }),
    /* @__PURE__ */ s.jsxs(lE, { className: "pc-dialog", children: [
      /* @__PURE__ */ s.jsxs("header", { className: "pc-dialog__header", children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx(cE, { children: t }),
          r ? /* @__PURE__ */ s.jsx(uE, { children: r }) : null
        ] }),
        /* @__PURE__ */ s.jsx(fE, { className: "pc-icon-button", "aria-label": a, children: /* @__PURE__ */ s.jsx(jA, { "aria-hidden": "true", size: 18 }) })
      ] }),
      /* @__PURE__ */ s.jsx("div", { className: "pc-dialog__body", children: o })
    ] })
  ] });
}
function Ar({ title: t, description: r, closeLabel: a, children: o }) {
  const c = S.useContext(wS);
  S.useEffect(() => {
    const g = document.documentElement;
    return g.dataset.praxisInspectorOpen = "true", g.style.setProperty("--praxis-inspector-width", `${fc}px`), () => {
      delete g.dataset.praxisInspectorOpen;
    };
  }, []), S.useEffect(() => {
    function g(h) {
      h.key === "Escape" && (c == null || c());
    }
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [c]);
  function f(g) {
    g.preventDefault();
    const h = document.documentElement, m = g.clientX, y = fc;
    function x(b) {
      const R = Math.max(EA, Math.min(DA, y + (m - b.clientX)));
      fc = R, h.style.setProperty("--praxis-inspector-width", `${R}px`);
    }
    function w() {
      window.removeEventListener("pointermove", x), window.removeEventListener("pointerup", w);
    }
    window.addEventListener("pointermove", x), window.addEventListener("pointerup", w);
  }
  function p() {
    fc = Tp, document.documentElement.style.setProperty("--praxis-inspector-width", `${Tp}px`);
  }
  return typeof document > "u" ? null : aa.createPortal(
    /* @__PURE__ */ s.jsxs(
      "aside",
      {
        className: "praxis-inspector-pane pc-inspector-pane",
        role: "dialog",
        "aria-modal": "false",
        "aria-label": t,
        onKeyDown: (g) => {
          g.key === "Escape" && (g.stopPropagation(), c == null || c());
        },
        children: [
          /* @__PURE__ */ s.jsx(
            "div",
            {
              className: "praxis-inspector-resizer",
              role: "separator",
              "aria-orientation": "vertical",
              onPointerDown: f,
              onDoubleClick: p
            }
          ),
          /* @__PURE__ */ s.jsxs("header", { className: "pc-sheet__header", children: [
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("h2", { children: t }),
              /* @__PURE__ */ s.jsx("p", { children: r })
            ] }),
            /* @__PURE__ */ s.jsxs("button", { type: "button", className: "pc-inspector-collapse", "aria-label": a, onClick: () => c == null ? void 0 : c(), children: [
              /* @__PURE__ */ s.jsx(SA, { "aria-hidden": "true", size: 16 }),
              /* @__PURE__ */ s.jsx("span", { children: a })
            ] })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "pc-sheet__body", children: o })
        ]
      }
    ),
    document.body
  );
}
function ia(t) {
  return t.hasCapability("code.workspaces.read") && t.hasCapability("code.workspaces.manage");
}
class ot extends Error {
}
class _S extends ot {
}
async function Co(t, r, a, o) {
  const c = await t.request({
    audience: "praxis-control",
    path: "/api/code/v1/workspaces/command",
    init: {
      method: "POST",
      signal: o,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...a.commandId ? { "Idempotency-Key": a.commandId } : {}
      },
      body: JSON.stringify({ command: r, params: a })
    }
  });
  if (c.status === 404 && r === "get" && (await c.json()).code === "control.workspace_not_found")
    return;
  if (c.status === 400)
    throw new _S("请确认环境模板和关联仓库已启用，且你有仓库访问权限。");
  if (!c.ok)
    throw new ot(
      c.status === 403 ? "缺少开发环境操作权限。" : c.status === 409 ? "资源状态冲突，请刷新后重试。" : "Control 服务暂不可用。"
    );
  const f = await c.json();
  if (r === "get" ? f.result === "workspace" && f.data.workspaceId === a.workspaceId : r === "list" ? f.result === "workspace_list" && Array.isArray(f.data.items) : f.result === "accepted" && f.data.workspaceId === a.workspaceId && f.data.commandId === a.commandId)
    return f;
  throw new ot("服务返回的开发环境或命令不匹配。");
}
async function Op(t, r, a) {
  const o = await Co(t, "get", { workspaceId: r }, a);
  if ((o == null ? void 0 : o.result) === "workspace") return o.data;
}
function wg(t) {
  return new Promise((r, a) => {
    t.throwIfAborted();
    const o = setTimeout(() => {
      t.removeEventListener("abort", c), r();
    }, 1500);
    function c() {
      clearTimeout(o), a(t.reason);
    }
    t.addEventListener("abort", c, { once: !0 });
  });
}
async function CS(t, r, a) {
  let o = null;
  const c = /* @__PURE__ */ new Set();
  let f;
  do {
    const p = await Co(t, "list", { cursor: o, limit: 100 }, r);
    if ((p == null ? void 0 : p.result) !== "workspace_list") throw new ot("无法核对已有开发环境。");
    for (const g of p.data.items) {
      if ("workspaceId" in a) {
        if (g.workspaceId === a.workspaceId) return g;
        continue;
      }
      if (!(g.spec.environmentId !== a.environmentId || g.status === "deleting")) {
        if (g.status === "ready" && g.activeRuntimeId) return g;
        f ?? (f = g);
      }
    }
    if (o = p.data.nextCursor, o && c.has(o)) throw new ot("开发环境分页重复。");
    o && c.add(o);
  } while (o);
  return f;
}
async function AA(t, r, a, o, c) {
  if (!r.active || !ia(t) || t.userId !== r.ownerUserId)
    throw new ot("只能启动自己的有效环境。");
  c("检查已有开发环境");
  const f = await CS(t, o, { environmentId: r.environmentId }), p = (f == null ? void 0 : f.workspaceId) ?? "ws-" + a;
  for (f ? ["stopped", "sleeping", "failed", "unavailable"].includes(f.status) && (c("启动已有开发环境"), await Co(
    t,
    f.status === "sleeping" ? "resume" : "start",
    { workspaceId: p, commandId: crypto.randomUUID() },
    o
  )) : (c("创建并启动开发环境"), await Co(
    t,
    "create",
    {
      commandId: "create-" + a,
      workspaceId: p,
      spec: { environmentId: r.environmentId, displayName: r.displayName },
      preferredNodeId: null
    },
    o
  )), c("等待开发环境就绪"); ; ) {
    o.throwIfAborted();
    const g = await Op(t, p, o);
    if (!g || g.spec.environmentId !== r.environmentId)
      throw new ot("无法确认环境归属，请刷新后重试。");
    if (g.status === "ready" && g.activeRuntimeId) return p;
    if (g.status === "unavailable") throw new ot("开发环境不可用，请检查运行实例及仓库连接后继续。");
    if (["failed", "stopped", "sleeping", "deleting", "stopping"].includes(g.status))
      throw new ot("开发环境状态为 " + g.status + "，请检查运行实例。");
    await wg(o);
  }
}
function jS({
  host: t,
  environment: r,
  bindingId: a,
  redirect: o = !1,
  close: c
}) {
  const [f] = S.useState(() => crypto.randomUUID()), [p, g] = S.useState("检查已有开发环境"), [h, m] = S.useState(""), [y, x] = S.useState(""), [w, b] = S.useState(0);
  return S.useEffect(() => {
    const R = new AbortController(), C = AbortSignal.any([R.signal, AbortSignal.timeout(12e4)]);
    return m(""), AA(t, r, f, C, (j) => {
      C.aborted || g(j);
    }).then(
      (j) => {
        C.aborted || (x(j), o && window.location.assign("/code/?workspace=" + encodeURIComponent(j)));
      },
      async (j) => {
        if (j instanceof _S && a && t.hasCapability(Cc)) {
          const D = await nj(t, a, C).catch(() => {
          });
          if (R.signal.aborted) return;
          if (D) {
            m("关联仓库 " + D.repositoryPath + " 已停用。请联系管理员恢复仓库访问，或选择其他环境。");
            return;
          }
        }
        R.signal.aborted || m(
          C.aborted ? "等待超时，后台可能仍在启动。" : j instanceof ot ? j.message : "网络异常，请重试。"
        );
      }
    ), () => R.abort();
  }, [t, r, f, w, o, a]), /* @__PURE__ */ s.jsx(
    Gt,
    {
      open: !0,
      onOpenChange: (R) => {
        R || c();
      },
      children: /* @__PURE__ */ s.jsxs(
        Gi,
        {
          title: r.displayName,
          description: "关闭窗口不会停止已提交的任务，可从环境列表继续。",
          closeLabel: "关闭",
          children: [
            h ? /* @__PURE__ */ s.jsxs("p", { role: "alert", className: "pc-inline-error", children: [
              p,
              "失败。",
              h
            ] }) : /* @__PURE__ */ s.jsx("p", { role: "status", children: y ? "开发环境已就绪" : p + "…" }),
            /* @__PURE__ */ s.jsxs("div", { className: "pc-dialog__actions", children: [
              /* @__PURE__ */ s.jsx(re, { onClick: c, children: "关闭" }),
              h && /* @__PURE__ */ s.jsx(re, { variant: "primary", onClick: () => b((R) => R + 1), children: "继续" }),
              y && /* @__PURE__ */ s.jsx(
                "a",
                {
                  className: "pc-button pc-button--primary",
                  href: "/code/?workspace=" + encodeURIComponent(y),
                  target: "_blank",
                  rel: "noopener noreferrer",
                  children: "打开工作台"
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
const _g = [
  { stack: "nodejs", label: "Node.js / TS", workspaceDiskGiB: 20 },
  { stack: "python", label: "Python", workspaceDiskGiB: 20 },
  { stack: "go", label: "Go", workspaceDiskGiB: 20 },
  { stack: "fullstack", label: "全栈开发", workspaceDiskGiB: 20 }
];
function RS(t, r) {
  const [a, o] = S.useState();
  return S.useEffect(() => {
    if (o(void 0), !r) return;
    const c = new AbortController(), f = c.signal;
    async function p() {
      try {
        const g = await t.request({
          audience: "praxis-control",
          path: "/api/control-management/v1/git-repositories/stack",
          errorPresentation: "inline",
          init: {
            method: "POST",
            signal: f,
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              "Idempotency-Key": crypto.randomUUID()
            },
            body: JSON.stringify({ repository_binding_id: r })
          }
        });
        if (g.status === 403 || g.status === 409) {
          const x = await g.json().catch(() => null);
          if (f.aborted) return;
          g.status === 409 ? o({ binding: r, blocked: "connection", message: "仓库绑定或 Git 连接不可用，请检查连接状态和凭据。" }) : (x == null ? void 0 : x.code) === "control.repository_access_denied" ? o({ binding: r, blocked: "access", message: "当前账号没有此仓库的读取权限。请核对仓库授权和 Git 平台访问权限。" }) : o({ binding: r, blocked: "permission", message: "当前账号无权检查仓库，请联系管理员核对操作权限。" });
          return;
        }
        if (!g.ok) throw new Error();
        const h = await g.json(), m = _g.find((x) => x.stack === h.profile), y = (h.partial ? "仅检查了部分目录。" : "") + (m ? "根据 " + h.files.join("、") + " 推荐 " + m.label : "未识别项目类型，请手动选择。");
        f.aborted || o({ binding: r, preset: m, message: y });
      } catch {
        f.aborted || o({ binding: r, message: "无法读取仓库目录，请手动选择。" });
      }
    }
    return p(), () => c.abort();
  }, [t, r]), (a == null ? void 0 : a.binding) === r ? a : void 0;
}
function ES({
  binding: t,
  suggestion: r,
  value: a,
  pick: o,
  disabled: c
}) {
  const f = rl.useId();
  return /* @__PURE__ */ s.jsxs("fieldset", { className: "pc-toolchains", disabled: c || !!(r != null && r.blocked), children: [
    /* @__PURE__ */ s.jsx("legend", { children: "开发工具链" }),
    t && /* @__PURE__ */ s.jsx("p", { role: "status", children: (r == null ? void 0 : r.message) ?? "正在识别仓库，可直接手动选择…" }),
    /* @__PURE__ */ s.jsx("div", { children: _g.map((p) => /* @__PURE__ */ s.jsxs("label", { children: [
      /* @__PURE__ */ s.jsx("input", { type: "radio", name: f, value: p.stack, checked: p.stack === a, onChange: () => o(p) }),
      /* @__PURE__ */ s.jsx("span", { children: p.label }),
      /* @__PURE__ */ s.jsxs("small", { children: [
        p.workspaceDiskGiB,
        " GiB"
      ] })
    ] }, p.stack)) })
  ] });
}
function TA({
  host: t,
  binding: r,
  close: a,
  complete: o
}) {
  const c = RS(t, r.repositoryBindingId), [f, p] = S.useState(), g = f ?? (c == null ? void 0 : c.preset), [h, m] = S.useState(!1), [y, x] = S.useState(""), [w, b] = S.useState(), [R, C] = S.useState(!1), [j] = S.useState(() => ({
    id: crypto.randomUUID(),
    blueprint: Ec("blueprint"),
    environment: Ec("environment")
  })), D = "bp-" + j.id, _ = "env-" + j.id, T = r.repositoryPath.slice(-100);
  async function A() {
    if (!g || h || !c || c.blocked) return;
    m(!0), x(""), p(g);
    let O = R;
    try {
      O || (await xb(
        t,
        {
          blueprintId: D,
          version: 1,
          displayName: T + " · " + g.label,
          repositoryBindingId: r.repositoryBindingId,
          executionProfile: "standard",
          workspaceDiskBytes: g.workspaceDiskGiB * 1024 ** 3,
          codingAgentProvider: "codex-acp",
          codingAgentMode: "smart_approve",
          requestedModelId: ""
        },
        j.blueprint
      ), O = !0, C(!0));
      const N = await yb(
        t,
        { environmentId: _, displayName: T + " · " + g.label + " 研发环境", blueprintId: D, blueprintVersion: 1 },
        j.environment
      );
      if (ia(t) && t.userId === N.ownerUserId) {
        b(N);
        return;
      }
      o("已为 " + T + " 创建 " + g.label + " 研发环境。");
    } catch {
      x(
        O ? "蓝图已发布，创建环境失败。可直接重试。" : "发布蓝图失败，请检查仓库绑定和运行配置后重试。"
      );
    } finally {
      m(!1);
    }
  }
  return w ? /* @__PURE__ */ s.jsx(
    jS,
    {
      host: t,
      environment: w,
      close: () => o("已创建 " + w.displayName)
    }
  ) : /* @__PURE__ */ s.jsx(
    Gt,
    {
      open: !0,
      onOpenChange: (O) => {
        !O && !h && a();
      },
      children: /* @__PURE__ */ s.jsxs(
        Gi,
        {
          title: "从仓库创建环境",
          description: r.repositoryPath + " · " + r.defaultBranch,
          closeLabel: "关闭",
          children: [
            /* @__PURE__ */ s.jsx(
              ES,
              {
                binding: r.repositoryBindingId,
                suggestion: c,
                value: (g == null ? void 0 : g.stack) ?? "",
                pick: p,
                disabled: h || R || !!y
              }
            ),
            y && /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "alert", children: y }),
            /* @__PURE__ */ s.jsxs("div", { className: "pc-dialog__actions", children: [
              /* @__PURE__ */ s.jsx(re, { onClick: a, disabled: h, children: "取消" }),
              (c == null ? void 0 : c.blocked) === "access" && t.openWorkflow && /* @__PURE__ */ s.jsx(re, { variant: "primary", onClick: () => {
                var O;
                a(), (O = t.openWorkflow) == null || O.call(t, "repository", r.repositoryBindingId);
              }, children: "权限管理" }),
              !(c != null && c.blocked) && /* @__PURE__ */ s.jsx(re, { variant: "primary", disabled: !g || h || !c, onClick: () => void A(), children: h ? "创建中…" : y ? "重试" : ia(t) && t.userId ? "创建并启动" : "创建环境" })
            ] })
          ]
        }
      )
    }
  );
}
function pl({ title: t, description: r, help: a, scope: o }) {
  const c = [r, o].filter(Boolean).join(`

`);
  return /* @__PURE__ */ s.jsx("div", { className: "pc-intro", children: /* @__PURE__ */ s.jsxs("span", { className: "praxis-title", children: [
    /* @__PURE__ */ s.jsx("h1", { children: t }),
    c ? /* @__PURE__ */ s.jsx("praxis-tip", { label: t || a, text: c }) : null
  ] }) });
}
function gl({ children: t }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pc-state pc-empty", role: "status", children: [
    /* @__PURE__ */ s.jsx(wA, { size: 24, strokeWidth: 1.6, "aria-hidden": "true" }),
    /* @__PURE__ */ s.jsx("p", { children: t })
  ] });
}
/**
   * table-core
   *
   * Copyright (c) TanStack
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE.md file in the root directory of this source tree.
   *
   * @license MIT
   */
function hr(t, r) {
  return typeof t == "function" ? t(r) : t;
}
function Sn(t, r) {
  return (a) => {
    r.setState((o) => ({
      ...o,
      [t]: hr(a, o[t])
    }));
  };
}
function iu(t) {
  return t instanceof Function;
}
function OA(t) {
  return Array.isArray(t) && t.every((r) => typeof r == "number");
}
function NA(t, r) {
  const a = [], o = (c) => {
    c.forEach((f) => {
      a.push(f);
      const p = r(f);
      p != null && p.length && o(p);
    });
  };
  return o(t), a;
}
function je(t, r, a) {
  let o = [], c;
  return (f) => {
    let p;
    a.key && a.debug && (p = Date.now());
    const g = t(f);
    if (!(g.length !== o.length || g.some((y, x) => o[x] !== y)))
      return c;
    o = g;
    let m;
    if (a.key && a.debug && (m = Date.now()), c = r(...g), a == null || a.onChange == null || a.onChange(c), a.key && a.debug && a != null && a.debug()) {
      const y = Math.round((Date.now() - p) * 100) / 100, x = Math.round((Date.now() - m) * 100) / 100, w = x / 16, b = (R, C) => {
        for (R = String(R); R.length < C; )
          R = " " + R;
        return R;
      };
      console.info(`%c⏱ ${b(x, 5)} /${b(y, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * w, 120))}deg 100% 31%);`, a == null ? void 0 : a.key);
    }
    return c;
  };
}
function Re(t, r, a, o) {
  return {
    debug: () => {
      var c;
      return (c = t == null ? void 0 : t.debugAll) != null ? c : t[r];
    },
    key: !1,
    onChange: o
  };
}
function IA(t, r, a, o) {
  const c = () => {
    var p;
    return (p = f.getValue()) != null ? p : t.options.renderFallbackValue;
  }, f = {
    id: `${r.id}_${a.id}`,
    row: r,
    column: a,
    getValue: () => r.getValue(o),
    renderValue: c,
    getContext: je(() => [t, a, r, f], (p, g, h, m) => ({
      table: p,
      column: g,
      row: h,
      cell: m,
      getValue: m.getValue,
      renderValue: m.renderValue
    }), Re(t.options, "debugCells"))
  };
  return t._features.forEach((p) => {
    p.createCell == null || p.createCell(f, a, r, t);
  }, {}), f;
}
function MA(t, r, a, o) {
  var c, f;
  const g = {
    ...t._getDefaultColumnDef(),
    ...r
  }, h = g.accessorKey;
  let m = (c = (f = g.id) != null ? f : h ? typeof String.prototype.replaceAll == "function" ? h.replaceAll(".", "_") : h.replace(/\./g, "_") : void 0) != null ? c : typeof g.header == "string" ? g.header : void 0, y;
  if (g.accessorFn ? y = g.accessorFn : h && (h.includes(".") ? y = (w) => {
    let b = w;
    for (const C of h.split(".")) {
      var R;
      b = (R = b) == null ? void 0 : R[C];
    }
    return b;
  } : y = (w) => w[g.accessorKey]), !m)
    throw new Error();
  let x = {
    id: `${String(m)}`,
    accessorFn: y,
    parent: o,
    depth: a,
    columnDef: g,
    columns: [],
    getFlatColumns: je(() => [!0], () => {
      var w;
      return [x, ...(w = x.columns) == null ? void 0 : w.flatMap((b) => b.getFlatColumns())];
    }, Re(t.options, "debugColumns")),
    getLeafColumns: je(() => [t._getOrderColumnsFn()], (w) => {
      var b;
      if ((b = x.columns) != null && b.length) {
        let R = x.columns.flatMap((C) => C.getLeafColumns());
        return w(R);
      }
      return [x];
    }, Re(t.options, "debugColumns"))
  };
  for (const w of t._features)
    w.createColumn == null || w.createColumn(x, t);
  return x;
}
const Vt = "debugHeaders";
function $y(t, r, a) {
  var o;
  let f = {
    id: (o = a.id) != null ? o : r.id,
    column: r,
    index: a.index,
    isPlaceholder: !!a.isPlaceholder,
    placeholderId: a.placeholderId,
    depth: a.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const p = [], g = (h) => {
        h.subHeaders && h.subHeaders.length && h.subHeaders.map(g), p.push(h);
      };
      return g(f), p;
    },
    getContext: () => ({
      table: t,
      header: f,
      column: r
    })
  };
  return t._features.forEach((p) => {
    p.createHeader == null || p.createHeader(f, t);
  }), f;
}
const zA = {
  createTable: (t) => {
    t.getHeaderGroups = je(() => [t.getAllColumns(), t.getVisibleLeafColumns(), t.getState().columnPinning.left, t.getState().columnPinning.right], (r, a, o, c) => {
      var f, p;
      const g = (f = o == null ? void 0 : o.map((x) => a.find((w) => w.id === x)).filter(Boolean)) != null ? f : [], h = (p = c == null ? void 0 : c.map((x) => a.find((w) => w.id === x)).filter(Boolean)) != null ? p : [], m = a.filter((x) => !(o != null && o.includes(x.id)) && !(c != null && c.includes(x.id)));
      return pc(r, [...g, ...m, ...h], t);
    }, Re(t.options, Vt)), t.getCenterHeaderGroups = je(() => [t.getAllColumns(), t.getVisibleLeafColumns(), t.getState().columnPinning.left, t.getState().columnPinning.right], (r, a, o, c) => (a = a.filter((f) => !(o != null && o.includes(f.id)) && !(c != null && c.includes(f.id))), pc(r, a, t, "center")), Re(t.options, Vt)), t.getLeftHeaderGroups = je(() => [t.getAllColumns(), t.getVisibleLeafColumns(), t.getState().columnPinning.left], (r, a, o) => {
      var c;
      const f = (c = o == null ? void 0 : o.map((p) => a.find((g) => g.id === p)).filter(Boolean)) != null ? c : [];
      return pc(r, f, t, "left");
    }, Re(t.options, Vt)), t.getRightHeaderGroups = je(() => [t.getAllColumns(), t.getVisibleLeafColumns(), t.getState().columnPinning.right], (r, a, o) => {
      var c;
      const f = (c = o == null ? void 0 : o.map((p) => a.find((g) => g.id === p)).filter(Boolean)) != null ? c : [];
      return pc(r, f, t, "right");
    }, Re(t.options, Vt)), t.getFooterGroups = je(() => [t.getHeaderGroups()], (r) => [...r].reverse(), Re(t.options, Vt)), t.getLeftFooterGroups = je(() => [t.getLeftHeaderGroups()], (r) => [...r].reverse(), Re(t.options, Vt)), t.getCenterFooterGroups = je(() => [t.getCenterHeaderGroups()], (r) => [...r].reverse(), Re(t.options, Vt)), t.getRightFooterGroups = je(() => [t.getRightHeaderGroups()], (r) => [...r].reverse(), Re(t.options, Vt)), t.getFlatHeaders = je(() => [t.getHeaderGroups()], (r) => r.map((a) => a.headers).flat(), Re(t.options, Vt)), t.getLeftFlatHeaders = je(() => [t.getLeftHeaderGroups()], (r) => r.map((a) => a.headers).flat(), Re(t.options, Vt)), t.getCenterFlatHeaders = je(() => [t.getCenterHeaderGroups()], (r) => r.map((a) => a.headers).flat(), Re(t.options, Vt)), t.getRightFlatHeaders = je(() => [t.getRightHeaderGroups()], (r) => r.map((a) => a.headers).flat(), Re(t.options, Vt)), t.getCenterLeafHeaders = je(() => [t.getCenterFlatHeaders()], (r) => r.filter((a) => {
      var o;
      return !((o = a.subHeaders) != null && o.length);
    }), Re(t.options, Vt)), t.getLeftLeafHeaders = je(() => [t.getLeftFlatHeaders()], (r) => r.filter((a) => {
      var o;
      return !((o = a.subHeaders) != null && o.length);
    }), Re(t.options, Vt)), t.getRightLeafHeaders = je(() => [t.getRightFlatHeaders()], (r) => r.filter((a) => {
      var o;
      return !((o = a.subHeaders) != null && o.length);
    }), Re(t.options, Vt)), t.getLeafHeaders = je(() => [t.getLeftHeaderGroups(), t.getCenterHeaderGroups(), t.getRightHeaderGroups()], (r, a, o) => {
      var c, f, p, g, h, m;
      return [...(c = (f = r[0]) == null ? void 0 : f.headers) != null ? c : [], ...(p = (g = a[0]) == null ? void 0 : g.headers) != null ? p : [], ...(h = (m = o[0]) == null ? void 0 : m.headers) != null ? h : []].map((y) => y.getLeafHeaders()).flat();
    }, Re(t.options, Vt));
  }
};
function pc(t, r, a, o) {
  var c, f;
  let p = 0;
  const g = function(w, b) {
    b === void 0 && (b = 1), p = Math.max(p, b), w.filter((R) => R.getIsVisible()).forEach((R) => {
      var C;
      (C = R.columns) != null && C.length && g(R.columns, b + 1);
    }, 0);
  };
  g(t);
  let h = [];
  const m = (w, b) => {
    const R = {
      depth: b,
      id: [o, `${b}`].filter(Boolean).join("_"),
      headers: []
    }, C = [];
    w.forEach((j) => {
      const D = [...C].reverse()[0], _ = j.column.depth === R.depth;
      let T, A = !1;
      if (_ && j.column.parent ? T = j.column.parent : (T = j.column, A = !0), D && (D == null ? void 0 : D.column) === T)
        D.subHeaders.push(j);
      else {
        const O = $y(a, T, {
          id: [o, b, T.id, j == null ? void 0 : j.id].filter(Boolean).join("_"),
          isPlaceholder: A,
          placeholderId: A ? `${C.filter((N) => N.column === T).length}` : void 0,
          depth: b,
          index: C.length
        });
        O.subHeaders.push(j), C.push(O);
      }
      R.headers.push(j), j.headerGroup = R;
    }), h.push(R), b > 0 && m(C, b - 1);
  }, y = r.map((w, b) => $y(a, w, {
    depth: p,
    index: b
  }));
  m(y, p - 1), h.reverse();
  const x = (w) => w.filter((R) => R.column.getIsVisible()).map((R) => {
    let C = 0, j = 0, D = [0];
    R.subHeaders && R.subHeaders.length ? (D = [], x(R.subHeaders).forEach((T) => {
      let {
        colSpan: A,
        rowSpan: O
      } = T;
      C += A, D.push(O);
    })) : C = 1;
    const _ = Math.min(...D);
    return j = j + _, R.colSpan = C, R.rowSpan = j, {
      colSpan: C,
      rowSpan: j
    };
  });
  return x((c = (f = h[0]) == null ? void 0 : f.headers) != null ? c : []), h;
}
const kA = (t, r, a, o, c, f, p) => {
  let g = {
    id: r,
    index: o,
    original: a,
    depth: c,
    parentId: p,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (h) => {
      if (g._valuesCache.hasOwnProperty(h))
        return g._valuesCache[h];
      const m = t.getColumn(h);
      if (m != null && m.accessorFn)
        return g._valuesCache[h] = m.accessorFn(g.original, o), g._valuesCache[h];
    },
    getUniqueValues: (h) => {
      if (g._uniqueValuesCache.hasOwnProperty(h))
        return g._uniqueValuesCache[h];
      const m = t.getColumn(h);
      if (m != null && m.accessorFn)
        return m.columnDef.getUniqueValues ? (g._uniqueValuesCache[h] = m.columnDef.getUniqueValues(g.original, o), g._uniqueValuesCache[h]) : (g._uniqueValuesCache[h] = [g.getValue(h)], g._uniqueValuesCache[h]);
    },
    renderValue: (h) => {
      var m;
      return (m = g.getValue(h)) != null ? m : t.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => NA(g.subRows, (h) => h.subRows),
    getParentRow: () => g.parentId ? t.getRow(g.parentId, !0) : void 0,
    getParentRows: () => {
      let h = [], m = g;
      for (; ; ) {
        const y = m.getParentRow();
        if (!y) break;
        h.push(y), m = y;
      }
      return h.reverse();
    },
    getAllCells: je(() => [t.getAllLeafColumns()], (h) => h.map((m) => IA(t, g, m, m.id)), Re(t.options, "debugRows")),
    _getAllCellsByColumnId: je(() => [g.getAllCells()], (h) => h.reduce((m, y) => (m[y.column.id] = y, m), {}), Re(t.options, "debugRows"))
  };
  for (let h = 0; h < t._features.length; h++) {
    const m = t._features[h];
    m == null || m.createRow == null || m.createRow(g, t);
  }
  return g;
}, BA = {
  createColumn: (t, r) => {
    t._getFacetedRowModel = r.options.getFacetedRowModel && r.options.getFacetedRowModel(r, t.id), t.getFacetedRowModel = () => t._getFacetedRowModel ? t._getFacetedRowModel() : r.getPreFilteredRowModel(), t._getFacetedUniqueValues = r.options.getFacetedUniqueValues && r.options.getFacetedUniqueValues(r, t.id), t.getFacetedUniqueValues = () => t._getFacetedUniqueValues ? t._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), t._getFacetedMinMaxValues = r.options.getFacetedMinMaxValues && r.options.getFacetedMinMaxValues(r, t.id), t.getFacetedMinMaxValues = () => {
      if (t._getFacetedMinMaxValues)
        return t._getFacetedMinMaxValues();
    };
  }
}, DS = (t, r, a) => {
  var o, c;
  const f = a == null || (o = a.toString()) == null ? void 0 : o.toLowerCase();
  return !!(!((c = t.getValue(r)) == null || (c = c.toString()) == null || (c = c.toLowerCase()) == null) && c.includes(f));
};
DS.autoRemove = (t) => qn(t);
const AS = (t, r, a) => {
  var o;
  return !!(!((o = t.getValue(r)) == null || (o = o.toString()) == null) && o.includes(a));
};
AS.autoRemove = (t) => qn(t);
const TS = (t, r, a) => {
  var o;
  return ((o = t.getValue(r)) == null || (o = o.toString()) == null ? void 0 : o.toLowerCase()) === (a == null ? void 0 : a.toLowerCase());
};
TS.autoRemove = (t) => qn(t);
const OS = (t, r, a) => {
  var o;
  return (o = t.getValue(r)) == null ? void 0 : o.includes(a);
};
OS.autoRemove = (t) => qn(t);
const NS = (t, r, a) => !a.some((o) => {
  var c;
  return !((c = t.getValue(r)) != null && c.includes(o));
});
NS.autoRemove = (t) => qn(t) || !(t != null && t.length);
const IS = (t, r, a) => a.some((o) => {
  var c;
  return (c = t.getValue(r)) == null ? void 0 : c.includes(o);
});
IS.autoRemove = (t) => qn(t) || !(t != null && t.length);
const MS = (t, r, a) => t.getValue(r) === a;
MS.autoRemove = (t) => qn(t);
const zS = (t, r, a) => t.getValue(r) == a;
zS.autoRemove = (t) => qn(t);
const Cg = (t, r, a) => {
  let [o, c] = a;
  const f = t.getValue(r);
  return f >= o && f <= c;
};
Cg.resolveFilterValue = (t) => {
  let [r, a] = t, o = typeof r != "number" ? parseFloat(r) : r, c = typeof a != "number" ? parseFloat(a) : a, f = r === null || Number.isNaN(o) ? -1 / 0 : o, p = a === null || Number.isNaN(c) ? 1 / 0 : c;
  if (f > p) {
    const g = f;
    f = p, p = g;
  }
  return [f, p];
};
Cg.autoRemove = (t) => qn(t) || qn(t[0]) && qn(t[1]);
const Mi = {
  includesString: DS,
  includesStringSensitive: AS,
  equalsString: TS,
  arrIncludes: OS,
  arrIncludesAll: NS,
  arrIncludesSome: IS,
  equals: MS,
  weakEquals: zS,
  inNumberRange: Cg
};
function qn(t) {
  return t == null || t === "";
}
const HA = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (t) => ({
    columnFilters: [],
    ...t
  }),
  getDefaultOptions: (t) => ({
    onColumnFiltersChange: Sn("columnFilters", t),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (t, r) => {
    t.getAutoFilterFn = () => {
      const a = r.getCoreRowModel().flatRows[0], o = a == null ? void 0 : a.getValue(t.id);
      return typeof o == "string" ? Mi.includesString : typeof o == "number" ? Mi.inNumberRange : typeof o == "boolean" || o !== null && typeof o == "object" ? Mi.equals : Array.isArray(o) ? Mi.arrIncludes : Mi.weakEquals;
    }, t.getFilterFn = () => {
      var a, o;
      return iu(t.columnDef.filterFn) ? t.columnDef.filterFn : t.columnDef.filterFn === "auto" ? t.getAutoFilterFn() : (
        // @ts-ignore
        (a = (o = r.options.filterFns) == null ? void 0 : o[t.columnDef.filterFn]) != null ? a : Mi[t.columnDef.filterFn]
      );
    }, t.getCanFilter = () => {
      var a, o, c;
      return ((a = t.columnDef.enableColumnFilter) != null ? a : !0) && ((o = r.options.enableColumnFilters) != null ? o : !0) && ((c = r.options.enableFilters) != null ? c : !0) && !!t.accessorFn;
    }, t.getIsFiltered = () => t.getFilterIndex() > -1, t.getFilterValue = () => {
      var a;
      return (a = r.getState().columnFilters) == null || (a = a.find((o) => o.id === t.id)) == null ? void 0 : a.value;
    }, t.getFilterIndex = () => {
      var a, o;
      return (a = (o = r.getState().columnFilters) == null ? void 0 : o.findIndex((c) => c.id === t.id)) != null ? a : -1;
    }, t.setFilterValue = (a) => {
      r.setColumnFilters((o) => {
        const c = t.getFilterFn(), f = o == null ? void 0 : o.find((y) => y.id === t.id), p = hr(a, f ? f.value : void 0);
        if (Yy(c, p, t)) {
          var g;
          return (g = o == null ? void 0 : o.filter((y) => y.id !== t.id)) != null ? g : [];
        }
        const h = {
          id: t.id,
          value: p
        };
        if (f) {
          var m;
          return (m = o == null ? void 0 : o.map((y) => y.id === t.id ? h : y)) != null ? m : [];
        }
        return o != null && o.length ? [...o, h] : [h];
      });
    };
  },
  createRow: (t, r) => {
    t.columnFilters = {}, t.columnFiltersMeta = {};
  },
  createTable: (t) => {
    t.setColumnFilters = (r) => {
      const a = t.getAllLeafColumns(), o = (c) => {
        var f;
        return (f = hr(r, c)) == null ? void 0 : f.filter((p) => {
          const g = a.find((h) => h.id === p.id);
          if (g) {
            const h = g.getFilterFn();
            if (Yy(h, p.value, g))
              return !1;
          }
          return !0;
        });
      };
      t.options.onColumnFiltersChange == null || t.options.onColumnFiltersChange(o);
    }, t.resetColumnFilters = (r) => {
      var a, o;
      t.setColumnFilters(r ? [] : (a = (o = t.initialState) == null ? void 0 : o.columnFilters) != null ? a : []);
    }, t.getPreFilteredRowModel = () => t.getCoreRowModel(), t.getFilteredRowModel = () => (!t._getFilteredRowModel && t.options.getFilteredRowModel && (t._getFilteredRowModel = t.options.getFilteredRowModel(t)), t.options.manualFiltering || !t._getFilteredRowModel ? t.getPreFilteredRowModel() : t._getFilteredRowModel());
  }
};
function Yy(t, r, a) {
  return (t && t.autoRemove ? t.autoRemove(r, a) : !1) || typeof r > "u" || typeof r == "string" && !r;
}
const PA = (t, r, a) => a.reduce((o, c) => {
  const f = c.getValue(t);
  return o + (typeof f == "number" ? f : 0);
}, 0), LA = (t, r, a) => {
  let o;
  return a.forEach((c) => {
    const f = c.getValue(t);
    f != null && (o > f || o === void 0 && f >= f) && (o = f);
  }), o;
}, UA = (t, r, a) => {
  let o;
  return a.forEach((c) => {
    const f = c.getValue(t);
    f != null && (o < f || o === void 0 && f >= f) && (o = f);
  }), o;
}, GA = (t, r, a) => {
  let o, c;
  return a.forEach((f) => {
    const p = f.getValue(t);
    p != null && (o === void 0 ? p >= p && (o = c = p) : (o > p && (o = p), c < p && (c = p)));
  }), [o, c];
}, FA = (t, r) => {
  let a = 0, o = 0;
  if (r.forEach((c) => {
    let f = c.getValue(t);
    f != null && (f = +f) >= f && (++a, o += f);
  }), a) return o / a;
}, VA = (t, r) => {
  if (!r.length)
    return;
  const a = r.map((f) => f.getValue(t));
  if (!OA(a))
    return;
  if (a.length === 1)
    return a[0];
  const o = Math.floor(a.length / 2), c = a.sort((f, p) => f - p);
  return a.length % 2 !== 0 ? c[o] : (c[o - 1] + c[o]) / 2;
}, qA = (t, r) => Array.from(new Set(r.map((a) => a.getValue(t))).values()), $A = (t, r) => new Set(r.map((a) => a.getValue(t))).size, YA = (t, r) => r.length, tp = {
  sum: PA,
  min: LA,
  max: UA,
  extent: GA,
  mean: FA,
  median: VA,
  unique: qA,
  uniqueCount: $A,
  count: YA
}, XA = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (t) => {
      var r, a;
      return (r = (a = t.getValue()) == null || a.toString == null ? void 0 : a.toString()) != null ? r : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (t) => ({
    grouping: [],
    ...t
  }),
  getDefaultOptions: (t) => ({
    onGroupingChange: Sn("grouping", t),
    groupedColumnMode: "reorder"
  }),
  createColumn: (t, r) => {
    t.toggleGrouping = () => {
      r.setGrouping((a) => a != null && a.includes(t.id) ? a.filter((o) => o !== t.id) : [...a ?? [], t.id]);
    }, t.getCanGroup = () => {
      var a, o;
      return ((a = t.columnDef.enableGrouping) != null ? a : !0) && ((o = r.options.enableGrouping) != null ? o : !0) && (!!t.accessorFn || !!t.columnDef.getGroupingValue);
    }, t.getIsGrouped = () => {
      var a;
      return (a = r.getState().grouping) == null ? void 0 : a.includes(t.id);
    }, t.getGroupedIndex = () => {
      var a;
      return (a = r.getState().grouping) == null ? void 0 : a.indexOf(t.id);
    }, t.getToggleGroupingHandler = () => {
      const a = t.getCanGroup();
      return () => {
        a && t.toggleGrouping();
      };
    }, t.getAutoAggregationFn = () => {
      const a = r.getCoreRowModel().flatRows[0], o = a == null ? void 0 : a.getValue(t.id);
      if (typeof o == "number")
        return tp.sum;
      if (Object.prototype.toString.call(o) === "[object Date]")
        return tp.extent;
    }, t.getAggregationFn = () => {
      var a, o;
      if (!t)
        throw new Error();
      return iu(t.columnDef.aggregationFn) ? t.columnDef.aggregationFn : t.columnDef.aggregationFn === "auto" ? t.getAutoAggregationFn() : (a = (o = r.options.aggregationFns) == null ? void 0 : o[t.columnDef.aggregationFn]) != null ? a : tp[t.columnDef.aggregationFn];
    };
  },
  createTable: (t) => {
    t.setGrouping = (r) => t.options.onGroupingChange == null ? void 0 : t.options.onGroupingChange(r), t.resetGrouping = (r) => {
      var a, o;
      t.setGrouping(r ? [] : (a = (o = t.initialState) == null ? void 0 : o.grouping) != null ? a : []);
    }, t.getPreGroupedRowModel = () => t.getFilteredRowModel(), t.getGroupedRowModel = () => (!t._getGroupedRowModel && t.options.getGroupedRowModel && (t._getGroupedRowModel = t.options.getGroupedRowModel(t)), t.options.manualGrouping || !t._getGroupedRowModel ? t.getPreGroupedRowModel() : t._getGroupedRowModel());
  },
  createRow: (t, r) => {
    t.getIsGrouped = () => !!t.groupingColumnId, t.getGroupingValue = (a) => {
      if (t._groupingValuesCache.hasOwnProperty(a))
        return t._groupingValuesCache[a];
      const o = r.getColumn(a);
      return o != null && o.columnDef.getGroupingValue ? (t._groupingValuesCache[a] = o.columnDef.getGroupingValue(t.original), t._groupingValuesCache[a]) : t.getValue(a);
    }, t._groupingValuesCache = {};
  },
  createCell: (t, r, a, o) => {
    t.getIsGrouped = () => r.getIsGrouped() && r.id === a.groupingColumnId, t.getIsPlaceholder = () => !t.getIsGrouped() && r.getIsGrouped(), t.getIsAggregated = () => {
      var c;
      return !t.getIsGrouped() && !t.getIsPlaceholder() && !!((c = a.subRows) != null && c.length);
    };
  }
};
function KA(t, r, a) {
  if (!(r != null && r.length) || !a)
    return t;
  const o = t.filter((f) => !r.includes(f.id));
  return a === "remove" ? o : [...r.map((f) => t.find((p) => p.id === f)).filter(Boolean), ...o];
}
const QA = {
  getInitialState: (t) => ({
    columnOrder: [],
    ...t
  }),
  getDefaultOptions: (t) => ({
    onColumnOrderChange: Sn("columnOrder", t)
  }),
  createColumn: (t, r) => {
    t.getIndex = je((a) => [xo(r, a)], (a) => a.findIndex((o) => o.id === t.id), Re(r.options, "debugColumns")), t.getIsFirstColumn = (a) => {
      var o;
      return ((o = xo(r, a)[0]) == null ? void 0 : o.id) === t.id;
    }, t.getIsLastColumn = (a) => {
      var o;
      const c = xo(r, a);
      return ((o = c[c.length - 1]) == null ? void 0 : o.id) === t.id;
    };
  },
  createTable: (t) => {
    t.setColumnOrder = (r) => t.options.onColumnOrderChange == null ? void 0 : t.options.onColumnOrderChange(r), t.resetColumnOrder = (r) => {
      var a;
      t.setColumnOrder(r ? [] : (a = t.initialState.columnOrder) != null ? a : []);
    }, t._getOrderColumnsFn = je(() => [t.getState().columnOrder, t.getState().grouping, t.options.groupedColumnMode], (r, a, o) => (c) => {
      let f = [];
      if (!(r != null && r.length))
        f = c;
      else {
        const p = [...r], g = [...c];
        for (; g.length && p.length; ) {
          const h = p.shift(), m = g.findIndex((y) => y.id === h);
          m > -1 && f.push(g.splice(m, 1)[0]);
        }
        f = [...f, ...g];
      }
      return KA(f, a, o);
    }, Re(t.options, "debugTable"));
  }
}, np = () => ({
  left: [],
  right: []
}), ZA = {
  getInitialState: (t) => ({
    columnPinning: np(),
    ...t
  }),
  getDefaultOptions: (t) => ({
    onColumnPinningChange: Sn("columnPinning", t)
  }),
  createColumn: (t, r) => {
    t.pin = (a) => {
      const o = t.getLeafColumns().map((c) => c.id).filter(Boolean);
      r.setColumnPinning((c) => {
        var f, p;
        if (a === "right") {
          var g, h;
          return {
            left: ((g = c == null ? void 0 : c.left) != null ? g : []).filter((x) => !(o != null && o.includes(x))),
            right: [...((h = c == null ? void 0 : c.right) != null ? h : []).filter((x) => !(o != null && o.includes(x))), ...o]
          };
        }
        if (a === "left") {
          var m, y;
          return {
            left: [...((m = c == null ? void 0 : c.left) != null ? m : []).filter((x) => !(o != null && o.includes(x))), ...o],
            right: ((y = c == null ? void 0 : c.right) != null ? y : []).filter((x) => !(o != null && o.includes(x)))
          };
        }
        return {
          left: ((f = c == null ? void 0 : c.left) != null ? f : []).filter((x) => !(o != null && o.includes(x))),
          right: ((p = c == null ? void 0 : c.right) != null ? p : []).filter((x) => !(o != null && o.includes(x)))
        };
      });
    }, t.getCanPin = () => t.getLeafColumns().some((o) => {
      var c, f, p;
      return ((c = o.columnDef.enablePinning) != null ? c : !0) && ((f = (p = r.options.enableColumnPinning) != null ? p : r.options.enablePinning) != null ? f : !0);
    }), t.getIsPinned = () => {
      const a = t.getLeafColumns().map((g) => g.id), {
        left: o,
        right: c
      } = r.getState().columnPinning, f = a.some((g) => o == null ? void 0 : o.includes(g)), p = a.some((g) => c == null ? void 0 : c.includes(g));
      return f ? "left" : p ? "right" : !1;
    }, t.getPinnedIndex = () => {
      var a, o;
      const c = t.getIsPinned();
      return c ? (a = (o = r.getState().columnPinning) == null || (o = o[c]) == null ? void 0 : o.indexOf(t.id)) != null ? a : -1 : 0;
    };
  },
  createRow: (t, r) => {
    t.getCenterVisibleCells = je(() => [t._getAllVisibleCells(), r.getState().columnPinning.left, r.getState().columnPinning.right], (a, o, c) => {
      const f = [...o ?? [], ...c ?? []];
      return a.filter((p) => !f.includes(p.column.id));
    }, Re(r.options, "debugRows")), t.getLeftVisibleCells = je(() => [t._getAllVisibleCells(), r.getState().columnPinning.left], (a, o) => (o ?? []).map((f) => a.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), Re(r.options, "debugRows")), t.getRightVisibleCells = je(() => [t._getAllVisibleCells(), r.getState().columnPinning.right], (a, o) => (o ?? []).map((f) => a.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), Re(r.options, "debugRows"));
  },
  createTable: (t) => {
    t.setColumnPinning = (r) => t.options.onColumnPinningChange == null ? void 0 : t.options.onColumnPinningChange(r), t.resetColumnPinning = (r) => {
      var a, o;
      return t.setColumnPinning(r ? np() : (a = (o = t.initialState) == null ? void 0 : o.columnPinning) != null ? a : np());
    }, t.getIsSomeColumnsPinned = (r) => {
      var a;
      const o = t.getState().columnPinning;
      if (!r) {
        var c, f;
        return !!((c = o.left) != null && c.length || (f = o.right) != null && f.length);
      }
      return !!((a = o[r]) != null && a.length);
    }, t.getLeftLeafColumns = je(() => [t.getAllLeafColumns(), t.getState().columnPinning.left], (r, a) => (a ?? []).map((o) => r.find((c) => c.id === o)).filter(Boolean), Re(t.options, "debugColumns")), t.getRightLeafColumns = je(() => [t.getAllLeafColumns(), t.getState().columnPinning.right], (r, a) => (a ?? []).map((o) => r.find((c) => c.id === o)).filter(Boolean), Re(t.options, "debugColumns")), t.getCenterLeafColumns = je(() => [t.getAllLeafColumns(), t.getState().columnPinning.left, t.getState().columnPinning.right], (r, a, o) => {
      const c = [...a ?? [], ...o ?? []];
      return r.filter((f) => !c.includes(f.id));
    }, Re(t.options, "debugColumns"));
  }
};
function JA(t) {
  return t || (typeof document < "u" ? document : null);
}
const gc = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, ip = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), WA = {
  getDefaultColumnDef: () => gc,
  getInitialState: (t) => ({
    columnSizing: {},
    columnSizingInfo: ip(),
    ...t
  }),
  getDefaultOptions: (t) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: Sn("columnSizing", t),
    onColumnSizingInfoChange: Sn("columnSizingInfo", t)
  }),
  createColumn: (t, r) => {
    t.getSize = () => {
      var a, o, c;
      const f = r.getState().columnSizing[t.id];
      return Math.min(Math.max((a = t.columnDef.minSize) != null ? a : gc.minSize, (o = f ?? t.columnDef.size) != null ? o : gc.size), (c = t.columnDef.maxSize) != null ? c : gc.maxSize);
    }, t.getStart = je((a) => [a, xo(r, a), r.getState().columnSizing], (a, o) => o.slice(0, t.getIndex(a)).reduce((c, f) => c + f.getSize(), 0), Re(r.options, "debugColumns")), t.getAfter = je((a) => [a, xo(r, a), r.getState().columnSizing], (a, o) => o.slice(t.getIndex(a) + 1).reduce((c, f) => c + f.getSize(), 0), Re(r.options, "debugColumns")), t.resetSize = () => {
      r.setColumnSizing((a) => {
        let {
          [t.id]: o,
          ...c
        } = a;
        return c;
      });
    }, t.getCanResize = () => {
      var a, o;
      return ((a = t.columnDef.enableResizing) != null ? a : !0) && ((o = r.options.enableColumnResizing) != null ? o : !0);
    }, t.getIsResizing = () => r.getState().columnSizingInfo.isResizingColumn === t.id;
  },
  createHeader: (t, r) => {
    t.getSize = () => {
      let a = 0;
      const o = (c) => {
        if (c.subHeaders.length)
          c.subHeaders.forEach(o);
        else {
          var f;
          a += (f = c.column.getSize()) != null ? f : 0;
        }
      };
      return o(t), a;
    }, t.getStart = () => {
      if (t.index > 0) {
        const a = t.headerGroup.headers[t.index - 1];
        return a.getStart() + a.getSize();
      }
      return 0;
    }, t.getResizeHandler = (a) => {
      const o = r.getColumn(t.column.id), c = o == null ? void 0 : o.getCanResize();
      return (f) => {
        if (!o || !c || (f.persist == null || f.persist(), rp(f) && f.touches && f.touches.length > 1))
          return;
        const p = t.getSize(), g = t ? t.getLeafHeaders().map((D) => [D.column.id, D.column.getSize()]) : [[o.id, o.getSize()]], h = rp(f) ? Math.round(f.touches[0].clientX) : f.clientX, m = {}, y = (D, _) => {
          typeof _ == "number" && (r.setColumnSizingInfo((T) => {
            var A, O;
            const N = r.options.columnResizeDirection === "rtl" ? -1 : 1, z = (_ - ((A = T == null ? void 0 : T.startOffset) != null ? A : 0)) * N, V = Math.max(z / ((O = T == null ? void 0 : T.startSize) != null ? O : 0), -0.999999);
            return T.columnSizingStart.forEach((L) => {
              let [q, te] = L;
              m[q] = Math.round(Math.max(te + te * V, 0) * 100) / 100;
            }), {
              ...T,
              deltaOffset: z,
              deltaPercentage: V
            };
          }), (r.options.columnResizeMode === "onChange" || D === "end") && r.setColumnSizing((T) => ({
            ...T,
            ...m
          })));
        }, x = (D) => y("move", D), w = (D) => {
          y("end", D), r.setColumnSizingInfo((_) => ({
            ..._,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, b = JA(a), R = {
          moveHandler: (D) => x(D.clientX),
          upHandler: (D) => {
            b == null || b.removeEventListener("mousemove", R.moveHandler), b == null || b.removeEventListener("mouseup", R.upHandler), w(D.clientX);
          }
        }, C = {
          moveHandler: (D) => (D.cancelable && (D.preventDefault(), D.stopPropagation()), x(D.touches[0].clientX), !1),
          upHandler: (D) => {
            var _;
            b == null || b.removeEventListener("touchmove", C.moveHandler), b == null || b.removeEventListener("touchend", C.upHandler), D.cancelable && (D.preventDefault(), D.stopPropagation()), w((_ = D.touches[0]) == null ? void 0 : _.clientX);
          }
        }, j = eT() ? {
          passive: !1
        } : !1;
        rp(f) ? (b == null || b.addEventListener("touchmove", C.moveHandler, j), b == null || b.addEventListener("touchend", C.upHandler, j)) : (b == null || b.addEventListener("mousemove", R.moveHandler, j), b == null || b.addEventListener("mouseup", R.upHandler, j)), r.setColumnSizingInfo((D) => ({
          ...D,
          startOffset: h,
          startSize: p,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: g,
          isResizingColumn: o.id
        }));
      };
    };
  },
  createTable: (t) => {
    t.setColumnSizing = (r) => t.options.onColumnSizingChange == null ? void 0 : t.options.onColumnSizingChange(r), t.setColumnSizingInfo = (r) => t.options.onColumnSizingInfoChange == null ? void 0 : t.options.onColumnSizingInfoChange(r), t.resetColumnSizing = (r) => {
      var a;
      t.setColumnSizing(r ? {} : (a = t.initialState.columnSizing) != null ? a : {});
    }, t.resetHeaderSizeInfo = (r) => {
      var a;
      t.setColumnSizingInfo(r ? ip() : (a = t.initialState.columnSizingInfo) != null ? a : ip());
    }, t.getTotalSize = () => {
      var r, a;
      return (r = (a = t.getHeaderGroups()[0]) == null ? void 0 : a.headers.reduce((o, c) => o + c.getSize(), 0)) != null ? r : 0;
    }, t.getLeftTotalSize = () => {
      var r, a;
      return (r = (a = t.getLeftHeaderGroups()[0]) == null ? void 0 : a.headers.reduce((o, c) => o + c.getSize(), 0)) != null ? r : 0;
    }, t.getCenterTotalSize = () => {
      var r, a;
      return (r = (a = t.getCenterHeaderGroups()[0]) == null ? void 0 : a.headers.reduce((o, c) => o + c.getSize(), 0)) != null ? r : 0;
    }, t.getRightTotalSize = () => {
      var r, a;
      return (r = (a = t.getRightHeaderGroups()[0]) == null ? void 0 : a.headers.reduce((o, c) => o + c.getSize(), 0)) != null ? r : 0;
    };
  }
};
let mc = null;
function eT() {
  if (typeof mc == "boolean") return mc;
  let t = !1;
  try {
    const r = {
      get passive() {
        return t = !0, !1;
      }
    }, a = () => {
    };
    window.addEventListener("test", a, r), window.removeEventListener("test", a);
  } catch {
    t = !1;
  }
  return mc = t, mc;
}
function rp(t) {
  return t.type === "touchstart";
}
const tT = {
  getInitialState: (t) => ({
    columnVisibility: {},
    ...t
  }),
  getDefaultOptions: (t) => ({
    onColumnVisibilityChange: Sn("columnVisibility", t)
  }),
  createColumn: (t, r) => {
    t.toggleVisibility = (a) => {
      t.getCanHide() && r.setColumnVisibility((o) => ({
        ...o,
        [t.id]: a ?? !t.getIsVisible()
      }));
    }, t.getIsVisible = () => {
      var a, o;
      const c = t.columns;
      return (a = c.length ? c.some((f) => f.getIsVisible()) : (o = r.getState().columnVisibility) == null ? void 0 : o[t.id]) != null ? a : !0;
    }, t.getCanHide = () => {
      var a, o;
      return ((a = t.columnDef.enableHiding) != null ? a : !0) && ((o = r.options.enableHiding) != null ? o : !0);
    }, t.getToggleVisibilityHandler = () => (a) => {
      t.toggleVisibility == null || t.toggleVisibility(a.target.checked);
    };
  },
  createRow: (t, r) => {
    t._getAllVisibleCells = je(() => [t.getAllCells(), r.getState().columnVisibility], (a) => a.filter((o) => o.column.getIsVisible()), Re(r.options, "debugRows")), t.getVisibleCells = je(() => [t.getLeftVisibleCells(), t.getCenterVisibleCells(), t.getRightVisibleCells()], (a, o, c) => [...a, ...o, ...c], Re(r.options, "debugRows"));
  },
  createTable: (t) => {
    const r = (a, o) => je(() => [o(), o().filter((c) => c.getIsVisible()).map((c) => c.id).join("_")], (c) => c.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), Re(t.options, "debugColumns"));
    t.getVisibleFlatColumns = r("getVisibleFlatColumns", () => t.getAllFlatColumns()), t.getVisibleLeafColumns = r("getVisibleLeafColumns", () => t.getAllLeafColumns()), t.getLeftVisibleLeafColumns = r("getLeftVisibleLeafColumns", () => t.getLeftLeafColumns()), t.getRightVisibleLeafColumns = r("getRightVisibleLeafColumns", () => t.getRightLeafColumns()), t.getCenterVisibleLeafColumns = r("getCenterVisibleLeafColumns", () => t.getCenterLeafColumns()), t.setColumnVisibility = (a) => t.options.onColumnVisibilityChange == null ? void 0 : t.options.onColumnVisibilityChange(a), t.resetColumnVisibility = (a) => {
      var o;
      t.setColumnVisibility(a ? {} : (o = t.initialState.columnVisibility) != null ? o : {});
    }, t.toggleAllColumnsVisible = (a) => {
      var o;
      a = (o = a) != null ? o : !t.getIsAllColumnsVisible(), t.setColumnVisibility(t.getAllLeafColumns().reduce((c, f) => ({
        ...c,
        [f.id]: a || !(f.getCanHide != null && f.getCanHide())
      }), {}));
    }, t.getIsAllColumnsVisible = () => !t.getAllLeafColumns().some((a) => !(a.getIsVisible != null && a.getIsVisible())), t.getIsSomeColumnsVisible = () => t.getAllLeafColumns().some((a) => a.getIsVisible == null ? void 0 : a.getIsVisible()), t.getToggleAllColumnsVisibilityHandler = () => (a) => {
      var o;
      t.toggleAllColumnsVisible((o = a.target) == null ? void 0 : o.checked);
    };
  }
};
function xo(t, r) {
  return r ? r === "center" ? t.getCenterVisibleLeafColumns() : r === "left" ? t.getLeftVisibleLeafColumns() : t.getRightVisibleLeafColumns() : t.getVisibleLeafColumns();
}
const nT = {
  createTable: (t) => {
    t._getGlobalFacetedRowModel = t.options.getFacetedRowModel && t.options.getFacetedRowModel(t, "__global__"), t.getGlobalFacetedRowModel = () => t.options.manualFiltering || !t._getGlobalFacetedRowModel ? t.getPreFilteredRowModel() : t._getGlobalFacetedRowModel(), t._getGlobalFacetedUniqueValues = t.options.getFacetedUniqueValues && t.options.getFacetedUniqueValues(t, "__global__"), t.getGlobalFacetedUniqueValues = () => t._getGlobalFacetedUniqueValues ? t._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), t._getGlobalFacetedMinMaxValues = t.options.getFacetedMinMaxValues && t.options.getFacetedMinMaxValues(t, "__global__"), t.getGlobalFacetedMinMaxValues = () => {
      if (t._getGlobalFacetedMinMaxValues)
        return t._getGlobalFacetedMinMaxValues();
    };
  }
}, iT = {
  getInitialState: (t) => ({
    globalFilter: void 0,
    ...t
  }),
  getDefaultOptions: (t) => ({
    onGlobalFilterChange: Sn("globalFilter", t),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (r) => {
      var a;
      const o = (a = t.getCoreRowModel().flatRows[0]) == null || (a = a._getAllCellsByColumnId()[r.id]) == null ? void 0 : a.getValue();
      return typeof o == "string" || typeof o == "number";
    }
  }),
  createColumn: (t, r) => {
    t.getCanGlobalFilter = () => {
      var a, o, c, f;
      return ((a = t.columnDef.enableGlobalFilter) != null ? a : !0) && ((o = r.options.enableGlobalFilter) != null ? o : !0) && ((c = r.options.enableFilters) != null ? c : !0) && ((f = r.options.getColumnCanGlobalFilter == null ? void 0 : r.options.getColumnCanGlobalFilter(t)) != null ? f : !0) && !!t.accessorFn;
    };
  },
  createTable: (t) => {
    t.getGlobalAutoFilterFn = () => Mi.includesString, t.getGlobalFilterFn = () => {
      var r, a;
      const {
        globalFilterFn: o
      } = t.options;
      return iu(o) ? o : o === "auto" ? t.getGlobalAutoFilterFn() : (r = (a = t.options.filterFns) == null ? void 0 : a[o]) != null ? r : Mi[o];
    }, t.setGlobalFilter = (r) => {
      t.options.onGlobalFilterChange == null || t.options.onGlobalFilterChange(r);
    }, t.resetGlobalFilter = (r) => {
      t.setGlobalFilter(r ? void 0 : t.initialState.globalFilter);
    };
  }
}, rT = {
  getInitialState: (t) => ({
    expanded: {},
    ...t
  }),
  getDefaultOptions: (t) => ({
    onExpandedChange: Sn("expanded", t),
    paginateExpandedRows: !0
  }),
  createTable: (t) => {
    let r = !1, a = !1;
    t._autoResetExpanded = () => {
      var o, c;
      if (!r) {
        t._queue(() => {
          r = !0;
        });
        return;
      }
      if ((o = (c = t.options.autoResetAll) != null ? c : t.options.autoResetExpanded) != null ? o : !t.options.manualExpanding) {
        if (a) return;
        a = !0, t._queue(() => {
          t.resetExpanded(), a = !1;
        });
      }
    }, t.setExpanded = (o) => t.options.onExpandedChange == null ? void 0 : t.options.onExpandedChange(o), t.toggleAllRowsExpanded = (o) => {
      o ?? !t.getIsAllRowsExpanded() ? t.setExpanded(!0) : t.setExpanded({});
    }, t.resetExpanded = (o) => {
      var c, f;
      t.setExpanded(o ? {} : (c = (f = t.initialState) == null ? void 0 : f.expanded) != null ? c : {});
    }, t.getCanSomeRowsExpand = () => t.getPrePaginationRowModel().flatRows.some((o) => o.getCanExpand()), t.getToggleAllRowsExpandedHandler = () => (o) => {
      o.persist == null || o.persist(), t.toggleAllRowsExpanded();
    }, t.getIsSomeRowsExpanded = () => {
      const o = t.getState().expanded;
      return o === !0 || Object.values(o).some(Boolean);
    }, t.getIsAllRowsExpanded = () => {
      const o = t.getState().expanded;
      return typeof o == "boolean" ? o === !0 : !(!Object.keys(o).length || t.getRowModel().flatRows.some((c) => !c.getIsExpanded()));
    }, t.getExpandedDepth = () => {
      let o = 0;
      return (t.getState().expanded === !0 ? Object.keys(t.getRowModel().rowsById) : Object.keys(t.getState().expanded)).forEach((f) => {
        const p = f.split(".");
        o = Math.max(o, p.length);
      }), o;
    }, t.getPreExpandedRowModel = () => t.getSortedRowModel(), t.getExpandedRowModel = () => (!t._getExpandedRowModel && t.options.getExpandedRowModel && (t._getExpandedRowModel = t.options.getExpandedRowModel(t)), t.options.manualExpanding || !t._getExpandedRowModel ? t.getPreExpandedRowModel() : t._getExpandedRowModel());
  },
  createRow: (t, r) => {
    t.toggleExpanded = (a) => {
      r.setExpanded((o) => {
        var c;
        const f = o === !0 ? !0 : !!(o != null && o[t.id]);
        let p = {};
        if (o === !0 ? Object.keys(r.getRowModel().rowsById).forEach((g) => {
          p[g] = !0;
        }) : p = o, a = (c = a) != null ? c : !f, !f && a)
          return {
            ...p,
            [t.id]: !0
          };
        if (f && !a) {
          const {
            [t.id]: g,
            ...h
          } = p;
          return h;
        }
        return o;
      });
    }, t.getIsExpanded = () => {
      var a;
      const o = r.getState().expanded;
      return !!((a = r.options.getIsRowExpanded == null ? void 0 : r.options.getIsRowExpanded(t)) != null ? a : o === !0 || o != null && o[t.id]);
    }, t.getCanExpand = () => {
      var a, o, c;
      return (a = r.options.getRowCanExpand == null ? void 0 : r.options.getRowCanExpand(t)) != null ? a : ((o = r.options.enableExpanding) != null ? o : !0) && !!((c = t.subRows) != null && c.length);
    }, t.getIsAllParentsExpanded = () => {
      let a = !0, o = t;
      for (; a && o.parentId; )
        o = r.getRow(o.parentId, !0), a = o.getIsExpanded();
      return a;
    }, t.getToggleExpandedHandler = () => {
      const a = t.getCanExpand();
      return () => {
        a && t.toggleExpanded();
      };
    };
  }
}, Np = 0, Ip = 10, ap = () => ({
  pageIndex: Np,
  pageSize: Ip
}), aT = {
  getInitialState: (t) => ({
    ...t,
    pagination: {
      ...ap(),
      ...t == null ? void 0 : t.pagination
    }
  }),
  getDefaultOptions: (t) => ({
    onPaginationChange: Sn("pagination", t)
  }),
  createTable: (t) => {
    let r = !1, a = !1;
    t._autoResetPageIndex = () => {
      var o, c;
      if (!r) {
        t._queue(() => {
          r = !0;
        });
        return;
      }
      if ((o = (c = t.options.autoResetAll) != null ? c : t.options.autoResetPageIndex) != null ? o : !t.options.manualPagination) {
        if (a) return;
        a = !0, t._queue(() => {
          t.resetPageIndex(), a = !1;
        });
      }
    }, t.setPagination = (o) => {
      const c = (f) => hr(o, f);
      return t.options.onPaginationChange == null ? void 0 : t.options.onPaginationChange(c);
    }, t.resetPagination = (o) => {
      var c;
      t.setPagination(o ? ap() : (c = t.initialState.pagination) != null ? c : ap());
    }, t.setPageIndex = (o) => {
      t.setPagination((c) => {
        let f = hr(o, c.pageIndex);
        const p = typeof t.options.pageCount > "u" || t.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : t.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, p)), {
          ...c,
          pageIndex: f
        };
      });
    }, t.resetPageIndex = (o) => {
      var c, f;
      t.setPageIndex(o ? Np : (c = (f = t.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? c : Np);
    }, t.resetPageSize = (o) => {
      var c, f;
      t.setPageSize(o ? Ip : (c = (f = t.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? c : Ip);
    }, t.setPageSize = (o) => {
      t.setPagination((c) => {
        const f = Math.max(1, hr(o, c.pageSize)), p = c.pageSize * c.pageIndex, g = Math.floor(p / f);
        return {
          ...c,
          pageIndex: g,
          pageSize: f
        };
      });
    }, t.setPageCount = (o) => t.setPagination((c) => {
      var f;
      let p = hr(o, (f = t.options.pageCount) != null ? f : -1);
      return typeof p == "number" && (p = Math.max(-1, p)), {
        ...c,
        pageCount: p
      };
    }), t.getPageOptions = je(() => [t.getPageCount()], (o) => {
      let c = [];
      return o && o > 0 && (c = [...new Array(o)].fill(null).map((f, p) => p)), c;
    }, Re(t.options, "debugTable")), t.getCanPreviousPage = () => t.getState().pagination.pageIndex > 0, t.getCanNextPage = () => {
      const {
        pageIndex: o
      } = t.getState().pagination, c = t.getPageCount();
      return c === -1 ? !0 : c === 0 ? !1 : o < c - 1;
    }, t.previousPage = () => t.setPageIndex((o) => o - 1), t.nextPage = () => t.setPageIndex((o) => o + 1), t.firstPage = () => t.setPageIndex(0), t.lastPage = () => t.setPageIndex(t.getPageCount() - 1), t.getPrePaginationRowModel = () => t.getExpandedRowModel(), t.getPaginationRowModel = () => (!t._getPaginationRowModel && t.options.getPaginationRowModel && (t._getPaginationRowModel = t.options.getPaginationRowModel(t)), t.options.manualPagination || !t._getPaginationRowModel ? t.getPrePaginationRowModel() : t._getPaginationRowModel()), t.getPageCount = () => {
      var o;
      return (o = t.options.pageCount) != null ? o : Math.ceil(t.getRowCount() / t.getState().pagination.pageSize);
    }, t.getRowCount = () => {
      var o;
      return (o = t.options.rowCount) != null ? o : t.getPrePaginationRowModel().rows.length;
    };
  }
}, lp = () => ({
  top: [],
  bottom: []
}), lT = {
  getInitialState: (t) => ({
    rowPinning: lp(),
    ...t
  }),
  getDefaultOptions: (t) => ({
    onRowPinningChange: Sn("rowPinning", t)
  }),
  createRow: (t, r) => {
    t.pin = (a, o, c) => {
      const f = o ? t.getLeafRows().map((h) => {
        let {
          id: m
        } = h;
        return m;
      }) : [], p = c ? t.getParentRows().map((h) => {
        let {
          id: m
        } = h;
        return m;
      }) : [], g = /* @__PURE__ */ new Set([...p, t.id, ...f]);
      r.setRowPinning((h) => {
        var m, y;
        if (a === "bottom") {
          var x, w;
          return {
            top: ((x = h == null ? void 0 : h.top) != null ? x : []).filter((C) => !(g != null && g.has(C))),
            bottom: [...((w = h == null ? void 0 : h.bottom) != null ? w : []).filter((C) => !(g != null && g.has(C))), ...Array.from(g)]
          };
        }
        if (a === "top") {
          var b, R;
          return {
            top: [...((b = h == null ? void 0 : h.top) != null ? b : []).filter((C) => !(g != null && g.has(C))), ...Array.from(g)],
            bottom: ((R = h == null ? void 0 : h.bottom) != null ? R : []).filter((C) => !(g != null && g.has(C)))
          };
        }
        return {
          top: ((m = h == null ? void 0 : h.top) != null ? m : []).filter((C) => !(g != null && g.has(C))),
          bottom: ((y = h == null ? void 0 : h.bottom) != null ? y : []).filter((C) => !(g != null && g.has(C)))
        };
      });
    }, t.getCanPin = () => {
      var a;
      const {
        enableRowPinning: o,
        enablePinning: c
      } = r.options;
      return typeof o == "function" ? o(t) : (a = o ?? c) != null ? a : !0;
    }, t.getIsPinned = () => {
      const a = [t.id], {
        top: o,
        bottom: c
      } = r.getState().rowPinning, f = a.some((g) => o == null ? void 0 : o.includes(g)), p = a.some((g) => c == null ? void 0 : c.includes(g));
      return f ? "top" : p ? "bottom" : !1;
    }, t.getPinnedIndex = () => {
      var a, o;
      const c = t.getIsPinned();
      if (!c) return -1;
      const f = (a = c === "top" ? r.getTopRows() : r.getBottomRows()) == null ? void 0 : a.map((p) => {
        let {
          id: g
        } = p;
        return g;
      });
      return (o = f == null ? void 0 : f.indexOf(t.id)) != null ? o : -1;
    };
  },
  createTable: (t) => {
    t.setRowPinning = (r) => t.options.onRowPinningChange == null ? void 0 : t.options.onRowPinningChange(r), t.resetRowPinning = (r) => {
      var a, o;
      return t.setRowPinning(r ? lp() : (a = (o = t.initialState) == null ? void 0 : o.rowPinning) != null ? a : lp());
    }, t.getIsSomeRowsPinned = (r) => {
      var a;
      const o = t.getState().rowPinning;
      if (!r) {
        var c, f;
        return !!((c = o.top) != null && c.length || (f = o.bottom) != null && f.length);
      }
      return !!((a = o[r]) != null && a.length);
    }, t._getPinnedRows = (r, a, o) => {
      var c;
      return ((c = t.options.keepPinnedRows) == null || c ? (
        //get all rows that are pinned even if they would not be otherwise visible
        //account for expanded parent rows, but not pagination or filtering
        (a ?? []).map((p) => {
          const g = t.getRow(p, !0);
          return g.getIsAllParentsExpanded() ? g : null;
        })
      ) : (
        //else get only visible rows that are pinned
        (a ?? []).map((p) => r.find((g) => g.id === p))
      )).filter(Boolean).map((p) => ({
        ...p,
        position: o
      }));
    }, t.getTopRows = je(() => [t.getRowModel().rows, t.getState().rowPinning.top], (r, a) => t._getPinnedRows(r, a, "top"), Re(t.options, "debugRows")), t.getBottomRows = je(() => [t.getRowModel().rows, t.getState().rowPinning.bottom], (r, a) => t._getPinnedRows(r, a, "bottom"), Re(t.options, "debugRows")), t.getCenterRows = je(() => [t.getRowModel().rows, t.getState().rowPinning.top, t.getState().rowPinning.bottom], (r, a, o) => {
      const c = /* @__PURE__ */ new Set([...a ?? [], ...o ?? []]);
      return r.filter((f) => !c.has(f.id));
    }, Re(t.options, "debugRows"));
  }
}, oT = {
  getInitialState: (t) => ({
    rowSelection: {},
    ...t
  }),
  getDefaultOptions: (t) => ({
    onRowSelectionChange: Sn("rowSelection", t),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (t) => {
    t.setRowSelection = (r) => t.options.onRowSelectionChange == null ? void 0 : t.options.onRowSelectionChange(r), t.resetRowSelection = (r) => {
      var a;
      return t.setRowSelection(r ? {} : (a = t.initialState.rowSelection) != null ? a : {});
    }, t.toggleAllRowsSelected = (r) => {
      t.setRowSelection((a) => {
        r = typeof r < "u" ? r : !t.getIsAllRowsSelected();
        const o = {
          ...a
        }, c = t.getPreGroupedRowModel().flatRows;
        return r ? c.forEach((f) => {
          f.getCanSelect() && (o[f.id] = !0);
        }) : c.forEach((f) => {
          delete o[f.id];
        }), o;
      });
    }, t.toggleAllPageRowsSelected = (r) => t.setRowSelection((a) => {
      const o = typeof r < "u" ? r : !t.getIsAllPageRowsSelected(), c = {
        ...a
      };
      return t.getRowModel().rows.forEach((f) => {
        Mp(c, f.id, o, !0, t);
      }), c;
    }), t.getPreSelectedRowModel = () => t.getCoreRowModel(), t.getSelectedRowModel = je(() => [t.getState().rowSelection, t.getCoreRowModel()], (r, a) => Object.keys(r).length ? op(t, a) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Re(t.options, "debugTable")), t.getFilteredSelectedRowModel = je(() => [t.getState().rowSelection, t.getFilteredRowModel()], (r, a) => Object.keys(r).length ? op(t, a) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Re(t.options, "debugTable")), t.getGroupedSelectedRowModel = je(() => [t.getState().rowSelection, t.getSortedRowModel()], (r, a) => Object.keys(r).length ? op(t, a) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Re(t.options, "debugTable")), t.getIsAllRowsSelected = () => {
      const r = t.getFilteredRowModel().flatRows, {
        rowSelection: a
      } = t.getState();
      let o = !!(r.length && Object.keys(a).length);
      return o && r.some((c) => c.getCanSelect() && !a[c.id]) && (o = !1), o;
    }, t.getIsAllPageRowsSelected = () => {
      const r = t.getPaginationRowModel().flatRows.filter((c) => c.getCanSelect()), {
        rowSelection: a
      } = t.getState();
      let o = !!r.length;
      return o && r.some((c) => !a[c.id]) && (o = !1), o;
    }, t.getIsSomeRowsSelected = () => {
      var r;
      const a = Object.keys((r = t.getState().rowSelection) != null ? r : {}).length;
      return a > 0 && a < t.getFilteredRowModel().flatRows.length;
    }, t.getIsSomePageRowsSelected = () => {
      const r = t.getPaginationRowModel().flatRows;
      return t.getIsAllPageRowsSelected() ? !1 : r.filter((a) => a.getCanSelect()).some((a) => a.getIsSelected() || a.getIsSomeSelected());
    }, t.getToggleAllRowsSelectedHandler = () => (r) => {
      t.toggleAllRowsSelected(r.target.checked);
    }, t.getToggleAllPageRowsSelectedHandler = () => (r) => {
      t.toggleAllPageRowsSelected(r.target.checked);
    };
  },
  createRow: (t, r) => {
    t.toggleSelected = (a, o) => {
      const c = t.getIsSelected();
      r.setRowSelection((f) => {
        var p;
        if (a = typeof a < "u" ? a : !c, t.getCanSelect() && c === a)
          return f;
        const g = {
          ...f
        };
        return Mp(g, t.id, a, (p = o == null ? void 0 : o.selectChildren) != null ? p : !0, r), g;
      });
    }, t.getIsSelected = () => {
      const {
        rowSelection: a
      } = r.getState();
      return jg(t, a);
    }, t.getIsSomeSelected = () => {
      const {
        rowSelection: a
      } = r.getState();
      return zp(t, a) === "some";
    }, t.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: a
      } = r.getState();
      return zp(t, a) === "all";
    }, t.getCanSelect = () => {
      var a;
      return typeof r.options.enableRowSelection == "function" ? r.options.enableRowSelection(t) : (a = r.options.enableRowSelection) != null ? a : !0;
    }, t.getCanSelectSubRows = () => {
      var a;
      return typeof r.options.enableSubRowSelection == "function" ? r.options.enableSubRowSelection(t) : (a = r.options.enableSubRowSelection) != null ? a : !0;
    }, t.getCanMultiSelect = () => {
      var a;
      return typeof r.options.enableMultiRowSelection == "function" ? r.options.enableMultiRowSelection(t) : (a = r.options.enableMultiRowSelection) != null ? a : !0;
    }, t.getToggleSelectedHandler = () => {
      const a = t.getCanSelect();
      return (o) => {
        var c;
        a && t.toggleSelected((c = o.target) == null ? void 0 : c.checked);
      };
    };
  }
}, Mp = (t, r, a, o, c) => {
  var f;
  const p = c.getRow(r, !0);
  a ? (p.getCanMultiSelect() || Object.keys(t).forEach((g) => delete t[g]), p.getCanSelect() && (t[r] = !0)) : delete t[r], o && (f = p.subRows) != null && f.length && p.getCanSelectSubRows() && p.subRows.forEach((g) => Mp(t, g.id, a, o, c));
};
function op(t, r) {
  const a = t.getState().rowSelection, o = [], c = {}, f = function(p, g) {
    return p.map((h) => {
      var m;
      const y = jg(h, a);
      if (y && (o.push(h), c[h.id] = h), (m = h.subRows) != null && m.length && (h = {
        ...h,
        subRows: f(h.subRows)
      }), y)
        return h;
    }).filter(Boolean);
  };
  return {
    rows: f(r.rows),
    flatRows: o,
    rowsById: c
  };
}
function jg(t, r) {
  var a;
  return (a = r[t.id]) != null ? a : !1;
}
function zp(t, r, a) {
  var o;
  if (!((o = t.subRows) != null && o.length)) return !1;
  let c = !0, f = !1;
  return t.subRows.forEach((p) => {
    if (!(f && !c) && (p.getCanSelect() && (jg(p, r) ? f = !0 : c = !1), p.subRows && p.subRows.length)) {
      const g = zp(p, r);
      g === "all" ? f = !0 : (g === "some" && (f = !0), c = !1);
    }
  }), c ? "all" : f ? "some" : !1;
}
const kp = /([0-9]+)/gm, sT = (t, r, a) => kS(wr(t.getValue(a)).toLowerCase(), wr(r.getValue(a)).toLowerCase()), cT = (t, r, a) => kS(wr(t.getValue(a)), wr(r.getValue(a))), uT = (t, r, a) => Rg(wr(t.getValue(a)).toLowerCase(), wr(r.getValue(a)).toLowerCase()), dT = (t, r, a) => Rg(wr(t.getValue(a)), wr(r.getValue(a))), fT = (t, r, a) => {
  const o = t.getValue(a), c = r.getValue(a);
  return o > c ? 1 : o < c ? -1 : 0;
}, pT = (t, r, a) => Rg(t.getValue(a), r.getValue(a));
function Rg(t, r) {
  return t === r ? 0 : t > r ? 1 : -1;
}
function wr(t) {
  return typeof t == "number" ? isNaN(t) || t === 1 / 0 || t === -1 / 0 ? "" : String(t) : typeof t == "string" ? t : "";
}
function kS(t, r) {
  const a = t.split(kp).filter(Boolean), o = r.split(kp).filter(Boolean);
  for (; a.length && o.length; ) {
    const c = a.shift(), f = o.shift(), p = parseInt(c, 10), g = parseInt(f, 10), h = [p, g].sort();
    if (isNaN(h[0])) {
      if (c > f)
        return 1;
      if (f > c)
        return -1;
      continue;
    }
    if (isNaN(h[1]))
      return isNaN(p) ? -1 : 1;
    if (p > g)
      return 1;
    if (g > p)
      return -1;
  }
  return a.length - o.length;
}
const ho = {
  alphanumeric: sT,
  alphanumericCaseSensitive: cT,
  text: uT,
  textCaseSensitive: dT,
  datetime: fT,
  basic: pT
}, gT = {
  getInitialState: (t) => ({
    sorting: [],
    ...t
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (t) => ({
    onSortingChange: Sn("sorting", t),
    isMultiSortEvent: (r) => r.shiftKey
  }),
  createColumn: (t, r) => {
    t.getAutoSortingFn = () => {
      const a = r.getFilteredRowModel().flatRows.slice(10);
      let o = !1;
      for (const c of a) {
        const f = c == null ? void 0 : c.getValue(t.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return ho.datetime;
        if (typeof f == "string" && (o = !0, f.split(kp).length > 1))
          return ho.alphanumeric;
      }
      return o ? ho.text : ho.basic;
    }, t.getAutoSortDir = () => {
      const a = r.getFilteredRowModel().flatRows[0];
      return typeof (a == null ? void 0 : a.getValue(t.id)) == "string" ? "asc" : "desc";
    }, t.getSortingFn = () => {
      var a, o;
      if (!t)
        throw new Error();
      return iu(t.columnDef.sortingFn) ? t.columnDef.sortingFn : t.columnDef.sortingFn === "auto" ? t.getAutoSortingFn() : (a = (o = r.options.sortingFns) == null ? void 0 : o[t.columnDef.sortingFn]) != null ? a : ho[t.columnDef.sortingFn];
    }, t.toggleSorting = (a, o) => {
      const c = t.getNextSortingOrder(), f = typeof a < "u" && a !== null;
      r.setSorting((p) => {
        const g = p == null ? void 0 : p.find((b) => b.id === t.id), h = p == null ? void 0 : p.findIndex((b) => b.id === t.id);
        let m = [], y, x = f ? a : c === "desc";
        if (p != null && p.length && t.getCanMultiSort() && o ? g ? y = "toggle" : y = "add" : p != null && p.length && h !== p.length - 1 ? y = "replace" : g ? y = "toggle" : y = "replace", y === "toggle" && (f || c || (y = "remove")), y === "add") {
          var w;
          m = [...p, {
            id: t.id,
            desc: x
          }], m.splice(0, m.length - ((w = r.options.maxMultiSortColCount) != null ? w : Number.MAX_SAFE_INTEGER));
        } else y === "toggle" ? m = p.map((b) => b.id === t.id ? {
          ...b,
          desc: x
        } : b) : y === "remove" ? m = p.filter((b) => b.id !== t.id) : m = [{
          id: t.id,
          desc: x
        }];
        return m;
      });
    }, t.getFirstSortDir = () => {
      var a, o;
      return ((a = (o = t.columnDef.sortDescFirst) != null ? o : r.options.sortDescFirst) != null ? a : t.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, t.getNextSortingOrder = (a) => {
      var o, c;
      const f = t.getFirstSortDir(), p = t.getIsSorted();
      return p ? p !== f && ((o = r.options.enableSortingRemoval) == null || o) && // If enableSortRemove, enable in general
      (!(a && (c = r.options.enableMultiRemove) != null) || c) ? !1 : p === "desc" ? "asc" : "desc" : f;
    }, t.getCanSort = () => {
      var a, o;
      return ((a = t.columnDef.enableSorting) != null ? a : !0) && ((o = r.options.enableSorting) != null ? o : !0) && !!t.accessorFn;
    }, t.getCanMultiSort = () => {
      var a, o;
      return (a = (o = t.columnDef.enableMultiSort) != null ? o : r.options.enableMultiSort) != null ? a : !!t.accessorFn;
    }, t.getIsSorted = () => {
      var a;
      const o = (a = r.getState().sorting) == null ? void 0 : a.find((c) => c.id === t.id);
      return o ? o.desc ? "desc" : "asc" : !1;
    }, t.getSortIndex = () => {
      var a, o;
      return (a = (o = r.getState().sorting) == null ? void 0 : o.findIndex((c) => c.id === t.id)) != null ? a : -1;
    }, t.clearSorting = () => {
      r.setSorting((a) => a != null && a.length ? a.filter((o) => o.id !== t.id) : []);
    }, t.getToggleSortingHandler = () => {
      const a = t.getCanSort();
      return (o) => {
        a && (o.persist == null || o.persist(), t.toggleSorting == null || t.toggleSorting(void 0, t.getCanMultiSort() ? r.options.isMultiSortEvent == null ? void 0 : r.options.isMultiSortEvent(o) : !1));
      };
    };
  },
  createTable: (t) => {
    t.setSorting = (r) => t.options.onSortingChange == null ? void 0 : t.options.onSortingChange(r), t.resetSorting = (r) => {
      var a, o;
      t.setSorting(r ? [] : (a = (o = t.initialState) == null ? void 0 : o.sorting) != null ? a : []);
    }, t.getPreSortedRowModel = () => t.getGroupedRowModel(), t.getSortedRowModel = () => (!t._getSortedRowModel && t.options.getSortedRowModel && (t._getSortedRowModel = t.options.getSortedRowModel(t)), t.options.manualSorting || !t._getSortedRowModel ? t.getPreSortedRowModel() : t._getSortedRowModel());
  }
}, mT = [
  zA,
  tT,
  QA,
  ZA,
  BA,
  HA,
  nT,
  //depends on ColumnFaceting
  iT,
  //depends on ColumnFiltering
  gT,
  XA,
  //depends on RowSorting
  rT,
  aT,
  lT,
  oT,
  WA
];
function hT(t) {
  var r, a;
  const o = [...mT, ...(r = t._features) != null ? r : []];
  let c = {
    _features: o
  };
  const f = c._features.reduce((w, b) => Object.assign(w, b.getDefaultOptions == null ? void 0 : b.getDefaultOptions(c)), {}), p = (w) => c.options.mergeOptions ? c.options.mergeOptions(f, w) : {
    ...f,
    ...w
  };
  let h = {
    ...{},
    ...(a = t.initialState) != null ? a : {}
  };
  c._features.forEach((w) => {
    var b;
    h = (b = w.getInitialState == null ? void 0 : w.getInitialState(h)) != null ? b : h;
  });
  const m = [];
  let y = !1;
  const x = {
    _features: o,
    options: {
      ...f,
      ...t
    },
    initialState: h,
    _queue: (w) => {
      m.push(w), y || (y = !0, Promise.resolve().then(() => {
        for (; m.length; )
          m.shift()();
        y = !1;
      }).catch((b) => setTimeout(() => {
        throw b;
      })));
    },
    reset: () => {
      c.setState(c.initialState);
    },
    setOptions: (w) => {
      const b = hr(w, c.options);
      c.options = p(b);
    },
    getState: () => c.options.state,
    setState: (w) => {
      c.options.onStateChange == null || c.options.onStateChange(w);
    },
    _getRowId: (w, b, R) => {
      var C;
      return (C = c.options.getRowId == null ? void 0 : c.options.getRowId(w, b, R)) != null ? C : `${R ? [R.id, b].join(".") : b}`;
    },
    getCoreRowModel: () => (c._getCoreRowModel || (c._getCoreRowModel = c.options.getCoreRowModel(c)), c._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => c.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (w, b) => {
      let R = (b ? c.getPrePaginationRowModel() : c.getRowModel()).rowsById[w];
      if (!R && (R = c.getCoreRowModel().rowsById[w], !R))
        throw new Error();
      return R;
    },
    _getDefaultColumnDef: je(() => [c.options.defaultColumn], (w) => {
      var b;
      return w = (b = w) != null ? b : {}, {
        header: (R) => {
          const C = R.header.column.columnDef;
          return C.accessorKey ? C.accessorKey : C.accessorFn ? C.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (R) => {
          var C, j;
          return (C = (j = R.renderValue()) == null || j.toString == null ? void 0 : j.toString()) != null ? C : null;
        },
        ...c._features.reduce((R, C) => Object.assign(R, C.getDefaultColumnDef == null ? void 0 : C.getDefaultColumnDef()), {}),
        ...w
      };
    }, Re(t, "debugColumns")),
    _getColumnDefs: () => c.options.columns,
    getAllColumns: je(() => [c._getColumnDefs()], (w) => {
      const b = function(R, C, j) {
        return j === void 0 && (j = 0), R.map((D) => {
          const _ = MA(c, D, j, C), T = D;
          return _.columns = T.columns ? b(T.columns, _, j + 1) : [], _;
        });
      };
      return b(w);
    }, Re(t, "debugColumns")),
    getAllFlatColumns: je(() => [c.getAllColumns()], (w) => w.flatMap((b) => b.getFlatColumns()), Re(t, "debugColumns")),
    _getAllFlatColumnsById: je(() => [c.getAllFlatColumns()], (w) => w.reduce((b, R) => (b[R.id] = R, b), {}), Re(t, "debugColumns")),
    getAllLeafColumns: je(() => [c.getAllColumns(), c._getOrderColumnsFn()], (w, b) => {
      let R = w.flatMap((C) => C.getLeafColumns());
      return b(R);
    }, Re(t, "debugColumns")),
    getColumn: (w) => c._getAllFlatColumnsById()[w]
  };
  Object.assign(c, x);
  for (let w = 0; w < c._features.length; w++) {
    const b = c._features[w];
    b == null || b.createTable == null || b.createTable(c);
  }
  return c;
}
function ml() {
  return (t) => je(() => [t.options.data], (r) => {
    const a = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, o = function(c, f, p) {
      f === void 0 && (f = 0);
      const g = [];
      for (let m = 0; m < c.length; m++) {
        const y = kA(t, t._getRowId(c[m], m, p), c[m], m, f, void 0, p == null ? void 0 : p.id);
        if (a.flatRows.push(y), a.rowsById[y.id] = y, g.push(y), t.options.getSubRows) {
          var h;
          y.originalSubRows = t.options.getSubRows(c[m], m), (h = y.originalSubRows) != null && h.length && (y.subRows = o(y.originalSubRows, f + 1, y));
        }
      }
      return g;
    };
    return a.rows = o(r), a;
  }, Re(t.options, "debugTable", "getRowModel", () => t._autoResetPageIndex()));
}
/**
   * react-table
   *
   * Copyright (c) TanStack
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE.md file in the root directory of this source tree.
   *
   * @license MIT
   */
function kn(t, r) {
  return t ? vT(t) ? /* @__PURE__ */ S.createElement(t, r) : t : null;
}
function vT(t) {
  return xT(t) || typeof t == "function" || yT(t);
}
function xT(t) {
  return typeof t == "function" && (() => {
    const r = Object.getPrototypeOf(t);
    return r.prototype && r.prototype.isReactComponent;
  })();
}
function yT(t) {
  return typeof t == "object" && typeof t.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(t.$$typeof.description);
}
function hl(t) {
  const r = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...t
  }, [a] = S.useState(() => ({
    current: hT(r)
  })), [o, c] = S.useState(() => a.current.initialState);
  return a.current.setOptions((f) => ({
    ...f,
    ...t,
    state: {
      ...o,
      ...t.state
    },
    // Similarly, we'll maintain both our internal state and any user-provided
    // state.
    onStateChange: (p) => {
      c(p), t.onStateChange == null || t.onStateChange(p);
    }
  })), a.current;
}
const bT = {
  manageGit: "Manage connection",
  gitEdit: "Edit connection",
  gitDelete: "Delete connection",
  gitDisable: "Disable connection",
  gitEnable: "Enable connection",
  gitTest: "Test connection",
  gitTestOK: "Authenticated and read the repository list.",
  gitHostOK: "HTTPS host responded.",
  gitUpdated: "Connection updated.",
  gitRemoved: "Connection deleted.",
  gitImpact: "Affected repositories and environments",
  gitConfirm: "Confirm changes",
  gitDeleteNote: "Deletion disables all listed bindings and reserves the connection ID. Environments and secrets are kept.",
  gitDisableNote: "New Git requests will be denied until re-enabled.",
  gitOAuth: "Use GitHub OAuth (repo includes private repository read/write). Sync after creation.",
  gitOAuthCancelled: "GitHub sign-in cancelled or popup blocked. Try again.",
  gitOAuthFailed: "GitHub sign-in failed. Check the GitHub app and tenant secret permissions.",
  gitOAuthRevoke: "Revoke this app for your account on GitHub, then test the connection again",
  gitEditNote: "Enter a new token for this host. All listed bindings will use the new credentials.",
  gitConflict: "Connection or dependencies changed. Refresh the list and review again.",
  gitToken: "New access token",
  gitEditFailed: "Token or upstream verification failed. Check the host and credentials.",
  gitNone: "No affected resources",
  eyebrow: "Code operations",
  title: "Resources",
  description: "Manage runtimes and image templates.",
  refresh: "Refresh",
  imageTemplates: "Image templates",
  runtimes: "Runtimes",
  workspaces: "Workspaces",
  tenantBoundary: "Organization boundary",
  tenantBoundaryDescription: "Only resources authorized for your current organization are returned. Tenant identity never comes from this page.",
  runtimeFilters: "Runtime filters",
  workspaceFilters: "Workspace filters",
  state: "State",
  driver: "Driver",
  userId: "User ID",
  executionProfile: "Execution profile",
  allStates: "All states",
  allDrivers: "All drivers",
  filterUserPlaceholder: "Exact user ID",
  filterProfilePlaceholder: "Exact profile",
  applyFilters: "Apply filters",
  clearFilters: "Clear",
  invalidFilter: "Use an exact ID containing only letters, numbers, dot, underscore, colon, or hyphen.",
  sortBy: "Sort by",
  direction: "Direction",
  updated: "Updated",
  created: "Created",
  ascending: "Ascending",
  descending: "Descending",
  runtimeId: "Runtime ID",
  workspaceId: "Workspace ID",
  status: "Status",
  resources: "Resources",
  runtime: "Runtime",
  profile: "Profile",
  path: "Relative path",
  details: "Details",
  runtimeDetails: "Runtime details",
  runtimeDetailsDescription: "Read-only launch, health, capacity, and policy facts. Internal endpoints and credentials are never exposed.",
  workspaceDetails: "Workspace details",
  workspaceDetailsDescription: "Read-only workspace identity and lifecycle facts. This view does not provide file or terminal access.",
  relatedWorkspaces: "Related workspaces",
  relatedSummary: "Showing {shown} of {total}",
  noRelatedWorkspaces: "No workspaces are bound to this runtime.",
  relatedWorkspacesFailed: "Related workspaces could not be loaded.",
  close: "Close",
  identity: "Identity",
  health: "Health",
  capacity: "Capacity",
  launchFacts: "Immutable launch facts",
  imageReference: "Image reference",
  imageDigest: "Image digest",
  nodeId: "Node ID",
  notApplicable: "Not applicable",
  notReported: "Not reported",
  observed: "Last observed",
  securityProfile: "Security profile revision",
  networkPolicy: "Network policy revision",
  fencingRevision: "Fencing revision",
  cpu: "CPU",
  memory: "Memory",
  volume: "Volume",
  pidLimit: "PID limit",
  idleTimeout: "Idle timeout",
  readOnlyRoot: "Read-only root filesystem",
  yes: "Yes",
  no: "No",
  loadingRuntimes: "Loading runtimes…",
  loadingWorkspaces: "Loading workspaces…",
  emptyRuntimes: "No runtimes match your filters.",
  emptyWorkspaces: "No workspaces match your filters.",
  loadFailed: "Resources could not be loaded.",
  forbidden: "You do not have organization-wide permission to view these resources.",
  rateLimited: "Too many requests. Wait briefly and try again.",
  retry: "Retry",
  stale: "Showing the last successful result. Refresh to verify current state.",
  pageSummary: "{start}–{end} of {total}",
  pageNumber: "Page {page} of {pages}",
  previous: "Previous",
  next: "Next",
  rowsPerPage: "Rows per page",
  openDetails: "Open details for {id}",
  pending: "Pending",
  starting: "Starting",
  sleeping: "Sleeping",
  ready: "Ready",
  provisioning: "Provisioning",
  stopping: "Stopping",
  stopped: "Stopped",
  failed: "Failed",
  active: "Active",
  deleting: "Deleting",
  local_docker: "Local Docker",
  remote_docker: "Remote Docker",
  kubernetes: "Kubernetes",
  toolPolicyEyebrow: "Tool governance",
  toolPolicyTitle: "Tool policy",
  toolPolicyDescription: "Review the default tool action and exceptions.",
  editPolicy: "Edit policy",
  minimumRiskBoundary: "Runtime minimum-risk boundary",
  minimumRiskBoundaryDescription: "Deny always wins. High-risk, unknown, and external-agent actions still require approval even when a rule says Allow.",
  policySaved: "Tool policy saved. New requests use the new revision immediately.",
  loadingToolPolicy: "Loading the effective Tool Policy…",
  effectivePolicy: "Effective Tool Policy",
  defaultAction: "Default action",
  defaultActionHelp: "Applied only when no rule matches. Allow is intentionally unavailable as a default.",
  ruleCount: "Rules",
  updatedBy: "Updated by",
  revision: "Revision",
  rules: "Policy rules",
  rulePrecedence: "Rules are evaluated as a set, not top to bottom: Deny wins, then Require approval, then Allow.",
  ruleTotal: "{total} rules",
  ruleId: "Rule ID",
  origin: "Origin",
  capability: "Capability",
  providerScope: "Provider scope",
  policyAction: "Action",
  allProviders: "All providers",
  emptyRules: "No custom rules. The default action applies to every Tool request.",
  openRuleDetails: "Open details for rule {id}",
  editPolicyTitle: "Edit Tool Policy",
  editPolicyDescription: "Changes take effect immediately for new Tool requests and are protected by revision and idempotency checks.",
  ruleEditorHelp: "Match only low-sensitivity origin, capability, and provider facts. Rule order does not change precedence.",
  addRule: "Add rule",
  noCustomRules: "No custom rules. Add one only when the default action is too broad.",
  minimumRiskWarning: "Allow cannot bypass Runtime minimum-risk enforcement. High, critical, unknown, and external-agent actions are upgraded to Require approval.",
  invalidPolicyForm: "Use unique IDs containing only letters, numbers, dot, underscore, colon, or hyphen, and complete every rule.",
  savingPolicy: "Saving…",
  savePolicy: "Save policy",
  cancel: "Cancel",
  policyConflict: "This policy changed after you opened it. Reload the current revision before editing again.",
  policyForbidden: "You do not have permission to manage this organization's Tool Policy.",
  savePolicyFailed: "The Tool Policy could not be saved.",
  loadPolicyFailed: "The effective Tool Policy could not be loaded.",
  reloadPolicy: "Reload policy",
  providerScopeHelp: "Optional exact provider ID. Leave blank to match all providers.",
  ruleNumber: "Rule {number}",
  removeRule: "Remove rule {id}",
  remove: "Remove",
  ruleDetails: "Rule details",
  matchingFacts: "Matching facts",
  ruleDetailWarning: "This view never contains prompts, arguments, Tool output, credentials, or tenant identifiers.",
  allow: "Allow",
  deny: "Deny",
  require_approval: "Require approval",
  external_coding_agent: "External coding agent",
  runtime_tool: "Runtime tool",
  workspace_read: "Workspace read",
  workspace_change: "Workspace change",
  process_execution: "Process execution",
  network_access: "Network access",
  integration_call: "Integration call",
  external_agent_action: "External agent action",
  unknown: "Unknown capability",
  repositoryEyebrow: "Repository access",
  repositoryTitle: "Repositories",
  repositoryDescription: "Manage Git connections, repository bindings and access.",
  repositoryBoundary: "Credential-safe tenant boundary",
  repositoryBoundaryDescription: "Tenant identity comes from the authenticated session. Lists never return Secret or Grant references.",
  connections: "Connections",
  bindings: "Bindings",
  connectionCreated: "Git connection created. The list now shows only its low-sensitivity facts.",
  bindingCreated: "Repository binding created. The list has been refreshed.",
  connectionFilters: "Connection filters",
  bindingFilters: "Binding filters",
  provider: "Provider",
  github: "GitHub",
  gitlab: "GitLab",
  gitea: "Gitea",
  public: "Public Git",
  allStatuses: "All statuses",
  enabled: "Enabled",
  disabled: "Disabled",
  newConnection: "New connection",
  newBinding: "New binding",
  connectionId: "Connection ID",
  exactConnectionId: "Exact connection ID",
  access: "Access",
  allAccessModes: "All access modes",
  read_only: "Read only",
  read_write: "Read and write",
  repositoryPath: "Repository path",
  upstreamOrigin: "Upstream origin",
  credentialState: "Credential",
  credentialConfigured: "Configured",
  noCredential: "Not configured",
  defaultBranch: "Default branch",
  notSpecified: "Not specified",
  emptyConnections: "No Git connections match these filters.",
  loadingConnections: "Loading Git connections…",
  emptyBindings: "No repository bindings match these filters.",
  loadingBindings: "Loading repository bindings…",
  newConnectionTitle: "Create Git connection",
  newConnectionDescription: "Choose existing credentials or use quick setup to store a new organization secret.",
  connectionIdHelp: "Stable ID using letters, numbers, dot, underscore, colon, or hyphen.",
  upstreamOriginHelp: "Exact HTTPS origin only, with no path, query, fragment, or user information.",
  credentialSecretId: "Credential Secret ID",
  credentialGrantId: "Credential Grant ID",
  setupSecret: "Saving organization secret",
  setupGrant: "Secret saved. Issuing grant",
  setupConnection: "Secret and grant saved. Publishing connection",
  setupRetry: "Submit again to resume.",
  setupBindings: "Connection saved. Repositories bound",
  quickMode: "Quick connect",
  existingMode: "Existing secret",
  credentialMode: "Authentication",
  quickSecretPermission: "Quick setup requires permission to manage organization secrets. Select existing credentials or ask an administrator for access.",
  credentialReferenceHelp: "Enter an opaque ID issued by the Secret service, never a token or private key.",
  publicConnectionHelp: "Public repositories require no credential references.",
  enableConnection: "Enable this connection",
  enableConnectionHelp: "Enabled connections can be referenced by active repository bindings.",
  createConnection: "Create connection",
  savingRepository: "Saving…",
  newBindingTitle: "Create repository binding",
  newBindingDescription: "Bind one repository path to an approved connection and the minimum required access mode.",
  repositoryBindingId: "Binding ID",
  bindingIdHelp: "Stable ID used by Workspace configuration and audit facts.",
  bindingConnectionHelp: "Exact Connection ID from this tenant.",
  repositoryPathHelp: "Provider-relative owner/repository path, not a URL or local path.",
  repositoryPathPlaceholder: "acme/repository",
  defaultBranchHelp: "Optional branch used when the caller does not select one.",
  accessHelp: "Read only is the safe default. Select read and write only when push is required.",
  enableBinding: "Enable this binding",
  enableBindingHelp: "An enabled binding requires an enabled connection.",
  createBinding: "Create binding",
  connectionDetails: "Connection details",
  connectionDetailsDescription: "Low-sensitivity connection facts only. Credential references and values are intentionally omitted.",
  connectionFacts: "Connection facts",
  bindingDetails: "Binding details",
  bindingDetailsDescription: "Repository scope and access facts without code, tokens, or Runtime endpoints.",
  bindingFacts: "Binding facts",
  repositoryForbidden: "You do not have tenant-wide permission to view repository access.",
  repositoryLoadFailed: "Repository access could not be loaded.",
  repositoryManageForbidden: "You do not have permission to create this repository resource.",
  repositoryConflict: "This ID or repository binding already exists, or the selected connection cannot be used.",
  repositoryInvalid: "The submission failed validation. Check the platform address, connection ID, credential, and repository scope, then retry.",
  repositoryOriginInvalid: "The platform address is invalid. Enter a full address starting with https://, such as https://github.com or https://gitlab.example.com.",
  repositoryConnectionIdInvalid: "The connection ID can only contain letters, digits, dots, underscores, and hyphens, and must start with a letter or digit.",
  repositoryCreateFailed: "The repository resource could not be created.",
  infrastructureEyebrow: "Runtime connectivity",
  infrastructureTitle: "Infrastructure status",
  infrastructureDescription: "Check runtime health, node heartbeats and connectivity.",
  infrastructureBoundary: "Tenant-scoped diagnostic projection",
  infrastructureBoundaryDescription: "Rows start from this organization's Runtimes. Global Nodes, endpoints, capacity, keys, routes, and tickets are never returned.",
  loadingInfrastructure: "Loading infrastructure status…",
  emptyInfrastructure: "No Runtimes match these infrastructure filters in this organization.",
  infrastructureForbidden: "You do not have organization-wide permission to view infrastructure status.",
  infrastructureLoadFailed: "Infrastructure status could not be loaded.",
  infrastructureDetails: "Infrastructure details",
  infrastructureDetailsDescription: "Separate Runtime, heartbeat, and connection-path facts. A ready path does not prove the Runtime application is healthy.",
  nodeHeartbeat: "Node heartbeat",
  connectionPath: "Connection path",
  connectionMode: "Connection mode",
  readiness: "Readiness",
  reason: "Reason",
  waiting: "Waiting",
  unavailable: "Unavailable",
  nodeOnline: "Online",
  nodeBusy: "Busy",
  nodeSleeping: "Sleeping",
  nodeOffline: "Offline",
  nodeStale: "Stale heartbeat",
  nodeUnknown: "Not registered",
  runtimeGateway: "Runtime Gateway",
  encryptedRelay: "Encrypted relay",
  reasonReady: "Approved connection path is ready",
  reasonRuntimeNotReady: "Runtime lifecycle is not ready",
  reasonGatewayNotConfigured: "Runtime Gateway is not configured",
  reasonNodeUnregistered: "Assigned Node is not registered",
  reasonNodeStale: "Assigned Node heartbeat is stale",
  reasonNodeOffline: "Assigned Node is not online",
  reasonRelayUnsupported: "Assigned Node does not support encrypted relay",
  environmentEyebrow: "Coding configuration",
  environmentTitle: "Environments",
  environmentDescription: "Create development environments from approved blueprints and check their status.",
  environmentBoundary: "Non-secret configuration boundary",
  environmentBoundaryDescription: "Blueprints pin repository, Runtime profile, disk, and Coding Agent choices. Secrets, tokens, environment variables, Runtime IDs, and Node topology are never part of an Environment.",
  environmentCreated: "Environment created from the selected immutable Blueprint.",
  blueprintPublished: "Blueprint version published. Existing Environments remain pinned to their original version.",
  myEnvironments: "My environments",
  blueprintCatalog: "Blueprint catalog",
  environmentFilters: "Environment filters",
  search: "Search",
  environmentSearchPlaceholder: "Name or exact ID on this page",
  currentPageSearch: "Search this page",
  createEnvironment: "Create environment",
  publishBlueprint: "Publish blueprint",
  displayName: "Display name",
  environmentId: "Environment ID",
  blueprintId: "Blueprint ID",
  environment: "Environment",
  blueprint: "Blueprint",
  owner: "Owner",
  codingAgent: "Coding Agent",
  auto: "Auto",
  approve: "Approve",
  smart_approve: "Smart approve",
  emptyEnvironments: "No personal environments match these filters.",
  emptyBlueprints: "No approved Blueprint versions match these filters.",
  loadingEnvironments: "Loading environments…",
  loadingBlueprints: "Loading Blueprint catalog…",
  createEnvironmentTitle: "Create environment",
  createEnvironmentDescription: "Choose one approved Blueprint version. Repository, profile, disk, agent, and model facts are derived by Control and cannot be overridden here.",
  stableIdHelp: "Stable ID using letters, numbers, dot, underscore, colon, or hyphen.",
  blueprintSelectionHelp: "The exact Blueprint version stays pinned for every Workspace using this Environment.",
  selectBlueprint: "Select a Blueprint version",
  noActiveBlueprint: "No active Blueprint is available. Ask a Blueprint administrator to publish one first.",
  savingEnvironment: "Saving…",
  publishBlueprintTitle: "Publish immutable Blueprint",
  publishBlueprintDescription: "Publish a non-secret configuration version. The server validates the Repository Binding, Runtime profile, disk limit, and Coding Agent capability.",
  blueprintIdentity: "Blueprint identity",
  version: "Version",
  immutableVersionHelp: "Versions are immutable positive integers. Publish a new version to change configuration.",
  repositoryAndRuntime: "Repository and Runtime",
  workspaceDiskGiB: "Workspace disk (GiB)",
  workspaceDisk: "Workspace disk",
  mode: "Mode",
  requestedModelId: "Requested model label",
  modelLabelHelp: "Optional non-secret label passed to the external Coding Agent. Never enter an API key or token.",
  immutableBlueprintWarning: "Publishing is permanent. Existing versions are never edited in place, and this form never accepts Secret references or executable template code.",
  environmentDetails: "Environment details",
  environmentDetailsDescription: "User ownership and immutable Blueprint reference only. Runtime, Node, Workspace, Budget, and Secret data are intentionally absent.",
  environmentFacts: "Environment facts",
  blueprintDetails: "Blueprint details",
  blueprintDetailsDescription: "Approved non-secret configuration facts. Repository credentials and platform policy internals are intentionally absent.",
  blueprintFacts: "Blueprint facts",
  environmentForbidden: "You do not have tenant-wide permission to view Environments.",
  environmentLoadFailed: "Environments could not be loaded.",
  environmentManageForbidden: "You do not have permission to create this Environment resource.",
  environmentConflict: "This ID or Blueprint version already exists, or the pinned dependency changed.",
  environmentInvalid: "Review the fields. Tenant, owner, Secret, token, Runtime, and Node values are not accepted.",
  environmentMutationFailed: "The Environment resource could not be created.",
  sessionEyebrow: "Coding support",
  sessionTitle: "Session locator",
  sessionDescription: "Find a session by session, workspace or user ID without opening messages.",
  sessionBoundary: "Identifiers and binding facts only",
  sessionBoundaryDescription: "Prompts, responses, summaries, messages, runs, tools, logs, traces, tokens, Secrets, Runtime endpoints, and Node topology are never returned.",
  sessionFilters: "Exact Session filters",
  sessionId: "Session ID",
  exactIdentifier: "Exact ID",
  sessionExactFilterHelp: "Use exact IDs or leave them blank to see recent sessions.",
  sessionFilterInvalid: "Use an exact ID with letters, numbers, dot, underscore, colon, or hyphen.",
  reset: "Reset",
  firstObserved: "First observed",
  lastObserved: "Last observed",
  loadingSessions: "Loading Session locator…",
  emptySessions: "No successfully accepted Sessions match these exact filters.",
  sessionForbidden: "You do not have tenant-wide permission to locate coding Sessions.",
  sessionLoadFailed: "Session locator could not be loaded.",
  sessionDetails: "Session locator details",
  sessionDetailsDescription: "Low-sensitivity ownership and Workspace binding only. This is not a transcript, run history, or log view.",
  sessionFacts: "Locator facts",
  secondShort: "{value}s",
  minuteShort: "{value}m",
  hourShort: "{value}h",
  actions: "Actions",
  moreActions: "More actions",
  edit: "Edit",
  useBlueprint: "Use blueprint",
  bindRepository: "Bind repo"
}, ST = {
  manageGit: "接続を管理",
  gitEdit: "接続を編集",
  gitDelete: "接続を削除",
  gitDisable: "接続を無効化",
  gitEnable: "接続を有効化",
  gitTest: "接続テスト",
  gitTestOK: "認証とリポジトリ一覧の取得に成功しました。",
  gitHostOK: "HTTPS ホストから応答がありました。",
  gitUpdated: "接続を更新しました。",
  gitRemoved: "接続を削除しました。",
  gitImpact: "影響を受けるリポジトリと環境",
  gitConfirm: "変更を確定",
  gitDeleteNote: "削除後は対象の登録が無効になり、接続 ID は再利用できません。環境とシークレットは保持されます。",
  gitDisableNote: "再度有効にするまで、新しい Git リクエストを拒否します。",
  gitOAuth: "GitHub OAuth を使用（repo は非公開リポジトリの読み書きを含む）。作成後に同期できます。",
  gitOAuthCancelled: "認可をキャンセルしたかポップアップが拒否されました。",
  gitOAuthFailed: "GitHub アプリ設定と組織の権限を確認して再認可してください。",
  gitOAuthRevoke: "GitHub でアカウントのアプリ認可を取り消し、接続を再確認",
  gitEditNote: "対象ホストの新しいトークンを入力してください。登録済みリポジトリの認証情報も更新されます。",
  gitConflict: "接続または依存関係が変わりました。一覧を更新して再確認してください。",
  gitToken: "新しいアクセストークン",
  gitEditFailed: "接続テストに失敗しました。ホストと認証情報を確認してください。",
  gitNone: "対象なし",
  eyebrow: "コード運用",
  title: "リソース",
  description: "ランタイムとイメージテンプレートを管理します。",
  refresh: "更新",
  imageTemplates: "イメージテンプレート",
  runtimes: "Runtime",
  workspaces: "Workspace",
  tenantBoundary: "組織の境界",
  tenantBoundaryDescription: "現在の組織で許可されたリソースだけを返します。このページからテナント ID は送信しません。",
  runtimeFilters: "Runtime フィルター",
  workspaceFilters: "Workspace フィルター",
  state: "状態",
  driver: "ドライバー",
  userId: "ユーザー ID",
  executionProfile: "実行プロファイル",
  allStates: "すべての状態",
  allDrivers: "すべてのドライバー",
  filterUserPlaceholder: "完全なユーザー ID",
  filterProfilePlaceholder: "完全なプロファイル",
  applyFilters: "適用",
  clearFilters: "クリア",
  invalidFilter: "完全な ID を入力してください。使用できる文字は英数字、ピリオド、アンダースコア、コロン、ハイフンです。",
  sortBy: "並び順",
  direction: "方向",
  updated: "更新日時",
  created: "作成日時",
  ascending: "昇順",
  descending: "降順",
  runtimeId: "Runtime ID",
  workspaceId: "Workspace ID",
  status: "状態",
  resources: "リソース",
  runtime: "Runtime",
  profile: "プロファイル",
  path: "相対パス",
  details: "詳細",
  runtimeDetails: "Runtime の詳細",
  runtimeDetailsDescription: "起動、状態、容量、ポリシーを読み取り専用で確認します。内部 Endpoint や認証情報は表示しません。",
  workspaceDetails: "Workspace の詳細",
  workspaceDetailsDescription: "Workspace の識別情報とライフサイクルを読み取り専用で確認します。ファイルやターミナルにはアクセスできません。",
  relatedWorkspaces: "関連 Workspace",
  relatedSummary: "{total} 件中 {shown} 件を表示",
  noRelatedWorkspaces: "この Runtime に紐づく Workspace はありません。",
  relatedWorkspacesFailed: "関連 Workspace を読み込めませんでした。",
  close: "閉じる",
  identity: "識別情報",
  health: "ヘルス",
  capacity: "容量",
  launchFacts: "変更不可の起動情報",
  imageReference: "イメージ参照",
  imageDigest: "イメージ Digest",
  nodeId: "ノード ID",
  notApplicable: "対象外",
  notReported: "未報告",
  observed: "最終観測",
  securityProfile: "セキュリティプロファイルのリビジョン",
  networkPolicy: "ネットワークポリシーのリビジョン",
  fencingRevision: "フェンシングリビジョン",
  cpu: "CPU",
  memory: "メモリ",
  volume: "ボリューム",
  pidLimit: "PID 上限",
  idleTimeout: "アイドルタイムアウト",
  readOnlyRoot: "読み取り専用ルートファイルシステム",
  yes: "はい",
  no: "いいえ",
  loadingRuntimes: "Runtime を読み込んでいます…",
  loadingWorkspaces: "Workspace を読み込んでいます…",
  emptyRuntimes: "条件に一致するランタイムがありません。",
  emptyWorkspaces: "条件に一致するワークスペースがありません。",
  loadFailed: "リソースを読み込めませんでした。",
  forbidden: "組織全体のリソースを表示する権限がありません。",
  rateLimited: "リクエストが多すぎます。しばらく待って再試行してください。",
  retry: "再試行",
  stale: "最後に成功した結果を表示しています。更新して現在の状態を確認してください。",
  pageSummary: "{start}～{end} / {total}",
  pageNumber: "{pages} ページ中 {page} ページ",
  previous: "前へ",
  next: "次へ",
  rowsPerPage: "1 ページの行数",
  openDetails: "{id} の詳細を開く",
  pending: "待機中",
  starting: "起動中",
  sleeping: "スリープ中",
  ready: "準備完了",
  provisioning: "準備中",
  stopping: "停止中",
  stopped: "停止済み",
  failed: "失敗",
  active: "有効",
  deleting: "削除中",
  local_docker: "ローカル Docker",
  remote_docker: "リモート Docker",
  kubernetes: "Kubernetes",
  toolPolicyEyebrow: "ツールガバナンス",
  toolPolicyTitle: "ツールポリシー",
  toolPolicyDescription: "ツールの既定の動作と例外ルールを確認します。",
  editPolicy: "ポリシーを編集",
  minimumRiskBoundary: "Runtime の最小リスク境界",
  minimumRiskBoundaryDescription: "拒否が常に優先されます。ルールが許可でも、高リスク、不明、外部 Agent の操作には承認が必要です。",
  policySaved: "ツールポリシーを保存しました。新しい要求には新しいリビジョンが直ちに適用されます。",
  loadingToolPolicy: "有効なツールポリシーを読み込んでいます…",
  effectivePolicy: "有効なツールポリシー",
  defaultAction: "デフォルト動作",
  defaultActionHelp: "どのルールにも一致しない場合だけ適用されます。デフォルトの許可は意図的に選択できません。",
  ruleCount: "ルール数",
  updatedBy: "更新者",
  revision: "リビジョン",
  rules: "ポリシールール",
  rulePrecedence: "ルールは上から順ではなく集合として評価されます。拒否、承認要求、許可の順に優先されます。",
  ruleTotal: "{total} 件のルール",
  ruleId: "ルール ID",
  origin: "発生元",
  capability: "機能",
  providerScope: "Provider 範囲",
  policyAction: "動作",
  allProviders: "すべての Provider",
  emptyRules: "カスタムルールはありません。すべてのツール要求にデフォルト動作が適用されます。",
  openRuleDetails: "ルール {id} の詳細を開く",
  editPolicyTitle: "ツールポリシーを編集",
  editPolicyDescription: "変更は新しいツール要求に直ちに適用され、リビジョンと冪等性の検査で上書きを防ぎます。",
  ruleEditorHelp: "低機密度の発生元、機能、Provider の事実だけを照合します。ルール順序は優先順位を変更しません。",
  addRule: "ルールを追加",
  noCustomRules: "カスタムルールはありません。デフォルト動作が広すぎる場合だけ追加してください。",
  minimumRiskWarning: "許可で Runtime の最小リスク制御を回避できません。高・重大リスク、不明、外部 Agent の操作は承認要求に引き上げられます。",
  invalidPolicyForm: "各ルールを完成し、一意の ID を使用してください。ID には英数字、ピリオド、アンダースコア、コロン、ハイフンだけを使用できます。",
  savingPolicy: "保存中…",
  savePolicy: "ポリシーを保存",
  cancel: "キャンセル",
  policyConflict: "この画面を開いた後にポリシーが変更されました。現在のリビジョンを再読み込みしてください。",
  policyForbidden: "この組織のツールポリシーを管理する権限がありません。",
  savePolicyFailed: "ツールポリシーを保存できませんでした。",
  loadPolicyFailed: "有効なツールポリシーを読み込めませんでした。",
  reloadPolicy: "再読み込み",
  providerScopeHelp: "任意の完全な Provider ID です。空欄はすべての Provider に一致します。",
  ruleNumber: "ルール {number}",
  removeRule: "ルール {id} を削除",
  remove: "削除",
  ruleDetails: "ルールの詳細",
  matchingFacts: "一致条件",
  ruleDetailWarning: "Prompt、引数、ツール出力、認証情報、テナント識別子はここには表示されません。",
  allow: "許可",
  deny: "拒否",
  require_approval: "承認が必要",
  external_coding_agent: "外部 Coding Agent",
  runtime_tool: "Runtime ツール",
  workspace_read: "Workspace の読み取り",
  workspace_change: "Workspace の変更",
  process_execution: "プロセス実行",
  network_access: "ネットワークアクセス",
  integration_call: "インテグレーション呼び出し",
  external_agent_action: "外部 Agent 操作",
  unknown: "不明な機能",
  repositoryEyebrow: "リポジトリアクセス",
  repositoryTitle: "リポジトリ",
  repositoryDescription: "Git 接続とリポジトリの割り当て、アクセス権を管理します。",
  repositoryBoundary: "認証情報を保護するテナント境界",
  repositoryBoundaryDescription: "テナント ID は認証済みセッションだけから取得し、一覧は Secret や Grant の参照を返しません。",
  connections: "接続",
  bindings: "バインド",
  connectionCreated: "Git 接続を作成しました。一覧には低機密度の情報だけを表示します。",
  bindingCreated: "リポジトリバインドを作成し、一覧を更新しました。",
  connectionFilters: "接続フィルター",
  bindingFilters: "バインドフィルター",
  provider: "Provider",
  github: "GitHub",
  gitlab: "GitLab",
  gitea: "Gitea",
  public: "公開 Git",
  allStatuses: "すべての状態",
  enabled: "有効",
  disabled: "無効",
  newConnection: "接続を追加",
  newBinding: "バインドを追加",
  connectionId: "接続 ID",
  exactConnectionId: "完全な接続 ID",
  access: "アクセス",
  allAccessModes: "すべてのアクセスモード",
  read_only: "読み取り専用",
  read_write: "読み書き",
  repositoryPath: "リポジトリパス",
  upstreamOrigin: "アップストリーム Origin",
  credentialState: "認証情報",
  credentialConfigured: "設定済み",
  noCredential: "未設定",
  defaultBranch: "デフォルトブランチ",
  notSpecified: "未指定",
  emptyConnections: "条件に一致する Git 接続はありません。",
  loadingConnections: "Git 接続を読み込んでいます…",
  emptyBindings: "条件に一致するリポジトリバインドはありません。",
  loadingBindings: "リポジトリバインドを読み込んでいます…",
  newConnectionTitle: "Git 接続を作成",
  newConnectionDescription: "既存の認証情報を選択するか、クイック設定で組織のシークレットを登録してください。",
  connectionIdHelp: "英数字、ピリオド、アンダースコア、コロン、ハイフンで構成する安定 ID です。",
  upstreamOriginHelp: "パス、Query、Fragment、ユーザー情報を含まない正確な HTTPS Origin だけを指定します。",
  credentialSecretId: "認証情報 Secret ID",
  credentialGrantId: "認証情報 Grant ID",
  setupSecret: "組織シークレットを保存中",
  setupGrant: "保存済み。認可を発行中",
  setupConnection: "認可済み。接続を公開中",
  setupRetry: "再送信して再開できます。",
  setupBindings: "接続を保存しました。リポジトリの登録状況",
  quickMode: "クイック接続",
  existingMode: "既存のシークレット",
  credentialMode: "認証方法",
  quickSecretPermission: "クイック設定には組織のシークレット管理権限が必要です。既存の認証情報を選択するか、管理者に権限を依頼してください。",
  credentialReferenceHelp: "Secret サービスが発行した不透明 ID を入力します。Token や秘密鍵は入力しないでください。",
  publicConnectionHelp: "公開リポジトリには認証情報の参照は不要です。",
  enableConnection: "この接続を有効化",
  enableConnectionHelp: "有効な接続だけをアクティブなリポジトリバインドから参照できます。",
  createConnection: "接続を作成",
  savingRepository: "保存中…",
  newBindingTitle: "リポジトリバインドを作成",
  newBindingDescription: "1 つのリポジトリパスを承認済み接続と必要最小限のアクセスモードにバインドします。",
  repositoryBindingId: "バインド ID",
  bindingIdHelp: "Workspace 設定と監査情報で使用する安定 ID です。",
  bindingConnectionHelp: "このテナント内の完全な Connection ID です。",
  repositoryPathHelp: "URL やローカルパスではなく、Provider 内の owner/repository パスです。",
  repositoryPathPlaceholder: "acme/repository",
  defaultBranchHelp: "呼び出し元がブランチを選ばない場合に使う任意のデフォルトです。",
  accessHelp: "読み取り専用が安全な既定値です。Push が必要な場合だけ読み書きを選択します。",
  enableBinding: "このバインドを有効化",
  enableBindingHelp: "有効なバインドには有効な接続が必要です。",
  createBinding: "バインドを作成",
  connectionDetails: "接続の詳細",
  connectionDetailsDescription: "低機密度の接続情報だけを表示し、認証情報の参照と値は意図的に省略します。",
  connectionFacts: "接続情報",
  bindingDetails: "バインドの詳細",
  bindingDetailsDescription: "コード、Token、Runtime Endpoint を含まないリポジトリ範囲とアクセス情報です。",
  bindingFacts: "バインド情報",
  repositoryForbidden: "テナント全体のリポジトリアクセスを表示する権限がありません。",
  repositoryLoadFailed: "リポジトリアクセスを読み込めませんでした。",
  repositoryManageForbidden: "このリポジトリリソースを作成する権限がありません。",
  repositoryConflict: "この ID またはリポジトリバインドは既に存在するか、選択した接続を使用できません。",
  repositoryInvalid: "入力内容が検証に失敗しました。プラットフォームアドレス、接続 ID、認証情報、リポジトリ範囲を確認して再試行してください。",
  repositoryOriginInvalid: "プラットフォームアドレスが無効です。https://github.com や https://gitlab.example.com のように https:// で始まる完全なアドレスを入力してください。",
  repositoryConnectionIdInvalid: "接続 ID には英字、数字、ドット、アンダースコア、ハイフンのみ使用でき、英数字で始める必要があります。",
  repositoryCreateFailed: "リポジトリリソースを作成できませんでした。",
  infrastructureEyebrow: "Runtime 接続",
  infrastructureTitle: "インフラストラクチャの状態",
  infrastructureDescription: "ランタイムの状態、ノードの応答、接続状況を確認します。",
  infrastructureBoundary: "テナント単位の診断投影",
  infrastructureBoundaryDescription: "現在の組織の Runtime から始まる情報だけを返し、グローバルノード、Endpoint、容量、鍵、ルート、Ticket は返しません。",
  loadingInfrastructure: "インフラストラクチャの状態を読み込んでいます…",
  emptyInfrastructure: "この組織には条件に一致する Runtime がありません。",
  infrastructureForbidden: "組織全体のインフラストラクチャ状態を表示する権限がありません。",
  infrastructureLoadFailed: "インフラストラクチャの状態を読み込めませんでした。",
  infrastructureDetails: "インフラストラクチャの詳細",
  infrastructureDetailsDescription: "Runtime、ハートビート、接続経路を個別に表示します。経路の準備完了は Runtime アプリケーションの正常性を保証しません。",
  nodeHeartbeat: "ノードハートビート",
  connectionPath: "接続経路",
  connectionMode: "接続モード",
  readiness: "準備状態",
  reason: "理由",
  waiting: "待機中",
  unavailable: "利用不可",
  nodeOnline: "オンライン",
  nodeBusy: "ビジー",
  nodeSleeping: "スリープ",
  nodeOffline: "オフライン",
  nodeStale: "ハートビート期限切れ",
  nodeUnknown: "未登録",
  runtimeGateway: "Runtime Gateway",
  encryptedRelay: "暗号化 Relay",
  reasonReady: "承認済み接続経路は準備完了",
  reasonRuntimeNotReady: "Runtime ライフサイクルが未準備",
  reasonGatewayNotConfigured: "Runtime Gateway が未設定",
  reasonNodeUnregistered: "割り当てノードが未登録",
  reasonNodeStale: "割り当てノードのハートビートが期限切れ",
  reasonNodeOffline: "割り当てノードがオンラインではありません",
  reasonRelayUnsupported: "割り当てノードは暗号化 Relay をサポートしていません",
  environmentEyebrow: "コーディング構成",
  environmentTitle: "環境",
  environmentDescription: "承認済みの設計図から開発環境を作成し、状態を確認します。",
  environmentBoundary: "非機密構成の境界",
  environmentBoundaryDescription: "ブループリントはリポジトリ、ランタイムプロファイル、ディスク、コーディングエージェントを固定します。シークレット、トークン、環境変数、ランタイム ID、ノードトポロジーは環境に含めません。",
  environmentCreated: "選択した不変ブループリントから環境を作成しました。",
  blueprintPublished: "ブループリントバージョンを公開しました。既存環境は元のバージョンに固定されます。",
  myEnvironments: "自分の環境",
  blueprintCatalog: "ブループリントカタログ",
  environmentFilters: "環境フィルター",
  search: "検索",
  environmentSearchPlaceholder: "このページの名前または正確な ID",
  currentPageSearch: "このページを検索",
  createEnvironment: "環境を作成",
  publishBlueprint: "ブループリントを公開",
  displayName: "表示名",
  environmentId: "環境 ID",
  blueprintId: "ブループリント ID",
  environment: "環境",
  blueprint: "ブループリント",
  owner: "所有者",
  codingAgent: "コーディングエージェント",
  auto: "自動",
  approve: "承認",
  smart_approve: "スマート承認",
  emptyEnvironments: "フィルターに一致する個人環境はありません。",
  emptyBlueprints: "フィルターに一致する承認済みブループリントはありません。",
  loadingEnvironments: "環境を読み込み中…",
  loadingBlueprints: "ブループリントカタログを読み込み中…",
  createEnvironmentTitle: "環境を作成",
  createEnvironmentDescription: "承認済みブループリントバージョンを選択します。リポジトリ、プロファイル、ディスク、エージェント、モデルは Control が導出し、ここでは上書きできません。",
  stableIdHelp: "文字、数字、ドット、アンダースコア、コロン、ハイフンを使う安定 ID。",
  blueprintSelectionHelp: "この環境を使う各ワークスペースは正確なブループリントバージョンに固定されます。",
  selectBlueprint: "ブループリントバージョンを選択",
  noActiveBlueprint: "利用可能なブループリントがありません。先に管理者へ公開を依頼してください。",
  savingEnvironment: "保存中…",
  publishBlueprintTitle: "不変ブループリントを公開",
  publishBlueprintDescription: "非機密構成バージョンを公開します。サーバーはリポジトリバインド、ランタイムプロファイル、ディスク上限、エージェント能力を検証します。",
  blueprintIdentity: "ブループリント識別情報",
  version: "バージョン",
  immutableVersionHelp: "バージョンは不変の正整数です。変更には新しいバージョンを公開します。",
  repositoryAndRuntime: "リポジトリとランタイム",
  workspaceDiskGiB: "ワークスペースディスク（GiB）",
  workspaceDisk: "ワークスペースディスク",
  mode: "モード",
  requestedModelId: "要求モデルラベル",
  modelLabelHelp: "外部エージェントへ渡す任意の非機密ラベルです。API キーやトークンは入力しないでください。",
  immutableBlueprintWarning: "公開後は変更できません。既存バージョンを上書きせず、シークレット参照や実行可能テンプレートコードも受け付けません。",
  environmentDetails: "環境の詳細",
  environmentDetailsDescription: "ユーザー所有権と不変ブループリント参照だけを表示します。ランタイム、ノード、ワークスペース、予算、シークレットは含みません。",
  environmentFacts: "環境情報",
  blueprintDetails: "ブループリントの詳細",
  blueprintDetailsDescription: "承認済み非機密構成だけを表示し、リポジトリ認証情報やプラットフォーム内部ポリシーは含みません。",
  blueprintFacts: "ブループリント情報",
  environmentForbidden: "テナント環境を表示する権限がありません。",
  environmentLoadFailed: "環境を読み込めませんでした。",
  environmentManageForbidden: "この環境リソースを作成する権限がありません。",
  environmentConflict: "この ID またはブループリントバージョンは既に存在するか、固定依存関係が変更されています。",
  environmentInvalid: "入力を確認してください。テナント、所有者、シークレット、トークン、ランタイム、ノード値は受け付けません。",
  environmentMutationFailed: "環境リソースを作成できませんでした。",
  sessionEyebrow: "コーディングサポート",
  sessionTitle: "セッション検索",
  sessionDescription: "セッション、ワークスペース、ユーザーの ID から会話内容を開かずに所有者を確認します。",
  sessionBoundary: "識別子とバインド情報のみ",
  sessionBoundaryDescription: "プロンプト、応答、要約、メッセージ、実行、ツール、ログ、トレース、トークン、シークレット、ランタイムエンドポイント、ノードトポロジーは返しません。",
  sessionFilters: "完全一致セッションフィルター",
  sessionId: "セッション ID",
  exactIdentifier: "完全一致 ID",
  sessionExactFilterHelp: "ID は完全一致で検索します。空欄で最近のセッションを表示します。",
  sessionFilterInvalid: "英数字、ピリオド、アンダースコア、コロン、ハイフンで構成された完全一致 ID を入力してください。",
  reset: "リセット",
  firstObserved: "初回観測",
  lastObserved: "最終観測",
  loadingSessions: "セッション検索を読み込み中…",
  emptySessions: "完全一致フィルターに該当する正常受付済みセッションはありません。",
  sessionForbidden: "コーディングセッションを検索するテナント全体の権限がありません。",
  sessionLoadFailed: "セッション検索を読み込めませんでした。",
  sessionDetails: "セッション検索の詳細",
  sessionDetailsDescription: "機密性の低い所有権とワークスペースバインドのみです。会話、実行履歴、ログの表示ではありません。",
  sessionFacts: "検索情報",
  secondShort: "{value} 秒",
  minuteShort: "{value} 分",
  hourShort: "{value} 時間",
  actions: "操作",
  moreActions: "その他の操作",
  edit: "編集",
  useBlueprint: "テンプレートを使用",
  bindRepository: "バインド"
}, wT = {
  manageGit: "管理连接",
  gitEdit: "编辑连接",
  gitDelete: "删除连接",
  gitDisable: "停用连接",
  gitEnable: "启用连接",
  gitTest: "测试连接",
  gitTestOK: "已验证凭据并读取仓库列表。",
  gitHostOK: "HTTPS 站点已响应。",
  gitUpdated: "连接已更新。",
  gitRemoved: "连接已删除。",
  gitImpact: "受影响的仓库与环境",
  gitConfirm: "确认更改",
  gitDeleteNote: "删除后将停用下列绑定，原连接 ID 不可复用。保留环境数据和密钥。",
  gitDisableNote: "停用后阻止新的 Git 请求，重新启用后恢复。",
  gitOAuth: "使用 GitHub OAuth（repo 权限，含私有仓库读写）。创建后可同步仓库。",
  gitOAuthCancelled: "授权已取消或弹窗被阻止，请重新授权。",
  gitOAuthFailed: "授权未完成，请检查 GitHub 应用配置和组织密钥权限后重新授权。",
  gitOAuthRevoke: "在 GitHub 撤销该应用对当前账户的全部授权，返回后请重新测连",
  gitEditNote: "请为目标站点提供新令牌，以下绑定将切换到新凭据。",
  gitConflict: "连接或关联项已变化，请刷新列表后重新确认。",
  gitToken: "新访问令牌",
  gitEditFailed: "上游验证失败，请检查地址和访问令牌。",
  gitNone: "暂无关联资源",
  eyebrow: "编码运维",
  title: "开发机管理",
  description: "查看运行实例的状态和资源分配，管理镜像模板。",
  refresh: "刷新",
  imageTemplates: "镜像模板",
  runtimes: "运行实例",
  workspaces: "工作区",
  tenantBoundary: "组织边界",
  tenantBoundaryDescription: "这里只显示当前企业授权你查看的运行实例和镜像模板。",
  runtimeFilters: "运行实例 筛选",
  workspaceFilters: "工作区 筛选",
  state: "状态",
  driver: "驱动",
  userId: "用户",
  executionProfile: "执行规格",
  allStates: "全部状态",
  allDrivers: "全部驱动",
  filterUserPlaceholder: "姓名、邮箱或用户 ID",
  filterProfilePlaceholder: "选择或输入执行规格",
  applyFilters: "应用筛选",
  clearFilters: "清除",
  invalidFilter: "请输入完整 ID，只能包含字母、数字、点、下划线、冒号或连字符。",
  sortBy: "排序依据",
  direction: "排序方向",
  updated: "更新时间",
  created: "创建时间",
  ascending: "升序",
  descending: "降序",
  runtimeId: "运行实例 ID",
  workspaceId: "工作区 ID",
  status: "状态",
  resources: "资源",
  runtime: "运行实例",
  profile: "规格",
  path: "相对路径",
  details: "详情",
  runtimeDetails: "运行实例详情",
  runtimeDetailsDescription: "查看启动配置、健康状态和可用容量。系统隐藏了内部地址与凭据。",
  workspaceDetails: "工作区详情",
  workspaceDetailsDescription: "查看工作区归属、关联实例和当前状态。请在客户端打开文件或终端。",
  relatedWorkspaces: "关联 工作区",
  relatedSummary: "显示 {shown} 条，共 {total} 条",
  noRelatedWorkspaces: "该 运行实例 尚未绑定 工作区。",
  relatedWorkspacesFailed: "无法加载关联 工作区。",
  close: "关闭",
  identity: "身份",
  health: "健康状态",
  capacity: "容量",
  launchFacts: "启动配置",
  imageReference: "镜像引用",
  imageDigest: "镜像 Digest",
  nodeId: "节点 ID",
  notApplicable: "不适用",
  notReported: "未上报",
  observed: "最近观测",
  securityProfile: "安全策略版本",
  networkPolicy: "网络策略版本",
  fencingRevision: "隔离代次",
  cpu: "CPU",
  memory: "内存",
  volume: "存储卷",
  pidLimit: "PID 上限",
  idleTimeout: "空闲超时",
  readOnlyRoot: "只读根文件系统",
  yes: "是",
  no: "否",
  loadingRuntimes: "正在加载 运行实例…",
  loadingWorkspaces: "正在加载 工作区…",
  emptyRuntimes: "未找到运行实例。请检查用户 ID 和规格，或清除筛选条件。",
  emptyWorkspaces: "未找到工作区。请确认用户 ID 或清除筛选条件。",
  loadFailed: "无法加载资源。",
  forbidden: "你没有查看当前组织全部资源的权限。",
  rateLimited: "请求过于频繁，请稍后重试。",
  retry: "重试",
  stale: "正在显示上一次成功结果，请刷新确认当前状态。",
  pageSummary: "第 {start}–{end} 条，共 {total} 条",
  pageNumber: "第 {page} 页，共 {pages} 页",
  previous: "上一页",
  next: "下一页",
  rowsPerPage: "每页行数",
  openDetails: "打开 {id} 的详情",
  pending: "等待中",
  starting: "启动中",
  sleeping: "休眠中",
  ready: "就绪",
  provisioning: "创建中",
  stopping: "停止中",
  stopped: "已停止",
  failed: "失败",
  active: "可用",
  deleting: "删除中",
  local_docker: "本地 Docker",
  remote_docker: "远程 Docker",
  kubernetes: "Kubernetes",
  toolPolicyEyebrow: "工具治理",
  toolPolicyTitle: "工具权限",
  toolPolicyDescription: "查看哪些工具可以直接运行，哪些要先审批，哪些禁止使用。",
  editPolicy: "编辑权限",
  minimumRiskBoundary: "规则生效范围",
  minimumRiskBoundaryDescription: "拒绝始终优先。即便规则写明允许，高风险、未知能力和外部 Agent 操作仍必须审批。",
  policySaved: "工具策略已保存。新的工具请求立即使用新版本。",
  loadingToolPolicy: "正在加载当前有效工具策略…",
  effectivePolicy: "当前有效工具策略",
  defaultAction: "默认动作",
  defaultActionHelp: "仅在没有规则命中时使用。默认动作故意不提供“允许”。",
  ruleCount: "规则数",
  updatedBy: "更新人",
  revision: "版本",
  rules: "策略规则",
  rulePrecedence: "同时命中多条规则时，优先拒绝，其次要求审批，最后才允许执行。",
  ruleTotal: "共 {total} 条规则",
  ruleId: "规则 ID",
  origin: "来源",
  capability: "能力",
  providerScope: "服务商范围",
  policyAction: "动作",
  allProviders: "全部平台",
  emptyRules: "尚未添加例外规则，工具请求将按上方的默认方式处理。",
  openRuleDetails: "打开规则 {id} 的详情",
  editPolicyTitle: "编辑工具权限",
  editPolicyDescription: "保存后立即应用于新的工具请求。如果其他管理员已修改规则，请刷新后再编辑。",
  ruleEditorHelp: "按请求来源、工具能力和服务商匹配。调整顺序不会改变规则优先级。",
  addRule: "新增规则",
  noCustomRules: "没有自定义规则。只有默认动作过于宽泛时才需要新增。",
  minimumRiskWarning: "允许不能绕过 运行实例 最低风险约束。高风险、严重风险、未知能力与外部 Agent 操作都会升级为要求审批。",
  invalidPolicyForm: "请填写完整规则。规则 ID 必须唯一，且只能包含字母、数字、点、下划线、冒号或连字符。",
  savingPolicy: "正在保存…",
  savePolicy: "保存策略",
  cancel: "取消",
  policyConflict: "你打开页面后策略已被修改，请重新加载当前版本后再编辑。",
  policyForbidden: "你没有管理当前组织工具策略的权限。",
  savePolicyFailed: "无法保存工具策略。",
  loadPolicyFailed: "无法加载当前有效工具策略。",
  reloadPolicy: "重新加载",
  providerScopeHelp: "可选的精确 服务商 ID。留空表示全部 服务商。",
  ruleNumber: "规则 {number}",
  removeRule: "移除规则 {id}",
  remove: "移除",
  ruleDetails: "规则详情",
  matchingFacts: "匹配条件",
  ruleDetailWarning: "此处永远不显示 Prompt、参数、工具输出、凭据或租户标识。",
  allow: "允许",
  deny: "拒绝",
  require_approval: "要求审批",
  external_coding_agent: "外部编码 Agent",
  runtime_tool: "运行实例 工具",
  workspace_read: "读取 工作区",
  workspace_change: "修改 工作区",
  process_execution: "执行进程",
  network_access: "访问网络",
  integration_call: "调用集成",
  external_agent_action: "外部 Agent 操作",
  unknown: "未知能力",
  repositoryEyebrow: "仓库访问",
  repositoryTitle: "代码仓库管理",
  repositoryDescription: "先连接 Git 平台，再绑定允许访问的仓库，指定读写范围。",
  repositoryBoundary: "凭据保护",
  repositoryBoundaryDescription: "连接后，团队可以在指定权限范围内使用已绑定的仓库。",
  connections: "Git 平台连接",
  bindings: "仓库绑定",
  connectionCreated: "Git 连接已创建。接下来可绑定仓库。",
  bindingCreated: "仓库绑定已创建，列表已刷新。",
  connectionFilters: "连接筛选",
  bindingFilters: "绑定筛选",
  provider: "平台",
  github: "GitHub",
  gitlab: "GitLab",
  gitea: "Gitea",
  public: "公开 Git",
  allStatuses: "全部状态",
  enabled: "已启用",
  disabled: "已停用",
  newConnection: "新增连接",
  newBinding: "新增绑定",
  connectionId: "仓库连接",
  exactConnectionId: "请选择仓库连接",
  access: "访问模式",
  allAccessModes: "全部访问模式",
  read_only: "只读",
  read_write: "读写",
  repositoryPath: "仓库路径",
  upstreamOrigin: "平台地址",
  credentialState: "凭据",
  credentialConfigured: "已配置",
  noCredential: "未配置",
  defaultBranch: "默认分支",
  notSpecified: "未指定",
  emptyConnections: "没有符合条件的 Git 连接。请检查平台筛选，或联系管理员配置连接。",
  loadingConnections: "正在加载 Git 连接…",
  emptyBindings: "没有匹配的仓库，请检查所选连接和访问模式。",
  loadingBindings: "正在加载仓库绑定…",
  newConnectionTitle: "创建 Git 连接",
  newConnectionDescription: "验证 Git 平台后，可选择要绑定的仓库。",
  connectionIdHelp: "稳定 ID，只能包含字母、数字、点、下划线、冒号或连字符。",
  upstreamOriginHelp: "填写以 https:// 开头的平台地址，如 https://github.com，不含仓库路径。",
  credentialSecretId: "凭据密钥",
  credentialGrantId: "可用连接",
  setupSecret: "保存组织密钥",
  setupGrant: "正在配置仓库访问权限",
  setupConnection: "正在保存仓库连接",
  setupRetry: "再次提交可从失败步骤继续。",
  setupBindings: "连接已保存，仓库绑定进度",
  quickMode: "快速连接",
  existingMode: "已有密钥",
  credentialMode: "认证方式",
  quickSecretPermission: "快速接入需要组织密钥管理权限。请选择已有凭据，或联系管理员授权。",
  credentialReferenceHelp: "选择已有密钥和允许使用它的连接。不要在此处输入令牌或私钥。",
  publicConnectionHelp: "公开仓库不需要任何凭据引用。",
  enableConnection: "启用此连接",
  enableConnectionHelp: "启用后，活跃的仓库绑定才能引用该连接。",
  createConnection: "创建连接",
  savingRepository: "正在保存…",
  newBindingTitle: "创建仓库绑定",
  newBindingDescription: "选择仓库并设置团队可以读取或修改的范围。",
  repositoryBindingId: "仓库绑定",
  bindingIdHelp: "用于工作区配置和审计的唯一标识。",
  bindingConnectionHelp: "选择仓库所在的 Git 平台连接。",
  repositoryPathHelp: "填写仓库路径，例如 team/project。请勿填写网址或本地路径。",
  repositoryPathPlaceholder: "acme/repository",
  defaultBranchHelp: "调用方未选择分支时使用的可选默认分支。",
  accessHelp: "只读是安全默认值。仅在确实需要 Push 时选择读写。",
  enableBinding: "启用此绑定",
  enableBindingHelp: "启用的绑定必须引用启用的连接。",
  createBinding: "创建绑定",
  connectionDetails: "连接详情",
  connectionDetailsDescription: "核对服务地址和连接状态。出于安全考虑，已隐藏凭据。",
  connectionFacts: "连接信息",
  bindingDetails: "绑定详情",
  bindingDetailsDescription: "核对允许访问的仓库和操作范围。这里不显示代码、令牌和内部地址。",
  bindingFacts: "访问范围",
  repositoryForbidden: "你没有查看当前租户全部仓库访问资源的权限。",
  repositoryLoadFailed: "无法加载仓库访问资源。",
  repositoryManageForbidden: "你没有创建此仓库资源的权限。",
  repositoryConflict: "该 ID 或仓库绑定已存在，或者所选连接不可用。",
  repositoryInvalid: "提交内容未通过校验，请检查平台地址、连接 ID、凭据和仓库范围后重试。",
  repositoryOriginInvalid: "平台地址无效，请填写以 https:// 开头的完整地址，例如 https://github.com 或 https://gitlab.example.com。",
  repositoryConnectionIdInvalid: "连接 ID 只能包含字母、数字、点(.)、下划线(_)和连字符(-)，且以字母或数字开头。",
  repositoryCreateFailed: "无法创建仓库资源。",
  infrastructureEyebrow: "运行实例 连接",
  infrastructureTitle: "节点与连接状态",
  infrastructureDescription: "工作区无法连接时，依次检查实例是否就绪、节点心跳是否正常以及连接是否可用。",
  infrastructureBoundary: "诊断范围",
  infrastructureBoundaryDescription: "只能查看与当前企业运行实例相关的状态。不显示节点地址、密钥和内部路由。",
  loadingInfrastructure: "正在加载基础设施状态…",
  emptyInfrastructure: "未找到匹配的实例。请核对用户 ID 或清除筛选条件。",
  infrastructureForbidden: "你没有查看当前组织全部基础设施状态的权限。",
  infrastructureLoadFailed: "无法加载基础设施状态。",
  infrastructureDetails: "节点与连接详情",
  infrastructureDetailsDescription: "连接可用只代表网络路径正常。请同时确认运行实例已就绪。",
  nodeHeartbeat: "节点心跳",
  connectionPath: "连接路径",
  connectionMode: "连接模式",
  readiness: "就绪度",
  reason: "原因",
  waiting: "等待中",
  unavailable: "不可用",
  nodeOnline: "在线",
  nodeBusy: "繁忙",
  nodeSleeping: "休眠",
  nodeOffline: "离线",
  nodeStale: "心跳过期",
  nodeUnknown: "未注册",
  runtimeGateway: "运行网关",
  encryptedRelay: "加密中继",
  reasonReady: "连接可用",
  reasonRuntimeNotReady: "运行实例尚未就绪",
  reasonGatewayNotConfigured: "运行网关 未配置",
  reasonNodeUnregistered: "分配节点尚未注册",
  reasonNodeStale: "最近未收到节点心跳",
  reasonNodeOffline: "分配节点不在线",
  reasonRelayUnsupported: "分配节点不支持加密中继",
  environmentEyebrow: "编码配置",
  environmentTitle: "开发环境",
  environmentDescription: "选择仓库模板创建开发环境，随时打开已有环境继续工作。",
  environmentBoundary: "镜像模板包含哪些配置？",
  environmentBoundaryDescription: "模板决定仓库、运行规格、磁盘和编码助手。这里不显示凭据和内部地址。",
  environmentCreated: "开发环境已创建。",
  blueprintPublished: "模板已发布。现有环境仍使用原版本。",
  myEnvironments: "我的环境",
  blueprintCatalog: "镜像模板目录",
  environmentFilters: "环境筛选",
  search: "搜索",
  environmentSearchPlaceholder: "搜索环境或模板名称",
  currentPageSearch: "搜索当前页",
  createEnvironment: "创建环境",
  publishBlueprint: "发布镜像模板",
  displayName: "显示名称",
  environmentId: "环境 ID",
  blueprintId: "镜像模板 ID",
  environment: "环境",
  blueprint: "镜像模板",
  owner: "所有者",
  codingAgent: "编程助手",
  auto: "自动",
  approve: "需要批准",
  smart_approve: "智能批准",
  emptyEnvironments: "未找到开发环境。请检查筛选条件，或切换到镜像模板查看可用版本。",
  emptyBlueprints: "未找到可用的镜像模板。请检查筛选条件，或请管理员发布模板。",
  loadingEnvironments: "正在加载环境…",
  loadingBlueprints: "正在加载镜像模板目录…",
  createEnvironmentTitle: "创建环境",
  createEnvironmentDescription: "选择模板后，系统会自动配置仓库、开发工具和磁盘。",
  stableIdHelp: "稳定 ID，仅使用字母、数字、点、下划线、冒号或连字符。",
  blueprintSelectionHelp: "选择模板后，新环境会使用该模板的仓库和开发工具。",
  selectBlueprint: "选择镜像模板",
  noActiveBlueprint: "没有可用模板，请先发布模板或联系管理员。",
  savingEnvironment: "正在保存…",
  publishBlueprintTitle: "发布镜像模板",
  publishBlueprintDescription: "发布前将检查仓库绑定、运行规格、磁盘上限和编码助手配置。发布后请通过新版本修改。",
  blueprintIdentity: "模板名称",
  version: "版本",
  immutableVersionHelp: "版本必须是不可变正整数。修改配置必须发布新版本。",
  repositoryAndRuntime: "仓库与运行时",
  workspaceDiskGiB: "工作区磁盘（GiB）",
  workspaceDisk: "工作区磁盘",
  mode: "模式",
  requestedModelId: "请求的模型标签",
  modelLabelHelp: "传给外部编程助手的可选非敏感标签，绝不能填写 API Key 或令牌。",
  immutableBlueprintWarning: "发布后不能直接修改，重新发布不会影响已有环境。",
  environmentDetails: "环境详情",
  environmentDetailsDescription: "查看环境归属和使用的模板版本。请到开发机管理查看使用情况。",
  environmentFacts: "环境信息",
  blueprintDetails: "镜像模板详情",
  blueprintDetailsDescription: "查看已发布的模板配置。这里不显示仓库凭据或内部策略。",
  blueprintFacts: "模板配置",
  environmentForbidden: "你没有查看当前租户环境的权限。",
  environmentLoadFailed: "无法加载环境。",
  environmentManageForbidden: "你没有创建该环境资源的权限。",
  environmentConflict: "该 ID 或镜像模板版本已存在，或者固定依赖已经变化。",
  environmentInvalid: "请检查字段。不接受租户、所有者、Secret、令牌、运行时或节点值。",
  environmentMutationFailed: "无法创建环境资源。",
  sessionEyebrow: "编码支持",
  sessionTitle: "会话查询",
  sessionDescription: "选择最近的会话，或按用户和工作区查找会话归属与最近活动时间。",
  sessionBoundary: "会话信息范围",
  sessionBoundaryDescription: "这里只提供会话归属和时间信息。对话、工具调用、日志和访问凭据均不可见。",
  sessionFilters: "精确会话筛选",
  sessionId: "会话 ID",
  exactIdentifier: "完整 ID",
  sessionExactFilterHelp: "选择本页会话会带出工作区和用户。也可粘贴完整 ID 精确查询。",
  sessionFilterInvalid: "请使用仅包含字母、数字、点、下划线、冒号或连字符的完整 ID。",
  reset: "重置",
  firstObserved: "首次观测",
  lastObserved: "最近观测",
  loadingSessions: "正在加载会话定位…",
  emptySessions: "没有匹配的会话。请检查完整 ID 或重置筛选条件。",
  sessionForbidden: "你没有租户范围的编程会话定位权限。",
  sessionLoadFailed: "无法加载会话定位。",
  sessionDetails: "会话详情",
  sessionDetailsDescription: "显示会话归属、关联工作区和时间，不含对话内容或访问凭据。",
  sessionFacts: "会话信息",
  secondShort: "{value} 秒",
  minuteShort: "{value} 分钟",
  hourShort: "{value} 小时",
  actions: "操作",
  moreActions: "更多操作",
  edit: "编辑",
  useBlueprint: "使用模板",
  bindRepository: "绑定仓库"
}, _T = { "en-US": bT, "zh-CN": wT, "ja-JP": ST };
function CT(t) {
  const r = t.trim().toLowerCase();
  return r === "zh" || r.startsWith("zh-") ? "zh-CN" : r === "ja" || r.startsWith("ja-") ? "ja-JP" : "en-US";
}
function vl(t) {
  const r = CT(t), a = _T[r], o = new Intl.DateTimeFormat(r, { dateStyle: "medium", timeStyle: "short" }), c = new Intl.NumberFormat(r), f = new Intl.NumberFormat(r, { maximumFractionDigits: 1 });
  return {
    locale: r,
    text(p, g = {}) {
      return Object.entries(g).reduce((h, [m, y]) => h.replaceAll(`{${m}}`, String(y)), a[p]);
    },
    dateTime(p) {
      return o.format(new Date(p));
    },
    bytes(p) {
      const g = ["B", "KiB", "MiB", "GiB", "TiB"];
      let h = p, m = g[0];
      for (let y = 1; y < g.length && h >= 1024; y += 1)
        h /= 1024, m = g[y];
      return `${f.format(h)} ${m}`;
    },
    number(p) {
      return c.format(p);
    },
    duration(p) {
      return p >= 36e5 && p % 36e5 === 0 ? this.text("hourShort", { value: c.format(p / 36e5) }) : p >= 6e4 && p % 6e4 === 0 ? this.text("minuteShort", { value: c.format(p / 6e4) }) : this.text("secondShort", { value: c.format(Math.round(p / 1e3)) });
    }
  };
}
const jT = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc", active: "true" }, RT = { page: 1, pageSize: 100, sort: "updated_at", direction: "desc", active: "true" };
function BS({ host: t, embeddedRefresh: r }) {
  var _e, De, M, P, k, $;
  const a = S.useMemo(() => vl(t.locale), [t.locale]), [o, c] = S.useState(t.view === "blueprints" ? "blueprints" : "environments"), [f, p] = S.useState(jT), [g, h] = S.useState(RT), [m, y] = S.useState({ loading: !0 }), [x, w] = S.useState({ loading: !0 }), [b, R] = S.useState(""), [C, j] = S.useState(), [D, _] = S.useState(), [T, A] = S.useState(), [O, N] = S.useState(!1), [z, V] = S.useState(), [L, q] = S.useState(!1), [te, ae] = S.useState(), [ue, pe] = S.useState(0);
  S.useEffect(() => {
    if (t.view === "blueprints") return;
    const Z = new AbortController();
    return y((fe) => ({ ...fe, loading: !0, error: void 0 })), uC(t, f, Z.signal).then(
      (fe) => y({ loading: !1, value: fe }),
      (fe) => {
        Z.signal.aborted || y((oe) => Xy(oe, fe));
      }
    ), () => Z.abort();
  }, [t, f, ue]), S.useEffect(() => {
    const Z = new AbortController();
    return w((fe) => ({ ...fe, loading: !0, error: void 0 })), hb(t, g, Z.signal).then(
      (fe) => w({ loading: !1, value: fe }),
      (fe) => {
        Z.signal.aborted || w((oe) => Xy(oe, fe));
      }
    ), () => Z.abort();
  }, [t, g, ue, r]);
  const ge = b.trim().toLocaleLowerCase(a.locale), Q = (((_e = m.value) == null ? void 0 : _e.items) ?? []).filter((Z) => !ge || `${Z.displayName} ${Z.environmentId} ${Z.blueprintId}`.toLocaleLowerCase(a.locale).includes(ge)), K = (((De = x.value) == null ? void 0 : De.items) ?? []).filter((Z) => !ge || `${Z.displayName} ${Z.blueprintId} ${Z.executionProfile} ${Z.codingAgentProvider}`.toLocaleLowerCase(a.locale).includes(ge)), J = o === "environments" ? m : x;
  function se(Z) {
    c(Z), R(""), ae(void 0), _(void 0), A(void 0);
  }
  const ie = r !== void 0, xe = ie ? "div" : "main";
  return /* @__PURE__ */ s.jsxs(xe, { className: ie ? void 0 : "pc-page", children: [
    !ie && /* @__PURE__ */ s.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ s.jsx(
        pl,
        {
          title: t.locale === "zh-CN" && t.view ? t.view === "blueprints" ? "镜像模板" : "开发环境" : a.text("environmentTitle"),
          description: a.text("environmentDescription"),
          help: a.text("environmentBoundary"),
          scope: a.text("environmentBoundaryDescription")
        }
      ),
      /* @__PURE__ */ s.jsxs(re, { onClick: () => pe((Z) => Z + 1), disabled: J.loading, children: [
        /* @__PURE__ */ s.jsx(dl, { "aria-hidden": "true", size: 15 }),
        a.text("refresh")
      ] })
    ] }),
    te ? /* @__PURE__ */ s.jsx("p", { className: "pc-success", role: "status", children: a.text(te === "environments" ? "environmentCreated" : "blueprintPublished") }) : null,
    !t.view && /* @__PURE__ */ s.jsxs("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": a.text("environmentTitle"), children: [
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", role: "tab", id: "environment-environments", "aria-controls": "environment-panel", tabIndex: o === "environments" ? 0 : -1, "aria-selected": o === "environments", onClick: () => se("environments"), children: a.text("myEnvironments") }),
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", role: "tab", id: "environment-blueprints", "aria-controls": "environment-panel", tabIndex: o === "blueprints" ? 0 : -1, "aria-selected": o === "blueprints", onClick: () => se("blueprints"), children: a.text("blueprintCatalog") })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pc-workspace", id: "environment-panel", role: t.view ? void 0 : "tabpanel", "aria-labelledby": t.view ? void 0 : `environment-${o}`, children: [
      /* @__PURE__ */ s.jsx(
        ET,
        {
          tab: o,
          search: b,
          setSearch: R,
          environmentQuery: f,
          setEnvironmentQuery: p,
          blueprintQuery: g,
          setBlueprintQuery: h,
          t: a,
          canCreate: o === "environments" ? t.hasCapability(Rc) : t.hasCapability(sb),
          create: () => {
            o === "environments" ? (V(void 0), N(!0)) : q(!0);
          }
        }
      ),
      o === "environments" ? /* @__PURE__ */ s.jsx(DT, { templates: ((M = x.value) == null ? void 0 : M.items) ?? [], host: t, launch: (Z) => j({ env: Z, redirect: !0 }), state: m, data: Q, t: a, retry: () => pe((Z) => Z + 1), select: _ }) : /* @__PURE__ */ s.jsx(AT, { state: x, data: K, t: a, retry: () => pe((Z) => Z + 1), select: A, canCreateEnvironment: t.hasCapability(Rc), useBlueprint: (Z) => {
        V(`${Z.blueprintId}:${Z.version}`), N(!0);
      } }),
      /* @__PURE__ */ s.jsx(TT, { tab: o, state: J, environmentQuery: f, setEnvironmentQuery: p, blueprintQuery: g, setBlueprintQuery: h, t: a })
    ] }),
    C && /* @__PURE__ */ s.jsx(jS, { host: t, environment: C.env, bindingId: (k = (P = x.value) == null ? void 0 : P.items.find((Z) => Z.blueprintId === C.env.blueprintId && Z.version === C.env.blueprintVersion)) == null ? void 0 : k.repositoryBindingId, redirect: C.redirect, close: () => j(void 0) }),
    /* @__PURE__ */ s.jsx(OT, { open: O, initialBlueprintKey: z, host: t, blueprints: (($ = x.value) == null ? void 0 : $.items) ?? [], t: a, close: () => {
      N(!1), V(void 0);
    }, complete: (Z) => {
      Z && j({ env: Z, redirect: !1 }), N(!1), V(void 0), ae("environments"), t.view || c("environments"), pe((fe) => fe + 1);
    } }),
    /* @__PURE__ */ s.jsx(NT, { open: L, host: t, t: a, close: () => q(!1), complete: () => {
      q(!1), ae("blueprints"), c("blueprints"), pe((Z) => Z + 1);
    } }),
    /* @__PURE__ */ s.jsx(IT, { value: D, t: a, close: () => _(void 0) }),
    /* @__PURE__ */ s.jsx(MT, { value: T, t: a, close: () => A(void 0) })
  ] });
}
function ET({ tab: t, search: r, setSearch: a, environmentQuery: o, setEnvironmentQuery: c, blueprintQuery: f, setBlueprintQuery: p, canCreate: g, create: h, t: m }) {
  const y = t === "environments" ? o.active ?? "" : f.active ?? "";
  function x(w) {
    const b = w || void 0;
    t === "environments" ? c((R) => ({ ...R, page: 1, active: b })) : p((R) => ({ ...R, page: 1, active: b }));
  }
  return /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar", "aria-label": m.text("environmentFilters"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("currentPageSearch") }),
        /* @__PURE__ */ s.jsx(Fe, { type: "search", value: r, maxLength: 128, onChange: (w) => a(w.target.value), placeholder: m.text("environmentSearchPlaceholder") })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("status") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: y, onChange: (w) => x(w.target.value), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "", children: m.text("allStatuses") }),
          /* @__PURE__ */ s.jsx(ne, { value: "true", children: m.text("enabled") }),
          /* @__PURE__ */ s.jsx(ne, { value: "false", children: m.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("sortBy") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: t === "environments" ? o.sort : f.sort, onChange: (w) => t === "environments" ? c((b) => ({ ...b, page: 1, sort: w.target.value })) : p((b) => ({ ...b, page: 1, sort: w.target.value })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "updated_at", children: m.text("updated") }),
          /* @__PURE__ */ s.jsx(ne, { value: "created_at", children: m.text("created") }),
          /* @__PURE__ */ s.jsx(ne, { value: "display_name", children: m.text("displayName") }),
          t === "environments" ? /* @__PURE__ */ s.jsx(ne, { value: "environment_id", children: m.text("environmentId") }) : /* @__PURE__ */ s.jsx(ne, { value: "blueprint_id", children: m.text("blueprintId") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("direction") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: t === "environments" ? o.direction : f.direction, onChange: (w) => t === "environments" ? c((b) => ({ ...b, page: 1, direction: w.target.value })) : p((b) => ({ ...b, page: 1, direction: w.target.value })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "desc", children: m.text("descending") }),
          /* @__PURE__ */ s.jsx(ne, { value: "asc", children: m.text("ascending") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s.jsx("div", { className: "pc-toolbar__actions", children: g ? /* @__PURE__ */ s.jsxs(re, { type: "button", variant: "primary", onClick: h, children: [
      /* @__PURE__ */ s.jsx(nu, { "aria-hidden": "true", size: 15 }),
      m.text(t === "environments" ? "createEnvironment" : "publishBlueprint")
    ] }) : null })
  ] });
}
function DT({ templates: t, host: r, launch: a, state: o, data: c, t: f, retry: p, select: g }) {
  const h = S.useMemo(() => [
    { id: "environment", header: f.text("environment"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx("strong", { children: m.original.displayName }) },
    { id: "blueprint", header: f.text("blueprint"), cell: ({ row: m }) => {
      var y;
      return ((y = t.find((x) => x.blueprintId === m.original.blueprintId && x.version === m.original.blueprintVersion)) == null ? void 0 : y.displayName) ?? "—";
    } },
    { id: "owner", header: f.text("owner"), cell: ({ row: m }) => m.original.ownerUserId === r.userId ? r.locale === "zh-CN" ? "我" : r.locale === "ja-JP" ? "自分" : "Me" : /* @__PURE__ */ s.jsx("code", { children: m.original.ownerUserId }) },
    { id: "status", header: f.text("status"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(Ic, { active: m.original.active, t: f }) },
    { id: "updated", header: f.text("updated"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx("time", { dateTime: new Date(m.original.updatedAtMilliseconds).toISOString(), children: f.dateTime(m.original.updatedAtMilliseconds) }) },
    { id: "launch", header: f.text("actions"), cell: ({ row: m }) => m.original.active && r.userId === m.original.ownerUserId && ia(r) ? /* @__PURE__ */ s.jsx(fl, { moreLabel: f.text("moreActions"), actions: [{ key: "launch", label: "启动或打开", onClick: () => a(m.original) }] }) : null }
  ], [g, f, r, a, t]);
  return /* @__PURE__ */ s.jsx(HS, { state: o, data: c, columns: h, t: f, retry: p, empty: f.text("emptyEnvironments"), loading: f.text("loadingEnvironments"), rowId: (m) => m.environmentId, select: g, mobile: (m) => /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx(Ic, { active: m.active, t: f }),
      /* @__PURE__ */ s.jsx("strong", { children: m.displayName }),
      /* @__PURE__ */ s.jsx(Dr, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ s.jsxs("span", { children: [
      m.blueprintId,
      "@",
      m.blueprintVersion
    ] }),
    /* @__PURE__ */ s.jsx("small", { children: f.dateTime(m.updatedAtMilliseconds) })
  ] }) });
}
function AT({ state: t, data: r, t: a, retry: o, select: c, canCreateEnvironment: f, useBlueprint: p }) {
  const g = S.useMemo(() => [
    { id: "blueprint", header: a.text("blueprint"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx("strong", { children: h.original.displayName }) },
    { id: "repository", header: a.text("repositoryBindingId"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx("code", { children: h.original.repositoryBindingId }) },
    { id: "runtime", header: a.text("runtime"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx(Ky, { primary: h.original.executionProfile, secondary: a.bytes(h.original.workspaceDiskBytes) }) },
    { id: "agent", header: a.text("codingAgent"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx(Ky, { primary: h.original.codingAgentProvider, secondary: a.text(h.original.codingAgentMode) }) },
    { id: "status", header: a.text("status"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx(Ic, { active: h.original.active, t: a }) },
    { id: "actions", header: a.text("actions"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx(fl, { moreLabel: a.text("moreActions"), actions: [
      ...f && h.original.active ? [{ key: "use", label: a.text("useBlueprint"), onClick: () => p(h.original) }] : []
    ] }) }
  ], [f, c, a, p]);
  return /* @__PURE__ */ s.jsx(HS, { state: t, data: r, columns: g, t: a, retry: o, empty: a.text("emptyBlueprints"), loading: a.text("loadingBlueprints"), rowId: (h) => `${h.blueprintId}:${h.version}`, select: c, mobile: (h) => /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx(Ic, { active: h.active, t: a }),
      /* @__PURE__ */ s.jsx("strong", { children: h.displayName }),
      /* @__PURE__ */ s.jsx(Dr, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ s.jsxs("span", { children: [
      h.executionProfile,
      " · ",
      h.codingAgentProvider
    ] }),
    /* @__PURE__ */ s.jsxs("small", { children: [
      h.blueprintId,
      "@",
      h.version
    ] })
  ] }) });
}
function HS({ state: t, data: r, columns: a, t: o, retry: c, empty: f, loading: p, rowId: g, select: h, mobile: m }) {
  const y = hl({ data: r, columns: a, getCoreRowModel: ml() });
  return t.loading && !t.value ? /* @__PURE__ */ s.jsx("div", { className: "pc-state", "aria-live": "polite", children: p }) : t.error && !t.value ? /* @__PURE__ */ s.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ s.jsx("strong", { children: zT(t.error, o) }),
    /* @__PURE__ */ s.jsx(re, { onClick: c, children: o.text("retry") })
  ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    t.error ? /* @__PURE__ */ s.jsx("p", { className: "pc-stale", role: "status", children: o.text("stale") }) : null,
    r.length === 0 ? /* @__PURE__ */ s.jsx(gl, { children: f }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ s.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ s.jsx("thead", { children: y.getHeaderGroups().map((x) => /* @__PURE__ */ s.jsx("tr", { children: x.headers.map((w) => /* @__PURE__ */ s.jsx("th", { children: kn(w.column.columnDef.header, w.getContext()) }, w.id)) }, x.id)) }),
        /* @__PURE__ */ s.jsx("tbody", { children: y.getRowModel().rows.map((x) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => h(x.original), onKeyDown: (w) => {
          w.key === "Enter" && h(x.original);
        }, children: x.getVisibleCells().map((w) => /* @__PURE__ */ s.jsx("td", { children: kn(w.column.columnDef.cell, w.getContext()) }, w.id)) }, g(x.original))) })
      ] }) }),
      /* @__PURE__ */ s.jsx("div", { className: "pc-mobile-list", children: r.map((x) => /* @__PURE__ */ s.jsx(re, { variant: "ghost", type: "button", onClick: () => h(x), children: m(x) }, g(x))) })
    ] })
  ] });
}
function TT({ tab: t, state: r, environmentQuery: a, setEnvironmentQuery: o, blueprintQuery: c, setBlueprintQuery: f, t: p }) {
  var R;
  const g = t === "environments" ? a : c, h = ((R = r.value) == null ? void 0 : R.total) ?? 0, m = Math.max(1, Math.ceil(h / g.pageSize)), y = h === 0 ? 0 : (g.page - 1) * g.pageSize + 1, x = Math.min(h, g.page * g.pageSize);
  function w(C) {
    t === "environments" ? o((j) => ({ ...j, page: C })) : f((j) => ({ ...j, page: C }));
  }
  function b(C) {
    t === "environments" ? o((j) => ({ ...j, page: 1, pageSize: C })) : f((j) => ({ ...j, page: 1, pageSize: C }));
  }
  return !h && g.page === 1 ? null : /* @__PURE__ */ s.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ s.jsx("span", { children: p.text("pageSummary", { start: p.number(y), end: p.number(x), total: p.number(h) }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: p.text("rowsPerPage") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: g.pageSize, onChange: (C) => b(Number(C.target.value)), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "10", children: "10" }),
          /* @__PURE__ */ s.jsx(ne, { value: "20", children: "20" }),
          /* @__PURE__ */ s.jsx(ne, { value: "50", children: "50" }),
          /* @__PURE__ */ s.jsx(ne, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(re, { disabled: g.page <= 1 || r.loading, onClick: () => w(g.page - 1), children: p.text("previous") }),
      /* @__PURE__ */ s.jsx("span", { children: p.text("pageNumber", { page: g.page, pages: m }) }),
      /* @__PURE__ */ s.jsx(re, { disabled: g.page >= m || r.loading, onClick: () => w(g.page + 1), children: p.text("next") })
    ] })
  ] });
}
function sp() {
  return { environmentId: "env-" + crypto.randomUUID(), displayName: "", blueprintKey: "" };
}
function OT({ open: t, initialBlueprintKey: r, host: a, blueprints: o, t: c, close: f, complete: p }) {
  const [g, h] = S.useState(), m = (g ?? o).filter((A) => A.active);
  S.useEffect(() => {
    if (!t) {
      h(void 0);
      return;
    }
    r && x((O) => ({ ...O, blueprintKey: r }));
    const A = new AbortController();
    return Mb(a, A.signal).then((O) => {
      A.signal.aborted || h(O);
    }).catch(() => {
      A.signal.aborted || C(new ve(503, "request_failed"));
    }), () => A.abort();
  }, [a, r, t]);
  const [y, x] = S.useState(sp), [w, b] = S.useState(!1), [R, C] = S.useState(), j = (A) => m.some((O) => O !== A && O.displayName === A.displayName) ? A.displayName + " · v" + A.version : A.displayName, D = m.find((A) => `${A.blueprintId}:${A.version}` === y.blueprintKey);
  function _() {
    w || (x(sp()), C(void 0), f());
  }
  async function T(A) {
    var O;
    if (A.preventDefault(), !y.displayName.trim() || !D) {
      C(new ve(400, "invalid_request"));
      return;
    }
    b(!0), C(void 0);
    try {
      const N = await yb(a, { environmentId: y.environmentId, displayName: y.displayName, blueprintId: D.blueprintId, blueprintVersion: D.version }, Ec("environment"));
      x(sp()), p(((O = A.nativeEvent.submitter) == null ? void 0 : O.getAttribute("value")) === "launch" ? N : void 0);
    } catch (N) {
      C(N instanceof ve ? N : new ve(503, "request_failed"));
    } finally {
      b(!1);
    }
  }
  return /* @__PURE__ */ s.jsx(Gt, { open: t, onOpenChange: (A) => {
    A || _();
  }, children: /* @__PURE__ */ s.jsx(Gi, { title: c.text("createEnvironmentTitle"), description: c.text("createEnvironmentDescription"), closeLabel: c.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pc-repository-form", noValidate: !0, onSubmit: T, children: [
    /* @__PURE__ */ s.jsx(qe, { label: c.text("displayName"), htmlFor: "pc-environment-name", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-environment-name", required: !0, maxLength: 128, autoComplete: "off", "aria-invalid": (R == null ? void 0 : R.status) === 400 && !y.displayName.trim() || void 0, value: y.displayName, onChange: (A) => x({ ...y, displayName: A.target.value }) }) }),
    /* @__PURE__ */ s.jsx(qe, { label: c.text("blueprint"), help: c.text("blueprintSelectionHelp"), htmlFor: "pc-environment-blueprint", children: m.length > 5 ? /* @__PURE__ */ s.jsx("praxis-choice", { config: {
      inputId: "pc-environment-blueprint",
      label: c.text("blueprint"),
      value: y.blueprintKey,
      required: !0,
      options: m.map((A) => ({ value: A.blueprintId + ":" + A.version, label: j(A), detail: c.bytes(A.workspaceDiskBytes) })),
      onPick: (A) => x({ ...y, blueprintKey: A })
    } }) : /* @__PURE__ */ s.jsxs(Ie, { id: "pc-environment-blueprint", required: !0, value: y.blueprintKey, onChange: (A) => x({ ...y, blueprintKey: A.target.value }), children: [
      /* @__PURE__ */ s.jsx(ne, { value: "", children: c.text("selectBlueprint") }),
      m.map((A) => /* @__PURE__ */ s.jsx(ne, { value: `${A.blueprintId}:${A.version}`, children: j(A) }, `${A.blueprintId}:${A.version}`))
    ] }) }),
    D ? /* @__PURE__ */ s.jsxs("div", { className: "pc-form-summary", children: [
      /* @__PURE__ */ s.jsx("strong", { children: D.displayName }),
      /* @__PURE__ */ s.jsx("span", { children: c.bytes(D.workspaceDiskBytes) })
    ] }) : null,
    m.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", children: c.text("noActiveBlueprint") }) : null,
    /* @__PURE__ */ s.jsxs("details", { style: { gridColumn: "1 / -1" }, children: [
      /* @__PURE__ */ s.jsx("summary", { style: { cursor: "pointer", paddingBlock: 8 }, children: a.locale === "zh-CN" ? "高级设置" : a.locale === "ja-JP" ? "詳細設定" : "Advanced settings" }),
      /* @__PURE__ */ s.jsx(qe, { label: c.text("environmentId"), help: c.text("stableIdHelp"), htmlFor: "pc-environment-id", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-environment-id", required: !0, maxLength: 191, autoComplete: "off", value: y.environmentId, onChange: (A) => x({ ...y, environmentId: A.target.value }) }) })
    ] }),
    R ? /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "alert", children: PS(R, c) }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ s.jsx(re, { type: "button", onClick: _, disabled: w, children: c.text("cancel") }),
      /* @__PURE__ */ s.jsx(re, { type: "submit", variant: "primary", disabled: w || !D, children: c.text(w ? "savingEnvironment" : "createEnvironment") }),
      a.userId && ia(a) && /* @__PURE__ */ s.jsx(re, { type: "submit", value: "launch", disabled: w || !D, children: "创建并启动" })
    ] })
  ] }) }) });
}
function NT({ open: t, host: r, t: a, close: o, complete: c }) {
  var D;
  const f = () => ({ stack: "", blueprintId: "bp-" + crypto.randomUUID(), version: 1, displayName: "", repositoryBindingId: "", executionProfile: "standard", workspaceDiskGiB: 20, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve", requestedModelId: "" }), [p, g] = S.useState(f), [h, m] = S.useState(!1), [y, x] = S.useState(), w = t && r.hasCapability(Cc) ? p.repositoryBindingId : "", b = RS(r, w), R = !!w && (!b || !!b.blocked);
  function C() {
    h || (g(f), x(void 0), o());
  }
  async function j(_) {
    if (_.preventDefault(), !R) {
      if (!p.displayName.trim() || !p.repositoryBindingId.trim() || !Number.isInteger(p.workspaceDiskGiB) || p.workspaceDiskGiB < 1) {
        x(new ve(400, "invalid_request"));
        return;
      }
      m(!0), x(void 0);
      try {
        await xb(r, { ...p, workspaceDiskBytes: p.workspaceDiskGiB * 1024 ** 3 }, Ec("blueprint")), g(f), c();
      } catch (T) {
        x(T instanceof ve ? T : new ve(503, "request_failed"));
      } finally {
        m(!1);
      }
    }
  }
  return /* @__PURE__ */ s.jsx(Gt, { open: t, onOpenChange: (_) => {
    _ || C();
  }, children: /* @__PURE__ */ s.jsx(Gi, { title: a.text("publishBlueprintTitle"), description: a.text("publishBlueprintDescription"), closeLabel: a.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pc-repository-form pc-blueprint", noValidate: !0, onSubmit: j, children: [
    /* @__PURE__ */ s.jsx(
      ES,
      {
        binding: w,
        suggestion: b,
        value: p.stack,
        pick: (_) => g((T) => ({ ...T, blueprintId: T.blueprintId || "bp-" + crypto.randomUUID(), displayName: !T.displayName || _g.some((A) => A.label + " 研发环境" === T.displayName) ? _.label + " 研发环境" : T.displayName, stack: _.stack, executionProfile: "standard", workspaceDiskGiB: _.workspaceDiskGiB, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve" }))
      }
    ),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ s.jsx("h2", { children: a.text("blueprintIdentity") }),
        /* @__PURE__ */ s.jsx("praxis-tip", { label: a.text("blueprintIdentity"), text: a.text("immutableBlueprintWarning") })
      ] }),
      /* @__PURE__ */ s.jsx(qe, { label: a.text("displayName"), htmlFor: "pc-blueprint-name", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-blueprint-name", required: !0, maxLength: 128, "aria-invalid": (y == null ? void 0 : y.status) === 400 && !p.displayName.trim() || void 0, value: p.displayName, onChange: (_) => g({ ...p, displayName: _.target.value }) }) })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ s.jsx("h2", { children: a.text("repositoryAndRuntime") }),
      /* @__PURE__ */ s.jsx(qe, { label: a.text("repositoryBindingId"), htmlFor: "pc-blueprint-binding", children: r.hasCapability(Cc) ? /* @__PURE__ */ s.jsx("praxis-choice", { "aria-invalid": (y == null ? void 0 : y.status) === 400 && !p.repositoryBindingId.trim() ? "true" : void 0, config: {
        inputId: "pc-blueprint-binding",
        label: a.text("repositoryBindingId"),
        value: p.repositoryBindingId,
        load: (_) => ij(r, _),
        required: !0,
        onPick: (_) => g({ ...p, repositoryBindingId: _ })
      } }) : /* @__PURE__ */ s.jsx(Fe, { id: "pc-blueprint-binding", required: !0, maxLength: 191, "aria-invalid": (y == null ? void 0 : y.status) === 400 && !p.repositoryBindingId.trim() || void 0, value: p.repositoryBindingId, onChange: (_) => g({ ...p, repositoryBindingId: _.target.value }) }) }),
      /* @__PURE__ */ s.jsx(qe, { label: a.text("workspaceDiskGiB"), htmlFor: "pc-blueprint-disk", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-blueprint-disk", required: !0, type: "number", min: "1", step: "1", "aria-invalid": (y == null ? void 0 : y.status) === 400 && (!Number.isInteger(p.workspaceDiskGiB) || p.workspaceDiskGiB < 1) || void 0, value: p.workspaceDiskGiB, onChange: (_) => g({ ...p, workspaceDiskGiB: Number(_.target.value) }) }) })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-form-section", children: [
      /* @__PURE__ */ s.jsx("h2", { children: a.text("codingAgent") }),
      /* @__PURE__ */ s.jsx(qe, { label: a.text("mode"), htmlFor: "pc-blueprint-mode", children: /* @__PURE__ */ s.jsxs(Ie, { id: "pc-blueprint-mode", value: p.codingAgentMode, onChange: (_) => g({ ...p, codingAgentMode: _.target.value }), children: [
        /* @__PURE__ */ s.jsx(ne, { value: "auto", children: a.text("auto") }),
        /* @__PURE__ */ s.jsx(ne, { value: "approve", children: a.text("approve") }),
        /* @__PURE__ */ s.jsx(ne, { value: "smart_approve", children: a.text("smart_approve") })
      ] }) }),
      /* @__PURE__ */ s.jsx(qe, { label: a.text("requestedModelId"), help: a.text("modelLabelHelp"), htmlFor: "pc-blueprint-model", children: /* @__PURE__ */ s.jsx("praxis-choice", { config: { inputId: "pc-blueprint-model", label: a.text("requestedModelId"), value: p.requestedModelId, custom: !0, load: (D = r.choices) == null ? void 0 : D.models, parent: p.codingAgentProvider, onPick: (_) => g({ ...p, requestedModelId: _ }) } }) })
    ] }),
    /* @__PURE__ */ s.jsxs("details", { children: [
      /* @__PURE__ */ s.jsx("summary", { children: r.locale === "zh-CN" ? "高级设置" : r.locale === "ja-JP" ? "詳細設定" : "Advanced settings" }),
      /* @__PURE__ */ s.jsxs("div", { className: "pc-blueprint-extra", children: [
        /* @__PURE__ */ s.jsx(qe, { label: a.text("blueprintId"), help: a.text("stableIdHelp"), htmlFor: "pc-blueprint-id", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-blueprint-id", required: !0, maxLength: 191, autoComplete: "off", value: p.blueprintId, onChange: (_) => g({ ...p, blueprintId: _.target.value }) }) }),
        /* @__PURE__ */ s.jsx(qe, { label: a.text("version"), help: a.text("immutableVersionHelp"), htmlFor: "pc-blueprint-version", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-blueprint-version", required: !0, type: "number", min: "1", step: "1", value: p.version, onChange: (_) => g({ ...p, version: Number(_.target.value) }) }) }),
        /* @__PURE__ */ s.jsx(qe, { label: a.text("executionProfile"), htmlFor: "pc-blueprint-profile", children: /* @__PURE__ */ s.jsx("praxis-choice", { config: { inputId: "pc-blueprint-profile", label: a.text("executionProfile"), value: p.executionProfile, custom: !0, load: async (_) => Dc(["standard", ...(await Xp(r, _)).map((T) => T.value)]), required: !0, onPick: (_) => g({ ...p, stack: "", executionProfile: _ }) } }) }),
        /* @__PURE__ */ s.jsx(qe, { label: a.text("provider"), htmlFor: "pc-blueprint-provider", children: /* @__PURE__ */ s.jsx("praxis-choice", { config: { inputId: "pc-blueprint-provider", label: a.text("provider"), value: p.codingAgentProvider, custom: !0, load: async (_) => Dc(["codex-acp", ...(await Mb(r, _)).map((T) => T.codingAgentProvider)]), required: !0, onPick: (_) => g({ ...p, codingAgentProvider: _, requestedModelId: "" }) } }) })
      ] })
    ] }),
    y ? /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "alert", children: PS(y, a) }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ s.jsx(re, { type: "button", onClick: C, disabled: h, children: a.text("cancel") }),
      /* @__PURE__ */ s.jsx(re, { type: "submit", variant: "primary", disabled: h || R, children: a.text(h ? "savingEnvironment" : "publishBlueprint") })
    ] })
  ] }) }) });
}
function IT({ value: t, t: r, close: a }) {
  return /* @__PURE__ */ s.jsx(Gt, { open: !!t, onOpenChange: (o) => {
    o || a();
  }, children: t ? /* @__PURE__ */ s.jsx(Ar, { title: r.text("environmentDetails"), description: r.text("environmentDetailsDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ s.jsx(LS, { title: r.text("environmentFacts"), values: [[r.text("displayName"), t.displayName], [r.text("environmentId"), t.environmentId], [r.text("owner"), t.ownerUserId], [r.text("blueprint"), `${t.blueprintId}@${t.blueprintVersion}`], [r.text("status"), r.text(t.active ? "enabled" : "disabled")], [r.text("revision"), t.revision], [r.text("created"), r.dateTime(t.createdAtMilliseconds)], [r.text("updated"), r.dateTime(t.updatedAtMilliseconds)]] }) }) : null });
}
function MT({ value: t, t: r, close: a }) {
  return /* @__PURE__ */ s.jsx(Gt, { open: !!t, onOpenChange: (o) => {
    o || a();
  }, children: t ? /* @__PURE__ */ s.jsx(Ar, { title: r.text("blueprintDetails"), description: r.text("blueprintDetailsDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ s.jsx(LS, { title: r.text("blueprintFacts"), values: [[r.text("displayName"), t.displayName], [r.text("blueprint"), `${t.blueprintId}@${t.version}`], [r.text("repositoryBindingId"), t.repositoryBindingId], [r.text("executionProfile"), t.executionProfile], [r.text("workspaceDisk"), r.bytes(t.workspaceDiskBytes)], [r.text("codingAgent"), `${t.codingAgentProvider} · ${r.text(t.codingAgentMode)}`], [r.text("requestedModelId"), t.requestedModelId || r.text("notSpecified")], [r.text("revision"), t.revision], [r.text("created"), r.dateTime(t.createdAtMilliseconds)]] }) }) : null });
}
function Xy(t, r) {
  return { ...t, loading: !1, error: r instanceof ve ? r : new ve(503, "request_failed") };
}
function zT(t, r) {
  return t.status === 403 ? r.text("environmentForbidden") : t.status === 429 ? r.text("rateLimited") : r.text("environmentLoadFailed");
}
function PS(t, r) {
  return t.status === 403 ? r.text("environmentManageForbidden") : t.status === 409 ? r.text("environmentConflict") : t.status === 400 ? r.text("environmentInvalid") : r.text("environmentMutationFailed");
}
function LS({ title: t, values: r }) {
  return /* @__PURE__ */ s.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ s.jsx("h2", { children: t }),
    /* @__PURE__ */ s.jsx("dl", { children: r.map(([a, o]) => /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("dt", { children: a }),
      /* @__PURE__ */ s.jsx("dd", { children: o })
    ] }, a)) })
  ] });
}
function Ky({ primary: t, secondary: r }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ s.jsx("strong", { children: t }),
    /* @__PURE__ */ s.jsx("small", { children: r })
  ] });
}
function Ic({ active: t, t: r }) {
  return /* @__PURE__ */ s.jsx(hi, { tone: t ? "success" : "neutral", children: r.text(t ? "enabled" : "disabled") });
}
const US = { start: "启动", stop: "停止", restart: "重启", delete: "销毁" };
function GS(t, r) {
  if (!t.hasCapability("code.control_resources.read") || !ia(t) || t.userId !== r.userId)
    return [];
  switch (r.state) {
    case "ready":
      return ["stop", "restart"];
    case "stopped":
      return ["start", "delete"];
    case "failed":
      return ["start"];
    default:
      return [];
  }
}
function kT(t, r, a) {
  return GS(t, r).map((o) => ({
    key: o,
    label: US[o],
    danger: o === "delete",
    onClick: () => a({ action: o, item: r, runtime: !0 })
  }));
}
async function Qy(t, r, a) {
  const o = await Gp(
    t,
    { page: 1, pageSize: 100, sort: "updated_at", direction: "desc", userId: r.userId },
    a
  );
  if (o.total !== o.items.length || o.items.some((f) => f.userId !== r.userId))
    throw new ot("无法核对实例列表。");
  const c = o.items.find((f) => f.runtimeId === r.runtimeId);
  if (c && (c.fencingRevision !== r.fencingRevision || c.createdAtMilliseconds !== r.createdAtMilliseconds))
    throw new ot("实例已被替换，请刷新。");
  return c;
}
async function BT(t, { action: r, item: a }, o, c) {
  if (!GS(t, a).includes(r)) throw new ot("当前状态或权限不允许操作。");
  const f = await Qy(t, a, o);
  if ((f == null ? void 0 : f.state) !== a.state) throw new ot("实例状态已变化，请刷新。");
  const p = r === "restart" ? ["stop", "start"] : [r];
  for (const g of p) {
    o.throwIfAborted(), c("正在" + US[g] + "运行实例");
    const h = await t.request({
      audience: "praxis-control",
      path: "/api/control-management/v1/runtimes/action",
      init: {
        method: "POST",
        signal: o,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Idempotency-Key": "runtime-" + crypto.randomUUID()
        },
        body: JSON.stringify({
          runtime_id: a.runtimeId,
          execution_profile: a.executionProfile,
          fencing_revision: a.fencingRevision,
          action: g
        })
      }
    });
    if (!h.ok)
      throw new ot(
        h.status === 403 ? "缺少实例操作权限。" : h.status === 409 ? g === "delete" ? "请确认实例已停止且没有关联工作区。" : "请检查实例状态、工作区及运行中的任务，稍后重试。" : "服务暂不可用。"
      );
    const m = await h.json();
    if (m.runtime_id !== a.runtimeId || m.action !== g)
      throw new ot("实例操作回执不匹配。");
    for (; ; ) {
      const y = await Qy(t, a, o);
      if (!y) {
        if (g === "delete") return;
        throw new ot("实例不存在。");
      }
      if (g === "start" && y.state === "ready" || g === "stop" && y.state === "stopped") break;
      if (y.state === "failed") throw new ot("实例操作失败，请查看节点状态。");
      await wg(o);
    }
  }
}
const _c = { start: "启动", resume: "唤醒", stop: "停止", restart: "重启", delete: "销毁" };
function HT(t, r) {
  if (!ia(t) || t.userId !== r.userId) return [];
  switch (r.state) {
    case "ready":
      return ["stop", "restart", "delete"];
    case "stopped":
    case "unavailable":
    case "failed":
      return ["start", "delete"];
    case "sleeping":
      return ["resume", "delete"];
    default:
      return [];
  }
}
async function PT(t, { action: r, item: a }, o, c) {
  if (!HT(t, a).includes(r)) throw new ot("当前状态或权限不允许操作。");
  const f = a.workspaceId, p = await Op(t, f, o);
  if (!p || p.status !== a.state || p.activeRuntimeId !== a.runtimeId || p.createdAt !== a.createdAtMilliseconds)
    throw new ot("工作区已变化，请刷新后重试。");
  const g = r === "restart" ? ["stop", "start"] : [r];
  for (const h of g) {
    o.throwIfAborted(), c("正在" + _c[h] + "工作区"), await Co(
      t,
      h,
      { workspaceId: f, commandId: crypto.randomUUID(), ...h === "delete" ? { deleteData: !0 } : {} },
      o
    );
    const m = h === "stop" ? "stopped" : "ready";
    for (; ; ) {
      o.throwIfAborted();
      const y = h === "delete" ? await CS(t, o, { workspaceId: f }) : await Op(t, f, o);
      if (!y) {
        if (h === "delete") return;
        throw new ot("工作区不存在。");
      }
      if (y.activeRuntimeId !== a.runtimeId || y.createdAt !== p.createdAt)
        throw new ot("工作区已被替换。");
      if (h !== "delete" && y.status === m) break;
      if (y.status === "failed") throw new ot("工作区操作失败，请检查运行实例。");
      await wg(o);
    }
  }
}
function LT({
  host: t,
  selection: r,
  close: a
}) {
  const { item: o, action: c } = r, f = "runtime" in r, p = f ? r.item.runtimeId : r.item.workspaceId, g = f ? "运行实例" : "工作区", [h, m] = S.useState(""), [y, x] = S.useState(""), [w, b] = S.useState(""), [R, C] = S.useState(!1), j = S.useRef(null);
  S.useEffect(() => () => {
    var _;
    return (_ = j.current) == null ? void 0 : _.abort();
  }, []);
  async function D() {
    if (y || c === "delete" && h !== p) return;
    x("正在核对" + g);
    const _ = new AbortController();
    j.current = _;
    const T = AbortSignal.any([_.signal, AbortSignal.timeout(12e4)]);
    try {
      f ? await BT(t, r, T, x) : await PT(t, r, T, x), C(!0);
    } catch (A) {
      _.signal.aborted || b(
        T.aborted ? "等待超时，请刷新核对实际状态。" : A instanceof ot ? A.message : "无法核对操作结果，请刷新后重试。"
      );
    }
  }
  return /* @__PURE__ */ s.jsx(
    Gt,
    {
      open: !0,
      onOpenChange: (_) => {
        _ || a();
      },
      children: /* @__PURE__ */ s.jsxs(
        Gi,
        {
          title: _c[c] + g,
          description: f ? p : p + " · " + o.runtimeId,
          closeLabel: "关闭",
          children: [
            R ? /* @__PURE__ */ s.jsxs("p", { role: "status", children: [
              "已",
              _c[c],
              g,
              "并核对结果。"
            ] }) : w ? /* @__PURE__ */ s.jsxs("p", { role: "alert", children: [
              y,
              "时出错。",
              w
            ] }) : y ? /* @__PURE__ */ s.jsxs("p", { role: "status", children: [
              y,
              "… 已提交的命令会继续执行。",
              c === "restart" ? "停止等待可能使重启停在已停止状态，可手动启动。" : ""
            ] }) : c === "delete" ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              /* @__PURE__ */ s.jsx("p", { children: f ? "只允许销毁已经停止且没有关联工作区的实例。将移除计算资源与实例记录，保留持久数据卷。实例 ID 无法恢复。" : "将删除此工作区的本地目录和未推送的修改，无法撤销。远端仓库、其他工作区和共享实例保留。" }),
              /* @__PURE__ */ s.jsxs("label", { children: [
                "输入",
                g,
                " ID 确认销毁",
                /* @__PURE__ */ s.jsx(Fe, { value: h, onChange: (_) => m(_.target.value), autoComplete: "off" })
              ] })
            ] }) : f ? /* @__PURE__ */ s.jsxs("p", { children: [
              c === "start" ? "将重新分配计算资源。" : "请先停止此实例的所有工作区，确认任务已经结束。",
              c === "restart" ? "确认实例已停止后将再次启动。" : "",
              "持久数据卷会保留。"
            ] }) : /* @__PURE__ */ s.jsxs("p", { children: [
              c === "restart" ? "先停止工作区，确认已停止后再次启动。" : c === "stop" ? "将暂停当前工作区，请先保存进行中的任务。" : "将启动此工作区，必要时唤醒运行实例。",
              "工作区文件会保留。"
            ] }),
            /* @__PURE__ */ s.jsxs("div", { className: "pc-dialog__actions", children: [
              y && !R && !w && /* @__PURE__ */ s.jsx(re, { onClick: a, children: "停止等待并刷新" }),
              (!y || R || w) && /* @__PURE__ */ s.jsx(re, { onClick: a, children: y ? "关闭并刷新" : "取消" }),
              !y && /* @__PURE__ */ s.jsxs(
                re,
                {
                  variant: "primary",
                  disabled: c === "delete" && h !== p,
                  onClick: () => void D(),
                  children: [
                    "确认",
                    _c[c]
                  ]
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
const UT = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };
function GT({ host: t }) {
  const r = S.useMemo(() => vl(t.locale), [t.locale]), [a, o] = S.useState(UT), [c, f] = S.useState({ state: "", driver: "", userId: "", executionProfile: "" }), [p, g] = S.useState(!1), [h, m] = S.useState({ loading: !0 }), y = t.templatesAvailable !== !1 && t.hasCapability(ob) && t.hasCapability(Rc), [x, w] = S.useState(y && t.view === "blueprints" ? "templates" : "runtimes");
  function b(z) {
    t.selectResourceTab ? t.selectResourceTab(z === "templates") : w(z);
  }
  const R = S.useMemo(() => ({ ...t, view: "blueprints" }), [t]), [C, j] = S.useState(), [D, _] = S.useState(), [T, A] = S.useState(0);
  S.useEffect(() => {
    const z = new AbortController();
    return x === "runtimes" && (m((V) => ({ ...V, loading: !0, error: void 0 })), Gp(t, a, z.signal).then(
      (V) => m({ loading: !1, value: V, refreshedAt: Date.now() }),
      (V) => {
        z.signal.aborted || m((L) => QT(L, V));
      }
    )), () => z.abort();
  }, [t, a, T]);
  function O(z) {
    z.preventDefault();
    const V = c.userId.trim(), L = c.executionProfile.trim();
    if (![V, L].every((q) => q === "" || JT(q))) {
      g(!0);
      return;
    }
    g(!1), o((q) => ({
      ...q,
      page: 1,
      ...c.state ? { state: c.state } : { state: void 0 },
      ...c.driver ? { driver: c.driver } : { driver: void 0 },
      ...V ? { userId: V } : { userId: void 0 },
      ...L ? { executionProfile: L } : { executionProfile: void 0 }
    }));
  }
  function N() {
    f({ state: "", driver: "", userId: "", executionProfile: "" }), g(!1), o((z) => ({ ...z, page: 1, state: void 0, driver: void 0, userId: void 0, executionProfile: void 0 }));
  }
  return /* @__PURE__ */ s.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ s.jsx(
        pl,
        {
          title: r.text("title"),
          description: r.text("description"),
          help: r.text("tenantBoundary"),
          scope: r.text("tenantBoundaryDescription")
        }
      ),
      /* @__PURE__ */ s.jsxs(re, { onClick: () => A((z) => z + 1), disabled: x === "runtimes" && h.loading, children: [
        /* @__PURE__ */ s.jsx(dl, { "aria-hidden": "true", size: 15 }),
        r.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": r.text("title"), children: [
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", role: "tab", id: "resource-runtimes", "aria-controls": "resource-panel", tabIndex: x === "runtimes" ? 0 : -1, "aria-selected": x === "runtimes", onClick: () => b("runtimes"), children: r.text("runtimes") }),
      y && /* @__PURE__ */ s.jsx(re, { variant: "ghost", role: "tab", id: "resource-templates", "aria-controls": "resource-panel", tabIndex: x === "templates" ? 0 : -1, "aria-selected": x === "templates", onClick: () => b("templates"), children: r.text("imageTemplates") })
    ] }),
    /* @__PURE__ */ s.jsx("div", { id: "resource-panel", role: "tabpanel", "aria-labelledby": `resource-${x}`, children: x === "templates" && y ? /* @__PURE__ */ s.jsx(BS, { host: R, embeddedRefresh: T }) : /* @__PURE__ */ s.jsxs("section", { className: "pc-workspace", children: [
      /* @__PURE__ */ s.jsx(FT, { host: t, query: a, draft: c, setDraft: (z) => {
        f(z), g(!1);
      }, filterError: p, setQuery: o, apply: O, clear: N, t: r }),
      /* @__PURE__ */ s.jsx(VT, { host: t, operate: j, state: h, query: a, t: r, retry: () => A((z) => z + 1), select: _ }),
      /* @__PURE__ */ s.jsx($T, { state: h, query: a, setQuery: o, t: r })
    ] }) }),
    C && /* @__PURE__ */ s.jsx(LT, { host: t, selection: C, close: () => {
      j(void 0), A((z) => z + 1);
    } }),
    /* @__PURE__ */ s.jsx(YT, { value: D, t: r, close: () => _(void 0) })
  ] });
}
function FT({ host: t, query: r, draft: a, setDraft: o, filterError: c, setQuery: f, apply: p, clear: g, t: h }) {
  var x;
  const m = ["provisioning", "ready", "stopping", "stopped", "failed"], y = (w, b) => o({ ...a, [w]: b });
  return /* @__PURE__ */ s.jsxs("form", { className: "pc-toolbar", onSubmit: p, "aria-label": h.text("runtimeFilters"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("state") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: a.state, onChange: (w) => y("state", w.target.value), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "", children: h.text("allStates") }),
          m.map((w) => /* @__PURE__ */ s.jsx(ne, { value: w, children: h.text(w) }, w))
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("driver") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: a.driver, onChange: (w) => y("driver", w.target.value), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "", children: h.text("allDrivers") }),
          ["local_docker", "remote_docker", "kubernetes"].map((w) => /* @__PURE__ */ s.jsx(ne, { value: w, children: h.text(w) }, w))
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("userId") }),
        (x = t.choices) != null && x.members ? /* @__PURE__ */ s.jsx("praxis-choice", { config: {
          label: h.text("userId"),
          value: a.userId,
          load: t.choices.members,
          custom: !0,
          placeholder: h.text("filterUserPlaceholder"),
          onPick: (w) => {
            o({ ...a, userId: w });
          }
        } }) : /* @__PURE__ */ s.jsx(Fe, { value: a.userId, "aria-invalid": c || void 0, maxLength: 191, onChange: (w) => y("userId", w.target.value), placeholder: h.text("filterUserPlaceholder") })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("executionProfile") }),
        /* @__PURE__ */ s.jsx("praxis-choice", { config: {
          label: h.text("executionProfile"),
          value: a.executionProfile,
          placeholder: h.text("filterProfilePlaceholder"),
          custom: !0,
          load: (w) => Xp(t, w),
          onPick: (w) => o({ ...a, executionProfile: w })
        } })
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("sortBy") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: r.sort, onChange: (w) => f((b) => ({ ...b, page: 1, sort: w.target.value })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "updated_at", children: h.text("updated") }),
          /* @__PURE__ */ s.jsx(ne, { value: "created_at", children: h.text("created") }),
          /* @__PURE__ */ s.jsx(ne, { value: "state", children: h.text("state") }),
          /* @__PURE__ */ s.jsx(ne, { value: "user_id", children: h.text("userId") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("direction") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: r.direction, onChange: (w) => f((b) => ({ ...b, page: 1, direction: w.target.value })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "desc", children: h.text("descending") }),
          /* @__PURE__ */ s.jsx(ne, { value: "asc", children: h.text("ascending") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar__actions", children: [
        /* @__PURE__ */ s.jsx(re, { type: "button", variant: "ghost", onClick: g, children: h.text("clearFilters") }),
        /* @__PURE__ */ s.jsx(re, { type: "submit", variant: "primary", children: h.text("applyFilters") })
      ] })
    ] }),
    c ? /* @__PURE__ */ s.jsx("p", { className: "pc-filter-error", role: "alert", children: h.text("invalidFilter") }) : null
  ] });
}
function VT({ host: t, operate: r, state: a, query: o, t: c, retry: f, select: p }) {
  var h;
  const g = S.useMemo(() => [
    { id: "runtime", header: c.text("runtime"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(KT, { primary: XT(m.original.runtimeId, c.text("runtime")), secondary: m.original.executionProfile }) },
    { id: "user", header: c.text("userId"), cell: ({ row: m }) => m.original.userId === t.userId ? t.locale === "zh-CN" ? "我" : t.locale === "ja-JP" ? "自分" : "Me" : /* @__PURE__ */ s.jsx("code", { children: m.original.userId }) },
    { id: "status", header: c.text("status"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(Zy, { value: m.original.state, t: c }) },
    { id: "driver", header: c.text("driver"), cell: ({ row: m }) => c.text(m.original.driver) },
    { id: "resources", header: c.text("resources"), cell: ({ row: m }) => `${c.number(m.original.cpuCount)} ${c.text("cpu")} · ${c.bytes(m.original.memoryBytes)}` },
    { id: "updated", header: c.text("updated"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx("time", { dateTime: new Date(m.original.updatedAtMilliseconds).toISOString(), children: c.dateTime(m.original.updatedAtMilliseconds) }) },
    { id: "actions", header: c.text("actions"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(fl, { moreLabel: c.text("moreActions"), actions: kT(t, m.original, r) }) }
  ], [t, r, p, c]);
  return /* @__PURE__ */ s.jsx(qT, { data: ((h = a.value) == null ? void 0 : h.items) ?? [], columns: g, state: a, query: o, empty: c.text("emptyRuntimes"), loading: c.text("loadingRuntimes"), t: c, retry: f, rowId: (m) => m.runtimeId, select: p, mobile: (m) => /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx(Zy, { value: m.state, t: c }),
      /* @__PURE__ */ s.jsx("strong", { children: m.runtimeId }),
      /* @__PURE__ */ s.jsx(Dr, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ s.jsxs("span", { children: [
      m.userId,
      " · ",
      c.text(m.driver)
    ] }),
    /* @__PURE__ */ s.jsxs("small", { children: [
      c.number(m.cpuCount),
      " ",
      c.text("cpu"),
      " · ",
      c.bytes(m.memoryBytes),
      " · ",
      c.dateTime(m.updatedAtMilliseconds)
    ] })
  ] }) });
}
function qT({ data: t, columns: r, state: a, empty: o, loading: c, t: f, retry: p, rowId: g, select: h, mobile: m }) {
  const y = hl({ data: t, columns: r, getCoreRowModel: ml() });
  return a.loading && !a.value ? /* @__PURE__ */ s.jsx("div", { className: "pc-state", role: "status", children: c }) : a.error && !a.value ? /* @__PURE__ */ s.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ s.jsx("strong", { children: ZT(a.error, f) }),
    a.error.status !== 403 && /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: p, children: f.text("retry") })
  ] }) : /* @__PURE__ */ s.jsxs("div", { className: "pc-table-region", "aria-busy": a.loading, children: [
    a.error && a.value ? /* @__PURE__ */ s.jsxs("div", { className: "pc-stale", role: "status", children: [
      f.text("stale"),
      " ",
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: p, children: f.text("retry") })
    ] }) : null,
    t.length === 0 ? /* @__PURE__ */ s.jsx(gl, { children: o }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ s.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ s.jsx("thead", { children: y.getHeaderGroups().map((x) => /* @__PURE__ */ s.jsx("tr", { children: x.headers.map((w) => /* @__PURE__ */ s.jsx("th", { children: kn(w.column.columnDef.header, w.getContext()) }, w.id)) }, x.id)) }),
        /* @__PURE__ */ s.jsx("tbody", { children: y.getRowModel().rows.map((x) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => h(x.original), onKeyDown: (w) => {
          (w.key === "Enter" || w.key === " ") && (w.preventDefault(), h(x.original));
        }, children: x.getVisibleCells().map((w) => /* @__PURE__ */ s.jsx("td", { children: kn(w.column.columnDef.cell, w.getContext()) }, w.id)) }, g(x.original))) })
      ] }) }),
      /* @__PURE__ */ s.jsx("div", { className: "pc-mobile-list", children: t.map((x) => /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: () => h(x), children: m(x) }, g(x))) })
    ] })
  ] });
}
function $T({ state: t, query: r, setQuery: a, t: o }) {
  var h;
  const c = ((h = t.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(c / r.pageSize)), p = c === 0 ? 0 : (r.page - 1) * r.pageSize + 1, g = Math.min(c, r.page * r.pageSize);
  return !c && r.page === 1 ? null : /* @__PURE__ */ s.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ s.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(c) }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: r.pageSize, onChange: (m) => a((y) => ({ ...y, page: 1, pageSize: Number(m.target.value) })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "10", children: "10" }),
          /* @__PURE__ */ s.jsx(ne, { value: "20", children: "20" }),
          /* @__PURE__ */ s.jsx(ne, { value: "50", children: "50" }),
          /* @__PURE__ */ s.jsx(ne, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(re, { disabled: r.page <= 1 || t.loading, onClick: () => a((m) => ({ ...m, page: m.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ s.jsx("span", { children: o.text("pageNumber", { page: r.page, pages: f }) }),
      /* @__PURE__ */ s.jsx(re, { disabled: r.page >= f || t.loading, onClick: () => a((m) => ({ ...m, page: m.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function YT({ value: t, t: r, close: a }) {
  return /* @__PURE__ */ s.jsx(Gt, { open: !!t, onOpenChange: (o) => {
    o || a();
  }, children: t ? /* @__PURE__ */ s.jsxs(Ar, { title: r.text("runtimeDetails"), description: r.text("runtimeDetailsDescription"), closeLabel: r.text("close"), children: [
    /* @__PURE__ */ s.jsx(hc, { title: r.text("identity"), values: [[r.text("runtimeId"), t.runtimeId], [r.text("userId"), t.userId], [r.text("executionProfile"), t.executionProfile], [r.text("driver"), r.text(t.driver)]] }),
    /* @__PURE__ */ s.jsx(hc, { title: r.text("health"), values: [[r.text("status"), r.text(t.state)], [r.text("observed"), t.observedAtMilliseconds ? r.dateTime(t.observedAtMilliseconds) : r.text("notReported")], [r.text("created"), r.dateTime(t.createdAtMilliseconds)], [r.text("updated"), r.dateTime(t.updatedAtMilliseconds)]] }),
    /* @__PURE__ */ s.jsx(hc, { title: r.text("launchFacts"), values: [[r.text("imageReference"), t.imageReference], [r.text("imageDigest"), t.imageDigest], [r.text("securityProfile"), t.securityProfileRevision], [r.text("networkPolicy"), t.networkPolicyRevision], [r.text("fencingRevision"), r.number(t.fencingRevision)], [r.text("readOnlyRoot"), r.text(t.readOnlyRootFS ? "yes" : "no")]] }),
    /* @__PURE__ */ s.jsx(hc, { title: r.text("capacity"), values: [[r.text("cpu"), r.number(t.cpuCount)], [r.text("memory"), r.bytes(t.memoryBytes)], [r.text("volume"), r.bytes(t.volumeBytes)], [r.text("pidLimit"), r.number(t.pidLimit)], [r.text("idleTimeout"), r.duration(t.idleTimeoutMilliseconds)]] })
  ] }) : null });
}
function hc({ title: t, values: r }) {
  return /* @__PURE__ */ s.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ s.jsx("h2", { children: t }),
    /* @__PURE__ */ s.jsx("dl", { children: r.map(([a, o]) => /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("dt", { children: a }),
      /* @__PURE__ */ s.jsx("dd", { children: o })
    ] }, a)) })
  ] });
}
function XT(t, r) {
  return /^runtime_[a-f0-9]{20,}$/.test(t) ? r + " · " + t.slice(-6) : t;
}
function KT({ primary: t, secondary: r }) {
  return /* @__PURE__ */ s.jsxs("span", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ s.jsx("strong", { children: t }),
    /* @__PURE__ */ s.jsx("small", { children: r })
  ] });
}
function Zy({ value: t, t: r }) {
  const a = t === "ready" ? "success" : t === "failed" ? "danger" : ["provisioning", "stopping"].includes(t) ? "warning" : "neutral";
  return /* @__PURE__ */ s.jsx(hi, { tone: a, children: r.text(t) });
}
function QT(t, r) {
  const a = r instanceof ve ? r : new ve(503, "request_failed");
  return { ...t, value: a.status === 401 || a.status === 403 ? void 0 : t.value, loading: !1, error: a };
}
function ZT(t, r) {
  return (t == null ? void 0 : t.status) === 403 ? r.text("forbidden") : (t == null ? void 0 : t.status) === 429 ? r.text("rateLimited") : r.text("loadFailed");
}
function JT(t) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(t);
}
const WT = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };
function e2({ host: t }) {
  var j;
  const r = S.useMemo(() => vl(t.locale), [t.locale]), [a, o] = S.useState(WT), [c, f] = S.useState({ driver: "", userId: "", executionProfile: "" }), [p, g] = S.useState(!1), [h, m] = S.useState({ loading: !0 }), [y, x] = S.useState(), [w, b] = S.useState(0);
  S.useEffect(() => {
    const D = new AbortController();
    return m((_) => ({ ..._, loading: !0, error: void 0 })), cC(t, a, D.signal).then(
      (_) => m({ loading: !1, value: _ }),
      (_) => {
        D.signal.aborted || m((T) => s2(T, _));
      }
    ), () => D.abort();
  }, [t, a, w]);
  function R(D) {
    D.preventDefault();
    const _ = c.userId.trim(), T = c.executionProfile.trim();
    if (![_, T].every((A) => A === "" || u2(A))) {
      g(!0);
      return;
    }
    g(!1), o((A) => ({
      ...A,
      page: 1,
      ...c.driver ? { driver: c.driver } : { driver: void 0 },
      ..._ ? { userId: _ } : { userId: void 0 },
      ...T ? { executionProfile: T } : { executionProfile: void 0 }
    }));
  }
  function C() {
    f({ driver: "", userId: "", executionProfile: "" }), g(!1), o((D) => ({ ...D, page: 1, driver: void 0, userId: void 0, executionProfile: void 0 }));
  }
  return /* @__PURE__ */ s.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ s.jsx(
        pl,
        {
          title: r.text("infrastructureTitle"),
          description: r.text("infrastructureDescription"),
          help: r.text("infrastructureBoundary"),
          scope: r.text("infrastructureBoundaryDescription")
        }
      ),
      /* @__PURE__ */ s.jsxs(re, { onClick: () => b((D) => D + 1), disabled: h.loading, children: [
        /* @__PURE__ */ s.jsx(dl, { "aria-hidden": "true", size: 15 }),
        r.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pc-workspace", children: [
      /* @__PURE__ */ s.jsxs("form", { className: "pc-toolbar", onSubmit: R, children: [
        /* @__PURE__ */ s.jsxs("div", { className: "pc-filter-grid", children: [
          /* @__PURE__ */ s.jsxs("label", { children: [
            r.text("driver"),
            /* @__PURE__ */ s.jsxs(Ie, { value: c.driver, onChange: (D) => f((_) => ({ ..._, driver: D.target.value })), children: [
              /* @__PURE__ */ s.jsx(ne, { value: "", children: r.text("allDrivers") }),
              /* @__PURE__ */ s.jsx(ne, { value: "local_docker", children: r.text("local_docker") }),
              /* @__PURE__ */ s.jsx(ne, { value: "remote_docker", children: r.text("remote_docker") }),
              /* @__PURE__ */ s.jsx(ne, { value: "kubernetes", children: r.text("kubernetes") })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("label", { children: [
            r.text("userId"),
            (j = t.choices) != null && j.members ? /* @__PURE__ */ s.jsx("praxis-choice", { config: {
              label: r.text("userId"),
              value: c.userId,
              load: t.choices.members,
              custom: !0,
              placeholder: r.text("filterUserPlaceholder"),
              onPick: (D) => {
                g(!1), f({ ...c, userId: D });
              }
            } }) : /* @__PURE__ */ s.jsx(Fe, { value: c.userId, "aria-invalid": p || void 0, placeholder: r.text("filterUserPlaceholder"), onChange: (D) => {
              g(!1), f((_) => ({ ..._, userId: D.target.value }));
            } })
          ] }),
          /* @__PURE__ */ s.jsxs("label", { children: [
            r.text("executionProfile"),
            /* @__PURE__ */ s.jsx("praxis-choice", { config: {
              label: r.text("executionProfile"),
              value: c.executionProfile,
              placeholder: r.text("filterProfilePlaceholder"),
              custom: !0,
              load: (D) => Xp(t, D),
              onPick: (D) => f({ ...c, executionProfile: D })
            } })
          ] }),
          p ? /* @__PURE__ */ s.jsx("p", { className: "pc-filter-error", role: "alert", children: r.text("invalidFilter") }) : null
        ] }),
        /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar__controls", children: [
          /* @__PURE__ */ s.jsxs("label", { children: [
            r.text("sortBy"),
            /* @__PURE__ */ s.jsxs(Ie, { value: a.sort, onChange: (D) => o((_) => ({ ..._, page: 1, sort: D.target.value })), children: [
              /* @__PURE__ */ s.jsx(ne, { value: "updated_at", children: r.text("updated") }),
              /* @__PURE__ */ s.jsx(ne, { value: "state", children: r.text("status") }),
              /* @__PURE__ */ s.jsx(ne, { value: "user_id", children: r.text("userId") })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("label", { children: [
            r.text("direction"),
            /* @__PURE__ */ s.jsxs(Ie, { value: a.direction, onChange: (D) => o((_) => ({ ..._, page: 1, direction: D.target.value })), children: [
              /* @__PURE__ */ s.jsx(ne, { value: "desc", children: r.text("descending") }),
              /* @__PURE__ */ s.jsx(ne, { value: "asc", children: r.text("ascending") })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar__actions", children: [
            /* @__PURE__ */ s.jsx(re, { type: "button", variant: "ghost", onClick: C, children: r.text("clearFilters") }),
            /* @__PURE__ */ s.jsx(re, { type: "submit", variant: "primary", children: r.text("applyFilters") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(t2, { state: h, query: a, setQuery: o, retry: () => b((D) => D + 1), select: (D) => x((_) => _ === D ? void 0 : D), t: r })
    ] }),
    /* @__PURE__ */ s.jsx(n2, { value: y, close: () => x(void 0), t: r })
  ] });
}
function t2({ state: t, query: r, setQuery: a, retry: o, select: c, t: f }) {
  var y, x, w, b, R;
  const p = S.useMemo(() => [
    { header: f.text("runtimeId"), accessorKey: "runtimeId", cell: ({ row: C }) => /* @__PURE__ */ s.jsx(o2, { primary: C.original.runtimeId, secondary: C.original.executionProfile }) },
    { header: f.text("userId"), accessorKey: "userId" },
    { header: f.text("driver"), accessorKey: "driver", cell: ({ row: C }) => f.text(C.original.driver) },
    { header: f.text("runtime"), accessorKey: "runtimeState", cell: ({ row: C }) => /* @__PURE__ */ s.jsx(Jy, { value: C.original.runtimeState, t: f }) },
    { header: f.text("nodeHeartbeat"), accessorKey: "nodeState", cell: ({ row: C }) => /* @__PURE__ */ s.jsx(i2, { value: C.original.nodeState, t: f }) },
    { header: f.text("connectionPath"), accessorKey: "readiness", cell: ({ row: C }) => /* @__PURE__ */ s.jsx(r2, { value: C.original.readiness, t: f }) },
    { header: f.text("updated"), accessorKey: "updatedAtMilliseconds", cell: ({ row: C }) => f.dateTime(C.original.updatedAtMilliseconds) }
  ], [c, f]), g = hl({ data: ((y = t.value) == null ? void 0 : y.items) ?? [], columns: p, getCoreRowModel: ml(), manualPagination: !0, manualSorting: !0, rowCount: ((x = t.value) == null ? void 0 : x.total) ?? 0 }), h = ((w = t.value) == null ? void 0 : w.total) ?? 0, m = Math.max(1, Math.ceil(h / r.pageSize));
  return t.loading && !t.value ? /* @__PURE__ */ s.jsx("div", { className: "pc-state", role: "status", children: f.text("loadingInfrastructure") }) : t.error && !t.value ? /* @__PURE__ */ s.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ s.jsx("strong", { children: c2(t.error, f) }),
    t.error.status !== 403 && /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: o, children: f.text("retry") })
  ] }) : /* @__PURE__ */ s.jsxs("div", { className: "pc-table-region", children: [
    t.error && t.value ? /* @__PURE__ */ s.jsxs("div", { className: "pc-stale", children: [
      f.text("stale"),
      " ",
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: o, children: f.text("retry") })
    ] }) : null,
    ((b = t.value) == null ? void 0 : b.items.length) === 0 ? /* @__PURE__ */ s.jsx(gl, { children: f.text("emptyInfrastructure") }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ s.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ s.jsx("thead", { children: g.getHeaderGroups().map((C) => /* @__PURE__ */ s.jsx("tr", { children: C.headers.map((j) => /* @__PURE__ */ s.jsx("th", { children: kn(j.column.columnDef.header, j.getContext()) }, j.id)) }, C.id)) }),
        /* @__PURE__ */ s.jsx("tbody", { children: g.getRowModel().rows.map((C) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => c(C.original), onKeyDown: (j) => {
          (j.key === "Enter" || j.key === " ") && (j.preventDefault(), c(C.original));
        }, children: C.getVisibleCells().map((j) => /* @__PURE__ */ s.jsx("td", { children: kn(j.column.columnDef.cell, j.getContext()) }, j.id)) }, C.id)) })
      ] }) }),
      /* @__PURE__ */ s.jsx("div", { className: "pc-mobile-list", children: (R = t.value) == null ? void 0 : R.items.map((C) => /* @__PURE__ */ s.jsxs(re, { variant: "ghost", onClick: () => c(C), "aria-label": f.text("openDetails", { id: C.runtimeId }), children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx(Jy, { value: C.runtimeState, t: f }),
          /* @__PURE__ */ s.jsx("strong", { children: C.runtimeId }),
          /* @__PURE__ */ s.jsx(Dr, { "aria-hidden": "true", size: 15 })
        ] }),
        /* @__PURE__ */ s.jsxs("span", { children: [
          C.userId,
          " · ",
          f.text(C.driver)
        ] }),
        /* @__PURE__ */ s.jsxs("small", { children: [
          f.text("nodeHeartbeat"),
          ": ",
          Eg(C.nodeState, f),
          " · ",
          f.text("connectionPath"),
          ": ",
          Dg(C.readiness, f)
        ] })
      ] }, C.runtimeId)) })
    ] }),
    t.value && (h > 0 || r.page > 1) ? /* @__PURE__ */ s.jsxs("footer", { className: "pc-pagination", children: [
      /* @__PURE__ */ s.jsx("span", { children: f.text("pageSummary", { start: h === 0 ? 0 : (r.page - 1) * r.pageSize + 1, end: Math.min(r.page * r.pageSize, h), total: h }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "pc-pagination__controls", children: [
        /* @__PURE__ */ s.jsxs("label", { children: [
          /* @__PURE__ */ s.jsx("span", { children: f.text("rowsPerPage") }),
          /* @__PURE__ */ s.jsxs(Ie, { value: r.pageSize, onChange: (C) => a({ ...r, page: 1, pageSize: Number(C.target.value) }), children: [
            /* @__PURE__ */ s.jsx(ne, { value: "10", children: "10" }),
            /* @__PURE__ */ s.jsx(ne, { value: "20", children: "20" }),
            /* @__PURE__ */ s.jsx(ne, { value: "50", children: "50" }),
            /* @__PURE__ */ s.jsx(ne, { value: "100", children: "100" })
          ] })
        ] }),
        /* @__PURE__ */ s.jsx(re, { disabled: r.page <= 1, onClick: () => a({ ...r, page: r.page - 1 }), children: f.text("previous") }),
        /* @__PURE__ */ s.jsx("span", { children: f.text("pageNumber", { page: r.page, pages: m }) }),
        /* @__PURE__ */ s.jsx(re, { disabled: r.page >= m, onClick: () => a({ ...r, page: r.page + 1 }), children: f.text("next") })
      ] })
    ] }) : null
  ] });
}
function n2({ value: t, close: r, t: a }) {
  return /* @__PURE__ */ s.jsx(Gt, { open: !!t, onOpenChange: (o) => {
    o || r();
  }, children: t ? /* @__PURE__ */ s.jsxs(Ar, { title: a.text("infrastructureDetails"), description: a.text("infrastructureDetailsDescription"), closeLabel: a.text("close"), children: [
    /* @__PURE__ */ s.jsx(cp, { title: a.text("runtime"), values: [[a.text("runtimeId"), t.runtimeId], [a.text("userId"), t.userId], [a.text("executionProfile"), t.executionProfile], [a.text("driver"), a.text(t.driver)], [a.text("status"), a.text(t.runtimeState)], [a.text("updated"), a.dateTime(t.updatedAtMilliseconds)]] }),
    /* @__PURE__ */ s.jsx(cp, { title: a.text("nodeHeartbeat"), values: [[a.text("status"), Eg(t.nodeState, a)], [a.text("observed"), t.nodeLastSeenAtMilliseconds ? a.dateTime(t.nodeLastSeenAtMilliseconds) : a.text("notApplicable")]] }),
    /* @__PURE__ */ s.jsx(cp, { title: a.text("connectionPath"), values: [[a.text("connectionMode"), a2(t.connectionMode, a)], [a.text("readiness"), Dg(t.readiness, a)], [a.text("reason"), l2(t.reason, a)]] })
  ] }) : null });
}
function Jy({ value: t, t: r }) {
  const a = t === "ready" ? "success" : t === "failed" ? "danger" : t === "provisioning" || t === "stopping" ? "warning" : "neutral";
  return /* @__PURE__ */ s.jsx(hi, { tone: a, children: r.text(t) });
}
function i2({ value: t, t: r }) {
  const a = t === "online" || t === "busy" ? "success" : t === "stale" || t === "sleeping" ? "warning" : t === "offline" ? "danger" : "neutral";
  return /* @__PURE__ */ s.jsx(hi, { tone: a, children: Eg(t, r) });
}
function r2({ value: t, t: r }) {
  return /* @__PURE__ */ s.jsx(hi, { tone: t === "ready" ? "success" : t === "waiting" ? "warning" : "danger", children: Dg(t, r) });
}
function Eg(t, r) {
  return r.text({ not_applicable: "notApplicable", online: "nodeOnline", busy: "nodeBusy", sleeping: "nodeSleeping", offline: "nodeOffline", stale: "nodeStale", unknown: "nodeUnknown" }[t]);
}
function Dg(t, r) {
  return t === "ready" ? r.text("ready") : t === "waiting" ? r.text("waiting") : r.text("unavailable");
}
function a2(t, r) {
  return t === "runtime_gateway" ? r.text("runtimeGateway") : r.text("encryptedRelay");
}
function l2(t, r) {
  return r.text({ ready: "reasonReady", runtime_not_ready: "reasonRuntimeNotReady", gateway_not_configured: "reasonGatewayNotConfigured", node_unregistered: "reasonNodeUnregistered", node_stale: "reasonNodeStale", node_offline: "reasonNodeOffline", relay_unsupported: "reasonRelayUnsupported" }[t]);
}
function cp({ title: t, values: r }) {
  return /* @__PURE__ */ s.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ s.jsx("h2", { children: t }),
    /* @__PURE__ */ s.jsx("dl", { children: r.map(([a, o]) => /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("dt", { children: a }),
      /* @__PURE__ */ s.jsx("dd", { children: o })
    ] }, a)) })
  ] });
}
function o2({ primary: t, secondary: r }) {
  return /* @__PURE__ */ s.jsxs("span", { className: "pc-primary-cell", children: [
    /* @__PURE__ */ s.jsx("strong", { children: t }),
    /* @__PURE__ */ s.jsx("small", { children: r })
  ] });
}
function s2(t, r) {
  const a = r instanceof ve ? r : new ve(503, "request_failed");
  return { ...t, value: a.status === 401 || a.status === 403 ? void 0 : t.value, loading: !1, error: a };
}
function c2(t, r) {
  return (t == null ? void 0 : t.status) === 403 ? r.text("infrastructureForbidden") : (t == null ? void 0 : t.status) === 429 ? r.text("rateLimited") : r.text("infrastructureLoadFailed");
}
function u2(t) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(t);
}
function FS({ item: t, host: r, name: a }) {
  const o = (m, y, x) => r.locale === "zh-CN" ? m : r.locale === "ja-JP" ? x : y, c = {
    deleted: o("应用已卸载", "App uninstalled", "アプリを削除済み"),
    suspend: o("应用已暂停", "App suspended", "アプリ停止中"),
    removed: o("仓库已移出安装范围", "Repository removed", "対象リポジトリから除外"),
    selection: o("安装范围待核验", "Verify repository selection", "対象範囲を要確認")
  }, f = { governance: "Governance", merge: "Merge", code: "Code" }[t.Role], p = encodeURIComponent(a.split("/")[0]), g = "https://github.com/" + (t.Organization ? "organizations/" + p + "/" : "") + "settings/installations", h = t.Reason === "deleted" ? g : g + "/" + encodeURIComponent(t.InstallationID);
  return /* @__PURE__ */ s.jsxs("span", { children: [
    f,
    " · ",
    c[t.Reason],
    " · ",
    /* @__PURE__ */ s.jsxs("a", { href: h, target: "_blank", rel: "noreferrer", children: [
      o("安装设置", "Installation settings", "インストール設定"),
      " #",
      t.InstallationID,
      " ↗"
    ] })
  ] });
}
function VS({ host: t, url: r, push: a, after: o }) {
  const c = (g, h, m) => t.locale === "zh-CN" ? g : t.locale === "ja-JP" ? m : h, f = a.Deleted ? c("删除分支", "Branch deleted", "ブランチ削除") : a.Created ? c("创建分支", "Branch created", "ブランチ作成") : a.Forced ? c("强制推送", "Force push", "強制プッシュ") : c("推送", "Push", "プッシュ"), p = (g, h) => /^[a-f0-9]{40}$/.test(g) && !/^0+$/.test(g) ? /* @__PURE__ */ s.jsxs("a", { href: r + "/commit/" + g, target: "_blank", rel: "noreferrer", title: g, children: [
    h,
    " · ",
    g.slice(0, 10)
  ] }) : null;
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("span", { children: [
      f,
      " · ",
      a.Branch
    ] }),
    p(a.Before, c("变更前", "Before", "変更前")),
    p(o, c("变更后", "After", "変更後"))
  ] });
}
function d2({ host: t, changed: r }) {
  const a = (_, T, A) => t.locale === "zh-CN" ? _ : t.locale === "ja-JP" ? A : T, [o, c] = S.useState(), [f, p] = S.useState(), [g, h] = S.useState(!1), [m, y] = S.useState(!1), [x, w] = S.useState(""), [b, R] = S.useState(0);
  S.useEffect(() => {
    const _ = new AbortController();
    return c(void 0), y(!1), ZC(t, _.signal).then((T) => {
      _.signal.aborted || c(T);
    }).catch(() => {
      _.signal.aborted || y(!0);
    }), () => _.abort();
  }, [t, b]);
  function C() {
    w(""), p(void 0);
  }
  async function j(_) {
    if (_.preventDefault(), !(!o || g)) {
      y(!1), h(!0);
      try {
        if (f) {
          if (!/^[0-9]{6}$/.test(x)) return;
          const T = await WC(t, o, f.key, f.value, x);
          C(), c(T), r();
        } else {
          const T = il("connection"), A = await JC(t, o, T);
          p({ key: T, value: A });
        }
      } catch {
        C(), y(!0);
      } finally {
        h(!1);
      }
    }
  }
  if (!m && !(o != null && o.ClientID) && !(o != null && o.Active)) return null;
  const D = (f == null ? void 0 : f.value.github_login) ?? (o == null ? void 0 : o.Login);
  return /* @__PURE__ */ s.jsx("div", { className: "pc-gov pc-account", children: /* @__PURE__ */ s.jsxs("form", { onSubmit: j, children: [
    /* @__PURE__ */ s.jsx("span", { children: a("我的 GitHub 账号", "My GitHub account", "自分の GitHub アカウント") }),
    D && ((o == null ? void 0 : o.Active) || f) && /* @__PURE__ */ s.jsxs("a", { href: "https://github.com/" + D, target: "_blank", rel: "noreferrer", children: [
      "@",
      D,
      " · ID ",
      (f == null ? void 0 : f.value.github_id) ?? (o == null ? void 0 : o.ID),
      " ↗"
    ] }),
    o && !f && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(re, { disabled: g, type: "submit", variant: o.Active ? "ghost" : "primary", children: o.Active ? a("解除关联", "Disconnect", "連携解除") : a("关联 GitHub 账号", "Link GitHub account", "GitHub アカウントを連携") }),
      !o.Active && /* @__PURE__ */ s.jsx("small", { children: a("关联后仍需取得仓库授权。", "Repository access requires a separate grant.", "連携後もリポジトリの権限が必要です。") })
    ] }),
    f && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("small", { role: "status", children: [
        o != null && o.Active ? a("解除后停止新的受管访问，GitHub 原有权限不变。", "Disconnecting stops new managed access. Native GitHub permissions remain.", "新しい管理アクセスは停止します。GitHub 側の権限は残ります。") : a("请核对账号，关联后只能重新关联同一 ID。", "Check this account. Only the same ID can be linked again.", "同じ ID のみ再連携できます。アカウントを確認してください。"),
        " ",
        f.value.destination
      ] }),
      /* @__PURE__ */ s.jsx(
        Fe,
        {
          className: "pc-input",
          required: !0,
          autoFocus: !0,
          autoComplete: "one-time-code",
          inputMode: "numeric",
          pattern: "[0-9]{6}",
          maxLength: 6,
          placeholder: a("六位验证码", "Six-digit code", "6桁の確認コード"),
          "aria-label": a("账号验证码", "Account code", "アカウント確認コード"),
          value: x,
          disabled: g,
          onChange: (_) => w(_.target.value.replace(/[^0-9]/g, ""))
        }
      ),
      /* @__PURE__ */ s.jsx(re, { type: "submit", disabled: g || x.length !== 6, children: o != null && o.Active ? a("确认解除", "Confirm disconnect", "解除を確認") : a("确认关联", "Confirm link", "連携を確認") }),
      /* @__PURE__ */ s.jsx(re, { type: "button", variant: "ghost", disabled: g, onClick: C, children: a("取消", "Cancel", "キャンセル") })
    ] }),
    m && /* @__PURE__ */ s.jsxs("span", { role: "alert", children: [
      a("未能确认关联状态，请核对账号、验证器和成员配置。", "Check your account, authenticator and membership settings.", "アカウント、認証アプリ、メンバー設定を確認してください。"),
      /* @__PURE__ */ s.jsxs("a", { href: "#identity/account-security", target: "_blank", rel: "noreferrer", children: [
        a("账号安全", "Account security", "アカウントセキュリティ"),
        " ↗"
      ] }),
      /* @__PURE__ */ s.jsx(re, { type: "button", variant: "ghost", disabled: g, onClick: () => {
        R((_) => _ + 1), r();
      }, children: a("刷新状态", "Refresh status", "状態を更新") })
    ] })
  ] }) });
}
function f2({ host: t, repository: r, repo: a, member: o, login: c, role: f }) {
  var C, j, D;
  const p = (_, T, A) => t.locale === "zh-CN" ? _ : t.locale === "ja-JP" ? A : T, [g, h] = S.useState(), [m, y] = S.useState("closed"), x = S.useRef(null);
  S.useEffect(() => () => {
    var _;
    return (_ = x.current) == null ? void 0 : _.abort();
  }, []);
  async function w() {
    var T;
    if ((T = x.current) == null || T.abort(), h(void 0), m === "open") {
      y("closed");
      return;
    }
    const _ = new AbortController();
    x.current = _, y("loading");
    try {
      const A = await QC(t, r, o, _.signal);
      if (A.Login !== c || A.Role !== f) throw new Error("stale collaborator");
      _.signal.aborted || (h(A), y("open"));
    } catch {
      _.signal.aborted || y("failed");
    }
  }
  const b = encodeURIComponent(a.split("/")[0]), R = {
    config: p("配置清单", "Configuration", "設定"),
    ticket: p("审批单", "Access ticket", "承認申請"),
    Team: p("团队", "Team", "チーム"),
    Organization: p("组织", "Organization", "組織"),
    Repository: p("仓库", "Repository", "リポジトリ"),
    Owner: p("所有者", "Owner", "所有者"),
    read: p("工作区读取", "Workspace read", "読み取り"),
    manage: p("管理", "Manage", "管理"),
    review: p("审查", "Review", "レビュー"),
    merge: p("合并", "Merge", "マージ"),
    publish: p("受管发布", "Publish", "公開")
  };
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx(re, { "aria-expanded": !!g, disabled: m === "loading", onClick: w, children: g ? p("收起", "Collapse", "閉じる") : m === "loading" ? p("核验中…", "Checking…", "確認中…") : p("查看权限来源", "Access sources", "権限の付与元") }),
    m === "failed" && /* @__PURE__ */ s.jsx("small", { role: "alert", children: p("无法核验，请刷新成员列表", "Unable to verify. Refresh members.", "メンバーを再読み込みしてください") }),
    g && /* @__PURE__ */ s.jsxs("div", { className: "pc-sources", children: [
      /* @__PURE__ */ s.jsxs("strong", { children: [
        "GitHub · ",
        g.Role
      ] }),
      g.Partial && /* @__PURE__ */ s.jsx("small", { role: "alert", children: p("来源不完整，仍可能有组织或其他授权。", "Partial results. Other access may remain.", "一部の付与元のみ確認済みです。") }),
      (C = g.Sources) == null ? void 0 : C.map((_) => /* @__PURE__ */ s.jsxs(
        "a",
        {
          target: "_blank",
          rel: "noreferrer",
          href: _.Kind === "Team" ? "https://github.com/orgs/" + b + "/teams/" + encodeURIComponent(_.Name) + "/members" : _.Kind === "Organization" ? "https://github.com/organizations/" + b + "/settings/member_privileges" : "https://github.com/" + a + "/settings/access",
          children: [
            R[_.Kind],
            " · ",
            _.Name,
            " · ",
            _.RoleName || _.Permission,
            " ↗"
          ]
        },
        _.Kind + _.ID
      )),
      /* @__PURE__ */ s.jsxs("strong", { children: [
        "Praxis · ",
        g.User || p("未关联", "Unlinked", "未連携")
      ] }),
      g.TeamReadUnverified && /* @__PURE__ */ s.jsx("small", { role: "alert", children: p("团队读取权未完全核实", "Team read not fully verified", "チーム権限の一部は未確認です") }),
      /* @__PURE__ */ s.jsx("span", { children: g.Frozen ? p("已冻结", "Frozen", "凍結中") : ((j = g.Allowed) == null ? void 0 : j.map((_) => R[_]).join(" · ")) || p("无已核验权限", "No verified grants", "確認済みの権限なし") }),
      (D = g.Grants) == null ? void 0 : D.map((_, T) => /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsxs("span", { children: [
          _.Deny ? p("拒绝", "Deny", "拒否") : p("允许", "Allow", "許可"),
          " · ",
          R[_.Action],
          _.TeamID > 0 ? " · " + R.Team + " #" + _.TeamID : " · " + R[_.Origin],
          !_.Until.startsWith("0001-") && " · " + new Date(_.Until).toLocaleString(t.locale)
        ] }),
        _.Action === "read" && !g.TeamReadUnverified && /* @__PURE__ */ s.jsx("small", { children: _.ReadWithout ? p("移除此项后，工作区仍可读取", "Workspace read remains after removal", "削除後も読み取り可能") : p("移除此项后，工作区不可读取", "No workspace read after removal", "削除後は読み取り不可") })
      ] }, T)),
      /* @__PURE__ */ s.jsxs("small", { children: [
        p("仅模拟移除单项 Praxis 授权，GitHub 权限保持不变。", "Preview removes one Praxis grant only. GitHub access stays unchanged.", "Praxis 権限のみの削除予測です。GitHub は変更しません。"),
        " · ",
        new Date(g.CheckedAt).toLocaleString(t.locale)
      ] })
    ] })
  ] });
}
function Wy({ locale: t }) {
  const r = (b, R, C) => t === "zh-CN" ? b : t === "ja-JP" ? C : R, [a, o] = S.useState(""), [c, f] = S.useState("read"), [p, g] = S.useState(() => /^https?:$/.test(window.location.protocol) ? window.location.origin : ""), h = !a || /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(a) && !a.includes("--");
  let m = "";
  try {
    const b = new URL(p);
    (b.protocol === "https:" || b.protocol === "http:" && ["localhost", "127.0.0.1"].includes(b.hostname)) && !b.username && !b.password && b.pathname === "/" && !b.search && !b.hash && (m = b.origin + "/");
  } catch {
  }
  const y = "https://github.com/" + (a ? "organizations/" + a + "/" : "") + "settings/", x = m.startsWith("https://"), w = (b, R) => {
    const C = new URLSearchParams({ url: m, public: "false", webhook_active: "false", ...R });
    if (b === "Code" && C.set("callback_urls[]", m), x) {
      C.set("webhook_active", "true"), C.set("webhook_url", m + "api/github/v1/webhook");
      for (const j of b === "Code" ? [] : b === "Merge" ? ["push"] : ["repository", "member", "repository_ruleset", "pull_request", "pull_request_review", ...a ? ["team"] : []])
        C.append("events[]", j);
    }
    return /* @__PURE__ */ s.jsxs("li", { children: [
      /* @__PURE__ */ s.jsxs("a", { href: y + "apps/new?" + C, target: "_blank", rel: "noreferrer", children: [
        b,
        " ↗"
      ] }),
      /* @__PURE__ */ s.jsx("small", { children: Object.entries(R).map(([j, D]) => j + " · " + D).join(" / ") })
    ] });
  };
  return /* @__PURE__ */ s.jsxs("div", { className: "pc-setup", children: [
    /* @__PURE__ */ s.jsx("strong", { children: r("1. 选择安装范围", "1. Choose installation scope", "1. インストール先") }),
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        r("组织名（个人账号留空）", "Organization (blank for personal)", "組織名（個人は空欄）"),
        /* @__PURE__ */ s.jsx(Fe, { value: a, onChange: (b) => o(b.target.value.trim()), placeholder: "acme" })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        r("控制台根地址", "Console origin", "コンソール URL"),
        /* @__PURE__ */ s.jsx(Fe, { value: p, onChange: (b) => g(b.target.value.trim()), placeholder: "https://praxis.example.com" })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        r("治理权限", "Governance permissions", "管理権限"),
        /* @__PURE__ */ s.jsxs(Ie, { value: c, onChange: (b) => f(b.target.value), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "read", children: r("只读盘点", "Read-only inventory", "読み取り専用") }),
          /* @__PURE__ */ s.jsx(ne, { value: "write", children: r("管理权限与规则", "Manage access and rules", "権限とルールの管理") })
        ] })
      ] })
    ] }),
    !h || !m ? /* @__PURE__ */ s.jsx("span", { role: "alert", children: r("请核对组织名和 HTTPS 根地址，本地开发可用 localhost 或 127.0.0.1。", "Check the organization and HTTPS origin. Localhost and 127.0.0.1 allow HTTP.", "組織名と HTTPS URL を確認してください。ローカル開発は HTTP も利用可能です。") }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("strong", { children: r("2. 分别注册 GitHub App", "2. Register separate GitHub Apps", "2. GitHub App を個別に登録") }),
      /* @__PURE__ */ s.jsx("small", { children: r("链接会预填权限。只读盘点仅需 Governance。启用发布与合并前请另外安装 Code 和 Merge。", "Links prefill permissions. Inventory only needs Governance. Install Code and Merge before enabling publication and merging.", "権限を事前入力します。棚卸しには Governance のみ必要です。公開とマージには Code と Merge も導入してください。") }),
      /* @__PURE__ */ s.jsxs("ul", { children: [
        w("Governance", { administration: c, pull_requests: "read", ...a ? { members: "read" } : {} }),
        c === "write" && w("Code", { contents: "write", pull_requests: "write" }),
        c === "write" && w("Merge", { checks: "write", contents: "write", pull_requests: "read" })
      ] }),
      /* @__PURE__ */ s.jsx("small", { children: x ? r("为每个接收事件的应用设置独立 Webhook 密钥，并在服务端分别保管。", "Set a separate webhook secret for each subscribed app and store each secret on the server.", "アプリごとに個別の Webhook シークレットを設定し、サーバー側で保管してください。") : r("本地地址未启用 Webhook。联调需配置外部 HTTPS 入口。", "Webhook disabled for local HTTP. Configure external HTTPS for integration.", "ローカル HTTP では Webhook 無効。外部 HTTPS が必要です。") }),
      /* @__PURE__ */ s.jsx("strong", { children: r("3. 安装并核验", "3. Install and verify", "3. インストールと確認") }),
      /* @__PURE__ */ s.jsx("span", { children: r("每个应用仅安装到指定仓库。将 App ID、安装 ID、仓库 ID 和各自的私钥文件路径配置到 Control，重新加载服务后刷新本页。", "Install each app only on selected repositories. Configure app, installation and repository IDs and separate key paths in Control. Reload the service and refresh.", "対象リポジトリのみに導入し、各 ID と個別の鍵パスを Control に設定してサービスと画面を再読み込みしてください。") }),
      /* @__PURE__ */ s.jsxs("a", { href: y + "installations", target: "_blank", rel: "noreferrer", children: [
        r("管理安装范围", "Manage installations", "インストールを管理"),
        " ↗"
      ] })
    ] })
  ] });
}
function eb({ locale: t, repo: r, owner: a, security: o }) {
  if (!a && !o) return null;
  const c = r.split("/")[0], f = (p, g) => /* @__PURE__ */ s.jsxs(
    "a",
    {
      href: "https://github.com/orgs/" + encodeURIComponent(c) + "/teams/" + encodeURIComponent(p.Slug) + "/members",
      target: "_blank",
      rel: "noreferrer",
      title: "GitHub ID · " + p.ID,
      children: [
        g,
        " · @",
        p.Slug
      ]
    }
  );
  return /* @__PURE__ */ s.jsxs("span", { className: "pc-review-teams", children: [
    a && f(a, t === "zh-CN" ? "负责人团队" : t === "ja-JP" ? "責任者チーム" : "Owner team"),
    o && f(o, t === "zh-CN" ? "安全审核团队" : t === "ja-JP" ? "セキュリティチーム" : "Security team")
  ] });
}
function p2({ host: t, id: r, number: a, head: o, base: c, url: f, canMerge: p, merge: g, teamLinks: h }) {
  var T;
  const m = (A, O, N) => t.locale === "zh-CN" ? A : t.locale === "ja-JP" ? N : O, [y, x] = S.useState(), [w, b] = S.useState(!1), [R, C] = S.useState(!1), j = S.useRef(null);
  S.useEffect(() => () => {
    var A;
    return (A = j.current) == null ? void 0 : A.abort();
  }, []);
  async function D() {
    var O;
    const A = new AbortController();
    (O = j.current) == null || O.abort(), j.current = A, b(!0), C(!1), x(void 0);
    try {
      const N = await KC(t, r, a, A.signal);
      A.signal.aborted || x(N);
    } catch {
      A.signal.aborted || C(!0);
    } finally {
      A.signal.aborted || b(!1);
    }
  }
  const _ = [];
  return y && ((y.Head !== o || y.Base !== c) && _.push(m("提交或基线已变化，请刷新仓库", "Head or base changed. Refresh the repository.", "変更があります。再読み込みしてください")), y.Independent || _.push(m("需要独立操作人", "An independent operator is required", "独立した担当者が必要です")), y.Mergeable || _.push(m("请检查冲突、基线或 GitHub 计算状态", "Check conflicts, base or pending GitHub calculation", "競合やベースの状態を確認してください")), y.ChangesRequested && _.push(m("仍有修改请求", "Changes requested", "変更依頼あり")), y.Accepted < y.Required && _.push(m("有效审批不足", "More approvals required", "承認不足")), y.Sensitive && (y.CanFillBothRoles || _.push(m("当前无法选出两位独立审核人，请核对团队和仓库授权", "No eligible independent pair. Check team membership and repository grants.", "独立した 2 名を選べません。チームと権限を確認してください")), y.HasOwner || _.push(m("缺少负责人审批", "Owner approval required", "責任者の承認が必要です")), y.HasSecurity || _.push(m("缺少安全审核人审批", "Security approval required", "セキュリティ承認が必要です")), y.HasOwner && y.HasSecurity && !y.IndependentRoles && _.push(m("负责人和安全审核人必须是两个人", "Owner and security votes must be from different people", "責任者とセキュリティ担当者は別人が必要です"))), y.ChecksVerified ? (T = y.FailedChecks) != null && T.length && _.push(m("未通过或缺失的检查", "Missing or failed checks", "未完了のチェック") + " · " + y.FailedChecks.join(", ")) : _.push(m("无法核验 CI", "CI could not be verified", "CI を確認できません"))), /* @__PURE__ */ s.jsxs("div", { className: "pc-pr-readiness", children: [
    /* @__PURE__ */ s.jsx(re, { variant: "ghost", disabled: w, onClick: D, children: w ? m("核验中…", "Checking…", "確認中…") : m("检查合并条件", "Check merge requirements", "マージ条件を確認") }),
    R && /* @__PURE__ */ s.jsx("span", { role: "alert", children: m("无法核验，请检查 PR 状态、目标分支、保护文件和权限。", "Check the PR state, base branch, protected files and permissions.", "PR、対象ブランチ、保護ファイルと権限を確認してください。") }),
    y && /* @__PURE__ */ s.jsxs("span", { role: "status", children: [
      y.Sensitive && /* @__PURE__ */ s.jsxs("strong", { children: [
        m("敏感变更", "Sensitive changes", "重要な変更"),
        " · "
      ] }),
      m("有效审批", "Verified reviews", "有効な承認"),
      " ",
      y.Accepted,
      "/",
      y.Required,
      _.length ? " · " + _.join(" · ") : m(" · 预检通过，合并时重新核验", " · Preflight passed. Rechecked at merge.", " · 事前確認済み。マージ時に再確認します")
    ] }),
    (y == null ? void 0 : y.Sensitive) && /* @__PURE__ */ s.jsxs("small", { children: [
      m("符合条件的负责人", "Eligible owners", "対象責任者"),
      " ",
      y.OwnerCandidates,
      " · ",
      m("安全审核人", "Security reviewers", "セキュリティ担当者"),
      " ",
      y.SecurityCandidates
    ] }),
    ((y == null ? void 0 : y.Sensitive) || R) && h,
    y && /* @__PURE__ */ s.jsxs("details", { className: "pc-changes", children: [
      /* @__PURE__ */ s.jsxs("summary", { children: [
        m("变更文件", "Changed files", "変更ファイル"),
        " · ",
        y.ChangedFiles
      ] }),
      y.Files.map((A) => /* @__PURE__ */ s.jsxs("div", { children: [
        A.Sensitive && /* @__PURE__ */ s.jsxs("strong", { children: [
          m("敏感", "Sensitive", "重要"),
          " · "
        ] }),
        /* @__PURE__ */ s.jsx("code", { children: /* @__PURE__ */ s.jsxs("bdi", { children: [
          A.Previous && A.Previous + " → ",
          A.Filename
        ] }) }),
        " · ",
        A.Status
      ] }, A.Filename)),
      y.ChangedFiles > y.Files.length && /* @__PURE__ */ s.jsx("small", { children: m("仅展示前 20 项，敏感文件优先", "First 20 shown, sensitive files first", "重要なファイルを優先して 20 件表示") }),
      /* @__PURE__ */ s.jsx("a", { href: f + "/files", target: "_blank", rel: "noreferrer", children: m("查看完整差异", "Full diff", "差分を表示") })
    ] }),
    (y || R) && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("a", { href: f, target: "_blank", rel: "noreferrer", children: m("查看审查", "Reviews", "レビュー") }),
      /* @__PURE__ */ s.jsx("a", { href: f + "/checks", target: "_blank", rel: "noreferrer", children: m("查看检查", "Checks", "チェック") })
    ] }),
    y && p && !_.length && g
  ] });
}
function Bp({ policy: t, locale: r }) {
  var f;
  if (!t) return null;
  const a = (p, g, h) => r === "zh-CN" ? p : r === "ja-JP" ? h : g, o = [a("默认分支", "Default branch", "既定ブランチ"), ...t.Branches ?? []], c = ["Praxis / Approval", ...t.CI.map((p) => p.context + " (App " + p.integration_id + ")")];
  return /* @__PURE__ */ s.jsxs("span", { className: "pc-rule-summary", children: [
    /* @__PURE__ */ s.jsx("span", { children: o.join(" · ") }),
    /* @__PURE__ */ s.jsxs("span", { children: [
      a("最低审批人数", "Minimum approvals", "最低承認数"),
      " · ",
      t.Reviews,
      " · CODEOWNERS"
    ] }),
    !!((f = t.SensitivePaths) != null && f.length) && /* @__PURE__ */ s.jsxs("span", { children: [
      a("负责人和安全审核人分别批准", "Independent owner and security approvals", "責任者とセキュリティ担当者の個別承認"),
      " · ",
      t.SensitivePaths.join(", ")
    ] }),
    /* @__PURE__ */ s.jsxs("span", { children: [
      a("必需检查", "Required checks", "必須チェック"),
      " · ",
      c.join(" · ")
    ] }),
    /* @__PURE__ */ s.jsxs("span", { children: [
      a("禁止直推、强推和上游同步例外，仅允许 squash 合并", "No direct pushes, force pushes or upstream sync exception. Squash only.", "直接・強制プッシュと上流同期の例外を禁止。スカッシュのみ"),
      t.Signed && " · " + a("签名提交", "Signed commits", "署名付きコミット"),
      t.Linear && " · " + a("线性历史", "Linear history", "線形履歴")
    ] })
  ] });
}
function Ag({ plan: t, locale: r }) {
  var c, f, p;
  const a = (g, h, m) => r === "zh-CN" ? g : r === "ja-JP" ? m : h, o = {
    queue: a("默认分支要求进入合并队列，队列执行身份尚未核验。保留现有队列，暂停受管合并。", "Merge queue required. Queue identity is unverified. Managed merge is paused.", "既定ブランチでマージキューが必須です。実行者を確認できるまで管理マージを停止します。"),
    disabled: a("仓库未启用 squash 合并", "Squash merging is disabled in repository settings", "リポジトリでスカッシュが無効です"),
    restricted: a("默认分支的生效规则不允许 squash 合并", "Effective default branch rules prohibit squash merging", "既定ブランチのルールでスカッシュが禁止されています"),
    unverified: a("无法核验仓库的 squash 合并设置", "Cannot verify squash merge settings", "スカッシュ設定を確認できません")
  };
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    t.MergeBlock && /* @__PURE__ */ s.jsx("small", { role: "alert", children: o[t.MergeBlock] || o.unverified }),
    !!((c = t.HiddenBypass) != null && c.length) && /* @__PURE__ */ s.jsxs("small", { role: "alert", children: [
      a("无法核验例外名单，请检查治理应用权限和 VerifyBypass 配置", "Cannot verify bypass actors. Check governance app permissions and VerifyBypass.", "例外リストを確認できません。アプリ権限と VerifyBypass を確認してください"),
      " · ",
      t.HiddenBypass.join(", ")
    ] }),
    !!((f = t.Inactive) != null && f.length) && /* @__PURE__ */ s.jsxs("small", { role: "alert", children: [
      a("默认分支生效规则与模板不符", "Effective default branch rules differ from template", "既定ブランチの有効ルールが一致しません"),
      " · ",
      t.Inactive.join(", ")
    ] }),
    !!((p = t.Conflicts) != null && p.length) && /* @__PURE__ */ s.jsxs("small", { role: "alert", children: [
      a("同名规则冲突", "Name conflict or drift", "同名ルールの競合"),
      " · ",
      t.Conflicts.join(", ")
    ] })
  ] });
}
function g2({ rule: t, active: r, repo: a, locale: o }) {
  var y, x;
  const c = (w, b, R) => o === "zh-CN" ? w : o === "ja-JP" ? R : b, f = a.split("/")[0], p = t.source_type === "Repository" && ((y = t.source) == null ? void 0 : y.toLowerCase()) === a.toLowerCase(), g = t.source_type === "Organization" && ((x = t.source) == null ? void 0 : x.toLowerCase()) === f.toLowerCase(), h = p ? "https://github.com/" + a + "/settings/rules/" + t.id : g ? "https://github.com/organizations/" + encodeURIComponent(f) + "/settings/rules/" + t.id : "", m = r == null ? void 0 : r.filter((w) => {
    var b;
    return w.ruleset_id === t.id && w.ruleset_source_type === t.source_type && w.ruleset_source.toLowerCase() === ((b = t.source) == null ? void 0 : b.toLowerCase());
  });
  return /* @__PURE__ */ s.jsxs("div", { children: [
    /* @__PURE__ */ s.jsxs("span", { className: "pc-rule-summary", children: [
      h ? /* @__PURE__ */ s.jsxs("a", { href: h, target: "_blank", rel: "noreferrer", children: [
        t.name,
        " ↗"
      ] }) : /* @__PURE__ */ s.jsx("strong", { children: t.name }),
      /* @__PURE__ */ s.jsxs("small", { children: [
        p ? c("仓库", "Repository", "リポジトリ") : g ? c("继承自组织", "Organization", "組織から継承") : t.source_type || c("来源未核验", "Unknown source", "付与元未確認"),
        " · ",
        t.source
      ] }),
      !!(m != null && m.length) && /* @__PURE__ */ s.jsxs("small", { children: [
        c("默认分支已生效", "Active on default branch", "既定ブランチで有効"),
        " · ",
        m.map((w) => w.type).join(", ")
      ] }),
      !(m != null && m.length) && t.target === "branch" && /* @__PURE__ */ s.jsx("small", { children: m ? c("未出现在默认分支生效规则中", "Not active on default branch", "既定ブランチで無効") : c("默认分支未核验", "Default branch unverified", "既定ブランチ未確認") })
    ] }),
    /* @__PURE__ */ s.jsx("code", { children: t.enforcement })
  ] });
}
function Mc({ plan: t, repo: r, locale: a }) {
  var p, g, h, m;
  if (!((p = t.Repairs) != null && p.length) && !((g = t.Missing) != null && g.length)) return null;
  const o = (y, x, w) => a === "zh-CN" ? y : a === "ja-JP" ? w : x, c = {
    activate: o("重新启用", "Reactivate", "再有効化"),
    "remove-extra-bypass": o("移除模板外的例外", "Remove extra bypasses", "追加の例外を削除"),
    "require:deletion": o("禁止删除", "Block deletion", "削除を禁止"),
    "require:non_fast_forward": o("禁止强推", "Block force pushes", "強制プッシュを禁止"),
    "require:required_signatures": o("强制提交签名", "Require signed commits", "署名を必須化"),
    "require:required_linear_history": o("强制线性历史", "Require linear history", "直線履歴を必須化"),
    "require:pull_request": o("恢复 PR 审批要求", "Restore PR review requirements", "PR 承認要件を復元"),
    "require:required_status_checks": o("恢复必需检查", "Restore required checks", "必須チェックを復元"),
    "require:update": o("恢复分支更新限制", "Restore update restrictions", "更新制限を復元"),
    "tighten:require_code_owner_review": o("恢复 CODEOWNERS 审批", "Require code owner review", "コード所有者承認を必須化"),
    "tighten:require_last_push_approval": o("最新推送需他人批准", "Require approval of the latest push", "最新のプッシュの承認を必須化"),
    "tighten:dismiss_stale_reviews_on_push": o("新推送使旧审批失效", "Dismiss stale reviews", "古い承認を無効化"),
    "tighten:required_review_thread_resolution": o("要求解决所有讨论", "Resolve all conversations", "全スレッドの解決を必須化")
  };
  function f(y) {
    const x = /^reviews:(\d+):(\d+)$/.exec(y);
    return x ? o("最低审批人数", "Minimum approvals", "最低承認数") + " " + x[1] + " → " + x[2] : c[y] ?? y;
  }
  return /* @__PURE__ */ s.jsxs("span", { className: "pc-rule-summary", children: [
    (h = t.Missing) == null ? void 0 : h.map((y) => /* @__PURE__ */ s.jsxs("span", { children: [
      o("新增", "Create", "新規作成"),
      " · ",
      y
    ] }, y)),
    (m = t.Repairs) == null ? void 0 : m.map((y) => /* @__PURE__ */ s.jsxs("span", { children: [
      /* @__PURE__ */ s.jsxs("a", { href: "https://github.com/" + r + "/settings/rules/" + y.ID, target: "_blank", rel: "noreferrer", children: [
        y.Name,
        " #",
        y.ID,
        " ↗"
      ] }),
      " · ",
      y.Changes.map(f).join(" · ")
    ] }, y.ID))
  ] });
}
function m2(t, r) {
  var a, o;
  return !t || t.Template !== r.Template || t.FullName !== r.FullName ? { status: "stale" } : t.Frozen ? { status: "frozen" } : t.Status === "forbidden" || t.Status === "inventory" && !t.CanManage ? { status: "denied" } : t.Status !== "inventory" || !((a = t.State) != null && a.Revision) || !((o = t.Plan) != null && o.Fingerprint) ? { status: "failed" } : t.Plan.Conflict ? { status: "conflict", repo: t } : t.Plan.Current ? { status: "current", repo: t } : Object.values(t.State.Tickets).some((c) => c.State === "pending" && c.Request.Evidence.Kind === "policy") ? { status: "pending", repo: t } : { status: "ready", repo: t, key: il("connection") };
}
function h2({ host: t, rows: r, open: a }) {
  const o = (O, N, z) => t.locale === "zh-CN" ? O : t.locale === "ja-JP" ? z : N, c = Array.from(new Set(r.flatMap((O) => O.Template ? [O.Template] : []))).sort(), [f, p] = S.useState(c[0]), [g, h] = S.useState([]), [m, y] = S.useState({}), [x, w] = S.useState(""), [b, R] = S.useState(!1), C = S.useRef(null);
  S.useEffect(() => () => {
    var O;
    return (O = C.current) == null ? void 0 : O.abort();
  }, []);
  const j = r.filter((O) => O.Template === f), D = j.filter((O) => g.includes(O.ID)), _ = (O) => D.filter((N) => {
    var z;
    return ((z = m[N.ID]) == null ? void 0 : z.status) === O;
  }).length, T = {
    ready: o("可申请", "Ready", "申請可能"),
    submitted: o("已提交，等待双人审批", "Submitted for two approvals", "承認待ち（2 名）"),
    pending: o("已有待审批申请", "Already pending", "申請済み"),
    current: o("已生效", "Already applied", "適用済み"),
    conflict: o("保护核验未通过", "Protection verification failed", "保護の確認に失敗"),
    frozen: o("已冻结", "Frozen", "凍結中"),
    denied: o("权限或套餐不支持", "Insufficient permissions or plan", "権限またはプラン不足"),
    failed: o("核验失败，请重新预览", "Verification failed. Preview again.", "確認に失敗しました"),
    unknown: o("提交结果未确认", "Submission unconfirmed", "結果未確認"),
    stale: o("配置已变更，请重新预览", "Changed. Preview again.", "再確認が必要です")
  };
  async function A(O) {
    var z;
    if (C.current) return;
    const N = new AbortController();
    C.current = N, R(!0);
    try {
      for (const V of D) {
        if (N.signal.aborted) break;
        const L = m[V.ID];
        let q;
        if (O === "preview")
          try {
            const te = await Eb(t, N.signal, V.ID);
            q = m2(te.find((ae) => ae.ID === V.ID), V);
          } catch {
            q = { status: "failed" };
          }
        else {
          if ((L == null ? void 0 : L.status) !== (O === "submit" ? "ready" : "unknown") || !L.key || !((z = L.repo) != null && z.State) || !L.repo.Plan) continue;
          const te = L.reason ?? x.trim();
          if (!te) continue;
          q = { ...L, reason: te, status: "unknown" };
          try {
            await Ab(t, V.ID, L.repo.State.Revision, "rules", L.repo.Plan.Fingerprint, te, L.key) === "request" && (q.status = "submitted");
          } catch (ae) {
            ae instanceof ve && ae.status === 409 && (q.status = "stale"), ae instanceof ve && ae.status === 403 && (q.status = "denied");
          }
        }
        N.signal.aborted || y((te) => ({ ...te, [V.ID]: q }));
      }
    } finally {
      N.signal.aborted || (C.current = null, R(!1));
    }
  }
  return /* @__PURE__ */ s.jsxs("section", { className: "pc-batch", children: [
    /* @__PURE__ */ s.jsxs("header", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: o("批量申请分支保护", "Batch protection requests", "保護ルールの一括申請") }),
      /* @__PURE__ */ s.jsx(
        Ie,
        {
          "aria-label": o("保护模板", "Protection template", "保護テンプレート"),
          value: f,
          disabled: b,
          onChange: (O) => {
            p(O.target.value), h([]), y({}), w("");
          },
          children: c.map((O) => /* @__PURE__ */ s.jsx(ne, { value: O, children: O }, O))
        }
      )
    ] }),
    /* @__PURE__ */ s.jsx("p", { children: o("仅列出分配了此模板的仓库。仅创建缺失规则，每个仓库由两位管理员独立审批。", "Only assigned repositories are shown. Missing rules require two independent approvals per repository.", "割り当て済みのリポジトリのみ表示します。不足ルールの作成には各 2 名の承認が必要です。") }),
    /* @__PURE__ */ s.jsxs("header", { children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx(
          nl,
          {
            disabled: b,
            checked: D.length === j.length && !!D.length,
            onCheckedChange: (O) => {
              h(O ? j.map((N) => N.ID) : []), y({});
            }
          }
        ),
        o("全选", "Select all", "すべて選択"),
        " · ",
        D.length,
        "/",
        j.length
      ] }),
      /* @__PURE__ */ s.jsx(re, { disabled: b || !D.length, onClick: () => void A("preview"), children: o("预览变更", "Preview changes", "変更を確認") })
    ] }),
    j.map((O) => {
      var V, L, q, te, ae, ue, pe;
      const N = m[O.ID], z = (V = N == null ? void 0 : N.repo) == null ? void 0 : V.Plan;
      return /* @__PURE__ */ s.jsxs("article", { children: [
        /* @__PURE__ */ s.jsxs("header", { children: [
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx(nl, { "aria-label": O.FullName, disabled: b, checked: g.includes(O.ID), onCheckedChange: (ge) => {
              h((Q) => ge ? [...Q, O.ID] : Q.filter((K) => K !== O.ID)), y((Q) => {
                const K = { ...Q };
                return delete K[O.ID], K;
              });
            } }),
            O.FullName
          ] }),
          N && /* @__PURE__ */ s.jsx("span", { children: T[N.status] }),
          /* @__PURE__ */ s.jsx(re, { variant: "ghost", disabled: b, onClick: () => a(O.ID), children: o("查看审批", "Approvals", "承認") })
        ] }),
        z && /* @__PURE__ */ s.jsxs("details", { children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            ((L = z.Conflicts) == null ? void 0 : L.join(", ")) || ((q = z.Missing) == null ? void 0 : q.join(", ")) || o("目标规则", "Target rules", "対象ルール"),
            " · ",
            o("未关闭 PR", "Open PRs", "未完了 PR"),
            " ",
            ((ae = (te = N.repo) == null ? void 0 : te.Pulls) == null ? void 0 : ae.length) ?? "—",
            " · ",
            o("成员", "Members", "メンバー"),
            " ",
            ((pe = (ue = N.repo) == null ? void 0 : ue.Inventory.People) == null ? void 0 : pe.length) ?? "—"
          ] }),
          /* @__PURE__ */ s.jsx(Ag, { plan: z, locale: t.locale }),
          /* @__PURE__ */ s.jsx(Bp, { policy: z.Protection, locale: t.locale }),
          /* @__PURE__ */ s.jsxs("details", { children: [
            /* @__PURE__ */ s.jsx("summary", { children: o("查看规则 JSON", "Rule JSON", "ルール JSON") }),
            /* @__PURE__ */ s.jsx("pre", { children: JSON.stringify(z.Sets, null, 2) })
          ] })
        ] })
      ] }, O.ID);
    }),
    /* @__PURE__ */ s.jsxs("footer", { children: [
      _("ready") > 0 && /* @__PURE__ */ s.jsxs("form", { onSubmit: (O) => {
        O.preventDefault(), A("submit");
      }, children: [
        /* @__PURE__ */ s.jsx(Fe, { required: !0, maxLength: 160, placeholder: o("申请原因", "Reason", "申請理由"), value: x, disabled: b, onChange: (O) => w(O.target.value) }),
        /* @__PURE__ */ s.jsxs(re, { variant: "primary", type: "submit", disabled: b || !x.trim(), children: [
          o("提交申请", "Submit requests", "申請する"),
          " · ",
          _("ready")
        ] })
      ] }),
      _("unknown") > 0 && /* @__PURE__ */ s.jsxs(re, { disabled: b, onClick: () => void A("retry"), children: [
        o("重试未确认项", "Retry unconfirmed", "未確認項目を再試行"),
        " · ",
        _("unknown")
      ] }),
      b && /* @__PURE__ */ s.jsx("small", { role: "status", children: o("正在逐仓处理…", "Processing repositories…", "処理中…") })
    ] })
  ] });
}
function v2({ host: t, id: r, name: a, labels: o }) {
  const c = (_, T, A) => t.locale === "zh-CN" ? _ : t.locale === "ja-JP" ? A : T, [f, p] = S.useState(""), [g, h] = S.useState({ filter: "", cursors: [0] }), [m, y] = S.useState(), [x, w] = S.useState(!1), [b, R] = S.useState(!1), C = S.useRef(null);
  S.useEffect(() => {
    const _ = new AbortController();
    return y(void 0), w(!1), Bf(t, r, g.filter, g.cursors.at(-1), _.signal).then((T) => {
      _.signal.aborted || y(T);
    }).catch(() => {
      _.signal.aborted || w(!0);
    }), () => {
      var T;
      _.abort(), (T = C.current) == null || T.abort();
    };
  }, [t, r, g]);
  async function j() {
    if (!m || b) return;
    const _ = new AbortController();
    C.current = _, R(!0), w(!1);
    try {
      const T = await Bf(t, r, g.filter, 0, _.signal), A = [...T.Entries];
      let O = T.Next;
      for (; O; ) {
        const V = await Bf(t, r, g.filter, O, _.signal);
        if (V.Tenant !== T.Tenant || V.FullName !== T.FullName) throw new Error("scope changed");
        A.push(...V.Entries), O = V.Next;
      }
      if (_.signal.aborted) return;
      const N = new Blob([JSON.stringify({ Tenant: T.Tenant, Repository: r, FullName: T.FullName, Filter: g.filter, Entries: A }, null, 2)], { type: "application/json" }), z = document.createElement("a");
      z.href = URL.createObjectURL(N), z.download = "praxis-github-audit-" + r + ".json";
      try {
        z.click();
      } finally {
        setTimeout(() => URL.revokeObjectURL(z.href), 1e3);
      }
    } catch {
      _.signal.aborted || w(!0);
    } finally {
      _.signal.aborted || R(!1);
    }
  }
  const D = "https://github.com/" + a;
  return /* @__PURE__ */ s.jsxs("section", { className: "pc-gov-audit", children: [
    /* @__PURE__ */ s.jsxs("header", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: c("仓库审计", "Repository audit", "リポジトリ監査") }),
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", disabled: b || !(m != null && m.Entries.length), onClick: j, children: b ? c("导出中…", "Exporting…", "出力中…") : c("导出全部匹配记录为 JSON", "Export all matches as JSON", "一致する全件を JSON 出力") })
    ] }),
    /* @__PURE__ */ s.jsxs("form", { onSubmit: (_) => {
      _.preventDefault(), h({ filter: f.trim(), cursors: [0] });
    }, children: [
      /* @__PURE__ */ s.jsx(
        Fe,
        {
          className: "pc-input",
          "aria-label": c("任务 ID 或 PR 编号", "Task ID or PR number", "タスク ID または PR 番号"),
          placeholder: c("输入任务 ID 或 #123", "Task ID or #123", "タスク ID または #123"),
          pattern: "#[1-9][0-9]*|[a-zA-Z0-9_\\x2d]+",
          maxLength: 100,
          disabled: b,
          value: f,
          onChange: (_) => p(_.target.value)
        }
      ),
      /* @__PURE__ */ s.jsx(re, { disabled: b, type: "submit", children: c("查询", "Search", "検索") }),
      /* @__PURE__ */ s.jsx(re, { disabled: b, type: "button", variant: "ghost", onClick: () => {
        p(""), h({ filter: "", cursors: [0] });
      }, children: c("重置", "Reset", "リセット") })
    ] }),
    x && /* @__PURE__ */ s.jsx("p", { role: "alert", children: c("未能获取完整审计记录，请重新查询。", "Could not retrieve the complete audit history. Retry the search.", "全履歴を取得できませんでした。再検索してください。") }),
    !m && !x && /* @__PURE__ */ s.jsx("p", { role: "status", children: c("查询中…", "Loading…", "読み込み中…") }),
    m && !m.Entries.length && /* @__PURE__ */ s.jsx("p", { children: c("暂无匹配记录", "No matching events", "一致する記録なし") }),
    m == null ? void 0 : m.Entries.map((_) => {
      var T, A, O;
      return /* @__PURE__ */ s.jsxs("article", { children: [
        /* @__PURE__ */ s.jsxs("header", { children: [
          /* @__PURE__ */ s.jsxs("strong", { children: [
            o[_.Kind] ?? _.Kind,
            " · ",
            _.Actor
          ] }),
          /* @__PURE__ */ s.jsxs("small", { children: [
            new Date(_.At).toLocaleString(t.locale),
            " · ",
            _.Sequence
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          _.Pull > 0 && /* @__PURE__ */ s.jsxs("a", { href: D + "/pull/" + _.Pull, target: "_blank", rel: "noreferrer", children: [
            "PR #",
            _.Pull
          ] }),
          _.HeadCheck && [_.HeadCheck.Expected, _.HeadCheck.Actual].map((N, z) => N.SHA && /* @__PURE__ */ s.jsxs("a", { href: D + "/commit/" + N.SHA, target: "_blank", rel: "noreferrer", children: [
            z ? c("实际", "Observed", "実際") : c("预期", "Expected", "想定"),
            " · ",
            N.Branch,
            " @ ",
            N.SHA.slice(0, 12)
          ] }, z)),
          _.Task && /* @__PURE__ */ s.jsx("code", { children: _.Task }),
          _.Agent && /* @__PURE__ */ s.jsxs("span", { children: [
            _.Agent,
            " · ",
            _.Workspace
          ] }),
          _.Inspection && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
            /* @__PURE__ */ s.jsx(Mc, { plan: _.Inspection, repo: a, locale: t.locale }),
            !((T = _.Inspection.Repairs) != null && T.length) && /* @__PURE__ */ s.jsx(Ag, { plan: _.Inspection, locale: t.locale })
          ] }),
          /* @__PURE__ */ s.jsx(Mc, { plan: _, repo: a, locale: t.locale }),
          (A = _.CreatedRules) == null ? void 0 : A.map((N) => /* @__PURE__ */ s.jsxs("a", { target: "_blank", rel: "noreferrer", href: D + "/settings/rules/" + N.ID, children: [
            N.Name,
            " #",
            N.ID
          ] }, N.ID)),
          _.Installation && /* @__PURE__ */ s.jsx(FS, { item: _.Installation, host: t, name: a }),
          _.Push && /* @__PURE__ */ s.jsx(VS, { host: t, url: D, push: _.Push, after: _.Head }),
          !_.Push && _.Head && /* @__PURE__ */ s.jsx("code", { children: _.Head.slice(0, 12) }),
          _.MergeSHA && /* @__PURE__ */ s.jsx("a", { href: D + "/commit/" + _.MergeSHA, target: "_blank", rel: "noreferrer", children: _.MergeSHA.slice(0, 12) }),
          !_.Installation && !_.Push && _.Operation && _.Operation !== _.Kind && /* @__PURE__ */ s.jsx("span", { children: o[_.Operation] ?? _.Operation }),
          _.Requester && _.Requester !== _.Actor && /* @__PURE__ */ s.jsxs("span", { children: [
            c("发起人", "Requested by", "申請者"),
            " · ",
            _.Requester
          ] }),
          _.Beneficiary && /* @__PURE__ */ s.jsxs("span", { children: [
            "→ ",
            _.Beneficiary
          ] }),
          !!((O = _.Reviewers) != null && O.length) && /* @__PURE__ */ s.jsxs("span", { children: [
            c("审批人", "Reviewers", "承認者"),
            " · ",
            _.Reviewers.join(", ")
          ] }),
          [_.OwnerVote, _.SecurityVote].map((N, z) => N && _.Pull > 0 && /* @__PURE__ */ s.jsxs(
            "a",
            {
              href: D + "/pull/" + _.Pull + "#pullrequestreview-" + N.ReviewID,
              target: "_blank",
              rel: "noreferrer",
              title: "GitHub ID · " + N.GitHubID + (N.TeamID ? " · Team ID · " + N.TeamID : ""),
              children: [
                z === 0 ? c("负责人", "Owner", "責任者") : c("安全审核人", "Security reviewer", "セキュリティ承認者"),
                " · ",
                N.User
              ]
            },
            z
          )),
          !!_.CheckID && /* @__PURE__ */ s.jsxs("a", { href: D + "/runs/" + _.CheckID, target: "_blank", rel: "noreferrer", children: [
            "Praxis / Approval · ",
            _.CheckState === "withdrawn" ? c("已撤销", "Withdrawn", "取り消し済み") : _.CheckState === "success" ? c("检查已通过", "Check passed", "チェック成功") : c("撤销未确认", "Withdrawal unconfirmed", "取り消し未確認")
          ] }),
          _.OTPVerified && /* @__PURE__ */ s.jsx("small", { children: c("已通过二次验证", "OTP verified", "追加認証済み") }),
          _.AppID > 0 && /* @__PURE__ */ s.jsxs("small", { children: [
            "App ID · ",
            _.AppID
          ] })
        ] }),
        _.Reason && /* @__PURE__ */ s.jsx("small", { children: _.Reason })
      ] }, _.ID);
    }),
    m && (g.cursors.length > 1 || m.Next > 0) && /* @__PURE__ */ s.jsxs("footer", { children: [
      /* @__PURE__ */ s.jsx(re, { disabled: b || g.cursors.length === 1, onClick: () => h({ ...g, cursors: g.cursors.slice(0, -1) }), children: c("上一页", "Previous", "前へ") }),
      /* @__PURE__ */ s.jsx("span", { children: g.cursors.length }),
      /* @__PURE__ */ s.jsx(re, { disabled: b || !m.Next, onClick: () => h({ ...g, cursors: [...g.cursors, m.Next] }), children: c("下一页", "Next", "次へ") })
    ] })
  ] });
}
function x2({ host: t, attempt: r }) {
  const [a, o] = S.useState(0);
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    t.authorizeReview && /* @__PURE__ */ s.jsx(d2, { host: t, changed: () => o((c) => c + 1) }, JSON.stringify([t.userId, r])),
    /* @__PURE__ */ s.jsx(y2, { host: t, attempt: r }, a)
  ] });
}
function y2({
  host: t,
  attempt: r
}) {
  var N, z, V, L, q, te, ae, ue, pe, ge, Q, K, J, se, ie, xe, _e, De, M;
  const a = (P, k, $) => t.locale === "zh-CN" ? P : t.locale === "ja-JP" ? $ : k, [o, c] = S.useState(), [f, p] = S.useState(
    t.hasCapability(jc) ? "overview" : "pulls"
  ), [g, h] = S.useState(), [m, y] = S.useState(0), [x, w] = S.useState(!1);
  S.useEffect(() => {
    const P = new AbortController();
    return w(!1), Eb(t, P.signal, g).then((k) => {
      var $;
      P.signal.aborted || (c(k), k.some((Z) => Z.ID === g) || h(($ = k[0]) == null ? void 0 : $.ID));
    }).catch(() => {
      P.signal.aborted || w(!0);
    }), () => P.abort();
  }, [t, r, g, m]);
  const b = o == null ? void 0 : o.find((P) => P.ID === g), R = (P, k) => /* @__PURE__ */ s.jsxs("a", { href: P, target: "_blank", rel: "noreferrer noopener", children: [
    k,
    " ",
    /* @__PURE__ */ s.jsx(bA, { "aria-hidden": !0, size: 13 })
  ] }), C = "https://github.com/" + (b == null ? void 0 : b.FullName), j = Object.values(((N = b == null ? void 0 : b.State) == null ? void 0 : N.Installations) ?? {}), D = (z = b == null ? void 0 : b.State) == null ? void 0 : z.UnexpectedPush, _ = (V = b == null ? void 0 : b.State) == null ? void 0 : V.UnexpectedMerge, T = (L = b == null ? void 0 : b.State) == null ? void 0 : L.HeadIncident;
  if (x)
    return /* @__PURE__ */ s.jsx("p", { className: "pc-gov", role: "alert", children: a(
      "无法读取仓库，请刷新重试。",
      "Unable to load inventory. Refresh to retry.",
      "リポジトリを読み込めません。再読み込みしてください。"
    ) });
  if (!o)
    return /* @__PURE__ */ s.jsx("p", { className: "pc-gov", role: "status", children: a("正在读取仓库…", "Loading repositories…", "読み込み中…") });
  const A = t.hasCapability(jc);
  if (!A && !o.length)
    return /* @__PURE__ */ s.jsx("p", { className: "pc-gov", children: a(
      "暂无可访问的仓库",
      "No repositories available",
      "利用可能なリポジトリはありません"
    ) });
  if (!o.length)
    return /* @__PURE__ */ s.jsxs("div", { className: "pc-gov", children: [
      /* @__PURE__ */ s.jsx("strong", { children: a(
        "尚未接入 GitHub App",
        "Connect a GitHub App",
        "GitHub App を接続"
      ) }),
      /* @__PURE__ */ s.jsx(Wy, { locale: t.locale })
    ] });
  if (!b || b.Status === "configured")
    return /* @__PURE__ */ s.jsx("p", { className: "pc-gov", role: "status", children: a("正在核验 GitHub 权限…", "Verifying access…", "権限を確認中…") });
  const O = (P, k, $) => /* @__PURE__ */ s.jsxs("section", { children: [
    /* @__PURE__ */ s.jsxs("header", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: P }),
      R(C + k, "GitHub")
    ] }),
    $ != null && $.length ? $ : /* @__PURE__ */ s.jsx("small", { children: $ ? a("暂无记录", "No records", "記録なし") : a("未核验", "Unverified", "未確認") })
  ] });
  return /* @__PURE__ */ s.jsxs("div", { className: "pc-gov", children: [
    f !== "batch" && /* @__PURE__ */ s.jsxs("header", { children: [
      /* @__PURE__ */ s.jsx(
        Ie,
        {
          className: "pc-input",
          "aria-label": a("仓库", "Repository", "リポジトリ"),
          value: String(b.ID),
          onChange: (P) => {
            p(A ? "overview" : "pulls"), h(Number(P.target.value));
          },
          children: o.map((P) => /* @__PURE__ */ s.jsx(ne, { value: String(P.ID), children: P.FullName }, P.ID))
        }
      ),
      R(C, a("查看仓库", "Open repository", "リポジトリを開く"))
    ] }),
    f !== "batch" && j.length > 0 && /* @__PURE__ */ s.jsxs("div", { role: "alert", className: "pc-merge-incident", children: [
      /* @__PURE__ */ s.jsx("strong", { children: a("仓库已冻结，请核验应用安装", "Repository frozen. Verify app installations.", "リポジトリは凍結中です。アプリのインストールを確認してください。") }),
      j.map((P) => /* @__PURE__ */ s.jsx(FS, { item: P, name: b.FullName, host: t }, P.Role))
    ] }),
    f !== "batch" && D && /* @__PURE__ */ s.jsxs("div", { role: "alert", className: "pc-merge-incident", children: [
      /* @__PURE__ */ s.jsx("strong", { children: a("仓库已冻结，发现未核实的推送", "Repository frozen after an unverified push", "未確認のプッシュによりリポジトリを凍結しました") }),
      /* @__PURE__ */ s.jsx(VS, { host: t, url: C, push: D.Push, after: D.SHA }),
      D.ActorID !== "0" && /* @__PURE__ */ s.jsxs("span", { children: [
        "GitHub ID ",
        D.ActorID
      ] })
    ] }),
    f !== "batch" && b.Frozen && (!T && !D && !j.length || _) && (_ ? /* @__PURE__ */ s.jsxs("div", { role: "alert", className: "pc-merge-incident", children: [
      /* @__PURE__ */ s.jsx("strong", { children: a("仓库已冻结，发现未核实的合并", "Repository frozen after an unverified merge", "未確認のマージによりリポジトリを凍結しました") }),
      _.Pull > 0 && R(C + "/pull/" + _.Pull, "PR #" + _.Pull),
      _.SHA && R(C + "/commit/" + _.SHA, _.SHA.slice(0, 8)),
      _.ActorID !== "0" && /* @__PURE__ */ s.jsxs("span", { children: [
        "GitHub ID ",
        _.ActorID
      ] }),
      /* @__PURE__ */ s.jsx("span", { children: a("请核对 GitHub 记录和审批链后再申请解冻。", "Check GitHub and the approval history before requesting to unfreeze.", "GitHub の履歴と承認記録を確認してから凍結解除を申請してください。") })
    ] }) : /* @__PURE__ */ s.jsx("strong", { role: "alert", children: a("已冻结", "Frozen", "凍結中") })),
    f !== "batch" && T && /* @__PURE__ */ s.jsxs("div", { role: "alert", className: "pc-merge-incident", children: [
      /* @__PURE__ */ s.jsx("strong", { children: a("仓库已冻结，默认分支待核验", "Repository frozen for default branch verification", "デフォルトブランチの確認が必要です。凍結中") }),
      R(C + "/commit/" + T.Expected.SHA, a("预期", "Expected", "想定") + " · " + T.Expected.Branch + " @ " + T.Expected.SHA.slice(0, 8)),
      T.Actual.SHA ? R(C + "/commit/" + T.Actual.SHA, a("实际", "Observed", "実際") + " · " + T.Actual.Branch + " @ " + T.Actual.SHA.slice(0, 8)) : /* @__PURE__ */ s.jsx("span", { children: a("暂时无法读取分支，请检查应用安装和读取权限。", "Check the installation and branch read permissions.", "アプリのインストールと読み取り権限を確認してください。") }),
      T.Actual.SHA && T.Expected.SHA !== T.Actual.SHA && R(C + "/compare/" + T.Expected.SHA + "..." + T.Actual.SHA, a("比较提交", "Compare commits", "コミットを比較"))
    ] }),
    f !== "batch" && b.Status !== "inventory" && b.Status !== "access" && /* @__PURE__ */ s.jsx("p", { role: "alert", children: b.Status === "retry" && b.RetryAt ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      a("GitHub 请求已限流，可在以下时间后刷新", "GitHub rate limit reached. Refresh after", "GitHub のレート制限中です。次の時刻以降に更新してください"),
      " ",
      /* @__PURE__ */ s.jsx("time", { dateTime: b.RetryAt, children: new Date(b.RetryAt).toLocaleString(t.locale) })
    ] }) : b.Status === "plan" ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      a("当前 GitHub 套餐不支持所请求的功能。", "Your GitHub plan does not support this feature.", "現在の GitHub プランでは利用できません。"),
      " ",
      R("https://github.com/pricing", a("查看套餐", "Compare plans", "プランを確認"))
    ] }) : b.Status === "forbidden" ? a(
      "GitHub 拒绝了部分读取请求（403）。请检查应用权限和私有仓库套餐。",
      "GitHub denied a request (403). Check app permissions and private repository plan.",
      "GitHub が拒否しました（403）。権限とプランを確認してください。"
    ) : a(
      "部分数据无法核验，请检查安装范围后刷新。",
      "Some data could not be verified. Check the installation and refresh.",
      "一部のデータを確認できません。インストール範囲を確認してください。"
    ) }),
    A && /* @__PURE__ */ s.jsx("nav", { "aria-label": a("仓库治理", "Governance", "管理"), children: Object.entries({
      overview: a("仓库概览", "Overview", "概要"),
      access: a("访问权限", "Access", "権限"),
      rules: a("分支保护", "Protection", "保護"),
      ...o.some((P) => P.Template) ? { batch: a("批量保护", "Batch protection", "一括保護") } : {},
      pulls: "Pull Requests",
      requests: a("审批", "Approvals", "承認"),
      ...b.CanAudit ? { audit: a("审计", "Audit", "監査") } : {}
    }).map(([P, k]) => /* @__PURE__ */ s.jsx(
      re,
      {
        variant: "ghost",
        "aria-pressed": P === f,
        onClick: () => p(P),
        children: k
      },
      P
    )) }),
    A && f === "batch" && /* @__PURE__ */ s.jsx(h2, { host: t, rows: o, open: (P) => {
      h(P), p("requests"), y((k) => k + 1);
    } }),
    A && f === "overview" && !!((te = (q = b.Plan) == null ? void 0 : q.Repairs) != null && te.length) && /* @__PURE__ */ s.jsxs("div", { className: "pc-merge-incident", role: "alert", children: [
      /* @__PURE__ */ s.jsx("strong", { children: a("分支保护已被放宽，受管合并已暂停", "Branch protection weakened. Managed merge is paused.", "ブランチ保護が弱まったため管理マージを停止中です。") }),
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: () => p("rules"), children: a("查看修复方案", "Review repair", "修復内容を確認") })
    ] }),
    A && f === "overview" && /* @__PURE__ */ s.jsxs("details", { children: [
      /* @__PURE__ */ s.jsx("summary", { children: a("GitHub App 接入向导", "GitHub App setup", "GitHub App の設定") }),
      /* @__PURE__ */ s.jsx(Wy, { locale: t.locale })
    ] }),
    f === "overview" && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: b.FullName }),
        /* @__PURE__ */ s.jsxs("small", { children: [
          "GitHub ID · ",
          b.ID
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        a("规则核验", "Protection", "保護"),
        (ae = b.Plan) != null && ae.Current ? a("规则一致", "Rules match", "一致") : (pe = (ue = b.Plan) == null ? void 0 : ue.HiddenBypass) != null && pe.length ? a("例外名单未核验", "Bypass actors unverified", "例外リスト未確認") : (ge = b.Plan) != null && ge.Conflict ? a("存在偏差", "Drift detected", "差異あり") : a("未确认", "Unverified", "未確認")
      ] }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        a("可见成员", "Visible members", "メンバー"),
        /* @__PURE__ */ s.jsx("strong", { children: ((Q = b.Inventory.People) == null ? void 0 : Q.length) ?? "—" })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        a("待审批", "Pending approval", "承認待ち"),
        /* @__PURE__ */ s.jsx("strong", { children: Object.values(((K = b.State) == null ? void 0 : K.Tickets) ?? {}).filter(
          (P) => P.State === "pending"
        ).length })
      ] })
    ] }),
    /* @__PURE__ */ s.jsx(
      b2,
      {
        view: f,
        host: t,
        repo: b,
        reload: () => y((P) => P + 1)
      },
      b.ID + "-" + ((J = b.State) == null ? void 0 : J.Revision) + f
    ),
    A && f === "access" && O(
      a("有效仓库权限", "Effective access", "有効な権限"),
      "/settings/access",
      (se = b.Inventory.People) == null ? void 0 : se.map((P) => /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("span", { children: P.Login }),
        /* @__PURE__ */ s.jsx("code", { children: P.role_name }),
        b.CanManage && /* @__PURE__ */ s.jsx(
          f2,
          {
            host: t,
            repository: b.ID,
            repo: b.FullName,
            member: P.ID,
            login: P.Login,
            role: P.role_name
          },
          [b.ID, P.ID, P.Login, P.role_name, m, r].join(":")
        )
      ] }, P.ID))
    ),
    A && f === "access" && ((ie = b.Inventory.Repository) == null ? void 0 : ie.Owner.Type) !== "User" && O(
      a("团队", "Teams", "チーム"),
      "/settings/access",
      (xe = b.Inventory.Teams) == null ? void 0 : xe.map((P) => /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("span", { children: P.Name }),
        /* @__PURE__ */ s.jsx("code", { children: P.Permission })
      ] }, P.ID))
    ),
    A && f === "rules" && O(
      a("分支规则", "Branch rules", "ブランチルール"),
      "/settings/rules",
      (_e = b.Inventory.Rules) == null ? void 0 : _e.map((P) => /* @__PURE__ */ s.jsx(g2, { rule: P, active: b.Inventory.Effective, repo: b.FullName, locale: t.locale }, P.id))
    ),
    (f === "overview" || f === "pulls" && b.Status !== "access" && !((De = b.Plan) != null && De.Current)) && O(
      a("待处理 PR", "Open pull requests", "オープン PR"),
      "/pulls",
      (M = b.Pulls) == null ? void 0 : M.map((P) => /* @__PURE__ */ s.jsxs("div", { children: [
        R(C + "/pull/" + P.Number, "#" + P.Number + " " + P.Title),
        /* @__PURE__ */ s.jsxs("span", { children: [
          P.User.Login,
          " · ",
          P.Head.SHA.slice(0, 7),
          " → ",
          P.Base.Ref
        ] })
      ] }, P.Number))
    )
  ] });
}
function b2({
  host: t,
  repo: r,
  reload: a,
  view: o
}) {
  var ge, Q, K, J, se, ie, xe, _e, De, M, P;
  const c = (k, $, Z) => t.locale === "zh-CN" ? k : t.locale === "ja-JP" ? Z : $, [f, p] = S.useState(), [g, h] = S.useState(!1), [m, y] = S.useState(), [x, w] = S.useState(""), b = (f == null ? void 0 : f.action) === "approve" || (f == null ? void 0 : f.action) === "merge", [R, C] = S.useState(""), [j, D] = S.useState(!1), _ = t.hasCapability(jc), [T, A] = S.useState(""), [O, N] = S.useState(""), [z, V] = S.useState(""), L = {
    publishing: c("正在发布任务", "Publishing task", "タスク公開中"),
    published: c("已创建 PR", "PR opened", "PR 作成済み"),
    expired: c("已过期", "Expired", "期限切れ"),
    review: c("本人批准", "Approve as myself", "本人として承認"),
    changes: c("要求修改", "Request changes", "変更を要求"),
    merge: c("合并已审提交", "Merge reviewed commit", "承認済みの変更をマージ"),
    "installation-loss": c("安装权限异常，已触发冻结", "Installation change triggered freeze", "インストール変更により凍結"),
    "external-push": c("未核实的推送，已触发冻结", "Unverified push triggered freeze", "未確認のプッシュにより凍結"),
    "push-pending": c("推送通知待核对", "Push notice pending", "プッシュ通知を確認中"),
    "push-confirmed": c("推送通知已核实", "Push notice verified", "プッシュ通知を確認済み"),
    "external-merge": c("未核实的合并，已触发冻结", "Unverified merge triggered freeze", "未確認マージにより凍結"),
    "merge-pending": c("合并通知待核对", "Merge notice pending", "マージ通知を確認中"),
    "merge-confirmed": c("合并通知已核实", "Merge notice verified", "マージ通知を確認済み"),
    drift: c("分支保护偏差", "Branch protection drift", "ブランチ保護の差異"),
    "rules-verified": c("分支保护核验通过", "Branch protection verified", "ブランチ保護を確認済み"),
    "inspection-failed": c("分支保护无法核验", "Branch protection unverified", "ブランチ保護を確認できません"),
    "head-baseline": c("已核验初始提交", "Initial commit verified", "初期コミットを確認済み"),
    "head-drift": c("默认分支变更待核验", "Default branch change requires review", "デフォルトブランチ変更を要確認"),
    "head-unverified": c("无法核验默认分支", "Default branch unverifiable", "デフォルトブランチを確認できません"),
    merged: c("已合并", "Merged", "マージ済み"),
    invited: c("已发邀请，等待接受", "Invitation pending", "招待中"),
    "member-read": c(
      "邀请只读 24 小时",
      "Invite to read for 24h",
      "読み取り招待 24 時間"
    ),
    "member-write": c(
      "邀请读写 24 小时",
      "Invite to write for 24h",
      "書き込み招待 24 時間"
    ),
    "team-read": c(
      "团队只读 24 小时",
      "Team read 24h",
      "チーム読み取り 24 時間"
    ),
    "team-write": c(
      "团队读写 24 小时",
      "Team write 24h",
      "チーム書き込み 24 時間"
    ),
    revoke: c("撤销授权", "Revoke", "取り消す"),
    revoked: c("已撤销", "Revoked", "取り消し済み"),
    revoking: c("正在撤权", "Revoking", "取り消し中"),
    residual: c(
      "已移除团队授权，成员仍有其他访问权限",
      "Team removed, members retain other access",
      "他のアクセス権が残っています"
    ),
    rules: c("申请发布保护规则", "Request protection", "保護ルールを申請"),
    applied: c("已回读确认", "Verified", "確認済み"),
    unverified: c("执行结果待核验", "Verification pending", "確認待ち"),
    executing: c("已开始执行", "Execution started", "実行開始"),
    "request-read": c("申请只读 24 小时", "Request 24h read", "24 時間の読み取りを申請"),
    "cancel-read": c("撤回申请", "Withdraw request", "申請を取り下げる"),
    read: c("申请只读 24 小时", "Request 24h read", "24 時間の読み取りを申請"),
    freeze: c("冻结 Git 访问", "Freeze Git access", "Git アクセスを凍結"),
    unfreeze: c("申请解冻", "Request unfreeze", "解除を申請"),
    approve: c("验证并执行", "Verify and execute", "認証して実行"),
    reject: c("拒绝", "Reject", "却下"),
    withdraw: c("撤回", "Withdraw", "取り下げ"),
    request: c("提交申请", "Requested", "申請"),
    granted: c("已授权", "Granted", "許可済み"),
    restored: c("已解冻", "Restored", "解除済み"),
    invalidate: c("收到 GitHub 事件", "GitHub event", "GitHub イベント")
  };
  function q(k, $, Z = L[k]) {
    return /* @__PURE__ */ s.jsx(
      re,
      {
        disabled: !!f || g || !$,
        variant: "ghost",
        onClick: () => {
          D(!1), C(""), p({
            action: k,
            subject: $,
            title: Z,
            key: il("connection")
          });
        },
        children: Z
      }
    );
  }
  if (!r.State) return null;
  const te = Object.values(r.State.Tickets).filter(
    (k) => k.State === "applied" && k.Request.Evidence.Kind === "team"
  ), ae = Object.values(r.State.Tickets).filter(
    (k) => k.State === "pending"
  ), ue = Object.entries(r.Accounts ?? {}).filter(
    ([, k]) => {
      var $;
      return ($ = r.Inventory.People) == null ? void 0 : $.some((Z) => Z.ID === k);
    }
  );
  async function pe(k) {
    var $;
    if (k.preventDefault(), !(!f || !R.trim() || g || !r.State)) {
      h(!0);
      try {
        if (b && !m) {
          const oe = await XC(
            t,
            r.ID,
            r.State.Revision,
            f.action,
            f.subject,
            R.trim(),
            f.key
          );
          y(oe), D(!1);
          return;
        }
        if (b && !/^[0-9]{6}$/.test(x)) return;
        const Z = ["review", "changes"].includes(f.action), fe = Z && r.ReviewClientID ? await (($ = t.authorizeReview) == null ? void 0 : $.call(t, r.ReviewClientID)) : void 0;
        if (Z && !fe) throw new Error("review");
        await Ab(
          t,
          r.ID,
          r.State.Revision,
          f.action,
          f.subject,
          R.trim(),
          f.key,
          m ? { challenge: m, otp: x } : fe
        ), D(!1), y(void 0), w(""), p(void 0), a();
      } catch {
        y(void 0), w(""), D(!0);
      } finally {
        h(!1);
      }
    }
  }
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    !_ && r.SelfRead && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: c("工作区只读权限", "Workspace read access", "ワークスペースの読み取り権限") }),
        r.SelfRead.Status === "available" ? q("request-read", "self") : r.SelfRead.Status === "pending" ? /* @__PURE__ */ s.jsxs("span", { children: [
          c("等待流程审批和执行", "Awaiting approval", "承認待ち"),
          r.SelfRead.PendingID && q("cancel-read", r.SelfRead.PendingID)
        ] }) : /* @__PURE__ */ s.jsx("span", { children: L.granted })
      ] }),
      r.SelfRead.Until ? /* @__PURE__ */ s.jsxs("small", { children: [
        c("截止时间", "Expires", "有効期限"),
        " · ",
        new Date(r.SelfRead.Until).toLocaleString(t.locale)
      ] }) : r.SelfRead.Status === "available" && /* @__PURE__ */ s.jsx("small", { children: c("审批通过后可在 Praxis 工作区读取代码，有效期从申请时起计算。", "Approval allows workspace reads for 24 hours from submission.", "承認後、申請から24時間以内にコードを読み取れます。") })
    ] }),
    _ && o === "access" && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: c("Praxis 访问控制", "Praxis access", "Praxis アクセス") }),
        r.Frozen ? r.State.Frozen && q("unfreeze", String(r.ID)) : q("freeze", String(r.ID))
      ] }),
      !r.Frozen && /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsxs(
          Ie,
          {
            className: "pc-input",
            "aria-label": c("成员", "Member", "メンバー"),
            value: z,
            onChange: (k) => V(k.target.value),
            children: [
              /* @__PURE__ */ s.jsx(ne, { value: "", children: c(
                "选择已关联成员",
                "Select linked member",
                "連携済みメンバー"
              ) }),
              ue.map(([k, $]) => {
                var Z, fe;
                return /* @__PURE__ */ s.jsxs(ne, { value: k, children: [
                  k,
                  " ·",
                  " ",
                  (fe = (Z = r.Inventory.People) == null ? void 0 : Z.find((oe) => oe.ID === $)) == null ? void 0 : fe.Login
                ] }, k);
              })
            ]
          }
        ),
        q("read", z)
      ] }),
      /* @__PURE__ */ s.jsx("small", { children: c(
        "只读授权仅影响 Praxis 工作区，成员必须已有 GitHub 读取权限。",
        "Workspace read requires existing GitHub access.",
        "ワークスペースの読み取りには GitHub 権限が必要です。"
      ) })
    ] }),
    _ && o === "access" && Object.values(r.State.Tickets).some((k) => k.State === "granted") && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: c("工作区限时只读授权", "Temporary workspace read access", "ワークスペースの一時的な読み取り権限") }),
      Object.values(r.State.Tickets).filter((k) => k.State === "granted").map((k) => /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsxs("span", { children: [
          k.Request.Login,
          " · ",
          new Date(k.Request.Until).toLocaleString(t.locale)
        ] }),
        q("revoke", k.ID)
      ] }, k.ID))
    ] }),
    o === "pulls" && ((ge = r.Plan) == null ? void 0 : ge.Current) && !!((Q = r.Pulls) != null && Q.length) && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: c("受控合并", "Controlled merge", "マージ管理") }),
      r.Pulls.map((k) => {
        const $ = k.Number + "-" + k.Head.SHA + "-" + k.Base.SHA;
        return /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsxs(
            "a",
            {
              href: "https://github.com/" + r.FullName + "/pull/" + k.Number + "/files",
              target: "_blank",
              rel: "noopener noreferrer",
              children: [
                "#",
                k.Number,
                " · ",
                k.Title,
                " · ",
                k.Head.SHA.slice(0, 7),
                " →",
                " ",
                k.Base.Ref
              ]
            }
          ),
          k.Origin && /* @__PURE__ */ s.jsxs("span", { className: "pc-rule-summary", children: [
            /* @__PURE__ */ s.jsxs("strong", { children: [
              c("AI 任务", "AI task", "AI タスク"),
              " · ",
              k.Origin.Task
            ] }),
            /* @__PURE__ */ s.jsxs("small", { children: [
              c("发起人", "Initiator", "依頼者"),
              " · ",
              k.Origin.Initiator
            ] }),
            /* @__PURE__ */ s.jsxs("small", { children: [
              c("执行代理", "Agent", "エージェント"),
              " · ",
              k.Origin.Agent
            ] }),
            /* @__PURE__ */ s.jsxs("small", { children: [
              c("工作区", "Workspace", "ワークスペース"),
              " · ",
              k.Origin.Workspace
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("span", { children: [
            !k.Independent && (r.CanReview || r.CanMerge) && /* @__PURE__ */ s.jsx("small", { children: c("仅独立人员可操作，AI 任务还须核验代理和发起人权限", "Independent actors only. AI tasks require a verified agent and authorized initiator.", "独立した担当者のみ操作できます。AI タスクはエージェントと依頼者の権限も確認します。") }),
            k.Independent && !r.Frozen && r.CanReview && t.authorizeReview && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              q("review", $),
              q("changes", $)
            ] })
          ] }),
          k.Independent && !r.Frozen && (r.CanMerge || r.CanReview) && /* @__PURE__ */ s.jsx(
            p2,
            {
              host: t,
              id: r.ID,
              number: k.Number,
              head: k.Head.SHA,
              base: k.Base.SHA,
              canMerge: !!r.CanMerge,
              url: "https://github.com/" + r.FullName + "/pull/" + k.Number,
              teamLinks: _ && /* @__PURE__ */ s.jsx(eb, { locale: t.locale, repo: r.FullName, owner: r.OwnerTeam, security: r.SecurityTeam }),
              merge: q("merge", $)
            },
            $
          )
        ] }, k.Number);
      })
    ] }),
    _ && o === "access" && ((K = r.Inventory.Repository) == null ? void 0 : K.Owner.Type) === "Organization" && !!Object.keys(r.AvailableTeams ?? {}).length && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: c("团队授权", "Team grants", "チーム権限") }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsxs(
          Ie,
          {
            className: "pc-input",
            "aria-label": c("团队", "Team", "チーム"),
            value: O,
            onChange: (k) => N(k.target.value),
            children: [
              /* @__PURE__ */ s.jsx(ne, { value: "", children: c("选择团队", "Select team", "チームを選択") }),
              Object.entries(r.AvailableTeams ?? {}).map(([k, $]) => /* @__PURE__ */ s.jsx(ne, { value: k, children: $ }, k))
            ]
          }
        ),
        !r.Frozen && /* @__PURE__ */ s.jsxs("span", { children: [
          q("team-read", O),
          ((J = r.Plan) == null ? void 0 : J.Current) && q("team-write", O)
        ] })
      ] }),
      te.map((k) => /* @__PURE__ */ s.jsxs("div", { children: [
        k.Request.Login,
        " · ",
        k.Request.Permission,
        " ·",
        " ",
        new Date(k.Request.Until).toLocaleString(t.locale),
        q("revoke", k.ID)
      ] }, k.ID))
    ] }),
    _ && o === "access" && ((se = r.Inventory.Repository) == null ? void 0 : se.Owner.Type) === "Organization" && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: c(
        "GitHub 协作者",
        "GitHub collaborators",
        "GitHub コラボレーター"
      ) }),
      !r.Frozen && /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsxs(
          Ie,
          {
            "aria-label": c("受邀成员", "Invitee", "招待先"),
            value: T,
            onChange: (k) => A(k.target.value),
            children: [
              /* @__PURE__ */ s.jsx(ne, { value: "", children: c(
                "选择尚未授权的成员",
                "Choose a member without access",
                "未許可のメンバー"
              ) }),
              Object.entries(r.Accounts ?? {}).filter(
                ([, k]) => {
                  var $;
                  return !(($ = r.Inventory.People) != null && $.some(
                    (Z) => Z.ID === k
                  ));
                }
              ).map(([k, $]) => /* @__PURE__ */ s.jsxs(ne, { value: k, children: [
                k,
                " · GitHub ID ",
                $
              ] }, $))
            ]
          }
        ),
        /* @__PURE__ */ s.jsxs("span", { children: [
          q("member-read", T),
          ((ie = r.Plan) == null ? void 0 : ie.Current) && q("member-write", T)
        ] })
      ] }),
      Object.values(r.State.Tickets).filter(
        (k) => k.Request.Evidence.Kind === "member" && ["invited", "applied"].includes(k.State)
      ).map((k) => /* @__PURE__ */ s.jsxs("div", { children: [
        k.Request.Login,
        " · ",
        k.Request.Permission,
        " ·",
        " ",
        L[k.State],
        " ·",
        " ",
        new Date(k.Request.Until).toLocaleString(t.locale),
        q("revoke", k.ID)
      ] }, k.ID))
    ] }),
    _ && o === "rules" && r.Plan && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: c(
          "分支保护预览",
          "Protection preview",
          "保護ルールのプレビュー"
        ) }),
        (xe = r.Plan.Repairs) != null && xe.length ? r.CanManage && !r.Frozen && q("rules", r.Plan.Fingerprint, c("申请修复保护规则", "Request rule repair", "ルール修復を申請")) : r.Plan.Conflict ? c(
          "保护核验未通过，已停止写入",
          "Protection verification failed. Writes blocked.",
          "保護の確認に失敗しました"
        ) : r.Plan.Current ? c("规则一致", "Rules match", "一致") : !r.Frozen && q("rules", r.Plan.Fingerprint)
      ] }),
      !((_e = r.Plan.Repairs) != null && _e.length) && /* @__PURE__ */ s.jsx(Ag, { plan: r.Plan, locale: t.locale }),
      /* @__PURE__ */ s.jsx(Mc, { plan: r.Plan, locale: t.locale, repo: r.FullName }),
      !!((De = r.Plan.Repairs) != null && De.length) && /* @__PURE__ */ s.jsx("small", { children: c("受管合并已暂停。流程通过并由两位管理员验证后，仅修复列出的差异。", "Managed merge is paused. Two approvals are required to repair the listed changes.", "管理マージを停止中です。修復には管理者 2 名の承認が必要です。") }),
      r.Plan.MergeBlock === "disabled" && /* @__PURE__ */ s.jsxs("a", { href: "https://github.com/" + r.FullName + "/settings#merge-button-settings", target: "_blank", rel: "noreferrer", children: [
        c("查看合并设置", "Merge settings", "マージ設定"),
        " ↗"
      ] }),
      /* @__PURE__ */ s.jsx(Bp, { policy: r.Plan.Protection, locale: t.locale }),
      /* @__PURE__ */ s.jsx(eb, { locale: t.locale, repo: r.FullName, owner: r.OwnerTeam, security: r.SecurityTeam }),
      /* @__PURE__ */ s.jsxs("details", { children: [
        /* @__PURE__ */ s.jsx("summary", { children: c(
          "查看目标分支、审批人数和必需检查",
          "View branches, reviews and checks",
          "ブランチ、レビュー、チェック"
        ) }),
        /* @__PURE__ */ s.jsx("pre", { style: { whiteSpace: "pre-wrap" }, children: JSON.stringify(r.Plan.Sets, null, 2) })
      ] })
    ] }),
    o === "requests" && ae.length > 0 && /* @__PURE__ */ s.jsxs("section", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: c("待审批", "Pending approval", "承認待ち") }),
      ae.map((k) => {
        var $, Z;
        return /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsxs("span", { children: [
            k.Request.Evidence.Requester.User,
            " ·",
            " ",
            L[k.Request.Evidence.Kind === "access" ? "read" : k.Request.Evidence.Kind === "policy" ? "rules" : k.Request.Evidence.Kind === "member" ? k.Request.Permission === "push" ? "member-write" : "member-read" : k.Request.Evidence.Kind === "team" ? k.Request.Permission === "push" ? "team-write" : "team-read" : "unfreeze"],
            " ",
            k.Request.Template || k.Request.Login,
            " · ",
            (($ = k.Votes) == null ? void 0 : $.length) ?? 0,
            "/",
            k.Request.Evidence.Kind === "access" ? 1 : 2,
            k.Request.Evidence.Kind === "unfreeze" && k.Request.Evidence.Head && /* @__PURE__ */ s.jsxs("small", { style: { display: "block", overflowWrap: "anywhere" }, children: [
              c("解冻后将信任此提交", "Unfreezing will trust this commit", "凍結解除後にこのコミットを信頼します"),
              " · ",
              k.Request.Evidence.Branch,
              " · ",
              " ",
              /* @__PURE__ */ s.jsx("a", { target: "_blank", rel: "noreferrer", href: "https://github.com/" + r.FullName + "/commit/" + k.Request.Evidence.Head, children: k.Request.Evidence.Head })
            ] }),
            /* @__PURE__ */ s.jsx(Mc, { plan: k.Request, locale: t.locale, repo: r.FullName }),
            /* @__PURE__ */ s.jsx(Bp, { policy: k.Request.Protection, locale: t.locale }),
            /* @__PURE__ */ s.jsxs("small", { style: { display: "block", overflowWrap: "anywhere" }, children: [
              k.Reason,
              " · ",
              c("审批截止", "Approve by", "承認期限"),
              " ",
              new Date(k.Request.Evidence.Expires).toLocaleString(t.locale)
            ] })
          ] }),
          k.Request.Evidence.Requester.User === t.userId ? q("withdraw", k.ID) : k.Request.Login !== t.userId && !((Z = k.Votes) != null && Z.includes(t.userId ?? "")) && /* @__PURE__ */ s.jsx("span", { children: k.WorkflowRun ? q("approve", k.ID) : /* @__PURE__ */ s.jsx("a", { href: "#company/approvals", children: c("前往审批中心", "Open approvals", "承認センターへ") }) })
        ] }, k.ID);
      })
    ] }),
    (o === "requests" && !ae.length || o === "pulls" && ((M = r.Plan) == null ? void 0 : M.Current) && !((P = r.Pulls) != null && P.length)) && /* @__PURE__ */ s.jsx("p", { children: c("暂无记录", "No records", "記録なし") }),
    f && /* @__PURE__ */ s.jsxs("form", { onSubmit: pe, children: [
      /* @__PURE__ */ s.jsxs("strong", { children: [
        f.title,
        " · ",
        r.FullName,
        !["request-read", "cancel-read"].includes(f.action) && " · " + f.subject
      ] }),
      /* @__PURE__ */ s.jsx(
        Fe,
        {
          className: "pc-input",
          required: !0,
          maxLength: 160,
          value: R,
          disabled: g || !!m,
          onChange: (k) => C(k.target.value),
          placeholder: c("填写操作原因", "Reason", "理由")
        }
      ),
      b && !m && /* @__PURE__ */ s.jsxs("small", { style: { flexBasis: "100%" }, children: [
        c("批准和合并需要二次验证。", "Approval and merge require verification. ", "承認とマージには追加認証が必要です。"),
        /* @__PURE__ */ s.jsxs("a", { href: "#identity/account-security", target: "_blank", rel: "noreferrer", children: [
          c("设置验证器", "Set up an authenticator", "認証アプリを設定"),
          " ↗"
        ] })
      ] }),
      m && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsxs("small", { role: "status", style: { flexBasis: "100%" }, children: [
          c("请输入本次操作的验证码", "Enter the verification code for this action", "この操作の確認コードを入力してください"),
          " ",
          m.destination
        ] }),
        /* @__PURE__ */ s.jsx(
          Fe,
          {
            className: "pc-input",
            required: !0,
            autoFocus: !0,
            inputMode: "numeric",
            autoComplete: "one-time-code",
            "aria-label": c("六位验证码", "Six-digit code", "6桁の確認コード"),
            placeholder: "000000",
            maxLength: 6,
            pattern: "[0-9]{6}",
            value: x,
            disabled: g,
            onChange: (k) => w(k.target.value.replace(/[^0-9]/g, ""))
          }
        )
      ] }),
      /* @__PURE__ */ s.jsx(re, { disabled: !R.trim() || g || !!m && x.length !== 6, type: "submit", children: b && !m ? c("获取验证码", "Get verification code", "確認コードを取得") : m ? c("验证并确认", "Verify and confirm", "確認して実行") : c("确认", "Confirm", "確定") }),
      /* @__PURE__ */ s.jsx(
        re,
        {
          type: "button",
          disabled: g,
          variant: "ghost",
          onClick: () => {
            y(void 0), w(""), p(void 0), D(!1);
          },
          children: c("取消", "Cancel", "キャンセル")
        }
      ),
      j && /* @__PURE__ */ s.jsx("p", { role: "alert", children: c(
        "未确认生效，请刷新并检查权限和审批状态。",
        "Not confirmed. Refresh and check permissions and approval status.",
        "未確認です。権限と承認状態を確認してください。"
      ) })
    ] }),
    o === "audit" && r.CanAudit && _ && /* @__PURE__ */ s.jsx(v2, { host: t, id: r.ID, name: r.FullName, labels: L })
  ] });
}
const S2 = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" }, tb = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" }, nb = { provider: "", active: "" }, up = { connectionId: "", access: "", active: "" };
function w2({ host: t }) {
  const r = S.useMemo(() => vl(t.locale), [t.locale]), [a, o] = S.useState("bindings"), [c, f] = S.useState(S2), [p, g] = S.useState(tb), [h, m] = S.useState(nb), [y, x] = S.useState(up), [w, b] = S.useState({ loading: !1 }), [R, C] = S.useState({ loading: !0 }), [j, D] = S.useState(), [_, T] = S.useState(), [A, O] = S.useState(), [N, z] = S.useState(), [V, L] = S.useState(!1), [q, te] = S.useState(!1), [ae, ue] = S.useState(), [pe, ge] = S.useState(), [Q, K] = S.useState(), [J, se] = S.useState(0);
  S.useEffect(() => {
    if (a === "github") return;
    const $ = new AbortController();
    return a === "connections" ? (b((Z) => ({ ...Z, loading: !0, error: void 0 })), Fp(t, c, $.signal).then(
      (Z) => b({ loading: !1, value: Z }),
      (Z) => {
        $.signal.aborted || b((fe) => ab(fe, Z));
      }
    )) : (C((Z) => ({ ...Z, loading: !0, error: void 0 })), Gc(t, p, $.signal).then(
      (Z) => C({ loading: !1, value: Z }),
      (Z) => {
        $.signal.aborted || C((fe) => ab(fe, Z));
      }
    )), () => $.abort();
  }, [t, a, c, p, J]);
  const ie = t.hasCapability(jc), xe = t.hasCapability(J1), _e = t.hasCapability(sb) && t.hasCapability(Rc), De = a === "connections" ? w : R;
  function M($) {
    o($), ge(void 0), D(void 0), T(void 0);
  }
  function P($) {
    $.preventDefault(), f((Z) => ({
      ...Z,
      page: 1,
      ...h.provider ? { provider: h.provider } : { provider: void 0 },
      ...h.active ? { active: h.active } : { active: void 0 }
    }));
  }
  function k($) {
    $.preventDefault();
    const Z = y.connectionId.trim();
    Z && !Tg(Z) || g((fe) => ({
      ...fe,
      page: 1,
      ...Z ? { connectionId: Z } : { connectionId: void 0 },
      ...y.access ? { access: y.access } : { access: void 0 },
      ...y.active ? { active: y.active } : { active: void 0 }
    }));
  }
  return /* @__PURE__ */ s.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ s.jsx(
        pl,
        {
          title: r.text("repositoryTitle"),
          description: r.text("repositoryDescription"),
          help: r.text("repositoryBoundary"),
          scope: r.text("repositoryBoundaryDescription")
        }
      ),
      /* @__PURE__ */ s.jsxs(re, { onClick: () => se(($) => $ + 1), disabled: a !== "github" && De.loading, children: [
        /* @__PURE__ */ s.jsx(dl, { "aria-hidden": "true", size: 15 }),
        r.text("refresh")
      ] })
    ] }),
    pe ? /* @__PURE__ */ s.jsx("p", { className: "pc-success", role: "status", children: pe === "connection" ? r.text("connectionCreated") : pe === "binding" ? r.text("bindingCreated") : pe }) : null,
    /* @__PURE__ */ s.jsx("div", { "data-praxis-tabs": !0, role: "tablist", "aria-label": r.text("repositoryTitle"), children: ["bindings", "connections", "github"].map(($) => /* @__PURE__ */ s.jsx(
      re,
      {
        variant: "ghost",
        role: "tab",
        id: `repository-${$}`,
        "aria-controls": "repository-panel",
        tabIndex: a === $ ? 0 : -1,
        "aria-selected": a === $,
        onClick: () => M($),
        onKeyDown: (Z) => {
          const fe = Array.from(Z.currentTarget.parentElement.querySelectorAll('[role="tab"]')), oe = fe.indexOf(Z.currentTarget), ce = { ArrowRight: (oe + 1) % fe.length, ArrowLeft: (oe + fe.length - 1) % fe.length, Home: 0, End: fe.length - 1 }[Z.key];
          ce !== void 0 && (Z.preventDefault(), fe[ce].focus(), fe[ce].click());
        },
        children: $ === "github" ? t.locale === "zh-CN" ? "GitHub 治理" : t.locale === "ja-JP" ? "GitHub 管理" : "GitHub governance" : r.text($)
      },
      $
    )) }),
    /* @__PURE__ */ s.jsx("section", { className: "pc-workspace", id: "repository-panel", role: "tabpanel", "aria-labelledby": `repository-${a}`, children: a === "github" ? /* @__PURE__ */ s.jsx(x2, { host: t, attempt: J }) : a === "connections" ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(_2, { draft: h, setDraft: m, query: c, setQuery: f, apply: P, clear: () => {
        m(nb), f(($) => ({ ...$, page: 1, provider: void 0, active: void 0 }));
      }, canCreate: ie, create: () => L(!0), t: r }),
      /* @__PURE__ */ s.jsx(j2, { manage: ie ? O : void 0, sync: ie && xe && t.issueRouteGrant ? z : void 0, state: w, t: r, retry: () => se(($) => $ + 1), select: D, canCreateBinding: xe, bindConnection: ($) => {
        ue($.connectionId), te(!0);
      } }),
      /* @__PURE__ */ s.jsx(ib, { state: w, query: c, setQuery: f, t: r })
    ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(C2, { host: t, draft: y, setDraft: x, query: p, setQuery: g, apply: k, clear: () => {
        x(up), g(($) => ({ ...$, page: 1, connectionId: void 0, access: void 0, active: void 0 }));
      }, canCreate: xe, create: () => {
        ue(void 0), te(!0);
      }, t: r }),
      /* @__PURE__ */ s.jsx(R2, { openWorkflow: t.openWorkflow, state: R, t: r, retry: () => se(($) => $ + 1), select: T, canQuickEnv: _e, onQuickEnv: K }),
      /* @__PURE__ */ s.jsx(ib, { state: R, query: p, setQuery: g, t: r })
    ] }) }),
    Q && /* @__PURE__ */ s.jsx(TA, { host: t, binding: Q, close: () => K(void 0), complete: ($) => {
      K(void 0), ge($);
    } }),
    /* @__PURE__ */ s.jsx(rb, { open: V, host: t, t: r, close: () => L(!1), complete: () => {
      L(!1), ge("connection"), o("connections"), f(($) => ({ ...$, page: 1 })), se(($) => $ + 1);
    } }),
    N && /* @__PURE__ */ s.jsx(rb, { saved: N, open: !0, host: t, t: r, close: () => z(void 0), complete: () => {
      z(void 0), M("bindings"), ge("binding"), x({ ...up, connectionId: N.connectionId }), g({ ...tb, connectionId: N.connectionId });
    } }, N.connectionId),
    /* @__PURE__ */ s.jsx(E2, { open: q, initialConnectionId: ae, host: t, t: r, close: () => {
      te(!1), ue(void 0);
    }, complete: () => {
      te(!1), ue(void 0), M("bindings"), ge("binding"), g(($) => ({ ...$, page: 1 })), se(($) => $ + 1);
    } }),
    A && /* @__PURE__ */ s.jsx(O2, { connection: A, host: t, t: r, close: () => O(void 0), complete: ($) => {
      O(void 0), ge(r.text($ === "delete" ? "gitRemoved" : "gitUpdated")), se((Z) => Z + 1);
    } }),
    /* @__PURE__ */ s.jsx(D2, { manage: ie ? () => {
      O(j), D(void 0);
    } : void 0, value: j, t: r, close: () => D(void 0) }),
    /* @__PURE__ */ s.jsx(A2, { value: _, t: r, close: () => T(void 0) })
  ] });
}
function _2({ draft: t, setDraft: r, query: a, setQuery: o, apply: c, clear: f, canCreate: p, create: g, t: h }) {
  return /* @__PURE__ */ s.jsxs("form", { className: "pc-toolbar", onSubmit: c, "aria-label": h.text("connectionFilters"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("provider") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: t.provider, onChange: (m) => r({ ...t, provider: m.target.value }), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "", children: h.text("allProviders") }),
          ["github", "gitlab", "gitea", "public"].map((m) => /* @__PURE__ */ s.jsx(ne, { value: m, children: h.text(m) }, m))
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("status") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: t.active, onChange: (m) => r({ ...t, active: m.target.value }), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "", children: h.text("allStatuses") }),
          /* @__PURE__ */ s.jsx(ne, { value: "true", children: h.text("enabled") }),
          /* @__PURE__ */ s.jsx(ne, { value: "false", children: h.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("sortBy") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: a.sort, onChange: (m) => o((y) => ({ ...y, page: 1, sort: m.target.value })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "updated_at", children: h.text("updated") }),
          /* @__PURE__ */ s.jsx(ne, { value: "created_at", children: h.text("created") }),
          /* @__PURE__ */ s.jsx(ne, { value: "connection_id", children: h.text("connectionId") }),
          /* @__PURE__ */ s.jsx(ne, { value: "provider", children: h.text("provider") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: h.text("direction") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: a.direction, onChange: (m) => o((y) => ({ ...y, page: 1, direction: m.target.value })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "desc", children: h.text("descending") }),
          /* @__PURE__ */ s.jsx(ne, { value: "asc", children: h.text("ascending") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s.jsx("div", { className: "pc-toolbar__controls", children: /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar__actions", children: [
      /* @__PURE__ */ s.jsx(re, { type: "button", variant: "ghost", onClick: f, children: h.text("clearFilters") }),
      /* @__PURE__ */ s.jsx(re, { type: "submit", children: h.text("applyFilters") }),
      p ? /* @__PURE__ */ s.jsxs(re, { type: "button", variant: "primary", onClick: g, children: [
        /* @__PURE__ */ s.jsx(nu, { "aria-hidden": "true", size: 15 }),
        h.text("newConnection")
      ] }) : null
    ] }) })
  ] });
}
function C2({ host: t, draft: r, setDraft: a, query: o, setQuery: c, apply: f, clear: p, canCreate: g, create: h, t: m }) {
  const y = !!r.connectionId.trim() && !Tg(r.connectionId.trim());
  return /* @__PURE__ */ s.jsxs("form", { className: "pc-toolbar", onSubmit: f, "aria-label": m.text("bindingFilters"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pc-filter-grid", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("connectionId") }),
        /* @__PURE__ */ s.jsx("praxis-choice", { config: {
          label: m.text("connectionId"),
          value: r.connectionId,
          custom: !0,
          load: (x) => Ib(t, x, !1),
          onPick: (x) => a({ ...r, connectionId: x })
        } })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("access") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: r.access, onChange: (x) => a({ ...r, access: x.target.value }), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "", children: m.text("allAccessModes") }),
          /* @__PURE__ */ s.jsx(ne, { value: "read_only", children: m.text("read_only") }),
          /* @__PURE__ */ s.jsx(ne, { value: "read_write", children: m.text("read_write") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("status") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: r.active, onChange: (x) => a({ ...r, active: x.target.value }), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "", children: m.text("allStatuses") }),
          /* @__PURE__ */ s.jsx(ne, { value: "true", children: m.text("enabled") }),
          /* @__PURE__ */ s.jsx(ne, { value: "false", children: m.text("disabled") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("sortBy") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: o.sort, onChange: (x) => c((w) => ({ ...w, page: 1, sort: x.target.value })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "updated_at", children: m.text("updated") }),
          /* @__PURE__ */ s.jsx(ne, { value: "created_at", children: m.text("created") }),
          /* @__PURE__ */ s.jsx(ne, { value: "repository_path", children: m.text("repositoryPath") }),
          /* @__PURE__ */ s.jsx(ne, { value: "access", children: m.text("access") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar__controls", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: m.text("direction") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: o.direction, onChange: (x) => c((w) => ({ ...w, page: 1, direction: x.target.value })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "desc", children: m.text("descending") }),
          /* @__PURE__ */ s.jsx(ne, { value: "asc", children: m.text("ascending") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar__actions", children: [
        /* @__PURE__ */ s.jsx(re, { type: "button", variant: "ghost", onClick: p, children: m.text("clearFilters") }),
        /* @__PURE__ */ s.jsx(re, { type: "submit", disabled: y, children: m.text("applyFilters") }),
        g ? /* @__PURE__ */ s.jsxs(re, { type: "button", variant: "primary", onClick: h, children: [
          /* @__PURE__ */ s.jsx(nu, { "aria-hidden": "true", size: 15 }),
          m.text("newBinding")
        ] }) : null
      ] })
    ] }),
    y ? /* @__PURE__ */ s.jsx("p", { className: "pc-filter-error", role: "alert", children: m.text("invalidFilter") }) : null
  ] });
}
function j2({ manage: t, sync: r, state: a, t: o, retry: c, select: f, canCreateBinding: p, bindConnection: g }) {
  const h = S.useMemo(() => [
    { id: "connection", header: o.text("connectionId"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx("strong", { children: m.original.connectionId }) },
    { id: "provider", header: o.text("provider"), cell: ({ row: m }) => o.text(m.original.provider) },
    { id: "origin", header: o.text("upstreamOrigin"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx("code", { children: m.original.upstreamOrigin }) },
    { id: "credential", header: o.text("credentialState"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(hi, { tone: m.original.credentialConfigured ? "success" : "neutral", children: o.text(m.original.credentialConfigured ? "credentialConfigured" : "noCredential") }) },
    { id: "status", header: o.text("status"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(kc, { active: m.original.active, t: o }) },
    { id: "updated", header: o.text("updated"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx("time", { dateTime: new Date(m.original.updatedAtMilliseconds).toISOString(), children: o.dateTime(m.original.updatedAtMilliseconds) }) },
    { id: "actions", header: o.text("actions"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(fl, { moreLabel: o.text("moreActions"), actions: [
      ...t ? [{ key: "manage", label: o.text("manageGit"), onClick: () => t(m.original) }] : [],
      ...r && m.original.active && m.original.provider !== "public" ? [{ key: "sync", label: "同步仓库", onClick: () => r(m.original) }] : [],
      ...p && m.original.active ? [{ key: "bind", label: o.text("bindRepository"), onClick: () => g(m.original) }] : []
    ] }) }
  ], [g, p, f, t, r, o]);
  return /* @__PURE__ */ s.jsx(qS, { state: a, columns: h, t: o, retry: c, empty: o.text("emptyConnections"), loading: o.text("loadingConnections"), rowId: (m) => m.connectionId, select: f, mobile: (m) => /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx(kc, { active: m.active, t: o }),
      /* @__PURE__ */ s.jsx("strong", { children: m.connectionId }),
      /* @__PURE__ */ s.jsx(Dr, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ s.jsxs("span", { children: [
      o.text(m.provider),
      " · ",
      m.upstreamOrigin
    ] }),
    /* @__PURE__ */ s.jsx("small", { children: o.dateTime(m.updatedAtMilliseconds) })
  ] }) });
}
function R2({ openWorkflow: t, state: r, t: a, retry: o, select: c, canQuickEnv: f, onQuickEnv: p }) {
  const g = S.useMemo(() => [
    { id: "repository", header: a.text("repositoryPath"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx("strong", { children: h.original.repositoryPath }) },
    { id: "connection", header: a.text("connectionId"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx("code", { children: h.original.connectionId }) },
    { id: "branch", header: a.text("defaultBranch"), cell: ({ row: h }) => h.original.defaultBranch || a.text("notSpecified") },
    { id: "access", header: a.text("access"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx(hi, { tone: h.original.access === "read_write" ? "warning" : "neutral", children: a.text(h.original.access) }) },
    { id: "status", header: a.text("status"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx(kc, { active: h.original.active, t: a }) },
    { id: "updated", header: a.text("updated"), cell: ({ row: h }) => /* @__PURE__ */ s.jsx("time", { dateTime: new Date(h.original.updatedAtMilliseconds).toISOString(), children: a.dateTime(h.original.updatedAtMilliseconds) }) },
    ...f || t ? [{
      id: "actions",
      header: a.text("actions"),
      cell: ({ row: h }) => /* @__PURE__ */ s.jsx(fl, { moreLabel: a.text("moreActions"), actions: [
        ...t && h.original.active ? [{
          key: "permissions",
          label: "权限管理",
          onClick: () => t("repository", h.original.repositoryBindingId)
        }] : [],
        ...f && h.original.active ? [{
          key: "quick-env",
          label: "一键建环境",
          disabled: !h.original.active,
          onClick: () => p(h.original)
        }] : []
      ] })
    }] : []
  ], [t, f, p, c, a]);
  return /* @__PURE__ */ s.jsx(qS, { state: r, columns: g, t: a, retry: o, empty: a.text("emptyBindings"), loading: a.text("loadingBindings"), rowId: (h) => h.repositoryBindingId, select: c, mobile: (h) => /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx(kc, { active: h.active, t: a }),
      /* @__PURE__ */ s.jsx("strong", { children: h.repositoryPath }),
      /* @__PURE__ */ s.jsx(Dr, { "aria-hidden": "true", size: 17 })
    ] }),
    /* @__PURE__ */ s.jsxs("span", { children: [
      h.connectionId,
      " · ",
      a.text(h.access)
    ] }),
    /* @__PURE__ */ s.jsx("small", { children: a.dateTime(h.updatedAtMilliseconds) })
  ] }) });
}
function qS({ state: t, columns: r, t: a, retry: o, empty: c, loading: f, rowId: p, select: g, mobile: h }) {
  var x;
  const m = ((x = t.value) == null ? void 0 : x.items) ?? [], y = hl({ data: m, columns: r, getCoreRowModel: ml() });
  return t.loading && !t.value ? /* @__PURE__ */ s.jsx("div", { className: "pc-state", role: "status", children: f }) : t.error && !t.value ? /* @__PURE__ */ s.jsxs("div", { className: "pc-state", role: "alert", children: [
    /* @__PURE__ */ s.jsx("strong", { children: T2(t.error, a) }),
    t.error.status !== 403 && /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: o, children: a.text("retry") })
  ] }) : /* @__PURE__ */ s.jsxs("div", { className: "pc-table-region", "aria-busy": t.loading, children: [
    t.error && t.value ? /* @__PURE__ */ s.jsxs("div", { className: "pc-stale", role: "status", children: [
      a.text("stale"),
      " ",
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: o, children: a.text("retry") })
    ] }) : null,
    m.length === 0 ? /* @__PURE__ */ s.jsx(gl, { children: c }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ s.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ s.jsx("thead", { children: y.getHeaderGroups().map((w) => /* @__PURE__ */ s.jsx("tr", { children: w.headers.map((b) => /* @__PURE__ */ s.jsx("th", { children: kn(b.column.columnDef.header, b.getContext()) }, b.id)) }, w.id)) }),
        /* @__PURE__ */ s.jsx("tbody", { children: y.getRowModel().rows.map((w) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => g(w.original), onKeyDown: (b) => {
          (b.key === "Enter" || b.key === " ") && (b.preventDefault(), g(w.original));
        }, children: w.getVisibleCells().map((b) => /* @__PURE__ */ s.jsx("td", { children: kn(b.column.columnDef.cell, b.getContext()) }, b.id)) }, p(w.original))) })
      ] }) }),
      /* @__PURE__ */ s.jsx("div", { className: "pc-mobile-list", children: m.map((w) => /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: () => g(w), children: h(w) }, p(w))) })
    ] })
  ] });
}
function ib({ state: t, query: r, setQuery: a, t: o }) {
  var h;
  const c = ((h = t.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(c / r.pageSize)), p = c === 0 ? 0 : (r.page - 1) * r.pageSize + 1, g = Math.min(c, r.page * r.pageSize);
  return !c && r.page === 1 ? null : /* @__PURE__ */ s.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ s.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(c) }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: r.pageSize, onChange: (m) => a((y) => ({ ...y, page: 1, pageSize: Number(m.target.value) })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "10", children: "10" }),
          /* @__PURE__ */ s.jsx(ne, { value: "20", children: "20" }),
          /* @__PURE__ */ s.jsx(ne, { value: "50", children: "50" }),
          /* @__PURE__ */ s.jsx(ne, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(re, { disabled: r.page <= 1 || t.loading, onClick: () => a((m) => ({ ...m, page: m.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ s.jsx("span", { children: o.text("pageNumber", { page: r.page, pages: f }) }),
      /* @__PURE__ */ s.jsx(re, { disabled: r.page >= f || t.loading, onClick: () => a((m) => ({ ...m, page: m.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
async function zc(t, r, a, o, c, f, p) {
  const g = await t.request({
    audience: "praxis-control",
    path: "/api/control-management/v1/git-repositories/" + (p ? "sync" : "discover"),
    init: {
      method: "POST",
      signal: f,
      headers: { "Content-Type": "application/json", Accept: "application/json", "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify(p ? { connection_id: p.connectionId, revision: p.revision, page: c } : { provider: r, upstream_origin: a.trim().replace(/\/+$/, ""), token: o, page: c })
    }
  });
  if (!g.ok) throw new ve(g.status, "request_failed");
  const h = await g.json();
  if (!Array.isArray(h.items) || typeof h.more != "boolean" || h.items.some((m) => typeof (m == null ? void 0 : m.path) != "string" || typeof m.defaultBranch != "string" || typeof m.isPrivate != "boolean" || m.description !== void 0 && typeof m.description != "string"))
    throw new Error("invalid_repository_page");
  return h;
}
function dp(t) {
  return t.toLowerCase().replace(/[^a-z0-9._:-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || `repo-${Date.now()}`;
}
function $S(t, r) {
  const [a, o] = S.useState("");
  return S.useEffect(() => {
    let c = !0;
    return o(""), r && t.authorizeGitHub && t.githubClientId && t.githubClientId().then((f) => {
      c && o(f);
    }).catch(() => {
    }), () => {
      c = !1;
    };
  }, [t, r]), r ? a : "";
}
function rb({ saved: t, open: r, host: a, t: o, close: c, complete: f }) {
  var mt, We;
  const p = !!(t || a.provisionSecretGrant), [g, h] = S.useState(p ? "quick" : "existing"), [m, y] = S.useState({ connectionId: (t == null ? void 0 : t.connectionId) ?? "", provider: (t == null ? void 0 : t.provider) ?? "github", upstreamOrigin: (t == null ? void 0 : t.upstreamOrigin) ?? "https://github.com", credentialSecretId: "", credentialGrantId: "", active: !0 }), x = !t && m.provider !== "public" && p, [w, b] = S.useState(""), R = $S(a, !!(r && !t && g === "quick" && m.provider === "github" && m.upstreamOrigin === "https://github.com")), [C, j] = S.useState(!1), D = !!(g === "quick" && R && C), [_, T] = S.useState(!1), [A, O] = S.useState(), N = S.useRef(!1), [z, V] = S.useState(/* @__PURE__ */ new Set()), [L, q] = S.useState([]), [te, ae] = S.useState(), ue = S.useRef(null);
  S.useEffect(() => (j(!1), N.current = !1, b(""), q([]), ae(void 0), K(/* @__PURE__ */ new Set()), O(void 0), T(!1), () => {
    var le;
    return (le = ue.current) == null ? void 0 : le.abort();
  }), [m.provider, m.upstreamOrigin, r]);
  const [pe, ge] = S.useState(""), [Q, K] = S.useState(() => /* @__PURE__ */ new Set()), [J, se] = S.useState("read_only"), [ie, xe] = S.useState(!1), [_e, De] = S.useState(), [M, P] = S.useState(), k = S.useRef(null), [$, Z] = S.useState([]);
  function fe() {
    k.current = null, Z([]), y({ connectionId: "", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: !0 }), b(""), q([]), ge(""), K(/* @__PURE__ */ new Set()), O(void 0), De(void 0);
  }
  function oe() {
    ie || (fe(), P(void 0), c());
  }
  function ce(le) {
    le || oe();
  }
  S.useEffect(() => {
    t && r && me();
  }, [t, r]);
  async function me(le = 1) {
    var Se, st;
    if (!t && !w.trim() || m.provider === "public") return;
    (Se = ue.current) == null || Se.abort();
    const ke = new AbortController();
    ue.current = ke, T(!0), O(void 0);
    try {
      const [{ items: tt, more: vi }, Bn] = await Promise.all([
        zc(a, m.provider, m.upstreamOrigin, w.trim(), le, ke.signal, t),
        t && le === 1 ? ly(a, t.connectionId, ke.signal) : z
      ]);
      if (ke.signal.aborted) return;
      N.current = !0, V(Bn);
      const Yn = new Map((le === 1 ? [] : L).map((qt) => [qt.path, qt]));
      for (const qt of tt) Yn.set(qt.path, qt);
      if (q([...Yn.values()]), ae(vi && (le === 1 || Yn.size > L.length) ? le + 1 : void 0), le === 1 && K(/* @__PURE__ */ new Set()), !m.connectionId.trim()) {
        const qt = ((st = tt[0]) == null ? void 0 : st.path.split("/")[0]) || "main";
        y((on) => ({ ...on, connectionId: dp(`${on.provider}-${qt}`) }));
      }
      le === 1 && tt.length === 0 && O("Token 验证成功，但未发现可见仓库。");
    } catch (tt) {
      ke.signal.aborted || O(t && tt instanceof ve && tt.status === 409 ? "连接版本已变更、已停用或发现授权不可用，请刷新后检查授权。" : tt instanceof ve && tt.status === 422 ? "上游拒绝访问，请检查令牌和仓库权限。" : "拉取失败，请检查公网 HTTPS 地址或稍后重试。");
    } finally {
      ke.signal.aborted || T(!1);
    }
  }
  function Ce(le) {
    K((ke) => {
      const Se = new Set(ke);
      return Se.has(le) ? Se.delete(le) : Se.add(le), Se;
    });
  }
  async function Ne(le, ke) {
    var vi, Bn, Yn, qt;
    if (le.preventDefault(), _ || ie) return;
    if (xe(!0), P(void 0), !t && m.provider !== "public" && g === "quick" && !D && !w.trim() && !((vi = k.current) != null && vi.savedSecretId) && !((Bn = k.current) != null && Bn.refs)) {
      O("请粘贴 Personal Access Token"), xe(!1);
      return;
    }
    if (!Eo(m.upstreamOrigin.trim().replace(/\/+$/, ""))) {
      P(new ve(400, "invalid_upstream_origin")), xe(!1);
      return;
    }
    if (m.connectionId.trim() && !Tg(m.connectionId.trim())) {
      P(new ve(400, "invalid_connection_id")), xe(!1);
      return;
    }
    const Se = k.current ?? (k.current = {
      id: il("connection"),
      connectionId: m.connectionId.trim() || dp(`${m.provider}-${Date.now().toString(36)}`),
      bindings: /* @__PURE__ */ new Map(),
      completed: /* @__PURE__ */ new Set()
    }), st = Se.connectionId, tt = g === "quick" && m.provider !== "public" ? L.filter((on) => Q.has(on.path)) : [];
    try {
      if (tt.length && !a.issueRouteGrant) throw new ve(403, "forbidden");
      if (t) {
        if (!tt.length) return;
        const Ze = new AbortController(), _n = await ly(a, t.connectionId, Ze.signal);
        for (const Oo of tt) _n.has(Oo.path) && Se.completed.add(Oo.path);
        if (Se.completed.size === tt.length) {
          f();
          return;
        }
        const Qt = await Nb(a, t.connectionId, Ze.signal);
        if (!Qt || Qt.connectionRevision !== t.revision) throw new ve(409, "conflict");
        Se.savedSecretId = Qt.secretId, Se.revision = t.revision;
      } else if (m.provider !== "public" && a.provisionSecretGrant && !Se.refs) {
        let Ze;
        if (D && !Se.savedSecretId)
          try {
            Ze = await a.authorizeGitHub(R);
          } catch {
            k.current = null, O(o.text("gitOAuthCancelled"));
            return;
          }
        if (!D && g === "quick" && !N.current && !Se.savedSecretId)
          try {
            await zc(a, m.provider, m.upstreamOrigin, w.trim(), 1, new AbortController().signal), N.current = !0;
          } catch (Qt) {
            k.current = null, O(Qt instanceof ve && Qt.status === 422 ? "令牌验证失败，请检查仓库权限。" : "无法验证令牌，请检查上游地址并重试。");
            return;
          }
        g === "existing" && (Se.savedSecretId = m.credentialSecretId);
        const _n = await yo("git_discovery", m.provider, m.upstreamOrigin.trim().replace(/\/+$/, ""), st);
        De(o.text(Se.savedSecretId ? "setupGrant" : "setupSecret")), Se.refs = await a.provisionSecretGrant({
          githubOAuth: Ze,
          name: `git-${st}`,
          kind: "bearer_token",
          secretValue: g === "quick" ? w.trim() : "",
          purpose: "git_discovery",
          connectionRevision: _n,
          routeRevision: _n,
          connectionKey: st,
          routeKey: st,
          setupId: Se.id,
          savedSecretId: Se.savedSecretId,
          onSecretCreated: (Qt) => {
            Se.savedSecretId = Qt, b(""), De(o.text("setupGrant"));
          }
        }), b("");
      }
      const on = ((Yn = Se.refs) == null ? void 0 : Yn.secretId) ?? Se.savedSecretId ?? m.credentialSecretId.trim();
      Se.revision || (De(Se.refs ? o.text("setupConnection") : o.text("savingRepository")), Se.revision = await fC(a, {
        ...m,
        connectionId: st,
        upstreamOrigin: m.upstreamOrigin.trim().replace(/\/+$/, ""),
        credentialSecretId: m.provider === "public" ? "" : on,
        credentialGrantId: m.provider === "public" ? "" : ((qt = Se.refs) == null ? void 0 : qt.grantId) ?? m.credentialGrantId.trim()
      }, Se.id));
      const oa = ke ? $.filter((Ze) => Ze.path !== ke && !Se.completed.has(Ze.path)) : [];
      for (const Ze of tt) {
        if (Se.completed.has(Ze.path) || ke && ke !== Ze.path) continue;
        const _n = Se.bindings.get(Ze.path) ?? il("binding");
        Se.bindings.set(Ze.path, _n), De(`${o.text("setupBindings")} ${Se.completed.size}/${tt.length} · ${Ze.path}`);
        try {
          await vb(a, {
            repositoryBindingId: dp(`${st}-${Ze.path.replace("/", "-")}`).slice(0, 102) + "-" + _n.slice(-16),
            connectionId: st,
            repositoryPath: Ze.path,
            defaultBranch: Ze.defaultBranch || "main",
            access: J,
            active: !0
          }, _n, void 0, { secretId: on, connectionRevision: Se.revision }), Se.completed.add(Ze.path);
        } catch (Qt) {
          oa.push({ path: Ze.path, message: jo(Bc(Qt), o) });
        }
      }
      if (oa.length) {
        De(`${o.text("setupBindings")} ${Se.completed.size}/${tt.length} · ${[...Se.completed].join(", ")}`), Z(oa);
        return;
      }
      fe(), f();
    } catch (on) {
      if (D && !Se.savedSecretId) {
        De(void 0), k.current = null, O(o.text("gitOAuthFailed"));
        return;
      }
      P(Bc(on));
    } finally {
      xe(!1);
    }
  }
  const ze = S.useMemo(() => {
    const le = pe.trim().toLowerCase();
    return le ? L.filter((ke) => ke.path.toLowerCase().includes(le) || (ke.description ?? "").toLowerCase().includes(le)) : L;
  }, [L, pe]);
  return /* @__PURE__ */ s.jsx(Gt, { open: r, onOpenChange: ce, children: /* @__PURE__ */ s.jsx(Gi, { title: t ? "同步仓库" : o.text("newConnectionTitle"), description: t ? t.connectionId + " · " + t.upstreamOrigin : o.text("newConnectionDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pc-repository-form pc-connect", noValidate: !0, onSubmit: Ne, children: [
    /* @__PURE__ */ s.jsxs("div", { inert: ie || !!_e, style: { display: "contents" }, children: [
      !t && /* @__PURE__ */ s.jsx(s.Fragment, { children: /* @__PURE__ */ s.jsxs("div", { className: "pc-platform-row", children: [
        /* @__PURE__ */ s.jsx(qe, { label: o.text("provider"), help: m.provider === "public" ? o.text("publicConnectionHelp") : void 0, htmlFor: "pc-new-provider", children: /* @__PURE__ */ s.jsx(Ie, { id: "pc-new-provider", value: m.provider, onChange: (le) => {
          const ke = le.target.value, Se = { github: "https://github.com", gitlab: "https://gitlab.com", gitea: "", public: "" }, st = !m.upstreamOrigin || m.upstreamOrigin === Se[m.provider];
          y({ ...m, provider: ke, upstreamOrigin: st ? Se[ke] : m.upstreamOrigin, credentialSecretId: "", credentialGrantId: "" }), q([]), K(/* @__PURE__ */ new Set());
        }, children: ["github", "gitlab", "gitea", "public"].map((le) => /* @__PURE__ */ s.jsx(ne, { value: le, children: o.text(le) }, le)) }) }),
        /* @__PURE__ */ s.jsx(qe, { label: o.text("upstreamOrigin"), help: o.text("upstreamOriginHelp"), htmlFor: "pc-new-origin", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-new-origin", placeholder: "https://", required: !0, type: "url", maxLength: 1024, autoComplete: "off", spellCheck: !1, "aria-invalid": (M == null ? void 0 : M.code) === "invalid_upstream_origin" || void 0, value: m.upstreamOrigin, onChange: (le) => y({ ...m, upstreamOrigin: le.target.value }) }) })
      ] }) }),
      m.provider !== "public" && /* @__PURE__ */ s.jsx(s.Fragment, { children: /* @__PURE__ */ s.jsxs(
        XS,
        {
          label: o.text("credentialMode"),
          enabled: x,
          first: o.text("quickMode"),
          second: o.text("existingMode"),
          alternate: g === "existing",
          change: (le) => h(le ? "existing" : "quick"),
          children: [
            p ? null : /* @__PURE__ */ s.jsx("p", { role: "note", children: o.text("quickSecretPermission") }),
            g === "quick" && p ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              R && /* @__PURE__ */ s.jsxs("label", { children: [
                /* @__PURE__ */ s.jsx(nl, { checked: D, disabled: _, onChange: (le) => {
                  j(le.target.checked), b(""), q([]), K(/* @__PURE__ */ new Set()), ae(void 0), O(void 0), N.current = !1;
                } }),
                o.text("gitOAuth")
              ] }),
              t ? /* @__PURE__ */ s.jsx(re, { type: "button", disabled: _, onClick: () => void me(), children: _ ? "正在同步…" : "重新同步" }) : D ? null : /* @__PURE__ */ s.jsx(qe, { label: "访问令牌 (PAT)", help: "粘贴 GitHub / GitLab / Gitea Token，将自动加密托管到组织密钥并签发授权", htmlFor: "pc-quick-git-token", children: /* @__PURE__ */ s.jsxs("div", { className: "pc-token-row", children: [
                /* @__PURE__ */ s.jsx(Fe, { id: "pc-quick-git-token", type: "password", autoComplete: "new-password", placeholder: "输入平台访问令牌", value: w, onChange: (le) => {
                  var ke;
                  N.current = !1, (ke = ue.current) == null || ke.abort(), T(!1), ae(void 0), q([]), K(/* @__PURE__ */ new Set()), O(void 0), b(le.target.value);
                } }),
                /* @__PURE__ */ s.jsx(re, { type: "button", disabled: _ || !w.trim() || !m.upstreamOrigin.trim(), onClick: () => {
                  me();
                }, children: _ ? "拉取中..." : "拉取仓库" })
              ] }) }),
              A ? /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "status", children: A }) : null,
              L.length > 0 ? /* @__PURE__ */ s.jsxs("div", { style: { border: "1px solid #e2e8f0", borderRadius: "8px", padding: "10px", display: "grid", gap: "8px", background: "#f8fafc" }, children: [
                /* @__PURE__ */ s.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }, children: [
                  /* @__PURE__ */ s.jsxs("strong", { style: { fontSize: "13px" }, children: [
                    "已发现 ",
                    L.length,
                    " 个仓库（已选 ",
                    Q.size,
                    " 个一键绑定）"
                  ] }),
                  /* @__PURE__ */ s.jsxs(Ie, { "aria-label": "默认权限", value: J, onChange: (le) => se(le.target.value), children: [
                    /* @__PURE__ */ s.jsx(ne, { value: "read_write", children: "读写 (read_write)" }),
                    /* @__PURE__ */ s.jsx(ne, { value: "read_only", children: "只读 (read_only)" })
                  ] })
                ] }),
                te && /* @__PURE__ */ s.jsx(re, { type: "button", disabled: _, onClick: () => void me(te), children: "加载更多仓库" }),
                /* @__PURE__ */ s.jsx(Fe, { type: "search", placeholder: "搜索已加载的仓库...", value: pe, onChange: (le) => ge(le.target.value) }),
                /* @__PURE__ */ s.jsx("div", { style: { maxHeight: "180px", overflowY: "auto", display: "grid", gap: "4px", background: "#fff", borderRadius: "6px", padding: "6px", border: "1px solid #e2e8f0" }, children: ze.map((le) => /* @__PURE__ */ s.jsxs("label", { style: { display: "flex", alignItems: "center", gap: "8px", padding: "4px 6px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }, children: [
                  /* @__PURE__ */ s.jsx(nl, { disabled: z.has(le.path), checked: Q.has(le.path) || z.has(le.path), onChange: () => Ce(le.path) }),
                  /* @__PURE__ */ s.jsx("span", { style: { fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: le.path }),
                  /* @__PURE__ */ s.jsx("small", { style: { color: "#64748b" }, children: le.defaultBranch }),
                  /* @__PURE__ */ s.jsx(hi, { tone: le.isPrivate ? "neutral" : "success", children: le.isPrivate ? "私有" : "公开" })
                ] }, le.path)) })
              ] }) : null
            ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              /* @__PURE__ */ s.jsx(qe, { label: o.text("credentialSecretId"), help: o.text("credentialReferenceHelp"), htmlFor: "pc-new-secret", children: (mt = a.choices) != null && mt.gitSecrets ? /* @__PURE__ */ s.jsx("praxis-choice", { config: {
                inputId: "pc-new-secret",
                label: o.text("credentialSecretId"),
                value: m.credentialSecretId,
                required: !0,
                custom: !0,
                load: a.choices.gitSecrets,
                onPick: (le) => y({ ...m, credentialSecretId: le, credentialGrantId: "" })
              } }) : /* @__PURE__ */ s.jsx(Fe, { id: "pc-new-secret", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: m.credentialSecretId, onChange: (le) => y({ ...m, credentialSecretId: le.target.value }) }) }),
              !p && /* @__PURE__ */ s.jsx(qe, { label: o.text("credentialGrantId"), help: o.text("credentialReferenceHelp"), htmlFor: "pc-new-grant", children: (We = a.choices) != null && We.gitGrants ? /* @__PURE__ */ s.jsx("praxis-choice", { config: {
                inputId: "pc-new-grant",
                label: o.text("credentialGrantId"),
                value: m.credentialGrantId,
                required: !0,
                custom: !0,
                load: a.choices.gitGrants,
                parent: m.credentialSecretId,
                disabled: !m.credentialSecretId,
                onPick: (le) => y({ ...m, credentialGrantId: le })
              } }) : /* @__PURE__ */ s.jsx(Fe, { id: "pc-new-grant", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: m.credentialGrantId, onChange: (le) => y({ ...m, credentialGrantId: le.target.value }) }) })
            ] })
          ]
        }
      ) }),
      !t && /* @__PURE__ */ s.jsxs("div", { className: "pc-checkbox", children: [
        /* @__PURE__ */ s.jsx(nl, { id: "pc-new-connection-active", checked: m.active, onCheckedChange: (le) => y({ ...m, active: le }) }),
        /* @__PURE__ */ s.jsxs("span", { className: "praxis-title", children: [
          /* @__PURE__ */ s.jsx("label", { htmlFor: "pc-new-connection-active", children: /* @__PURE__ */ s.jsx("strong", { children: o.text("enableConnection") }) }),
          /* @__PURE__ */ s.jsx("praxis-tip", { label: o.text("enableConnection"), text: o.text("enableConnectionHelp") })
        ] })
      ] }),
      !t && /* @__PURE__ */ s.jsxs("details", { children: [
        /* @__PURE__ */ s.jsx("summary", { children: a.locale === "zh-CN" ? "高级设置" : a.locale === "ja-JP" ? "詳細設定" : "Advanced settings" }),
        /* @__PURE__ */ s.jsx(qe, { label: o.text("connectionId"), help: o.text("connectionIdHelp"), htmlFor: "pc-new-connection-id", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-new-connection-id", placeholder: "留空将自动生成，如 github-org", maxLength: 191, autoComplete: "off", spellCheck: !1, "aria-invalid": (M == null ? void 0 : M.code) === "invalid_connection_id" || void 0, value: m.connectionId, onChange: (le) => y({ ...m, connectionId: le.target.value }) }) })
      ] })
    ] }),
    $.length > 0 && /* @__PURE__ */ s.jsx("ul", { role: "alert", children: $.map(({ path: le, message: ke }) => /* @__PURE__ */ s.jsxs("li", { children: [
      le,
      " · ",
      ke,
      " ",
      /* @__PURE__ */ s.jsxs(re, { type: "button", disabled: ie, onClick: (Se) => void Ne(Se, le), children: [
        "重试 ",
        le
      ] })
    ] }, le)) }),
    ($.length > 0 || M) && /* @__PURE__ */ s.jsx("p", { children: o.text("setupRetry") }),
    _e ? /* @__PURE__ */ s.jsx("p", { role: "status", style: { fontSize: "12.5px", color: "#2563eb", margin: 0 }, children: _e }) : null,
    M ? /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "alert", children: jo(M, o) }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ s.jsx(re, { type: "button", onClick: oe, disabled: ie, children: o.text("cancel") }),
      /* @__PURE__ */ s.jsx(re, { type: "submit", variant: "primary", disabled: ie || _ || !!t && !Q.size, children: ie ? o.text("savingRepository") : t ? `绑定所选仓库 (${Q.size})` : g === "quick" && Q.size > 0 ? `连接并绑定 (${Q.size})` : o.text("createConnection") })
    ] })
  ] }) }) });
}
function E2({ open: t, initialConnectionId: r, host: a, t: o, close: c, complete: f }) {
  const [p, g] = S.useState(() => ({ repositoryBindingId: "repo-" + crypto.randomUUID(), connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: !0 })), [h, m] = S.useState(!1), [y, x] = S.useState();
  S.useEffect(() => {
    t && r && g((D) => ({ ...D, connectionId: r }));
  }, [r, t]);
  const w = S.useRef(null);
  function b() {
    w.current = null, g({ repositoryBindingId: "repo-" + crypto.randomUUID(), connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: !0 });
  }
  function R() {
    h || (b(), x(void 0), c());
  }
  function C(D) {
    D || R();
  }
  async function j(D) {
    var _;
    if (D.preventDefault(), m(!0), x(void 0), !p.connectionId.trim() || !p.repositoryPath.trim()) {
      x(new ve(400, "invalid_request")), m(!1);
      return;
    }
    try {
      const T = await Nb(a, p.connectionId, new AbortController().signal), A = JSON.stringify([p, T]);
      ((_ = w.current) == null ? void 0 : _.snapshot) !== A && (w.current = { snapshot: A, key: il("binding") }), await vb(a, p, w.current.key, void 0, T), b(), f();
    } catch (T) {
      x(T instanceof ve ? T : new ve(503, "request_failed"));
    } finally {
      m(!1);
    }
  }
  return /* @__PURE__ */ s.jsx(Gt, { open: t, onOpenChange: C, children: /* @__PURE__ */ s.jsx(Gi, { title: o.text("newBindingTitle"), description: o.text("newBindingDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pc-repository-form", noValidate: !0, onSubmit: j, children: [
    /* @__PURE__ */ s.jsx(qe, { label: o.text("connectionId"), help: o.text("bindingConnectionHelp"), htmlFor: "pc-binding-connection", children: /* @__PURE__ */ s.jsx("praxis-choice", { config: {
      inputId: "pc-binding-connection",
      label: o.text("connectionId"),
      value: p.connectionId,
      required: !0,
      load: (D) => Ib(a, D, !0),
      onPick: (D) => g({ ...p, connectionId: D })
    } }) }),
    /* @__PURE__ */ s.jsx(qe, { label: o.text("repositoryPath"), help: o.text("repositoryPathHelp"), htmlFor: "pc-repository-path", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-repository-path", required: !0, maxLength: 512, autoComplete: "off", spellCheck: !1, placeholder: "支持 owner/repo 或直接粘贴 Git URL", value: p.repositoryPath, onChange: (D) => {
      const T = D.target.value.trim().match(/^(?:https?:\/\/[^/]+\/|git@[^:]+:)([^/]+\/[^/\s]+?)(?:\.git)?\/?$/i), A = T ? T[1] : D.target.value;
      g((O) => ({
        ...O,
        repositoryPath: A
      }));
    } }) }),
    /* @__PURE__ */ s.jsx(qe, { label: o.text("defaultBranch"), help: o.text("defaultBranchHelp"), htmlFor: "pc-default-branch", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-default-branch", maxLength: 255, autoComplete: "off", spellCheck: !1, value: p.defaultBranch, onChange: (D) => g({ ...p, defaultBranch: D.target.value }) }) }),
    /* @__PURE__ */ s.jsx(qe, { label: o.text("access"), help: o.text("accessHelp"), htmlFor: "pc-binding-access", children: /* @__PURE__ */ s.jsxs(Ie, { id: "pc-binding-access", value: p.access, onChange: (D) => g({ ...p, access: D.target.value }), children: [
      /* @__PURE__ */ s.jsx(ne, { value: "read_only", children: o.text("read_only") }),
      /* @__PURE__ */ s.jsx(ne, { value: "read_write", children: o.text("read_write") })
    ] }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-checkbox", children: [
      /* @__PURE__ */ s.jsx(nl, { id: "pc-new-binding-active", checked: p.active, onCheckedChange: (D) => g({ ...p, active: D }) }),
      /* @__PURE__ */ s.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ s.jsx("label", { htmlFor: "pc-new-binding-active", children: /* @__PURE__ */ s.jsx("strong", { children: o.text("enableBinding") }) }),
        /* @__PURE__ */ s.jsx("praxis-tip", { label: o.text("enableBinding"), text: o.text("enableBindingHelp") })
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("details", { style: { gridColumn: "1 / -1" }, children: [
      /* @__PURE__ */ s.jsx("summary", { style: { cursor: "pointer", paddingBlock: 8 }, children: a.locale === "zh-CN" ? "高级设置" : a.locale === "ja-JP" ? "詳細設定" : "Advanced settings" }),
      /* @__PURE__ */ s.jsx(qe, { label: o.text("repositoryBindingId"), help: o.text("bindingIdHelp"), htmlFor: "pc-new-binding-id", children: /* @__PURE__ */ s.jsx(Fe, { id: "pc-new-binding-id", required: !0, maxLength: 191, autoComplete: "off", spellCheck: !1, value: p.repositoryBindingId, onChange: (D) => g({ ...p, repositoryBindingId: D.target.value }) }) })
    ] }),
    y ? /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "alert", children: jo(y, o) }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ s.jsx(re, { type: "button", onClick: R, disabled: h, children: o.text("cancel") }),
      /* @__PURE__ */ s.jsx(re, { type: "submit", variant: "primary", disabled: h, children: o.text(h ? "savingRepository" : "createBinding") })
    ] })
  ] }) }) });
}
function D2({ manage: t, value: r, t: a, close: o }) {
  return /* @__PURE__ */ s.jsx(Gt, { open: !!r, onOpenChange: (c) => {
    c || o();
  }, children: r ? /* @__PURE__ */ s.jsxs(Ar, { title: a.text("connectionDetails"), description: a.text("connectionDetailsDescription"), closeLabel: a.text("close"), children: [
    /* @__PURE__ */ s.jsx(YS, { title: a.text("connectionFacts"), values: [[a.text("connectionId"), r.connectionId], [a.text("provider"), a.text(r.provider)], [a.text("upstreamOrigin"), r.upstreamOrigin], [a.text("credentialState"), a.text(r.credentialConfigured ? "credentialConfigured" : "noCredential")], [a.text("status"), a.text(r.active ? "enabled" : "disabled")], [a.text("revision"), r.revision], [a.text("created"), a.dateTime(r.createdAtMilliseconds)], [a.text("updated"), a.dateTime(r.updatedAtMilliseconds)]] }),
    t && /* @__PURE__ */ s.jsx(re, { type: "button", onClick: t, children: a.text("manageGit") })
  ] }) : null });
}
function A2({ value: t, t: r, close: a }) {
  return /* @__PURE__ */ s.jsx(Gt, { open: !!t, onOpenChange: (o) => {
    o || a();
  }, children: t ? /* @__PURE__ */ s.jsx(Ar, { title: r.text("bindingDetails"), description: r.text("bindingDetailsDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ s.jsx(YS, { title: r.text("bindingFacts"), values: [[r.text("repositoryBindingId"), t.repositoryBindingId], [r.text("repositoryPath"), t.repositoryPath], [r.text("connectionId"), t.connectionId], [r.text("defaultBranch"), t.defaultBranch || r.text("notSpecified")], [r.text("access"), r.text(t.access)], [r.text("status"), r.text(t.active ? "enabled" : "disabled")], [r.text("revision"), t.revision], [r.text("created"), r.dateTime(t.createdAtMilliseconds)], [r.text("updated"), r.dateTime(t.updatedAtMilliseconds)]] }) }) : null });
}
function YS({ title: t, values: r }) {
  return /* @__PURE__ */ s.jsxs("section", { className: "pc-detail-section", children: [
    /* @__PURE__ */ s.jsx("h2", { children: t }),
    /* @__PURE__ */ s.jsx("dl", { children: r.map(([a, o]) => /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("dt", { children: a }),
      /* @__PURE__ */ s.jsx("dd", { children: o })
    ] }, a)) })
  ] });
}
function kc({ active: t, t: r }) {
  return /* @__PURE__ */ s.jsx(hi, { tone: t ? "success" : "neutral", children: r.text(t ? "enabled" : "disabled") });
}
function ab(t, r) {
  return { ...t, loading: !1, error: r instanceof ve ? r : new ve(503, "request_failed") };
}
function T2(t, r) {
  return (t == null ? void 0 : t.status) === 403 ? r.text("repositoryForbidden") : (t == null ? void 0 : t.status) === 429 ? r.text("rateLimited") : r.text("repositoryLoadFailed");
}
function Bc(t) {
  if (t instanceof ve) return t;
  const r = t instanceof Error && "status" in t && typeof t.status == "number" ? t.status : 503;
  return new ve(r, "request_failed");
}
function jo(t, r) {
  return t.code === "invalid_upstream_origin" ? r.text("repositoryOriginInvalid") : t.code === "invalid_connection_id" ? r.text("repositoryConnectionIdInvalid") : t.status === 403 ? r.text("repositoryManageForbidden") : t.status === 409 ? r.text("repositoryConflict") : t.status === 429 ? r.text("rateLimited") : t.status === 400 ? r.text("repositoryInvalid") : r.text("repositoryCreateFailed");
}
function Tg(t) {
  return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(t);
}
function O2({ connection: t, host: r, t: a, close: o, complete: c }) {
  const [f, p] = S.useState(), [g, h] = S.useState(), [m, y] = S.useState(t.upstreamOrigin), [x, w] = S.useState(""), [b, R] = S.useState(!1), [C, j] = S.useState(""), [D, _] = S.useState(""), [T, A] = S.useState(!1), O = S.useRef(null), N = t.provider !== "public", z = $S(r, t.provider === "github" && m === "https://github.com"), [V, L] = S.useState(!1), q = !!(z && V), te = t.connectionId, ae = { enable: "gitEnable", disable: "gitDisable", delete: "gitDelete", edit: "gitEdit" }, ue = !N || !!(r.provisionSecretGrant && (!(f != null && f.bindings.length) || r.issueRouteGrant));
  S.useEffect(() => {
    const K = new AbortController();
    return $C(r, t, K.signal).then(p).catch((J) => {
      K.signal.aborted || _(J instanceof ve && J.status === 409 ? a.text("gitConflict") : jo(Bc(J), a));
    }), () => K.abort();
  }, [t, r, a]);
  function pe(K) {
    _(""), j(""), h(K), O.current = null;
  }
  async function ge() {
    _(""), j(""), R(!0);
    try {
      await zc(r, t.provider, t.upstreamOrigin, "", 1, new AbortController().signal, t), j(a.text(N ? "gitTestOK" : "gitHostOK"));
    } catch {
      _(a.text("gitEditFailed"));
    } finally {
      R(!1);
    }
  }
  async function Q() {
    if (!f || !g || b) return;
    R(!0), j(""), _("");
    const K = O.current ?? (O.current = { key: crypto.randomUUID() });
    try {
      if (g === "edit" && !K.edit) {
        const J = m.trim().replace(/\/+$/, "");
        if (!Eo(J)) throw new ve(400, "invalid_upstream_origin");
        if (N) {
          if (!r.provisionSecretGrant || !ue) throw new ve(403, "forbidden");
          let se;
          if (q && !K.secret) {
            try {
              se = await r.authorizeGitHub(z);
            } catch {
              _(a.text("gitOAuthCancelled"));
              return;
            }
            A(!0);
          }
          if (!q && !T) {
            try {
              await zc(r, t.provider, J, x.trim(), 1, new AbortController().signal);
            } catch {
              _(a.text("gitEditFailed"));
              return;
            }
            A(!0);
          }
          const ie = await yo("git_discovery", t.provider, J, te);
          K.refs ?? (K.refs = await r.provisionSecretGrant({
            githubOAuth: se,
            setupId: K.key,
            name: `git-${te.slice(0, 115)}-${K.key}`,
            kind: "bearer_token",
            purpose: "git_discovery",
            secretValue: x.trim(),
            savedSecretId: K.secret,
            onSecretCreated: (P) => {
              K.secret = P, w("");
            },
            routeKey: te,
            connectionKey: te,
            connectionRevision: ie,
            routeRevision: ie
          })), w("");
          const { secretId: xe, grantId: _e } = K.refs, De = await yo(t.provider, J, xe, _e), M = K.grants ?? (K.grants = []);
          for (const P of f.bindings.slice(M.length)) {
            j(`${a.text("setupBindings")} ${M.length}/${f.bindings.length}`);
            const k = await r.issueRouteGrant({
              secretId: xe,
              connectionKey: te,
              connectionRevision: De,
              routeKey: P.id,
              routeRevision: P.revision,
              requestId: "binding-" + K.key + "-" + M.length
            });
            M.push({ id: P.id, grant_id: k });
          }
          K.edit = { upstream_origin: J, credential_secret_id: xe, credential_grant_id: _e, grants: M };
        } else
          K.edit = { upstream_origin: J }, A(!0);
      }
      await YC(r, te, g, f, K.key, K.edit), c(g);
    } catch (J) {
      if (j(""), q && !K.secret) {
        A(!1), O.current = null, _(a.text("gitOAuthFailed"));
        return;
      }
      _(J instanceof ve && J.status === 409 ? a.text("gitConflict") : jo(Bc(J), a));
    } finally {
      R(!1);
    }
  }
  return /* @__PURE__ */ s.jsx(Gt, { open: !0, onOpenChange: (K) => {
    !K && !b && o();
  }, children: /* @__PURE__ */ s.jsx(Gi, { title: a.text(g ? ae[g] : "manageGit"), description: te + " · " + t.upstreamOrigin, closeLabel: a.text("close"), children: /* @__PURE__ */ s.jsxs("div", { className: "pc-repository-form pc-git-management", children: [
    !g && /* @__PURE__ */ s.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
      t.active && /* @__PURE__ */ s.jsx(re, { type: "button", disabled: b, onClick: () => void ge(), children: a.text("gitTest") }),
      ["edit", t.active ? "disable" : "enable", "delete"].map((K) => /* @__PURE__ */ s.jsx(re, { type: "button", disabled: b || !f || K === "edit" && !ue, onClick: () => pe(K), children: a.text(ae[K]) }, K))
    ] }),
    !g && z && /* @__PURE__ */ s.jsx("a", { href: "https://github.com/settings/connections/applications/" + encodeURIComponent(z), target: "_blank", rel: "noopener noreferrer", children: a.text("gitOAuthRevoke") }),
    g === "edit" && /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(qe, { label: a.text("upstreamOrigin"), htmlFor: "git-target", children: /* @__PURE__ */ s.jsx(Fe, { id: "git-target", type: "url", maxLength: 512, disabled: T || b, value: m, onChange: (K) => {
        y(K.target.value), w(""), L(!1);
      } }) }),
      N && /* @__PURE__ */ s.jsx(
        XS,
        {
          label: a.text("credentialMode"),
          enabled: !!z,
          first: a.text("gitToken"),
          second: "GitHub OAuth",
          alternate: q,
          disabled: T || b,
          change: (K) => {
            L(K), w("");
          },
          children: q ? /* @__PURE__ */ s.jsx("p", { role: "note", children: a.text("gitOAuth") }) : /* @__PURE__ */ s.jsx(qe, { label: a.text("gitToken"), htmlFor: "git-token", help: a.text("gitEditNote"), children: /* @__PURE__ */ s.jsx(Fe, { id: "git-token", type: "password", autoComplete: "new-password", disabled: T || b, value: x, onChange: (K) => w(K.target.value) }) })
        }
      )
    ] }),
    g === "delete" && /* @__PURE__ */ s.jsx("p", { children: a.text("gitDeleteNote") }),
    g === "disable" && /* @__PURE__ */ s.jsx("p", { children: a.text("gitDisableNote") }),
    f && /* @__PURE__ */ s.jsxs("section", { style: { maxHeight: 260, overflow: "auto" }, children: [
      /* @__PURE__ */ s.jsx("strong", { children: a.text("gitImpact") }),
      !f.bindings.length && /* @__PURE__ */ s.jsx("p", { children: a.text("gitNone") }),
      /* @__PURE__ */ s.jsx("ul", { children: f.bindings.map((K) => /* @__PURE__ */ s.jsxs("li", { children: [
        K.path,
        " · ",
        K.id
      ] }, K.id)) }),
      /* @__PURE__ */ s.jsx("ul", { children: f.environments.map((K) => /* @__PURE__ */ s.jsxs("li", { children: [
        K.name || K.id,
        K.name && " · " + K.id
      ] }, K.id)) })
    ] }),
    C && /* @__PURE__ */ s.jsx("p", { role: "status", children: C }),
    D && /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "alert", children: D }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ s.jsx(re, { type: "button", disabled: b, onClick: o, children: a.text("cancel") }),
      g && /* @__PURE__ */ s.jsx(re, { type: "button", variant: "primary", disabled: b || !f || g === "edit" && N && !q && !T && !x.trim(), onClick: () => void Q(), children: a.text(g === "delete" ? "gitDelete" : "gitConfirm") })
    ] })
  ] }) }) });
}
function XS({ label: t, enabled: r, first: a, second: o, alternate: c, disabled: f, change: p, children: g }) {
  const h = rl.useId();
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    r && /* @__PURE__ */ s.jsx("div", { className: "pc-mode-tabs", role: "tablist", "aria-label": t, onKeyDown: (m) => {
      if (f || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(m.key)) return;
      m.preventDefault();
      const y = m.key === "Home" ? !1 : m.key === "End" ? !0 : !c;
      m.currentTarget.children[Number(y)].focus(), c !== y && p(y);
    }, children: [a, o].map((m, y) => /* @__PURE__ */ s.jsx(
      "button",
      {
        type: "button",
        role: "tab",
        id: `${h}-${y}`,
        disabled: f,
        "aria-selected": c === !!y,
        tabIndex: c === !!y ? 0 : -1,
        "aria-controls": h,
        onClick: () => {
          c !== !!y && p(!!y);
        },
        children: m
      },
      m
    )) }),
    /* @__PURE__ */ s.jsx(
      "div",
      {
        className: "pc-auth-panel",
        id: h,
        role: r ? "tabpanel" : void 0,
        "aria-labelledby": r ? `${h}-${Number(c)}` : void 0,
        children: g
      }
    )
  ] });
}
const N2 = { page: 1, pageSize: 20, sort: "last_observed_at", direction: "desc" }, fp = { sessionId: "", workspaceId: "", userId: "" }, I2 = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u;
function M2({ host: t }) {
  var N, z, V;
  const r = S.useMemo(() => vl(t.locale), [t.locale]), [a, o] = S.useState(N2), [c, f] = S.useState(fp), [p, g] = S.useState({ loading: !0 }), [h, m] = S.useState(), [y, x] = S.useState(0), [w, b] = S.useState(!1);
  S.useEffect(() => {
    const L = new AbortController();
    return g((q) => ({ ...q, loading: !0, error: void 0 })), dC(t, a, L.signal).then(
      (q) => g({ loading: !1, value: q }),
      (q) => {
        L.signal.aborted || g((te) => ({ ...te, loading: !1, error: q instanceof ve ? q : new ve(503, "request_failed") }));
      }
    ), () => L.abort();
  }, [t, a, y]);
  const R = S.useMemo(() => [
    { id: "session", header: r.text("sessionId"), cell: ({ row: L }) => /* @__PURE__ */ s.jsx("code", { children: L.original.sessionId }) },
    { id: "workspace", header: r.text("workspaceId"), cell: ({ row: L }) => /* @__PURE__ */ s.jsx("code", { children: L.original.workspaceId }) },
    { id: "user", header: r.text("userId"), cell: ({ row: L }) => /* @__PURE__ */ s.jsx("code", { children: L.original.userId }) },
    { id: "first", header: r.text("firstObserved"), cell: ({ row: L }) => /* @__PURE__ */ s.jsx("time", { dateTime: new Date(L.original.firstObservedAtMilliseconds).toISOString(), children: r.dateTime(L.original.firstObservedAtMilliseconds) }) },
    { id: "last", header: r.text("lastObserved"), cell: ({ row: L }) => /* @__PURE__ */ s.jsx("time", { dateTime: new Date(L.original.lastObservedAtMilliseconds).toISOString(), children: r.dateTime(L.original.lastObservedAtMilliseconds) }) }
  ], [r]), C = hl({ data: ((N = p.value) == null ? void 0 : N.items) ?? [], columns: R, getCoreRowModel: ml() }), j = ((z = p.value) == null ? void 0 : z.items) ?? [], D = t.hasCapability(Lp);
  function _(L) {
    f((q) => q.userId === L ? q : { ...fp, userId: L }), b(!1);
  }
  function T(L) {
    const q = j.find((te) => te.sessionId === L);
    f(q ? { sessionId: L, workspaceId: q.workspaceId, userId: q.userId } : { ...c, sessionId: L }), b(!1);
  }
  function A(L) {
    L.preventDefault();
    const q = { sessionId: c.sessionId.trim(), workspaceId: c.workspaceId.trim(), userId: c.userId.trim() };
    if (Object.values(q).some((te) => te !== "" && !I2.test(te))) {
      b(!0);
      return;
    }
    b(!1), o((te) => ({ ...te, page: 1, sessionId: q.sessionId || void 0, workspaceId: q.workspaceId || void 0, userId: q.userId || void 0 }));
  }
  function O() {
    f(fp), b(!1), o((L) => ({ page: 1, pageSize: L.pageSize, sort: L.sort, direction: L.direction }));
  }
  return /* @__PURE__ */ s.jsxs("main", { className: "pc-page", children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ s.jsx(
        pl,
        {
          title: r.text("sessionTitle"),
          description: r.text("sessionDescription"),
          help: r.text("sessionBoundary"),
          scope: r.text("sessionBoundaryDescription")
        }
      ),
      /* @__PURE__ */ s.jsxs(re, { onClick: () => x((L) => L + 1), disabled: p.loading, children: [
        /* @__PURE__ */ s.jsx(dl, { "aria-hidden": "true", size: 15 }),
        r.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pc-workspace", children: [
      /* @__PURE__ */ s.jsxs("form", { className: "pc-toolbar pc-session-toolbar", "aria-label": r.text("sessionFilters"), onSubmit: A, children: [
        /* @__PURE__ */ s.jsxs("div", { className: "pc-filter-grid", children: [
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("span", { children: r.text("sessionId") }),
            /* @__PURE__ */ s.jsx("praxis-choice", { config: {
              label: r.text("sessionId"),
              value: c.sessionId,
              custom: !0,
              options: j.map((L) => ({ value: L.sessionId, label: L.sessionId, detail: L.workspaceId + " · " + L.userId })),
              onPick: T
            } })
          ] }),
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("span", { children: r.text("workspaceId") }),
            /* @__PURE__ */ s.jsx("praxis-choice", { config: {
              label: r.text("workspaceId"),
              value: c.workspaceId,
              parent: c.userId,
              custom: !0,
              load: D ? (L) => tj(t, L, c.userId) : void 0,
              options: D ? void 0 : Dc(j.filter((L) => !c.userId || L.userId === c.userId).map((L) => L.workspaceId)),
              onPick: (L) => {
                b(!1), L !== c.workspaceId && f({ ...c, workspaceId: L, sessionId: "" });
              }
            } })
          ] }),
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("span", { children: r.text("userId") }),
            (V = t.choices) != null && V.members ? /* @__PURE__ */ s.jsx("praxis-choice", { config: {
              label: r.text("userId"),
              value: c.userId,
              load: t.choices.members,
              custom: !0,
              placeholder: r.text("filterUserPlaceholder"),
              onPick: _
            } }) : /* @__PURE__ */ s.jsx(Fe, { value: c.userId, maxLength: 191, autoComplete: "off", onChange: (L) => _(L.target.value), placeholder: r.text("exactIdentifier") })
          ] }),
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("span", { children: r.text("sortBy") }),
            /* @__PURE__ */ s.jsxs(Ie, { value: a.sort, onChange: (L) => o((q) => ({ ...q, page: 1, sort: L.target.value })), children: [
              /* @__PURE__ */ s.jsx(ne, { value: "last_observed_at", children: r.text("lastObserved") }),
              /* @__PURE__ */ s.jsx(ne, { value: "first_observed_at", children: r.text("firstObserved") }),
              /* @__PURE__ */ s.jsx(ne, { value: "user_id", children: r.text("userId") })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("span", { children: r.text("direction") }),
            /* @__PURE__ */ s.jsxs(Ie, { value: a.direction, onChange: (L) => o((q) => ({ ...q, page: 1, direction: L.target.value })), children: [
              /* @__PURE__ */ s.jsx(ne, { value: "desc", children: r.text("descending") }),
              /* @__PURE__ */ s.jsx(ne, { value: "asc", children: r.text("ascending") })
            ] })
          ] })
        ] }),
        w ? /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "alert", children: r.text("sessionFilterInvalid") }) : null,
        /* @__PURE__ */ s.jsxs("div", { className: "pc-toolbar__actions", children: [
          /* @__PURE__ */ s.jsx("praxis-tip", { label: r.text("sessionFilters"), text: r.text("sessionExactFilterHelp") }),
          /* @__PURE__ */ s.jsx(re, { type: "button", onClick: O, children: r.text("reset") }),
          /* @__PURE__ */ s.jsxs(re, { type: "submit", variant: "primary", children: [
            /* @__PURE__ */ s.jsx(_A, { "aria-hidden": "true", size: 15 }),
            r.text("applyFilters")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(z2, { state: p, table: C, t: r, retry: () => x((L) => L + 1), select: (L) => m((q) => q === L ? void 0 : L) }),
      /* @__PURE__ */ s.jsx(k2, { state: p, query: a, setQuery: o, t: r })
    ] }),
    /* @__PURE__ */ s.jsx(Gt, { open: !!h, onOpenChange: (L) => {
      L || m(void 0);
    }, children: h ? /* @__PURE__ */ s.jsx(Ar, { title: r.text("sessionDetails"), description: r.text("sessionDetailsDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ s.jsxs("section", { className: "pc-detail-section", children: [
      /* @__PURE__ */ s.jsx("h2", { children: r.text("sessionFacts") }),
      /* @__PURE__ */ s.jsx("dl", { children: [
        [r.text("sessionId"), h.sessionId],
        [r.text("workspaceId"), h.workspaceId],
        [r.text("userId"), h.userId],
        [r.text("firstObserved"), r.dateTime(h.firstObservedAtMilliseconds)],
        [r.text("lastObserved"), r.dateTime(h.lastObservedAtMilliseconds)]
      ].map(([L, q]) => /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("dt", { children: L }),
        /* @__PURE__ */ s.jsx("dd", { children: q })
      ] }, L)) })
    ] }) }) : null })
  ] });
}
function z2({ state: t, table: r, t: a, retry: o, select: c }) {
  if (t.loading && !t.value) return /* @__PURE__ */ s.jsx("div", { className: "pc-state", "aria-live": "polite", children: a.text("loadingSessions") });
  if (t.error && !t.value) return /* @__PURE__ */ s.jsxs("div", { className: "pc-state", children: [
    /* @__PURE__ */ s.jsx("strong", { children: B2(t.error, a) }),
    /* @__PURE__ */ s.jsx(re, { onClick: o, children: a.text("retry") })
  ] });
  const f = r.getRowModel().rows;
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    t.error ? /* @__PURE__ */ s.jsx("p", { className: "pc-stale", role: "status", children: a.text("stale") }) : null,
    f.length === 0 ? /* @__PURE__ */ s.jsx(gl, { children: a.text("emptySessions") }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ s.jsxs("table", { className: "pc-table", children: [
        /* @__PURE__ */ s.jsx("thead", { children: r.getHeaderGroups().map((p) => /* @__PURE__ */ s.jsx("tr", { children: p.headers.map((g) => /* @__PURE__ */ s.jsx("th", { children: kn(g.column.columnDef.header, g.getContext()) }, g.id)) }, p.id)) }),
        /* @__PURE__ */ s.jsx("tbody", { children: f.map((p) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => c(p.original), onKeyDown: (g) => {
          g.key === "Enter" && c(p.original);
        }, children: p.getVisibleCells().map((g) => /* @__PURE__ */ s.jsx("td", { children: kn(g.column.columnDef.cell, g.getContext()) }, g.id)) }, p.original.sessionId)) })
      ] }) }),
      /* @__PURE__ */ s.jsx("div", { className: "pc-mobile-list", children: f.map((p) => /* @__PURE__ */ s.jsxs(re, { variant: "ghost", type: "button", onClick: () => c(p.original), children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("strong", { children: p.original.sessionId }),
          /* @__PURE__ */ s.jsx(Dr, { "aria-hidden": "true", size: 17 })
        ] }),
        /* @__PURE__ */ s.jsxs("span", { children: [
          p.original.workspaceId,
          " · ",
          p.original.userId
        ] }),
        /* @__PURE__ */ s.jsx("small", { children: a.dateTime(p.original.lastObservedAtMilliseconds) })
      ] }, p.original.sessionId)) })
    ] })
  ] });
}
function k2({ state: t, query: r, setQuery: a, t: o }) {
  var h;
  const c = ((h = t.value) == null ? void 0 : h.total) ?? 0, f = Math.max(1, Math.ceil(c / r.pageSize)), p = c === 0 ? 0 : (r.page - 1) * r.pageSize + 1, g = Math.min(c, r.page * r.pageSize);
  return !c && r.page === 1 ? null : /* @__PURE__ */ s.jsxs("footer", { className: "pc-pagination", children: [
    /* @__PURE__ */ s.jsx("span", { children: o.text("pageSummary", { start: o.number(p), end: o.number(g), total: o.number(c) }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-pagination__controls", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("span", { children: o.text("rowsPerPage") }),
        /* @__PURE__ */ s.jsxs(Ie, { value: r.pageSize, onChange: (m) => a((y) => ({ ...y, page: 1, pageSize: Number(m.target.value) })), children: [
          /* @__PURE__ */ s.jsx(ne, { value: "10", children: "10" }),
          /* @__PURE__ */ s.jsx(ne, { value: "20", children: "20" }),
          /* @__PURE__ */ s.jsx(ne, { value: "50", children: "50" }),
          /* @__PURE__ */ s.jsx(ne, { value: "100", children: "100" })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(re, { disabled: r.page <= 1 || t.loading, onClick: () => a((m) => ({ ...m, page: m.page - 1 })), children: o.text("previous") }),
      /* @__PURE__ */ s.jsx("span", { children: o.text("pageNumber", { page: r.page, pages: f }) }),
      /* @__PURE__ */ s.jsx(re, { disabled: r.page >= f || t.loading, onClick: () => a((m) => ({ ...m, page: m.page + 1 })), children: o.text("next") })
    ] })
  ] });
}
function B2(t, r) {
  return t.status === 403 ? r.text("sessionForbidden") : t.status === 429 ? r.text("rateLimited") : r.text("sessionLoadFailed");
}
const KS = ["external_coding_agent", "runtime_tool"], QS = ["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"], ZS = ["allow", "require_approval", "deny"], Hc = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/;
function H2({ host: t }) {
  const r = S.useMemo(() => vl(t.locale), [t.locale]), [a, o] = S.useState(0), [c, f] = S.useState({ loading: !0 }), [p, g] = S.useState(!1), [h, m] = S.useState(), [y, x] = S.useState(!1), w = t.hasCapability(eC);
  S.useEffect(() => {
    const R = new AbortController();
    return f((C) => ({ ...C, loading: !0, error: void 0 })), pC(t, R.signal).then(
      (C) => f({ loading: !1, value: C }),
      (C) => {
        R.signal.aborted || f((j) => ({ ...j, loading: !1, value: Y2(C) ? j.value : void 0, error: Og(C) }));
      }
    ), () => R.abort();
  }, [a, t]);
  function b(R) {
    f({ loading: !1, value: R }), g(!1), x(!0);
  }
  return /* @__PURE__ */ s.jsxs("main", { className: "pc-page pc-policy-page", children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pc-page__header", children: [
      /* @__PURE__ */ s.jsx(
        pl,
        {
          title: r.text("toolPolicyTitle"),
          description: r.text("toolPolicyDescription"),
          help: r.text("minimumRiskBoundary"),
          scope: r.text("minimumRiskBoundaryDescription")
        }
      ),
      /* @__PURE__ */ s.jsxs("div", { className: "pc-page__actions", children: [
        /* @__PURE__ */ s.jsxs(re, { onClick: () => o((R) => R + 1), disabled: c.loading, children: [
          /* @__PURE__ */ s.jsx(dl, { "aria-hidden": "true", size: 15 }),
          r.text("refresh")
        ] }),
        w ? /* @__PURE__ */ s.jsx(re, { variant: "primary", disabled: !c.value || c.loading, onClick: () => {
          x(!1), g(!0);
        }, children: r.text("editPolicy") }) : null
      ] })
    ] }),
    y ? /* @__PURE__ */ s.jsx("div", { className: "pc-success", role: "status", children: r.text("policySaved") }) : null,
    /* @__PURE__ */ s.jsx(P2, { state: c, t: r, retry: () => o((R) => R + 1), select: (R) => m((C) => C === R ? void 0 : R), canManage: w, edit: () => {
      x(!1), g(!0);
    } }),
    /* @__PURE__ */ s.jsx(U2, { host: t, policy: c.value, open: p, t: r, onOpenChange: g, onSaved: b, onReload: () => {
      g(!1), o((R) => R + 1);
    } }),
    /* @__PURE__ */ s.jsx(F2, { rule: h, t: r, close: () => m(void 0) })
  ] });
}
function P2({ state: t, t: r, retry: a, select: o, canManage: c, edit: f }) {
  if (t.loading && !t.value) return /* @__PURE__ */ s.jsx("section", { className: "pc-workspace", children: /* @__PURE__ */ s.jsx("div", { className: "pc-state", role: "status", children: r.text("loadingToolPolicy") }) });
  if (t.error && !t.value) return /* @__PURE__ */ s.jsx("section", { className: "pc-workspace", children: /* @__PURE__ */ s.jsxs("div", { className: "pc-state", role: "alert", children: [
    X2(t.error, r),
    t.error.status === 403 ? null : /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: a, children: r.text("retry") })
  ] }) });
  const p = t.value;
  return p ? /* @__PURE__ */ s.jsxs("section", { className: "pc-policy-workspace", children: [
    t.error ? /* @__PURE__ */ s.jsxs("div", { className: "pc-stale", role: "status", children: [
      r.text("stale"),
      " ",
      /* @__PURE__ */ s.jsx(re, { variant: "ghost", onClick: a, children: r.text("retry") })
    ] }) : null,
    r.locale === "zh-CN" && /* @__PURE__ */ s.jsxs("p", { className: "pc-policy-hint", children: [
      "可按工具类型设置文件读写、命令执行、网络访问及外部集成的权限。",
      r.text("minimumRiskBoundaryDescription")
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-policy-summary", "aria-label": r.text("effectivePolicy"), children: [
      /* @__PURE__ */ s.jsx(vo, { label: r.text("defaultAction"), value: /* @__PURE__ */ s.jsx(Hp, { value: p.defaultAction, t: r }) }),
      /* @__PURE__ */ s.jsx(vo, { label: r.text("ruleCount"), value: r.number(p.rules.length) }),
      /* @__PURE__ */ s.jsx(vo, { label: r.text("updatedBy"), value: /* @__PURE__ */ s.jsx("code", { children: p.updatedBy }) }),
      /* @__PURE__ */ s.jsx(vo, { label: r.text("updated"), value: r.dateTime(p.updatedAtMilliseconds) }),
      /* @__PURE__ */ s.jsx(vo, { label: r.text("revision"), value: /* @__PURE__ */ s.jsx("code", { children: p.revision }), wide: !0 })
    ] }),
    /* @__PURE__ */ s.jsx(L2, { rules: p.rules, t: r, select: o, canManage: c, edit: f })
  ] }) : null;
}
function vo({ label: t, value: r, wide: a = !1 }) {
  return /* @__PURE__ */ s.jsxs("div", { className: a ? "pc-policy-summary__wide" : "", children: [
    /* @__PURE__ */ s.jsx("dt", { children: t }),
    /* @__PURE__ */ s.jsx("dd", { children: r })
  ] });
}
function L2({ rules: t, t: r, select: a, canManage: o, edit: c }) {
  const f = S.useMemo(() => [
    { id: "origin", header: r.text("origin"), cell: ({ row: j }) => r.text(j.original.origin) },
    { id: "capability", header: r.text("capability"), cell: ({ row: j }) => r.text(j.original.capability) },
    { id: "provider", header: r.text("providerScope"), cell: ({ row: j }) => j.original.provider ? /* @__PURE__ */ s.jsx("code", { children: j.original.provider }) : r.text("allProviders") },
    { id: "action", header: r.text("policyAction"), cell: ({ row: j }) => /* @__PURE__ */ s.jsx(Hp, { value: j.original.action, t: r }) },
    { id: "actions", header: r.text("actions"), cell: ({ row: j }) => /* @__PURE__ */ s.jsx(fl, { moreLabel: r.text("moreActions"), actions: [
      ...o ? [{ key: "edit", label: r.text("edit"), onClick: c }] : []
    ] }) }
  ], [o, c, a, r]), [p, g] = S.useState(1), [h, m] = S.useState(20), y = Math.max(1, Math.ceil(t.length / h)), x = Math.min(p, y), w = S.useMemo(() => t.slice((x - 1) * h, x * h), [t, x, h]), b = t.length === 0 ? 0 : (x - 1) * h + 1, R = Math.min(t.length, x * h), C = hl({ data: w, columns: f, getCoreRowModel: ml() });
  return /* @__PURE__ */ s.jsxs("div", { className: "pc-policy-rules", children: [
    /* @__PURE__ */ s.jsxs("header", { children: [
      /* @__PURE__ */ s.jsxs("span", { className: "praxis-title", children: [
        /* @__PURE__ */ s.jsx("h2", { children: r.text("rules") }),
        /* @__PURE__ */ s.jsx("praxis-tip", { label: r.text("rules"), text: r.text("rulePrecedence") })
      ] }),
      /* @__PURE__ */ s.jsx("span", { children: r.text("ruleTotal", { total: r.number(t.length) }) })
    ] }),
    t.length === 0 ? /* @__PURE__ */ s.jsx(gl, { children: r.text("emptyRules") }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "pc-table-boundary", children: /* @__PURE__ */ s.jsxs("table", { className: "pc-table pc-policy-table", children: [
        /* @__PURE__ */ s.jsx("thead", { children: C.getHeaderGroups().map((j) => /* @__PURE__ */ s.jsx("tr", { children: j.headers.map((D) => /* @__PURE__ */ s.jsx("th", { children: kn(D.column.columnDef.header, D.getContext()) }, D.id)) }, j.id)) }),
        /* @__PURE__ */ s.jsx("tbody", { children: C.getRowModel().rows.map((j) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => a(j.original), onKeyDown: (D) => {
          (D.key === "Enter" || D.key === " ") && (D.preventDefault(), a(j.original));
        }, children: j.getVisibleCells().map((D) => /* @__PURE__ */ s.jsx("td", { children: kn(D.column.columnDef.cell, D.getContext()) }, D.id)) }, j.original.ruleId)) })
      ] }) }),
      /* @__PURE__ */ s.jsx("div", { className: "pc-mobile-list", children: w.map((j) => /* @__PURE__ */ s.jsxs(re, { variant: "ghost", onClick: () => a(j), children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx(Hp, { value: j.action, t: r }),
          /* @__PURE__ */ s.jsx("strong", { children: j.ruleId }),
          /* @__PURE__ */ s.jsx(Dr, { "aria-hidden": "true", size: 17 })
        ] }),
        /* @__PURE__ */ s.jsxs("span", { children: [
          r.text(j.origin),
          " · ",
          r.text(j.capability)
        ] }),
        /* @__PURE__ */ s.jsx("small", { children: j.provider ?? r.text("allProviders") })
      ] }, j.ruleId)) }),
      /* @__PURE__ */ s.jsxs("footer", { className: "pc-pagination", children: [
        /* @__PURE__ */ s.jsx("span", { children: r.text("pageSummary", { start: r.number(b), end: r.number(R), total: r.number(t.length) }) }),
        /* @__PURE__ */ s.jsxs("div", { className: "pc-pagination__controls", children: [
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("span", { children: r.text("rowsPerPage") }),
            /* @__PURE__ */ s.jsxs(Ie, { value: h, onChange: (j) => {
              m(Number(j.target.value)), g(1);
            }, children: [
              /* @__PURE__ */ s.jsx(ne, { value: "10", children: "10" }),
              /* @__PURE__ */ s.jsx(ne, { value: "20", children: "20" }),
              /* @__PURE__ */ s.jsx(ne, { value: "50", children: "50" }),
              /* @__PURE__ */ s.jsx(ne, { value: "100", children: "100" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsx(re, { disabled: x <= 1, onClick: () => g((j) => Math.max(1, j - 1)), children: r.text("previous") }),
          /* @__PURE__ */ s.jsx("span", { children: r.text("pageNumber", { page: x, pages: y }) }),
          /* @__PURE__ */ s.jsx(re, { disabled: x >= y, onClick: () => g((j) => Math.min(y, j + 1)), children: r.text("next") })
        ] })
      ] })
    ] })
  ] });
}
function U2({ host: t, policy: r, open: a, t: o, onOpenChange: c, onSaved: f, onReload: p }) {
  const [g, h] = S.useState({ defaultAction: "require_approval", rules: [] }), [m, y] = S.useState(!1), [x, w] = S.useState();
  S.useEffect(() => {
    a && r && (h({ defaultAction: r.defaultAction, rules: r.rules.map((_) => ({ ..._ })) }), w(void 0));
  }, [a, r]);
  const b = q2(g);
  if (!r) return null;
  const R = r.revision;
  function C() {
    h((_) => ({ ..._, rules: [..._.rules, { ruleId: $2(_.rules), origin: "runtime_tool", capability: "workspace_read", action: "require_approval" }] }));
  }
  function j(_, T) {
    h((A) => ({ ...A, rules: A.rules.map((O, N) => N === _ ? { ...O, ...T } : O) }));
  }
  async function D(_) {
    if (_.preventDefault(), !(!b || m)) {
      y(!0), w(void 0);
      try {
        f(await gC(t, R, g, mC()));
      } catch (T) {
        w(Og(T));
      } finally {
        y(!1);
      }
    }
  }
  return /* @__PURE__ */ s.jsx(Gt, { open: a, onOpenChange: (_) => {
    m || c(_);
  }, children: /* @__PURE__ */ s.jsx(Gi, { title: o.text("editPolicyTitle"), description: o.text("editPolicyDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pc-policy-form", onSubmit: (_) => void D(_), children: [
    /* @__PURE__ */ s.jsx(qe, { label: o.text("defaultAction"), help: o.text("defaultActionHelp"), htmlFor: "tool-policy-default", children: /* @__PURE__ */ s.jsxs(Ie, { id: "tool-policy-default", value: g.defaultAction, onChange: (_) => h((T) => ({ ...T, defaultAction: _.target.value })), children: [
      /* @__PURE__ */ s.jsx(ne, { value: "require_approval", children: o.text("require_approval") }),
      /* @__PURE__ */ s.jsx(ne, { value: "deny", children: o.text("deny") })
    ] }) }),
    /* @__PURE__ */ s.jsx("datalist", { id: "pc-tool-providers", children: [...new Set(r.rules.map((_) => _.provider))].filter(Boolean).map((_) => /* @__PURE__ */ s.jsx("option", { value: _ }, _)) }),
    /* @__PURE__ */ s.jsxs("section", { className: "pc-policy-editor", "aria-labelledby": "tool-policy-rules-title", children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsxs("span", { className: "praxis-title", children: [
          /* @__PURE__ */ s.jsx("h3", { id: "tool-policy-rules-title", children: o.text("rules") }),
          /* @__PURE__ */ s.jsx("praxis-tip", { label: o.text("rules"), text: o.text("ruleEditorHelp") })
        ] }),
        /* @__PURE__ */ s.jsxs(re, { type: "button", disabled: g.rules.length >= 256, onClick: C, children: [
          /* @__PURE__ */ s.jsx(nu, { "aria-hidden": "true", size: 15 }),
          o.text("addRule")
        ] })
      ] }),
      /* @__PURE__ */ s.jsx("div", { className: "pc-policy-editor__list", children: g.rules.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "pc-policy-editor__empty", children: o.text("noCustomRules") }) : g.rules.map((_, T) => /* @__PURE__ */ s.jsx(G2, { rule: _, index: T, t: o, update: (A) => j(T, A), remove: () => h((A) => ({ ...A, rules: A.rules.filter((O, N) => N !== T) })) }, `${T}-${_.ruleId}`)) })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-policy-warning", children: [
      /* @__PURE__ */ s.jsx(yS, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ s.jsx("span", { children: o.text("minimumRiskWarning") })
    ] }),
    b ? null : /* @__PURE__ */ s.jsx("p", { className: "pc-inline-error", role: "alert", children: o.text("invalidPolicyForm") }),
    x ? /* @__PURE__ */ s.jsx(V2, { error: x, t: o, onReload: p }) : null,
    /* @__PURE__ */ s.jsxs("footer", { className: "pc-dialog__actions", children: [
      /* @__PURE__ */ s.jsx(re, { type: "button", disabled: m, onClick: () => c(!1), children: o.text("cancel") }),
      /* @__PURE__ */ s.jsx(re, { type: "submit", variant: "primary", disabled: !b || m, children: m ? o.text("savingPolicy") : o.text("savePolicy") })
    ] })
  ] }) }) });
}
function G2({ rule: t, index: r, t: a, update: o, remove: c }) {
  var p;
  const f = `tool-policy-rule-${r}`;
  return /* @__PURE__ */ s.jsxs("fieldset", { className: "pc-rule-editor", children: [
    /* @__PURE__ */ s.jsx("legend", { children: a.text("ruleNumber", { number: r + 1 }) }),
    /* @__PURE__ */ s.jsx(qe, { label: a.text("ruleId"), htmlFor: `${f}-id`, children: /* @__PURE__ */ s.jsx(Fe, { id: `${f}-id`, "aria-invalid": !Hc.test(t.ruleId.trim()) || void 0, value: t.ruleId, maxLength: 191, onChange: (g) => o({ ruleId: g.target.value }) }) }),
    /* @__PURE__ */ s.jsx(qe, { label: a.text("origin"), htmlFor: `${f}-origin`, children: /* @__PURE__ */ s.jsx(Ie, { id: `${f}-origin`, value: t.origin, onChange: (g) => o({ origin: g.target.value }), children: KS.map((g) => /* @__PURE__ */ s.jsx(ne, { value: g, children: a.text(g) }, g)) }) }),
    /* @__PURE__ */ s.jsx(qe, { label: a.text("capability"), htmlFor: `${f}-capability`, children: /* @__PURE__ */ s.jsx(Ie, { id: `${f}-capability`, value: t.capability, onChange: (g) => o({ capability: g.target.value }), children: QS.map((g) => /* @__PURE__ */ s.jsx(ne, { value: g, children: a.text(g) }, g)) }) }),
    /* @__PURE__ */ s.jsx(qe, { label: a.text("providerScope"), help: a.text("providerScopeHelp"), htmlFor: `${f}-provider`, children: /* @__PURE__ */ s.jsx(Fe, { list: "pc-tool-providers", id: `${f}-provider`, "aria-invalid": !!((p = t.provider) != null && p.trim() && !Hc.test(t.provider.trim())) || void 0, value: t.provider ?? "", maxLength: 191, placeholder: a.text("allProviders"), onChange: (g) => o({ provider: g.target.value || void 0 }) }) }),
    /* @__PURE__ */ s.jsx(qe, { label: a.text("policyAction"), htmlFor: `${f}-action`, children: /* @__PURE__ */ s.jsx(Ie, { id: `${f}-action`, value: t.action, onChange: (g) => o({ action: g.target.value }), children: ZS.map((g) => /* @__PURE__ */ s.jsx(ne, { value: g, children: a.text(g) }, g)) }) }),
    /* @__PURE__ */ s.jsxs(re, { type: "button", variant: "ghost", "aria-label": a.text("removeRule", { id: t.ruleId || String(r + 1) }), onClick: c, children: [
      /* @__PURE__ */ s.jsx(CA, { "aria-hidden": "true", size: 15 }),
      a.text("remove")
    ] })
  ] });
}
function F2({ rule: t, t: r, close: a }) {
  return /* @__PURE__ */ s.jsx(Gt, { open: !!t, onOpenChange: (o) => {
    o || a();
  }, children: t ? /* @__PURE__ */ s.jsxs(Ar, { title: r.text("ruleDetails"), description: t.ruleId, closeLabel: r.text("close"), children: [
    /* @__PURE__ */ s.jsxs("section", { className: "pc-detail-section", children: [
      /* @__PURE__ */ s.jsx("h2", { children: r.text("matchingFacts") }),
      /* @__PURE__ */ s.jsxs("dl", { children: [
        /* @__PURE__ */ s.jsx(vc, { label: r.text("origin"), value: r.text(t.origin) }),
        /* @__PURE__ */ s.jsx(vc, { label: r.text("capability"), value: r.text(t.capability) }),
        /* @__PURE__ */ s.jsx(vc, { label: r.text("providerScope"), value: t.provider ?? r.text("allProviders") }),
        /* @__PURE__ */ s.jsx(vc, { label: r.text("policyAction"), value: r.text(t.action) })
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pc-policy-warning", children: [
      /* @__PURE__ */ s.jsx(yS, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ s.jsx("span", { children: r.text("ruleDetailWarning") })
    ] })
  ] }) : null });
}
function vc({ label: t, value: r }) {
  return /* @__PURE__ */ s.jsxs("div", { children: [
    /* @__PURE__ */ s.jsx("dt", { children: t }),
    /* @__PURE__ */ s.jsx("dd", { children: r })
  ] });
}
function Hp({ value: t, t: r }) {
  const a = t === "deny" ? "danger" : t === "require_approval" ? "warning" : "success";
  return /* @__PURE__ */ s.jsx(hi, { tone: a, children: r.text(t) });
}
function V2({ error: t, t: r, onReload: a }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pc-inline-error", role: "alert", children: [
    /* @__PURE__ */ s.jsx("span", { children: t.status === 409 ? r.text("policyConflict") : t.status === 403 ? r.text("policyForbidden") : t.status === 429 ? r.text("rateLimited") : t.status === 400 ? r.text("invalidPolicyForm") : r.text("savePolicyFailed") }),
    t.status === 409 ? /* @__PURE__ */ s.jsx(re, { type: "button", variant: "ghost", onClick: a, children: r.text("reloadPolicy") }) : null
  ] });
}
function q2(t) {
  if (!t || !["deny", "require_approval"].includes(t.defaultAction) || t.rules.length > 256) return !1;
  const r = /* @__PURE__ */ new Set();
  return t.rules.every((a) => {
    var f;
    const o = a.ruleId.trim(), c = (f = a.provider) == null ? void 0 : f.trim();
    return !Hc.test(o) || r.has(o) || c && !Hc.test(c) ? !1 : (r.add(o), KS.includes(a.origin) && QS.includes(a.capability) && ZS.includes(a.action));
  });
}
function $2(t) {
  const r = new Set(t.map((a) => a.ruleId));
  for (let a = 1; a <= 257; a += 1) {
    const o = `rule-${a}`;
    if (!r.has(o)) return o;
  }
  return "rule-new";
}
function Og(t) {
  return t instanceof ve ? t : new ve(503, "request_failed");
}
function Y2(t) {
  const r = Og(t);
  return r.status !== 401 && r.status !== 403;
}
function X2(t, r) {
  return t.status === 403 ? r.text("policyForbidden") : t.status === 429 ? r.text("rateLimited") : r.text("loadPolicyFailed");
}
const K2 = '/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane),:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane) *{box-sizing:border-box}:where(.pc-page,.pc-sheet,.pc-dialog,.pc-select-content,.pc-row-actions__menu,.pc-inspector-pane){--pc-canvas:var(--praxis-canvas,#f4f6fa);--pc-surface:#fff;--pc-subtle:var(--praxis-subtle,#f7f9fc);--pc-muted:#f1f3f7;--pc-text:var(--praxis-ink,#17243b);--pc-secondary:var(--praxis-secondary,#50617a);--pc-tertiary:var(--praxis-meta,#607089);--pc-border:var(--praxis-line,#dce3ed);--pc-border-strong:var(--praxis-input,#b9c5d6);--pc-action:var(--praxis-action,#2554ce);--pc-action-hover:var(--praxis-hover,#1b40a6);--pc-selection:var(--praxis-selection,#e9efff);--pc-focus:var(--praxis-focus,#3565df);--pc-success:var(--praxis-success,#087451);--pc-success-bg:#137a5014;--pc-warning:var(--praxis-warning,#935407);--pc-warning-bg:#f59e0b1a;--pc-danger:var(--praxis-danger,#b52c36);--pc-danger-bg:#b6362e14;color:var(--pc-text);font:14px/1.55 var(--praxis-font,-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans", "Microsoft YaHei", system-ui, sans-serif);font-feature-settings:"kern" 1,"tnum" 1}.pc-page{background:var(--pc-canvas);width:min(100%,1440px);min-height:100%;margin:0 auto;padding:28px 32px}.pc-page__header{justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:18px;display:flex}.pc-page__header h1{letter-spacing:-.012em;margin:0 0 4px;font-size:24px;font-weight:650;line-height:32px}.pc-page__header p{max-width:720px;color:var(--pc-secondary);margin:6px 0 0;font-size:14px;line-height:22px}.pc-page__actions{align-items:center;gap:8px;display:flex}.pc-intro{overflow-wrap:anywhere;min-width:0}.pc-workspace,.pc-policy-workspace{border:1px solid var(--praxis-line,#dce3ed);border-radius:var(--praxis-panel-radius,12px);background:var(--pc-surface);box-shadow:var(--praxis-panel-shadow,0 2px 4px #17243b08);overflow:hidden;container-type:inline-size}.pc-toolbar{border-bottom:1px solid var(--pc-border);flex-wrap:wrap;align-items:flex-end;gap:10px;padding:14px 16px;display:flex}.pc-filter-grid,.pc-toolbar__controls{display:contents}.pc-toolbar label{min-width:0;color:var(--pc-secondary);flex:126px;gap:4px;font-size:12px;font-weight:550;display:grid}.pc-toolbar .pc-input{min-width:0;font-size:13px;font-weight:450}.pc-toolbar__actions{flex-wrap:wrap;align-items:center;gap:6px;margin-left:auto;display:flex}.pc-toolbar__actions:empty{display:none}.pc-toolbar__actions .pc-button{padding-inline:12px}.pc-scope-note{color:var(--pc-secondary);flex-basis:100%;font-size:12px}.pc-toolbar>.pc-inline-error,.pc-toolbar .pc-filter-error{flex:1 0 100%;order:2}@container (max-width:940px){.pc-toolbar{grid-template-columns:repeat(3,minmax(0,1fr));display:grid}.pc-toolbar__actions{grid-column-end:-1;justify-content:end}.pc-scope-note,.pc-toolbar>.pc-inline-error{grid-column:1/-1}}@container (max-width:620px){.pc-toolbar{grid-template-columns:repeat(2,minmax(0,1fr));padding:12px}.pc-toolbar__actions{grid-column:1/-1;margin-left:0}.pc-toolbar__actions .pc-button{flex:auto}}.pc-filter-error{color:var(--pc-danger);background:var(--pc-danger-bg);border-radius:6px;grid-column:1/-1;margin:-6px 0 0;padding:7px 9px;font-size:12px}.pc-input[aria-invalid=true]{border-color:var(--pc-danger)}.pc-input{border:1px solid var(--pc-border-strong);border-radius:var(--praxis-control-radius,8px);width:100%;min-height:40px;color:var(--pc-text);background:var(--pc-surface);font:inherit;outline:0;padding:8px 12px;font-size:14px;transition:border-color .15s,box-shadow .15s;box-shadow:0 1px 2px #17191c0a}.pc-input:hover:not(:disabled){border-color:#2457d659}.pc-select-trigger{text-align:left;cursor:pointer;justify-content:space-between;align-items:center;gap:6px;display:inline-flex}.pc-select-trigger:disabled{opacity:.55;cursor:not-allowed}.pc-select-trigger>span:first-child{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.pc-select-icon{color:var(--pc-secondary);flex:none;align-items:center;display:inline-flex}.pc-select-content{z-index:140;min-width:var(--radix-select-trigger-width);max-height:min(320px,var(--radix-select-content-available-height,320px));background:var(--pc-surface);border:1px solid #17191c1f;border-radius:12px;position:relative;overflow:hidden;box-shadow:0 14px 36px #17191c29}.pc-select-viewport{padding:4px}.pc-select-item{min-height:34px;color:var(--pc-text);cursor:pointer;-webkit-user-select:none;-moz-user-select:none;user-select:none;border-radius:8px;outline:0;align-items:center;padding:6px 28px 6px 10px;font-size:13px;line-height:1.35;display:flex;position:relative}.pc-select-item[data-highlighted]{background:var(--pc-selection);color:var(--pc-action)}.pc-select-item[data-state=checked]{color:var(--pc-action);font-weight:600}.pc-select-item[data-disabled]{opacity:.48;pointer-events:none}.pc-select-item-indicator{color:var(--pc-action);justify-content:center;align-items:center;display:inline-flex;position:absolute;right:8px}.pc-input:focus-visible,.pc-button:focus-visible,.pc-icon-button:focus-visible,.pc-table tbody tr:focus-visible,.pc-mobile-list button:focus-visible,.pc-checkbox__control:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}.pc-button{border:1px solid var(--pc-border);border-radius:var(--praxis-control-radius,8px);min-height:40px;color:var(--pc-text);background:var(--pc-surface);font:inherit;cursor:pointer;justify-content:center;align-items:center;gap:7px;padding:0 16px;font-size:14px;font-weight:600;transition:background-color .15s,border-color .15s,color .15s,box-shadow .15s,transform .15s;display:inline-flex;box-shadow:0 1px 2px #17191c0d}.pc-button:hover:not(:disabled){color:var(--pc-action);background:#fff;border-color:#2457d659}.pc-button:disabled{opacity:.45;cursor:not-allowed}.pc-button--primary{border-color:var(--pc-action);color:#fff;background:var(--pc-action);box-shadow:0 1px 1px #1c3d9126,0 2px 4px #2554ce24}.pc-button--primary:hover:not(:disabled){border-color:var(--pc-action-hover);background:var(--pc-action-hover);color:#fff}.pc-button--ghost{min-height:32px;color:var(--pc-secondary);box-shadow:none;background:0 0;border-color:#0000;padding:0 10px}.pc-button--ghost:hover:not(:disabled){background:var(--pc-subtle);color:var(--pc-text);border-color:#0000}.pc-table-boundary{max-height:max(360px,100dvh - 380px);scroll-padding-top:44px;overflow:auto}.pc-table{border-collapse:collapse;width:100%}.pc-table th{z-index:1;border-bottom:1px solid var(--pc-border);height:40px;color:var(--pc-secondary);background:var(--praxis-subtle,#f7f9fc);letter-spacing:normal;text-align:left;white-space:nowrap;padding:0 12px;font-size:13px;font-weight:600;position:sticky;top:0}.pc-table td{overflow-wrap:anywhere;border-bottom:1px solid var(--pc-border);height:52px;color:var(--praxis-ink,#17243b);padding:7px 12px;font-size:13px;line-height:20px}.pc-table tbody tr{cursor:pointer;outline:0}.pc-table tbody tr:hover{background:#f7f9fc}.pc-table code,.pc-detail-section dd{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-primary-cell{gap:2px;min-width:150px;display:grid}.pc-primary-cell strong{color:var(--pc-text);font-family:SFMono-Regular,Consolas,monospace;font-size:12px;font-weight:600}.pc-primary-cell small{color:var(--pc-tertiary);font-size:12px}.pc-badge{white-space:nowrap;border:1px solid #17191c1a;border-radius:9999px;align-items:center;gap:6px;min-height:24px;padding:2px 10px;font-size:12px;font-weight:600;display:inline-flex}.pc-badge:before{content:"";opacity:.7;background:currentColor;border-radius:9999px;width:6px;height:6px}.pc-badge--success{color:var(--pc-success);background:var(--pc-success-bg);border-color:#137a5033}.pc-badge--warning{color:var(--pc-warning);background:var(--pc-warning-bg);border-color:#a15c0838}.pc-badge--danger{color:var(--pc-danger);background:var(--pc-danger-bg);border-color:#b6362e38}.pc-badge--neutral{color:var(--pc-secondary);background:var(--pc-subtle);border-color:#17191c1a}.pc-state{min-height:178px;color:var(--pc-secondary);text-align:center;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;padding:24px 16px;display:flex}.pc-state button,.pc-stale button{color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-weight:600;text-decoration:underline}.pc-stale{color:var(--pc-warning);background:var(--pc-warning-bg);border-bottom:1px solid #a15c0838;padding:8px 14px;font-size:12px}.pc-pagination{border-top:1px solid var(--pc-border);min-height:55px;color:var(--pc-tertiary);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;padding:8px 14px;font-size:12px;display:flex}.pc-pagination__controls{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.pc-pagination label{align-items:center;gap:7px;display:flex}.pc-pagination .pc-input{width:74px;min-height:34px}.pc-mobile-list{display:none}.pc-overlay{z-index:90;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);background:#17191c73;animation:.15s ease-out pc-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pc-dialog{z-index:100;overflow-wrap:anywhere;background:var(--pc-surface);border:1px solid #17191c1f;border-radius:18px;outline:0;flex-direction:column;width:min(94vw,1040px);max-height:min(92dvh,920px);display:flex;position:fixed;top:50%;left:50%;overflow:hidden;transform:translate(-50%,-50%);box-shadow:0 28px 90px #17191c3d}.pc-dialog__header{border-bottom:1px solid var(--pc-border);background:#f8f9fbb8;flex:none;justify-content:space-between;align-items:flex-start;gap:18px;padding:20px 24px 16px;display:flex}.pc-dialog__header h2{letter-spacing:-.03em;margin:0;font-size:20px;font-weight:600;line-height:1.3}.pc-dialog__header p{max-width:760px;color:var(--pc-secondary);margin:5px 0 0;font-size:13px}.pc-dialog__body{overscroll-behavior:contain;flex:auto;min-height:0;padding:20px 24px;scroll-padding-block:12px 88px;overflow:auto}.pc-dialog__actions{z-index:2;border-top:1px solid var(--pc-border);background:#fff;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin:2px -24px -20px;padding:14px 24px;display:flex;position:sticky;bottom:-20px}.pc-sheet{z-index:100;overflow-wrap:anywhere;overscroll-behavior:contain;border-left:1px solid var(--pc-border);background:var(--pc-surface);outline:0;flex-direction:column;width:min(94vw,560px);height:100dvh;display:flex;position:fixed;top:0;right:0;overflow:hidden;box-shadow:-18px 0 48px #17191c2e}.pc-sheet__header{border-bottom:1px solid var(--pc-border);background:#f8f9fbb8;flex:none;justify-content:space-between;align-items:flex-start;gap:18px;padding:20px 24px 16px;display:flex}.pc-sheet__header h2{margin:0;font-size:20px;font-weight:600;line-height:1.3}.pc-sheet__header p{color:var(--pc-secondary);margin:5px 0 0;font-size:13px}.pc-icon-button{border-radius:var(--praxis-control-radius,8px);width:36px;height:36px;color:var(--pc-secondary);cursor:pointer;background:0 0;border:1px solid #0000;flex:none;justify-content:center;align-items:center;display:inline-flex}.pc-icon-button:hover{border-color:var(--pc-border);background:var(--pc-subtle);color:var(--pc-text)}.pc-sheet__body{overscroll-behavior:contain;flex:auto;align-content:start;gap:24px;min-height:0;padding:20px 24px 32px;display:grid;overflow-y:auto}.pc-detail-section h2{margin:0 0 9px;font-size:13px}.pc-detail-section dl{border:1px solid var(--pc-border);border-radius:8px;grid-template-columns:1fr 1fr;margin:0;display:grid}.pc-detail-section dl div{border-right:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border);min-width:0;padding:10px 12px}.pc-detail-section dl div:nth-child(2n){border-right:0}.pc-detail-section dl div:nth-last-child(-n+2){border-bottom:0}.pc-detail-section dl div:only-child{border:0}.pc-detail-section dt{color:var(--pc-tertiary);letter-spacing:.035em;text-transform:uppercase;margin-bottom:3px;font-size:12px;font-weight:650}.pc-detail-section dd{color:var(--pc-text);margin:0}.pc-related__heading{justify-content:space-between;align-items:center;gap:12px;display:flex}.pc-related__heading span{color:var(--pc-tertiary);font-size:12px}.pc-related__state{border:1px solid var(--pc-border);color:var(--pc-secondary);text-align:center;border-radius:8px;margin:0;padding:18px 12px}.pc-related__state button{color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:0;padding:0;font-weight:650;text-decoration:underline}.pc-related__list{gap:7px;display:grid}.pc-related__list article{border:1px solid var(--pc-border);background:var(--pc-subtle);border-radius:8px;gap:4px;padding:10px 12px;display:grid}.pc-related__list article>div{justify-content:space-between;align-items:center;gap:10px;display:flex}.pc-related__list strong,.pc-related__list span{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-related__list span{color:var(--pc-tertiary)}.pc-success{color:var(--pc-success);background:var(--pc-success-bg);border:1px solid #b9e1cd;border-radius:7px;margin:-3px 0 14px;padding:9px 12px;font-size:12px}.pc-policy-summary{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);grid-template-columns:repeat(4,minmax(125px,1fr));margin:0;display:grid}.pc-policy-summary>div{border-right:1px solid var(--pc-border);min-width:0;padding:13px 15px}.pc-policy-summary>div:nth-child(4){border-right:0}.pc-policy-summary>.pc-policy-summary__wide{border-top:1px solid var(--pc-border);border-right:0;grid-column:1/-1}.pc-policy-summary dt{color:var(--pc-tertiary);letter-spacing:.025em;text-transform:uppercase;margin-bottom:4px;font-size:12px;font-weight:700}.pc-policy-summary .pc-badge{white-space:normal;max-width:100%}.pc-policy-summary dd{overflow-wrap:anywhere;min-height:24px;color:var(--pc-text);margin:0;font-weight:600}.pc-policy-summary code{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px;font-weight:550}.pc-policy-rules>header{border-bottom:1px solid var(--pc-border);justify-content:space-between;align-items:flex-start;gap:18px;padding:15px;display:flex}.pc-policy-rules>header h2{margin:0;font-size:15px}.pc-policy-rules>header p{max-width:760px;color:var(--pc-secondary);margin:3px 0 0;font-size:12px}.pc-policy-rules>header>span{color:var(--pc-tertiary);flex:none;font-size:12px}.pc-policy-table{min-width:820px}.pc-policy-table td{height:53px}.pc-policy-table code{overflow-wrap:anywhere;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-policy-form{gap:18px;display:grid}.pc-field{align-content:start;gap:5px;min-width:0;display:grid}.pc-field label{color:var(--pc-secondary);font-size:12px;font-weight:650}.pc-field>p{color:var(--pc-tertiary);margin:0;font-size:12px}.pc-field>p[role=alert]{color:var(--pc-danger)}.pc-policy-form>.pc-field{max-width:360px}.pc-repository-form{grid-template-columns:1fr 1fr;gap:18px 20px;display:grid}.pc-repository-form .pc-inline-error,.pc-repository-form .pc-dialog__actions{grid-column:1/-1}.pc-form-note{border:1px solid var(--pc-border);min-height:64px;color:var(--pc-secondary);background:var(--pc-subtle);border-radius:7px;align-items:center;margin:0;padding:10px 12px;font-size:12px;display:flex}.pc-checkbox{border:1px solid var(--pc-border);color:var(--pc-text);border-radius:7px;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:9px;padding:10px 12px;display:grid}.pc-checkbox label{cursor:pointer}.pc-checkbox__control{border:1px solid var(--pc-border-strong);color:#fff;background:var(--pc-surface);cursor:pointer;border-radius:4px;flex:none;justify-content:center;align-items:center;width:16px;height:16px;margin:0;padding:0;display:inline-flex}.pc-checkbox__control[data-state=checked]{border-color:var(--pc-action);background:var(--pc-action)}.pc-checkbox__control:disabled{opacity:.48;cursor:not-allowed}.pc-checkbox__indicator{justify-content:center;align-items:center;display:inline-flex}.pc-checkbox strong{font-size:12px}.pc-form-section{border:1px solid var(--pc-border);background:var(--pc-subtle);border-radius:8px;align-content:start;gap:12px;padding:14px;display:grid}.pc-form-section h2{margin:0 0 2px;font-size:13px}.pc-form-summary{color:#2e5188;background:#f5f8fe;border:1px solid #dbe4f4;border-radius:7px;gap:3px;padding:11px 12px;display:grid}.pc-form-summary strong{font-size:12px}.pc-form-summary span{color:#597097;font-size:12px}.pc-policy-editor{border:1px solid var(--pc-border);border-radius:9px;overflow:hidden}.pc-policy-editor>header{border-bottom:1px solid var(--pc-border);background:var(--pc-subtle);justify-content:space-between;align-items:flex-start;gap:15px;padding:12px 14px;display:flex}.pc-policy-editor h3{margin:0;font-size:14px}.pc-policy-editor header p{color:var(--pc-secondary);margin:3px 0 0;font-size:12px}.pc-policy-editor__list{display:grid}.pc-policy-editor__empty{color:var(--pc-secondary);text-align:center;margin:0;padding:30px 16px}.pc-rule-editor{border:0;border-bottom:1px solid var(--pc-border);grid-template-columns:1.05fr 1fr 1.25fr 1fr 1fr auto;align-items:end;gap:10px;min-width:0;margin:0;padding:14px;display:grid}.pc-rule-editor:last-child{border-bottom:0}.pc-rule-editor legend{color:var(--pc-tertiary);text-transform:uppercase;grid-column:1/-1;padding:0;font-size:12px;font-weight:700}.pc-rule-editor .pc-button--ghost{color:var(--pc-danger);margin-bottom:3px}.pc-policy-warning{color:var(--pc-warning);background:var(--pc-warning-bg);border:1px solid #f1d49f;border-radius:7px;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:9px;padding:10px 12px;font-size:12px;display:grid}.pc-policy-warning svg{margin-top:1px}.pc-inline-error{color:var(--pc-danger);background:var(--pc-danger-bg);border:1px solid #ebc2bf;border-radius:7px;justify-content:space-between;align-items:center;gap:12px;margin:0;padding:10px 12px;font-size:12px;display:flex}.pc-inline-error .pc-button{min-height:auto;color:inherit;padding:0;text-decoration:underline}@keyframes pc-fade-in{0%{opacity:0}to{opacity:1}}@media(max-width:1160px){.pc-rule-editor{grid-template-columns:repeat(2,minmax(0,1fr))}.pc-rule-editor legend{grid-column:1/-1}.pc-rule-editor>.pc-button{justify-self:start}}@media(max-width:900px){.pc-page{padding:18px}.pc-page__header{gap:12px;margin-bottom:14px}.pc-page__header h1{font-size:22px}.pc-button,.pc-input{min-height:44px}.pc-table-boundary{display:none}.pc-mobile-list{grid-template-columns:minmax(0,1fr);display:grid}.pc-mobile-list>button{border:0;border-bottom:1px solid var(--pc-border);color:var(--pc-text);background:var(--pc-surface);font:inherit;text-align:left;overflow-wrap:anywhere;white-space:normal;border-radius:0;grid-template-columns:minmax(0,1fr);gap:6px;padding:14px;display:grid}.pc-mobile-list>button:last-child{border-bottom:0}.pc-mobile-list>button:hover{background:var(--pc-subtle)}.pc-mobile-list>button>div{align-items:center;gap:8px;display:flex}.pc-mobile-list strong{flex:1;min-width:0;font-family:SFMono-Regular,Consolas,monospace;font-size:12px}.pc-mobile-list>button>span,.pc-mobile-list small{color:var(--pc-secondary);font-size:12px}.pc-policy-summary{grid-template-columns:1fr 1fr}.pc-policy-summary>div,.pc-policy-summary>div:nth-child(4){border-right:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border)}.pc-policy-summary>div:nth-child(2n){border-right:0}.pc-policy-summary>.pc-policy-summary__wide{border-bottom:0;border-right:0}.pc-policy-rules .pc-mobile-list{display:grid}.pc-dialog{width:min(96vw,760px)}.pc-pagination{flex-direction:column;align-items:flex-start;gap:6px;padding:10px 12px}.pc-pagination__controls{flex-wrap:wrap;justify-content:flex-end;width:100%}}@media(max-width:620px){.pc-page__header{flex-wrap:wrap;align-items:start}.pc-intro{flex:180px}.pc-page__header p{font-size:13px}.pc-page__header>.pc-button{align-self:flex-start}.pc-page__actions{flex-wrap:wrap;align-items:center}.pc-page{padding:14px}.pc-sheet{width:100vw}.pc-dialog{border-radius:0;width:100vw;max-height:100dvh}.pc-dialog__header,.pc-dialog__body{padding:16px}.pc-dialog__actions{padding:12px 16px calc(12px + env(safe-area-inset-bottom));margin:0 -16px -16px;bottom:-16px}.pc-detail-section dl{grid-template-columns:1fr}.pc-detail-section dl div,.pc-detail-section dl div:nth-child(2n),.pc-detail-section dl div:nth-last-child(-n+2){border-right:0;border-bottom:1px solid var(--pc-border)}.pc-detail-section dl div:last-child{border-bottom:0}.pc-pagination__controls{gap:6px}.pc-pagination__controls .pc-button{padding:0 9px}.pc-policy-summary{overflow-wrap:anywhere}.pc-policy-summary>div{padding:12px}.pc-policy-editor>header{flex-direction:column;align-items:stretch}.pc-rule-editor,.pc-repository-form{grid-template-columns:1fr}.pc-rule-editor legend,.pc-repository-form .pc-inline-error,.pc-repository-form .pc-dialog__actions{grid-column:1}.pc-inline-error{flex-direction:column;align-items:flex-start}}@media(prefers-reduced-motion:reduce){.pc-overlay{animation:none}}@media(min-width:901px)and (max-width:1200px){.pc-page{padding:22px 18px}.pc-table td,.pc-table th{white-space:normal;padding-inline:7px;font-size:12px}.pc-table .pc-badge{padding-inline:6px}.pc-primary-cell{min-width:110px}}.pc-empty{flex-direction:column;gap:12px;min-height:194px;padding:32px 20px}.pc-empty svg{box-sizing:content-box;background:var(--pc-subtle);border-radius:50%;padding:10px}.pc-empty p{text-wrap:pretty;max-width:38em;margin:0;font-size:14px;line-height:1.65}.pc-scope-note{margin:0;line-height:20px}.pc-filter-grid label>span{color:var(--pc-secondary);font-size:13px;font-weight:500}.pc-table tbody tr:focus-within{background:var(--pc-selection)}.pc-table tbody tr:focus-visible{outline-offset:-2px}.pc-primary-cell strong{font-size:13px;font-weight:600}.pc-table code,.pc-primary-cell{overflow-wrap:anywhere}.pc-policy-summary dt{font-size:13px}.pc-policy-summary dd{font-size:14px}.pc-policy-rules>header{padding-block:20px}.pc-row-actions{white-space:nowrap;align-items:center;gap:4px;display:inline-flex}.pc-row-action{white-space:nowrap;min-width:0;min-height:28px;color:var(--pc-action);font:inherit;cursor:pointer;background:0 0;border:1px solid #0000;border-radius:6px;justify-content:center;align-items:center;gap:4px;padding:4px 8px;font-size:12.5px;font-weight:550;line-height:1.2;transition:background-color .15s,border-color .15s,color .15s;display:inline-flex}.pc-row-action:hover:not(:disabled){background:var(--pc-selection);border-color:#2554ce2e}.pc-row-action:disabled{opacity:.45;cursor:not-allowed}.pc-row-action:focus-visible,.pc-row-actions__item:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}.pc-row-action--danger{color:var(--pc-danger)}.pc-row-action--danger:hover:not(:disabled){background:var(--pc-danger-bg);border-color:#b6362e38}.pc-row-action--more{color:var(--pc-secondary);padding:4px 6px}.pc-row-action--more:hover:not(:disabled){background:var(--pc-subtle);border-color:var(--pc-border);color:var(--pc-text)}.pc-row-actions__menu{z-index:150;background:var(--pc-surface);border:1px solid #17191c1f;border-radius:10px;gap:2px;min-width:148px;padding:4px;display:grid;position:fixed;overflow-y:auto;box-shadow:0 12px 32px #17191c29}.pc-row-actions__item{width:100%;min-height:32px;color:var(--pc-text);font:inherit;text-align:left;white-space:nowrap;cursor:pointer;background:0 0;border:0;border-radius:7px;align-items:center;padding:6px 10px;font-size:13px;transition:background-color .15s,color .15s;display:flex}.pc-row-actions__item:hover:not(:disabled){background:var(--pc-selection);color:var(--pc-action)}.pc-row-actions__item:disabled{opacity:.45;cursor:not-allowed}.pc-row-actions__item--danger{color:var(--pc-danger)}.pc-row-actions__item--danger:hover:not(:disabled){background:var(--pc-danger-bg);color:var(--pc-danger)}.pc-inspector-pane{z-index:60;top:var(--praxis-topbar-height,0px);width:min(94vw,var(--praxis-inspector-width,460px));overflow-wrap:anywhere;overscroll-behavior:contain;border-left:1px solid var(--pc-border);background:var(--pc-surface);outline:0;flex-direction:column;display:flex;position:fixed;bottom:0;right:0;overflow:hidden;box-shadow:-10px 0 32px #17191c1f}.praxis-inspector-resizer{z-index:2;cursor:col-resize;background:0 0;width:6px;transition:background-color .15s;position:absolute;top:0;bottom:0;left:0}.praxis-inspector-resizer:hover{background:#2554ce3d}.pc-inspector-collapse{border:1px solid var(--pc-border);border-radius:var(--praxis-control-radius,8px);min-height:32px;color:var(--pc-secondary);background:var(--pc-surface);font:inherit;white-space:nowrap;cursor:pointer;flex:none;align-items:center;gap:5px;padding:4px 10px;font-size:12.5px;font-weight:550;transition:background-color .15s,border-color .15s,color .15s;display:inline-flex}.pc-inspector-collapse:hover{background:var(--pc-subtle);color:var(--pc-text);border-color:#2457d659}.pc-inspector-collapse:focus-visible{outline:2px solid var(--pc-focus);outline-offset:2px}.pc-gov{overflow-wrap:anywhere;gap:14px;padding:20px;font-size:14px;display:grid}.pc-gov a{color:var(--praxis-primary,#1257bc);align-items:center;gap:5px;width:-moz-fit-content;width:fit-content;display:inline-flex}.pc-gov header,.pc-gov section>div{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;display:flex}.pc-gov section{border-top:1px solid var(--pc-border);padding-top:6px}.pc-gov select{width:min(100%,380px)}.pc-gov small,.pc-gov code{color:var(--pc-secondary)}.pc-gov [role=alert]{color:#964410}.pc-gov nav{flex-wrap:wrap;gap:6px;display:flex}.pc-gov nav button[aria-pressed=true]{background:var(--pc-selection,#eaf0ff);color:var(--praxis-primary,#1257bc)}.pc-gov form{flex-wrap:wrap;align-items:center;gap:10px;display:flex}.pc-gov form strong{overflow-wrap:anywhere;flex-basis:100%}.pc-gov form .pc-input{flex:260px;min-width:0}.pc-gov>*{min-width:0}.pc-gov-audit article{border-bottom:1px solid var(--pc-border);padding:8px 0 12px}.pc-gov-audit article>div,.pc-gov-audit footer{flex-wrap:wrap;align-items:center;gap:12px;display:flex}.pc-gov-audit footer{justify-content:flex-end;padding-top:12px}.pc-batch label{overflow-wrap:anywhere;align-items:center;gap:10px;min-width:0;display:inline-flex}.pc-batch article{border-top:1px solid var(--pc-border);min-width:0;padding:4px 0}.pc-batch article>header label{flex:240px}.pc-batch details,.pc-batch p{color:var(--pc-secondary);font-size:13px}.pc-batch details{padding:0 0 10px 28px}.pc-batch summary{cursor:pointer}.pc-batch pre{max-height:280px;overflow:auto}.pc-batch footer{gap:10px;padding-top:12px;display:grid}.pc-rule-summary{color:var(--pc-secondary);gap:5px;margin:8px 0;font-size:13px;display:grid}@media(max-width:640px){.pc-batch article>header{grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;display:grid}.pc-batch article>header label{grid-column:1/-1}.pc-batch article>header>span{padding-left:26px}.pc-batch article>header button.pc-button{grid-column:2}}.pc-pr-readiness{flex-wrap:wrap;flex:100%;align-items:center;gap:6px 12px;min-width:0;font-size:13px;display:flex}.pc-pr-readiness [role=status]{color:var(--pc-secondary);flex:280px}.pc-review-teams{flex-wrap:wrap;gap:8px 14px;min-width:0;font-size:13px;display:flex}.pc-review-teams a{overflow-wrap:anywhere;max-width:100%}.pc-gov .pc-setup{gap:10px;min-width:0;padding-block:8px;line-height:1.6;display:grid}.pc-gov .pc-setup>div{grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:12px;display:grid}.pc-gov .pc-setup label{gap:5px;min-width:0;display:grid}.pc-gov .pc-setup ul{margin:0;padding:0;list-style:none}.pc-gov .pc-setup li{flex-wrap:wrap;align-items:center;gap:4px 12px;padding-block:6px;display:flex}.pc-gov .pc-setup li a{min-width:110px}.pc-gov details summary{cursor:pointer}.pc-gov .pc-sources{flex:1 0 100%;gap:8px;min-width:0;padding:10px 0;font-size:13px;display:grid}.pc-gov .pc-sources>div{flex-wrap:wrap;align-items:baseline;gap:6px 14px;display:flex}.pc-gov .pc-sources>a{max-width:100%}.pc-pr-readiness .pc-changes{overflow-wrap:anywhere;flex:1 0 100%;min-width:0;line-height:1.65}.pc-pr-readiness .pc-changes strong{color:#964410}.pc-pr-readiness .pc-changes code{white-space:pre-wrap}.pc-gov.pc-account{border-bottom:1px solid var(--pc-border);padding-block:12px}.pc-account form small[role=status]{flex-basis:100%}.pc-account form .pc-input{flex:0 185px}.pc-merge-incident{color:var(--pc-danger);background:var(--pc-danger-bg);overflow-wrap:anywhere;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:12px 16px;display:flex}.pc-policy-hint{color:var(--pc-muted);border-bottom:1px solid var(--pc-border);margin:0;padding:14px 16px;font-size:13px;line-height:1.6}.pc-dialog:has(.pc-connect){width:min(720px,94vw)}.pc-repository-form.pc-connect{grid-template-columns:minmax(0,1fr);gap:16px}.pc-platform-row{grid-template-columns:1fr 2fr;gap:16px;display:grid}.pc-token-row{grid-template-columns:minmax(0,1fr) auto;gap:10px;display:grid}.pc-token-row button{white-space:nowrap}.pc-connect .pc-checkbox{border:0;padding:0}.pc-connect .pc-checkbox strong{font-size:13px;font-weight:500}.pc-auth-panel>label{align-items:center;gap:8px;display:flex}@media(max-width:560px){.pc-platform-row{grid-template-columns:minmax(0,1fr)}}.pc-mode-tabs{border-bottom:1px solid var(--praxis-line,#dce3ed);gap:24px;display:flex}.pc-mode-tabs button{color:var(--praxis-secondary,#50617a);font:inherit;cursor:pointer;background:0 0;border:0;border-bottom:2px solid #0000;margin-bottom:-1px;padding:8px 2px 10px;font-size:14px;font-weight:550}.pc-mode-tabs button:hover,.pc-mode-tabs button[aria-selected=true]{color:var(--praxis-action,#0954d8)}.pc-mode-tabs button[aria-selected=true]{border-bottom-color:currentColor}.pc-auth-panel{grid-template-columns:minmax(0,1fr);gap:12px;display:grid}.pc-auth-panel [role=note]{color:var(--praxis-secondary,#50617a);margin:0;font-size:13px}:is(.pc-connect,.pc-blueprint) details{border-top:1px solid var(--praxis-line,#dce3ed);padding-top:14px}:is(.pc-connect,.pc-blueprint) summary{cursor:pointer;color:var(--praxis-secondary,#50617a);align-items:center;gap:9px;font-size:13px;font-weight:550;display:flex}:is(.pc-connect,.pc-blueprint) summary::-webkit-details-marker{display:none}:is(.pc-connect,.pc-blueprint) summary:before{content:"";border:1.5px solid;border-width:0 1.5px 1.5px 0;width:7px;height:7px;transform:rotate(-45deg)}:is(.pc-connect,.pc-blueprint) details[open] summary{margin-bottom:14px}:is(.pc-connect,.pc-blueprint) details[open] summary:before{transform:rotate(45deg)}@media(max-width:620px){.pc-connect .pc-checkbox__control{min-width:18px;min-height:18px}.pc-connect .pc-checkbox label{align-items:center;min-height:44px;display:flex}}.pc-dialog:has(.pc-toolchains,.pc-git-management){width:min(720px,94vw)}.pc-repository-form:is(.pc-git-management,.pc-blueprint){grid-template-columns:minmax(0,1fr);gap:16px}.pc-git-management section{overflow-wrap:anywhere;font-size:13px}.pc-mode-tabs button:disabled{cursor:default;opacity:.65}.pc-toolchains{border:0;min-width:0;margin:0;padding:0}.pc-dialog__body>.pc-toolchains{margin-bottom:20px}.pc-toolchains legend{padding:0;font-size:14px;font-weight:600}.pc-toolchains p{color:var(--pc-secondary);margin:6px 0 0;font-size:13px}.pc-toolchains>div,.pc-blueprint-extra,.pc-blueprint .pc-form-section{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 16px;display:grid}.pc-toolchains>div{margin-top:10px}.pc-toolchains label{cursor:pointer;border:1px solid var(--pc-border);border-radius:7px;align-items:center;gap:8px;min-height:38px;padding:0 10px;font-size:13px;display:flex}.pc-toolchains input{accent-color:var(--pc-action);margin:0}.pc-toolchains small{color:var(--pc-secondary);margin-left:auto;font-size:12px}.pc-toolchains label:has(:checked){border-color:var(--pc-action);background:var(--pc-subtle)}.pc-toolchains:disabled label{cursor:default;opacity:.65}.pc-blueprint .pc-form-section{background:0 0;border:0;padding:0}.pc-blueprint .pc-form-section>:first-child,.pc-blueprint .pc-form-section>:nth-child(2):last-child{grid-column:1/-1}@media(max-width:560px){.pc-toolchains>div,.pc-blueprint-extra,.pc-blueprint .pc-form-section{grid-template-columns:minmax(0,1fr)}}', Pp = "praxis-control-module-v0.5.29";
let pp = 0;
function Q2(t, r) {
  return xl(t, r, Lp, /* @__PURE__ */ s.jsx(GT, { host: r }));
}
function Z2(t, r) {
  return xl(t, r, "code.tool_policy.read", /* @__PURE__ */ s.jsx(H2, { host: r }));
}
function J2(t, r) {
  return xl(t, r, Cc, /* @__PURE__ */ s.jsx(w2, { host: r }));
}
function W2(t, r) {
  return xl(t, r, Z1, /* @__PURE__ */ s.jsx(e2, { host: r }));
}
function eO(t, r) {
  return xl(t, r, ob, /* @__PURE__ */ s.jsx(BS, { host: r }));
}
function tO(t, r) {
  return xl(t, r, W1, /* @__PURE__ */ s.jsx(M2, { host: r }));
}
function xl(t, r, a, o) {
  if (!(t instanceof HTMLElement)) throw new TypeError("Praxis Control mount container is invalid");
  if (tC(r), !r.hasCapability(a)) throw new TypeError("Praxis Control capability is missing");
  nO(), pp += 1;
  const c = uj.createRoot(t);
  c.render(o);
  let f = !0;
  return { unmount() {
    var p;
    f && (f = !1, c.unmount(), pp -= 1, pp === 0 && ((p = document.querySelector(`style[data-praxis-module="${Pp}"]`)) == null || p.remove()));
  } };
}
function nO() {
  if (document.querySelector(`style[data-praxis-module="${Pp}"]`)) return;
  const t = document.createElement("style");
  t.dataset.praxisModule = Pp, t.textContent = K2, document.head.append(t);
}
var lb;
(lb = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || lb.register({ provideChoices: ej, moduleKey: "praxis-control", ownerService: "praxis-control", version: "0.5.29", exports: { mountPraxisControlResourcesModule: Q2, mountPraxisControlRepositoriesModule: J2, mountPraxisControlInfrastructureModule: W2, mountPraxisControlEnvironmentsModule: eO, mountPraxisControlSessionsModule: tO, mountPraxisControlToolPolicyModule: Z2 } });
export {
  eO as mountPraxisControlEnvironmentsModule,
  W2 as mountPraxisControlInfrastructureModule,
  J2 as mountPraxisControlRepositoriesModule,
  Q2 as mountPraxisControlResourcesModule,
  tO as mountPraxisControlSessionsModule,
  Z2 as mountPraxisControlToolPolicyModule
};
