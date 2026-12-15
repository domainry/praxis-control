# Praxis Control 前端设计契约

## Identity

Praxis Control 的视觉承诺是“安静、精确、可核验的编码控制面”：企业管理员应先看到当前有效事实和安全边界，再进入受控编辑；页面不能把 Runtime、Workspace 或策略管理做成卡片墙，也不能把创建或修改表单从上到下铺在列表旁边。

证据来自用户提供的 Enterprise Console 参考图、`praxis-console/frontend/DESIGN.md`、现有 Praxis Identity 视觉契约，以及 Google Cloud Organization Policy 的“列表/详情 → Manage policy → Add rule”任务结构。Google 文档同时强调策略更新会立即生效、规则动作必须明确，并提示名称与说明不得包含可能泄露到错误消息的敏感信息；因此 Tool Policy 页面只显示低敏感度规则事实，不显示 Tool payload、Prompt、输出、Token、内部地址或 Secret。

属性是克制、可信、高密度、任务优先；非目标是深色安全大屏、卡片墙、重阴影、大面积渐变、霓虹状态、页面内联大表单、按视觉顺序暗示实际不存在的规则优先级。

## Color roles

- Canvas `#F7F8FA`；Surface `#FFFFFF`；Muted surface `#FAFBFC`。
- Primary text `#17191C`；Secondary `#62676F`；Tertiary `#8B919A`。
- Divider `#E1E4E8`；Strong divider `#CBD0D7`。
- Action `#315FB5`；Hover `#264D96`；Focus `#78A0EA`。
- Success `#17734A`；Warning `#965A0B`；Danger `#AD342D`；Information `#2E5188`。

Action 蓝只用于主动作、链接、选中和焦点；状态色必须配文字。危险红只用于拒绝、失败和删除，不装饰普通策略。

## Typography

- UI：`Inter, -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans", "Yu Gothic UI", "Microsoft YaHei", sans-serif`。
- ID、Revision、Digest、时间和数字：`"SFMono-Regular", Consolas, ui-monospace, monospace`，启用 tabular figures。
- 页面标题 28/34/680；区块标题 16/24/650；正文 14/21/400；Label 12/18/650；Metadata 11/17/500。
- 中英日允许自然换行；Identifier 使用 `overflow-wrap:anywhere`，不能用 Tooltip 暗藏敏感完整值。

## Geometry and rhythm

- 间距：4、8、12、16、20、24、28、32。
- 桌面控件至少 36px；移动触控至少 44px。
- Input/Button 7px；Panel/Dialog 10px；只有 Badge 使用 999px。
- 默认 1px 边界；阴影只属于 Dialog、Drawer、Popover。
- 图标 15/17/19px，线条化，不使用装饰插画。

## Layout and responsiveness

- 模块只渲染 Console Shell 内容区，不复制左侧导航、顶栏、组织切换或账号菜单。
- 资源页采用 `Header → Tenant boundary → Tabs/Toolbar → Table → Drawer`。
- Tool Policy 页采用 `Header → Enforcement boundary → Effective policy strip → Rule table → Edit Dialog`；规则新增和修改只发生在 Dialog 中。
- 桌面最大宽度 1560px、gutter 28px；`<900px` 时规则表切换成字段化列表，Dialog 使用完整可用宽度。
- 模块只读取 Shell 提供的 Locale、Capability 判断与受限 Request Broker；不读取 Cookie、LocalStorage、SessionStorage、Refresh Token、Service Token 或 Runtime Principal。

## Component contracts

- Tailwind 只作为构建期样式引擎；Preflight 禁用，模块仅使用 `.pc-*` 语义类，不能污染 Console 全局样式。
- 每页最多一个 Primary Button；策略编辑与规则新增使用 Dialog；资源和规则详情使用 Drawer；删除/撤销使用 AlertDialog。
- Tool Policy 的规则表不以行顺序表达优先级。界面必须明确显示：Deny 优先，其次 Require approval；Allow 仍受 Runtime 高风险、Unknown 和 External agent action 的最低审批线约束。
- 默认动作只允许 `deny` 或 `require_approval`；前端不能生成默认 `allow`。
- 列表与响应采用严格白名单解析，拒绝 `tenant_id`、Prompt、Tool payload/output、Token、Secret、内部 Endpoint 等额外字段。
- 写请求使用 ETag/If-Match 与 Idempotency-Key；冲突必须停留在 Dialog 并提示重新读取，不能静默覆盖。
- Loading、Empty、Error、Denied、Conflict、Success 在同一内容区域切换，后端详细错误只映射稳定 Code。

## Motion and accessibility

- 反馈 120–180ms，只做透明度和短位移；Reduced Motion 时取消动画。
- 可见 Focus 环至少 3px；正文满足 WCAG AA；状态不只靠颜色。
- Dialog/Drawer 使用 Radix 原语提供 focus trap、Escape、`aria-modal` 与焦点恢复。

## Product references

- Google Cloud Organization Policy: https://docs.cloud.google.com/organization-policy/create-organization-policies
- Google Cloud custom constraints: https://docs.cloud.google.com/organization-policy/create-custom-constraints
- GitHub organization rulesets: https://docs.github.com/en/organizations/managing-organization-settings/managing-rulesets-for-repositories-in-your-organization
- WAI-ARIA modal dialog pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/


## 跨页面交互

资源、仓库和环境的页签均放在完整数据面板上方，采用 Console 的 `data-praxis-tabs` 样式与键盘行为。标题旁提供按需展开的权限和范围说明。筛选器在可用内容宽度内排布，精确匹配或当前页检索的范围随字段展示。减少短列表底部留白，长列表固定表头。编辑器正文独立滚动，详情优先显示关键状态和完整标识。
