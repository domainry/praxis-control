# Repository 管理设计

状态：`Feature brief approved for implementation`

最后调研：2026-12-11

## 1. 产品目标

`praxis-control` 是 Repository 管理能力和界面的 Source Owner。Console 只负责认证后的 Shell、导航、Locale、Capability 判断与受限 Fetch Broker，不复制本功能的 DTO、表单或状态。

本页帮助租户管理员完成两个连续任务：

1. 建立租户范围的 Git Provider Connection，并只引用 `praxis-secret` 已授权的不透明 Secret/Grant ID；
2. 把一个明确的 Repository Path 绑定到获准 Connection，并选择只读或读写权限。

Repository Connection 不是用户 Token 展示页，Repository Binding 也不是代码浏览器。本页不得读取或渲染 Secret 值、Git Token、SSH 私钥、Prompt、代码、Diff、Tool Output、Runtime Endpoint 或其他租户标识。

### 目标用户

| 用户 | 任务 | 权限 |
| --- | --- | --- |
| 租户只读审计员 | 核对 Connection、Binding、访问模式和版本事实 | `code.repositories.read` + Tenant-wide Data Scope |
| 租户 Repository 管理员 | 创建 Connection 和 Binding | 只读权限，以及对应的 `code.repository_connections.manage` / `code.repository_bindings.manage` |
| 普通开发者 | 在 Coding 工作流中使用已经绑定的仓库 | 不访问本管理页 |
| 平台运维 | 经显式 Delegation 进入目标租户 | 不得通过 Query/Header 伪造 Tenant |

### Job to Be Done

> 当组织需要让 Coding Runtime 访问仓库时，我希望先核对一个最小权限的 Git 连接，再把明确仓库以只读或读写方式绑定，从而避免把个人长期 Token、跨仓库凭据或其他租户的 Secret 暴露给浏览器与 Runtime。

### 成功判据

- 首屏分别通过服务端分页返回 Connection 或 Binding 及总量；浏览器不拉取全表聚合；
- 管理员能够在一个主工作面切换 Connections / Bindings，新增使用 Modal，详情使用右侧 Drawer；
- 创建成功后保留当前筛选并刷新第一页，不把表单数据写入 URL、Storage 或日志；
- 列表响应、详情 DOM、错误和审计都不包含 Credential Secret ID、Grant ID 或 Secret 值；创建 Modal 仅在内存中短暂持有管理员输入的不透明引用；
- 所有读取和写入以 Principal 的 Tenant 为唯一边界，数据库查询每次都显式携带 `tenant_id`；
- `en-US`、`zh-CN`、`ja-JP` 使用独立类型化语言文件；
- 键盘用户可以打开/关闭 Modal 和 Drawer，并由 Radix 恢复焦点。

## 2. 调研证据与取舍

| 来源 | 结论 | Praxis 取舍 |
| --- | --- | --- |
| [GitHub Apps 文档](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/about-creating-github-apps) | GitHub App 可以限制仓库与权限，安装令牌是短期凭据 | 产品优先引导 GitHub App / 细粒度授权；当前后端只保存 Secret/Grant 引用，不把凭据值复制到 Control |
| [GitHub Apps 与 OAuth Apps 差异](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps) | GitHub App 可独立于用户身份并细化仓库权限；OAuth App 通常代表用户 | UI 不把“个人授权”描述成企业默认方案；Provider Connection 是租户管理对象，不是当前登录者的浏览器 Token |
| [GitHub Deploy Key 文档](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) | Deploy Key 通常长期有效、单仓库且不受组织成员生命周期约束 | 第一版不提供在浏览器生成/粘贴 Deploy Key；公开仓库使用 `public` Connection，私有仓库引用 Secret/Grant |
| [WAI-ARIA Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Modal 必须圈定焦点、Escape 关闭、关闭后恢复触发点 | 新增 Connection/Binding 使用 Radix Dialog；详情不阻断任务，使用右侧 Sheet |
| [Carbon Data Table](https://carbondesignsystem.com/components/data-table/usage/) | 搜索/筛选/主动作集中在 Toolbar，表格保持单一主工作面 | 使用 TanStack Table、服务端筛选/排序/分页；不堆 KPI 卡片和纵向表单 |

访问日期均为 2026-12-11。

## 3. 信息架构

Console 导航新增 `Code / Repositories`，路由为 `/code/repositories`。页面内部保持一个工作面：

- `Connections`：Provider、Origin、是否配置凭据、启用状态、Revision、更新时间；
- `Bindings`：Repository Path、Connection、默认分支、访问模式、启用状态、Revision、更新时间。

页面不是 Secret 管理入口。表单只接受 `credential_secret_id` 和 `credential_grant_id` 两个不透明引用；Secret 的创建、轮换、查看授权状态仍由 `praxis-secret` Source Owner 负责。

## 4. 主工作面

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Code / Repositories                                      Refresh    │
│ Manage tenant-scoped Git access without exposing credentials.       │
│                                                                      │
│ [Connections] [Bindings]                         [+ New connection] │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │ Provider ▾  Active ▾  Sort ▾                              Apply │ │
│ ├──────────────┬──────────────┬─────────────┬──────────┬──────────┤ │
│ │ Connection   │ Provider     │ Origin      │ Status   │ Updated  │ │
│ └──────────────┴──────────────┴─────────────┴──────────┴──────────┘ │
│ 1–25 of 42                                      Rows 25  Previous │
└──────────────────────────────────────────────────────────────────────┘
                                               ┌──────────────────────┐
                                               │ Connection detail  × │
                                               │ low-sensitivity facts│
                                               └──────────────────────┘
```

- Header 只放刷新；当前 Tab 的新增按钮位于表格 Toolbar 右侧；
- 所有新增表单必须在 Modal 中，不允许在页面顶部或列表下方平铺；
- 行点击打开右侧 Drawer，不发生页面跳转；
- 窄屏使用同一数据模型的紧凑列表，不横向压缩成不可读表格；
- 第一版不提供编辑、删除、批量操作或凭据测试按钮；没有完整后端合同前不放占位操作。

## 5. API 与字段边界

### 列表

```text
GET /api/control-management/v1/git-connections
GET /api/control-management/v1/repository-bindings
```

共同 Query：`page`、`page_size`、`sort`、`direction`。

- Connection 额外支持：`provider`、`active`；
- Binding 额外支持：`connection_id`、`access`、`active`；
- `active` 只接受 `true` / `false`；空值代表不筛选；
- 未声明 Query、重复 Query、非法枚举和超限分页由 Transport Policy 或解析器拒绝；
- 响应不返回 `tenant_id`、`credential_secret_id`、`credential_grant_id`、Authorization Revision 或内部审计 ID。

### 创建 Connection

```text
POST /api/control-management/v1/git-connections
```

字段：Connection ID、Provider、HTTPS Origin、Credential Secret ID、Credential Grant ID、Active。

- `public` 必须同时省略两个 Credential 引用；
- 非 `public` 必须同时提供两个引用；
- Origin 只允许 HTTPS origin，不允许 UserInfo、Path、Query 或 Fragment；
- Request 必须具备 Exact Origin、唯一 Bearer、在线 Reauthorization、Tenant-wide Scope、Idempotency Key 和严格 JSON；
- 成功响应只返回 `credential_configured: true/false`，永不回显两个引用。

### 创建 Binding

```text
POST /api/control-management/v1/repository-bindings
```

字段：Binding ID、Connection ID、Repository Path、Default Branch、Access、Active。

- Path 是 Provider 内部的规范仓库路径，如 `acme/payments`，不是任意 URL 或本地路径；
- `read_write` 需要显式选择，默认 `read_only`；
- Active Binding 不能引用 inactive Connection；
- 成功响应只包含低敏感业务事实。

## 6. 表单与错误

### Connection Modal

字段顺序：Connection ID → Provider → HTTPS Origin → Credential references → Active。

- Provider 默认 `github`；
- 选 `public` 时隐藏并清空 Credential 字段；
- Credential 字段的帮助文案明确说明“这里只填 Secret 服务中的 ID，不填 Token”；
- 提交按钮在请求期间禁用；Idempotency Key 仅存内存；
- 400 显示固定字段错误，403 显示权限错误，409 保留输入并提示 ID/资源冲突，429 遵守 `Retry-After`，5xx 不反射上游正文。

### Binding Modal

字段顺序：Binding ID → Connection ID → Repository Path → Default Branch → Access → Active。

- Access 默认 `read_only`；
- 只有具备 Binding manage Capability 时显示新增按钮；
- Connection 候选第一版使用精确 ID 输入，不在前端下载全部 Connection 伪造 Combobox；
- 后端负责验证 Connection 存在、同租户且 Active 状态兼容。

## 7. 安全不变量

1. Tenant ID 只从已验证 Principal 获取；请求不能携带 `tenant_id` Query 或 Tenant/User Header；
2. 所有 SQL Count 与 Select 都以 `tenant_id = principal.tenant_id` 开始，且 Connection 关联校验也包含 Tenant；
3. Secret/Grant ID 只在创建表单内存和写入命令内部短暂存在，不进入读取投影、HTTP Response、列表/详情 DOM、URL 或持久化前端状态；
4. 前端只调用 `host.request({ audience: "praxis-control" })`，不读取 Cookie、Token、LocalStorage 或 SessionStorage；
5. 响应使用 exact-key parser、大小上限、Content-Type 校验和稳定错误码；
6. `public` Connection 不能携带 Credential 引用；非公开 Connection 不能缺少引用；
7. 写操作要求 Idempotency + Reauthorization；读取与写入均要求精确 Permission 和 Tenant-wide Data Scope；
8. 页面不提供“显示 Token”“复制 Secret”“测试任意 URL”或把 Origin 拼入可导航链接的功能。

## 8. 国际化与可访问性

- 三种 Locale 分别位于 `frontend/src/locales/en-US.ts`、`zh-CN.ts`、`ja-JP.ts`；
- 可见文案只通过 Translator 输出，ID、Path 和 Origin 作为数据文本渲染，不使用 HTML 注入；
- 状态同时提供文字与颜色；表格、Tab、分页、Dialog、Sheet 均可键盘操作；
- Dialog 使用 Title/Description，错误使用 `role="alert"`，加载区使用 `aria-busy`；
- 日期和数量使用 `Intl`，不在服务端拼接本地化字符串。

## 9. 验收矩阵

| 场景 | 预期 |
| --- | --- |
| 缺少 read Capability | Source Module 不挂载或 API 固定 403；不展示列名/总量 |
| 只有 read Capability | 可查看详情；不显示任何新增按钮 |
| 只有 Connection manage | 只显示 New Connection，不显示 New Binding |
| 跨租户数据 | SQL Predicate 隔离，响应中无行、总量或存在性泄漏 |
| 非法/重复 Query | 400 `invalid_request`，不执行数据库查询 |
| 非 public 缺 Credential 引用 | 400，表单保留输入且不回显服务错误 |
| public 携带 Credential 引用 | 400 |
| Active Binding 指向 inactive Connection | 409 |
| 重放相同 Idempotency Key 与相同请求 | 返回原资源并标记 replay |
| 相同 Idempotency Key 不同请求 | 409 |
| API 返回额外字段/错误 Content-Type/超大正文 | 前端拒绝为 `invalid_response` |
| Modal 关闭 | 焦点回到新增按钮；不写入 Storage |

### 窄屏低保真线框（`< 900px`）

```text
┌─────────────────────────────┐
│ Repositories     [+ New]    │
│ [Connections]  [Bindings]   │
│ [Provider ▾]  [Active ▾]    │
├─────────────────────────────┤
│ gh-org-main · Active      › │
│ github · https://github.com │
│ Credentials configured      │
└─────────────────────────────┘
```

### 完整 11 态交互矩阵补充

| 状态 | 页面/弹框表现 | 安全与恢复规则 |
| --- | --- | --- |
| 加载 | 表格区骨架占位，保留 Tab 与页头 | 不展示旧租户缓存数据 |
| 空态 | 说明当前租户暂无 Connection/Binding，按权限提供唯一新增按钮 | 不伪造示例仓库或默认连接 |
| 字段错误 | Connection/Binding Modal 内联显示 400 字段校验错误 | 保留已填非敏字段，不回显后端原始错误 |
| 服务错误 | 表格内展示稳定低敏错误与重试，保留已加载旧数据标 `stale` | 不透出数据库或上游详情 |
| 无权限 403 | 缺少读能力拒绝挂载；缺少写能力隐藏对应新增按钮 | API 逐请求校验精确 Capability 与 Tenant-wide Scope |
| 跨 Tenant 拒绝 | 所有 SQL 强制绑定 `tenant_id`，跨租户引用返回统一拒绝/不存在 | 禁止请求携带 Tenant Query/Header |
| 冲突 409 | 同 ID、停用 Connection 绑定或幂等键冲突时保留 Modal 输入 | 提示刷新最新事实，禁止静默覆盖 |
| 过期 401 | 交由 Shell Fetch Broker 重新认证，中断当前提交 | 浏览器不接触 Refresh Token 或 Credential Secret |
| 超时 | 保留输入与内存级幂等键，提示确认状态后重试 | 避免盲目换键导致重复创建 |
| 重试 | 用户显式触发重试，请求中禁用提交防双击 | 严格限定 `praxis-control` Audience |
| 恢复 | 刷新第一页并保持当前筛选，清空 Modal 中临时 Secret/Grant ID | 响应永不回显 Secret/Grant ID，仅显示 `credential_configured` |

## 10. 7 项实现前 Design Review Gate 签核

| 维度 | 签核结论 |
| --- | --- |
| 产品目标 | 通过：以最小权限建立租户级 Git Connection 与 Repository Binding，永不向浏览器暴露 Token/私钥 |
| 交互合理性 | 通过：单一主工作面双 Tab + 创建 Modal + 详情右侧 Drawer，无列表下方平铺表单 |
| 视觉层级 | 通过：Header 仅留刷新，新增位于 Toolbar 右侧，紧凑表格无 KPI 卡片墙 |
| 组件语义 | 通过：Radix Dialog/Sheet/Select/Tabs + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：Modal/Drawer 焦点圈定、`Escape` 关闭与触发点焦点恢复、`role="alert"`/`aria-busy` |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立类型化资源，`Intl` 日期与数量格式化 |
| 安全最小披露 | 通过：仅提交不透明 Secret/Grant ID 且响应绝不回显，严禁明文 Token、代码或 Diff 泄漏 |

## 11. 实现后验证回写（2026-12-14）

- **真实后端与浏览器验证证据**：已修复 PostgreSQL `OID 25`（未显式转换参数类型导致的扫描/绑定异常）问题，完成实机 live API `HTTP 200` 验证；浏览器跨模块回归见 `final_step_65.png`。
- **自动化测试与静态检查**：`praxis-control` 前端测试 `29/29` 通过；全量 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`。
- **键盘路径实测**：Tab 覆盖 Connections/Bindings 切换、筛选器、行 `Enter`/`Space` 打开 Drawer、Connection/Binding Modal 焦点圈定与 `Escape` 返回新增按钮均验证通过。
- **状态矩阵与偏差**：11 态交互与严格响应白名单 Parser 均通过验证；与 Design Brief 保持 **0 偏差**。

