package runtimecontrol

import (
	"errors"
	"strings"
	"sync"
	"time"
)

var (
	ErrFrozen              = errors.New("authorization blocked by active containment freeze")
	ErrControlPlaneOffline = errors.New("control plane unhealthy: fail-closed denies new authorizations")
	ErrOldIdentityActive   = errors.New("cannot mark incident recovered while old identity is still active")
)

// FreezeScope identifies the containment blast-radius granularity (S08).
type FreezeScope string

const (
	FreezeScopeTask   FreezeScope = "task"
	FreezeScopeUser   FreezeScope = "user"
	FreezeScopeNode   FreezeScope = "node"
	FreezeScopeTenant FreezeScope = "tenant"
)

type FreezeRecord struct {
	Scope     FreezeScope
	TargetID  string
	Reason    string
	Actor     string
	CreatedAt time.Time
}

// ContainmentFreezeRegistry provides independent kill/freeze switches per task, user,
// node, and tenant, plus fail-closed behavior during control-plane outages (S08).
type ContainmentFreezeRegistry struct {
	mu                  sync.RWMutex
	controlPlaneHealthy bool
	freezes             map[FreezeScope]map[string]FreezeRecord
}

func NewContainmentFreezeRegistry() *ContainmentFreezeRegistry {
	return &ContainmentFreezeRegistry{
		controlPlaneHealthy: true,
		freezes: map[FreezeScope]map[string]FreezeRecord{
			FreezeScopeTask:   {},
			FreezeScopeUser:   {},
			FreezeScopeNode:   {},
			FreezeScopeTenant: {},
		},
	}
}

func (r *ContainmentFreezeRegistry) SetControlPlaneHealthy(healthy bool) {
	r.mu.Lock()
	r.controlPlaneHealthy = healthy
	r.mu.Unlock()
}

func (r *ContainmentFreezeRegistry) Freeze(scope FreezeScope, targetID, reason, actor string, now time.Time) error {
	targetID = strings.TrimSpace(targetID)
	if targetID == "" || strings.TrimSpace(reason) == "" {
		return ErrInvalid
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	m, ok := r.freezes[scope]
	if !ok {
		return ErrInvalid
	}
	m[targetID] = FreezeRecord{
		Scope:     scope,
		TargetID:  targetID,
		Reason:    reason,
		Actor:     actor,
		CreatedAt: now.UTC(),
	}
	return nil
}

func (r *ContainmentFreezeRegistry) Unfreeze(scope FreezeScope, targetID string) {
	r.mu.Lock()
	if m, ok := r.freezes[scope]; ok {
		delete(m, strings.TrimSpace(targetID))
	}
	r.mu.Unlock()
}

// CheckAuthorization fails closed when control plane is unhealthy or any of
// tenant, node, user, or task is frozen.
func (r *ContainmentFreezeRegistry) CheckAuthorization(tenantID, nodeID, userID, taskID string) error {
	r.mu.RLock()
	defer r.mu.RUnlock()
	if !r.controlPlaneHealthy {
		return ErrControlPlaneOffline
	}
	checks := []struct {
		scope FreezeScope
		id    string
	}{
		{FreezeScopeTenant, tenantID},
		{FreezeScopeNode, nodeID},
		{FreezeScopeUser, userID},
		{FreezeScopeTask, taskID},
	}
	for _, c := range checks {
		if c.id == "" {
			continue
		}
		if _, frozen := r.freezes[c.scope][c.id]; frozen {
			return ErrFrozen
		}
	}
	return nil
}

// ContainmentIncident tracks MTTD, MTTI, revocation, and MTTR timelines (S08).
type ContainmentIncident struct {
	IncidentID          string
	DetectedAt          time.Time
	IsolatedAt          time.Time
	RevokedAt           time.Time
	OldIdentityVerified bool
	RecoveredAt         time.Time
}

func (inc *ContainmentIncident) MarkRecovered(at time.Time) error {
	if inc.DetectedAt.IsZero() || inc.IsolatedAt.IsZero() || inc.RevokedAt.IsZero() {
		return ErrInvalid
	}
	if !inc.OldIdentityVerified {
		return ErrOldIdentityActive
	}
	inc.RecoveredAt = at.UTC()
	return nil
}
