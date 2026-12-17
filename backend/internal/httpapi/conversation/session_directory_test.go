package conversation

import (
	"context"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"testing"
)

type directoryResolver map[domain.WorkspaceID]domain.ConversationRuntime

func (d directoryResolver) ResolveConversationRuntime(_ context.Context, _, _ string, id domain.WorkspaceID) (domain.ConversationRuntime, error) {
	return d[id], nil
}
func TestSessionDirectoryScope(t *testing.T) {
	first := domain.ConversationRuntime{TenantID: "tenant-a", UserID: "user-a", WorkspaceID: "workspace-a", RuntimeID: "runtime-a"}
	second := first
	second.WorkspaceID = "workspace-b"
	d := directoryResolver{first.WorkspaceID: first, second.WorkspaceID: second}
	h := handler{resolver: d}
	ids := []domain.WorkspaceID{first.WorkspaceID, second.WorkspaceID}
	check := func(ids []domain.WorkspaceID, want bool) {
		t.Helper()
		id, err := h.directoryRuntime(t.Context(), first.TenantID, first.UserID, ids)
		if (err == nil) != want || (want && id != first.RuntimeID) {
			t.Fatalf("scope accepted=%v, want %v", err == nil, want)
		}
	}
	check(ids, true)
	check(nil, false)
	check([]domain.WorkspaceID{first.WorkspaceID, first.WorkspaceID}, false)
	for _, alter := range []func(*domain.ConversationRuntime){
		func(v *domain.ConversationRuntime) { v.TenantID = "tenant-b" },
		func(v *domain.ConversationRuntime) { v.UserID = "user-b" },
		func(v *domain.ConversationRuntime) { v.RuntimeID = "runtime-b" },
		func(v *domain.ConversationRuntime) { v.WorkspaceID = "workspace-a" },
	} {
		other := second
		alter(&other)
		d[second.WorkspaceID] = other
		check(ids, false)
	}
}
