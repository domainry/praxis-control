package runtimecontrol

import (
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
)

func TestSQLiteSessionLocatorPreservesBindingAndAdvancesOnlyForward(t *testing.T) {
	repository := newSQLiteRepository(t)
	now := time.Now().UTC().Truncate(time.Millisecond)
	first := domain.SessionLocatorObservation{
		TenantID: "tenant-a", UserID: "user-a", WorkspaceID: "workspace-a", SessionID: "session-a", ObservedAt: now,
	}
	if err := repository.ObserveSessionLocator(t.Context(), first); err != nil {
		t.Fatal(err)
	}
	if err := repository.ObserveSessionLocator(t.Context(), domain.SessionLocatorObservation{
		TenantID: first.TenantID, UserID: first.UserID, WorkspaceID: first.WorkspaceID, SessionID: first.SessionID,
		ObservedAt: now.Add(-time.Minute),
	}); err != nil {
		t.Fatalf("earlier replay failed: %v", err)
	}
	later := now.Add(time.Minute)
	if err := repository.ObserveSessionLocator(t.Context(), domain.SessionLocatorObservation{
		TenantID: first.TenantID, UserID: first.UserID, WorkspaceID: first.WorkspaceID, SessionID: first.SessionID,
		ObservedAt: later,
	}); err != nil {
		t.Fatalf("later observation failed: %v", err)
	}

	page, err := repository.ListSessionLocator(t.Context(), handlers.SessionLocatorQuery{
		TenantID: "tenant-a", Page: handlers.ManagementPage{Number: 1, Size: 25},
		Sort: handlers.ManagementSort{Field: "last_observed_at", Direction: "desc"}, SessionID: "session-a",
	})
	if err != nil {
		t.Fatal(err)
	}
	if page.Total != 1 || len(page.Items) != 1 {
		t.Fatalf("unexpected page: %#v", page)
	}
	if !page.Items[0].FirstObservedAt.Equal(now) || !page.Items[0].LastObservedAt.Equal(later) {
		t.Fatalf("unexpected observation window: %#v", page.Items[0])
	}

	for name, drift := range map[string]domain.SessionLocatorObservation{
		"user": {
			TenantID: first.TenantID, UserID: "user-b", WorkspaceID: first.WorkspaceID, SessionID: first.SessionID, ObservedAt: later.Add(time.Minute),
		},
		"workspace": {
			TenantID: first.TenantID, UserID: first.UserID, WorkspaceID: "workspace-b", SessionID: first.SessionID, ObservedAt: later.Add(time.Minute),
		},
	} {
		t.Run(name, func(t *testing.T) {
			if err := repository.ObserveSessionLocator(t.Context(), drift); !errors.Is(err, domain.ErrObservationDrift) {
				t.Fatalf("binding drift returned %v", err)
			}
		})
	}
}

func TestSQLiteSessionLocatorScopesSameSessionIDByTenant(t *testing.T) {
	repository := newSQLiteRepository(t)
	now := time.Now().UTC().Truncate(time.Millisecond)
	for _, observation := range []domain.SessionLocatorObservation{
		{TenantID: "tenant-a", UserID: "user-a", WorkspaceID: "workspace-a", SessionID: "session-shared", ObservedAt: now},
		{TenantID: "tenant-b", UserID: "user-b", WorkspaceID: "workspace-b", SessionID: "session-shared", ObservedAt: now},
	} {
		if err := repository.ObserveSessionLocator(t.Context(), observation); err != nil {
			t.Fatal(err)
		}
	}
	for tenantID, expectedUserID := range map[string]string{"tenant-a": "user-a", "tenant-b": "user-b"} {
		page, err := repository.ListSessionLocator(t.Context(), handlers.SessionLocatorQuery{
			TenantID: tenantID, Page: handlers.ManagementPage{Number: 1, Size: 25},
			Sort: handlers.ManagementSort{Field: "last_observed_at", Direction: "desc"}, SessionID: "session-shared",
		})
		if err != nil {
			t.Fatal(err)
		}
		if page.Total != 1 || len(page.Items) != 1 || page.Items[0].TenantID != tenantID || page.Items[0].UserID != expectedUserID {
			t.Fatalf("tenant %s received %#v", tenantID, page)
		}
	}
}
