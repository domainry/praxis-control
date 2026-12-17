package runtimecontrol

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestDelegatedJobsHTTPAPI(t *testing.T) {
	stateFile := filepath.Join(t.TempDir(), "delegated-jobs.json")
	t.Setenv("PRAXIS_CONTROL_DELEGATED_JOBS_STATE_FILE", stateFile)

	// J02: Principal with ONLY workspace manage permission (no code.runtime.execute) must be rejected (403).
	ops := workspaceHTTPOperations(&workspaceHTTPStub{})
	hReadOnly, err := NewWorkspaceHandler(
		Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}},
		&authenticatorStub{principal: workspacePrincipal(PermissionWorkspaceManage)},
		ops,
	)
	if err != nil {
		t.Fatal(err)
	}
	reqNoExec := httptest.NewRequest(http.MethodPost, CodeBasePath+"/delegated-jobs", strings.NewReader(`{"projectId":"p1","targetCli":"codex","modelRoute":"gpt-5","prompt":"hi","idempotencyKey":"k0"}`))
	reqNoExec.Header.Set("Authorization", "Bearer human-access-token")
	reqNoExec.Header.Set("Content-Type", "application/json")
	wNoExec := httptest.NewRecorder()
	hReadOnly.ServeHTTP(wNoExec, reqNoExec)
	if wNoExec.Code != http.StatusForbidden {
		t.Fatalf("expected 403 when lacking code.runtime.execute, got %d %s", wNoExec.Code, wNoExec.Body.String())
	}

	execPrincipal := workspacePrincipal(PermissionWorkspaceRead)
	execPrincipal.Permissions = append(execPrincipal.Permissions, PermissionWorkspaceRead, PermissionWorkspaceExecute)
	execPrincipal.AccessBundle.FunctionGrants = append(execPrincipal.AccessBundle.FunctionGrants, identitysdk.FunctionGrant{
		Resource: identitysdk.ResourceType("code.runtime"),
		Action:   identitysdk.Action("execute"),
		Effect:   identitysdk.EffectAllow,
	})
	execPrincipal.AccessBundle.DataPolicies = append(execPrincipal.AccessBundle.DataPolicies, identitysdk.DataPolicy{
		Key:        "runtime-execute",
		Resource:   identitysdk.ResourceType("code.runtime"),
		Action:     identitysdk.Action("execute"),
		Effect:     identitysdk.EffectAllow,
		DataScopes: []identitysdk.DataScope{identitysdk.DataScopeOwner},
	})
	h, err := NewWorkspaceHandler(
		Config{AllowedOrigins: []string{"https://console.example.com"}, Clock: fixedClock{}},
		&authenticatorStub{principal: execPrincipal},
		ops,
	)
	if err != nil {
		t.Fatal(err)
	}
	doReq := func(method, path, body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, CodeBasePath+path, strings.NewReader(body))
		req.Header.Set("Authorization", "Bearer human-access-token")
		if method == http.MethodPost {
			req.Header.Set("Content-Type", "application/json")
		}
		w := httptest.NewRecorder()
		h.ServeHTTP(w, req)
		return w
	}

	// J01: Reject caller-supplied localPath.
	w := doReq(http.MethodPost, "/delegated-jobs", `{"projectId":"p1","targetCli":"codex","prompt":"hi","idempotencyKey":"k1","localPath":"/tmp/evil"}`)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for localPath, got %d %s", w.Code, w.Body.String())
	}

	// J02: Reject unauthorized model route (no longer blindly allowed).
	w = doReq(http.MethodPost, "/delegated-jobs", `{"projectId":"p1","targetCli":"codex","modelRoute":"unapproved-route","prompt":"hi","idempotencyKey":"k-bad-route"}`)
	if w.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for unapproved route, got %d %s", w.Code, w.Body.String())
	}

	// J01/J02/J03: Async create returns 202 + jobId with RequireApproval=true by default.
	w = doReq(http.MethodPost, "/delegated-jobs", `{"projectId":"p1","targetCli":"codex","modelRoute":"gpt-5","callerAgentId":"product-agent","prompt":"fix bug","idempotencyKey":"k2"}`)
	if w.Code != http.StatusAccepted {
		t.Fatalf("expected 202, got %d %s", w.Code, w.Body.String())
	}
	var created struct {
		JobID           string `json:"jobId"`
		RequireApproval bool   `json:"requireApproval"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &created); err != nil || created.JobID == "" || !created.RequireApproval {
		t.Fatalf("bad body or RequireApproval not default-on: %s", w.Body.String())
	}

	// J08: Query job + events cursor.
	w = doReq(http.MethodGet, "/delegated-jobs/"+created.JobID, "")
	if w.Code != http.StatusOK {
		t.Fatalf("get job got %d", w.Code)
	}
	w = doReq(http.MethodGet, "/delegated-jobs/"+created.JobID+"/events/0", "")
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"seq":1`) {
		t.Fatalf("events got %d %s", w.Code, w.Body.String())
	}

	// J09: Cancel propagates cleanly.
	w = doReq(http.MethodPost, "/delegated-jobs/"+created.JobID+"/cancel", `{"reason":"done"}`)
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), created.JobID) {
		t.Fatalf("cancel got %d %s", w.Code, w.Body.String())
	}

	// J05/J08: Outbound HTTPS Long-Poll wakes immediately, verifies executorId, delivers controlled artifact.
	pollDone := make(chan *httptest.ResponseRecorder, 1)
	go func() {
		pollDone <- doReq(http.MethodPost, "/delegated-jobs/poll", `{"executorId":"mac-alice","authorizedProjects":["p2"],"waitSeconds":3}`)
	}()
	w2 := doReq(http.MethodPost, "/delegated-jobs", `{"projectId":"p2","targetCli":"codex","modelRoute":"gpt-5","callerAgentId":"product-agent","prompt":"add tests","idempotencyKey":"k-poll-1"}`)
	if w2.Code != http.StatusAccepted {
		t.Fatalf("create p2 got %d %s", w2.Code, w2.Body.String())
	}
	polled := <-pollDone
	if polled.Code != http.StatusOK {
		t.Fatalf("expected long-poll 200 wakeup, got %d %s", polled.Code, polled.Body.String())
	}
	var claimed struct {
		JobID         string `json:"jobId"`
		LeaseRevision uint64 `json:"leaseRevision"`
	}
	if err := json.Unmarshal(polled.Body.Bytes(), &claimed); err != nil || claimed.JobID == "" || claimed.LeaseRevision != 1 {
		t.Fatalf("unexpected claimed payload: %s", polled.Body.String())
	}

	// Wrong executorId rejected (409).
	wWrongExec := doReq(http.MethodPost, "/delegated-jobs/"+claimed.JobID+"/complete", `{"executorId":"other-mac","leaseRevision":1,"redactedSummary":"hijack"}`)
	if wWrongExec.Code != http.StatusConflict {
		t.Fatalf("expected 409 for wrong executorId, got %d", wWrongExec.Code)
	}
	// Stale leaseRevision rejected (409).
	wStale := doReq(http.MethodPost, "/delegated-jobs/"+claimed.JobID+"/complete", `{"executorId":"mac-alice","leaseRevision":99,"redactedSummary":"stale"}`)
	if wStale.Code != http.StatusConflict {
		t.Fatalf("expected 409 for stale lease, got %d", wStale.Code)
	}
	// Matching executorId + leaseRevision completes with real diff artifact (200).
	wOk := doReq(http.MethodPost, "/delegated-jobs/"+claimed.JobID+"/complete", `{"executorId":"mac-alice","leaseRevision":1,"redactedSummary":"tests added","artifacts":[{"artifactId":"diff-1","kind":"git_diff","redactedSummary":"+10 -2","content":"diff --git a/a.go b/a.go","allowedReaders":[]}]}`)
	if wOk.Code != http.StatusOK || !strings.Contains(wOk.Body.String(), `"status":"completed"`) {
		t.Fatalf("complete got %d %s", wOk.Code, wOk.Body.String())
	}

	// J08: Artifact read rejected before explicit grant, allowed after grant.
	wArtDeny := doReq(http.MethodGet, "/delegated-jobs/"+claimed.JobID+"/artifacts/diff-1", "")
	if wArtDeny.Code != http.StatusForbidden {
		t.Fatalf("expected 403 before artifact grant, got %d", wArtDeny.Code)
	}
	wGrant := doReq(http.MethodPost, "/delegated-jobs/"+claimed.JobID+"/artifacts/diff-1/grant", `{"readerId":"user-a"}`)
	if wGrant.Code != http.StatusOK {
		t.Fatalf("expected 200 artifact grant, got %d %s", wGrant.Code, wGrant.Body.String())
	}
	wArtOk := doReq(http.MethodGet, "/delegated-jobs/"+claimed.JobID+"/artifacts/diff-1", "")
	if wArtOk.Code != http.StatusOK || !strings.Contains(wArtOk.Body.String(), "diff --git") {
		t.Fatalf("expected 200 artifact read after grant, got %d %s", wArtOk.Code, wArtOk.Body.String())
	}

	// J03: Persistence survives restart — reload a fresh DelegatedJobStore from stateFile.
	reloaded := domain.NewDelegatedJobStore(domain.DelegationLimits{})
	if err := reloaded.SetPersistencePath(stateFile); err != nil {
		t.Fatalf("reload persistence failed: %v", err)
	}
	persisted, err := reloaded.Get(claimed.JobID)
	if err != nil || persisted.Status != domain.JobCompleted || len(persisted.Artifacts) != 1 {
		t.Fatalf("expected completed persisted job with artifact, got %+v err=%v", persisted, err)
	}

	// J03: Lease expiration reclamation returns stale running job to pending and bumps leaseRevision.
	store := domain.NewDelegatedJobStore(domain.DelegationLimits{})
	t0 := time.Date(2026, 12, 17, 1, 0, 0, 0, time.UTC)
	j, err := store.Create(domain.CreateDelegatedJobInput{
		TenantID: "t1", CallerAgentID: "a1", AuthorizingUserID: "u1",
		WorkspaceID: "ws-1", ExecutionTargetID: "auto",
		EffectivePolicy: domain.PermissionSlice{CanExecuteCode: true, CanReadResults: true, AllowedCLIs: []string{"codex"}, AllowedModelRoutes: []string{"gpt-5"}},
		CliSupportsApprove: true, ProjectID: "p3", TargetCLI: "codex", ModelRoute: "gpt-5", Prompt: "run", IdempotencyKey: "k-lease",
		Deadline: t0.Add(30 * time.Minute),
	}, t0)
	if err != nil {
		t.Fatal(err)
	}
	claimedJ, err := store.Claim(j.JobID, "exec-1", t0)
	if err != nil || claimedJ.LeaseRevision != 1 {
		t.Fatalf("claim failed: %v", err)
	}
	if n := store.ReclaimExpiredLeases(t0.Add(3 * time.Minute)); n != 1 {
		t.Fatalf("expected 1 reclaimed lease, got %d", n)
	}
	// Late write-back from old leaseRevision=1 is rejected.
	if _, err := store.CompleteByExecutor(j.JobID, "exec-1", 1, "late", nil, t0.Add(3*time.Minute)); err == nil {
		t.Fatal("expected late write-back after lease reclaim to fail")
	}
}
