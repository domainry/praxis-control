package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func (repository *SQLRepository) LoadToolPolicyDecisionByApproval(
	ctx context.Context,
	tenantID string,
	approvalID string,
) (domain.ToolPolicyDecision, error) {
	if repository == nil || ctx == nil || tenantID == "" || approvalID == "" {
		return domain.ToolPolicyDecision{}, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, toolPolicyDecisionTable).
		Columns("tenant_id", "approval_id", "workspace_id", "run_id", "tool_request_digest", "policy_revision", "action", "reason_code", "decided_at_ms").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("approval_id", approvalID))).
		OrderBy(query.Descending("decided_at_ms")).
		Limit(1).
		Build()
	if err != nil {
		return domain.ToolPolicyDecision{}, err
	}
	var decision domain.ToolPolicyDecision
	var action string
	var decidedAt int64
	err = repository.database.QueryRowContext(ctx, statement, arguments...).Scan(
		&decision.TenantID, &decision.ApprovalID, &decision.WorkspaceID, &decision.RunID,
		&decision.ToolRequestDigest, &decision.PolicyRevision, &action, &decision.ReasonCode, &decidedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ToolPolicyDecision{}, domain.ErrNotFound
	}
	if err != nil {
		return domain.ToolPolicyDecision{}, err
	}
	decision.Action = domain.ToolPolicyAction(action)
	decision.DecidedAt = time.UnixMilli(decidedAt).UTC()
	if decision.Validate() != nil {
		return domain.ToolPolicyDecision{}, errors.New("stored Tool Policy decision is invalid")
	}
	return decision, nil
}

func (repository *SQLRepository) ClaimApprovalResolution(
	ctx context.Context,
	record domain.ApprovalResolutionRecord,
) (domain.ApprovalResolutionRecord, bool, error) {
	if repository == nil || ctx == nil || record.Validate() != nil {
		return domain.ApprovalResolutionRecord{}, false, domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return domain.ApprovalResolutionRecord{}, false, err
	}
	defer transaction.Rollback(ctx)

	statement, arguments, err := query.NewInsertBuilder(repository.renderer, approvalResolutionTable).
		Columns(
			"tenant_id", "approval_id", "expected_version", "workspace_id", "run_id", "tool_request_digest",
			"policy_revision", "challenge_id", "authority_kind", "user_id", "device_id", "authorization_revision",
			"device_key_fingerprint", "decision", "responded_at_ms", "expires_at_ms", "resolved_at_ms",
		).
		Values(
			record.TenantID, record.ApprovalID, int64(record.ExpectedVersion), record.WorkspaceID, record.RunID,
			record.ToolRequestDigest, record.PolicyRevision, record.ChallengeID, record.AuthorityKind, record.UserID,
			record.DeviceID, record.AuthorizationRevision, record.DeviceKeyFingerprint, string(record.Decision),
			record.RespondedAt.UTC().UnixMilli(), record.ExpiresAt.UTC().UnixMilli(), record.ResolvedAt.UTC().UnixMilli(),
		).
		OnConflictDoNothing("tenant_id", "approval_id").
		Build()
	if err != nil {
		return domain.ApprovalResolutionRecord{}, false, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return domain.ApprovalResolutionRecord{}, false, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return domain.ApprovalResolutionRecord{}, false, err
	}
	if changed == 1 {
		if err := transaction.Commit(ctx); err != nil {
			return domain.ApprovalResolutionRecord{}, false, err
		}
		return record, false, nil
	}

	existing, err := repository.loadApprovalResolution(ctx, transaction, record.TenantID, record.ApprovalID)
	if err != nil {
		return domain.ApprovalResolutionRecord{}, false, err
	}
	if !existing.Equivalent(record) {
		return existing, false, domain.ErrConflict
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.ApprovalResolutionRecord{}, false, err
	}
	return existing, true, nil
}

func (repository *SQLRepository) loadApprovalResolution(
	ctx context.Context,
	database sqlhost.DBTX,
	tenantID string,
	approvalID string,
) (domain.ApprovalResolutionRecord, error) {
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, approvalResolutionTable).
		Columns(
			"tenant_id", "approval_id", "expected_version", "workspace_id", "run_id", "tool_request_digest",
			"policy_revision", "challenge_id", "authority_kind", "user_id", "device_id", "authorization_revision",
			"device_key_fingerprint", "decision", "responded_at_ms", "expires_at_ms", "resolved_at_ms",
		).
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("approval_id", approvalID))).
		Build()
	if err != nil {
		return domain.ApprovalResolutionRecord{}, err
	}
	var record domain.ApprovalResolutionRecord
	var expectedVersion, respondedAt, expiresAt, resolvedAt int64
	var decision string
	err = database.QueryRowContext(ctx, statement, arguments...).Scan(
		&record.TenantID, &record.ApprovalID, &expectedVersion, &record.WorkspaceID, &record.RunID,
		&record.ToolRequestDigest, &record.PolicyRevision, &record.ChallengeID, &record.AuthorityKind,
		&record.UserID, &record.DeviceID, &record.AuthorizationRevision, &record.DeviceKeyFingerprint,
		&decision, &respondedAt, &expiresAt, &resolvedAt,
	)
	if err != nil {
		return domain.ApprovalResolutionRecord{}, err
	}
	if expectedVersion < 0 {
		return domain.ApprovalResolutionRecord{}, errors.New("stored Approval resolution is invalid")
	}
	record.ExpectedVersion = uint64(expectedVersion)
	record.Decision = domain.ApprovalDecision(decision)
	record.RespondedAt = time.UnixMilli(respondedAt).UTC()
	record.ExpiresAt = time.UnixMilli(expiresAt).UTC()
	record.ResolvedAt = time.UnixMilli(resolvedAt).UTC()
	if record.Validate() != nil {
		return domain.ApprovalResolutionRecord{}, errors.New("stored Approval resolution is invalid")
	}
	return record, nil
}
