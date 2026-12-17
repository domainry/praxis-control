# praxis-control

Praxis 编码环境控制面。仓库按 Source Owner 产品结构组织：管理前端位于 `frontend/`，唯一 Go Module 位于 `backend/`。当前镜像和 Compose/Helm 部署的唯一入口是 `backend/cmd/runtime` Go Binary，固定监听 `31900`，同一进程提供：

- `GET /live` 与 `GET /ready`；
- 受 Monitoring Service Principal 保护的 `GET /metrics`、`GET /internal/monitoring/v2/descriptor` 与 `GET /internal/monitoring/v2/snapshot`；
- `/api/control-management/v1/runtimes`、`/workspaces`、`/git-connections` 与 `/repository-bindings` Human 管理读取 API，以及受重鉴权保护的 Repository 创建 API；
- Source Owner 自持的前端 Module Descriptor 与不可变静态制品。

Control 只保存 Runtime、Workspace、Owner、Fencing 和命令等编码域元数据，不读取 Workspace Volume 或用户代码，不持有 Docker Socket/宿主机权限，也不运行 Goose Agent 推理。本地和生产运行都使用独立 PostgreSQL 数据库。

Tenant 只从 Praxis Identity 验证后的 Human Principal 派生。管理 API 不接受请求自报 Tenant/User、Cookie 或 Console HMAC，且返回值物理省略 Runtime 内部 Endpoint、Owner Key、Secret、Token、Prompt、代码和工具输出。Console 只加载模块和通过精确 Audience Fetch Broker 转发浏览器请求，不拥有 Control DTO、页面或授权事实。

当前 Go 入口已经接入 Node 注册/Heartbeat、Local Docker/Kubernetes/Remote Docker Driver、Workspace、Repository Binding、Runtime Bootstrap、Direct/Relay Connection、Snapshot/Artifact 和 Tool Policy；未完成的能力必须保持安全地不可用，不恢复旧 HMAC、静态 Service Token 或跨仓源码依赖。旧 Rust/SQLite Control 已物理删除，Go Binary 是仓库唯一服务实现和部署入口。

## Go Control 当前状态

- Runtime 以 `tenant_id + user_id` 唯一分配。同一用户的 Workspace 共用一个 Runtime 和持久卷，各自使用 `/workspaces/{workspace_id}`。首次创建绑定执行配置，后续不同配置的请求收到 `409 runtime_profile_conflict`。
- SQLite、PostgreSQL、MySQL、TiDB 共用同一套 typed SQL binding；开发与部署只接受独立 PostgreSQL 数据库，唯一 Go Module 位于 `backend/`，不使用 `go.work`、`replace`、vendor 或跨仓源码依赖。
- Runtime/Workspace 管理读取要求显式 Tenant-wide `code.control_resources.read` Data Scope；Git Connection/Repository Binding 管理读取要求显式 Tenant-wide `code.repositories.read` Data Scope。Tenant 只从已验证 Human Principal 派生，请求自报 Tenant/User Header、`tenant_id` Query、重复 Query 或未声明 Query 都会被拒绝。Repository 列表 DTO 只包含 Provider、Origin、仓库范围、访问模式、状态、Revision 和时间，不包含 Tenant、Credential Secret/Grant ID 或凭据值。
- 返回值不包含 Runtime 内部 Endpoint、Owner Key、Secret、Token、Prompt、代码或工具输出。管理 API 通过正式 `praxis-protocol/go/v9/managementhttp` 包执行唯一 Bearer、精确 Origin/Preflight、无 Cookie Credential、严格 JSON 和字段语义边界；Control 自己负责 Identity 验签/在线重鉴权、Tenant-wide Data Scope、数据库共享限流、幂等收据和低敏 Security Event。SQLite 集成测试及四方言 Query Contract 覆盖跨 Tenant、分页和敏感列缺失。
- Control 通过正式 `domainry-monitoring-sdk v0.2.10` 发布强类型 Source Owner Observation。Descriptor/Tenant Snapshot 只接受 Audience=`praxis-control`、Caller=`praxis-monitoring`、Exact Grant=`monitoring.snapshot/read` 的短期 Workload Service Principal；安装级 `/metrics` 只接受 Caller=`praxis-prometheus-scraper`、Exact Grant=`monitoring.metrics/read`，两个 Caller 不能交叉访问。请求自报 Tenant/User、Browser Cookie/Origin、Forwarded Header 和歧义 Authorization 全部 fail closed。
- Tenant Snapshot 只读取 Principal Tenant 的 Runtime Provision/Stop/Remove Queue、Placement、已绑定 Node Freshness、Driver Reconciler Dependency 和 Provision/Recovery SLO；安装级 Metrics 使用独立无 Tenant 谓词的安全聚合，只发布全安装的 Runtime/Queue/Dependency/SLO 数值，不返回 Tenant/User/Runtime/Node/Workspace 标识、Endpoint、错误正文或任何凭据。五分钟命令窗口同时使用下界和观察时刻上界，未来事实不能污染当前指标。Tenant Runtime Limit 尚无权威配置，因此明确发布 `not_configured`，不拿当前 Runtime 数伪造 Limit/Headroom；非 Remote Driver 没有 Durable Command Queue 时也发布 `not_configured`，不伪造零积压或成功 SLO。
- Node Heartbeat 完成 Runtime Command 时使用已解析 Assignment 中的 Tenant，并在 SQL 更新中同时匹配 `tenant_id + runtime_id + owner_key + node_id + fencing_revision + command_type`。这避免同一 Node 上两个租户碰巧使用相同 Runtime/Owner/Fencing 标识时互相完成命令。
- Human Identity 客户端只用每次请求的用户 Bearer Token完成 Principal 解析与授权，不读取长期 Identity Service Token，并在发现相关长期 Token 环境变量时拒绝启动。已发布 Identity SDK 还不支持动态 Token Provider，因此 Control Workload Service Principal、Permission Reconcile、Runtime Bootstrap 和连接票据继续保持未接线，不能退回静态 Token。
- `frontend/` 已提供 Source Owner 自持的 Resources、Repositories、Infrastructure Status、Environments、Session Locator 与 Tool Policy 六个路由。Infrastructure Status 从当前 Tenant Runtime 出发，仅展示生命周期、封闭 Node 心跳状态和连接路径就绪度，不列出全局 Node，也不返回 Node ID、公钥、Endpoint、容量、路由或 Ticket；Relay 只表达按需加密路径是否具备建立条件，不伪装成 Runtime 应用健康。Repositories 使用 Connections/Bindings 单一工作面、服务端筛选/排序/分页、创建 Modal、详情 Sheet、桌面表格与窄屏紧凑列表；创建 Connection 只接收 `praxis-secret` 的不透明 Secret/Grant 引用，成功响应与后续列表永不回显引用，公开仓库则禁止携带引用。Environments 使用 My Environments/Blueprint Catalog 单一工作面；Blueprint 是不可变、非敏感的 Repository/Profile/Disk/Agent 配置版本，Environment 只固定当前用户和精确 Blueprint Version，绝不承载 Secret、Token、任意环境变量、Runtime 或 Node 状态。Session Locator 只在 Runtime 成功接受 Prompt/Steer 后记录 Tenant 内的 Session/Workspace/User 与首末观测时间；它不保存或返回 Prompt、摘要、消息、Run、Tool I/O、日志、Trace、Token、Secret、Runtime Endpoint 或 Node 拓扑。浏览器只通过 Console Fetch Broker 请求 `praxis-control` Audience，不读取 Bearer、不提交 Tenant/Owner，也不提供显示 Token、任意 URL 测试、代码浏览或 Runtime Endpoint 入口。`en-US`、`zh-CN`、`ja-JP` 分别维护；`0.5.0` 构建制品由 Go Embed 固定并在初始化时核对 Descriptor、Route、Capability、Audience、Digest 与 SRI。同一个 HTTP Router 发布管理 API 和不可变前端制品，不增加第二端口；生产签名目录、统一 Edge 与浏览器验收仍是上线门槛。
- 前端响应解析采用精确字段白名单；若后端意外返回 `tenant_id`、Owner Key、内部 Endpoint、Runtime Token、Secret 或 Tool Output，整份响应会 fail closed。生产依赖经 npm 官方 Registry Audit 为 0；Go 依赖已提升到修复版 OpenTelemetry、`x/net` 与 gRPC，`govulncheck` 可达漏洞为 0。


## 仓库发现和重新同步

快速接入先通过 `POST /api/control-management/v1/git-repositories/discover` 验证 PAT。保存后，重新同步通过 `POST /api/control-management/v1/git-repositories/sync` 提交连接 ID、版本和页码。Control 从当前租户的活动连接读取平台和上游地址，使用绑定到该地址的 `git_discovery` 授权从 Secret 获取 PAT。浏览器不会收到已保存的 PAT。每个仓库绑定仍单独签发供 Git Broker 取用的 `git_repository` 授权。

Control 的服务身份需具备面向 `praxis-secret` 的 `secret_value.use`，并配置 `PRAXIS_SECRET_ENDPOINT`。本地 Compose 通过 `PRAXIS_CONTROL_DEVELOPMENT_SECRET_HOST=secret` 指定开发服务。外部 Git 仓库发现只允许公网 HTTPS 443，不跟随跳转。
