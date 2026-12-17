package runtimecontrol

import (
	"errors"
	"testing"
	"time"
)

func TestDelegatedCodingJobFullLifecycleJ01ToJ09(t *testing.T) {
	now := time.Now().UTC()
	store := NewDelegatedJobStore(DelegationLimits{MaxDepth: 2, MaxConcurrent: 5, MaxBudgetCents: 1000})

	// J02: Permission intersection across caller, member, project, device, enterprise.
	eff := ComputeEffectiveDelegationPolicy(
		PermissionSlice{CanExecuteCode: true, CanReadResults: true, AllowedCLIs: []string{"codex", "claude"}, AllowedModelRoutes: []string{"gpt-5", "claude-4"}, AllowedTools: []string{"edit", "test"}},
		PermissionSlice{CanExecuteCode: true, CanReadResults: true, AllowedCLIs: []string{"codex"}, AllowedModelRoutes: []string{"gpt-5"}, AllowedTools: []string{"edit"}, RequireApproval: true},
	)
	if !eff.CanExecuteCode || !eff.RequireApproval || len(eff.AllowedCLIs) != 1 || eff.AllowedCLIs[0] != "codex" {
		t.Fatalf("unexpected effective policy intersection: %+v", eff)
	}

	baseInput := CreateDelegatedJobInput{
		TenantID:           "tenant-a",
		CallerAgentID:      "planner-agent",
		AuthorizingUserID:  "alice",
		WorkspaceID:        "ws-1",
		ExecutionTargetID:  "mac-alice",
		EffectivePolicy:    eff,
		CliSupportsApprove: true,
		ProjectID:          "proj-web",
		TargetCLI:          "codex",
		ModelRoute:         "gpt-5",
		Prompt:             "fix auth bug",
		IdempotencyKey:     "idem-1",
		Deadline:           now.Add(15 * time.Minute),
		EstimatedCents:     200,
	}

	// J01: Caller specifying local path or gateway URL is rejected.
	bad := baseInput
	bad.LocalPath = "/etc/passwd"
	if _, err := store.Create(bad, now); !errors.Is(err, ErrForbiddenCallerInput) {
		t.Fatalf("expected ErrForbiddenCallerInput, got %v", err)
	}

	// J07: CLI unable to enforce mandatory approval is rejected.
	noApvCli := baseInput
	noApvCli.CliSupportsApprove = false
	if _, err := store.Create(noApvCli, now); !errors.Is(err, ErrCliCannotEnforceApprove) {
		t.Fatalf("expected ErrCliCannotEnforceApprove, got %v", err)
	}

	// J03: Create + idempotent retry returns same job; same key with different payload rejected.
	job, err := store.Create(baseInput, now)
	if err != nil {
		t.Fatal(err)
	}
	dup, err := store.Create(baseInput, now)
	if err != nil || dup.JobID != job.JobID {
		t.Fatalf("expected idempotent same job, got %+v err=%v", dup, err)
	}
	conflict := baseInput
	conflict.Prompt = "different prompt"
	if _, err := store.Create(conflict, now); !errors.Is(err, ErrIdempotencyConflict) {
		t.Fatalf("expected ErrIdempotencyConflict, got %v", err)
	}

	// J03/J07: Claim, request approval, reject caller self-approval, allow human approval.
	claimed, err := store.Claim(job.JobID, "mac-alice", now.Add(time.Second))
	if err != nil || claimed.LeaseRevision != 1 {
		t.Fatalf("claim failed: %+v err=%v", claimed, err)
	}
	apv, err := store.RequestApproval(job.JobID, "write_file", "sha256:abc", 5*time.Minute, now.Add(2*time.Second))
	if err != nil {
		t.Fatal(err)
	}
	if err := store.ResolveApproval(job.JobID, apv.ApprovalID, "planner-agent", "sha256:abc", true, now.Add(3*time.Second)); !errors.Is(err, ErrSelfApprovalForbidden) {
		t.Fatalf("expected ErrSelfApprovalForbidden, got %v", err)
	}
	if err := store.ResolveApproval(job.JobID, apv.ApprovalID, "alice", "sha256:abc", true, now.Add(3*time.Second)); err != nil {
		t.Fatal(err)
	}

	// J03: Stale lease write-back is rejected; matching lease completes with controlled artifact grant (J08).
	if _, err := store.Complete(job.JobID, 999, "bad", nil, now.Add(4*time.Second)); !errors.Is(err, ErrStaleLease) {
		t.Fatalf("expected ErrStaleLease, got %v", err)
	}
	done, err := store.Complete(job.JobID, claimed.LeaseRevision, "fixed auth", []DelegatedArtifactRef{
		{ArtifactID: "diff-1", Kind: "git_diff", RedactedSummary: "+2 -1", AllowedReaders: []string{"qa-agent"}},
	}, now.Add(5*time.Second))
	if err != nil || done.Status != JobCompleted {
		t.Fatalf("complete failed: %+v err=%v", done, err)
	}

	// J08: Cursor replay & explicit artifact authorization.
	events, err := store.ListEventsAfter(job.JobID, 2)
	if err != nil || len(events) < 2 {
		t.Fatalf("expected cursor events >2, got %+v err=%v", events, err)
	}
	if _, err := store.ReadArtifact(job.JobID, "diff-1", "qa-agent"); err != nil {
		t.Fatalf("authorized qa-agent should read diff artifact: %v", err)
	}
	if _, err := store.ReadArtifact(job.JobID, "diff-1", "unauthorized-agent"); !errors.Is(err, ErrArtifactUnauthorized) {
		t.Fatalf("expected ErrArtifactUnauthorized, got %v", err)
	}

	// J09: Parent cancellation propagates to child and blocks new child spawn.
	pIn := baseInput
	pIn.IdempotencyKey = "parent-1"
	pIn.Prompt = "parent task"
	parent, err := store.Create(pIn, now)
	if err != nil {
		t.Fatal(err)
	}
	cIn := baseInput
	cIn.IdempotencyKey = "child-1"
	cIn.ParentJobID = parent.JobID
	cIn.Prompt = "child task"
	child, err := store.Create(cIn, now)
	if err != nil {
		t.Fatal(err)
	}
	cancelled, err := store.Cancel(parent.JobID, "user_cancelled", now.Add(10*time.Second))
	if err != nil || len(cancelled) != 2 {
		t.Fatalf("expected parent + child cancelled, got %+v err=%v", cancelled, err)
	}
	cAfter, _ := store.Get(child.JobID)
	if cAfter.Status != JobCancelled {
		t.Fatalf("expected child cancelled, got %s", cAfter.Status)
	}
	c2 := baseInput
	c2.IdempotencyKey = "child-2"
	c2.ParentJobID = parent.JobID
	c2.Prompt = "child after cancel"
	if _, err := store.Create(c2, now); !errors.Is(err, ErrParentCancelled) {
		t.Fatalf("expected ErrParentCancelled, got %v", err)
	}
}
