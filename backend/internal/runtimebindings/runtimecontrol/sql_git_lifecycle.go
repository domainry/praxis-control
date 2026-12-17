package runtimecontrol

import (
	"context"
	"database/sql"
	"errors"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func (r *SQLRepository) GitImpact(ctx context.Context, tenant, id string) (domain.GitImpact, error) {
	return r.gitImpact(ctx, r.database, tenant, id)
}

func (r *SQLRepository) gitImpact(ctx context.Context, db sqlhost.DBTX, tenant, id string) (domain.GitImpact, error) {
	impact := domain.GitImpact{Bindings: []domain.GitBindingImpact{}, Environments: []domain.GitEnvironmentImpact{}}
	if !domain.ValidScopeIdentifier(id) || !domain.ValidScopeIdentifier(tenant) {
		return impact, domain.ErrInvalid
	}
	stmt, args, err := query.NewSelectBuilder(r.renderer, gitConnectionTable).Columns("revision", "active", "updated_at_ms").Where(query.And(query.Equal("tenant_id", tenant), query.Equal("connection_id", id), query.Equal("deleted", false))).Build()
	if err != nil {
		return impact, err
	}
	if err = db.QueryRowContext(ctx, stmt, args...).Scan(&impact.Revision, &impact.Active, &impact.UpdatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return impact, domain.ErrNotFound
		}
		return impact, err
	}
	stmt, args, err = query.NewSelectBuilder(r.renderer, repositoryBindingTable).Columns("repository_binding_id", "repository_path", "revision").Where(query.And(query.Equal("tenant_id", tenant), query.Equal("connection_id", id))).Build()
	if err != nil {
		return impact, err
	}
	rows, err := db.QueryContext(ctx, stmt, args...)
	if err != nil {
		return impact, err
	}
	defer rows.Close()
	for rows.Next() {
		var b domain.GitBindingImpact
		if err = rows.Scan(&b.ID, &b.Path, &b.Revision); err != nil {
			return impact, err
		}
		impact.Bindings = append(impact.Bindings, b)
	}
	if err = rows.Err(); err != nil {
		return impact, err
	}
	eq := func(a, b, column string) query.Predicate {
		return query.EqualExpressions(query.QualifiedColumn(a, column), query.QualifiedColumn(b, column))
	}
	stmt, args, err = query.NewSelectBuilder(r.renderer, environmentTable).Alias("e").Projections(qualified("e", "environment_id"), qualified("e", "display_name")).Join(
		query.InnerJoin(environmentBlueprintTable, "p", query.And(eq("e", "p", "tenant_id"), eq("e", "p", "blueprint_id"), query.EqualExpressions(query.QualifiedColumn("e", "blueprint_version"), query.QualifiedColumn("p", "version")))),
		query.InnerJoin(repositoryBindingTable, "b", query.And(eq("p", "b", "tenant_id"), eq("p", "b", "repository_binding_id"))),
	).Where(query.And(query.EqualValue(query.QualifiedColumn("e", "tenant_id"), tenant), query.EqualValue(query.QualifiedColumn("b", "connection_id"), id))).Build()
	if err != nil {
		return impact, err
	}
	envs, err := db.QueryContext(ctx, stmt, args...)
	if err != nil {
		return impact, err
	}
	defer envs.Close()
	for envs.Next() {
		var e domain.GitEnvironmentImpact
		if err = envs.Scan(&e.ID, &e.Name); err != nil {
			return impact, err
		}
		impact.Environments = append(impact.Environments, e)
	}
	if err = envs.Err(); err != nil {
		return impact, err
	}
	impact.Seal(tenant, id)
	return impact, nil
}

func (r *SQLRepository) ChangeGitConnection(ctx context.Context, change domain.GitChange, m domain.RepositoryMutation) (bool, error) {
	if change.Validate() != nil || m.Validate() != nil || change.Digest() != m.RequestDigest || change.ID != m.ResourceID || m.ResourceRevision != change.Fingerprint || m.Operation != "git_connection."+change.Action {
		return false, domain.ErrInvalid
	}
	tx, err := r.profile.BeginWrite(ctx, r.database)
	if err != nil {
		return false, err
	}
	defer tx.Rollback(ctx)
	if replay, err := r.repositoryCommandReplay(ctx, tx, m); err != nil || replay {
		return replay, err
	}
	current, err := r.loadGitProviderConnection(ctx, tx, m.TenantID, change.ID)
	if err != nil {
		return false, err
	}
	impact, err := r.gitImpact(ctx, tx, m.TenantID, change.ID)
	if err != nil {
		return false, err
	}
	next, err := change.Apply(current, impact)
	if err != nil {
		return false, err
	}
	now := max(m.OccurredAt.UnixMilli(), impact.UpdatedAt+1)
	filter := query.And(query.Equal("tenant_id", m.TenantID), query.Equal("connection_id", change.ID))
	stmt, args, err := query.NewUpdateBuilder(r.renderer, gitConnectionTable).Set("active", next.Active).Set("deleted", change.Action == "delete").
		Set("upstream_origin", next.UpstreamOrigin).Set("credential_secret_id", next.CredentialSecretID).Set("credential_grant_id", next.CredentialGrantID).
		Set("revision", next.Revision).Set("updated_at_ms", now).Where(query.And(filter, query.Equal("deleted", false), query.Equal("updated_at_ms", impact.UpdatedAt), query.Equal("revision", impact.Revision))).Build()
	if err != nil {
		return false, err
	}
	result, err := tx.ExecContext(ctx, stmt, args...)
	if err != nil {
		return false, err
	}
	if changed, err := result.RowsAffected(); err != nil || changed != 1 {
		return false, domain.ErrConflict
	}
	if change.Action == "delete" {
		stmt, args, err = query.NewUpdateBuilder(r.renderer, repositoryBindingTable).Set("active", false).Set("updated_at_ms", now).Where(filter).Build()
		if err != nil {
			return false, err
		}
		if _, err = tx.ExecContext(ctx, stmt, args...); err != nil {
			return false, err
		}
	}
	for i, g := range change.Grants {
		stmt, args, err = query.NewUpdateBuilder(r.renderer, repositoryBindingTable).Set("credential_grant_id", g.GrantID).Set("updated_at_ms", now).Where(query.And(filter, query.Equal("repository_binding_id", g.ID), query.Equal("revision", impact.Bindings[i].Revision))).Build()
		if err != nil {
			return false, err
		}
		result, err = tx.ExecContext(ctx, stmt, args...)
		if err != nil {
			return false, err
		}
		if changed, err := result.RowsAffected(); err != nil || changed != 1 {
			return false, domain.ErrConflict
		}
	}
	if err = r.insertRepositoryMutation(ctx, tx, m); err != nil {
		return false, err
	}
	return false, tx.Commit(ctx)
}
