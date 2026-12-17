package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"time"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

const challengeTable = "praxis_github_challenges"

func (r *SQLRepository) prepareGitHubChallenges(ctx context.Context, m MigrationRegistrar) error {
	stmt, _, err := schema.NewTable(r.renderer, challengeTable).IfNotExists().Columns(
		schema.Column("challenge_hash", schema.TextKey(64)).NotNull(),
		schema.Column("intent_hash", schema.TextKey(64)).NotNull(),
		schema.Column("expires_at", schema.BigInt()).NotNull(),
	).PrimaryKey("challenge_hash").Build()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(stmt))
	return m.ApplyOwnedMigration(ctx, migrationOwner, 5, "github_challenges", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		_, err := r.database.ExecContext(ctx, stmt)
		return err
	})
}

func (r *SQLRepository) SaveGitHubChallenge(ctx context.Context, id, intent string, expires time.Time) error {
	stmt, args, err := query.NewDeleteBuilder(r.renderer, challengeTable).Where(query.LessThanOrEqual("expires_at", time.Now().UnixMilli())).Build()
	if err != nil {
		return err
	}
	if _, err = r.database.ExecContext(ctx, stmt, args...); err != nil {
		return err
	}
	stmt, args, err = query.NewInsertBuilder(r.renderer, challengeTable).Columns("challenge_hash", "intent_hash", "expires_at").Values(id, intent, expires.UnixMilli()).Build()
	if err != nil {
		return err
	}
	_, err = r.database.ExecContext(ctx, stmt, args...)
	return err
}

// Only one replica can proceed to OTP verification, including failed attempts.
func (r *SQLRepository) ConsumeGitHubChallenge(ctx context.Context, id, intent string) error {
	stmt, args, err := query.NewDeleteBuilder(r.renderer, challengeTable).Where(query.And(query.Equal("challenge_hash", id), query.Equal("intent_hash", intent), query.GreaterThan("expires_at", time.Now().UnixMilli()))).Build()
	if err != nil {
		return err
	}
	result, err := r.database.ExecContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	count, err := result.RowsAffected()
	if err != nil || count != 1 {
		return gov.ErrDenied
	}
	return nil
}
