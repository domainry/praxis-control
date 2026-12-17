package githubgov

import (
	"context"
	"log/slog"
	"net/url"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func (m Managed) trustedHead(state gov.State) gov.BranchHead {
	if state.TrustedHead != (gov.BranchHead{}) {
		return state.TrustedHead
	}
	return m.InitialHead
}

func (r Registry) readHead(ctx context.Context, m Managed, branch string) (gov.BranchHead, error) {
	var empty gov.BranchHead
	candidate := gov.BranchHead{Branch: branch, SHA: m.InitialHead.SHA}
	if !candidate.Valid() {
		return empty, gov.ErrInvalid
	}
	api, err := m.Merge.scoped(ctx, m.Scope, Merger, r.Transport, map[string]string{"contents": "read"})
	if err != nil {
		return empty, err
	}
	var ref struct {
		Ref    string
		Object struct{ SHA, Type string }
	}
	err = api.call(ctx, m.Scope, Merger, 0, "GET", repo(m.Scope)+"/git/ref/heads/"+url.PathEscape(branch), nil, &ref)
	candidate.SHA = ref.Object.SHA
	if err != nil || ref.Ref != "refs/heads/"+branch || ref.Object.Type != "commit" || !candidate.Valid() {
		return empty, gov.ErrStale
	}
	return candidate, nil
}

// The GitHub merge endpoint pins the PR head, not the base. Confirm the
// squash commit's only parent before advancing the trusted branch head.
func (r Registry) squashParent(ctx context.Context, m Managed, sha, base string) bool {
	if !commitPattern.MatchString(sha) || !commitPattern.MatchString(base) {
		return false
	}
	api, err := m.Merge.scoped(ctx, m.Scope, Merger, r.Transport, map[string]string{"contents": "read"})
	if err != nil {
		return false
	}
	var commit struct {
		SHA     string
		Parents []struct{ SHA string }
	}
	err = api.call(ctx, m.Scope, Merger, 0, "GET", repo(m.Scope)+"/git/commits/"+sha, nil, &commit)
	return err == nil && commit.SHA == sha && len(commit.Parents) == 1 && commit.Parents[0].SHA == base
}

func (r Registry) inspectHead(ctx context.Context, m Managed) (gov.BranchHead, error) {
	api, err := r.reader(ctx, m)
	if err != nil {
		return gov.BranchHead{}, err
	}
	info, err := api.Inspect(ctx, m.Scope)
	if err != nil || !strings.EqualFold(info.FullName, m.FullName) {
		return gov.BranchHead{}, gov.ErrStale
	}
	return r.readHead(ctx, m, info.DefaultBranch)
}

func (r Registry) auditHead(ctx context.Context, m Managed, now time.Time) error {
	if m.Protection == nil {
		return nil
	}
	events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
	if err != nil {
		return err
	}
	// A PUT may already have advanced the ref while its readback is in flight.
	for _, pending := range pendingCommands(events) {
		if pending.Operation == "merge" {
			return nil
		}
	}
	state := gov.Project(m.Scope, events, now)
	check := gov.HeadCheck{Expected: m.trustedHead(state)}
	check.Actual, err = r.inspectHead(ctx, m)
	kind := "head-drift"
	switch {
	case err != nil:
		kind = "head-unverified"
	case check.Actual == check.Expected && state.HeadIncident == nil:
		if state.TrustedHead.Valid() {
			return nil
		}
		kind = "head-baseline"
	}
	if state.HeadIncident != nil && *state.HeadIncident == check {
		return err
	}
	fp := digest([]any{m.Scope, kind, check, len(events)})
	e := gov.Event{Scope: m.Scope, Sequence: int64(len(events) + 1), Kind: kind, Actor: "reconciliation", At: now, ID: "head-" + fp, Digest: fp, HeadCheck: &check}
	if appendErr := r.Journal.Append(ctx, e); appendErr != nil {
		return appendErr
	}
	if kind != "head-baseline" {
		slog.Error("GitHub default branch requires verification, repository frozen", "repository_id", m.Scope.RepoID, "reason", kind, "expected", check.Expected.SHA, "actual", check.Actual.SHA)
	}
	return err
}

func mergeHeadCheck(proof gov.Evidence, sha string) *gov.HeadCheck {
	return &gov.HeadCheck{Expected: gov.BranchHead{Branch: proof.Branch, SHA: proof.Base}, Actual: gov.BranchHead{Branch: proof.Branch, SHA: sha}}
}
