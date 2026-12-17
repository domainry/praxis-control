package composition

import (
	"context"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"os"
	"reflect"
	"strings"
	"time"
	"unicode"

	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	conversationhttp "github.com/domainry/praxis-control/internal/httpapi/conversation"
	gh "github.com/domainry/praxis-control/internal/runtimebindings/githubgov"
	binding "github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol"
)

type gitSource interface {
	GitSnapshot(context.Context, gov.RunSource) (runtimeconnections.GitSnapshot, error)
	GitFile(context.Context, gov.RunSource, string) (string, error)
}

const workbenchAgent = "praxis-workbench"

func workbenchPublisher(path string, db *binding.SQLRepository, r gh.Registry, source gitSource) (conversationhttp.Publisher, error) {
	if path == "" {
		return nil, nil
	}
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	defer clear(data)
	seed, err := base64.StdEncoding.DecodeString(strings.TrimSpace(string(data)))
	defer clear(seed)
	if err != nil || len(seed) != ed25519.SeedSize {
		return nil, gov.ErrInvalid
	}
	key := ed25519.NewKeyFromSeed(seed)
	return func(ctx context.Context, s gov.RunSource, in gov.PublicationInput) (gov.PublicationView, error) {
		ws, err := db.GetWorkspaceForUser(ctx, s.Tenant, s.User, domain.WorkspaceID(s.Workspace))
		if err != nil || ws.State != domain.WorkspaceReady || ws.Spec.RepositoryBindingID == "" {
			return gov.PublicationView{}, gov.ErrDenied
		}
		b, c, err := db.StackBindingForUser(ctx, s.Tenant, s.User, ws.Spec.RepositoryBindingID)
		if err != nil || c.UpstreamOrigin != "https://github.com" || b.Access != domain.RepositoryReadWrite {
			return gov.PublicationView{}, gov.ErrDenied
		}
		for _, m := range r.Entries {
			if m.Scope.Tenant != s.Tenant || !strings.EqualFold(m.FullName, strings.TrimSuffix(strings.ToLower(b.RepositoryPath), ".git")) {
				continue
			}
			m, err := r.Linked(ctx, m)
			if err != nil {
				return gov.PublicationView{}, err
			}
			if !m.Agents[workbenchAgent] || m.Accounts[s.User] <= 0 || m.Frozen || !key.Public().(ed25519.PublicKey).Equal(ed25519.PublicKey(m.PublisherKey)) {
				continue
			}
			job := gov.Job{Scope: m.Scope, Initiator: gov.Identity{Tenant: s.Tenant, User: s.User, GitHubID: m.Accounts[s.User]}, Agent: workbenchAgent, Workspace: s.Workspace, Operations: map[gov.Action]bool{gov.Read: true, gov.Publish: true}}
			p := gh.Publication{Job: job, Binding: b.RepositoryBindingID, Revision: b.Revision, Runtime: s.Runtime}
			check := checkBinding(db)
			if check(ctx, p, m) != nil || r.CanPublish(ctx, m, s.User) != nil {
				return gov.PublicationView{}, gov.ErrDenied
			}
			return workbenchRequest(ctx, s, in, source, key, m, p, check, r.Publish)
		}
		return gov.PublicationView{}, gov.ErrDenied
	}, nil
}

func selectable(path, status string) bool {
	switch status {
	case " M", "M ", "A ", "??", "AM", "MM":
	default:
		return false
	}
	if len(path) > 512 || strings.ContainsAny(path, "\\:") || strings.IndexFunc(path, unicode.IsControl) >= 0 {
		return false
	}
	for _, part := range strings.Split(strings.ToLower(path), "/") {
		if part == "" || strings.HasPrefix(part, ".") || strings.TrimSpace(part) != part || strings.HasSuffix(part, ".") || part == "codeowners" || part == "id_rsa" || part == "id_ed25519" || strings.HasSuffix(part, ".pem") || strings.HasSuffix(part, ".key") {
			return false
		}
	}
	return true
}

type publishFunc func(context.Context, gh.SignedPublication, gh.WorkspaceCheck) (gov.Event, error)

func workbenchRequest(ctx context.Context, s gov.RunSource, in gov.PublicationInput, source gitSource, key ed25519.PrivateKey, m gh.Managed, p gh.Publication, check gh.WorkspaceCheck, publish publishFunc) (gov.PublicationView, error) {
	var empty gov.PublicationView
	switch in.Action {
	case "list", "preview":
		if (in.Action == "list") != (len(in.Paths) == 0) || in.Until != 0 || len(in.Proof) > 0 {
			return empty, gov.ErrInvalid
		}
	case "publish":
		if len(in.Paths) == 0 || len(in.Proof) != ed25519.SignatureSize || in.Until <= time.Now().Unix() || in.Until > time.Now().Unix()+300 {
			return empty, gov.ErrStale
		}
	default:
		return empty, gov.ErrInvalid
	}
	snap, err := source.GitSnapshot(ctx, s)
	if err != nil || snap.Head == nil {
		return empty, gov.ErrStale
	}
	view := gov.PublicationView{Repository: m.FullName, Head: *snap.Head}
	allowed := make(map[string]bool)
	seen := make(map[string]bool)
	for _, change := range snap.Changes {
		path := change.Path
		lower := strings.ToLower(path)
		if seen[lower] {
			return empty, gov.ErrInvalid
		}
		seen[lower] = true
		if selectable(path, change.Status) {
			allowed[path] = true
			view.Paths = append(view.Paths, path)
		}
	}
	if in.Action == "list" {
		return view, nil
	}
	p.Files = map[string]string{}
	total := 0
	for _, path := range in.Paths {
		if !allowed[path] {
			return empty, gov.ErrInvalid
		}
		delete(allowed, path)
		content, err := source.GitFile(ctx, s, path)
		total += len(content)
		if err != nil || total > 2<<20 || strings.ContainsRune(content, 0) {
			return empty, gov.ErrInvalid
		}
		p.Files[path] = content
	}
	verify := func(ctx context.Context, p gh.Publication, m gh.Managed) error {
		if err := check(ctx, p, m); err != nil {
			return err
		}
		latest, err := source.GitSnapshot(ctx, s)
		if err != nil || !reflect.DeepEqual(latest, snap) {
			return gov.ErrStale
		}
		return nil
	}
	raw, _ := json.Marshal(s)
	id := sha256.Sum256(raw)
	p.Job.Task = "run_" + hex.EncodeToString(id[:])
	p.Job.BaseSHA = *snap.Head
	if in.Action == "preview" {
		in.Until = time.Now().Add(5 * time.Minute).Unix()
	}
	p.Job.Until = time.Unix(in.Until, 0).UTC()
	payload, err := json.Marshal(p)
	if err != nil || len(payload) > 2<<20 {
		return empty, gov.ErrInvalid
	}
	if err = verify(ctx, p, m); err != nil {
		return empty, err
	}
	message, _ := json.Marshal([]any{"praxis-github-preview-v1", s, m.FullName, snap, p})
	if in.Action == "preview" {
		view.Files = p.Files
		view.Paths = in.Paths
		view.Until = in.Until
		view.Proof = ed25519.Sign(key, message)
		return view, nil
	}
	if !ed25519.Verify(m.PublisherKey, message, in.Proof) {
		return empty, gov.ErrStale
	}
	event, err := publish(ctx, gh.SignedPublication{Payload: payload, Signature: ed25519.Sign(key, payload)}, verify)
	if err != nil || event.Kind != "published" {
		return empty, gov.ErrStale
	}
	view.Pull = "https://github.com/" + m.FullName + "/pull/" + event.Subject
	return view, nil
}
