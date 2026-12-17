package relayconnections

import (
	"context"
	"errors"
	"sync"
)

var (
	ErrUserConnectionLimitExceeded = errors.New("global per-user websocket connection limit exceeded")
	ErrBrokerDraining              = errors.New("websocket broker is draining for pod shutdown")
)

// Envelope is routed across K8s Control/Relay replicas via Redis Pub/Sub or NATS.
type Envelope struct {
	TenantID string
	UserID   string
	Payload  []byte
}

// PubSubBus abstracts Redis Pub/Sub or NATS for cross-Pod WebSocket delivery.
type PubSubBus interface {
	Publish(ctx context.Context, topic string, msg Envelope) error
	Subscribe(topic string, handler func(Envelope)) (unsubscribe func())
}

// DistributedWSBroker coordinates multi-replica WebSocket connections, global per-user
// connection limits, cross-Pod command delivery, and graceful Pod drain.
type DistributedWSBroker struct {
	podID       string
	bus         PubSubBus
	maxPerUser  int
	globalCount *GlobalUserConnectionCounter

	mu       sync.Mutex
	draining bool
	local    map[string]map[string]func(Envelope) // userKey -> connID -> deliver
	unsubs   map[string]func()                    // userKey -> bus unsubscribe
}

type GlobalUserConnectionCounter struct {
	mu     sync.Mutex
	counts map[string]int
}

func NewGlobalUserConnectionCounter() *GlobalUserConnectionCounter {
	return &GlobalUserConnectionCounter{counts: make(map[string]int)}
}

func (c *GlobalUserConnectionCounter) Acquire(userKey string, limit int) bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	if limit > 0 && c.counts[userKey] >= limit {
		return false
	}
	c.counts[userKey]++
	return true
}

func (c *GlobalUserConnectionCounter) Release(userKey string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.counts[userKey] > 0 {
		c.counts[userKey]--
		if c.counts[userKey] == 0 {
			delete(c.counts, userKey)
		}
	}
}

func (c *GlobalUserConnectionCounter) Count(userKey string) int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.counts[userKey]
}

func NewDistributedWSBroker(podID string, bus PubSubBus, counter *GlobalUserConnectionCounter, maxPerUser int) *DistributedWSBroker {
	if maxPerUser <= 0 {
		maxPerUser = 5
	}
	if counter == nil {
		counter = NewGlobalUserConnectionCounter()
	}
	return &DistributedWSBroker{
		podID:       podID,
		bus:         bus,
		maxPerUser:  maxPerUser,
		globalCount: counter,
		local:       make(map[string]map[string]func(Envelope)),
		unsubs:      make(map[string]func()),
	}
}

func userTopic(tenantID, userID string) string {
	return "praxis:ws:" + tenantID + ":" + userID
}

func (b *DistributedWSBroker) Register(tenantID, userID, connID string, deliver func(Envelope)) (func(), error) {
	key := userTopic(tenantID, userID)
	b.mu.Lock()
	if b.draining {
		b.mu.Unlock()
		return nil, ErrBrokerDraining
	}
	if !b.globalCount.Acquire(key, b.maxPerUser) {
		b.mu.Unlock()
		return nil, ErrUserConnectionLimitExceeded
	}
	conns, ok := b.local[key]
	if !ok {
		conns = make(map[string]func(Envelope))
		b.local[key] = conns
		if b.bus != nil {
			b.unsubs[key] = b.bus.Subscribe(key, func(msg Envelope) {
				b.deliverLocal(key, msg)
			})
		}
	}
	conns[connID] = deliver
	b.mu.Unlock()

	var once sync.Once
	return func() {
		once.Do(func() {
			b.unregister(key, connID)
		})
	}, nil
}

func (b *DistributedWSBroker) unregister(key, connID string) {
	b.mu.Lock()
	if conns, ok := b.local[key]; ok {
		if _, exists := conns[connID]; exists {
			delete(conns, connID)
			b.globalCount.Release(key)
		}
		if len(conns) == 0 {
			delete(b.local, key)
			if unsub, ok := b.unsubs[key]; ok {
				unsub()
				delete(b.unsubs, key)
			}
		}
	}
	b.mu.Unlock()
}

func (b *DistributedWSBroker) deliverLocal(key string, msg Envelope) {
	b.mu.Lock()
	conns := b.local[key]
	targets := make([]func(Envelope), 0, len(conns))
	for _, fn := range conns {
		targets = append(targets, fn)
	}
	b.mu.Unlock()
	for _, fn := range targets {
		fn(msg)
	}
}

// Dispatch publishes a command to the user's cluster-wide topic so any replica holding
// the user's WebSocket connection receives it.
func (b *DistributedWSBroker) Dispatch(ctx context.Context, msg Envelope) error {
	key := userTopic(msg.TenantID, msg.UserID)
	if b.bus != nil {
		return b.bus.Publish(ctx, key, msg)
	}
	b.deliverLocal(key, msg)
	return nil
}

// Drain stops accepting new connections and releases all local connections & subscriptions
// cleanly during K8s rolling updates (preStop hook).
func (b *DistributedWSBroker) Drain() int {
	b.mu.Lock()
	b.draining = true
	released := 0
	for key, conns := range b.local {
		for connID := range conns {
			delete(conns, connID)
			b.globalCount.Release(key)
			released++
		}
		delete(b.local, key)
		if unsub, ok := b.unsubs[key]; ok {
			unsub()
			delete(b.unsubs, key)
		}
	}
	b.mu.Unlock()
	return released
}
