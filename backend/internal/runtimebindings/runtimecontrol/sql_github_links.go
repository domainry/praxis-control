package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

const linksTable = "praxis_github_account_links"

func (r *SQLRepository) prepareGitHubLinks(ctx context.Context, m MigrationRegistrar) error {
	stmt, _, err := schema.NewTable(r.renderer, linksTable).IfNotExists().Columns(
		schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
		schema.Column("user_id", schema.TextKey(191)).NotNull(),
		schema.Column("github_id", schema.BigInt()).NotNull(),
		schema.Column("revision", schema.BigInt()).NotNull(),
		schema.Column("login", schema.TextKey(191)).NotNull(),
		schema.Column("at_ms", schema.BigInt()).NotNull(),
		schema.Column("request_digest", schema.TextKey(64)).NotNull(),
	).PrimaryKey("tenant_id", "user_id", "revision").Unique("tenant_id", "github_id", "revision").Unique("request_digest").Build()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(stmt))
	return m.ApplyOwnedMigration(ctx, migrationOwner, 6, "github_account_links", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		_, err := r.database.ExecContext(ctx, stmt)
		return err
	})
}
func (r *SQLRepository) GitHubLinks(ctx context.Context, tenant string) (map[string]gov.AccountLink, error) {
	stmt, args, err := query.NewSelectBuilder(r.renderer, linksTable).Columns("user_id", "github_id", "login", "revision", "at_ms", "request_digest").Where(query.Equal("tenant_id", tenant)).OrderBy(query.AscendingExpression(query.Column("revision"))).Build()
	if err != nil {
		return nil, err
	}
	rows, err := r.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]gov.AccountLink{}
	for rows.Next() {
		var v gov.AccountLink
		if err := rows.Scan(&v.User, &v.ID, &v.Login, &v.Revision, &v.At, &v.Request); err != nil {
			return nil, err
		}
		if !validTransition(out[v.User], v) {
			return nil, gov.ErrInvalid
		}
		out[v.User] = v
	}
	return out, rows.Err()
}
func validTransition(prev, v gov.AccountLink) bool {
	return v.ID > 0 && v.User != "" && v.Login != "" && v.At > 0 && len(v.Request) == 64 && prev.Revision+1 == v.Revision && (prev.ID == 0 || prev.ID == v.ID)
}
func (r *SQLRepository) AppendGitHubLink(ctx context.Context, tenant string, v gov.AccountLink) error {
	prev, err := r.GitHubLinks(ctx, tenant)
	if err != nil {
		return err
	}
	if tenant == "" || !validTransition(prev[v.User], v) {
		return gov.ErrStale
	}
	// Both sides must start at revision 1. The two unique revision constraints
	// reject simultaneous claims, including requests from another Control replica.
	stmt, args, err := query.NewInsertBuilder(r.renderer, linksTable).Columns("tenant_id", "user_id", "github_id", "login", "revision", "at_ms", "request_digest").Values(tenant, v.User, v.ID, v.Login, v.Revision, v.At, v.Request).Build()
	if err != nil {
		return err
	}
	_, err = r.database.ExecContext(ctx, stmt, args...)
	if err != nil {
		return gov.ErrStale
	}
	return nil
}
