package controlmonitoring

import (
	"sync"
	"time"
)

const driverObservationFreshness = 30 * time.Second

type DriverHealthSnapshot struct {
	AttemptedAt time.Time
	SucceededAt time.Time
	Failed      bool
}

func (snapshot DriverHealthSnapshot) Observed() bool {
	return !snapshot.AttemptedAt.IsZero()
}

func (snapshot DriverHealthSnapshot) Stale(now time.Time) bool {
	return snapshot.Observed() && now.UTC().Sub(snapshot.AttemptedAt) > driverObservationFreshness
}

type DriverHealth struct {
	mutex       sync.RWMutex
	attemptedAt time.Time
	succeededAt time.Time
	failed      bool
}

func NewDriverHealth() *DriverHealth {
	return &DriverHealth{}
}

func (health *DriverHealth) Record(at time.Time, err error) {
	if health == nil || at.IsZero() {
		return
	}
	at = at.UTC()
	health.mutex.Lock()
	health.attemptedAt = at
	health.failed = err != nil
	if err == nil {
		health.succeededAt = at
	}
	health.mutex.Unlock()
}

func (health *DriverHealth) Snapshot() DriverHealthSnapshot {
	if health == nil {
		return DriverHealthSnapshot{}
	}
	health.mutex.RLock()
	snapshot := DriverHealthSnapshot{AttemptedAt: health.attemptedAt, SucceededAt: health.succeededAt, Failed: health.failed}
	health.mutex.RUnlock()
	return snapshot
}
