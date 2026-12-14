package runtimecontrol

import (
	"strings"

	identitysdk "github.com/domainry/domainry-identity-sdk"
)

const permissionSourceOwner = "service:praxis-control"

const (
	PermissionRuntimeExecute     = "code.runtime.execute"
	PermissionGitRepositoryProxy = "git_repository.proxy"
)

func PermissionSourceOwner() string { return permissionSourceOwner }

func PermissionDefinitions() []identitysdk.PermissionDefinition {
	return []identitysdk.PermissionDefinition{
		permissionDefinition(
			PermissionRuntimeExecute, "Execute coding runtimes", "Run coding work only for the current user",
			"执行编程运行时", "仅为当前用户运行编程任务", "コーディングランタイムを実行", "現在のユーザーに限定してコーディング処理を実行します",
		),
		permissionDefinition(
			PermissionGitRepositoryProxy, "Use bound Git repositories", "Fetch or push only repositories bound to the current user's workspace",
			"使用已绑定的 Git 仓库", "仅拉取或推送绑定到当前用户工作区的仓库", "バインド済み Git リポジトリを使用", "現在のユーザーのワークスペースにバインドされたリポジトリのみ取得またはプッシュします",
		),
		permissionDefinition(
			PermissionControlResourceRead, "View Control resources", "View runtimes and workspaces owned by the current tenant",
			"查看控制资源", "查看当前租户拥有的运行时和工作区", "制御リソースを表示", "現在のテナントが所有するランタイムとワークスペースを表示します",
		),
		permissionDefinition(
			PermissionInfrastructureRead, "View coding infrastructure status", "View Runtime, Node heartbeat, and connection readiness only for the current tenant",
			"查看编程基础设施状态", "仅查看当前租户的运行时、节点心跳与连接就绪状态", "コーディング基盤の状態を表示", "現在のテナントのランタイム、ノードハートビート、接続準備状態のみ表示します",
		),
		permissionDefinition(
			PermissionWorkspaceRead, "View coding workspaces", "View coding workspaces owned by the current user",
			"查看编程工作区", "查看当前用户拥有的编程工作区", "コーディングワークスペースを表示", "現在のユーザーが所有するコーディングワークスペースを表示します",
		),
		permissionDefinition(
			PermissionWorkspaceManage, "Manage coding workspaces", "Create and operate coding workspaces owned by the current user",
			"管理编程工作区", "创建并操作当前用户拥有的编程工作区", "コーディングワークスペースを管理", "現在のユーザーが所有するコーディングワークスペースを作成および操作します",
		),
		permissionDefinition(
			PermissionRepositoryRead, "View repository access", "View tenant Git connections and repository bindings without exposing credential references or values",
			"查看仓库访问", "查看当前租户的 Git 连接和仓库绑定且不暴露凭据引用或凭据值", "リポジトリアクセスを表示", "認証情報の参照や値を公開せずにテナントの Git 接続とリポジトリバインドを表示します",
		),
		permissionDefinition(
			PermissionRepositoryConnectionManage, "Manage Git connections", "Create tenant-scoped Git provider connections without exposing credential values",
			"管理 Git 连接", "创建租户范围的 Git 提供商连接且不暴露凭据值", "Git 接続を管理", "認証情報を公開せずにテナント単位の Git プロバイダー接続を作成します",
		),
		permissionDefinition(
			PermissionRepositoryBindingManage, "Manage repository bindings", "Bind tenant repositories to approved Git connections and access modes",
			"管理仓库绑定", "将租户仓库绑定到已批准的 Git 连接和访问模式", "リポジトリバインドを管理", "テナントのリポジトリを承認済み Git 接続とアクセスモードにバインドします",
		),
		permissionDefinition(
			PermissionEnvironmentRead, "View coding environments", "View non-secret environment blueprints and environments owned by the current tenant",
			"查看编程环境", "查看当前租户拥有的非敏感环境蓝图与环境", "コーディング環境を表示", "現在のテナントが所有する非機密の環境ブループリントと環境を表示します",
		),
		permissionDefinition(
			PermissionEnvironmentBlueprintManage, "Publish environment blueprints", "Publish immutable tenant environment blueprint versions without secrets or executable template code",
			"发布环境蓝图", "发布不含密钥或可执行模板代码的租户不可变环境蓝图版本", "環境ブループリントを公開", "シークレットや実行可能なテンプレートコードを含まない不変のテナント環境ブループリントを公開します",
		),
		permissionDefinition(
			PermissionEnvironmentManage, "Create coding environments", "Create environments owned by the current user from approved immutable blueprint versions",
			"创建编程环境", "从已批准的不可变蓝图版本创建当前用户拥有的环境", "コーディング環境を作成", "承認済みの不変ブループリントバージョンから現在のユーザーが所有する環境を作成します",
		),
		permissionDefinition(
			PermissionSessionRead, "Locate coding sessions", "Locate tenant coding Session ownership and Workspace bindings without conversation contents",
			"定位编程会话", "定位当前租户编程会话的所有者和工作区绑定且不读取会话内容", "コーディングセッションを検索", "会話内容を読み取らずにテナントのセッション所有者とワークスペースバインドを検索します",
		),
		permissionDefinition(
			PermissionRuntimeSnapshotManage, "Create runtime snapshots", "Create a controlled snapshot for one runtime without exposing storage credentials",
			"创建运行时快照", "为单个运行时创建传输快照且不暴露存储凭据", "ランタイムスナップショットを作成", "ストレージ認証情報を公開せずに単一ランタイムの転送スナップショットを作成します",
		),
		permissionDefinition(
			PermissionToolPolicyRead, "View tool policy", "View the tenant Tool Policy without exposing tool payloads",
			"查看工具策略", "查看当前租户的工具策略且不暴露工具载荷", "ツールポリシーを表示", "ツールペイロードを公開せずにテナントのツールポリシーを表示します",
		),
		permissionDefinition(
			PermissionToolPolicyManage, "Manage tool policy", "Manage tenant Tool Policy while preserving Runtime minimum-risk enforcement",
			"管理工具策略", "管理租户工具策略并保留运行时最低风险约束", "ツールポリシーを管理", "ランタイムの最小リスク制約を維持してテナントのツールポリシーを管理します",
		),
	}
}

func permissionDefinition(key, label, description, zhLabel, zhDescription, jaLabel, jaDescription string) identitysdk.PermissionDefinition {
	separator := strings.LastIndexByte(key, '.')
	resource, operation := key[:separator], key[separator+1:]
	return identitysdk.PermissionDefinition{
		PermissionKey: key, ModuleKey: "control", GroupKey: resource, ResourceKey: resource, OperationKey: operation,
		Label: label, Description: description, Category: "Code Control", SourceKind: "module_http", GrantMode: "direct", ScopeKind: "none",
		DefaultLocale: "en", I18n: identitysdk.PermissionLocalizedText{
			"en": {
				ModuleLabel: "Code Control", GroupLabel: "Coding workspaces", ResourceLabel: "Coding workspaces", OperationLabel: operation,
				Label: label, Description: description,
			},
			"zh-CN": {
				ModuleLabel: "代码控制", GroupLabel: "编程工作区", ResourceLabel: "编程工作区", OperationLabel: operation,
				Label: zhLabel, Description: zhDescription,
			},
			"ja": {
				ModuleLabel: "コード制御", GroupLabel: "コーディングワークスペース", ResourceLabel: "コーディングワークスペース", OperationLabel: operation,
				Label: jaLabel, Description: jaDescription,
			},
		},
	}
}
