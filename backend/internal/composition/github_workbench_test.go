package composition

import (
	"context"
	"crypto/ed25519"
	"encoding/json"
	"strings"
	"testing"

	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	gh "github.com/domainry/praxis-control/internal/runtimebindings/githubgov"
)

type fakeGit struct {
	content string
	reads   int
}

func (f *fakeGit) GitSnapshot(context.Context, gov.RunSource) (runtimeconnections.GitSnapshot, error) {
	head := strings.Repeat("a", 40)
	return runtimeconnections.GitSnapshot{Head: &head, Changes: []struct{ Path, Status string }{{"main.go", " M"}, {"README", "??"}, {".env", " M"}, {"file", " D"}}}, nil
}
func (f *fakeGit) GitFile(context.Context, gov.RunSource, string) (string, error) {
	f.reads++
	return f.content, nil
}
func TestWorkbenchPublication(t *testing.T) {
	pub, key, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	m := gh.Managed{FullName: "org/repo", PublisherKey: pub}
	s := gov.RunSource{Tenant: "tenant", User: "u", Runtime: "rt", Workspace: "w", Session: "s", Run: "r"}
	p := gh.Publication{Binding: "b", Revision: "1", Runtime: "rt"}
	source := &fakeGit{content: "package main"}
	calls := 0
	revoked := false
	check := func(context.Context, gh.Publication, gh.Managed) error {
		if revoked {
			return gov.ErrDenied
		}
		return nil
	}
	publish := func(ctx context.Context, signed gh.SignedPublication, verify gh.WorkspaceCheck) (gov.Event, error) {
		calls++
		var submission gh.Publication
		if !ed25519.Verify(pub, signed.Payload, signed.Signature) || json.Unmarshal(signed.Payload, &submission) != nil || submission.Files["main.go"] != "package main" || len(submission.Files) != 1 || submission.Job.Task == "" || verify(ctx, submission, m) != nil {
			t.Fatal("invalid publication")
		}
		return gov.Event{Kind: "published", Subject: "8"}, nil
	}
	run := func(in gov.PublicationInput) (gov.PublicationView, error) {
		return workbenchRequest(t.Context(), s, in, source, key, m, p, check, publish)
	}
	list, err := run(gov.PublicationInput{Action: "list"})
	if err != nil || strings.Join(list.Paths, ",") != "main.go,README" || source.reads != 0 {
		t.Fatal(list, err)
	}
	for _, path := range []string{".env", "../outside", "missing", "file"} {
		if _, err := run(gov.PublicationInput{Action: "preview", Paths: []string{path}}); err == nil || source.reads != 0 {
			t.Fatal(path)
		}
	}
	v, err := run(gov.PublicationInput{Action: "preview", Paths: []string{"main.go"}})
	if err != nil || v.Files["main.go"] != source.content || len(v.Proof) != 64 {
		t.Fatal(v, err)
	}
	in := gov.PublicationInput{Action: "publish", Paths: v.Paths, Until: v.Until, Proof: v.Proof}
	reject := func() {
		t.Helper()
		if _, err := run(in); err == nil || calls != 0 {
			t.Fatal("invalid request published")
		}
	}
	source.content = "changed"
	reject()
	source.content = "package main"
	s.Session = "other"
	reject()
	s.Session = "s"
	s.Run = "other"
	reject()
	s.Run = "r"
	p.Revision = "2"
	reject()
	p.Revision = "1"
	revoked = true
	reject()
	revoked = false
	in.Paths = []string{"README"}
	reject()
	in.Paths = v.Paths
	in.Until--
	reject()
	in.Until++
	in.Proof[0] ^= 1
	reject()
	in.Proof[0] ^= 1
	result, err := run(in)
	if err != nil || result.Pull != "https://github.com/org/repo/pull/8" || calls != 1 {
		t.Fatal(result, err)
	}
}
