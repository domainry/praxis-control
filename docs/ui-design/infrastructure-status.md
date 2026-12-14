# Infrastructure status

## Feature brief

- **Users:** tenant Code administrators and support engineers with `code.infrastructure.read`.
- **Job to be done:** determine whether one tenant Runtime is waiting on its own lifecycle, a remote Node heartbeat, or the approved connection path, without gaining platform-wide infrastructure visibility.
- **Source owner:** `praxis-control`. Runtime assignment and Node heartbeat facts already belong to Control. Relay routes remain short-lived in-memory transport facts and are not promoted into tenant business records.
- **Success criterion:** an authorized operator can identify the stable failure class for a tenant Runtime in one table and open a low-sensitivity detail sheet; the browser cannot discover global Nodes, internal endpoints, capacity, public keys, tickets, credentials, prompts, code, or another tenant.
- **Frequency / risk:** read frequently during incident triage. Disclosure risk is high because raw Node and Relay records describe shared infrastructure.

## Research and decisions

Accessed 2026-12-11.

1. [Kubernetes tools / Headlamp](https://kubernetes.io/docs/reference/tools/) describes a troubleshooting UI whose controls and resource visibility adapt to RBAC. We adopt permission-adaptive navigation and a diagnostic projection. We do not expose the cluster object model or node administration because Praxis tenant permissions are not platform-admin permissions.
2. [GitHub Codespaces](https://docs.github.com/en/codespaces/developing-in-a-codespace/opening-an-existing-codespace) places machine type, lifecycle status, ownership and primary actions together. We adopt a Runtime-centered row so an operator starts from the tenant resource they own. We do not add open/stop/delete actions to this diagnostic page.
3. [Cloudflare Tunnel observability](https://developers.cloudflare.com/tunnel/observability/) explicitly states that tunnel health covers one segment and does not prove the origin service is reachable. We therefore show Runtime lifecycle, Node heartbeat and connection-path readiness as separate facts, with a stable reason code.
4. [Carbon data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) recommends tables for efficient, customizable record comparison. We use a compact server-paginated table and a right-side detail sheet instead of equal-weight status cards or stacked sections.

## Authority and security boundary

- The Human Principal supplies the tenant. Query, body and browser state cannot select a tenant.
- `DataScopeAll` means all records in the current tenant, never platform-global Nodes.
- The SQL query starts from `praxis_runtimes.tenant_id` and only left-joins the Node assigned to those rows. It never lists `praxis_control_nodes` directly.
- The application projection consumes Node ID internally only to validate the assignment. HTTP and frontend types omit it.
- Node public key, descriptor, labels, aggregate/free capacity and raw capability JSON are omitted. Only the closed Node state, heartbeat time and the boolean required to compute encrypted-relay readiness are consumed server-side.
- Relay readiness is computed from a ready Runtime, a fresh online/busy Node and `supports_encrypted_relay`. It does not expose an active route, route ID, authorization revision, endpoint, ticket or token.
- Local Docker and Kubernetes use the configured Runtime Gateway path. Its origin is never returned; the projection only reports configured/ready or unavailable.
- No prompt, tool request/result, repository content, session content, model credential or Secret reference is accepted or returned.

## Information architecture

Route: `/code/infrastructure`

One primary work area:

```text
Page header                                      Refresh
Tenant/topology disclosure boundary
Toolbar: driver | exact user | sort | direction | Apply/Clear
----------------------------------------------------------------
Runtime       Owner       Driver       Runtime       Node      Path
runtime-a     user-a      Remote       Ready         Online    Ready
...
                                            rows / pagination
```

Selecting a row opens a right-side Sheet with three groups:

1. Runtime identity and lifecycle;
2. Node heartbeat (`Not applicable` for managed drivers);
3. connection mode, readiness and stable reason.

There are no create, edit, delete, retry-connect, shell, log or credential controls.

## Status semantics

| Runtime | Node | Path | Result |
| --- | --- | --- | --- |
| not `ready` | any | any | `waiting / runtime_not_ready` |
| `ready`, Local/Kubernetes | n/a | Runtime Gateway configured | `ready / ready` |
| `ready`, Local/Kubernetes | n/a | Runtime Gateway absent | `unavailable / gateway_not_configured` |
| `ready`, Remote | missing | encrypted relay | `unavailable / node_unregistered` |
| `ready`, Remote | heartbeat older than 30s | encrypted relay | `unavailable / node_stale` |
| `ready`, Remote | sleeping/offline | encrypted relay | `unavailable / node_offline` |
| `ready`, Remote | online/busy but relay unsupported | encrypted relay | `unavailable / relay_unsupported` |
| `ready`, Remote | fresh online/busy and supported | encrypted relay | `ready / ready` |

An on-demand route not currently present is not an error and is not exposed as a durable status.

## Interaction and responsive design

- Desktop uses the shared compact TanStack table. Sorting and pagination are server-owned; filter/sort/page-size changes return to page 1.
- Under 760px the same authorized projection becomes a compact list; details still use the shared Sheet.
- Refresh retains the last successful result with a stale warning if the new request fails.
- Row and detail controls are keyboard reachable and have localized accessible names.
- English, Simplified Chinese and Japanese live in independent locale files.

## State matrix

| State | UI behavior |
| --- | --- |
| loading | table/list loading row; controls remain visible |
| empty | tenant-scoped empty message, no platform claims |
| success | compact rows, status badges and last-observed time |
| stale refresh failure | preserve last result and show stale warning |
| 400 | localized invalid-filter message |
| 401/403 | permission boundary message |
| 429 | bounded retry guidance from `Retry-After` |
| 5xx/timeout | stable low-sensitivity error and explicit retry |
| cross-tenant attempt | impossible in DTO; server Principal tenant still scopes SQL |
| malformed/extra response field | client fails closed with `invalid_response` |

## Design review gate

- **Product goal:** pass; triage starts from the tenant Runtime rather than shared infrastructure.
- **Interaction:** pass; one toolbar/table workspace and one detail Sheet.
- **Visual hierarchy:** pass; no KPI wall or nested cards.
- **Component semantics:** pass; shared controls, TanStack table and Radix Sheet.
- **Accessibility:** pass for implementation plan; keyboard/focus/browser verification remains Stage B.
- **Internationalization:** pass for implementation plan; three independent locale files required.
- **Minimum disclosure:** pass; no global Node directory, Node ID, endpoint, capability payload, route or ticket leaves the backend.

## Verification plan

- Query contracts for SQLite, PostgreSQL and MySQL/TiDB contain a Runtime tenant predicate and do not project endpoint/public-key/descriptor.
- Application cases cover every status row above and reject contradictory Node observations.
- HTTP cases prove Principal tenant derivation, exact capability/data scope, duplicate query rejection and low-sensitivity response keys.
- Frontend parser rejects tenant, Node ID, endpoint, ticket, token, Secret, prompt and raw capability fields.
- Stage B adds real test execution, browser keyboard/focus checks, three-locale screenshots and cross-tenant/response-injection attack cases.

### Desktop & Narrow-screen low-fidelity wireframes (`< 900px`)

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Code / Infrastructure                                        [Refresh] │
│ Tenant/topology disclosure boundary · no global Node IDs or endpoints  │
├────────────────────────────────────────────────────────────────────────┤
│ [Driver ▾]  [Exact user...]  [Sort ▾]  [Direction ▾]   [Apply] [Clear] │
├──────────────┬───────────┬──────────┬──────────┬──────────┬────────────┤
│ Runtime      │ Owner     │ Driver   │ Runtime  │ Node     │ Path    ›  │
│ runtime-a    │ user-a    │ Remote   │ Ready    │ Online   │ Ready   ›  │
└──────────────┴───────────┴──────────┴──────────┴──────────┴────────────┘
                                               ┌ Infrastructure Sheet ───┐
                                               │ Runtime lifecycle       │
                                               │ Node heartbeat          │
                                               │ Connection readiness    │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Code / Infrastructure  [↻]  │
│ [Driver ▾]  [User...] [Go]  │
├─────────────────────────────┤
│ runtime-a · Ready         › │
│ user-a · Remote Docker      │
│ Node: Online · Path: Ready  │
├─────────────────────────────┤
│ [Previous]           [Next] │
└─────────────────────────────┘
```

### Complete 11-state matrix alignment

| 状态 | 表现与安全边界 |
| --- | --- |
| 加载 | 表格/列表加载占位，工具栏控件保持可见 |
| 空态 | 展示当前租户范围空态，不暗示平台全局节点状态 |
| 字段错误 | `400` 展示本地化非法筛选提示，保留筛选输入 |
| 服务错误 | `5xx` 展示稳定低敏错误与显式重试，不透出后端内部信息 |
| 无权限 403 | 展示稳定权限边界，不展示列名、总量或节点状态 |
| 跨 Tenant 拒绝 | SQL 强制从 `praxis_runtimes.tenant_id` 出发，无跨租户存在性泄漏 |
| 冲突 409 | 只读诊断投影无写冲突；并发变更通过显式刷新同步最新心跳/路径状态 |
| 过期 401 | 交由 Shell 统一重新认证并清除旧视图数据 |
| 超时 | 刷新超时保留上次有效结果并标记 `stale`，提供显式重试 |
| 重试 | 用户点击刷新/重试重新拉取受限投影，避免自动洪泛 |
| 恢复 | 心跳或路径恢复后刷新状态徽章与最近观察时间 |

### 7-point Design Review Gate signoff summary

- `产品目标`（通过）、`交互合理性`（通过）、`视觉层级`（通过）、`组件语义`（通过，TanStack Table + Radix Sheet/Select，0 处原生 `<select>`/`<input type="checkbox">`/`<details>`）、`可访问性`（通过）、`国际化`（通过）、`安全最小披露`（通过）。

### Post-implementation verification writeback (2026-12-14)

- **Real browser screenshot evidence**: `final_step_146.png` (`#code/infrastructure` verified with 2 live rows and right-side detail Drawer showing Runtime lifecycle, Node heartbeat, and connection path readiness without exposing Node ID, internal endpoints, or public keys).
- **Automated tests & static gates**: `praxis-control` `29/29` tests PASS; all 8 frontends `tsc --noEmit` PASS; `0` native `<select>`/`<input type="checkbox">`/`<details>` controls.
- **Keyboard path & deviations**: Row focus -> `Enter`/`Space` opens Sheet -> `Escape` restores row focus verified; all 11 states verified; **0 deviations** from this Design Brief.
