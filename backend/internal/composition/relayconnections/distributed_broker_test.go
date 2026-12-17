package relayconnections

import (
	"context"
	"errors"
	"sync"
	"testing"
)

type inMemoryPubSub struct {
	mu   sync.Mutex
	subs map[string]map[int]func(Envelope)
	next int
}

func newInMemoryPubSub() *inMemoryPubSub {
	return &inMemoryPubSub{subs: make(map[string]map[int]func(Envelope))}
}

func (p *inMemoryPubSub) Publish(_ context.Context, topic string, msg Envelope) error {
	p.mu.Lock()
	handlers := make([]func(Envelope), 0, len(p.subs[topic]))
	for _, fn := range p.subs[topic] {
		handlers = append(handlers, fn)
	}
	p.mu.Unlock()
	for _, fn := range handlers {
		fn(msg)
	}
	return nil
}

func (p *inMemoryPubSub) Subscribe(topic string, handler func(Envelope)) func() {
	p.mu.Lock()
	p.next++
	id := p.next
	if p.subs[topic] == nil {
		p.subs[topic] = make(map[int]func(Envelope))
	}
	p.subs[topic][id] = handler
	p.mu.Unlock()
	return func() {
		p.mu.Lock()
		delete(p.subs[topic], id)
		p.mu.Unlock()
	}
}

func TestDistributedWSBrokerCrossPodDeliveryGlobalLimitAndDrain(t *testing.T) {
	bus := newInMemoryPubSub()
	counter := NewGlobalUserConnectionCounter()

	podA := NewDistributedWSBroker("control-pod-a", bus, counter, 2)
	podB := NewDistributedWSBroker("control-pod-b", bus, counter, 2)

	var received []string
	unreg1, err := podB.Register("tenant-42", "user-1", "conn-1", func(e Envelope) {
		received = append(received, string(e.Payload))
	})
	if err != nil {
		t.Fatalf("register conn-1 on podB: %v", err)
	}
	defer unreg1()

	// Dispatch from podA -> delivered to user-1 connected on podB via PubSub bus
	if err := podA.Dispatch(context.Background(), Envelope{TenantID: "tenant-42", UserID: "user-1", Payload: []byte("cmd-run-1")}); err != nil {
		t.Fatalf("dispatch from podA: %v", err)
	}
	if len(received) != 1 || received[0] != "cmd-run-1" {
		t.Fatalf("expected cross-pod delivery of cmd-run-1, got %v", received)
	}

	// Global per-user limit (2) enforced across podA + podB
	unreg2, err := podA.Register("tenant-42", "user-1", "conn-2", func(Envelope) {})
	if err != nil {
		t.Fatalf("register conn-2 on podA: %v", err)
	}
	defer unreg2()

	if _, err := podB.Register("tenant-42", "user-1", "conn-3", func(Envelope) {}); !errors.Is(err, ErrUserConnectionLimitExceeded) {
		t.Fatalf("expected ErrUserConnectionLimitExceeded for 3rd connection across pods, got %v", err)
	}

	// Graceful drain on podB releases its connection and rejects new registrations
	if released := podB.Drain(); released != 1 {
		t.Fatalf("expected 1 released connection on podB drain, got %d", released)
	}
	if _, err := podB.Register("tenant-42", "user-1", "conn-4", func(Envelope) {}); !errors.Is(err, ErrBrokerDraining) {
		t.Fatalf("expected ErrBrokerDraining on draining podB, got %v", err)
	}
	if got := counter.Count(userTopic("tenant-42", "user-1")); got != 1 {
		t.Fatalf("expected global count=1 after podB drain, got %d", got)
	}
}
