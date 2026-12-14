package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func (repository *SQLRepository) RecordVerifiedDeliveryReceipt(
	ctx context.Context,
	receipt domain.VerifiedDeliveryReceipt,
) (domain.VerifiedDeliveryReceipt, bool, error) {
	if repository == nil || ctx == nil || receipt.Validate() != nil {
		return domain.VerifiedDeliveryReceipt{}, false, domain.ErrInvalid
	}
	transaction, err := repository.profile.BeginWrite(ctx, repository.database)
	if err != nil {
		return domain.VerifiedDeliveryReceipt{}, false, err
	}
	defer transaction.Rollback(ctx)

	existing, found, err := loadDeliveryReceipt(ctx, transaction, repository.renderer, receipt.TenantID, receipt.WorkspaceID, receipt.RunID)
	if err != nil {
		return domain.VerifiedDeliveryReceipt{}, false, err
	}
	if found {
		if existing.Equivalent(receipt) {
			return existing, true, nil
		}
		return existing, false, domain.ErrConflict
	}

	stmt, args, err := query.NewInsertBuilder(repository.renderer, verifiedDeliveryReceiptTable).
		Columns(
			"tenant_id", "workspace_id", "run_id", "session_id", "runtime_id", "user_id",
			"receipt_id", "commit_sha", "branch", "pr_number", "pr_url",
			"test_receipt_id", "deploy_receipt_id", "verified_at_ms",
		).
		Values(
			receipt.TenantID, string(receipt.WorkspaceID), receipt.RunID, receipt.SessionID,
			string(receipt.RuntimeID), receipt.UserID, receipt.ReceiptID, receipt.CommitSHA,
			receipt.Branch, int64(receipt.PullRequestNumber), receipt.PullRequestURL,
			receipt.TestReceiptID, receipt.DeployReceiptID, receipt.VerifiedAt.UTC().UnixMilli(),
		).
		OnConflictDoNothing("tenant_id", "workspace_id", "run_id").
		Build()
	if err != nil {
		return domain.VerifiedDeliveryReceipt{}, false, err
	}
	res, err := transaction.ExecContext(ctx, stmt, args...)
	if err != nil {
		return domain.VerifiedDeliveryReceipt{}, false, err
	}
	changed, rowsErr := res.RowsAffected()
	if rowsErr != nil {
		return domain.VerifiedDeliveryReceipt{}, false, rowsErr
	}
	if changed == 0 {
		raced, racedFound, loadErr := loadDeliveryReceipt(ctx, transaction, repository.renderer, receipt.TenantID, receipt.WorkspaceID, receipt.RunID)
		if loadErr != nil || !racedFound {
			return domain.VerifiedDeliveryReceipt{}, false, domain.ErrConflict
		}
		if raced.Equivalent(receipt) {
			return raced, true, nil
		}
		return raced, false, domain.ErrConflict
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.VerifiedDeliveryReceipt{}, false, err
	}
	return receipt, false, nil
}

func (repository *SQLRepository) GetVerifiedDeliveryReceipt(
	ctx context.Context,
	tenantID string,
	workspaceID domain.WorkspaceID,
	runID string,
) (domain.VerifiedDeliveryReceipt, error) {
	if repository == nil || ctx == nil || tenantID == "" || workspaceID.Validate() != nil || runID == "" {
		return domain.VerifiedDeliveryReceipt{}, domain.ErrInvalid
	}
	receipt, found, err := loadDeliveryReceipt(ctx, repository.database, repository.renderer, tenantID, workspaceID, runID)
	if err != nil {
		return domain.VerifiedDeliveryReceipt{}, err
	}
	if !found {
		return domain.VerifiedDeliveryReceipt{}, domain.ErrNotFound
	}
	return receipt, nil
}

type queryRowContext interface {
	QueryRowContext(context.Context, string, ...any) *sql.Row
}

func loadDeliveryReceipt(
	ctx context.Context,
	source queryRowContext,
	renderer query.Renderer,
	tenantID string,
	workspaceID domain.WorkspaceID,
	runID string,
) (domain.VerifiedDeliveryReceipt, bool, error) {
	statement, arguments, err := query.NewSelectBuilder(renderer, verifiedDeliveryReceiptTable).
		Columns(
			"tenant_id", "workspace_id", "run_id", "session_id", "runtime_id", "user_id",
			"receipt_id", "commit_sha", "branch", "pr_number", "pr_url",
			"test_receipt_id", "deploy_receipt_id", "verified_at_ms",
		).
		Where(query.And(
			query.Equal("tenant_id", tenantID),
			query.Equal("workspace_id", string(workspaceID)),
			query.Equal("run_id", runID),
		)).
		Build()
	if err != nil {
		return domain.VerifiedDeliveryReceipt{}, false, err
	}
	var item domain.VerifiedDeliveryReceipt
	var workspaceValue, runtimeValue string
	var prNumber, verifiedAt int64
	err = source.QueryRowContext(ctx, statement, arguments...).Scan(
		&item.TenantID, &workspaceValue, &item.RunID, &item.SessionID, &runtimeValue, &item.UserID,
		&item.ReceiptID, &item.CommitSHA, &item.Branch, &prNumber, &item.PullRequestURL,
		&item.TestReceiptID, &item.DeployReceiptID, &verifiedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.VerifiedDeliveryReceipt{}, false, nil
	}
	if err != nil {
		return domain.VerifiedDeliveryReceipt{}, false, err
	}
	if prNumber < 0 || verifiedAt <= 0 {
		return domain.VerifiedDeliveryReceipt{}, false, errors.New("stored verified delivery receipt is invalid")
	}
	item.WorkspaceID = domain.WorkspaceID(workspaceValue)
	item.RuntimeID = domain.RuntimeID(runtimeValue)
	item.PullRequestNumber = uint64(prNumber)
	item.VerifiedAt = time.UnixMilli(verifiedAt).UTC()
	if item.Validate() != nil {
		return domain.VerifiedDeliveryReceipt{}, false, errors.New("stored verified delivery receipt is invalid")
	}
	return item, true, nil
}
