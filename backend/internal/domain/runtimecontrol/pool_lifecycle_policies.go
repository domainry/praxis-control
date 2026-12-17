package runtimecontrol

import (
	"errors"
	"strings"
	"sync"
	"time"
)

var (
	ErrUpgradeAlreadyInflight = errors.New("runtime already has an in-flight spec upgrade reservation")
	ErrUpgradeNotFound        = errors.New("no in-flight upgrade found for runtime")
	ErrCleanupCancelled       = errors.New("host cleanup run was cancelled")
)

// SSHOnboardingAttempt tracks an idempotent Linux host SSH onboarding attempt and
// guarantees ephemeral credentials are zeroized on both success and failure (F01, S02).
type SSHOnboardingAttempt struct {
	AttemptID          string
	TenantID           string
	NodeID             string
	HostAddr           string
	PinnedFingerprint  string
	CredentialRef      string
	ephemeralKeyBytes  []byte
	Retries            int
	Completed          bool
	CredentialsCleared bool
}

func NewSSHOnboardingAttempt(attemptID, tenantID, nodeID, hostAddr, fingerprint, credRef string, ephemeralKey []byte) *SSHOnboardingAttempt {
	buf := append([]byte(nil), ephemeralKey...)
	return &SSHOnboardingAttempt{
		AttemptID:         attemptID,
		TenantID:          tenantID,
		NodeID:            nodeID,
		HostAddr:          hostAddr,
		PinnedFingerprint: fingerprint,
		CredentialRef:     credRef,
		ephemeralKeyBytes: buf,
	}
}

// DestroyCredentials overwrites and clears ephemeral SSH credentials in memory (S02).
func (a *SSHOnboardingAttempt) DestroyCredentials() {
	for i := range a.ephemeralKeyBytes {
		a.ephemeralKeyBytes[i] = 0
	}
	a.ephemeralKeyBytes = nil
	a.CredentialsCleared = true
}

func (a *SSHOnboardingAttempt) Finish(success bool) {
	if success {
		a.Completed = true
	} else {
		a.Retries++
	}
	a.DestroyCredentials()
}

// InflightUpgradeReservation prevents double-allocating in-flight capacity and
// supports atomic rollback/restoration on failure or timeout (R01-R05, P1).
type InflightUpgradeReservation struct {
	RuntimeID         string
	NodeID            string
	PreviousCPUMillis uint32
	PreviousMemBytes  uint64
	TargetCPUMillis   uint32
	TargetMemBytes    uint64
	DeltaCPUMillis    uint32
	DeltaMemBytes     uint64
	Deadline          time.Time
}

type UpgradeCompensationTracker struct {
	mu       sync.Mutex
	inflight map[string]InflightUpgradeReservation
}

func NewUpgradeCompensationTracker() *UpgradeCompensationTracker {
	return &UpgradeCompensationTracker{inflight: make(map[string]InflightUpgradeReservation)}
}

func (t *UpgradeCompensationTracker) Begin(res InflightUpgradeReservation) error {
	if strings.TrimSpace(res.RuntimeID) == "" || res.TargetCPUMillis < res.PreviousCPUMillis || res.TargetMemBytes < res.PreviousMemBytes {
		return ErrInvalid
	}
	res.DeltaCPUMillis = res.TargetCPUMillis - res.PreviousCPUMillis
	res.DeltaMemBytes = res.TargetMemBytes - res.PreviousMemBytes
	t.mu.Lock()
	defer t.mu.Unlock()
	if _, exists := t.inflight[res.RuntimeID]; exists {
		return ErrUpgradeAlreadyInflight
	}
	t.inflight[res.RuntimeID] = res
	return nil
}

// CompensateFailure releases the incremental reservation and returns the restored previous spec.
func (t *UpgradeCompensationTracker) CompensateFailure(runtimeID string) (restoredCPU uint32, restoredMem uint64, releasedDeltaCPU uint32, releasedDeltaMem uint64, err error) {
	t.mu.Lock()
	defer t.mu.Unlock()
	res, ok := t.inflight[runtimeID]
	if !ok {
		return 0, 0, 0, 0, ErrUpgradeNotFound
	}
	delete(t.inflight, runtimeID)
	return res.PreviousCPUMillis, res.PreviousMemBytes, res.DeltaCPUMillis, res.DeltaMemBytes, nil
}

// ExpireTimedOut finds and compensates all upgrades past their deadline (P1).
func (t *UpgradeCompensationTracker) ExpireTimedOut(now time.Time) []InflightUpgradeReservation {
	t.mu.Lock()
	defer t.mu.Unlock()
	var expired []InflightUpgradeReservation
	for id, res := range t.inflight {
		if !now.UTC().Before(res.Deadline) {
			expired = append(expired, res)
			delete(t.inflight, id)
		}
	}
	return expired
}

// HostCleanupPolicySpec is pushed from Control to Nodes with versioned retention & watermarks (G01-G08).
type HostCleanupPolicySpec struct {
	PolicyVersion        string
	ScheduleIntervalSecs uint64
	TempTTLSecs          uint64
	LogTTLSecs           uint64
	BuildTTLSecs         uint64
	WarnWatermarkPct     uint8
	PauseWatermarkPct    uint8
	RecoverWatermarkPct  uint8
	MaxIOBytesPerSec     uint64
}

type CleanupRunAudit struct {
	RunID              string
	NodeID             string
	PolicyVersion      string
	Trigger            string
	Cancelled          bool
	EstimatedBytes     uint64
	ActualFreedBytes   uint64
	AvailableBefore    uint64
	AvailableAfter     uint64
	RecordedAt         time.Time
}

// HostAlertDeduplicator deduplicates node health alerts and emits a single recovery
// notification once healthy (M04). Never stores filenames, user paths, or credentials.
type HostAlertDeduplicator struct {
	mu     sync.Mutex
	active map[string]time.Time
}

func NewHostAlertDeduplicator() *HostAlertDeduplicator {
	return &HostAlertDeduplicator{active: make(map[string]time.Time)}
}

func (d *HostAlertDeduplicator) Observe(tenantID, nodeID, alertKind string, firing bool, now time.Time) (emitAlert bool, emitRecovery bool) {
	key := tenantID + "|" + nodeID + "|" + alertKind
	d.mu.Lock()
	defer d.mu.Unlock()
	_, wasActive := d.active[key]
	if firing {
		if !wasActive {
			d.active[key] = now.UTC()
			return true, false
		}
		return false, false
	}
	if wasActive {
		delete(d.active, key)
		return false, true
	}
	return false, false
}
