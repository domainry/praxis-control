package runtimecontrol

import (
	"context"
	"errors"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"testing"
	"time"
)

type isolatedQueue struct {
	NodeCommandCapabilities
	commands []domain.QueuedRuntimeCommand
}

func (q isolatedQueue) ReconcileNodeCommands(context.Context, domain.NodeID, []domain.RuntimeCommandObservation, time.Time) error {
	return nil
}
func (q isolatedQueue) ReconcileNodeSnapshots(context.Context, domain.NodeID, []domain.SnapshotObservation, time.Time) error {
	return nil
}
func (q isolatedQueue) ListNodeCommands(context.Context, domain.NodeID, uint16) ([]domain.QueuedRuntimeCommand, error) {
	return q.commands, nil
}
func (q isolatedQueue) ListNodeSnapshotCommands(context.Context, domain.NodeID, uint16) ([]SnapshotDispatch, error) {
	return nil, nil
}

type failedBootstrap struct {
	RuntimePrincipalAuthorityCapabilities
}

func (failedBootstrap) IssueRuntimeBootstrap(context.Context, domain.Owner, domain.RuntimeSpec, time.Time) (domain.RuntimeIdentityBootstrap, error) {
	return domain.RuntimeIdentityBootstrap{}, errors.New("unavailable")
}
func TestBootstrapFailureDoesNotBlockOtherRuntimes(t *testing.T) {
	now := time.Now().UTC()
	spec := handlerSpec()
	spec.Driver, spec.NodeID = domain.DriverRemoteDocker, "node-a"
	start := domain.QueuedRuntimeCommand{CommandID: "start-a", Kind: domain.CommandStart, Order: 1, Status: domain.CommandPending, Owner: domain.Owner{TenantID: spec.TenantID, UserID: "user-a", ExecutionProfile: "standard"}, Spec: spec, CreatedAt: now}
	other := start
	other.CommandID, other.Spec.RuntimeID, other.Spec.OwnerKey, other.Kind = "create-b", "runtime-b", "owner-b", domain.CommandCreate
	queue := isolatedQueue{commands: []domain.QueuedRuntimeCommand{start, other}}
	send := func() ([]domain.NodeCommand, []string, []string, error) {
		return prepareDurableNodeCommands(t.Context(), queue, failedBootstrap{}, domain.NodeHeartbeatRequest{NodeID: spec.NodeID}, nil, nil, now)
	}
	commands, ids, _, err := send()
	if err != nil || len(commands) != 1 || commands[0].Runtime.CommandID != other.CommandID || len(ids) != 1 || ids[0] != other.CommandID {
		t.Fatalf("commands=%d delivered=%v err=%v", len(commands), ids, err)
	}
	queue.commands[0].Order = 0
	if _, _, _, err := send(); !errors.Is(err, domain.ErrInvalid) {
		t.Fatal("invalid command accepted")
	}
}
