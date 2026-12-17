package githubgov

import (
	"context"
	"crypto/ed25519"
	"encoding/json"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type Publication struct {
	Job                        gov.Job
	Binding, Revision, Runtime string
	Files                      map[string]string
}
type SignedPublication struct {
	Payload   []byte
	Signature []byte
}
type WorkspaceCheck func(context.Context, Publication, Managed) error

func validatePublication(m Managed, signed SignedPublication, now time.Time) (Publication, []string, error) {
	var p Publication
	if len(m.PublisherKey) != ed25519.PublicKeySize || len(signed.Payload) > 2<<20 || !ed25519.Verify(m.PublisherKey, signed.Payload, signed.Signature) || json.Unmarshal(signed.Payload, &p) != nil {
		return p, nil, gov.ErrDenied
	}
	j := p.Job
	if j.Initiator.GitHubID <= 0 || j.Initiator.User == "" || len(j.Operations) != 2 || j.Scope != m.Scope || j.Initiator != m.identity(j.Initiator.User) || j.Agent == "" || !m.Agents[j.Agent] || j.Until.After(now.Add(5*time.Minute)) || !j.Until.After(now) || !j.Operations[gov.Publish] || !j.Operations[gov.Read] || p.Binding == "" || p.Revision == "" || p.Runtime == "" || len(p.Files) == 0 || len(p.Files) > 100 {
		return p, nil, gov.ErrDenied
	}
	paths := make([]string, 0, len(p.Files))
	seen := map[string]bool{}
	for path, content := range p.Files {
		if strings.ContainsRune(content, 0) || !utf8.ValidString(content) || len(path) > 512 || seen[strings.ToLower(path)] {
			return p, nil, gov.ErrInvalid
		}
		for _, segment := range strings.Split(path, "/") {
			if segment == "" || segment != strings.TrimSpace(segment) || strings.HasSuffix(segment, ".") || strings.ContainsAny(segment, ":\r\n") {
				return p, nil, gov.ErrInvalid
			}
		}
		paths = append(paths, path)
		seen[strings.ToLower(path)] = true
	}
	sort.Strings(paths)
	return p, paths, nil
}
func (r Registry) Publish(ctx context.Context, signed SignedPublication, check WorkspaceCheck) (gov.Event, error) {
	var target struct{ Job struct{ Scope gov.Scope } }
	if len(signed.Payload) > 2<<20 || json.Unmarshal(signed.Payload, &target) != nil {
		return gov.Event{}, gov.ErrInvalid
	}
	if check == nil || r.Journal == nil {
		return gov.Event{}, gov.ErrDenied
	}
	for _, m := range r.Entries {
		if m.Scope != target.Job.Scope {
			continue
		}
		m, err := r.Linked(ctx, m)
		if err != nil {
			return gov.Event{}, err
		}
		p, paths, err := validatePublication(m, signed, time.Now())
		if err != nil {
			continue
		}
		if !m.publisherEnabled() {
			return gov.Event{}, gov.ErrDenied
		}
		j := p.Job
		ctx, cancel := context.WithDeadline(ctx, j.Until)
		defer cancel()
		events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
		if err != nil {
			return gov.Event{}, err
		}
		id := "publish-" + digest([]string{j.Task})
		for _, old := range events {
			if old.ID == id {
				if old.Digest != digest(signed.Payload) {
					return gov.Event{}, gov.ErrStale
				}
				for _, result := range events {
					if result.ID == "result-"+id {
						return result, nil
					}
				}
				return gov.Event{}, gov.ErrStale
			}
		}
		if len(pendingCommands(events)) != 0 {
			return gov.Event{}, gov.ErrStale
		}
		e := gov.Event{AppID: m.Code.AppID, Scope: m.Scope, Sequence: int64(len(events) + 1), ID: id, Kind: "publishing", Actor: j.Initiator.User, Subject: j.Task, Digest: digest(signed.Payload), At: time.Now().UTC(), Agent: j.Agent, Workspace: j.Workspace}
		if err = r.Journal.Append(ctx, e); err != nil {
			return gov.Event{}, err
		}
		var proof gov.Evidence
		number, err := r.publish(ctx, m, p, paths, check, &proof)
		e.Kind = "unverified"
		if err == nil {
			e.Kind = "published"
			e.Change = &gov.Change{Evidence: proof, JobTask: j.Task}
			e.Subject = strconv.FormatInt(number, 10)
		}
		e.ID = "result-" + id
		e.At = time.Now().UTC()
		events, err = r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
		if err != nil {
			return gov.Event{}, err
		}
		e.Sequence = int64(len(events) + 1)
		if err = r.Journal.Append(ctx, e); err != nil {
			return gov.Event{}, err
		}
		return e, nil
	}
	return gov.Event{}, gov.ErrDenied
}

func (m Managed) publisherEnabled() bool {
	return !(m.Frozen || m.Code.AppID <= 0 || m.CodeBotID <= 0 || m.CodeBotID == m.MergeBotID || m.Code.AppID == m.MergeAppID || m.Code.AppID == m.Admin.AppID)
}

// CanPublish rejects an unavailable Code App or insufficient rights before
// exposing the workbench preview. Publish repeats the checks at write time.
func (r Registry) CanPublish(ctx context.Context, m Managed, user string) error {
	if !m.publisherEnabled() {
		return gov.ErrDenied
	}
	reader, err := r.reader(ctx, m)
	if err != nil {
		return err
	}
	_, _, err = r.publicationAccess(ctx, reader, m, user)
	return err
}

func (r Registry) publicationAccess(ctx context.Context, reader Client, m Managed, user string) (gov.Access, string, error) {
	s := m.Scope
	if !r.unchanged(ctx, m) {
		return gov.Access{}, "", gov.ErrStale
	}
	inv, err := reader.Inventory(ctx, s)
	if err != nil || !strings.EqualFold(inv.Repository.FullName, m.FullName) {
		return gov.Access{}, "", gov.ErrDenied
	}
	plan, err := m.plan(inv)
	if err != nil || !plan.Current {
		return gov.Access{}, "", gov.ErrDenied
	}
	events, err := r.Journal.Events(ctx, s.Tenant, s.RepoID)
	if err != nil || gov.Project(s, events, time.Now()).Frozen {
		return gov.Access{}, "", gov.ErrDenied
	}
	a := m.access(user, inv.People)
	if !a.Allows(s, gov.Publish, time.Now()) || !a.Allows(s, gov.Read, time.Now()) {
		return gov.Access{}, "", gov.ErrDenied
	}
	return a, inv.Repository.DefaultBranch, nil
}

func (r Registry) publish(ctx context.Context, m Managed, p Publication, paths []string, check WorkspaceCheck, proof *gov.Evidence) (int64, error) {
	j, s := p.Job, m.Scope
	reader, err := r.reader(ctx, m)
	if err != nil {
		return 0, err
	}
	authorize := func() (string, string, error) {
		if err := check(ctx, p, m); err != nil {
			return "", "", err
		}
		access, branch, err := r.publicationAccess(ctx, reader, m, j.Initiator.User)
		if err != nil {
			return "", "", err
		}
		ref, err := j.PublishRef(access, j.Agent, j.Workspace, j.Task, j.BaseSHA, paths, time.Now())
		return ref, branch, err
	}
	ref, base, err := authorize()
	if err != nil {
		return 0, err
	}
	api, err := m.Code.scoped(ctx, s, Code, r.Transport, map[string]string{"contents": "write"})
	if err != nil {
		return 0, err
	}
	root := repo(s)
	verifyBase := func() error {
		events, err := r.Journal.Events(ctx, s.Tenant, s.RepoID)
		if err != nil {
			return err
		}
		state := gov.Project(s, events, time.Now())
		if state.Frozen || m.trustedHead(state) != (gov.BranchHead{Branch: base, SHA: j.BaseSHA}) {
			return gov.ErrStale
		}
		var branch struct{ Commit struct{ SHA string } }
		if err := api.call(ctx, s, Code, 0, "GET", root+"/branches/"+url.PathEscape(base), nil, &branch); err != nil || branch.Commit.SHA != j.BaseSHA {
			return gov.ErrStale
		}
		return nil
	}
	if err = verifyBase(); err != nil {
		return 0, err
	}
	var parent struct {
		SHA  string
		Tree struct{ SHA string }
	}
	if err = api.call(ctx, s, Code, 0, "GET", root+"/git/commits/"+j.BaseSHA, nil, &parent); err != nil || parent.SHA != j.BaseSHA || !commitPattern.MatchString(parent.Tree.SHA) {
		return 0, gov.ErrStale
	}
	modes, err := api.publicationModes(ctx, s, parent.Tree.SHA, paths)
	if err != nil {
		return 0, err
	}
	tree := []map[string]string{}
	for _, path := range paths {
		tree = append(tree, map[string]string{"path": path, "content": p.Files[path], "type": "blob", "mode": modes[path]})
	}
	var created, commit struct{ SHA string }
	if err = api.call(ctx, s, Code, 0, "POST", root+"/git/trees", map[string]any{"base_tree": parent.Tree.SHA, "tree": tree}, &created); err != nil || !commitPattern.MatchString(created.SHA) || created.SHA == parent.Tree.SHA {
		return 0, gov.ErrStale
	}
	title := "Praxis task " + j.Task
	if err = api.call(ctx, s, Code, 0, "POST", root+"/git/commits", map[string]any{"message": title, "parents": []string{j.BaseSHA}, "tree": created.SHA}, &commit); err != nil || !commitPattern.MatchString(commit.SHA) {
		return 0, gov.ErrStale
	}
	nextRef, nextBase, err := authorize()
	if err != nil || nextRef != ref || nextBase != base || verifyBase() != nil {
		return 0, gov.ErrStale
	}
	// Create only. Never PATCH or force an existing branch.
	var branch struct {
		Ref    string
		Object struct{ SHA string }
	}
	if err = api.call(ctx, s, Code, 0, "POST", root+"/git/refs", map[string]string{"ref": ref, "sha": commit.SHA}, &branch); err != nil || branch.Ref != ref || branch.Object.SHA != commit.SHA {
		return 0, gov.ErrStale
	}
	prOnly, err := m.Code.scoped(ctx, s, Code, r.Transport, map[string]string{"pull_requests": "write"})
	if err != nil {
		return 0, err
	}
	nextRef, nextBase, err = authorize()
	if err != nil || nextRef != ref || nextBase != base || verifyBase() != nil {
		return 0, gov.ErrStale
	}
	var pr Pull
	if err = prOnly.call(ctx, s, Code, 0, "POST", root+"/pulls", map[string]any{"head": strings.TrimPrefix(ref, "refs/heads/"), "base": base, "title": title}, &pr); err != nil || pr.Number <= 0 || pr.Head.SHA != commit.SHA || pr.Base.SHA != j.BaseSHA || pr.Head.Repo.ID != s.RepoID || pr.Base.Repo.ID != s.RepoID {
		return 0, gov.ErrStale
	}
	if pr.Head.Ref != strings.TrimPrefix(ref, "refs/heads/") || pr.Base.Ref != base || pr.User.Type != "Bot" || pr.User.ID != m.CodeBotID {
		return 0, gov.ErrStale
	}
	*proof = gov.Evidence{Scope: s, Kind: "publication", Requester: j.Initiator, Number: pr.Number, Head: pr.Head.SHA, Base: pr.Base.SHA, Branch: pr.Base.Ref, AuthorID: pr.User.ID}
	return pr.Number, nil
}
