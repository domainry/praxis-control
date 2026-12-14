package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"database/sql"
	"encoding/hex"
	"errors"
	"time"

	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func (repository *SQLRepository) GetToolPolicy(ctx context.Context, tenantID string) (domain.ToolPolicy, error) {
	if repository == nil || ctx == nil || tenantID == "" {
		return domain.ToolPolicy{}, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, toolPolicyTable).
		Columns("tenant_id", "revision", "default_action", "rules_json", "updated_by", "updated_at_ms").
		Where(query.Equal("tenant_id", tenantID)).Build()
	if err != nil {
		return domain.ToolPolicy{}, err
	}
	policy, err := scanToolPolicy(repository.database.QueryRowContext(ctx, statement, arguments...))
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ToolPolicy{}, domain.ErrNotFound
	}
	return policy, err
}

func (repository *SQLRepository) PutToolPolicy(
	ctx context.Context,
	policy domain.ToolPolicy,
	expectedRevision string,
	mutation handlers.ManagedToolPolicyMutation,
) (domain.ToolPolicy, bool, error) {
	if repository == nil || ctx == nil || mutation.Validate(policy) != nil {
		return domain.ToolPolicy{}, false, domain.ErrInvalid
	}
	rules, err := domain.ToolPolicyRulesJSON(policy.Rules)
	if err != nil {
		return domain.ToolPolicy{}, false, err
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return domain.ToolPolicy{}, false, err
	}
	defer transaction.Rollback(ctx)
	if replayed, found, replayErr := repository.replayManagedToolPolicyMutation(ctx, transaction, mutation); replayErr != nil || found {
		return replayed, found, replayErr
	}
	existing, loadErr := repository.loadToolPolicy(ctx, transaction, policy.TenantID, true)
	previousRevision := ""
	switch {
	case errors.Is(loadErr, sql.ErrNoRows) && expectedRevision == "":
		statement, arguments, buildErr := query.NewInsertBuilder(repository.renderer, toolPolicyTable).
			Columns("tenant_id", "revision", "default_action", "rules_json", "updated_by", "updated_at_ms").
			Values(policy.TenantID, policy.Revision, string(policy.DefaultAction), rules, policy.UpdatedBy, policy.UpdatedAt.UTC().UnixMilli()).Build()
		if buildErr != nil {
			return domain.ToolPolicy{}, false, buildErr
		}
		if _, err := transaction.ExecContext(ctx, statement, arguments...); err != nil {
			if repository.profile.ClassifyError(err) == ormdriver.ErrorConstraintViolation {
				return domain.ToolPolicy{}, false, domain.ErrConflict
			}
			return domain.ToolPolicy{}, false, err
		}
	case loadErr != nil:
		return domain.ToolPolicy{}, false, loadErr
	case existing.Revision == policy.Revision:
		if !toolPoliciesEquivalent(existing, policy) {
			return domain.ToolPolicy{}, false, domain.ErrConflict
		}
		if err := transaction.Commit(ctx); err != nil {
			return domain.ToolPolicy{}, false, err
		}
		return existing, true, nil
	case existing.Revision != expectedRevision:
		return domain.ToolPolicy{}, false, domain.ErrConflict
	default:
		previousRevision = existing.Revision
		statement, arguments, buildErr := query.NewUpdateBuilder(repository.renderer, toolPolicyTable).
			Set("revision", policy.Revision).Set("default_action", string(policy.DefaultAction)).Set("rules_json", rules).
			Set("updated_by", policy.UpdatedBy).Set("updated_at_ms", policy.UpdatedAt.UTC().UnixMilli()).
			Where(query.And(query.Equal("tenant_id", policy.TenantID), query.Equal("revision", expectedRevision))).Build()
		if buildErr != nil {
			return domain.ToolPolicy{}, false, buildErr
		}
		result, executeErr := transaction.ExecContext(ctx, statement, arguments...)
		if executeErr != nil {
			return domain.ToolPolicy{}, false, executeErr
		}
		changed, rowsErr := result.RowsAffected()
		if rowsErr != nil || changed != 1 {
			return domain.ToolPolicy{}, false, domain.ErrConflict
		}
	}
	if err := repository.appendToolPolicyChangeAudit(ctx, transaction, policy, previousRevision, rules, mutation); err != nil {
		return domain.ToolPolicy{}, false, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.ToolPolicy{}, false, err
	}
	return policy, false, nil
}

func (repository *SQLRepository) replayManagedToolPolicyMutation(
	ctx context.Context,
	database sqlhost.DBTX,
	mutation handlers.ManagedToolPolicyMutation,
) (domain.ToolPolicy, bool, error) {
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, toolPolicyChangeTable).
		Columns("revision", "default_action", "rules_json", "updated_by", "authorization_revision", "request_digest", "updated_at_ms").
		Where(query.And(
			query.Equal("tenant_id", mutation.Principal.TenantID),
			query.Equal("updated_by", mutation.Principal.UserID),
			query.Equal("idempotency_key", mutation.IdempotencyKey),
		)).Build()
	if err != nil {
		return domain.ToolPolicy{}, false, err
	}
	var policy domain.ToolPolicy
	var defaultAction, rulesJSON, authorizationRevision, requestDigest string
	var updatedAt int64
	err = database.QueryRowContext(ctx, statement, arguments...).Scan(
		&policy.Revision, &defaultAction, &rulesJSON, &policy.UpdatedBy,
		&authorizationRevision, &requestDigest, &updatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ToolPolicy{}, false, nil
	}
	if err != nil {
		return domain.ToolPolicy{}, false, err
	}
	if subtle.ConstantTimeCompare([]byte(authorizationRevision), []byte(mutation.Principal.AuthorizationRevision)) != 1 ||
		subtle.ConstantTimeCompare([]byte(requestDigest), []byte(mutation.RequestDigest)) != 1 {
		return domain.ToolPolicy{}, false, domain.ErrIdempotencyConflict
	}
	policy.TenantID = mutation.Principal.TenantID
	policy.DefaultAction = domain.ToolPolicyAction(defaultAction)
	policy.UpdatedAt = time.UnixMilli(updatedAt).UTC()
	policy.Rules, err = domain.ParseToolPolicyRules(rulesJSON)
	if err != nil || mutation.Validate(policy) != nil {
		return domain.ToolPolicy{}, false, domain.ErrIdempotencyConflict
	}
	return policy, true, nil
}

func toolPoliciesEquivalent(left, right domain.ToolPolicy) bool {
	if left.TenantID != right.TenantID || left.Revision != right.Revision || left.DefaultAction != right.DefaultAction || left.UpdatedBy != right.UpdatedBy {
		return false
	}
	leftRules, leftErr := domain.ToolPolicyRulesJSON(left.Rules)
	rightRules, rightErr := domain.ToolPolicyRulesJSON(right.Rules)
	return leftErr == nil && rightErr == nil && leftRules == rightRules
}

func (repository *SQLRepository) appendToolPolicyChangeAudit(
	ctx context.Context,
	database sqlhost.DBTX,
	policy domain.ToolPolicy,
	previousRevision string,
	rules string,
	mutation handlers.ManagedToolPolicyMutation,
) error {
	digest := sha256.Sum256([]byte(rules))
	statement, arguments, err := query.NewInsertBuilder(repository.renderer, toolPolicyChangeTable).
		Columns(
			"tenant_id", "revision", "previous_revision", "default_action", "rules_digest", "rules_json",
			"updated_by", "authorization_revision", "idempotency_key", "request_digest", "occurred_at_ms", "updated_at_ms",
		).
		Values(
			policy.TenantID, policy.Revision, previousRevision, string(policy.DefaultAction), hex.EncodeToString(digest[:]), rules,
			policy.UpdatedBy, mutation.Principal.AuthorizationRevision, mutation.IdempotencyKey, mutation.RequestDigest,
			policy.UpdatedAt.UTC().UnixMilli(), policy.UpdatedAt.UTC().UnixMilli(),
		).Build()
	if err != nil {
		return err
	}
	_, err = database.ExecContext(ctx, statement, arguments...)
	return err
}

func (repository *SQLRepository) RecordToolPolicyDecision(
	ctx context.Context,
	fact domain.ToolRequestFact,
	decision domain.ToolPolicyDecision,
	requestFingerprint string,
) (domain.ToolPolicyDecision, bool, error) {
	if repository == nil || ctx == nil || fact.Validate(decision.DecidedAt) != nil || decision.Validate() != nil ||
		fact.ApprovalID != decision.ApprovalID || fact.WorkspaceID != decision.WorkspaceID || fact.RunID != decision.RunID ||
		fact.RequestDigest != decision.ToolRequestDigest || len(requestFingerprint) != 64 {
		return domain.ToolPolicyDecision{}, false, domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	defer transaction.Rollback(ctx)
	statement, arguments, err := query.NewInsertBuilder(repository.renderer, toolPolicyDecisionTable).
		Columns("tenant_id", "tool_request_digest", "request_fingerprint", "approval_id", "workspace_id", "run_id", "policy_revision", "action", "reason_code", "decided_at_ms").
		Values(decision.TenantID, decision.ToolRequestDigest, requestFingerprint, decision.ApprovalID, decision.WorkspaceID,
			decision.RunID, decision.PolicyRevision, string(decision.Action), decision.ReasonCode, decision.DecidedAt.UTC().UnixMilli()).
		OnConflictDoNothing("tenant_id", "tool_request_digest").Build()
	if err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	if changed == 1 {
		if err := repository.appendToolPolicyAudit(ctx, transaction, decision); err != nil {
			return domain.ToolPolicyDecision{}, false, err
		}
		if err := transaction.Commit(ctx); err != nil {
			return domain.ToolPolicyDecision{}, false, err
		}
		return decision, false, nil
	}
	stored, storedFingerprint, err := repository.loadToolPolicyDecision(ctx, transaction, decision.TenantID, decision.ToolRequestDigest)
	if err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	if subtle.ConstantTimeCompare([]byte(storedFingerprint), []byte(requestFingerprint)) != 1 || stored != decision {
		return domain.ToolPolicyDecision{}, false, domain.ErrIdempotencyConflict
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	return stored, true, nil
}

func (repository *SQLRepository) loadToolPolicy(ctx context.Context, database sqlhost.DBTX, tenantID string, lock bool) (domain.ToolPolicy, error) {
	builder := query.NewSelectBuilder(repository.renderer, toolPolicyTable).
		Columns("tenant_id", "revision", "default_action", "rules_json", "updated_by", "updated_at_ms").Where(query.Equal("tenant_id", tenantID))
	if lock {
		var err error
		builder, err = repository.profile.ApplyClaimLock(builder, false)
		if err != nil {
			return domain.ToolPolicy{}, err
		}
	}
	statement, arguments, err := builder.Build()
	if err != nil {
		return domain.ToolPolicy{}, err
	}
	return scanToolPolicy(database.QueryRowContext(ctx, statement, arguments...))
}

type toolPolicyScanner interface {
	Scan(...any) error
}

func scanToolPolicy(row toolPolicyScanner) (domain.ToolPolicy, error) {
	var policy domain.ToolPolicy
	var defaultAction, rules string
	var updatedAt int64
	if err := row.Scan(&policy.TenantID, &policy.Revision, &defaultAction, &rules, &policy.UpdatedBy, &updatedAt); err != nil {
		return domain.ToolPolicy{}, err
	}
	parsedRules, err := domain.ParseToolPolicyRules(rules)
	if err != nil {
		return domain.ToolPolicy{}, errors.New("stored Tool Policy is invalid")
	}
	policy.DefaultAction = domain.ToolPolicyAction(defaultAction)
	policy.Rules = parsedRules
	policy.UpdatedAt = time.UnixMilli(updatedAt).UTC()
	if policy.Validate() != nil {
		return domain.ToolPolicy{}, errors.New("stored Tool Policy is invalid")
	}
	return policy, nil
}

func (repository *SQLRepository) loadToolPolicyDecision(ctx context.Context, database sqlhost.DBTX, tenantID, digest string) (domain.ToolPolicyDecision, string, error) {
	statement, arguments, err := query.NewSelectBuilder(repository.renderer, toolPolicyDecisionTable).
		Columns("request_fingerprint", "tenant_id", "approval_id", "workspace_id", "run_id", "tool_request_digest", "policy_revision", "action", "reason_code", "decided_at_ms").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("tool_request_digest", digest))).Build()
	if err != nil {
		return domain.ToolPolicyDecision{}, "", err
	}
	var fingerprint string
	var decision domain.ToolPolicyDecision
	var action string
	var decidedAt int64
	if err := database.QueryRowContext(ctx, statement, arguments...).Scan(&fingerprint, &decision.TenantID, &decision.ApprovalID,
		&decision.WorkspaceID, &decision.RunID, &decision.ToolRequestDigest, &decision.PolicyRevision, &action, &decision.ReasonCode, &decidedAt); err != nil {
		return domain.ToolPolicyDecision{}, "", err
	}
	decision.Action = domain.ToolPolicyAction(action)
	decision.DecidedAt = time.UnixMilli(decidedAt).UTC()
	if decision.Validate() != nil {
		return domain.ToolPolicyDecision{}, "", errors.New("stored Tool Policy decision is invalid")
	}
	return decision, fingerprint, nil
}

func (repository *SQLRepository) appendToolPolicyAudit(ctx context.Context, database sqlhost.DBTX, decision domain.ToolPolicyDecision) error {
	statement, arguments, err := query.NewInsertBuilder(repository.renderer, toolPolicyAuditTable).
		Columns("tenant_id", "tool_request_digest", "approval_id", "policy_revision", "action", "reason_code", "occurred_at_ms").
		Values(decision.TenantID, decision.ToolRequestDigest, decision.ApprovalID, decision.PolicyRevision,
			string(decision.Action), decision.ReasonCode, decision.DecidedAt.UTC().UnixMilli()).Build()
	if err != nil {
		return err
	}
	_, err = database.ExecContext(ctx, statement, arguments...)
	return err
}
