package runtimecontrol

import (
	"context"
	"crypto/subtle"
	"database/sql"
	"errors"
	"time"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type artifactUploadRecord struct {
	UploadID    string
	TokenDigest string
	TenantID    string
	SnapshotID  string
	RuntimeID   domain.RuntimeID
	NodeID      domain.NodeID
	Purpose     string
	Status      string
	MaxBytes    int64
	ExpiresAt   time.Time
}

func loadArtifactUpload(
	ctx context.Context,
	database sqlhost.DBTX,
	renderer query.Renderer,
	uploadID string,
) (artifactUploadRecord, error) {
	statement, arguments, err := query.NewSelectBuilder(renderer, artifactUploadTable).Columns(
		"upload_id", "token_digest", "tenant_id", "node_snapshot_id", "runtime_id", "node_id", "purpose", "status", "max_bytes", "expires_at_ms",
	).Where(query.Equal("upload_id", uploadID)).Build()
	if err != nil {
		return artifactUploadRecord{}, err
	}
	var record artifactUploadRecord
	var runtimeID, nodeID string
	var expiresAt int64
	if err := database.QueryRowContext(ctx, statement, arguments...).Scan(
		&record.UploadID, &record.TokenDigest, &record.TenantID, &record.SnapshotID, &runtimeID, &nodeID,
		&record.Purpose, &record.Status, &record.MaxBytes, &expiresAt,
	); err != nil {
		return artifactUploadRecord{}, err
	}
	record.RuntimeID = domain.RuntimeID(runtimeID)
	record.NodeID = domain.NodeID(nodeID)
	record.ExpiresAt = time.UnixMilli(expiresAt).UTC()
	return record, nil
}

func appendArtifactSecurityEvent(ctx context.Context, database sqlhost.DBTX, renderer query.Renderer, event domain.ArtifactSecurityEvent) error {
	if ctx == nil || database == nil || renderer == nil || event.Validate() != nil {
		return domain.ErrInvalid
	}
	statement, arguments, err := query.NewInsertBuilder(renderer, artifactSecurityEventTable).Columns(
		"tenant_id", "runtime_id", "node_id", "event", "outcome", "reason",
		"upload_digest", "snapshot_digest", "purpose", "occurred_at_ms",
	).Values(
		event.TenantID, string(event.RuntimeID), string(event.NodeID), string(event.Event), string(event.Outcome), string(event.Reason),
		event.UploadDigest, event.SnapshotDigest, event.Purpose, event.OccurredAt.UTC().UnixMilli(),
	).Build()
	if err != nil {
		return err
	}
	result, err := database.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return err
	}
	changed, err := result.RowsAffected()
	if err != nil || changed != 1 {
		return errors.New("Artifact security event was not persisted")
	}
	return nil
}

func artifactEvent(
	record artifactUploadRecord,
	eventType domain.ArtifactSecurityEventType,
	outcome domain.ArtifactSecurityOutcome,
	reason domain.ArtifactSecurityReason,
	occurredAt time.Time,
) (domain.ArtifactSecurityEvent, error) {
	return domain.NewArtifactSecurityEvent(
		record.TenantID, record.RuntimeID, record.NodeID, record.UploadID, record.SnapshotID,
		eventType, outcome, reason, occurredAt,
	)
}

func (repository *SQLRepository) recordArtifactRejection(
	ctx context.Context,
	record artifactUploadRecord,
	reason domain.ArtifactSecurityReason,
	now time.Time,
) {
	event, err := artifactEvent(record, domain.ArtifactAccessRejected, domain.ArtifactSecurityDenied, reason, now)
	if err != nil {
		return
	}
	auditContext, cancel := context.WithTimeout(context.WithoutCancel(ctx), 500*time.Millisecond)
	defer cancel()
	_ = appendArtifactSecurityEvent(auditContext, repository.database, repository.renderer, event)
}

func artifactRejectionReason(record artifactUploadRecord, tokenDigest string, now time.Time) domain.ArtifactSecurityReason {
	if len(record.TokenDigest) != len(tokenDigest) || subtle.ConstantTimeCompare([]byte(record.TokenDigest), []byte(tokenDigest)) != 1 {
		return domain.ArtifactSecurityTokenMismatch
	}
	if record.Purpose != "runtime_snapshot" {
		return domain.ArtifactSecurityPurposeMismatch
	}
	if record.Status != "issued" {
		return domain.ArtifactSecurityAlreadyConsumed
	}
	if !record.ExpiresAt.After(now.UTC()) {
		return domain.ArtifactSecurityExpired
	}
	return ""
}

func isArtifactNotFound(err error) bool { return errors.Is(err, sql.ErrNoRows) }
