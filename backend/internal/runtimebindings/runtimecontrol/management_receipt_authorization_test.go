package runtimecontrol

import (
	"errors"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func TestRepositoryManagementReceiptRejectsChangedAuthorizationRevision(t *testing.T) {
	repository := newSQLiteRepository(t)
	mutation := handlers.RepositoryMutation{
		TenantID: "tenant-a", UserID: "user-a", AuthorizationRevision: "authorization-a",
		IdempotencyKey: "connection-create-a", RequestDigest: "sha256:" + strings.Repeat("a", 64),
		EventID: "event-connection-create-a", Operation: "git_connection.created", ResourceID: "connection-a",
		ResourceRevision: "sha256:" + strings.Repeat("b", 64), OccurredAt: time.Now().UTC(),
	}
	transaction, err := repository.profile.BeginWrite(t.Context(), repository.database)
	if err != nil {
		t.Fatal(err)
	}
	if err = repository.insertRepositoryMutation(t.Context(), transaction, mutation); err != nil {
		_ = transaction.Rollback(t.Context())
		t.Fatal(err)
	}
	if err = transaction.Commit(t.Context()); err != nil {
		t.Fatal(err)
	}
	changed := mutation
	changed.AuthorizationRevision = "authorization-b"
	if _, err = repository.repositoryCommandReplay(t.Context(), repository.database, changed); !errors.Is(err, domain.ErrIdempotencyConflict) {
		t.Fatalf("repository command replayed after authorization revision changed: %v", err)
	}
}

func TestManagedToolPolicyReceiptRejectsChangedAuthorizationRevision(t *testing.T) {
	repository := newSQLiteRepository(t)
	now := time.Now().UTC()
	input := handlers.PutManagedToolPolicyInput{
		Principal: handlers.ToolPolicyPrincipal{
			TenantID: "tenant-a", UserID: "user-a", AuthorizationRevision: "authorization-a",
		},
		DefaultAction: domain.ToolPolicyRequireApproval, ExpectedRevision: "default-require-approval-v1",
		IdempotencyKey: "tool-policy-update-a",
	}
	if _, replayed, err := handlers.PutManagedToolPolicy(t.Context(), repository, receiptTestClock{now}, input); err != nil || replayed {
		t.Fatalf("initial Tool Policy write replayed=%t err=%v", replayed, err)
	}
	if _, replayed, err := handlers.PutManagedToolPolicy(t.Context(), repository, receiptTestClock{now}, input); err != nil || !replayed {
		t.Fatalf("exact Tool Policy request did not replay: replayed=%t err=%v", replayed, err)
	}
	changed := input
	changed.Principal.AuthorizationRevision = "authorization-b"
	if _, _, err := handlers.PutManagedToolPolicy(t.Context(), repository, receiptTestClock{now}, changed); !errors.Is(err, domain.ErrIdempotencyConflict) {
		t.Fatalf("Tool Policy receipt replayed after authorization revision changed: %v", err)
	}
}

type receiptTestClock struct{ now time.Time }

func (clock receiptTestClock) Now() time.Time { return clock.now }
