package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

const journalTable = "praxis_github_events"

func (r *SQLRepository) prepareGitHub(ctx context.Context, m MigrationRegistrar) error {
	statement, _, err := schema.NewTable(r.renderer, journalTable).IfNotExists().Columns(
		schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
		schema.Column("repo_id", schema.BigInt()).NotNull(),
		schema.Column("seq", schema.BigInt()).NotNull(),
		schema.Column("event_id", schema.TextKey(191)).NotNull(),
		schema.Column("event_json", schema.Text()).NotNull(),
	).PrimaryKey("tenant_id", "repo_id", "seq").Unique("tenant_id", "repo_id", "event_id").Build()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(statement))
	return m.ApplyOwnedMigration(ctx, migrationOwner, 4, "github_events", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		_, err := r.database.ExecContext(ctx, statement)
		return err
	})
}
func (r *SQLRepository) Events(ctx context.Context, tenant string, id int64) ([]gov.Event, error) {
	stmt, args, err := query.NewSelectBuilder(r.renderer, journalTable).Columns("event_json").Where(query.And(query.Equal("tenant_id", tenant), query.Equal("repo_id", id))).OrderBy(query.AscendingExpression(query.Column("seq"))).Build()
	if err != nil {
		return nil, err
	}
	rows, err := r.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	result := []gov.Event{}
	for rows.Next() {
		var raw string
		var e gov.Event
		if err := rows.Scan(&raw); err != nil {
			return nil, err
		}
		if json.Unmarshal([]byte(raw), &e) != nil || !e.Valid() || e.Scope.Tenant != tenant || e.Scope.RepoID != id || e.Sequence != int64(len(result)+1) {
			return nil, gov.ErrInvalid
		}
		result = append(result, e)
	}
	return result, rows.Err()
}
func (r *SQLRepository) Append(ctx context.Context, e gov.Event) error {
	if !e.Valid() {
		return gov.ErrInvalid
	}
	raw, err := json.Marshal(e)
	if err != nil {
		return err
	}
	tx, err := r.profile.BeginWrite(ctx, r.database)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	stmt, args, err := query.NewSelectBuilder(r.renderer, journalTable).Columns("seq").Where(query.And(query.Equal("tenant_id", e.Scope.Tenant), query.Equal("repo_id", e.Scope.RepoID))).OrderBy(query.DescendingExpression(query.Column("seq"))).Limit(1).Build()
	if err != nil {
		return err
	}
	rows, err := tx.QueryContext(ctx, stmt, args...)
	if err != nil {
		return err
	}
	var seq int64

	if rows.Next() {
		err = rows.Scan(&seq)
	}
	if err == nil {
		err = rows.Err()
	}
	rows.Close()
	if err != nil {
		return err
	}
	if seq+1 != e.Sequence {
		return gov.ErrStale
	}
	stmt, args, err = query.NewInsertBuilder(r.renderer, journalTable).Columns("tenant_id", "repo_id", "seq", "event_id", "event_json").Values(e.Scope.Tenant, e.Scope.RepoID, e.Sequence, e.ID, string(raw)).Build()
	if err != nil {
		return err
	}
	if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
