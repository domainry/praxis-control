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
	defer hub.Close()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		grantID := r.URL.Query().Get("grant")
		deviceID := r.URL.Query().Get("device")
		if deviceID == "" {
			deviceID = "dev-" + grantID
		}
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
			deviceID:  deviceID,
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
	c1, _, err := websocket.DefaultDialer.Dial(wsURL+"?grant=g1&device=mac-1", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c1.Close()
	c2, _, err := websocket.DefaultDialer.Dial(wsURL+"?grant=g2&device=mac-2", nil)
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

	// App-level ping returns pong directly without broadcasting to peers.
	if err := c1.WriteMessage(websocket.TextMessage, []byte(`{"type":"ping"}`)); err != nil {
		t.Fatal(err)
	}
	_ = c1.SetReadDeadline(time.Now().Add(2 * time.Second))
	_, pongMsg, err := c1.ReadMessage()
	if err != nil || string(pongMsg) != `{"type":"pong"}` {
		t.Fatalf("expected app pong, got %v %s", err, string(pongMsg))
	}

	// Reconnecting same (session, device=mac-1) replaces c1 atomically — no duplicate connection!
	c1Reconn, _, err := websocket.DefaultDialer.Dial(wsURL+"?grant=g1&device=mac-1", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c1Reconn.Close()
	_ = c1.SetReadDeadline(time.Now().Add(2 * time.Second))
	if _, _, err := c1.ReadMessage(); err == nil {
		t.Fatal("expected old c1 to be closed on same-device reconnect")
	}
	if hub.ActiveCount() != 2 {
		t.Fatalf("expected ActiveCount to remain 2 after replace-on-reconnect, got %d", hub.ActiveCount())
	}

	// Broadcast event reaches both active devices (c1Reconn and c2).
	if n := hub.BroadcastToSession("tenant-a", "alice", "sess-1", []byte(`{"event":"diff_ready"}`)); n != 2 {
		t.Fatalf("expected broadcast to 2 peers, got %d", n)
	}
	_ = c1Reconn.SetReadDeadline(time.Now().Add(2 * time.Second))
	_, msg1, err := c1Reconn.ReadMessage()
	if err != nil || !strings.Contains(string(msg1), "diff_ready") {
		t.Fatalf("c1Reconn read failed: %v %s", err, string(msg1))
	}
	_ = c2.SetReadDeadline(time.Now().Add(2 * time.Second))
	_, msg2, err := c2.ReadMessage()
	if err != nil || !strings.Contains(string(msg2), "diff_ready") {
		t.Fatalf("c2 read failed: %v %s", err, string(msg2))
	}

	// Revoking g1 immediately disconnects c1Reconn while keeping c2 alive.
	if closed := hub.DisconnectByGrant("g1"); closed != 1 {
		t.Fatalf("expected 1 conn closed on revoke, got %d", closed)
	}
	_ = c1Reconn.SetReadDeadline(time.Now().Add(2 * time.Second))
	if _, _, err := c1Reconn.ReadMessage(); err == nil {
		t.Fatal("expected c1Reconn to receive close error after grant revocation")
	}

	// Idle reaper evicts stale c2 when future timestamp exceeds maxAge.
	if reaped := hub.ReapIdle(time.Now().Add(5*time.Minute), wsIdleMaxAge); reaped != 1 {
		t.Fatalf("expected idle reaper to evict 1 stale conn, got %d", reaped)
	}
	deadline = time.Now().Add(2 * time.Second)
	for hub.ActiveCount() > 0 && time.Now().Before(deadline) {
		time.Sleep(10 * time.Millisecond)
	}
	if hub.ActiveCount() != 0 {
		t.Fatalf("expected 0 active conns after cleanup (zero leak), got %d", hub.ActiveCount())
	}
	hub.mu.RLock()
	leakedMaps := len(hub.byUser) + len(hub.bySession) + len(hub.byGrant) + len(hub.byDeviceSession)
	hub.mu.RUnlock()
	if leakedMaps != 0 {
		t.Fatalf("expected all hub maps pruned to 0, got %d entries", leakedMaps)
	}
}
