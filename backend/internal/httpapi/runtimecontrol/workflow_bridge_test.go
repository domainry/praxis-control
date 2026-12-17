package runtimecontrol

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type testWorkflowProjects struct{ plan domain.ProjectPlan }

func (p *testWorkflowProjects) ProjectPlan(_ context.Context, tenant, actor string, admin bool, key string, c *domain.ProjectChange) (domain.ProjectPlan, error) {
	if tenant != "tenant" || !admin {
		return p.plan, domain.ErrProjectDenied
	}
	if c != nil {
		return p.plan, p.plan.Apply(actor, key, admin, *c, nil, time.Now())
	}
	return p.plan, nil
}

func TestWorkflowEndpoint(t *testing.T) {
	key := strings.Repeat("a", 32)
	t.Setenv("PRAXIS_WORKFLOW_KEY", key)
	p := &testWorkflowProjects{}
	p.plan.Requests = []domain.ProjectRequest{{ID: "repo", Days: 7}, {ID: "machine", CPU: 4}, {ID: "cloud", Cloud: true, CPU: 8}, {ID: "permanent", Permanent: true}}
	for i := range p.plan.Requests {
		r := &p.plan.Requests[i]
		r.User = "alice"
		r.Manager = "lead"
		r.State = "pending"
	}
	endpoint := WorkflowEndpoint(p, GitHubWorkflow{})
	call := func(q workflowCommand, signed bool, expect int) workflowBatch {
		t.Helper()
		q.Nonce = strings.Repeat("n", 32)
		q.Tenant = "tenant"
		q.At = time.Now().Unix()
		raw, _ := json.Marshal(q)
		req := httptest.NewRequest("POST", "/internal/workflow/v1", bytes.NewReader(raw))
		if signed {
			h := hmac.New(sha256.New, []byte(key))
			h.Write(raw)
			req.Header.Set("X-Workflow-MAC", hex.EncodeToString(h.Sum(nil)))
		}
		out := httptest.NewRecorder()
		endpoint(out, req)
		if out.Code != expect {
			t.Fatalf("got %d for %v", out.Code, q)
		}
		var b workflowBatch
		if expect == 200 && json.Unmarshal(out.Body.Bytes(), &b) != nil {
			t.Fatal("no result")
		}
		return b
	}
	call(workflowCommand{}, false, 403)
	batch := call(workflowCommand{}, true, 200)
	if len(batch.Items) != 4 {
		t.Fatal(batch)
	}
	for _, item := range batch.Items {
		q := workflowCommand{ID: item.ID, Source: item.Source, Reviewer: "alice", Run: "run", Decision: "approved"}
		call(q, true, 409)
		q.Reviewer = item.Manager
		call(q, false, 403)
		if !call(q, true, 200).Applied || !call(q, true, 200).Applied {
			t.Fatal(item.ID)
		}
	}
	for _, state := range []string{"applying", "completed"} {
		p.plan.Requests[1].State = state
		q := workflowCommand{ID: "machine", Source: "control.upgrade", Reviewer: "lead", Run: "run", Decision: "approved"}
		if !call(q, true, 200).Applied || p.plan.Requests[1].State != state {
			t.Fatal("approval retry changed the job")
		}
		q.Reviewer = "other"
		call(q, true, 409)
	}
	if len(call(workflowCommand{}, true, 200).Items) != 0 || p.plan.Requests[0].Until == "" || p.plan.Requests[3].Until != "" {
		t.Fatal(p.plan)
	}
}

type testWorkflowJournal []gov.Event

func (j *testWorkflowJournal) Events(context.Context, string, int64) ([]gov.Event, error) {
	return *j, nil
}
func (j *testWorkflowJournal) Append(_ context.Context, e gov.Event) error {
	*j = append(*j, e)
	return nil
}
func TestWorkflowGitHubHandoff(t *testing.T) {
	scope := gov.Scope{Tenant: "tenant", Host: "github.com", OwnerID: 1, RepoID: 2, Version: 1}
	event := gov.Event{ID: "ticket", Scope: scope, At: time.Now(), Sequence: 1, Actor: "alice", Manager: "lead", Kind: "request", Digest: "snapshot", Change: &gov.Change{Login: "alice", Evidence: gov.Evidence{Kind: "access", Requester: gov.Identity{User: "alice"}, Expires: time.Now().Add(time.Hour)}}}
	journal := testWorkflowJournal{event}
	gh := GitHubWorkflow{Journal: &journal, Repositories: map[gov.Scope]string{scope: "org/repo"}}
	var batch workflowBatch
	q := workflowCommand{Tenant: "tenant"}
	if e := gh.collect(t.Context(), q, &batch); e != nil || len(batch.Items) != 1 {
		t.Fatal(e, batch)
	}
	q.ID = batch.Items[0].ID
	q.Source = batch.Items[0].Source
	q.Decision = "approved"
	q.Run = "run"
	q.Reviewer = "lead"
	for range 2 {
		var b workflowBatch
		if e := gh.collect(t.Context(), q, &b); e != nil || !b.Applied {
			t.Fatal(e)
		}
	}
	state := gov.Project(scope, journal, time.Now())
	if len(journal) != 2 || len(state.Grants) != 0 || state.Tickets["ticket"].WorkflowRun == "" {
		t.Fatal(state)
	}
}
