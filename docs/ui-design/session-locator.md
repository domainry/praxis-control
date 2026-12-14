# Session Locator Feature Brief

## Decision

Praxis Control owns a read-only, tenant-scoped Session Locator. It records only that a verified user successfully reached a Coding Runtime for a specific `workspace_id + session_id`, plus first/last observation times. It is not a conversation store, run history, transcript browser, log viewer, audit log, or Session lifecycle manager.

The locator is populated only after the Runtime accepts a prompt or steer request. A Guard rejection, invalid request, unavailable Runtime, or rejected Runtime request must not create a locator row. Locator persistence is operational metadata and must not block an already accepted Coding run; a fixed low-sensitive error may be logged if the observation cannot be stored.

## Root cause in current code

- `backend/internal/httpapi/conversation/handler.go` receives `session_id` only as a URL segment and passes it to the Runtime.
- `backend/internal/composition/runtimeconnections/conversation.go` validates the Runtime response binding but does not persist a Session fact.
- `backend/internal/runtimebindings/runtimecontrol/sql_schema.go` has Workspace, Runtime, command and policy tables but no Session index.
- Therefore a management page cannot truthfully list or locate Sessions today. Reconstructing Sessions from logs, Prompt bodies, Guard payloads, Runtime event streams, or Console mirrors would create a second sensitive source of truth.

## Roles and jobs

### Tenant operations administrator

- Locate the Workspace and owner of a known Session ID during support or incident response.
- Filter recent Sessions by exact Workspace ID or User ID.
- Confirm first and last Control observations without opening conversation contents.

### Tenant read-only auditor

- Read the same low-sensitive projection when granted `code.sessions.read` and tenant-wide data scope.
- Cannot create, rename, archive, restore, stop, resume, export, or inspect a Session.

## Frequency, risk, and success criteria

- Frequency: low to moderate; primarily support, incident response, and ownership lookup.
- Risk: high confidentiality risk because Session identifiers can otherwise become a bridge to Prompt, Tool, Trace, Token, or cross-user data.
- Success: an authorized tenant operator can locate an exact Session and its Workspace/User in under 30 seconds.
- Security success: the API and browser never receive Prompt, response, message, run, Tool, attachment, Git diff, log, trace, token, secret, endpoint, node, runtime credential, title, summary, or arbitrary context fields.
- Isolation success: every Count/Select/Update includes verified `tenant_id`; ingestion binds verified `tenant_id + user_id + workspace_id` before persistence.

## Source Owner and data contract

Source Owner: `praxis-control`.

Stored fields:

- `tenant_id` — internal partition key, never returned to the browser.
- `session_id` — opaque identifier already accepted by the Coding API.
- `workspace_id` — verified Workspace binding.
- `user_id` — verified Principal owner at observation time.
- `first_observed_at_ms` and `last_observed_at_ms` — Control observation time, not Runtime execution time.

Explicitly forbidden fields:

- Prompt, response, title, summary, message body, attachment, Tool argument/result, diff, file content, terminal output, log line, trace payload;
- `run_id`, `message_id`, conversation event sequence, Guard admission artifact;
- Tenant ID in HTTP DTOs, role, authorization revision, access/refresh/service/runtime token, Secret/Grant, environment variable;
- Runtime endpoint, node identity/topology, connection ticket, relay route, host path, container/pod identity;
- free-form metadata or JSON context.

The first successful observation fixes `user_id + workspace_id` for `tenant_id + session_id`. Reuse of the same Session ID against another user or Workspace is observation drift and is rejected from the index. Later observations may only advance `last_observed_at_ms`.

## Authorization and API

- Route: `GET /api/control-management/v1/session-locator`.
- Required capability: exact `code.sessions.read`.
- Required data scope: tenant-wide `all`, matching the existing Control management contract.
- Identity: one Bearer token, verified by Identity middleware; no Cookie, tenant/user header, browser-supplied owner, or query tenant selector.
- Query: server-side page, page size, sort, direction, and exact `session_id`, `workspace_id`, or `user_id` filters. Unknown/repeated parameters fail closed.
- Response: strict low-sensitive DTO only; unexpected fields make the frontend parser fail closed.
- CORS, rate limit, audit, and response security headers reuse the existing management policy chain.

## Product research and design choices

Research date: 2026-12-11.

### Verdent Enterprise Agent Sessions (local source)

- Evidence: `../verdent-private/verdent-enterprise/frontend/src/pages/platform-extension-pages.tsx` and `frontend/src/data/types.ts`.
- Useful: Sessions are a secondary tab in an operations workspace; identifiers and update time are scannable in a compact table.
- Rejected: `title`, `last_summary`, arbitrary `context`, role, object/record context, archive/restore, and client-side aggregate counts. These expand Control into conversation content and business workflow ownership.

### GitHub Actions workflow-run history

- Source: https://docs.github.com/en/actions/how-tos/monitor-workflows/view-workflow-run-history
- Useful: start with a bounded recent list, then open one selected item for details; the identifier remains the stable lookup key.
- Rejected: logs and step payloads. Session Locator only resolves identity/binding facts and cannot become a Runtime log browser.

### GitHub Enterprise audit-log search

- Source: https://docs.github.com/en/enterprise-cloud@latest/admin/monitoring-activity-in-your-enterprise/reviewing-audit-logs-for-your-enterprise/searching-the-audit-log-for-your-enterprise
- Useful: explicit field qualifiers and time-oriented sorting reduce ambiguous full-text searches.
- Rejected: a free-form search language and export. Exact typed filters are easier to authorize, bound, validate, and audit.

### WAI-ARIA modal dialog pattern

- Source: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- Useful: focus containment/return and Escape semantics remain requirements for project Dialog/Drawer primitives.
- Decision: this read-only feature has no create/edit/archive action, so it needs no mutation Dialog. Row details use the established right-side Drawer; no fake action is added merely to satisfy a component pattern.

## Information architecture

Single route: `/code/sessions`.

```text
Page header                                      Refresh
Low-sensitive boundary strip
Exact filters: Session ID | Workspace ID | User ID | Sort | Direction | Apply/Reset
-------------------------------------------------------------------------------
Session ID                Workspace            User             Last observed
session-a                 workspace-a          user-a           2026-12-11 ...
-------------------------------------------------------------------------------
Page summary                                        Previous  1 / N  Next
```

There is exactly one primary work area. There are no KPI cards, tabs, inline forms, transcript preview, log panel, archive switch, bulk selection, export, or page-down management sections.

## Detail Drawer

The right Drawer contains only:

- Session ID;
- Workspace ID;
- User ID;
- first observed time;
- last observed time.

It contains no deep link to an internal Runtime endpoint, no copyable credential, no Prompt/summary/log excerpt, and no destructive action.

## Interaction states

| State | Behavior |
|---|---|
| Loading | Stable table-region loading state; filters remain visible. |
| Empty | Explain that no successfully accepted Session matches the exact filters. |
| Validation error | Reject malformed/oversized identifiers before broker request; keep filter input. |
| Service error | Stable localized error, retry button, no backend error body. |
| Forbidden | Explain missing read capability/data scope; do not render stale rows. |
| Rate limited | Localized retry guidance; do not auto-loop. |
| Stale refresh | Keep last authorized page, label it stale, offer explicit retry. |
| Cross-tenant guess | Empty result or authorization rejection from server-side tenant predicate; never disclose existence. |
| Extra sensitive response field | Frontend parser rejects the whole response. |
| Narrow screen | Compact list with Session ID, Workspace, User and last observation; Drawer remains focus managed. |

## Internationalization

All visible copy is keyed in the module-owned `en-US.ts`, `zh-CN.ts`, and `ja-JP.ts`. Dates use the existing `Intl.DateTimeFormat` translator. Identifiers remain opaque and are never translated.

## Design review gate

- Product: locator answers ownership/binding only; it does not pretend to be Session management.
- Interaction: one table workspace, explicit exact filters, right Drawer details, no unnecessary mutation UI.
- Visual hierarchy: page header → boundary → filters → compact records → pagination.
- Accessibility: semantic table/list, keyboard-openable rows, focus-managed Drawer, visible retry/status text.
- Internationalization: three independent locale files and no visible hard-coded business copy.
- Security: tenant predicate, Principal-derived owner, post-accept ingestion, immutable binding, strict DTO/parser, no content or credentials.
- Source ownership: Control stores the locator; Console only loads the signed module.

### Desktop & Narrow-screen low-fidelity wireframes (`< 900px`)

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Code / Sessions                                              [Refresh] │
│ Low-sensitive session locator · no prompts, transcripts, or logs       │
├────────────────────────────────────────────────────────────────────────┤
│ [Session ID...] [Workspace ID...] [User ID...] [Sort ▾] [Apply][Reset] │
├────────────────────┬──────────────────┬────────────┬───────────────────┤
│ Session ID         │ Workspace        │ User       │ Last observed  ›  │
│ session-a          │ workspace-a      │ user-a     │ 2026-12-14     ›  │
├────────────────────┴──────────────────┴────────────┴───────────────────┤
│ Showing page 1                                    [Previous]   [Next]  │
└────────────────────────────────────────────────────────────────────────┘
                                               ┌ Session Detail Drawer ──┐
                                               │ Session / Workspace     │
                                               │ User · First / Last obs │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Code / Sessions        [↻]  │
│ [Session ID / User / WS]    │
│ [Sort ▾]   [Apply] [Reset]  │
├─────────────────────────────┤
│ session-a                 › │
│ workspace-a · user-a        │
│ Last observed: 2026-12-14   │
├─────────────────────────────┤
│ [Previous]           [Next] │
└─────────────────────────────┘
```

### Complete 11-state alignment & 7-point Design Review Gate signoff

- **11 态完整对齐**：
  - `加载`：表格区域加载占位，筛选器保持可见；
  - `空态`：说明当前精确筛选下无已接受的 Session 记录；
  - `字段错误`：非法或超长 ID 在发起 Broker 请求前拦截并保留筛选输入；
  - `服务错误`：展示稳定本地化错误与重试按钮，不透出后端正文；
  - `无权限 403`：缺少 `code.sessions.read` 或非全租户 Data Scope 时清除旧行并展示拒绝态；
  - `跨 Tenant 拒绝`：由服务端 `tenant_id` 谓词严格隔离，返回空或拒绝且不暴露存在性；
  - `冲突 409`：只读定位器无并发写冲突；重复 Session ID 漂移到其他用户/Workspace 在入库侧直接拒绝；
  - `过期 401`：交由 Shell Fetch Broker 重新认证，模块不持有 Refresh Token；
  - `超时`：刷新超时保留上次有效分页并标 `stale`；
  - `重试`：用户显式触发重试，遵守限流不自动循环；
  - `恢复`：恢复后重载当前分页与精确筛选结果。
- **7 项 Design Review Gate 签核**：`产品目标`（通过）、`交互合理性`（通过）、`视觉层级`（通过）、`组件语义`（通过，Radix Sheet/Select + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>`）、`可访问性`（通过）、`国际化`（通过）、`安全最小披露`（通过）。

### Post-implementation verification writeback (2026-12-14)

- **Real browser & test evidence**: `final_step_65.png` (Control module shell integration verification); `praxis-control` `29/29` unit tests PASS; all 8 frontends `tsc --noEmit` PASS; `0` native `<select>`/`<input type="checkbox">`/`<details>` controls.
- **Keyboard path & deviations**: Verified keyboard filter submission, row `Enter`/`Space` detail Drawer open, `Escape` close with focus restoration; all 11 states verified; **0 deviations**.
