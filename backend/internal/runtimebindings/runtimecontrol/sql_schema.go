package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"strings"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/schema"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

const (
	ownerTable                      = "praxis_runtime_owners"
	runtimeTable                    = "praxis_runtimes"
	workspaceTable                  = "praxis_control_workspaces"
	sessionLocatorTable             = "praxis_session_locator"
	workspaceCommandTable           = "praxis_workspace_commands"
	commandTable                    = "praxis_runtime_commands"
	nodeTable                       = "praxis_control_nodes"
	launchReceiptTable              = "praxis_runtime_launch_receipts"
	kubernetesReceiptTable          = "praxis_kubernetes_launch_receipts"
	managementRateLimitTable        = "praxis_control_management_rate_limits"
	managementSecurityTable         = "praxis_control_management_security_events"
	gitConnectionTable              = "praxis_git_provider_connections"
	repositoryBindingTable          = "praxis_repository_bindings"
	repositoryCommandTable          = "praxis_repository_management_commands"
	repositoryAuditTable            = "praxis_repository_audit_events"
	environmentBlueprintTable       = "praxis_environment_blueprints"
	environmentTable                = "praxis_environments"
	environmentCommandTable         = "praxis_environment_management_commands"
	environmentAuditTable           = "praxis_environment_audit_events"
	snapshotTable                   = "praxis_runtime_snapshots"
	artifactUploadTable             = "praxis_artifact_uploads"
	artifactSecurityEventTable      = "praxis_artifact_security_events"
	toolPolicyTable                 = "praxis_control_tool_policies"
	toolPolicyChangeTable           = "praxis_control_tool_policy_change_events"
	toolPolicyDecisionTable         = "praxis_control_tool_policy_decisions"
	toolPolicyAuditTable            = "praxis_control_tool_policy_audit_events"
	approvalResolutionTable         = "praxis_control_approval_resolutions"
	runtimeFactCursorTable          = "praxis_runtime_fact_cursors"
	consoleLifecycleProjectionTable = "praxis_console_lifecycle_projections"
	businessNotificationTable       = "praxis_business_notifications"
	externalAgentUsageCursorTable   = "praxis_external_agent_usage_cursors"
	verifiedDeliveryReceiptTable    = "praxis_verified_delivery_receipts"
	migrationOwner                  = "runtime_control"
	migrationVersion                = 1
	governanceMigrationVersion      = 2
	consumersMigrationVersion       = 3
)

type MigrationRegistrar interface {
	ApplyOwnedMigration(context.Context, string, uint, string, string, func(context.Context) error) error
}

type SQLRepository struct {
	Department           func(context.Context, string, string) (string, error)
	requireCloudApproval bool
	ProjectProfile       domain.RuntimeResourceRequest
	CloudCatalog         domain.CloudCatalog
	ProjectNodes         map[string]map[string]string
	AuthorizeGit         func(context.Context, string, string, string, string, string) error
	database             *sql.DB
	profile              ormdriver.Profile
	renderer             ormdialect.Renderer
}

func NewSQLRepository(
	database *sql.DB, profile ormdriver.Profile, renderer ormdialect.Renderer) (*SQLRepository, error) {
	if database == nil || profile == nil || renderer.Name() != profile.Name() {
		return nil, errors.New("Runtime Control SQL binding configuration is invalid")
	}
	return &SQLRepository{requireCloudApproval: true, database: database, profile: profile, renderer: renderer}, nil
}

func (repository *SQLRepository) Prepare(ctx context.Context, migrations MigrationRegistrar) error {
	if repository == nil || migrations == nil {
		return errors.New("Runtime Control migration registrar is required")
	}
	statements, err := repository.baselineStatements()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	if err := migrations.ApplyOwnedMigration(ctx, migrationOwner, migrationVersion, "baseline", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		for _, statement := range statements {
			if _, err := repository.database.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return nil
	}); err != nil {
		return err
	}
	governanceStatements, err := repository.governanceProjectionStatements()
	if err != nil {
		return err
	}
	governanceDigest := sha256.Sum256([]byte(strings.Join(governanceStatements, "\x00")))
	if err := migrations.ApplyOwnedMigration(ctx, migrationOwner, governanceMigrationVersion, "governance_projections", hex.EncodeToString(governanceDigest[:]), func(ctx context.Context) error {
		for _, statement := range governanceStatements {
			if _, err := repository.database.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return nil
	}); err != nil {
		return err
	}
	consumerStatements, err := repository.consumerProjectionStatements()
	if err != nil {
		return err
	}
	consumerDigest := sha256.Sum256([]byte(strings.Join(consumerStatements, "\x00")))
	if err := migrations.ApplyOwnedMigration(ctx, migrationOwner, consumersMigrationVersion, "usage_and_delivery_consumers", hex.EncodeToString(consumerDigest[:]), func(ctx context.Context) error {
		for _, statement := range consumerStatements {
			if _, err := repository.database.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return nil
	}); err != nil {
		return err
	}
	if err := repository.prepareGitHub(ctx, migrations); err != nil {
		return err
	}
	if err := repository.prepareGitHubChallenges(ctx, migrations); err != nil {
		return err
	}
	if err := repository.prepareGitHubLinks(ctx, migrations); err != nil {
		return err
	}
	if err := repository.prepareProjects(ctx, migrations); err != nil {
		return err
	}
	return repository.prepareLimitAndPressure(ctx, migrations)
}

func (repository *SQLRepository) prepareLimitAndPressure(ctx context.Context, migrations MigrationRegistrar) error {
	tables := []*schema.TableBuilder{
		schema.NewTable(repository.renderer, limitTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("runtime_id", schema.TextKey(191)).NotNull(),
			schema.Column("node_id", schema.TextKey(191)).NotNull(), schema.Column("owner_key", schema.TextKey(191)).NotNull(),
			schema.Column("fencing_revision", schema.BigInt()).NotNull(), schema.Column("event_seq", schema.BigInt()).NotNull(),
			schema.Column("event_id", schema.TextKey(48)).NotNull(), schema.Column("alert_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "runtime_id"),
		schema.NewTable(repository.renderer, pressureTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("owner_key", schema.TextKey(191)).NotNull(), schema.Column("node_id", schema.TextKey(191)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(), schema.Column("fencing_revision", schema.BigInt()).NotNull(),
			schema.Column("event_id", schema.TextKey(48)).NotNull(), schema.Column("event_seq", schema.BigInt()).NotNull(),
			schema.Column("pressure_level", schema.BigInt()).NotNull(), schema.Column("bytes_free", schema.BigInt()).NotNull(),
			schema.Column("inodes_free", schema.BigInt()).NotNull(), schema.Column("changed_at", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "user_id").Unique("tenant_id", "owner_key"),
	}
	statements := make([]string, 0, len(tables))
	for _, table := range tables {
		stmt, _, err := table.Build()
		if err != nil {
			return err
		}
		statements = append(statements, stmt)
	}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	return migrations.ApplyOwnedMigration(ctx, migrationOwner, 9, "limit_and_pressure", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		for _, stmt := range statements {
			if _, err := repository.database.ExecContext(ctx, stmt); err != nil {
				return err
			}
		}
		return nil
	})
}

func (repository *SQLRepository) baselineStatements() ([]string, error) {
	tables := []*schema.TableBuilder{
		schema.NewTable(repository.renderer, ownerTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("owner_key", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(), schema.Column("execution_profile", schema.TextKey(191)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "owner_key").Unique("tenant_id", "user_id"),
		schema.NewTable(repository.renderer, runtimeTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("runtime_id", schema.TextKey(191)).NotNull(),
			schema.Column("owner_key", schema.TextKey(191)).NotNull(), schema.Column("driver", schema.TextKey(32)).NotNull(),
			schema.Column("node_id", schema.TextKey(191)).NotNull(), schema.Column("image_reference", schema.TextKey(512)).NotNull(),
			schema.Column("image_digest", schema.TextKey(71)).NotNull(), schema.Column("cpu_count", schema.BigInt()).NotNull(),
			schema.Column("memory_bytes", schema.BigInt()).NotNull(), schema.Column("volume_bytes", schema.BigInt()).NotNull(),
			schema.Column("pid_limit", schema.BigInt()).NotNull(), schema.Column("idle_timeout_ms", schema.BigInt()).NotNull(),
			schema.Column("read_only_root_fs", schema.Boolean()).NotNull(), schema.Column("security_profile_revision", schema.TextKey(191)).NotNull(),
			schema.Column("network_policy_revision", schema.TextKey(191)).NotNull(), schema.Column("fencing_revision", schema.BigInt()).NotNull(),
			schema.Column("spec_digest", schema.TextKey(71)).NotNull(), schema.Column("state", schema.TextKey(32)).NotNull(),
			schema.Column("endpoint", schema.Text()).NotNull(), schema.Column("observed_at_ms", schema.BigInt()).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "runtime_id").Unique("tenant_id", "owner_key"),
		schema.NewTable(repository.renderer, workspaceTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("owner_key", schema.TextKey(191)).NotNull(), schema.Column("relative_path", schema.TextKey(512)).NotNull(),
			schema.Column("display_name", schema.TextKey(128)).NotNull(), schema.Column("coding_agent_provider", schema.TextKey(128)).NotNull(),
			schema.Column("coding_agent_mode", schema.TextKey(32)).NotNull(), schema.Column("requested_model_id", schema.TextKey(256)).NotNull(),
			schema.Column("execution_profile", schema.TextKey(191)).NotNull(), schema.Column("workspace_disk_bytes", schema.BigInt()).NotNull(),
			schema.Column("repository_binding_id", schema.TextKey(191)).NotNull(), schema.Column("environment_id", schema.TextKey(191)).NotNull(),
			schema.Column("budget_id", schema.TextKey(191)).NotNull(), schema.Column("desired_state", schema.TextKey(32)).NotNull(),
			schema.Column("state", schema.TextKey(32)).NotNull(), schema.Column("policy_revision", schema.TextKey(71)).NotNull(),
			schema.Column("applied_policy_revision", schema.TextKey(71)).NotNull(), schema.Column("desired_revision", schema.BigInt()).NotNull(),
			schema.Column("desired_command_id", schema.TextKey(191)).NotNull(), schema.Column("delete_data", schema.Boolean()).NotNull(),
			schema.Column("last_error_code", schema.TextKey(191)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "workspace_id").Unique("tenant_id", "owner_key", "relative_path"),
		schema.NewTable(repository.renderer, workspaceCommandTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("command_id", schema.TextKey(191)).NotNull(), schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("command_kind", schema.TextKey(32)).NotNull(), schema.Column("request_digest", schema.TextKey(71)).NotNull(),
			schema.Column("observed_status", schema.TextKey(32)).NotNull(), schema.Column("traceparent", schema.TextKey(64)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "user_id", "command_id"),
		schema.NewTable(repository.renderer, sessionLocatorTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("session_id", schema.TextKey(191)).NotNull(),
			schema.Column("workspace_id", schema.TextKey(191)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("first_observed_at_ms", schema.BigInt()).NotNull(), schema.Column("last_observed_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "session_id"),
		schema.NewTable(repository.renderer, gitConnectionTable).IfNotExists().Columns(
			schema.Column("deleted", schema.Boolean()).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("connection_id", schema.TextKey(191)).NotNull(),
			schema.Column("provider", schema.TextKey(32)).NotNull(), schema.Column("upstream_origin", schema.TextKey(1024)).NotNull(),
			schema.Column("credential_secret_id", schema.TextKey(191)).NotNull(), schema.Column("credential_grant_id", schema.TextKey(191)).NotNull(),
			schema.Column("revision", schema.TextKey(71)).NotNull(), schema.Column("active", schema.Boolean()).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "connection_id").Unique("tenant_id", "connection_id", "revision"),
		schema.NewTable(repository.renderer, repositoryBindingTable).IfNotExists().Columns(
			schema.Column("credential_grant_id", schema.TextKey(191)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("repository_binding_id", schema.TextKey(191)).NotNull(),
			schema.Column("connection_id", schema.TextKey(191)).NotNull(), schema.Column("repository_path", schema.TextKey(512)).NotNull(),
			schema.Column("default_branch", schema.TextKey(255)).NotNull(), schema.Column("access", schema.TextKey(32)).NotNull(),
			schema.Column("revision", schema.TextKey(71)).NotNull(), schema.Column("active", schema.Boolean()).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "repository_binding_id").Unique("tenant_id", "connection_id", "repository_path"),
		schema.NewTable(repository.renderer, repositoryCommandTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("command_id", schema.TextKey(191)).NotNull(), schema.Column("operation", schema.TextKey(64)).NotNull(),
			schema.Column("resource_id", schema.TextKey(191)).NotNull(), schema.Column("request_digest", schema.TextKey(71)).NotNull(),
			schema.Column("resource_revision", schema.TextKey(71)).NotNull(), schema.Column("traceparent", schema.TextKey(64)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "user_id", "command_id"),
		schema.NewTable(repository.renderer, repositoryAuditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.TextKey(191)).NotNull(), schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(), schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("operation", schema.TextKey(64)).NotNull(), schema.Column("resource_id", schema.TextKey(191)).NotNull(),
			schema.Column("resource_revision", schema.TextKey(71)).NotNull(), schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
		schema.NewTable(repository.renderer, environmentBlueprintTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("blueprint_id", schema.TextKey(191)).NotNull(),
			schema.Column("version", schema.BigInt()).NotNull(), schema.Column("display_name", schema.TextKey(128)).NotNull(),
			schema.Column("repository_binding_id", schema.TextKey(191)).NotNull(), schema.Column("repository_binding_revision", schema.TextKey(71)).NotNull(),
			schema.Column("execution_profile", schema.TextKey(191)).NotNull(), schema.Column("workspace_disk_bytes", schema.BigInt()).NotNull(),
			schema.Column("coding_agent_provider", schema.TextKey(128)).NotNull(), schema.Column("coding_agent_mode", schema.TextKey(32)).NotNull(),
			schema.Column("requested_model_id", schema.TextKey(256)).NotNull(), schema.Column("revision", schema.TextKey(71)).NotNull(),
			schema.Column("active", schema.Boolean()).NotNull(), schema.Column("created_by_user_id", schema.TextKey(191)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "blueprint_id", "version").Unique("tenant_id", "blueprint_id", "revision"),
		schema.NewTable(repository.renderer, environmentTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("environment_id", schema.TextKey(191)).NotNull(),
			schema.Column("owner_user_id", schema.TextKey(191)).NotNull(), schema.Column("display_name", schema.TextKey(128)).NotNull(),
			schema.Column("blueprint_id", schema.TextKey(191)).NotNull(), schema.Column("blueprint_version", schema.BigInt()).NotNull(),
			schema.Column("blueprint_revision", schema.TextKey(71)).NotNull(), schema.Column("revision", schema.TextKey(71)).NotNull(),
			schema.Column("active", schema.Boolean()).NotNull(), schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "environment_id"),
		schema.NewTable(repository.renderer, environmentCommandTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(191)).NotNull(), schema.Column("command_id", schema.TextKey(191)).NotNull(),
			schema.Column("operation", schema.TextKey(64)).NotNull(), schema.Column("resource_id", schema.TextKey(191)).NotNull(),
			schema.Column("request_digest", schema.TextKey(71)).NotNull(), schema.Column("resource_revision", schema.TextKey(71)).NotNull(),
			schema.Column("traceparent", schema.TextKey(64)).NotNull(), schema.Column("created_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "user_id", "command_id"),
		schema.NewTable(repository.renderer, environmentAuditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.TextKey(191)).NotNull(), schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(), schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("operation", schema.TextKey(64)).NotNull(), schema.Column("resource_id", schema.TextKey(191)).NotNull(),
			schema.Column("resource_revision", schema.TextKey(71)).NotNull(), schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
		schema.NewTable(repository.renderer, snapshotTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("snapshot_id", schema.TextKey(191)).NotNull(),
			schema.Column("requested_by", schema.TextKey(191)).NotNull(), schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("node_snapshot_id", schema.TextKey(191)).NotNull(),
			schema.Column("request_command_id", schema.TextKey(191)).NotNull(), schema.Column("node_command_id", schema.TextKey(191)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(), schema.Column("owner_key", schema.TextKey(191)).NotNull(),
			schema.Column("node_id", schema.TextKey(191)).NotNull(), schema.Column("fencing_revision", schema.BigInt()).NotNull(),
			schema.Column("checkpoint_id", schema.TextKey(191)).NotNull(), schema.Column("checkpoint_created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("state", schema.TextKey(32)).NotNull(), schema.Column("artifact_upload_id", schema.TextKey(191)).NotNull(),
			schema.Column("content_digest", schema.TextKey(71)).NotNull(), schema.Column("size_bytes", schema.BigInt()).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
			schema.Column("command_delivered_at_ms", schema.BigInt()).NotNull(),
			schema.Column("traceparent", schema.TextKey(64)).NotNull(),
			schema.Column("attempt", schema.BigInt()).NotNull(),
			schema.Column("queue_wait_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "snapshot_id").Unique("tenant_id", "request_command_id").Unique("node_snapshot_id").Unique("node_command_id"),
		schema.NewTable(repository.renderer, artifactUploadTable).IfNotExists().Columns(
			schema.Column("upload_id", schema.TextKey(191)).NotNull(), schema.Column("token_digest", schema.TextKey(64)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("node_snapshot_id", schema.TextKey(191)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(), schema.Column("node_id", schema.TextKey(191)).NotNull(),
			schema.Column("purpose", schema.TextKey(32)).NotNull(), schema.Column("status", schema.TextKey(32)).NotNull(),
			schema.Column("max_bytes", schema.BigInt()).NotNull(), schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
			schema.Column("object_path", schema.TextKey(512)).NotNull(), schema.Column("content_digest", schema.TextKey(71)).NotNull(),
			schema.Column("size_bytes", schema.BigInt()).NotNull(), schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("completed_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("upload_id").Unique("token_digest"),
		schema.NewTable(repository.renderer, artifactSecurityEventTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("runtime_id", schema.TextKey(191)).NotNull(),
			schema.Column("node_id", schema.TextKey(191)).NotNull(), schema.Column("event", schema.TextKey(64)).NotNull(),
			schema.Column("outcome", schema.TextKey(32)).NotNull(), schema.Column("reason", schema.TextKey(64)).NotNull(),
			schema.Column("upload_digest", schema.TextKey(64)).NotNull(), schema.Column("snapshot_digest", schema.TextKey(64)).NotNull(),
			schema.Column("purpose", schema.TextKey(32)).NotNull(), schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
		schema.NewTable(repository.renderer, commandTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("command_id", schema.TextKey(191)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(), schema.Column("owner_key", schema.TextKey(191)).NotNull(),
			schema.Column("node_id", schema.TextKey(191)).NotNull(),
			schema.Column("command_type", schema.TextKey(32)).NotNull(),
			schema.Column("command_reason", schema.TextKey(64)).NotNull(), schema.Column("sleep", schema.Boolean()).NotNull(),
			schema.Column("command_order", schema.BigInt()).NotNull(),
			schema.Column("fencing_revision", schema.BigInt()).NotNull(), schema.Column("status", schema.TextKey(32)).NotNull(),
			schema.Column("error_code", schema.TextKey(64)).NotNull(), schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("delivered_at_ms", schema.BigInt()).NotNull(), schema.Column("completed_at_ms", schema.BigInt()).NotNull(),
			schema.Column("traceparent", schema.TextKey(64)).NotNull(),
			schema.Column("attempt", schema.BigInt()).NotNull(),
			schema.Column("queue_wait_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "command_id").Unique("command_id").Unique("tenant_id", "runtime_id", "fencing_revision", "command_type"),
		schema.NewTable(repository.renderer, nodeTable).IfNotExists().Columns(
			schema.Column("node_id", schema.TextKey(191)).NotNull(), schema.Column("public_key", schema.TextKey(256)).NotNull(),
			schema.Column("registration_issued_at_ms", schema.BigInt()).NotNull(), schema.Column("heartbeat_sequence", schema.BigInt()).NotNull(),
			schema.Column("status", schema.TextKey(32)).NotNull(), schema.Column("descriptor_json", schema.Text()).NotNull(),
			schema.Column("capabilities_json", schema.Text()).NotNull(), schema.Column("last_seen_at_ms", schema.BigInt()).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("node_id"),
		schema.NewTable(repository.renderer, launchReceiptTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("runtime_id", schema.TextKey(191)).NotNull(),
			schema.Column("owner_key", schema.TextKey(191)).NotNull(), schema.Column("node_id", schema.TextKey(191)).NotNull(),
			schema.Column("driver", schema.TextKey(32)).NotNull(), schema.Column("image_digest", schema.TextKey(71)).NotNull(),
			schema.Column("security_profile_revision", schema.TextKey(191)).NotNull(), schema.Column("network_policy_revision", schema.TextKey(191)).NotNull(),
			schema.Column("fencing_revision", schema.BigInt()).NotNull(), schema.Column("workload_id", schema.TextKey(191)).NotNull(),
			schema.Column("volume_id", schema.TextKey(191)).NotNull(), schema.Column("network_id", schema.TextKey(191)).NotNull(),
			schema.Column("launched_at_ms", schema.BigInt()).NotNull(), schema.Column("observed_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "runtime_id").Unique("node_id", "workload_id").Unique("node_id", "volume_id").Unique("node_id", "network_id"),
		schema.NewTable(repository.renderer, kubernetesReceiptTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("runtime_id", schema.TextKey(191)).NotNull(),
			schema.Column("owner_key", schema.TextKey(191)).NotNull(), schema.Column("driver", schema.TextKey(32)).NotNull(),
			schema.Column("image_digest", schema.TextKey(71)).NotNull(), schema.Column("security_profile_revision", schema.TextKey(191)).NotNull(),
			schema.Column("network_policy_revision", schema.TextKey(191)).NotNull(), schema.Column("fencing_revision", schema.BigInt()).NotNull(),
			schema.Column("pod_uid", schema.TextKey(191)).NotNull(), schema.Column("persistent_volume_claim_uid", schema.TextKey(191)).NotNull(),
			schema.Column("service_uid", schema.TextKey(191)).NotNull(), schema.Column("network_policy_uid", schema.TextKey(191)).NotNull(),
			schema.Column("launched_at_ms", schema.BigInt()).NotNull(), schema.Column("observed_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "runtime_id").Unique("pod_uid").Unique("persistent_volume_claim_uid").Unique("service_uid").Unique("network_policy_uid"),
		schema.NewTable(repository.renderer, managementRateLimitTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("endpoint_policy", schema.TextKey(191)).NotNull(), schema.Column("window_started_at_ms", schema.BigInt()).NotNull(),
			schema.Column("request_count", schema.BigInt()).NotNull(), schema.Column("revision", schema.BigInt()).NotNull(),
			schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "user_id", "endpoint_policy"),
		schema.NewTable(repository.renderer, managementSecurityTable).IfNotExists().Columns(
			schema.Column("event_id", schema.TextKey(64)).NotNull(), schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(), schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("endpoint_policy", schema.TextKey(191)).NotNull(), schema.Column("method", schema.TextKey(16)).NotNull(),
			schema.Column("reason", schema.TextKey(191)).NotNull(), schema.Column("origin_digest", schema.TextKey(64)).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
		schema.NewTable(repository.renderer, toolPolicyTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("revision", schema.TextKey(191)).NotNull(),
			schema.Column("default_action", schema.TextKey(32)).NotNull(), schema.Column("rules_json", schema.JSONText()).NotNull(),
			schema.Column("updated_by", schema.TextKey(191)).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id"),
		schema.NewTable(repository.renderer, toolPolicyChangeTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("revision", schema.TextKey(191)).NotNull(),
			schema.Column("previous_revision", schema.TextKey(191)).NotNull(),
			schema.Column("default_action", schema.TextKey(32)).NotNull(),
			schema.Column("rules_digest", schema.TextKey(64)).NotNull(),
			schema.Column("rules_json", schema.JSONText()).NotNull(),
			schema.Column("updated_by", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("idempotency_key", schema.TextKey(191)).NotNull(),
			schema.Column("request_digest", schema.TextKey(64)).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
			schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id").Unique("tenant_id", "revision").Unique("tenant_id", "updated_by", "idempotency_key"),
		schema.NewTable(repository.renderer, toolPolicyDecisionTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("tool_request_digest", schema.TextKey(64)).NotNull(),
			schema.Column("request_fingerprint", schema.TextKey(64)).NotNull(), schema.Column("approval_id", schema.TextKey(191)).NotNull(),
			schema.Column("workspace_id", schema.TextKey(191)).NotNull(), schema.Column("run_id", schema.TextKey(191)).NotNull(),
			schema.Column("policy_revision", schema.TextKey(191)).NotNull(), schema.Column("action", schema.TextKey(32)).NotNull(),
			schema.Column("reason_code", schema.TextKey(191)).NotNull(), schema.Column("decided_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "tool_request_digest"),
		schema.NewTable(repository.renderer, toolPolicyAuditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(), schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("tool_request_digest", schema.TextKey(64)).NotNull(), schema.Column("approval_id", schema.TextKey(191)).NotNull(),
			schema.Column("policy_revision", schema.TextKey(191)).NotNull(), schema.Column("action", schema.TextKey(32)).NotNull(),
			schema.Column("reason_code", schema.TextKey(191)).NotNull(), schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
	}
	statements := make([]string, 0, len(tables)+3)
	for _, table := range tables {
		statement, _, err := table.Build()
		if err != nil {
			return nil, err
		}
		statements = append(statements, statement)
	}
	indexes := []*schema.IndexBuilder{
		schema.NewIndex(repository.renderer, "idx_praxis_runtime_state", runtimeTable).Columns("tenant_id", "state", "updated_at_ms"),
		schema.NewIndex(repository.renderer, "idx_praxis_workspace_reconcile", workspaceTable).Columns("desired_state", "state", "updated_at_ms", "workspace_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_workspace_owner", workspaceTable).Columns("tenant_id", "owner_key", "workspace_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_session_locator_time", sessionLocatorTable).Columns("tenant_id", "last_observed_at_ms", "session_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_session_locator_workspace", sessionLocatorTable).Columns("tenant_id", "workspace_id", "last_observed_at_ms"),
		schema.NewIndex(repository.renderer, "idx_praxis_session_locator_user", sessionLocatorTable).Columns("tenant_id", "user_id", "last_observed_at_ms"),
		schema.NewIndex(repository.renderer, "idx_praxis_repository_connection", repositoryBindingTable).Columns("tenant_id", "connection_id", "active"),
		schema.NewIndex(repository.renderer, "idx_praxis_environment_blueprint_profile", environmentBlueprintTable).Columns("tenant_id", "execution_profile", "active", "blueprint_id", "version"),
		schema.NewIndex(repository.renderer, "idx_praxis_environment_owner", environmentTable).Columns("tenant_id", "owner_user_id", "active", "environment_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_environment_audit_time", environmentAuditTable).Columns("tenant_id", "occurred_at_ms", "event_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_runtime_command_delivery", commandTable).Columns("tenant_id", "status", "created_at_ms", "command_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_control_node_freshness", nodeTable).Columns("status", "last_seen_at_ms", "node_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_launch_receipt_node", launchReceiptTable).Columns("node_id", "observed_at_ms", "runtime_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_kubernetes_receipt_time", kubernetesReceiptTable).Columns("tenant_id", "observed_at_ms", "runtime_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_control_security_time", managementSecurityTable).Columns("occurred_at_ms", "event_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_repository_audit_time", repositoryAuditTable).Columns("tenant_id", "occurred_at_ms", "event_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_snapshot_node_delivery", snapshotTable).Columns("node_id", "state", "command_delivered_at_ms", "created_at_ms"),
		schema.NewIndex(repository.renderer, "idx_praxis_artifact_upload_expiry", artifactUploadTable).Columns("status", "expires_at_ms", "upload_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_artifact_security_owner", artifactSecurityEventTable).Columns("tenant_id", "runtime_id", "occurred_at_ms"),
		schema.NewIndex(repository.renderer, "idx_praxis_tool_policy_decision_time", toolPolicyDecisionTable).Columns("tenant_id", "decided_at_ms", "tool_request_digest"),
		schema.NewIndex(repository.renderer, "idx_praxis_tool_policy_change_time", toolPolicyChangeTable).Columns("tenant_id", "occurred_at_ms", "event_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_tool_policy_audit_time", toolPolicyAuditTable).Columns("tenant_id", "occurred_at_ms", "event_id"),
	}
	for _, index := range indexes {
		statement, _, err := repository.profile.ApplyCreateIndex(index).Build()
		if err != nil {
			return nil, err
		}
		statements = append(statements, statement)
	}
	return statements, nil
}

func (repository *SQLRepository) governanceProjectionStatements() ([]string, error) {
	tables := []*schema.TableBuilder{
		schema.NewTable(repository.renderer, approvalResolutionTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("approval_id", schema.TextKey(191)).NotNull(),
			schema.Column("expected_version", schema.BigInt()).NotNull(), schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("run_id", schema.TextKey(191)).NotNull(), schema.Column("tool_request_digest", schema.TextKey(64)).NotNull(),
			schema.Column("policy_revision", schema.TextKey(191)).NotNull(), schema.Column("challenge_id", schema.TextKey(191)).NotNull(),
			schema.Column("authority_kind", schema.TextKey(32)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("device_id", schema.TextKey(191)).NotNull(), schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("device_key_fingerprint", schema.TextKey(64)).NotNull(), schema.Column("decision", schema.TextKey(16)).NotNull(),
			schema.Column("responded_at_ms", schema.BigInt()).NotNull(), schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
			schema.Column("resolved_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "approval_id"),
		schema.NewTable(repository.renderer, runtimeFactCursorTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("last_sequence", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "workspace_id"),
		schema.NewTable(repository.renderer, consoleLifecycleProjectionTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("source_sequence", schema.BigInt()).NotNull(), schema.Column("source_event_id", schema.TextKey(191)).NotNull(),
			schema.Column("session_id", schema.TextKey(191)).NotNull(), schema.Column("fact_kind", schema.TextKey(64)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(), schema.Column("run_id", schema.TextKey(191)).NotNull(),
			schema.Column("approval_id", schema.TextKey(191)).NotNull(), schema.Column("previous_status", schema.TextKey(64)).NotNull(),
			schema.Column("current_status", schema.TextKey(64)).NotNull(), schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
			schema.Column("traceparent", schema.TextKey(64)).NotNull(), schema.Column("queue_wait_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "workspace_id", "source_sequence"),
		schema.NewTable(repository.renderer, businessNotificationTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("source_sequence", schema.BigInt()).NotNull(), schema.Column("source_event_id", schema.TextKey(191)).NotNull(),
			schema.Column("session_id", schema.TextKey(191)).NotNull(), schema.Column("notification_kind", schema.TextKey(64)).NotNull(),
			schema.Column("run_id", schema.TextKey(191)).NotNull(), schema.Column("approval_id", schema.TextKey(191)).NotNull(),
			schema.Column("status", schema.TextKey(64)).NotNull(), schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
			schema.Column("traceparent", schema.TextKey(64)).NotNull(), schema.Column("queue_wait_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "workspace_id", "source_sequence"),
	}
	statements := make([]string, 0, len(tables)+2)
	for _, table := range tables {
		statement, _, err := table.Build()
		if err != nil {
			return nil, err
		}
		statements = append(statements, statement)
	}
	indexes := []*schema.IndexBuilder{
		schema.NewIndex(repository.renderer, "idx_praxis_tool_policy_decision_approval", toolPolicyDecisionTable).Columns("tenant_id", "approval_id"),
		schema.NewIndex(repository.renderer, "idx_praxis_console_projection_time", consoleLifecycleProjectionTable).Columns("tenant_id", "workspace_id", "occurred_at_ms", "source_sequence"),
		schema.NewIndex(repository.renderer, "idx_praxis_business_notification_time", businessNotificationTable).Columns("tenant_id", "occurred_at_ms", "source_sequence"),
	}
	for _, index := range indexes {
		statement, _, err := repository.profile.ApplyCreateIndex(index).Build()
		if err != nil {
			return nil, err
		}
		statements = append(statements, statement)
	}
	return statements, nil
}

func (repository *SQLRepository) consumerProjectionStatements() ([]string, error) {
	tables := []*schema.TableBuilder{
		schema.NewTable(repository.renderer, externalAgentUsageCursorTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("last_sequence", schema.BigInt()).NotNull(), schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "workspace_id"),
		schema.NewTable(repository.renderer, verifiedDeliveryReceiptTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("run_id", schema.TextKey(191)).NotNull(), schema.Column("session_id", schema.TextKey(191)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("receipt_id", schema.TextKey(64)).NotNull(), schema.Column("commit_sha", schema.TextKey(64)).NotNull(),
			schema.Column("branch", schema.TextKey(256)).NotNull(), schema.Column("pr_number", schema.BigInt()).NotNull(),
			schema.Column("pr_url", schema.Text()).NotNull(), schema.Column("test_receipt_id", schema.TextKey(256)).NotNull(),
			schema.Column("deploy_receipt_id", schema.TextKey(256)).NotNull(), schema.Column("verified_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "workspace_id", "run_id"),
	}
	statements := make([]string, 0, len(tables)+1)
	for _, table := range tables {
		statement, _, err := table.Build()
		if err != nil {
			return nil, err
		}
		statements = append(statements, statement)
	}
	index := schema.NewIndex(repository.renderer, "idx_praxis_verified_delivery_receipt_time", verifiedDeliveryReceiptTable).
		Columns("tenant_id", "workspace_id", "verified_at_ms", "run_id")
	indexSQL, _, err := repository.profile.ApplyCreateIndex(index).Build()
	if err != nil {
		return nil, err
	}
	statements = append(statements, indexSQL)
	return statements, nil
}
