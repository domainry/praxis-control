package controlmonitoring

import (
	"errors"
	"time"
)

var ErrInvalid = errors.New("control monitoring value is invalid")

const (
	ObservationWindow = 5 * time.Minute
	NodeFreshness     = 30 * time.Second
)

type RuntimeFacts struct {
	Active         int64
	Ready          int64
	Provisioning   int64
	Stopping       int64
	Failed         int64
	RemoteAssigned int64
	RemoteFresh    int64
	RemoteStale    int64
}

func (facts RuntimeFacts) HasNonNegativeCoreCounts() bool {
	return facts.Active >= 0 && facts.Ready >= 0 && facts.Provisioning >= 0
}

func (facts RuntimeFacts) HasNonNegativeTerminalCounts() bool {
	return facts.Stopping >= 0 && facts.Failed >= 0
}

func (facts RuntimeFacts) HasNonNegativeRemoteCounts() bool {
	return facts.RemoteAssigned >= 0 && facts.RemoteFresh >= 0 && facts.RemoteStale >= 0
}

func (facts RuntimeFacts) HasConsistentTotals() bool {
	return facts.Ready+facts.Provisioning+facts.Stopping+facts.Failed == facts.Active &&
		facts.RemoteFresh+facts.RemoteStale == facts.RemoteAssigned &&
		facts.RemoteAssigned <= facts.Active
}

func (facts RuntimeFacts) Validate() error {
	if !facts.HasNonNegativeCoreCounts() || !facts.HasNonNegativeTerminalCounts() ||
		!facts.HasNonNegativeRemoteCounts() || !facts.HasConsistentTotals() {
		return ErrInvalid
	}
	return nil
}

type QueueFacts struct {
	Depth           int64
	OldestCreatedAt time.Time
	Arrivals        int64
	Completions     int64
	CompletedGood   int64
	CompletedBad    int64
	RetryCount      int64
	DeadLetterCount int64
}

func (facts QueueFacts) HasNonNegativeVolumeCounts() bool {
	return facts.Depth >= 0 && facts.Arrivals >= 0 && facts.Completions >= 0
}

func (facts QueueFacts) HasNonNegativeOutcomeCounts() bool {
	return facts.CompletedGood >= 0 && facts.CompletedBad >= 0 && facts.CompletedGood+facts.CompletedBad == facts.Completions
}

func (facts QueueFacts) HasNonNegativeRetryCounts() bool {
	return facts.RetryCount >= 0 && facts.DeadLetterCount >= 0
}

func (facts QueueFacts) HasConsistentOldestTimestamp(observedAt time.Time) bool {
	if facts.Depth == 0 {
		return facts.OldestCreatedAt.IsZero()
	}
	return !facts.OldestCreatedAt.IsZero() && !facts.OldestCreatedAt.After(observedAt)
}

func (facts QueueFacts) Validate(observedAt time.Time) error {
	if observedAt.IsZero() || !facts.HasNonNegativeVolumeCounts() || !facts.HasNonNegativeOutcomeCounts() ||
		!facts.HasNonNegativeRetryCounts() || !facts.HasConsistentOldestTimestamp(observedAt) {
		return ErrInvalid
	}
	return nil
}

func (facts QueueFacts) OldestAge(observedAt time.Time) time.Duration {
	if facts.OldestCreatedAt.IsZero() || observedAt.Before(facts.OldestCreatedAt) {
		return 0
	}
	return observedAt.Sub(facts.OldestCreatedAt)
}

type Snapshot struct {
	ObservedAt       time.Time
	Runtimes         RuntimeFacts
	ProvisionQueue   QueueFacts
	StopQueue        QueueFacts
	RemoveQueue      QueueFacts
	RecoveryOutcomes QueueFacts
}

func (snapshot Snapshot) HasValidLifecycleQueues() bool {
	return snapshot.ProvisionQueue.Validate(snapshot.ObservedAt) == nil &&
		snapshot.StopQueue.Validate(snapshot.ObservedAt) == nil &&
		snapshot.RemoveQueue.Validate(snapshot.ObservedAt) == nil
}

func (snapshot Snapshot) HasValidRecoveryOutcomes() bool {
	return snapshot.RecoveryOutcomes.Validate(snapshot.ObservedAt) == nil &&
		snapshot.RecoveryOutcomes.Depth == 0 &&
		snapshot.RecoveryOutcomes.OldestCreatedAt.IsZero()
}

func (snapshot Snapshot) Validate() error {
	if snapshot.ObservedAt.IsZero() || snapshot.Runtimes.Validate() != nil ||
		!snapshot.HasValidLifecycleQueues() || !snapshot.HasValidRecoveryOutcomes() {
		return ErrInvalid
	}
	return nil
}
