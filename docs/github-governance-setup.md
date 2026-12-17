# GitHub 治理试点配置与验收

代码入口为企业控制台的「研发环境 → 代码仓库 → GitHub 治理」。[设计](github-governance.md)描述完整目标。本文只说明当前实现和限制。

## 试点前检查

* 确定一个独立的测试组织、一个私有仓库、不同的发起人和两位审批管理员。只向试点仓库安装应用。个人账号没有组织团队。私有仓库须有支持规则集的套餐，读取规则返回 403 时不要启用写入。参见 [GitHub 规则集](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)。
* 在 GitHub 确认默认分支、CODEOWNERS、CI 的实际检查名称和检查发布者的 App ID，开启 squash merge。CI 必须产生 Check Run。仅有 commit status 的 CI 不能作为当前执行器的放行证据。先验证 Merge App 能发检查、能通过 PR 更新、不能直推，确认人类、Code App 都不能绕过规则。未通过时不要发布保护模板，避免锁住目标分支。
* 当前启用清单的租户对 github.com 实行白名单，未列出的路径也会拒绝。先核对该租户所有现有 GitHub 绑定、工作区和环境。已列出的仓库不能跨租户复用。关闭配置会移除运行时本地门禁，停用应保留清单并冻结仓库。

## 注册和安装

控制台管理员可在「GitHub 治理」首次接入页或「仓库概览 → GitHub App 接入向导」填写组织名和控制台根地址。个人账号留空组织名。默认只读盘点，只注册 Governance。要试点权限管理、发布和合并，请切换为「管理权限与规则」，逐一打开三个[预填的注册页面](https://docs.github.com/en/apps/sharing-github-apps/registering-a-github-app-using-url-parameters)。已有只读应用请在 GitHub 编辑并重新批准所需权限。核对组织、回调、权限、事件，填写独立应用名并保存。向导只生成链接，安装和服务端配置仍由管理员完成。使用本地 HTTP 时不会预填 Webhook，需单独设置可达的 HTTPS 地址和密钥。

也可在 [GitHub Apps 设置](https://github.com/settings/apps) 选择 New GitHub App。组织所有者也可在组织 Settings → Developer settings → GitHub Apps 注册。分别注册下表应用。各自使用独立的私钥，安装时选择 Only select repositories。记录应用详情中的数字 App ID、安装设置页 URL 末尾的安装 ID。安装 ID、客户端 ID、应用 ID 是三个不同的值。

| 应用 | 仓库权限 | 其他配置 |
| --- | --- | --- |
| Governance | Metadata 读、Administration 写、Pull requests 读 | 团队试点还需组织 Members 读。配置 HTTPS Webhook URL 为控制台域名加 `/api/github/v1/webhook`，密钥至少 32 个随机字符。订阅 repository、member、team、repository_ruleset、pull_request、pull_request_review 等权限允许的事件。只盘点可先将 Administration 设为读 |
| Code | Metadata 读、Contents 写、Pull requests 写 | 使用其用户授权来提交真人审查。在 Callback URL 填实际控制台源站根地址，含末尾斜杠，例如 `http://127.0.0.1:31800/`。生成用户授权 Client secret。启用相同地址的 Webhook，仅接收默认安装通知。独立发布进程另需这款应用的私钥和 CodeBotID。通过 `GET /users/<应用 slug>[bot]` 读取机器人数字 ID |
| Merge | Metadata 读、Checks 写、Contents 写、Pull requests 读 | 记录应用机器人数字 ID，可从 `GET /users/<应用 slug>[bot]` 读取。仅允许这款应用作为更新者规则的 PR 例外。订阅 push 事件，使用同一 HTTPS Webhook 地址及独立的密钥 |

原 Git 连接对话框中的 OAuth App 用于发现与绑定仓库。治理审查用 GitHub App 用户授权和 PKCE，操作时核对 /user 的数字 ID。浏览器只传一次性代码和 verifier，令牌不落入审计表。参见 [GitHub App 用户授权](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app) 和 [安装令牌](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app)。

## 权限来源和撤权预览

进入「GitHub 治理 → 访问权限 → 查看权限来源」。需同时具备控制台连接管理权限、仓库 manage 授权和 GitHub 仓库管理员权限。按成员实时查询，显示 GitHub 实际角色、可核验的来源、关联的 Praxis 账号、配置清单、审批单、团队读取授权、拒绝和到期时间。允许的动作仅代表仓库层面的权限交集，发布、审批和合并还需核验任务、PR 和身份等条件。

组织仓库优先使用 GitHub [permissionSources](https://docs.github.com/en/graphql/reference/users#repositorycollaboratoredge)，并核对仓库、组织和成员数字 ID。接口未提供完整数据时显示「来源不完整」。权限允许时，最多在 10 秒内核验前 20 个仓库团队的成员关系，可能包含子团队。GitHub 限流或网络异常时可能没有可列出的来源。不能据此断言用户没有其他访问权。不要为了查询来源而向浏览器提供组织管理令牌。

移除预览逐条模拟删除单项 Praxis 读取授权，其他条件保持不变，不写入 GitHub。团队成员关系无法核实时隐藏预览。实际拉取代码时重新核验团队 ID、slug、仓库权限级别和当前成员关系。团队授权被移除或变更后，旧审批单不能继续提供读取权。独立授权仍按其自身条件判断。

## 任务身份和权限复核

同一租户内，Praxis 成员 ID 和 GitHub 用户数字 ID 必须一一对应。同一 GitHub 所有者不能分给不同租户。跨仓库复用应用时，角色、机器人 ID 以及安装所对应的应用和所有者必须一致。CodeBotID 和 MergeBotID 必须不同，不能配置为人员账号。清单中不一致的关联会导致加载失败。

Code 在创建提交和分支时申请 Contents 写令牌，创建 PR 时单独申请 Pull requests 写令牌。创建分支后、创建 PR 前再次核验工作区、基线和授权。Merge 写检查结果和实际合并也使用两张独立令牌，分别限定 Checks 写和 Contents 写。分离令牌不会隔离持有应用私钥的进程。参见 [GitHub Pull Requests API](https://docs.github.com/en/rest/pulls/pulls) 和 [Checks API](https://docs.github.com/en/rest/checks/runs)。

PR 页面从已验证发布记录显示发起人、代理、工作区和任务 ID。审查和合并需要唯一匹配的记录、Code 机器人身份、两端仓库 ID、分支和提交。发起人不能参与自己的审批与合并。代理必须仍在允许名单内，发起人仍须有配置中的 read 和 publish 授权及 GitHub 读写权限。五分钟是发布请求的有效期，已发布 PR 的复核独立执行。中途撤权可能留下未合并的任务分支，系统不会自动删除分支或重发请求。

合并预检展示最多 20 个文件，优先列出敏感变更和重命名前后的路径。完整差异通过 PR 的 Files changed 查看。服务端核验全部变更文件，列表不完整时拒绝操作。

## 开发者自助申请

按仓库开启 `SelfServiceRead`，默认关闭。成员先完成本人账号关联。已具备 GitHub 读取权和控制台仓库读取权限的开发者，可在「GitHub 治理」选仓库、说明原因，申请本人工作区只读权限。此操作不邀请新协作者，不增加 GitHub 原生权限。仅有申请资格时看不到 PR、其他成员、规则及审批记录。

申请人可以撤回。另一位同时具备控制台连接管理权限、Praxis manage 授权和 GitHub 仓库管理权的管理员，在「审批」查看原因并批准或拒绝。申请一小时内有效。批准后读取权截至申请时起 24 小时，仍受明确拒绝、冻结和实时 GitHub 权限限制。身份、权限或成员快照发生变化时需重新申请。

如果发布成功检查后再次核验未通过，且尚未提交合并请求，Praxis 会尝试将该次检查的结论改成 failure。审计保存检查 ID 和更新结果。若显示「撤销未确认」，请从审计链接到 GitHub 查看实际结果。提交合并请求后发生超时则只回读合并状态，不盲目重发或改写检查。检查通过不能证明已合并。

## 审计追踪和导出

管理员在每个仓库的 `Auditors` 中按 Praxis 用户 ID 授权，默认关闭。查看和导出均要求租户全范围连接管理权限及本仓库审计授权。控制台进入仓库页还需仓库读取权限。授权包括当前所有者下同仓库历史版本的记录。

在「GitHub 治理 → 审计」输入 AI 任务 ID 或 `#123` 形式的 PR 编号，留空查询全部。每页最多 100 条。导出会按当前已提交的筛选重新获取全部匹配页，生成 JSON。中途失败时不下载部分结果。导出包含申请理由及人员标识，请按企业要求保存，勿在理由中填写密钥。

通过事件 ID 和关联 ID 核对开始及结果，通过 PR 编号追溯任务、工作区、代理、审批人和合并提交。记录仅覆盖 Praxis 写入的事件，尚未对接 GitHub 组织审计日志，不能据此证明站外没有其他操作。导出使用浏览器内存，超大记录集需按任务或 PR 分批查询。

## 敏感变更和合并预检

在模板或仓库独立策略中设置 `SensitivePaths`。支持仓库根目录相对文件名（如 `infra/key.yml`）、目录及所有子目录（如 `auth/**`），用 `**` 覆盖全仓库。按 Git 路径区分大小写，检查删除文件和重命名前后两条路径。其他通配符不受支持。未填写时执行普通审批。工作流、CODEOWNERS 和 Praxis 审批配置仍由现有硬限制拦截。

每个使用敏感策略的仓库分别指定负责人和安全审核人。可使用静态 Praxis 用户 ID 名单 `OwnerReviewers`、`SecurityReviewers`。组织仓库也可用 `"OwnerTeam":{"ID":44,"Slug":"owners"}` 替换负责人名单，用 `"SecurityTeam":{"ID":45,"Slug":"security"}` 替换安全名单。同一角色只能选一种来源，两个角色可分别使用团队和静态名单。两个团队必须不同。变更配置时递增仓库策略版本。

启用团队前给治理 App 添加组织 Members 只读权限并确认安装已获得权限。Praxis 读取敏感 PR 时核对组织 ID、团队 ID 和 slug，再按数字 ID 分页获取[团队成员（含子团队）](https://docs.github.com/en/rest/teams/members#list-team-members)。团队用于筛选资格，不会写入成员权限，也无需将它加入可管理仓库授权的 Teams 列表。团队改名、ID 不符或成员读取失败会阻止操作。合格名单变化后，旧审批失效。

两组可重叠，至少要有两位不同的已关联用户。两人都要有 Praxis review 授权和当前 GitHub 写权限，使用本人 GitHub 身份提交审查。负责人和安全审核人各一票，仍须满足更高的模板审批数。负责人名单不能替代 GitHub 原生 CODEOWNERS。变更策略或名单后重新审查。

「Pull Requests → 检查合并条件」会显示敏感 PR 各角色的候选人数，排除作者、AI 任务发起人和当前合并操作人。管理员可跳转到团队成员页。审计中的敏感合并记录分别链接到两位审核人的 GitHub 审查，导出包含 Praxis 用户 ID、GitHub 用户 ID、审查 ID 和团队 ID（静态名单为 0）。

预检会核对当前提交、目标基线、不同身份的有效审批、待修改请求和必需 CI。通过预检后才显示合并操作，合并执行前仍会重新读取。GitHub 原生保护继续检查 CODEOWNERS、最后推送者和讨论解决情况。预检不代表已完成原生合并授权。

## 规则来源和分支核验

「分支保护」列出仓库规则和上级规则，并链接至对应设置。Praxis 对照[默认分支实际生效的规则](https://docs.github.com/en/rest/repos/rules#get-rules-for-a-branch)，逐项核实两组规则的数字 ID、来源、规则类型和参数。相同名称的组织规则不能代替仓库模板。其他组织规则仍由 GitHub 执行，变更会使之前的保护预览和审批证据失效。只核验默认分支实际生效结果，额外分支模式只对照配置。此处不写入组织规则。

GitHub 的[规则集详情](https://docs.github.com/en/rest/repos/rules#get-a-repository-ruleset)可能对只读访问隐藏例外名单。只盘点时省略 `VerifyBypass`，缺失名单会阻止放行。受管试点可在仓库配置中显式设置 `"VerifyBypass":true`，前提是治理 App 已有 Administration 写权限。仅当两组 Praxis 仓库规则缺失例外名单时，后端才为该仓库申请单独的 Administration 写权限安装令牌，通过 GET 重读对应规则。此核验不执行写操作。不要给 Code 和 Merge 添加管理权限。读取失败、名单仍不可见或生效规则不匹配时，禁止依赖该模板的操作。

模板限制更新、删除和强推，关闭上游同步例外，仅允许 squash 合并。发布前确认仓库开启 squash。若仓库未启用、无法核验、默认分支规则禁止 squash 或要求合并队列，停止模板发布和受管合并。当前不代替队列执行，也不自动关闭原队列。仅更新模板不会改写已有同名规则，遇到差异须由管理员核对。

## 修复被放宽的受管规则

在「GitHub 治理 → 仓库概览」点击「查看修复方案」，或进入「分支保护」。如果仅有规则缺失，可以申请重新创建。若原规则仍存在，只有 Praxis 曾创建并回读确认，同时仓库、规则集 ID、名称和原目标策略摘要均匹配时，才允许申请修复。仅凭同名或一次只读盘点不能证明归属。

1. 使用规则链接检查 GitHub 现状，核对变更清单。可恢复停用或仅评估的规则、补回缺失要求、移除额外例外、提高被调低的审批人数，以及恢复被关闭的审查要求。目标范围改变、组织继承规则、重复名称、例外名单不可见、增加了额外限制或现有审批要求更高时，保留冲突，禁止覆盖。
2. 点击「申请修复保护规则」，填写原因。由申请人以外的两位管理员分别核对差异、进行二次验证并批准。批量保护会跳过冲突，不代替单仓修复审批。
3. 批准和执行时复核预览指纹，写入前再次核对目标规则集。使用 [GitHub 仓库规则集更新接口](https://docs.github.com/en/rest/repos/rules#update-a-repository-ruleset) 提交需要恢复的字段。写入后核对规则详情及默认分支实际生效情况。发现冲突、请求超时或回读不能确认时，重新检查实际状态，避免重复提交。GitHub 管理员仍可能在最后一次读取和写入之间改变规则。多条规则的变更并非原子操作。
4. 检查审计中的创建回执、修复清单、审批和最终结果。定期巡检区分具体差异及读取失败，差异未变化时不重复追加记录。受管合并会在操作时检查实时保护状态。规则未核实期间停止合并，保留修复入口。

## 批量保护

在 `Templates` 定义具名模板，在 `Repositories` 中用 `Template` 指定仓库的目标模板。一个仓库只能选择一个模板或使用独立的 `Protection`，不能同时设置。分配模板是服务端配置，控制台不能自行降低仓库的审批门槛。模板变更时使用新名称并提高对应仓库的 Scope.Version。只盘点的仓库可以不声明保护模板。

进入「GitHub 治理 → 批量保护」，选择模板和仓库后预览。逐项展开查看新增规则、审批人数、分支、CI 来源和未关闭 PR 数量。成员和 PR 数量是整个仓库的统计，未按分支筛选。填写申请原因，只给核验通过且缺少规则的仓库提交。点击「查看审批」进入对应仓库，申请人之外两位有管理权限的人员独立确认后才会写入 GitHub。

每个仓库独立提交，部分失败不影响已提交仓库。当前页面的「重试未确认项」复用原幂等键、原因和预览指纹。关闭页面不会撤销已提交的请求，重新预览可查出待审项。已生效、冻结、同名冲突、待审批、权限不足或未核验的仓库均跳过。同名规则不自动覆盖，偏差应由管理员核查。

## 意外合并处置

Governance 应用需订阅 [pull_request 事件](https://docs.github.com/en/webhooks/webhook-events-and-payloads#pull_request)。配置保护策略的仓库收到默认分支已合并的签名通知后，Control 核对仓库、执行机器人、PR、来源提交、目标分支和已通过二次验证的合并命令，并比对最终合并 SHA。通知比接口结果更早到达时，先记录 `merge-pending`，按命令 ID 等待结果。仅匹配且回读成功的结果标记为 `merge-confirmed`。

无法匹配时记录 `external-merge`，冻结新的受管访问和合并，并输出服务端错误日志。在「GitHub 治理」选择该仓库，可直接打开 PR 和合并提交。核对执行人、分支规则、GitHub App 安装及审计链，必要时在 GitHub 侧收紧访问，再申请双人审批解冻。后续新事件会令旧解冻申请失效。重复投递同一 PR 和合并 SHA 不会再次冻结。

冻结不会回滚已合并代码，也无法取消已经发出的请求。未收到回调时请在应用的 Recent Deliveries 中检查投递状态并重新投递。

## 安装暂停、卸载与仓库移除

三款应用分别在 General 中启用 Webhook，指向同一 HTTPS 入口。GitHub Apps 默认接收 [installation](https://docs.github.com/en/webhooks/webhook-events-and-payloads#installation) 与 [installation_repositories](https://docs.github.com/en/webhooks/webhook-events-and-payloads#installation_repositories) 事件，不需要手动勾选。Code 应用没有额外的事件订阅。每个应用使用独立密钥文件，Code 对应 `Code.WebhookSecretFile`。

* 应用被暂停或卸载时冻结该安装下的受管仓库。明确移除仓库时仅冻结移除列表中的仓库。从全部仓库收缩至指定仓库时，GitHub 可能返回空移除列表。此时该安装下的受管仓库全部进入待核验状态。
* 在「GitHub 治理」选择仓库，查看应用、安装 ID 和原因。通过安装设置链接恢复访问。应用卸载后请重新安装，更新配置中的安装 ID 和版本，再重新加载 Control。历史告警保留原安装 ID。
* 恢复通知不会自动解冻。解冻申请和每次批准都需重新核验受影响的安装及仓库范围。若 Code 受影响，Control 还需要能使用 Code 应用为该仓库签发仅含 Contents 读权限的令牌。无法核验时保持冻结。恢复后需两位独立管理员批准。核验安装存在及可读范围不保证每个写权限可用，具体操作仍按需申请权限。
* 验收时使用同一安装下的两个独立测试仓库，分别测试单仓移除、暂停、恢复、重复投递及审批期间再次失去权限。核查仓库状态、安装链接与审计记录。

## 直接推送和强制更新

在 Merge 应用的 Permissions & events 中勾选 [Push](https://docs.github.com/en/webhooks/webhook-events-and-payloads#push)。在 General 中启用 Webhook，使用与 Governance 相同的 HTTPS 地址，分别生成至少 32 个随机字符的密钥。将两个密钥各自存到 `Admin.WebhookSecretFile` 和 `Merge.WebhookSecretFile` 指向的文件。配置保护策略时两条路径均必填，不能共用应用私钥。检查两个应用的 Recent Deliveries，确认事件送达。仅填写文件路径不能证明订阅生效。

收到涉及当前或已核准默认分支的签名推送后，Control 会检查发送者数字 ID、更新前后的提交及合并执行记录。直接推送、强制推送、分支创建或删除及无法匹配的推送会冻结仓库。即使分支在下一轮检查前被改回原状，已经记录的冻结仍须双人审批才能解除。正常合并的推送可能先于 GitHub 返回结果，系统等待对应命令的回读结果，最终提交不符时冻结。界面显示最近一次异常，审计中可查看各次更新的先后顺序和前后提交。推送者身份来自 GitHub 事件的 sender，提交作者字段不参与判权。

## 接入默认分支核对

配置保护策略的仓库必须提供 `InitialHead`。请由管理员核实初始分支及提交内容，避免把未经批准的提交设为起点。用以下只读命令获取候选值，替换示例仓库名后执行。

```sh
repository=OWNER/REPO
branch=$(gh api "repos/$repository" --jq .default_branch) &&
gh api "repos/$repository/git/ref/heads/$branch" --jq '{Branch:(.ref|ltrimstr("refs/heads/")),SHA:.object.sha}'
```

将输出对象填入仓库的 `InitialHead`。分支名不要带 `refs/heads/`，SHA 使用完整的 40 位小写十六进制值。仅盘点且没有保护策略时可以省略。每个仓库用 Merge 应用单独签发仅含 Contents 读权限的安装令牌，读取 [Git 引用](https://docs.github.com/en/rest/git/refs#get-a-reference) 和 [提交父节点](https://docs.github.com/en/rest/git/commits#get-a-commit)。无需向 Governance 应用开放源码读取。

Control 启动并约每分钟核对一次，实际间隔受仓库数量和 GitHub 响应时间影响。核对发现默认分支改名、提交与预期不符或无法确认时冻结新的受管操作。在治理页面比较预期和实际提交，核查来源及规则。恢复读取后需要申请解冻。解冻时两名审批人都要确认将被接受的分支和提交，投票期间提交变化需重新申请。已有可信记录后，重启或修改配置版本不会替换该记录。

Praxis 合并前会核验当前引用，合并后检查 squash 提交是否只有一个父提交且等于批准的基线。已确认的合并才会推进可信位置。漏投的合并和直接推送若改变默认分支位置，可以通过定期核对发现。若推送通知全部漏投，单凭分支位置无法确定操作人和 PR，也无法发现两次检查之间变更后又完全恢复的操作。其他分支仍依赖 GitHub 规则保护。

## 关联 GitHub 账号

1. 管理员在同一租户内统一配置 GitHub App 的 `ReviewApp.ClientID`、`ClientSecretFile` 和 `Callback`。回调地址填写控制台根地址，包含结尾的 `/`。密钥文件仅供 Control 读取。
2. 每个仓库的 `Accounts` 列出允许关联的成员。例如 `"developer":0` 允许首次授权时从 GitHub 获取 ID，`"developer":804` 限定为 ID 804。两种配置都需要本人验证。仓库动作另由 `Grants` 和 GitHub 实际权限共同决定。请先核对已有授权，关联成功后符合条件的授权立即生效。
3. 成员进入「研发环境 → 代码仓库 → GitHub 治理」，即使仓库列表为空，也可点击「关联 GitHub 账号」。在弹窗中授权，返回后核对用户名和数字 ID，再输入 Praxis 六位验证码并确认。Control 通过 GitHub 的 `/user` 接口核对身份，不保存用户访问令牌。若没有入口，请检查控制台仓库读取权限、成员名单和应用配置。
4. 点击「解除关联」并完成验证后，新的受管访问停止。解绑保留账号配对记录，同租户内只能重新关联原数字 ID。解绑不会删除已拉取的副本或撤销 GitHub 原有权限。若要立即收回临时协作者权限，请另行撤销授权并核对 GitHub 回读结果。

## 配置示例

以下为示例值。用 `gh api repos/OWNER/REPO --jq '[.id,.owner.id,.full_name]'` 查仓库身份，使用 `gh api users/LOGIN --jq .id` 核对成员。Accounts 的键为 Praxis 用户 ID。每人每个动作单独配置，拒绝优先。所有 Scope 必须完全一致。更改身份、授权或规则后递增 Version。变更前需先收回未到期的外部团队授权，再更换配置，避免旧版本的回收任务找不到对应记录。

把以下内容保存到部署专用的私有目录中的 `registry.json`。私钥和 client secret 各放在独立的只读文件里。不要提交真实配置。保持 Frozen 为 true 可以先做盘点。文件级冻结需要修改文件并重启才能解除。控制台操作产生的冻结只能通过双人审批解除。

```json
{
 "Templates":{
   "standard-v1":{"Reviews":1,"SensitivePaths":["auth/**","infra/key.yml"],"Branches":["release/*"],"CI":[{"context":"build","integration_id":601}],"Linear":true}
 },
 "Repositories":[
  {
    "Scope": {"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},
    "FullName":"example/pilot",
    "InitialHead":{"Branch":"main","SHA":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"},
    "Frozen":true,
    "SelfServiceRead":true,
    "Auditors":{"admin-a":true},
    "Admin":{"AppID":301,"InstallationID":401,"KeyFile":"/run/secrets/praxis-github/admin.pem","WebhookSecretFile":"/run/secrets/praxis-github/webhook"},
    "Merge":{"AppID":302,"InstallationID":402,"KeyFile":"/run/secrets/praxis-github/merge.pem","WebhookSecretFile":"/run/secrets/praxis-github/merge-webhook"},
    "VerifyBypass":true,
    "MergeAppID":302,
    "MergeBotID":502,
    "CodeBotID":503,
    "Code":{"AppID":303,"InstallationID":403,"KeyFile":"/run/secrets/praxis-github/code.pem","WebhookSecretFile":"/run/secrets/praxis-github/code-webhook"},
    "ReviewApp":{"ClientID":"Iv1.example","ClientSecretFile":"/run/secrets/praxis-github/review-secret","Callback":"http://127.0.0.1:31800/"},
    "Template":"standard-v1",
    "OwnerReviewers":["reviewer"],
    "SecurityReviewers":["security"],
    "Teams":{"701":"pilot-devs"},
    "Accounts":{"admin-a":801,"admin-b":802,"admin-c":803,"developer":804,"reviewer":805,"security":806},
    "Grants":[
      {"Scope":{"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},"User":"admin-a","Action":"manage"},
      {"Scope":{"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},"User":"admin-b","Action":"manage"},
      {"Scope":{"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},"User":"admin-c","Action":"manage"},
      {"Scope":{"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},"User":"developer","Action":"read"},
      {"Scope":{"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},"User":"developer","Action":"publish"},
      {"Scope":{"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},"User":"reviewer","Action":"review"},
      {"Scope":{"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},"User":"security","Action":"review"},
      {"Scope":{"Tenant":"tenant-default","Host":"github.com","OwnerID":101,"RepoID":202,"Version":1},"User":"admin-a","Action":"merge"}
    ]
  }
 ]
}
```

* 开发环境可设置 `PRAXIS_CONTROL_DEVELOPMENT=true`、`DATABASE_DRIVER=sqlite` 和 `PRAXIS_CONTROL_SQLITE_PATH` 为单一绝对路径，保持 DATABASE_DSN 与 APP_DB_PATH 为空。不得指向另一个服务的数据文件。
* 本机进程读取 `PRAXIS_GITHUB_GOVERNANCE_FILE` 指向的文件。Docker Compose 使用 praxis-deploy 下的 compose.yaml 和 compose.github.yaml 组合，PRAXIS_GITHUB_CONFIG_DIR 指向私有目录。Helm 使用 `control.githubGovernanceSecret` 指定已创建的 Kubernetes Secret，包含 registry.json 与引用文件。Control Pod 需要读取挂载文件的权限。控制台和 Control 模块要同时发布，重新签署模块目录。
* 独立签发模式使用受信进程的 `runtime --publish-github`。额外配置 Agents 为代理 ID 到 true 的映射，PublisherKey 为 Ed25519 公钥原始字节的标准 Base64。私钥只给受信任务签发方。标准输入为 SignedPublication JSON，Payload 是 Publication 原始 JSON 字节的 Base64，Signature 是对原始字节签名的 Base64。签名绑定 Scope、发起人、代理、工作区、任务、基线、动作、五分钟内的到期时间、运行实例、绑定及版本、文件路径和内容。服务端只创建新分支和 PR。拒绝工作流、CODEOWNERS、审批配置、强推、删除及不匹配的任务。

## 在工作台创建受管 PR

默认关闭。启用后 Control 同时承担签发和执行职责。需要隔离签发私钥的环境应保留独立签发进程和上面的命令行入口。

1. 在工作区绑定一个可读写的 GitHub 仓库，确保本地 HEAD 等于 GitHub 默认分支最新提交。配置独立的 Code App、CodeBotID、保护规则、成员映射，以及发起人的 read 和 publish 两条授权。发起人还需有 GitHub 写权限。
2. 在受保护的配置目录内运行以下 Node.js 命令。命令拒绝覆盖已有文件，只打印公钥。将输出的两项合入目标仓库配置，保留需要的其他代理。不要把 workbench.seed 放入项目、浏览器或运行实例。

```js
const { generateKeyPairSync } = require('node:crypto')
const key = generateKeyPairSync('ed25519').privateKey.export({format: 'jwk'})
const standard = value => Buffer.from(value, 'base64url').toString('base64')
require('node:fs').writeFileSync('workbench.seed', standard(key.d), {mode: 0o600, flag: 'wx'})
console.log(JSON.stringify({PublisherKey: standard(key.x), Agents: {'praxis-workbench': true}}))
```

3. Compose 环境将 `PRAXIS_GITHUB_WORKBENCH_KEY_FILE` 设置成容器内的 `/run/secrets/praxis-github/workbench.seed`。Helm 将 workbench.seed 放入同一个治理 Secret 并开启 `control.githubWorkbenchPublication=true`。确保 Control 进程可读。更新配置后重启 Control，并发布新版工作台。
4. 在工作台打开当前会话的「工作区调用轨迹」。最新一轮已完成时，点击「创建受管 PR」，手动选择文件，预览完整内容，确认创建。文件来自当前工作区，可能含手工修改或其他会话的改动。检查敏感信息后再确认。成功后可跳到 GitHub PR 或控制台代码仓库页面。
5. 验收时在预览后更改文件、启动下一轮、撤销权限，分别确认发布被拒。预览有效期五分钟。仅接收新增或修改的完整 UTF-8 普通文件，跳过隐藏路径、密钥扩展名、CODEOWNERS、冲突、重命名和删除。工作区最多 100 个变更，单次文件读取受运行时响应上限约束，签名载荷最多 2 MiB。保留基线文件的可执行位，新文件使用 100644。无法确认基线文件类型、出现路径大小写冲突或目录树截断时阻止写入。
6. 每次运行只允许一个发布任务。超时或回执缺失时，先按工作区检查审计和 GitHub 分支、PR。禁止自动重复写入。确认未成功并处理遗留分支后，从新一轮任务发起。发布只创建 PR，审核和合并仍受独立规则约束。

## 批准和合并的二次验证

在控制台右上角打开「账号安全」绑定验证器。Identity 优先使用已启用的验证器，其他可用方式取决于租户配置。缺少可用因子时，批准和合并均被阻止。紧急冻结、撤权及拒绝申请仍可直接执行。

1. 打开「审批」选中待办并批准，或打开「Pull Requests」核对差异与检查结果后点击「合并已审提交」。填写原因，点击「获取验证码」。可通过「设置验证器」跳至账号安全。
2. 输入本次六位验证码并确认。发起验证不会批准申请或合并 PR。验证码输入错误需重新发起。切换会话、修改理由、切换对象、仓库版本或幂等键变化均需重新验证。完成验证后仍会复核当前授权和所有放行条件。
3. Control 使用 Identity SDK 的操作验证接口。临时表只保存挑战和操作的摘要及到期时间，验证前通过一次删除消费挑战，防止多实例重复提交。审计查看和 JSON 导出中的 `OTPVerified` 表示该操作通过了二次验证，操作最终结果以单独回执为准。
4. 验收时分别测试未配置验证器、错误码、重复提交、撤权、PR 更新、审批过期、两名管理员独立批准和紧急冻结。验证器与 GitHub App 本人审查授权用途不同，PR 审查仍需本人的 GitHub App 授权。

## 验收与限制

1. 访问 GitHub 治理。核对成员、团队和权限。普通审查人不应看到管理配置和其他人的审批。登录错误账号、无权限或过期状态均应阻止操作。
2. 在访问权限页申请 24 小时 Praxis 工作区只读。已有 GitHub 读权限是前提。组织仓库允许对清单中尚无访问权的成员申请 24 小时原生读或写权限。发送邀请后需对方接受并回读确认，审批人不可以是申请人或受益人。团队授权只对配置白名单中的组织团队生效，拒绝覆盖已有团队边。授予写权限前必须确认规则。到期由后台检查，网络错误、未确认状态和外部残留需人工处理。
3. 预览规则并申请发布，由两名独立管理员确认。只创建缺失规则，不覆盖不一致的同名规则。合并支持同仓库到默认分支的 squash。受保护文件、fork、非默认目标或无法确认审查与检查时阻止执行。UI 可跳到 GitHub 查看 diff。
4. PR 作者、AI 任务发起人均不能审批或合并自己的变更。机器人 PR 必须与本站签名发布记录、源分支、提交、目标和基线完全匹配。默认分支推进后需基于新基线重新发布独立任务。未核验的机器人 PR 和手工创建的 praxis/ 分支不能经此流程合并。在 PR 页使用本人 GitHub 账号批准或提出修改。另一位有合并权限的成员触发合并。切换提交、基线、审批资格或策略后须重新审查。检查最终提交和执行者。模拟网络超时时核对实际合并记录。审批票据一小时有效，PR 审查证据最长 24 小时。
5. 冻结后检查新的 Git 请求、工作区访问和新会话。冻结不删除已有本地副本，也不能保证中断已建立的所有会话。Webhook 验签后记录事件摘要并检查默认分支合并，读写操作实时回读。每五分钟复核规则。中断操作在五分钟后进入回读或待核验，禁止盲重放。

当前是试点实现。安装及允许关联的成员名单仍需管理员配置。应用私钥通过只读文件供给，管理和合并身份虽分开，尚未完成 Secret 服务托管和执行进程隔离。支持按已分配模板批量申请创建缺失规则，并逐仓申请修复已确认归属且被放宽的规则。更换模板仍需服务端配置。尚未完成组织级规则、合并队列、全量权限来源追踪和全链路撤权隔离。真实套餐、组织、应用权限及端到端阻断试验通过前，不能认定已实现强管控。

## 排查 GitHub 限流与 403

仓库详情显示限流时，按页面显示的本地时间等待后刷新。Control 进程内按 App 共享安装查询和令牌签发的等待时间，按安装共享仓库请求的等待时间。两者都不会自动重放写操作。独立发布进程、不同 Control 副本和用户 OAuth 请求不共享此状态。重启会清空等待时间。

服务读取 GitHub 返回的 Retry-After 秒数和额度耗尽时的 X-RateLimit-Reset 时间，采用较晚者。无可用时间的限流从一分钟开始，连续限流时指数退避至一小时，更长的服务器等待时间仍然有效。参见 [GitHub REST API 限流说明](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)。

默认分支巡检受阻时仓库仍会冻结。等待期结束后，先回读分支与规则，再按双人流程处理冻结。若 GitHub 明确要求升级套餐，保持仓库私有并联系账号管理员。其余 403 需核对安装范围、权限和组织策略。
