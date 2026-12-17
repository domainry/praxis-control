package runtimecontrol

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"
)

func TestDeviceWSHubBroadcastRevokeAndZeroLeak(t *testing.T) {
	hub := newDeviceWSHub()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		grantID := r.URL.Query().Get("grant")
		ws, err := hub.upgrader.Upgrade(w, r, nil)
		if err != nil {
			return
		}
		c := &deviceWSConn{
			hub:       hub,
			conn:      ws,
			tenantID:  "tenant-a",
			userID:    "alice",
			sessionID: "sess-1",
			grantID:   grantID,
			deviceID:  "dev-" + grantID,
			send:      make(chan []byte, wsSendBufferSize),
			done:      make(chan struct{}),
		}
		if !hub.register(c) {
			c.closeWithReason(websocket.CloseTryAgainLater, "connection_limit")
			return
		}
		go c.writePump()
		c.readPump()
	}))
	defer srv.Close()

	wsURL := "ws" + strings.TrimPrefix(srv.URL, "http")
	c1, _, err := websocket.DefaultDialer.Dial(wsURL+"?grant=g1", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c1.Close()
	c2, _, err := websocket.DefaultDialer.Dial(wsURL+"?grant=g2", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c2.Close()

	// Wait briefly for both connections to register.
	deadline := time.Now().Add(2 * time.Second)
	for hub.ActiveCount() < 2 && time.Now().Before(deadline) {
		time.Sleep(10 * time.Millisecond)
	}
	if hub.ActiveCount() != 2 {
		t.Fatalf("expected 2 active WS conns, got %d", hub.ActiveCount())
	}

	// Broadcast event reaches both attached devices.
	if n := hub.BroadcastToSession("tenant-a", "alice", "sess-1", []byte(`{"event":"diff_ready"}`)); n != 2 {
		t.Fatalf("expected broadcast to 2 peers, got %d", n)
	}
	_ = c1.SetReadDeadline(time.Now().Add(2 * time.Second))
	_, msg1, err := c1.ReadMessage()
	if err != nil || !strings.Contains(string(msg1), "diff_ready") {
		t.Fatalf("c1 read failed: %v %s", err, string(msg1))
	}
	_ = c2.SetReadDeadline(time.Now().Add(2 * time.Second))
	_, msg2, err := c2.ReadMessage()
	if err != nil || !strings.Contains(string(msg2), "diff_ready") {
		t.Fatalf("c2 read failed: %v %s", err, string(msg2))
	}

	// Revoking g1 immediately disconnects c1 while keeping c2 alive.
	if closed := hub.DisconnectByGrant("g1"); closed != 1 {
		t.Fatalf("expected 1 conn closed on revoke, got %d", closed)
	}
	_ = c1.SetReadDeadline(time.Now().Add(2 * time.Second))
	if _, _, err := c1.ReadMessage(); err == nil {
		t.Fatal("expected c1 to receive close error after grant revocation")
	}

	// Closing c2 leaves 0 active connections and 0 leaked map entries.
	_ = c2.Close()
	deadline = time.Now().Add(2 * time.Second)
	for hub.ActiveCount() > 0 && time.Now().Before(deadline) {
		time.Sleep(10 * time.Millisecond)
	}
	if hub.ActiveCount() != 0 {
		t.Fatalf("expected 0 active conns after cleanup (zero leak), got %d", hub.ActiveCount())
	}
	hub.mu.RLock()
	leakedMaps := len(hub.byUser) + len(hub.bySession) + len(hub.byGrant)
	hub.mu.RUnlock()
	if leakedMaps != 0 {
		t.Fatalf("expected all hub maps pruned to 0, got %d entries", leakedMaps)
	}
}
