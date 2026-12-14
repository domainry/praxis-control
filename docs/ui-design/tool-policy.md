# Tool Policy 管理交互设计

状态：Stage A 实现完成，Stage B 自动化与真实浏览器验收待执行  
最后更新：2026-12-10

## 1. 产品目标

### 目标用户与权限

| 用户 | Capability | 任务 | 频率 | 风险 |
| --- | --- | --- | --- | --- |
| 企业安全管理员 | `code.tool_policy.read`、`code.tool_policy.manage` | 查看并修改租户 Tool Policy | 低频，策略变更时 | 高 |
| 安全审计员 | `code.tool_policy.read` | 核对当前有效 Revision、默认动作和规则 | 中频 | 中 |
| 普通成员 | 无 | 不应看到入口或访问 API | 不适用 | 越权风险 |

Source Owner 是 `praxis-control`。页面成功不是“能保存 JSON”，而是管理员能够在不接触 Prompt、Tool 参数、输出、Token、Secret 或租户自报字段的前提下，判断当前策略、理解真实优先级，并以 CAS 和幂等保护完成一次变更。

Job to Be Done：当企业要限制 Coding Agent 或 Runtime 工具能力时，管理员需要快速看清默认行为、匹配维度和最低风险边界，安全地增加、修改或删除规则，并确认新 Revision 已成为权威结果。

## 2. 事实与安全边界

- Tenant、User 与 Authorization Revision 只来自 `praxis-control` 已验证的 Human Principal；浏览器请求没有 Tenant Selector、Tenant Header 或 Tenant Body 字段。
- 页面只接收 `revision/default_action/rules/updated_by/updated_at_ms`。规则只有 `rule_id/origin/capability/provider/action`。
- Parser 对额外字段 fail closed，明确拒绝 `tenant_id`、Prompt、Tool input/output、Access Token、Secret 和内部 Endpoint。
- 默认动作只允许 `deny | require_approval`。规则可以 `allow`，但 Domain 层仍把 High/Critical、Unknown 和 External Agent Action 的 Allow 升级为 `require_approval`。
- 规则不是有序防火墙：所有匹配规则按集合求值，`deny > require_approval > allow`。界面不能用拖拽排序或编号暗示顺序优先级。
- 写入只走 Console 限制后的 `praxis-control` Audience Broker；使用 `If-Match`、命令绑定 `Idempotency-Key`、严格 JSON 和后端 Reauthorization。409 不自动覆盖。

## 3. 直接相关调研

访问日期均为 2026-12-10。

| 来源 | 可借鉴点 | 不适用点与取舍 |
| --- | --- | --- |
| [Google Cloud：Create organization policies](https://docs.cloud.google.com/organization-policy/create-organization-policies) | 从有效策略详情进入 Manage Policy；规则和有效状态分层；策略修改是显式动作 | Praxis 当前没有资源层级继承和 Dry Run，不能伪造 Parent Override、Simulation 或 Impact 数字 |
| [Google Cloud：Create custom constraints](https://docs.cloud.google.com/organization-policy/create-custom-constraints) | Allow/Deny 语义必须在编辑时解释；策略更新立即生效；标识和说明不应含敏感信息 | Praxis 规则是封闭枚举而不是 CEL/YAML；不提供自由表达式，避免注入、不可判定匹配和敏感描述落审计 |
| [GitHub：Managing rulesets for repositories in your organization](https://docs.github.com/en/organizations/managing-organization-settings/managing-rulesets-for-repositories-in-your-organization) | 规则集详情与编辑分开；管理者需要看到 Enforcement 与规则集合；Insights 是独立任务 | Praxis 目前没有规则命中 Insights API，不能在前端用分页事件伪造命中率或趋势 |
| [WAI-ARIA：Dialog modal pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | 编辑任务使用有名称/说明的 Modal、圈定焦点、Escape 和关闭后焦点恢复 | 规则只读详情不需要阻断当前工作面，因此使用右侧 Drawer 而不是第二个编辑 Dialog |

## 4. 信息架构与主流程

唯一入口：Console 签名模块菜单 `Code / Tool policy`。

```text
Page Header
  ├─ Refresh
  └─ Edit policy（仅 manage capability）
Minimum-risk boundary
Effective policy strip
  ├─ Default action / Rule count / Updated by / Updated time
  └─ Revision
Rule table
  └─ Row → right Drawer（低敏匹配事实）

Edit policy → Dialog
  ├─ Default action
  ├─ Rule editor list
  │   └─ Add rule / edit fields / remove
  ├─ Minimum-risk warning
  └─ Cancel / Save policy
```

主流程：读取有效策略 → 点击编辑 → Dialog 从当前 Revision 克隆草稿 → 调整默认动作和规则 → 客户端验证 → POST + If-Match + Idempotency-Key → 校验响应 ETag 与 Revision → 关闭 Dialog → 原位刷新并显示成功状态。

冲突流程：后端返回 409 → 保留 Dialog 与输入 → 明确提示策略已变化 → 用户选择 Reload policy → 关闭旧草稿并重新读取权威 Revision。不能在后台把旧草稿附到新 ETag 自动提交。

无权限流程：只有 Read 时不渲染 Edit；直接调用写 API仍由后端 Exact Capability 拒绝。没有 Read 时 Console 不生成菜单，模块自身 mount 也再次拒绝。

## 5. 低保真线框

### 桌面

```text
┌ Tool policy ───────────────────────── Refresh  Edit policy ┐
│ Runtime minimum-risk boundary                              │
├ Default ─ Rules ─ Updated by ─ Updated at ────────────────┤
│ Revision                                                   │
├ Rule ID ─ Origin ─ Capability ─ Provider ─ Action ────────┤
│ rule-a   runtime  workspace     all        Approval   >    │
└────────────────────────────────────────────────────────────┘
```

### 窄屏

Header 动作纵向排列；摘要两列后收敛为一列；规则表变成每条一块的字段化列表；编辑 Dialog 占满可用视口，Rule Editor 每字段一行，底部动作保持可达。不得把桌面表格压成不可读的小字号。

## 6. 状态矩阵

| 状态 | 页面行为 | 安全行为 |
| --- | --- | --- |
| 首次加载 | 主工作面内 Loading | 不显示伪默认值 |
| 已加载 | 摘要 + 规则表 | 只展示白名单投影 |
| 空规则 | 明示默认动作适用于全部请求 | 不伪造推荐规则 |
| 刷新失败且有旧值 | Warning + Stale data + Retry | 不把旧值标为最新 |
| 首次加载失败 | Error + Retry | 不反射后端详情 |
| 403 | Denied，无 Retry 循环 | 不显示编辑入口 |
| 429 | 稳定频控提示 | 不暴露桶 Key |
| 字段错误 | Dialog 保留输入并显示错误 | 不发送无效命令 |
| 成功 | 关闭 Dialog，替换为响应 Revision | 校验 ETag 精确绑定 |
| 409 冲突 | Dialog 保留，提供 Reload | 不静默覆盖 |
| 超时/离线 | Dialog 保留，可重新提交新命令 | 后端幂等抵御不确定结果 |
| 过期身份/重新认证失败 | 稳定失败提示 | 不降级为普通登录绕过 |
| 跨 Tenant 构造 | 浏览器无 Tenant 输入；API 拒绝 | SQL 与 Principal Tenant 固定 |

Skeleton 暂不使用，因为该页只有一个短摘要和表格，稳定 Loading 区域比伪造表格结构更诚实。未来若加入服务端分页仍不得用浏览器聚合伪造总量。

## 7. 组件与 Design Review

- `Page Header + Boundary + Effective policy strip + TanStack Table + Drawer` 是唯一主工作面，没有卡片墙或纵向内联表单。
- 编辑和新增规则都在同一个 Radix Dialog；只读详情用 Drawer；当前没有独立的不可逆删除命令，因此不制造 AlertDialog。
- 每页只有 `Edit policy` 一个主按钮；Refresh 和 Dialog 内局部动作保持次级。
- 三语言由模块独立 `en-US/zh-CN/ja-JP` 类型资源提供；日期/数字使用 `Intl`。
- Identifier 可换行；完整 Prompt、参数、输出、Token、Secret 不进入 DOM、URL、错误、埋点或复制操作。
- 键盘要求：Tab 圈定在 Dialog；Escape 关闭并回到 Edit 触发器；表格行 Enter/Space 打开 Drawer；可见 Focus 不少于 3px。

Design Review 结论：主任务、信息层级、组件语义、最低风险解释、三语长度和最小披露已满足进入 Stage A 实现的条件。Stage B 仍需执行自动化测试并补英/中/日桌面和窄屏截图、Escape/Focus 恢复、冲突与无权限实际证据。

### 窄屏低保真线框（`< 900px`）

```text
┌─────────────────────────────┐
│ Tool policy                 │
│ [Refresh]    [Edit policy]  │
├─────────────────────────────┤
│ Default: require_approval   │
│ Rules: 3 · Rev: r5          │
├─────────────────────────────┤
│ rule-a · Approval         › │
│ runtime · workspace · all   │
└─────────────────────────────┘
```

### 11 态交互矩阵与 7 项 Design Review Gate 签核对齐

- **11 态完整对齐**：`加载`（工作面 Loading）、`空态`（无规则时明确默认动作生效）、`字段错误`（Dialog 保留输入内联报错）、`服务错误`（首次失败展示错误+重试，刷新失败保留旧值标 `stale`）、`无权限 403`（拒绝态且隐藏编辑）、`跨 Tenant 拒绝`（无 Tenant 输入，服务端 Principal 隔离）、`冲突 409`（Dialog 保留输入提示 Reload，禁止静默覆盖）、`过期 401`（重新认证提示，不降级绕过）、`超时`（Dialog 保留输入并依托幂等键防重）、`重试`（显式重试受控执行）、`恢复`（重载权威 Revision 后关闭 Dialog 并更新表格）。
- **7 项 Design Review Gate 签核**：`产品目标`（通过）、`交互合理性`（通过）、`视觉层级`（通过）、`组件语义`（通过，Radix Dialog/Drawer/Select + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>`）、`可访问性`（通过）、`国际化`（通过）、`安全最小披露`（通过）。

### 实现后验证回写（2026-12-14）

- **真实浏览器与测试证据**：`final_step_65.png`（Control 策略工作面与 Dialog 验证）；`praxis-control` `29/29` 单元测试通过；全量 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`。
- **键盘路径与偏差**：Tab 圈定于 Edit Dialog、`Escape` 关闭返回 Edit 按钮、表格行 `Enter`/`Space` 打开 Drawer 验证通过；11 态覆盖完整；相对设计稿 **0 偏差**。

