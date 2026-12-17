package runtimecontrol

import (
	"errors"
	"testing"
	"time"
)

func TestPersonalDeviceGrantLifecycleIndependentOfCloudRuntime(t *testing.T) {
	now := time.Now().UTC()
	store := NewPersonalDeviceGrantStore()

	grant, err := store.Issue(PersonalDeviceGrantRequest{
		TenantID:              "tenant-a",
		UserID:                "alice",
		DeviceID:              "macbook-alice",
		DeviceOS:              "darwin",
		BoundProjectPaths:     []string{"/Users/alice/Projects/app"},
		AuthorizedModelRoutes: []string{"route-gpt5"},
		ApprovedPlugins:       []string{"git"},
		RequireToolApproval:   true,
		TTL:                   2 * time.Hour,
	}, now)
	if err != nil || grant.GrantID == "" {
		t.Fatalf("expected grant issued, grant=%+v err=%v", grant, err)
	}

	// Valid task admission succeeds without any cloud node or runtime reservation.
	if _, err := store.VerifyTaskAdmission(grant.GrantID, "tenant-a", "alice", "macbook-alice", "/Users/alice/Projects/app", "route-gpt5", now.Add(time.Minute)); err != nil {
		t.Fatalf("expected valid admission, got %v", err)
	}

	// Unauthorized model route is rejected.
	if _, err := store.VerifyTaskAdmission(grant.GrantID, "tenant-a", "alice", "macbook-alice", "/Users/alice/Projects/app", "route-other", now.Add(time.Minute)); !errors.Is(err, ErrDeviceRouteNotAllowed) {
		t.Fatalf("expected ErrDeviceRouteNotAllowed, got %v", err)
	}

	// Unbound project is rejected.
	if _, err := store.VerifyTaskAdmission(grant.GrantID, "tenant-a", "alice", "macbook-alice", "/Users/alice/Other", "route-gpt5", now.Add(time.Minute)); !errors.Is(err, ErrDeviceProjectNotBound) {
		t.Fatalf("expected ErrDeviceProjectNotBound, got %v", err)
	}

	// Cross-tenant or cross-device reuse is rejected.
	if _, err := store.VerifyTaskAdmission(grant.GrantID, "tenant-b", "alice", "macbook-alice", "/Users/alice/Projects/app", "route-gpt5", now.Add(time.Minute)); !errors.Is(err, ErrDeviceGrantNotFound) {
		t.Fatalf("expected ErrDeviceGrantNotFound for wrong tenant, got %v", err)
	}

	// Expired grant is rejected.
	if _, err := store.VerifyTaskAdmission(grant.GrantID, "tenant-a", "alice", "macbook-alice", "/Users/alice/Projects/app", "route-gpt5", now.Add(3*time.Hour)); !errors.Is(err, ErrDeviceGrantExpired) {
		t.Fatalf("expected ErrDeviceGrantExpired, got %v", err)
	}

	// Revoked grant is immediately rejected.
	if err := store.Revoke(grant.GrantID, "user logged out", now.Add(2*time.Minute)); err != nil {
		t.Fatal(err)
	}
	if _, err := store.VerifyTaskAdmission(grant.GrantID, "tenant-a", "alice", "macbook-alice", "/Users/alice/Projects/app", "route-gpt5", now.Add(3*time.Minute)); !errors.Is(err, ErrDeviceGrantRevoked) {
		t.Fatalf("expected ErrDeviceGrantRevoked, got %v", err)
	}
}

func TestMultiDeviceSessionHandoffAndImmediateDisconnectOnRevoke(t *testing.T) {
	now := time.Now().UTC()
	store := NewPersonalDeviceGrantStore()
	handoff := NewDeviceSessionHandoffManager(store)

	dev1, err := store.Issue(PersonalDeviceGrantRequest{
		TenantID: "tenant-a", UserID: "alice", DeviceID: "macbook-office", TTL: 4 * time.Hour,
	}, now)
	if err != nil {
		t.Fatal(err)
	}
	dev2, err := store.Issue(PersonalDeviceGrantRequest{
		TenantID: "tenant-a", UserID: "alice", DeviceID: "ipad-home", TTL: 4 * time.Hour,
	}, now)
	if err != nil {
		t.Fatal(err)
	}
	otherUser, err := store.Issue(PersonalDeviceGrantRequest{
		TenantID: "tenant-a", UserID: "bob", DeviceID: "macbook-bob", TTL: 4 * time.Hour,
	}, now)
	if err != nil {
		t.Fatal(err)
	}

	if err := handoff.OpenSession("sess-1", "tenant-a", "alice", "rt-alice"); err != nil {
		t.Fatal(err)
	}
	// Both of Alice's authorized devices can attach and continue the session.
	if err := handoff.AttachDevice("sess-1", dev1.GrantID, "tenant-a", "alice", "macbook-office", now.Add(time.Minute)); err != nil {
		t.Fatal(err)
	}
	if err := handoff.AttachDevice("sess-1", dev2.GrantID, "tenant-a", "alice", "ipad-home", now.Add(2*time.Minute)); err != nil {
		t.Fatal(err)
	}
	// Bob cannot attach to Alice's session.
	if err := handoff.AttachDevice("sess-1", otherUser.GrantID, "tenant-a", "bob", "macbook-bob", now.Add(2*time.Minute)); !errors.Is(err, ErrDeviceGrantNotFound) {
		t.Fatalf("expected cross-user attach denied, got %v", err)
	}

	// Revoking/unbinding dev1 immediately stops dev1 access while dev2 stays active.
	if err := handoff.DisconnectOnRevoke(dev1.GrantID, "device unbound", now.Add(3*time.Minute)); err != nil {
		t.Fatal(err)
	}
	if err := handoff.VerifyDeviceAccess("sess-1", dev1.GrantID, "tenant-a", "alice", "macbook-office", now.Add(4*time.Minute)); !errors.Is(err, ErrDeviceGrantRevoked) {
		t.Fatalf("expected revoked device denied, got %v", err)
	}
	if err := handoff.VerifyDeviceAccess("sess-1", dev2.GrantID, "tenant-a", "alice", "ipad-home", now.Add(4*time.Minute)); err != nil {
		t.Fatalf("second authorized device should remain active, got %v", err)
	}
}
