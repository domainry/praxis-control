package runtimeconnections

import (
	"context"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"net/http"
	"net/url"
	"time"
)

type GitSnapshot struct {
	Head, Branch, RemoteURL *string
	Changes                 []struct{ Path, Status string }
}

func (r *Registry) GitSnapshot(ctx context.Context, s gov.RunSource) (GitSnapshot, error) {
	var snapshot GitSnapshot
	evidence, err := r.FetchRuntimeExecutionEvidence(ctx, time.Now(), s.Tenant, s.Runtime, s.Workspace, s.Session, s.Run)
	fact := evidence.Repository
	age := time.Since(time.UnixMilli(evidence.ObservedAt))
	if err != nil || age > time.Minute || age < -time.Minute || evidence.RunStatus != domain.ExecutionRunCompleted || fact.Clean || fact.Head == nil || fact.Branch == nil || fact.ObservedChangeCount == 0 || fact.ObservedChangeCount > 100 {
		return snapshot, gov.ErrStale
	}
	if err = r.readWorkspace(ctx, s, "git", &snapshot); err != nil || snapshot.Head == nil || snapshot.Branch == nil || *snapshot.Head != *fact.Head || *snapshot.Branch != *fact.Branch || len(snapshot.Changes) != int(fact.ObservedChangeCount) {
		return GitSnapshot{}, gov.ErrStale
	}
	return snapshot, nil
}

func (r *Registry) GitFile(ctx context.Context, s gov.RunSource, path string) (string, error) {
	var file struct {
		Path, Encoding, Content string
		SizeBytes               *int
		Truncated               *bool
	}
	err := r.readWorkspace(ctx, s, "file?"+url.Values{"path": {path}}.Encode(), &file)
	if err != nil || file.Path != path || file.Encoding != "utf8" || file.Truncated == nil || *file.Truncated || file.SizeBytes == nil || *file.SizeBytes != len(file.Content) {
		return "", gov.ErrInvalid
	}
	return file.Content, nil
}
func (r *Registry) readWorkspace(ctx context.Context, s gov.RunSource, suffix string, out any) error {
	conn, err := r.ResolveVerified(ctx, time.Now(), s.Tenant, s.Runtime)
	if err != nil || conn.UserID != s.User {
		return gov.ErrDenied
	}
	_, err = r.runtimeRequest(ctx, conn, http.MethodGet, "/praxis/v1/workspaces/"+url.PathEscape(s.Workspace)+"/"+suffix, nil, http.StatusOK, out)
	return err
}
