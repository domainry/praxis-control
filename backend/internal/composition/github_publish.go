package composition

import (
	"context"
	"encoding/json"
	"io"
	"os"
	"strings"
	"time"

	"github.com/domainry/praxis-control/internal/composition/databasehost"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-control/internal/runtimebindings/githubgov"
	binding "github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol"
)

// PublishGitHub runs once, in a trusted worker with a signed input on stdin.
// The worker uses the same Control database and never executes project files.
func PublishGitHub(in io.Reader, out io.Writer) error {
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	var signed githubgov.SignedPublication
	data, err := io.ReadAll(io.LimitReader(in, (3<<20)+1))
	if err != nil || len(data) > 3<<20 || json.Unmarshal(data, &signed) != nil {
		return gov.ErrInvalid
	}
	config, err := databasehost.ConfigFromEnvironment()
	if err != nil {
		return err
	}
	host, err := databasehost.Open(ctx, config)
	if err != nil {
		return err
	}
	defer host.Close()
	repository, err := binding.NewSQLRepository(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		return err
	}
	registry, err := githubgov.Load(os.Getenv("PRAXIS_GITHUB_GOVERNANCE_FILE"))
	if err != nil {
		return err
	}
	registry.Journal = repository
	registry.Links = repository
	repository.AuthorizeGit = registry.Authorize
	event, err := registry.Publish(ctx, signed, checkBinding(repository))
	if err != nil {
		return err
	}
	if err = json.NewEncoder(out).Encode(event); err != nil {
		return err
	}
	if event.Kind != "published" {
		return gov.ErrStale
	}
	return nil
}

func checkBinding(repository *binding.SQLRepository) githubgov.WorkspaceCheck {
	return func(ctx context.Context, p githubgov.Publication, m githubgov.Managed) error {
		resolved, err := repository.ResolveRepository(ctx, domain.RepositoryResolutionRequest{
			TenantID: m.Scope.Tenant, UserID: p.Job.Initiator.User, RuntimeID: domain.RuntimeID(p.Runtime), WorkspaceID: domain.WorkspaceID(p.Job.Workspace),
			RepositoryBindingID: p.Binding, BindingRevision: p.Revision, Operation: domain.RepositoryFetch,
		})
		if err != nil || resolved.Binding.Access != domain.RepositoryReadWrite || resolved.Connection.UpstreamOrigin != "https://github.com" || strings.TrimSuffix(strings.ToLower(resolved.Binding.RepositoryPath), ".git") != strings.ToLower(m.FullName) {
			return gov.ErrDenied
		}
		return nil
	}
}
