package githubgov

import (
	"context"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func (r Registry) Audit(ctx context.Context, tenant, user string, q gov.AuditQuery) (gov.AuditPage, error) {
	if r.Journal == nil || user == "" {
		return gov.AuditPage{}, gov.ErrDenied
	}
	for _, m := range r.Entries {
		if m.Scope.Tenant != tenant || m.Scope.RepoID != q.Repository || !m.Auditors[user] {
			continue
		}
		events, err := r.Journal.Events(ctx, tenant, q.Repository)
		if err != nil {
			return gov.AuditPage{}, err
		}
		return gov.Audit(m.Scope, m.FullName, events, q)
	}
	return gov.AuditPage{}, gov.ErrDenied
}
