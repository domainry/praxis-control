package controlmonitoring

import (
	"context"
	"sync"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type ProjectionHealthSnapshot struct {
	AttemptedAt         time.Time
	SucceededAt         time.Time
	FailedAt            time.Time
	TotalAttempts       uint64
	TotalFailures       uint64
	ConsecutiveFailures uint64
	AlertActive         bool
	LastFailedStage     domain.RuntimeFactProjectionStage
	LastFailedSequence  uint64
	LastFailedWorkspace domain.WorkspaceID
	LastTraceparent     string
	LastQueueWaitMs     int64
}

type ProjectionHealth struct {
	mutex    sync.RWMutex
	snapshot ProjectionHealthSnapshot
}

func NewProjectionHealth() *ProjectionHealth {
	return &ProjectionHealth{}
}

func (health *ProjectionHealth) RecordRuntimeFactProjectionOutcome(
	_ context.Context,
	observation domain.RuntimeFactProjectionObservation,
) {
	if health == nil || observation.Validate() != nil {
		return
	}
	observedAt := observation.ObservedAt.UTC()
	health.mutex.Lock()
	health.snapshot.AttemptedAt = observedAt
	health.snapshot.TotalAttempts++
	health.snapshot.LastTraceparent = observation.Traceparent
	health.snapshot.LastQueueWaitMs = observation.QueueWaitMs
	if observation.Succeeded {
		health.snapshot.SucceededAt = observedAt
		health.snapshot.ConsecutiveFailures = 0
		health.snapshot.AlertActive = false
	} else {
		health.snapshot.FailedAt = observedAt
		health.snapshot.TotalFailures++
		health.snapshot.ConsecutiveFailures++
		health.snapshot.AlertActive = observation.AlertSignal
		health.snapshot.LastFailedStage = observation.Stage
		health.snapshot.LastFailedSequence = observation.AttemptedSequence
		health.snapshot.LastFailedWorkspace = observation.WorkspaceID
	}
	health.mutex.Unlock()
}

func (health *ProjectionHealth) Snapshot() ProjectionHealthSnapshot {
	if health == nil {
		return ProjectionHealthSnapshot{}
	}
	health.mutex.RLock()
	snapshot := health.snapshot
	health.mutex.RUnlock()
	return snapshot
}
