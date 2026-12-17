package runtimecontrol

import (
	"net/http"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

const (
	wsMaxMessageBytes  = 64 * 1024
	wsSendBufferSize   = 64
	wsWriteWait        = 10 * time.Second
	wsPongWait         = 60 * time.Second
	wsPingPeriod       = 25 * time.Second
	wsMaxConnsPerUser  = 8
	wsMaxTotalConns    = 4096
)

type deviceWSConn struct {
	hub       *deviceWSHub
	conn      *websocket.Conn
	tenantID  string
	userID    string
	sessionID string
	grantID   string
	deviceID  string
	send      chan []byte
	closeOnce sync.Once
	done      chan struct{}
}

func (c *deviceWSConn) closeWithReason(code int, reason string) {
	c.closeOnce.Do(func() {
		close(c.done)
		_ = c.conn.WriteControl(
			websocket.CloseMessage,
			websocket.FormatCloseMessage(code, reason),
			time.Now().Add(2*time.Second),
		)
		_ = c.conn.Close()
	})
}

func (c *deviceWSConn) readPump() {
	defer func() {
		c.hub.unregister(c)
		c.closeWithReason(websocket.CloseNormalClosure, "closed")
	}()
	c.conn.SetReadLimit(wsMaxMessageBytes)
	_ = c.conn.SetReadDeadline(time.Now().Add(wsPongWait))
	c.conn.SetPongHandler(func(string) error {
		_ = c.conn.SetReadDeadline(time.Now().Add(wsPongWait))
		return nil
	})
	for {
		msgType, payload, err := c.conn.ReadMessage()
		if err != nil {
			return
		}
		if msgType == websocket.TextMessage && len(payload) > 0 {
			// Relay session events to peer devices of the same (tenant, user, session).
			c.hub.BroadcastToSession(c.tenantID, c.userID, c.sessionID, payload)
		}
	}
}

func (c *deviceWSConn) writePump() {
	ticker := time.NewTicker(wsPingPeriod)
	defer func() {
		ticker.Stop()
		c.hub.unregister(c)
		c.closeWithReason(websocket.CloseNormalClosure, "write_closed")
	}()
	for {
		select {
		case <-c.done:
			return
		case msg, ok := <-c.send:
			_ = c.conn.SetWriteDeadline(time.Now().Add(wsWriteWait))
			if !ok {
				return
			}
			if err := c.conn.WriteMessage(websocket.TextMessage, msg); err != nil {
				return
			}
		case <-ticker.C:
			_ = c.conn.SetWriteDeadline(time.Now().Add(wsWriteWait))
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

// deviceWSHub manages on-demand WebSocket data-plane connections with strict caps,
// bounded send buffers, heartbeat eviction, zero map leaks, and immediate revocation disconnect (J05/C10).
type deviceWSHub struct {
	mu           sync.RWMutex
	maxPerUser   int
	maxTotal     int
	total        int
	byUser       map[string]map[*deviceWSConn]struct{}
	bySession    map[string]map[*deviceWSConn]struct{}
	byGrant      map[string]map[*deviceWSConn]struct{}
	upgrader     websocket.Upgrader
}

func newDeviceWSHub() *deviceWSHub {
	return &deviceWSHub{
		maxPerUser: wsMaxConnsPerUser,
		maxTotal:   wsMaxTotalConns,
		byUser:     make(map[string]map[*deviceWSConn]struct{}),
		bySession:  make(map[string]map[*deviceWSConn]struct{}),
		byGrant:    make(map[string]map[*deviceWSConn]struct{}),
		upgrader: websocket.Upgrader{
			ReadBufferSize:  4096,
			WriteBufferSize: 4096,
			CheckOrigin: func(_ *http.Request) bool {
				return true
			},
		},
	}
}

func wsUserKey(tenantID, userID string) string {
	return tenantID + "|" + userID
}

func wsSessionKey(tenantID, userID, sessionID string) string {
	return tenantID + "|" + userID + "|" + sessionID
}

func (h *deviceWSHub) register(c *deviceWSConn) bool {
	h.mu.Lock()
	defer h.mu.Unlock()
	uk := wsUserKey(c.tenantID, c.userID)
	if h.total >= h.maxTotal || len(h.byUser[uk]) >= h.maxPerUser {
		return false
	}
	if h.byUser[uk] == nil {
		h.byUser[uk] = make(map[*deviceWSConn]struct{})
	}
	h.byUser[uk][c] = struct{}{}

	sk := wsSessionKey(c.tenantID, c.userID, c.sessionID)
	if h.bySession[sk] == nil {
		h.bySession[sk] = make(map[*deviceWSConn]struct{})
	}
	h.bySession[sk][c] = struct{}{}

	if h.byGrant[c.grantID] == nil {
		h.byGrant[c.grantID] = make(map[*deviceWSConn]struct{})
	}
	h.byGrant[c.grantID][c] = struct{}{}
	h.total++
	return true
}

func (h *deviceWSHub) unregister(c *deviceWSConn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	uk := wsUserKey(c.tenantID, c.userID)
	if set, ok := h.byUser[uk]; ok {
		if _, exists := set[c]; exists {
			delete(set, c)
			h.total--
		}
		if len(set) == 0 {
			delete(h.byUser, uk)
		}
	}
	sk := wsSessionKey(c.tenantID, c.userID, c.sessionID)
	if set, ok := h.bySession[sk]; ok {
		delete(set, c)
		if len(set) == 0 {
			delete(h.bySession, sk)
		}
	}
	if set, ok := h.byGrant[c.grantID]; ok {
		delete(set, c)
		if len(set) == 0 {
			delete(h.byGrant, c.grantID)
		}
	}
}

// BroadcastToSession delivers a message to all connected devices of the same session.
// Slow consumers whose bounded send buffer is full are immediately evicted to prevent memory leaks.
func (h *deviceWSHub) BroadcastToSession(tenantID, userID, sessionID string, payload []byte) int {
	h.mu.RLock()
	sk := wsSessionKey(tenantID, userID, sessionID)
	peers := make([]*deviceWSConn, 0, len(h.bySession[sk]))
	for c := range h.bySession[sk] {
		peers = append(peers, c)
	}
	h.mu.RUnlock()

	delivered := 0
	for _, c := range peers {
		select {
		case <-c.done:
		case c.send <- payload:
			delivered++
		default:
			// Backpressure policy: evict slow consumer instead of unbounded buffering.
			go func(slow *deviceWSConn) {
				h.unregister(slow)
				slow.closeWithReason(websocket.ClosePolicyViolation, "slow_consumer")
			}(c)
		}
	}
	return delivered
}

// DisconnectByGrant immediately closes all open WebSocket connections bound to a revoked grant (J05/C10).
func (h *deviceWSHub) DisconnectByGrant(grantID string) int {
	h.mu.RLock()
	conns := make([]*deviceWSConn, 0, len(h.byGrant[grantID]))
	for c := range h.byGrant[grantID] {
		conns = append(conns, c)
	}
	h.mu.RUnlock()

	for _, c := range conns {
		h.unregister(c)
		c.closeWithReason(websocket.ClosePolicyViolation, "grant_revoked")
	}
	return len(conns)
}

func (h *deviceWSHub) ActiveCount() int {
	h.mu.RLock()
	defer h.mu.RUnlock()
	return h.total
}
