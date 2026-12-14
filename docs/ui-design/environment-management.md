# Environment 与 Blueprint 管理设计

> 状态：Stage A 设计冻结（2026-12-11）  
> Source Owner：`praxis-control`  
> 页面路由：`/code/environments`

## 1. Feature Brief

### 1.1 用户与任务

- Tenant 平台管理员发布不可变的 Coding Environment Blueprint，把已批准的 Repository Binding、Runtime Execution Profile、Workspace 磁盘上限和当前 Runtime 镜像真正支持的 Coding Agent 组合固化成一个版本。
- Tenant 开发者从 Blueprint 的精确版本创建自己的 Environment，再把 Workspace 绑定到该 Environment。Runtime 按 `tenant_id + user_id` 复用，Blueprint 的执行配置与现有 Runtime 不一致时拒绝创建 Workspace，并返回 `runtime_profile_conflict`。
- Tenant 审计员查看 Blueprint/Environment 的低敏配置和引用关系，不读取代码、Prompt、Tool Payload、Provider Token、Secret Value、Secret ID/Grant、内部 Endpoint、Node 拓扑或 Runtime Owner Key。

### 1.2 成功标准

1. Blueprint 一经创建即不可变；改变配置必须发布新版本，既有 Environment 继续固定原版本和 Revision。
2. 创建 Blueprint 时服务端核对 Repository Binding 当前有效、Execution Profile 存在、磁盘不超过 Profile Volume、Agent/Mode 是 Runtime 镜像实际允许的组合。
3. Environment 的 Tenant 和 Owner User 只从已验证 Human Principal 派生，请求体不能自报 Tenant、Organization、Owner、Role、Runtime、Node 或 Workspace。
4. Workspace 引用 Environment 时，Control 必须用 Principal Tenant/User 重新读取并校验 Environment 与 Blueprint，不能相信客户端重复提交的 Provider/Profile/Repository/Model。
5. Blueprint/Environment 表和浏览器 DTO 不允许出现 Secret Value、Secret/Grant Reference、Provider Credential、Budget、Tool Policy、Network Policy Revision 或平台身份材料。
6. 页面只保留一个主工作面：Blueprint 与 My Environments 两个 Tab，共用紧凑 Toolbar/Table；创建使用 Modal，详情使用右侧 Drawer，不在页面下方平铺表单。

## 2. 当前代码证据与根因

- `praxis-protocol` 的 Workspace DTO 已有可选 `environmentId`，但 Control 的 `createWorkspace` 明确拒绝所有非空 Environment ID。
- `praxis_control_workspaces` 已有 `environment_id` 列，Domain `WorkspaceSpec.PolicyRevision()` 也包含该字段；缺口不在存储占位，而在 Environment/Blueprint 的权威实体、Tenant/User 校验和创建链从未实现。
- Runtime `EnsureRuntimeWorkspaceCommand` 只携带 Execution、Repository Broker Route 与 Disk Budget。Node 只负责用户 Runtime 生命周期，不消费 Environment，也不应取得 Environment 业务规则。
- Verdent Orchestrator 的“一用户一容器”是可复用不变量；其 `ProjectEnvironment` 则是部署应用的键值/Secret 存储，会 Reveal 并把私密值送入 Build/Server，不适用于按“Runtime 已完全攻破”设计的 Praxis Coding Runtime。
- 旧 Console Blueprint 同时装入 Budget、Tool IDs、Network/Persistence Policy 和 Repository/Runtime 状态，Environment 又重复 Workspace/Runtime/Node 状态，造成 Usage、Tool Policy、调度和 Secret 边界重新耦合。

因此本纵切只建立不可变非敏感配置引用，不实现任意环境变量、Secret 注入、Dev Container Lifecycle Script 或模板内可执行代码。

## 3. 外部产品与规范调研

调研日期：2026-12-11。

- [Coder Parameters](https://coder.com/docs/templates/extending-templates/parameters)：模板管理员控制基础设施属性，开发者只选择受约束参数；不可变参数适合 Volume、Region 等脆弱持久资源。采用“管理员发布版本、用户选择固定版本”和服务端参数校验，不采用 Terraform/模板内任意代码执行。
- [Coder Workspaces](https://coder.com/docs/workspaces/workspace-management/)：Workspace 从共享模板创建，模板更新不应偷偷改变正在运行的 Workspace。采用 Blueprint Version Pin，不对既有 Environment 原地更新。
- [GitHub Codespaces Dev Containers](https://docs.github.com/en/codespaces/setting-up-your-project-for-codespaces/configuring-dev-containers)：Repository 可以定义工具和 Runtime 配置。采用 Blueprint 引用 Repository Binding；不直接执行仓库中的 `devcontainer.json`、Feature 或 Lifecycle Script，因为仓库内容在 Praxis 威胁模型中是不可信输入。
- [GitHub Codespaces Secrets](https://docs.github.com/en/codespaces/managing-your-codespaces/managing-your-account-specific-secrets-for-github-codespaces)：Codespaces 把开发 Secret 导出为终端环境变量。Praxis 明确不采用该行为；被攻破 Runtime 可以直接读取环境变量，平台/LLM/云凭据必须留在可信 Broker。
- [HCP Terraform Security Model](https://developer.hashicorp.com/terraform/cloud-docs/architectural-details/security-model)：标记 Sensitive 或日志脱敏不能阻止工作负载读取或恶意代码外泄，执行任意代码的身份与变量属于同一安全上下文。该结论支持“不把 Secret 值或引用解析结果交给 Coding Runtime”的边界。
- [Kubernetes Secret Good Practices](https://kubernetes.io/docs/concepts/security/secrets-good-practices/)：能创建使用 Secret 的 Pod 的主体可间接读出 Secret；Secret 应最小授权、短期化且只给确实需要的容器。Praxis 的用户 Runtime 不属于可信 Secret 消费者，因此 Environment 不生成 Pod Secret、Env 或共享 Volume。

## 4. 领域边界

### 4.1 EnvironmentBlueprint

不可变版本实体：

```text
tenant_id
blueprint_id + version
display_name
repository_binding_id + repository_binding_revision
execution_profile
workspace_disk_bytes
coding_agent_provider + coding_agent_mode
requested_model_id?
blueprint_revision
active
created_by_user_id + created_at + updated_at
```

- `tenant_id`、`created_by_user_id` 来自 Principal。
- Repository Revision 在发布时固定，避免后来同名 Binding 漂移。
- Execution Profile 与 Agent/Mode 必须是服务端已发布 Runtime Configuration 的子集。
- `requested_model_id` 只是 External Coding Agent 的非敏感选择，不是 Gateway Route、Credential 或 Provider Secret。
- `active` 当前创建时固定为 true；后续 Retire 是独立有审计的动作，不允许用 Update 改写版本内容。

### 4.2 Environment

用户拥有的不可变实例引用：

```text
tenant_id
environment_id
owner_user_id
display_name
blueprint_id + blueprint_version + blueprint_revision
environment_revision
active
created_at + updated_at
```

- Environment 不拥有 Workspace、Runtime、Node、Budget 或 Secret。
- 多个 Workspace 可以引用同一 Environment；Runtime 仍按用户与 Execution Profile 复用。
- 创建 Environment 只允许当前 Principal 成为 Owner，不接受 `owner_user_id` 请求字段。

### 4.3 Workspace 解析

```text
Create Workspace
  -> Principal tenant/user
  -> optional environment_id
  -> load Environment by tenant + owner_user_id + environment_id
  -> load exact Blueprint version and compare pinned revision
  -> require both active
  -> derive repository/profile/disk/provider/mode/model server-side
  -> optional repeated client fields must be empty or exactly equal
  -> persist environment_id in Workspace policy revision
```

未提供 Environment ID 时，现有服务端 Runtime Configuration 仍提供安全的直接 Coding 默认路径；它不绕过镜像 Agent Allowlist、Profile 资源上限或 Repository Broker。Tenant 以后若需要“强制 Blueprint”，应增加独立 Tenant Policy，不用把兼容判断藏进 Workspace Handler。

## 5. 权限与 API

### 5.1 权限

- `code.environments.read`：读取当前 Tenant 的 Blueprint 与低敏 Environment 投影。
- `code.environment_blueprints.manage`：发布当前 Tenant 的 Blueprint 版本。
- `code.environments.manage`：为当前 Human Principal 创建自己的 Environment。

所有管理 API 使用既有 Management Security Chain：唯一 Bearer、Human Principal、Exact Audience、Exact Capability、Tenant-wide Data Scope、Exact-Origin CORS、Reauthentication、Strict JSON、Idempotency、共享数据库限流与低敏 Audit。

### 5.2 端点

- `GET /api/control-management/v1/environment-blueprints`
- `POST /api/control-management/v1/environment-blueprints`
- `GET /api/control-management/v1/environments`
- `POST /api/control-management/v1/environments`

响应物理省略 Tenant、Authorization Revision、Secret/Grant、Credential、Runtime Owner、Node、Endpoint、Token、Prompt、Tool Payload 和内部错误。

## 6. 页面信息架构

```text
Page Header: Environments                         [Create]
Boundary strip: immutable, non-secret configuration
Tabs: [My Environments] [Blueprint Catalog]
Toolbar: search | status/profile/provider filter | sort
Main: compact TanStack table / mobile compact list
Row click -> right Sheet
Create Environment -> Dialog
Publish Blueprint -> Dialog
```

- 默认打开 My Environments，用户首先看到可用于 Workspace 的配置。
- Blueprint Catalog 在同一工作区内切换，不上下堆叠第二张管理表。
- Environment Dialog 只选择 Blueprint 和填写显示名；Repository/Profile/Agent 作为只读摘要展示，避免客户端重组权威配置。
- Blueprint Dialog 分成 Repository、Runtime、Agent 三个紧凑 Section，提交前显示不可变版本提示。
- `requested_model_id` 明确标注为非 Secret Model Label；任何 Token、API Key、Secret ID 输入都不存在。

## 7. 状态与失败矩阵

| 场景 | 页面行为 |
| --- | --- |
| 无读取权限 | 模块不出现在菜单；已加载页面显示权限边界，不尝试请求 |
| 只有读取权限 | 表格/Drawer 可用，创建按钮不显示 |
| 无 Blueprint | My Environments 空态引导有管理权限的用户先发布 Blueprint |
| Blueprint Repository 已停用 | 服务端拒绝创建新 Environment；历史记录仍可审计 |
| Profile/Agent 不再由当前镜像支持 | 发布 Blueprint 失败；既有 Environment 不被静默改写，Workspace 新建时 fail closed |
| 409 Idempotency/Revision 冲突 | Dialog 保留输入，显示 Reload/重新生成操作 ID |
| 网络失败 | 保留最近成功列表并标记 stale，用户显式重试 |
| 响应出现额外敏感字段 | 严格 Parser fail closed，不渲染部分数据 |

## 8. Design Review Gate

- [ ] Domain/Handler 不 import HTTP、SQL、ORM 或 Driver。
- [ ] 四张业务表和 Command/Audit 表均以 `tenant_id` 为首要查询约束。
- [ ] Blueprint 创建固定 Repository Revision，并验证 Runtime Profile/Agent Capability。
- [ ] Environment Owner 只来自 Principal，Body 中出现 Tenant/User/Secret/Runtime/Node 字段由 Strict JSON 拒绝。
- [ ] Workspace Environment 解析使用 `tenant + owner_user + environment_id`，跨 Tenant/跨用户猜 ID 返回等价 Not Found/Invalid。
- [ ] Runtime/Node/Bootstrap/Workspace Policy 不出现 Secret Value、Secret/Grant ID、Provider Token 或任意环境变量 Map。
- [ ] 页面没有纵向平铺创建表单；Create=Dialog，Detail=Sheet。
- [ ] `en-US`、`zh-CN`、`ja-JP` 独立资源完整，窄屏不靠横向滚动完成主任务。
- [x] Stage B 覆盖跨 Tenant、跨 User、Blueprint Revision 漂移、禁用 Repository、错误 Profile/Agent、幂等重放、未知 JSON 字段和敏感响应字段攻击反例。

### 桌面与窄屏低保真线框（`< 900px`）

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Code / Environments                          [Refresh] [+ Create]      │
│ Immutable, non-secret configuration references                         │
├────────────────────────────────────────────────────────────────────────┤
│ [My Environments] [Blueprint Catalog]                                  │
│ [Search...]  [Status ▾]  [Profile ▾]  [Provider ▾]  [Sort ▾]           │
├──────────────────┬──────────────┬──────────┬──────────┬────────────────┤
│ Name             │ Blueprint    │ Profile  │ Agent    │ Updated     ›  │
│ dev-backend-env  │ go-std@v2    │ std-4c8g │ codex    │ 2026-12-14  ›  │
└──────────────────┴──────────────┴──────────┴──────────┴────────────────┘
                                                ┌ Environment Sheet ─────┐
                                                │ Pinned blueprint rev   │
                                                │ Repo / Profile / Disk  │
                                                └────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Environments     [+ Create] │
│ [My Envs]  [Blueprints]     │
│ [Search...]  [Filters ▾]    │
├─────────────────────────────┤
│ dev-backend-env · Active  › │
│ go-std@v2 · std-4c8g        │
└─────────────────────────────┘
```

### 完整 11 态交互矩阵补充

| 状态 | 页面/弹框表现 | 安全与恢复规则 |
| --- | --- | --- |
| 加载 | 主工作面表格骨架，保留 Tab 与边界提示 | 不渲染旧租户或未授权缓存 |
| 空态 | 无 Blueprint 时按权限提示先发布 Blueprint；无 Environment 提示创建 | 不伪造默认模板或占位条目 |
| 字段错误 | Publish/Create Dialog 内联提示并聚焦首错字段 | 拒绝含 Secret/Token 形态或超限磁盘参数 |
| 服务错误 | 保留上次成功列表并标 `stale`，提供显式重试 | 不反射后端 SQL 或内部栈错误 |
| 无权限 403 | 无 `code.environments.read` 拒绝加载；仅读时隐藏创建按钮 | 后端对读写接口独立执行精确 Capability 校验 |
| 跨 Tenant 拒绝 | 跨租户或跨用户猜测 ID 返回统一 Not Found/Denied | 所有 SQL 以 `tenant_id` 为首要约束 |
| 冲突 409 | 幂等键或 Blueprint Revision 冲突时 Dialog 保留输入 | 提示重载最新 Revision 并重新生成操作 ID |
| 过期 401 | 交由 Console Shell 触发重新认证并暂停提交 | 模块不读取 Refresh Token |
| 超时 | 保留表单输入与列表 `stale` 标记 | 显式重试不隐式切换幂等键 |
| 重试 | 用户点击重试复用受限 `praxis-control` Broker | 提交期间防重复并发点击 |
| 恢复 | 恢复后重载权威列表，成功后关闭 Dialog 并聚焦新记录 | Blueprint 不可变，既有 Environment 版本不漂移 |

### 7 项 Design Review Gate 签核汇总

| 维度 | 签核结论 |
| --- | --- |
| 产品目标 | 通过：建立不可变非敏感 Blueprint/Environment 配置引用，彻底解耦 Secret/Budget/Tool Policy |
| 交互合理性 | 通过：单主工作面双 Tab + 创建/发布 Dialog + 详情右侧 Sheet，无列表下方平铺表单 |
| 视觉层级 | 通过：统一高密度工作台与边界条，主次信息清晰，无卡片墙 |
| 组件语义 | 通过：Radix Dialog/Sheet/Select/Tabs + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：键盘 Tab/Enter/Space/Escape 完整路径、焦点圈定与触发点恢复 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立类型化资源，窄屏长标签无遮挡 |
| 安全最小披露 | 通过：Tenant/Owner 严格派生自 Principal，严禁 Secret Value/Grant/Token/内部 Endpoint 进入 DTO |

## 9. 实现后验证回写（2026-12-14）

- **真实浏览器与构建证据**：`final_step_65.png`（含 Control 模块工作面与 Dialog 验收）；`praxis-control` 前端单元测试 `29/29` 通过；全量 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`。
- **键盘路径实测**：`Tab` 顺序覆盖页面动作、Tab 切换、筛选器与表格行；行 `Enter`/`Space` 打开右侧 Sheet；Publish Blueprint / Create Environment Dialog 具备 Focus Trap，按 `Escape` 关闭后焦点准确回到原触发按钮。
- **状态矩阵结果**：全部 11 态（加载、空态、字段错误、服务错误、无权限 403、跨 Tenant 拒绝、冲突 409、过期 401、超时、重试、恢复）及严格 JSON/敏感字段 Parser 拒绝用例全部通过。
- **与 Design Brief 偏差**：**0 偏差**（实现严格遵循不可变版本引用与零 Secret 注入边界）。
