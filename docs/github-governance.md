# Praxis 企业版 GitHub 仓库治理设计

提案 · 2026-12-16 · 适用于 GitHub.com 组织仓库。本文描述目标设计，未修改线上权限或创建 GitHub 应用。

## 1. 产品决策

让管理员在 Praxis 回答四个问题。谁能读这个仓库？谁能推哪些分支？这次代码变更必须由谁批准？谁能把这个版本合进目标分支？

建议采用 **Praxis 管策略与流程，GitHub 执行原生权限和分支限制，Git Broker 执行受管工作区的实时授权**。开发者从自己的电脑、GitHub 网页、API 或其他自动化入口操作时，同样要受到 GitHub 原生规则约束。Praxis 内的 AI 还要接受发起人权限、任务授权和运行环境限制。

首批适用范围为 GitHub.com 组织下的私有仓库。公开仓库不能保证禁止读取，企业内部可见仓库要计入企业成员可见范围。个人仓库、GitHub Enterprise Server、其他 Git 平台分别核对能力后再开放强管控。每个仓库分别显示已接入、权限受管、分支受保护、合并受控和最近核验时间，不能只亮一个绿色的“已连接”。

**建议默认策略**是对新接入仓库只做盘点，不自动给任何 Praxis 成员或 AI 开通权限。先预览已有权限与规则，经管理员确认再接管。默认分支和 release 分支禁止直推、强推、删除，必须走 PR。AI 只能向获准的任务分支提交并发起 PR。人类负责审批，合并由独立应用执行。

### 一个完整例子

以示例仓库 `acme/payments` 为例，默认分支取自 GitHub。支付组拥有开发权限，测试组只读。涉及 `auth/**` 的变更需要支付负责人和安全组各一名不同成员同意。

1. 管理员在 Praxis 安装组织应用，选择仓库并预览。系统提示已有外部协作者、一个能绕过保护的机器人、组织默认写权限。未解决前显示“仍有外部写权限”，该仓库不能标记为完全受控。
2. 测试组小林申请两小时写权限，填写原因。仓库负责人和授权管理员分别同意，Praxis 写入 GitHub，回读实际权限后通知生效。小林已有的其他团队权限不会被误删。
3. 小林委托 AI 改支付鉴权。AI 在受管工作区改代码，只能发布到本任务的分支。PR 展示小林、执行代理、任务、变更文件、检查结果与目标分支。
4. 小林、AI、代理使用的 Bot 和合并服务不能给这一变更投有效同意票。支付负责人和安全组分别审核相同版本。若 AI 再推送提交，旧审批留档，当前版本重新审核。
5. CI、代码所有者审查和 Praxis 审批全部满足后，合并服务复核并执行。GitHub 直接合并同一 PR 仍受限制。Praxis 记录合并提交、执行主体、审批人和证据。到期撤销临时写入并核验剩余来源。

## 2. 当前代码和缺口

下列路径基于同级仓库当前工作区。已有逻辑可复用，但每一行的缺口都需要独立验收。

| 现有代码 | 已有能力 | 本次应改动 |
|---|---|---|
| [控制台仓库页](../frontend/src/RepositoryManagementPage.tsx) 与 [环境向导](../frontend/src/BlueprintPicker.tsx) | Git 连接、仓库绑定、同步、选择仓库创建环境 | 默认进入仓库清单，环境创建降为行操作。审批和策略独立于连接表单 |
| [OAuth 弹窗](../../praxis-console/frontend/src/modules/github.ts) 与 [Secret 兑换](../../praxis-secret/backend/internal/httpapi/secretvault/github.go) | OAuth App 申请 repo，回调为当前站点根路径，服务端兑换用户令牌 | 企业接管使用 GitHub App 安装。独立的用户关联流程只负责个人身份和代本人审查 |
| [管理路由](../backend/internal/httpapi/runtimecontrol/management.go) 与 [仓库模型](../backend/internal/domain/runtimecontrol/repository.go) | 三类能力分别控制看列表、管理连接和管理绑定。绑定带租户、路径、凭据引用、读写上限和版本 | 加稳定仓库 ID、主体、操作、范围、过期时间。管理连接权限不能隐含仓库内容权限 |
| [连接影响分析](../backend/internal/domain/runtimecontrol/git_lifecycle.go) 与 [管理写入](../backend/internal/runtimebindings/runtimecontrol/sql_repository_management.go) | 影响指纹、命令幂等、绑定修订 | 复用预览和提交时复核模式。GitHub 外部变更需要额外的执行与回读记录 |
| [工作区命令](../backend/internal/handlers/runtimecontrol/workspace_commands.go) | 直接指定绑定时检查有效性。从环境进入时还核验用户所属环境、蓝图与版本 | 两种入口、重启和恢复都要查同一份仓库授权，不能靠前端隐藏 |
| [仓库解析](../backend/internal/runtimebindings/runtimecontrol/sql_repository_resolution.go) 与 [授权条件](../backend/internal/domain/runtimecontrol/application_contracts.go) | 校验租户、所有者、实例、工作区、有效连接与绑定版本。push 需要读写 | 在此叠加用户、代理、任务的实时判定。当前没有分支或 PR 信息 |
| [运行时代理](../../praxis-code/crates/goose/src/runtime_git.rs)、[Broker 请求模型](../../praxis-git-broker/backend/internal/domain/gitbroker/model.go)、[转发](../../praxis-git-broker/backend/internal/handlers/gitbroker/proxy.go) | 运行时只有代理路径。Broker 解析 fetch/push、使用凭据并记录放行或拒绝 | 现有请求无法区分同一工作区内的人工与 AI 操作。放行记录也不能证明 GitHub 写入成功 |
| [工具审批](../backend/internal/domain/runtimecontrol/trusted_approval.go) 与 [决策记录](../backend/internal/runtimebindings/runtimecontrol/sql_approval_resolution.go) | 可信设备、摘要、版本、工作区、运行和工具请求 | 复用身份验证与防重放机制。新增仓库变更审批和 PR 审批对象，避免用一次命令确认代替代码审查 |
| [身份目录](../../praxis-identity/backend/internal/httpapi/identitymodule/organization_alias.go)、[二次验证](../../praxis-identity/backend/internal/httpapi/identitymodule/action_assurance.go) | 组织、成员、操作验证 | 增加 GitHub 账号关联和团队映射。审批资格来自当前成员状态与资源范围 |
| [管理写入清单](../../praxis-deploy/management-write-route-matrix.psv)、[边缘路由](../../praxis-deploy/edge/Caddyfile) | 受管写接口、服务契约和统一入口 | 新增管理写路由、应用回调、Webhook。同步更新模块描述、签名目录和发布校验 |

[Devin Enterprise](https://docs.devin.ai/enterprise/integrations/git-integrations.md) 将 Git 平台接入与分配仓库给组织分开，[角色权限](https://docs.devin.ai/enterprise/security-access/custom-roles.md) 也区分两者。本方案进一步要求回写 GitHub 权限、原生强制保护和受控合并。这些是 Praxis 的目标，不推断为 Devin 已有功能。

## 3. 管理员和开发者看到什么

保留「研发环境 → 代码仓库」入口，默认打开仓库清单。在顶栏显示“接入 GitHub”和“我的待办”。以下为目标页面，采用可分享的路由，浏览器前进、后退与刷新恢复筛选。服务端始终校验可见范围，通知链接不携带凭据或批准动作。

| 页面 | 信息和操作 |
|---|---|
| 仓库 | 组织/仓库、负责人、可见性、默认分支、授权团队、保护状态、未决 PR、最近核验。按风险筛选，批量分配模板。行内打开 GitHub、申请权限、创建环境 |
| 权限 | 按仓库看成员，按成员反查仓库。分列 Praxis 目标、GitHub 实际、授权来源、有效期、AI 可用范围。支持模拟移除、申请、变更和撤销 |
| 分支规则 | 选模板和分支模式，展示现有组织规则、仓库规则、经典保护、实际生效限制和例外。先看差异、影响的活跃 PR 和受影响人员再发布 |
| PR 与合并 | 列表按待我评审、AI 发起、CI 失败、可合并筛选。详情展示可信 diff、文件、提交、评论、审查、检查、阻塞原因和合并方法。支持评论、批准、要求修改、请求评审、合并 |
| 审批中心 | 权限申请、例外、规则变更和 PR 待办。按本人发起、待我处理、历史分类。PR 待办引用同一个 PR 审批记录，避免两处各投一次 |
| 集成与审计 | 应用和安装状态、授权范围、缺失权限、Webhook 延迟、重新同步、差异处置、审计导出。给出安装设置、GitHub 团队、分支规则、PR 和检查链接 |

**智能引导**随实际状态变化。未接入时呈现“安装 GitHub App”。已接入但无仓库时给出“调整安装范围”。团队无法匹配时给出候选和成员差异。权限仍来自上级团队时指向来源。合并被阻止时直接列出缺少的审查人、失败检查和跳转入口。自动识别默认分支、现有 CI、CODEOWNERS 和高风险目录，推荐策略。名称相似不能自动授予权限，模型建议不能投票或自动放宽规则。

## 4. GitHub 接入、应用权限与密钥

建议强管控部署使用三个不同的 GitHub App 身份。GitHub 规则识别的是 App 身份，同一 App 即使签发多个权限不同的令牌，也不能用它们区分谁可以越过更新限制。

| 身份 | 最小用途和权限方向 | 禁止事项 |
|---|---|---|
| Praxis Governance | 仓库 Administration 写、Metadata 读、组织 Members 读，检查与发布仓库规则、团队仓库角色。需要直接管理团队成员时单独申请 Members 写。原生组织规则另行申请对应组织权限 | 不下发到工作区，不参与常规合并，不给自身分支绕过权限 |
| Praxis Code | Contents 读写、Pull requests 读写和 Metadata 读。按仓库、操作降权。任务发布只给 Contents，PR 操作通过受限服务完成。人类审查通过本人关联的用户令牌提交 | 无管理权限、无受保护分支例外、无检查写入。禁止 Bot 代人批准或主动合并 |
| Praxis Merge | 受保护仓库 Contents 写、Pull requests 读、Checks 写和读取必要状态。发布专属检查，实际合并时才使用 Contents 写。只有这一 App 可以经 PR 更新受保护分支 | 不处理工作区 Git 请求，不开放通用代理，不绕过代码质量规则。高保障部署可再拆出独立检查 App |

各权限要按实际使用的 [团队接口](https://docs.github.com/en/rest/teams/teams#add-or-update-team-repository-permissions)、[规则接口](https://docs.github.com/en/rest/repos/rules)、[Checks](https://docs.github.com/en/rest/checks/runs) 与 [合并接口](https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request) 做能力探测。治理、检查和执行使用分开的工作负载身份。仅仅在同一进程中放三套私钥不能形成隔离。

### 管理员安装流程

1. 托管版由平台预注册各 App，企业管理员在 Praxis 逐项安装。私有部署提供 [GitHub App Manifest](https://docs.github.com/en/apps/creating-github-apps/setting-up-a-github-app/creating-a-github-app-from-a-manifest) 注册向导，自动填入名称、权限、回调和事件。也提供 [新建 GitHub App](https://github.com/settings/apps/new)、[管理应用](https://github.com/settings/apps)、[查看安装](https://github.com/settings/installations) 链接。普通开发者不配置密钥。
2. 从部署配置的可信外部 HTTPS 地址产生安装完成地址、个人授权回调和 Webhook 地址，分开显示和复制。例如 `/integrations/github/setup`、`/integrations/github/user/callback`、`/hooks/github/{appKey}`。这些是拟新增路由。GitHub.com 无法直接投递到开发机的 127.0.0.1。未验证回调可达性前只允许本地模拟或盘点。
3. 用一次性 state 绑定当前管理员、租户、应用和过期时间。回调后由服务端查询 GitHub 安装、组织 ID、选定仓库和真实权限，再关联租户。组织安装不能依靠浏览器传来的 ID 认领。默认一个站点上的一个组织只由一个 Praxis 租户管理。
4. [安装令牌](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app) 通常一小时过期。Secret 托管私钥与 Webhook 密钥，按安装、仓库、操作、调用服务和版本签发收窄的短期凭据。私钥不出 Secret，令牌不进浏览器、Node、运行时、日志或 URL。私钥轮换、安装暂停、卸载时立即阻止新签发并清理缓存。
5. 开发者按需关联 GitHub 账号，以站点和不可变用户 ID 对应 Praxis 成员。本人提交原生审查使用 [GitHub App 用户令牌](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app)，按用户和应用权限交集执行。未关联、被撤权或令牌失效时提示重新关联，不能退回 Bot 身份代签。

现有 OAuth App 的两个环境变量只能完成个人授权，不能据此宣布组织治理已经启用。[GitHub 两类应用对比](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps)

## 5. 权限模型和实际执行

### 5.1 谁能做什么

身份分成企业管理员、仓库负责人、团队负责人、开发者、审查人、安全审计员，以及绑定到发起人的执行代理。管理员角色提供管理资格，仓库和团队范围决定可以管理哪些对象。Praxis 管理员默认不获得所有仓库的内容访问权。GitHub 组织 Owner 的固有权限另列。

| 操作 | 建议 Praxis 授权 | GitHub 落地 | 需要注意 |
|---|---|---|---|
| 查看授权目录、申请 | 可发现或受邀 | 不自动授予 GitHub Read | 不暴露无权查看的私有仓库名、PR 标题或 diff |
| 克隆、拉取、索引 | 分开判断 read 和 index | Read 及以上 | 索引、附件和搜索也执行仓库过滤 |
| 开分支、推送、提 PR | contribute 加 ref 范围 | 通常 Write 加原生规则 | Write 还能执行额外操作，授权预览必须列明。仅需提变更时可用受管分支代发，不直接授予 Write |
| 审查与批准 | review 加适用审批组 | 按真实用户提交 GitHub Review | 能评论不等于可计入原生必需审查人数 |
| 申请合并或执行合并 | merge.request 和 merge.execute 分离 | 受控分支仅 Merge App 执行 | 请求人或批准人不因此获得 Admin |
| 授权、改规则、处置偏差 | access.manage、rules.publish 等独立能力 | Governance App 代管理面写入 | 放宽规则、扩大例外和新增 Admin 要双人复核和二次验证 |

建议默认把已有 GitHub Team 映射到 Praxis 部门或成员组。先导入并比较成员集合，再由管理员指定权威来源。若团队由外部 IdP 同步，Praxis 只管理团队对仓库的授权，成员变更跳转 IdP。需要由 Praxis 管成员时使用专用受管 Team，避免改动共享团队导致其他仓库一并提权。外部协作者用直授或邀请，区分待接受与已生效。个人例外须有理由、负责人和结束时间。

### 5.2 有效权限

* 权限按动作计算，不把 Read、Write、Review、Merge 和 Admin 简单排成一条线。先过滤租户、有效身份、启用仓库、未过期授权与匹配范围。可用授权取并集，再应用显式拒绝、分支保护、任务和审批约束。拒绝优先，默认不允许。规则冲突显示具体来源。
* 开发者在 Praxis 的有效访问取本地授权和已核验 GitHub 用户权限的交集。AI 再与发起人当前权限、受管应用权限、任务范围和工作区权限取交集。服务账号必须有独立归属和授权。代码变更代发能力单独授权，不能借安装令牌使只读成员获得写入。
* GitHub 原生权限来自组织基础权限、团队继承、直接授权、企业角色和特殊身份。GitHub 侧不能靠一条 Praxis 拒绝覆盖其他有效授权。[协作者接口](https://docs.github.com/en/rest/collaborators/collaborators) 返回最高角色，单独调用无法区分全部来源。需要分别读团队、成员、组织基线和直接授权。无法归因时标为“来源待核验”。
* 每次发布显示预期增减、外部残留、受影响的成员、运行中工作区和 PR。按“预览 → 批准 → 写入 → 回读 → 生效”执行。只维护明确接管的授权边，不覆盖外部管理员维护的规则。撤权时先拒绝 Praxis 新访问并停止相关任务，再收回外部权限。仍可通过其他来源访问则标为“外部仍可访问”，通知管理员。
* 授权到期由本地实时判断和后台回收共同执行。GitHub 外部写入有延迟，不能承诺瞬时撤回所有本地副本、已下载内容和在途请求。严格限时写入优先采用受管操作，不给用户添加需要事后撤销的长期 GitHub Write。

### 5.3 AI 和人员的执行边界

1. Control 在列举、读取、索引、创建环境、直接指定绑定、恢复工作区、续签和每次 Git 解析时调用统一判定。发现仓库和已有绑定不构成授权。Credential grant 是服务使用凭据的许可，不能替代终端用户授权。
2. 现有运行时代理共享工作区身份。首版将共享运行时内所有 Git 写入按 AI 的较严格边界处理。人工更高权限只允许经独立、可验证的用户会话发起。后续由 Control 签发绑定租户、发起人、代理、工作区、任务、仓库、具体 ref、动作、策略版本和短有效期的执行凭证。调用方自报的 actor 或提交作者无效。
3. 受管 AI 默认只允许从 Broker 拉取。需要发布时，由独立受信执行器接收本次提交或补丁，在隔离环境校验基线和产物，仅更新服务端分配的单一 `praxis/<task-id>` 分支，再发起 PR。运行时不拿通用写令牌。现有 Smart HTTP 只判断 fetch/push，未经改造不开放原始 AI push。不能依赖命令字符串、客户端传的分支名或本地 Git hook。
4. 发布要核验目标未移动、不可修改其他分支或标签、不能强推或删除。工作流、CODEOWNERS 和审批配置等敏感文件单独审批，首版拒绝代理自动改工作流。限制工作区直接访问外部 Git 写入口，禁止注入个人 PAT、SSH 凭据及具有更高权限的工具。受管外的个人设备只能依赖 GitHub 权限和规则，无法根据提交文本可靠区分人写还是 AI 写。
5. 撤销时终止后续模型与代码访问、暂停受影响工作区、撤销会话与工具授权、隔离工作目录和派生索引。紧急冻结先执行，恢复需审批。已有备份和工件按数据保留策略处置。

## 6. 分支保护和合并

### 6.1 两组独立规则

**质量规则**覆盖默认分支和受保护分支，要求 PR、必要审查人数、敏感目录 Code Owner、过期审查失效、最新推送由其他人批准、解决讨论、指定 CI 和 `Praxis / Approval` 必需检查。按仓库需要启用更新到最新基线、签名、线性历史。禁止强推和删除。禁止给 Merge App、AI、普通 Write、管理员角色设置这组规则的常规例外。CODEOWNERS 从目标分支读取，并保护该文件自身。

**更新者规则**只限制受保护 ref 的更新，只有独立 Merge App 获得该规则的 `pull_request` 例外。它不能直接推送，也不能绕过上面的质量规则。必要时另管创建受保护分支和标签。对新分支要预览匹配规则，明确哪些人可初始化。GitHub 的多条 [Rulesets 会叠加](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)，例外应限制在特定规则和 [仅经 PR 的模式](https://docs.github.com/en/rest/repos/rules#create-a-repository-ruleset)。

优先对一组仓库使用组织级规则，能力不足时对已接管仓库逐个创建仓库级规则。公共与私有仓库、套餐、组织策略和现有经典保护的可用能力不同。接入时先读已有规则、经典保护和有效限制，再在专用验证仓库测试。无法实现严格限制时只显示“审批可见”或“仅 GitHub 原生保护”，不承诺合并独占。禁止为了让测试通过而移除已有保护。

| 场景 | 执行结果 |
|---|---|
| 人工从命令行直推主分支、AI 从工作区直推 | 前者 GitHub 拒绝。后者先在 Praxis 拒绝，GitHub 再兜底 |
| 人工从 GitHub 网页或 API 尝试合并，即便审批已齐 | 严格模式下更新者规则阻止，需由 Praxis Merge App 执行 |
| 其他 Bot 发同名检查 | 必需检查绑定可信来源 App ID。来源无法固定时不得据此认定强制生效 |
| 组织 Owner 修改规则、卸载应用或加入例外 | 发现偏差后立即冻结 Praxis 合并并告警。拥有上级管理权的人仍能改规则，需在 GitHub 侧限制 Owner、管理角色、部署密钥和其他集成 |
| 仓库已启用 Merge Queue | 首版保留原队列，标记为待验证。支持后按 merge_group 的实际 SHA 重跑检查并验证队列执行身份。无法满足独占更新时不切为严格模式 |

### 6.2 审批对象和失效

**访问审批**绑定申请人、目标人或团队、仓库集合快照、权限差异、时限和策略版本。**策略审批**绑定变更前后摘要、影响范围和原生规则快照。**PR 审批**绑定站点、仓库 ID、PR 号、来源仓库、head SHA、目标分支、基线 SHA、变更文件摘要、策略版本和审批资格。三类审批共享待办、通知和事件记录，批准的业务效果分离。

建议模板如下，实际值由企业配置。

| 场景 | 审批和执行 |
|---|---|
| 只读申请 | 仓库负责人批准，允许按团队预授权 |
| 写入、跨组、外部协作者 | 负责人和授权管理员复核，强制到期。申请人和受益人不得自批 |
| 一般 PR | 独立人类审查人至少一名，CI 和 Praxis 检查通过后由有资格者触发合并 |
| 敏感目录或高风险仓库 | 负责人和安全组各一票，不允许同一人重复计票。高风险操作二次验证 |
| 放宽分支规则、豁免、提为 Admin | 两名独立管理员确认，记录原因、范围、时限、自动回收和事后复核。严禁永久通用绕过 |

在 Praxis 中点击“批准代码”时，以本人 GitHub 用户身份对指定 commit 提交 [原生 Review](https://docs.github.com/en/rest/pulls/reviews#create-a-review-for-a-pull-request)。回读 review ID、作者、状态和版本后才计入原生审查。访问和安全审批仅为内部票。原生 GitHub 审查可以同步展示，默认仅满足原生部分，是否计入内部票由模板明示。内部票与原生票可引用同一人的同一次操作，但不可把同一人算作两个独立审批人。PR 作者、最后推送者、AI 发起人和 Bot 不满足独立审批资格。

新提交、改目标、基线变化、撤销审查、审批人离组、规则变化或新的阻塞意见触发重算。严格模式对基线变化也要求重新确认。变更文件截断、不可读取或目录规则无法解析时转人工处理，不能视为低风险。多组要求需分别满足，不能只靠 GitHub 的审查数或 CODEOWNERS 代替。

### 6.3 合并时序

1. Webhook 或主动同步发现 PR，读取最新状态，创建或更新由指定 App 发布的检查。待审批为进行中，拒绝为失败，仅全部通过才成功。GitHub 可能把 [neutral 和 skipped 视为通过](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks)，不能用这两种状态表示未获批准。
2. 以仓库和 PR 为单位串行处理合并。执行前重读仓库权限、规则、安装、当前 head 和 base、审批资格、审查、CI、草稿、冲突和讨论。检查显示成功仍须重算，尤其同一 SHA 出现在不同 PR 或目标分支时。无法确认一律阻止。
3. 以合并服务身份调用 [合并 API](https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request)，明确传入已批准的 head SHA 和允许的合并方式。GitHub 的 sha 条件仅锁定 head，不能锁定 base。严格基线依赖 GitHub 最新基线检查或经验证的合并队列，本地锁不能消除外部并发。
4. 发生冲突、策略变化或审查失效则回到待评估。网络超时先查 PR 是否已合并及实际提交，禁止直接重复写入。以 GitHub 回读确认的 merged、merge commit 和执行者完成审计。若外部发生意外合并则立即告警，不自动回滚代码。

审批状态与外部执行状态分开存储。审批可处于待审、通过、拒绝、撤回、过期、失效。发布可处于待执行、执行中、待核验、已生效、部分失败、外部偏差。批准后写入失败时，界面明确显示“已批准，尚未生效”。

## 7. 实现架构

沿用已有服务，业务规则归 Control。新增 GitHub 适配层和后台执行任务。管理写入和合并执行用独立工作负载运行，可共用 Control 的代码和发布包，使用不同启动角色、服务凭据和网络许可。禁止浏览器调用后端通用 GitHub 代理。

```mermaid
flowchart LR
    U["开发者与管理员"] --> C["Console 仓库模块"]
    C --> P["Control 策略、审批、变更记录"]
    I["Identity 成员、组织、可信验证"] --> P
    P --> W["治理执行器"]
    P --> M["检查与合并执行器"]
    A["AI 任务工作区"] --> B["Git Broker 与受管发布"]
    B --> P
    W --> S["Secret 按用途签发"]
    M --> S
    B --> S
    W --> G["GitHub 权限、规则、PR"]
    M --> G
    B --> G
    U -->|"本机 Git 与 GitHub 网页"| G
    G -->|"签名事件"| H["Webhook 收件与对账"]
    H --> P
```

| 仓库 | 负责内容 |
|---|---|
| praxis-console / praxis-control/frontend | Console 提供导航、授权模块请求和可信二次验证。Control 前端持有仓库管理页面、PR 详情、权限预览和待办。工作台展示阻塞原因及返回审批链接 |
| praxis-identity | 维护身份、部门、团队成员资格、账号状态、角色、GitHub 用户关联。提供带版本的主体查询和变更通知，不直接持有 GitHub 管理凭据 |
| praxis-control | 在现有 domain、handlers、httpapi、runtimebindings 内增加仓库治理领域。持有目标策略、授权、审批、有效权限计算、PR 投影、执行命令和核验状态 |
| praxis-secret | 加密保存 App 私钥、Webhook 密钥及用户令牌。治理执行器和合并执行器通过不同 workload key 请求限定用途的凭据。禁止传入任意 GitHub URL 或任意安装 ID 获取令牌 |
| praxis-git-broker / praxis-code / praxis-node | Broker 实时查 Control，检查受管发布范围，补齐结果审计。Runtime 保留无上游凭据模式，Node 管隔离与撤权后的停用 |
| praxis-protocol / praxis-deploy | 扩展跨服务契约、身份授权、管理写入矩阵、回调和 Webhook 路由、Compose 与 Helm 配置、签名模块目录。使用已发布的依赖包 |
| praxis-monitoring | 聚合各服务审计与指标，按租户和可见范围查询，不承担授权裁决 |

**应用密钥按用途隔离**。执行器只能领取已授权且与本角色相符的命令，按命令 ID 读取冻结参数，禁止客户端传任意方法和请求体。Control 负责生成审批摘要，Merge 执行器再次校验批准对象、版本及 GitHub 事实。高保障环境将检查签发从合并执行中继续拆开，减少单个执行身份的权限。

### 7.1 GitHub 操作对照

路径中的 owner、repo、team slug 必须从已核验的稳定 ID 解析。调用前确认当前组织、安装、仓库归属一致，拒绝任意上游地址。以下列出关键操作，省略分页和条件请求。

| 业务操作 | GitHub 操作 | 成功证据 |
|---|---|---|
| 安装盘点 | GET /installation/repositories，GET /repos/{owner}/{repo} | 各 App 对同一仓库的可达性、权限和默认分支 |
| 团队授权 | PUT 或 DELETE /orgs/{org}/teams/{slug}/repos/{owner}/{repo} | 回读团队权限和受影响成员的实际角色。团队入组是另一项变更 |
| 协作者授权 | PUT 或 DELETE /repos/{owner}/{repo}/collaborators/{user} | 跟踪邀请、接受和实际权限。残留上级授权不能标为撤销成功 |
| 分支规则 | GET、POST 和 PUT 仓库 rulesets，读取 /repos/{owner}/{repo}/rules/branches/{branch} 与经典保护 | 策略 ID、来源、例外、应用范围和分支实际命中的规则。删除受管规则也按放宽处理 |
| 原生审批 | GET PR、files、reviews 和检查结果，POST /repos/{owner}/{repo}/pulls/{number}/reviews | 审查人身份、commit_id、review ID、当前有效状态 |
| 必需检查 | POST /repos/{owner}/{repo}/check-runs，PATCH 指定 check run | 校验来源应用、检查名、SHA 和外部关联 ID。检查是提交级信号，不能替代 PR 级裁决 |
| 合并 | PUT /repos/{owner}/{repo}/pulls/{number}/merge | 固定 sha，409 时重新核验，回读实际合并结果 |

接口依据见 [GitHub 协作者](https://docs.github.com/en/rest/collaborators/collaborators)、[仓库规则](https://docs.github.com/en/rest/repos/rules)、[检查](https://docs.github.com/en/rest/checks/runs) 和 [PR](https://docs.github.com/en/rest/pulls/pulls)。部署时固定受支持的 API 版本并做契约测试。

### 7.2 数据和不变量

下列是拟新增逻辑实体，不需要跨库 Join。各服务使用其现有存储和事务，开发验证使用单个固定本地库。GitHub 路径可变，资源主键采用站点加稳定 ID，所有业务查询都包含租户。

| 实体 | 关键字段与约束 |
|---|---|
| github_installation、managed_repository | site、app_id、installation_id、org_id、repo_id、路径、默认分支、可见性、能力、安装状态、核验时间。按组织建立唯一管理归属，仓库改名更新显示，跨组织转移冻结重审 |
| repository_binding | 引用 managed_repository，保留环境、工作区和 Broker 的绑定 ID。多个绑定共享同一仓库治理策略，绑定只能进一步缩小权限。不能用另一个连接、URL 别名或公开 Git 路径绕开受管仓库 |
| subject_link、team_mapping | 成员 ID、GitHub user_id、团队 ID、部门 ID、同步方向、成员版本、核验时间。账号冲突需人工处理 |
| repository_grant、observed_access | 主体、来源、仓库、动作、约束、起止时间、授予人、审批 ID、修订。目标与外部观察分表记录，直接和继承来源分开 |
| branch_policy、ruleset_mapping | 模板版本、分支范围、目录规则、检查来源、例外、外部规则 ID、目标摘要、实际摘要、核验状态 |
| pull_request、review_evidence | repo_id、PR 号、head/base、作者、代理任务、目标分支、文件摘要、CI、原生审查 ID、实际合并提交。缓存仅为展示 |
| approval_request、approval_step、vote | 业务类型、目标摘要、策略版本、审批人集合、人数、决定、原因、验证回执、到期。每人每版只计一次，旧记录不可就地改写 |
| operation、outbox、webhook_inbox、audit_event | 命令 ID、幂等键、前置版本、负载摘要、执行代次、外部请求 ID、投递 ID、核验结果、关联 ID。幂等键复用且内容不同返回冲突 |

**绑定版本**描述仓库定位和凭据引用。权限版本描述成员和规则。一次撤权不应要求所有环境重建蓝图，也不能等到下次重新建环境才生效。GitHub App 安装令牌轮换不改变仓库绑定身份。

### 7.3 拟新增接口

浏览器管理接口统一在 `/api/control-management/v1` 下，按现有 managementhttp 注册。以下为建议资源名。用户身份、租户和授权修订来自可信会话。写入携带幂等键和预期版本，高风险提交附二次验证回执，应用回调与 Webhook 使用独立身份验证。

| 操作 | 接口示例 | 服务端保证 |
|---|---|---|
| 接入 | POST /github/installations/start，POST /github/installations/{id}/sync | 一次性安装意图，回读安装归属与权限，返回同步任务 |
| 查询 | GET /repositories，GET /repositories/{id}/access，GET /repositories/{id}/rules | 授权过滤、分页、来源、差异、核验时间和实际能力 |
| 权限和规则 | POST /repositories/{id}/changes/preview，POST /repository-changes，GET /repository-changes/{id} | 冻结目标、影响摘要和策略版本。服务端决定是否需要审批，不能直接指定已批准 |
| 访问与待办 | POST /repository-access-requests，GET /repository-approvals，POST /repository-approvals/{id}/decisions | 逐次验证资格、回避、到期和版本。拒绝或撤回后不能执行 |
| PR | GET /repositories/{id}/pulls/{number}，POST …/reviews，POST …/merge | 真实用户审查和独立合并身份，固定已审提交。重复提交返回原命令 |
| 偏差与审计 | GET /repository-drift，POST /repository-drift/{id}/resolve，GET /repository-audit | 重新应用、接纳外部变更或冻结。接纳放宽权限必须重新审批 |
| 内部 | 扩展 RepositoryResolution，新增受管发布与凭据签发契约 | 限定服务身份、受众和授权范围。返回精确动作、有效权限和原因，管理端不返回令牌 |

操作响应区分无权限、待审批、版本冲突、配置不支持和上游暂不可用。异步写入返回操作 ID，前端跟踪核验。对未授权用户隐藏私有资源是否存在。只有允许重新执行的失败可重试。

## 8. 一致性、故障与审计

**写入事务**由 Control 负责。在 Control 的同一事务记录目标状态、审批证据、命令和 outbox。执行器按仓库或组织串行领取，写之前回读外部现状并比对预览指纹。新授权前先确认分支保护已生效。撤权先在 Praxis 拒绝。多仓库逐项提交、回读、重试，不宣称跨 GitHub 原子事务。GitHub 操作超时时查询现状，避免重复邀请、评论和合并。补偿动作只针对本系统创建的对象，不能用整份旧快照覆盖外部变更。

**事件处理**采用持久化收件箱。入口验签原始请求体，校验应用、安装和租户关联。按应用与投递 ID 去重，持久化成功后快速返回，异步更新。监听安装、安装范围、仓库改名和转移、成员、团队、权限、规则、PR、审查、检查和推送事件。具体事件以应用权限和部署探测为准。按对象合并重复事件，乱序只触发重新读取，不用旧快照覆盖新状态。对自身发布的检查避免循环。遵循 [GitHub Webhook 指南](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks)。

**对账频率**建议高风险活跃仓库每 5 分钟增量复核，每日全量核验，关键操作同步复核。按安装分配 API 预算，分页、条件请求、退避、限流并展示数据时效。丢事件、安装卸载、签名异常、权限不足、无法确认关键条件时暂停高风险放行。只读展示可以使用带时间标记的快照。对已批准的外部变更必须重新生成策略版本。

**审计证据**覆盖实际操作者、授权发起人、受益人、执行应用、AI 任务和工作区、资源、授权来源、前后版本、审批人、时间、原因、GitHub 请求 ID、PR、提交和最终结果。区分“准许执行”“已发送”“GitHub 已确认”。保留不可覆盖的审计记录，按企业要求设置留存和导出权限。日志不保存凭据、完整代码、完整 webhook 负载或含秘密的回调。告警包括未授权合并、规则削弱、撤权残留、安装异常、长期待核验、审计写入失败和 API 限流。

## 9. 交付顺序和验收

| 阶段 | 交付 | 放行标准 |
|---|---|---|
| 0 · 能力验证 | 用独立测试组织、私有仓库、两名开发者和两名审核人验证应用权限、套餐、规则组合和回调 | 证明人工不能直推或直接合并，合并应用可以经 PR 更新但不能跳过 CI 和审查。失败则报告具体阻塞，不标强管控 |
| 1 · 接入与盘点 | 安装向导、账号关联、仓库和团队同步、权限来源、规则盘点、只读审计 | 同名仓库、改名、跨组织转移、重复事件、卸载、无权限成员和跨租户隔离验证通过。此阶段不写现有权限 |
| 2 · 试点仓库闭环 | 单仓库规则预览与发布、访问申请、团队角色、真人审查、指定 SHA 合并、工作区授权、AI 受管发布 | 从申请到合并跑通一条真实链路。已存在的直接绑定、环境入口和在用工作区均受控。先完成保护再开写入 |
| 3 · 企业推广 | 批量模板、外部协作者、限时授权、组织级规则、偏差处置、审计报表、受支持的合并队列 | 按组织逐步扩大。验证限流、丢事件、外部变更、服务重启、幂等与紧急冻结 |

关键验收用例如下。

- [ ] 管理连接的人没有默认代码读取权。用户甲看不到乙的私有仓库、PR、搜索摘要或工作区。
- [ ] 禁用成员、移出团队、临时授权到期后，创建、恢复、已有工作区 fetch/push、索引和受管发布都重新判定。上级授权残留被准确标识。
- [ ] 直接指定绑定、使用环境、重复绑定同仓库的结果一致。无权限者不能靠新增连接或复用旧工作区恢复访问。
- [ ] 人工经 GitHub 网页、命令行、API、其他 Bot 和 AI 均不能直推受保护分支。AI 无法更新其他任务分支、给自己投票或直接合并。
- [ ] 同一 SHA 两个 PR、审批中再次推送、调目标分支、审批人被移除、强制检查失败、同名异源检查均不能沿用过期结论。
- [ ] GitHub 侧撤销 Review、修改规则或增加例外能够反映到 Praxis。关键操作不依赖异步通知到达。
- [ ] GitHub 合并成功但响应丢失只记一次成功。重复投递和重复点击不多发授权。批量部分失败能定位到具体仓库。
- [ ] 应用卸载、凭据失效、限流、审批服务不可用时停止敏感操作。恢复后回读再执行。审计能从任务追到最终合并提交。

**停止与恢复**按仓库执行。先关闭新授权、代理写入和合并执行，保留 GitHub 已生效的保护。合并应用不可用时由企业预先指定的应急管理员按有时限的双人流程处理，事后核验和审计。关闭功能开关不得自动删除规则、扩大访问或恢复已撤销权限。

**部署前须核实**目标 GitHub 组织与套餐、已有团队和 IdP 权威来源、分支规则与队列、能否安装分离身份的应用、外部 HTTPS 入口和审计保留期。以上不阻碍方案评审，但决定哪些仓库能标为严格受控。本文未对真实组织执行安装、修改权限或合并。
