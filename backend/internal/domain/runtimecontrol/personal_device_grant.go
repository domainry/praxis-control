package runtimecontrol

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"strings"
	"sync"
	"time"
)

var (
	ErrDeviceGrantNotFound    = errors.New("personal device authorization grant not found")
	ErrDeviceGrantRevoked     = errors.New("personal device authorization grant has been revoked")
	ErrDeviceGrantExpired     = errors.New("personal device authorization grant has expired")
	ErrDeviceRouteNotAllowed  = errors.New("requested model route is not authorized for this personal device")
	ErrDeviceProjectNotBound  = errors.New("project is not bound to this personal device authorization")
)

// PersonalDeviceGrant authorizes a member's personal computer (macOS/Windows/Linux) to run
// local Praxis Code WITHOUT creating any cloud Runtime, Node, or compute reservation (B09a).
type PersonalDeviceGrant struct {
	GrantID               string
	TenantID              string
	UserID                string
	DeviceID              string
	DeviceOS              string
	BoundProjectPaths     []string
	AuthorizedModelRoutes []string
	ApprovedPlugins       []string
	RequireToolApproval   bool
	IssuedAt              time.Time
	ExpiresAt             time.Time
	Revoked               bool
	RevokedAt             *time.Time
	RevokedReason         string
}

type PersonalDeviceGrantRequest struct {
	TenantID              string
	UserID                string
	DeviceID              string
	DeviceOS              string
	BoundProjectPaths     []string
	AuthorizedModelRoutes []string
	ApprovedPlugins       []string
	RequireToolApproval   bool
	TTL                   time.Duration
}

// PersonalDeviceGrantStore manages personal-device grants completely independently of
// cloud node directories and compute capacity reservations (B09a/B09b).
type PersonalDeviceGrantStore struct {
	mu     sync.RWMutex
	grants map[string]PersonalDeviceGrant
}

func NewPersonalDeviceGrantStore() *PersonalDeviceGrantStore {
	return &PersonalDeviceGrantStore{grants: make(map[string]PersonalDeviceGrant)}
}

func newGrantID() string {
	var b [12]byte
	_, _ = rand.Read(b[:])
	return "pdg-" + hex.EncodeToString(b[:])
}

func (s *PersonalDeviceGrantStore) Issue(req PersonalDeviceGrantRequest, now time.Time) (PersonalDeviceGrant, error) {
	if strings.TrimSpace(req.TenantID) == "" || strings.TrimSpace(req.UserID) == "" || strings.TrimSpace(req.DeviceID) == "" {
		return PersonalDeviceGrant{}, ErrInvalid
	}
	ttl := req.TTL
	if ttl <= 0 {
		ttl = 8 * time.Hour
	}
	if ttl > 24*time.Hour {
		ttl = 24 * time.Hour
	}
	grant := PersonalDeviceGrant{
		GrantID:               newGrantID(),
		TenantID:              strings.TrimSpace(req.TenantID),
		UserID:                strings.TrimSpace(req.UserID),
		DeviceID:              strings.TrimSpace(req.DeviceID),
		DeviceOS:              strings.TrimSpace(req.DeviceOS),
		BoundProjectPaths:     append([]string(nil), req.BoundProjectPaths...),
		AuthorizedModelRoutes: append([]string(nil), req.AuthorizedModelRoutes...),
		ApprovedPlugins:       append([]string(nil), req.ApprovedPlugins...),
		RequireToolApproval:   req.RequireToolApproval,
		IssuedAt:              now.UTC(),
		ExpiresAt:             now.UTC().Add(ttl),
	}
	s.mu.Lock()
	s.grants[grant.GrantID] = grant
	s.mu.Unlock()
	return grant, nil
}

func (s *PersonalDeviceGrantStore) VerifyTaskAdmission(
	grantID, tenantID, userID, deviceID, projectPath, modelRoute string,
	now time.Time,
) (PersonalDeviceGrant, error) {
	s.mu.RLock()
	grant, ok := s.grants[strings.TrimSpace(grantID)]
	s.mu.RUnlock()
	if !ok {
		return PersonalDeviceGrant{}, ErrDeviceGrantNotFound
	}
	if grant.TenantID != tenantID || grant.UserID != userID || grant.DeviceID != deviceID {
		return PersonalDeviceGrant{}, ErrDeviceGrantNotFound
	}
	if grant.Revoked {
		return PersonalDeviceGrant{}, ErrDeviceGrantRevoked
	}
	if !now.UTC().Before(grant.ExpiresAt) {
		return PersonalDeviceGrant{}, ErrDeviceGrantExpired
	}
	if len(grant.BoundProjectPaths) > 0 && projectPath != "" {
		matched := false
		for _, p := range grant.BoundProjectPaths {
			if p == projectPath {
				matched = true
				break
			}
		}
		if !matched {
			return PersonalDeviceGrant{}, ErrDeviceProjectNotBound
		}
	}
	if modelRoute != "" {
		allowed := false
		for _, r := range grant.AuthorizedModelRoutes {
			if r == modelRoute {
				allowed = true
				break
			}
		}
		if !allowed {
			return PersonalDeviceGrant{}, ErrDeviceRouteNotAllowed
		}
	}
	return grant, nil
}

func (s *PersonalDeviceGrantStore) Revoke(grantID, reason string, now time.Time) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	grant, ok := s.grants[strings.TrimSpace(grantID)]
	if !ok {
		return ErrDeviceGrantNotFound
	}
	t := now.UTC()
	grant.Revoked = true
	grant.RevokedAt = &t
	grant.RevokedReason = strings.TrimSpace(reason)
	s.grants[grant.GrantID] = grant
	return nil
}

// Renew extends a short-lived personal-device grant for background workers without
// requiring an active Client browser session (J05). Rejects revoked, expired, or mismatched grants.
func (s *PersonalDeviceGrantStore) Renew(
	grantID, tenantID, userID, deviceID string,
	ttl time.Duration,
	now time.Time,
) (PersonalDeviceGrant, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	grant, ok := s.grants[strings.TrimSpace(grantID)]
	if !ok {
		return PersonalDeviceGrant{}, ErrDeviceGrantNotFound
	}
	if grant.TenantID != tenantID || grant.UserID != userID || grant.DeviceID != deviceID {
		return PersonalDeviceGrant{}, ErrDeviceGrantNotFound
	}
	if grant.Revoked {
		return PersonalDeviceGrant{}, ErrDeviceGrantRevoked
	}
	if !now.UTC().Before(grant.ExpiresAt) {
		return PersonalDeviceGrant{}, ErrDeviceGrantExpired
	}
	if ttl <= 0 {
		ttl = 4 * time.Hour
	}
	if ttl > 24*time.Hour {
		ttl = 24 * time.Hour
	}
	grant.ExpiresAt = now.UTC().Add(ttl)
	s.grants[grant.GrantID] = grant
	return grant, nil
}

// ActiveDevSession tracks an online development machine session that may be attached
// from multiple authorized devices belonging to the SAME (tenant, user) (C10).
type ActiveDevSession struct {
	SessionID       string
	TenantID        string
	UserID          string
	RuntimeID       string
	AttachedGrants  map[string]time.Time
}

// DeviceSessionHandoffManager coordinates multi-device session continuity and
// immediate access termination on logout, unbind, or revocation (C10).
type DeviceSessionHandoffManager struct {
	mu       sync.RWMutex
	grants   *PersonalDeviceGrantStore
	sessions map[string]*ActiveDevSession
}

func NewDeviceSessionHandoffManager(grants *PersonalDeviceGrantStore) *DeviceSessionHandoffManager {
	return &DeviceSessionHandoffManager{
		grants:   grants,
		sessions: make(map[string]*ActiveDevSession),
	}
}

func (m *DeviceSessionHandoffManager) OpenSession(sessionID, tenantID, userID, runtimeID string) error {
	if strings.TrimSpace(sessionID) == "" || strings.TrimSpace(tenantID) == "" || strings.TrimSpace(userID) == "" {
		return ErrInvalid
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	m.sessions[sessionID] = &ActiveDevSession{
		SessionID:      sessionID,
		TenantID:       tenantID,
		UserID:         userID,
		RuntimeID:      runtimeID,
		AttachedGrants: make(map[string]time.Time),
	}
	return nil
}

// AttachDevice lets another authorized device of the same (tenant, user) continue
// the active online dev machine session (C10).
func (m *DeviceSessionHandoffManager) AttachDevice(
	sessionID, grantID, tenantID, userID, deviceID string,
	now time.Time,
) error {
	if _, err := m.grants.VerifyTaskAdmission(grantID, tenantID, userID, deviceID, "", "", now); err != nil {
		return err
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	sess, ok := m.sessions[sessionID]
	if !ok || sess.TenantID != tenantID || sess.UserID != userID {
		return ErrDeviceGrantNotFound
	}
	sess.AttachedGrants[grantID] = now.UTC()
	return nil
}

// VerifyDeviceAccess re-checks that the attached device's grant is still active and
// has not been logged out, unbound, or revoked (C10).
func (m *DeviceSessionHandoffManager) VerifyDeviceAccess(
	sessionID, grantID, tenantID, userID, deviceID string,
	now time.Time,
) error {
	if _, err := m.grants.VerifyTaskAdmission(grantID, tenantID, userID, deviceID, "", "", now); err != nil {
		m.mu.Lock()
		if sess, ok := m.sessions[sessionID]; ok {
			delete(sess.AttachedGrants, grantID)
		}
		m.mu.Unlock()
		return err
	}
	m.mu.RLock()
	defer m.mu.RUnlock()
	sess, ok := m.sessions[sessionID]
	if !ok || sess.TenantID != tenantID || sess.UserID != userID {
		return ErrDeviceGrantNotFound
	}
	if _, attached := sess.AttachedGrants[grantID]; !attached {
		return ErrDeviceGrantRevoked
	}
	return nil
}

// DisconnectOnRevoke immediately revokes a device grant and removes it from all sessions (C10).
func (m *DeviceSessionHandoffManager) DisconnectOnRevoke(grantID, reason string, now time.Time) error {
	if err := m.grants.Revoke(grantID, reason, now); err != nil {
		return err
	}
	m.mu.Lock()
	for _, sess := range m.sessions {
		delete(sess.AttachedGrants, grantID)
	}
	m.mu.Unlock()
	return nil
}
