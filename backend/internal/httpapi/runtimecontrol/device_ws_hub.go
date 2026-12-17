package runtimecontrol

import (
	"bytes"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/gorilla/websocket"
)

const (
	wsMaxMessageBytes  = 64 * 1024
	wsSendBufferSize   = 64
	wsWriteWait        = 10 * time.Second
	wsPongWait         = 60 * time.Second
	wsPingPeriod       = 25 * time.Second
	wsIdleReapInterval = 30 * time.Second
	wsIdleMaxAge       = 90 * time.Second
	wsMaxConnsPerUser  = 5
	wsMaxTotalConns    = 4096
)

func envPositiveInt(name string, fallback int) int {
	raw := strings.TrimSpace(os.Getenv(name))
	if raw == "" {
		return fallback
	}
	v, err := strconv.Atoi(raw)
	if err != nil || v <= 0 {
		return fallback
	}
	return v
}

var (
	wsAppPingPayload = []byte(`{"type":"ping"}`)
	wsAppPongPayload = []byte(`{"type":"pong"}`)
)

type deviceWSConn struct {
	hub          *deviceWSHub
	conn         *websocket.Conn
	tenantID     string
	userID       string
	sessionID    string
	grantID      string
	deviceID     string
	send         chan []byte
	lastSeenUnix atomic.Int64
	closeOnce    sync.Once
	done         chan struct{}
}

func (c *deviceWSConn) touch() {
	c.lastSeenUnix.Store(time.Now().Unix())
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
	c.touch()
	c.conn.SetReadLimit(wsMaxMessageBytes)
	_ = c.conn.SetReadDeadline(time.Now().Add(wsPongWait))
	c.conn.SetPongHandler(func(string) error {
		c.touch()
		_ = c.conn.SetReadDeadline(time.Now().Add(wsPongWait))
		return nil
	})
	for {
		msgType, payload, err := c.conn.ReadMessage()
		if err != nil {
			return
		}
		c.touch()
		_ = c.conn.SetReadDeadline(time.Now().Add(wsPongWait))
		if msgType != websocket.TextMessage || len(payload) == 0 {
			continue
		}
		// Handle application-level heartbeat directly without broadcasting to peer devices.
		if bytes.Equal(bytes.TrimSpace(payload), wsAppPingPayload) {
			select {
			case <-c.done:
				return
			case c.send <- wsAppPongPayload:
			default:
			}
			continue
		}
		c.hub.BroadcastToSession(c.tenantID, c.userID, c.sessionID, payload)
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

// deviceWSHub is a process-level singleton managing on-demand WebSocket data-plane connections:
// - Replace-on-reconnect per (tenant, user, session, device) prevents duplicate sockets
// - Bounded send channel (64 frames) with slow-consumer eviction prevents memory bloat
// - Protocol Ping/Pong + app-level ping/pong + periodic idle reaper evict dead sockets
// - sync.Once close + map pruning guarantees zero leaked goroutines, timers, or map entries
// - DisconnectByGrant immediately closes sockets on revocation (J05/C10).
type deviceWSHub struct {
	mu              sync.RWMutex
	maxPerUser      int
	maxTotal        int
	total           int
	byUser          map[string]map[*deviceWSConn]struct{}
	bySession       map[string]map[*deviceWSConn]struct{}
	byGrant         map[string]map[*deviceWSConn]struct{}
	byDeviceSession map[string]*deviceWSConn
	stopReaper      chan struct{}
	stopOnce        sync.Once
	upgrader        websocket.Upgrader
}

func newDeviceWSHub() *deviceWSHub {
	h := &deviceWSHub{
		maxPerUser:      envPositiveInt("PRAXIS_WS_MAX_CONNS_PER_USER", wsMaxConnsPerUser),
		maxTotal:        envPositiveInt("PRAXIS_WS_MAX_TOTAL_CONNS", wsMaxTotalConns),
		byUser:          make(map[string]map[*deviceWSConn]struct{}),
		bySession:       make(map[string]map[*deviceWSConn]struct{}),
		byGrant:         make(map[string]map[*deviceWSConn]struct{}),
		byDeviceSession: make(map[string]*deviceWSConn),
		stopReaper:      make(chan struct{}),
		upgrader: websocket.Upgrader{
			ReadBufferSize:  4096,
			WriteBufferSize: 4096,
			CheckOrigin: func(_ *http.Request) bool {
				return true
			},
		},
	}
	go h.reaperLoop()
	return h
}

func (h *deviceWSHub) Close() {
	h.stopOnce.Do(func() {
		close(h.stopReaper)
	})
}

func (h *deviceWSHub) reaperLoop() {
	ticker := time.NewTicker(wsIdleReapInterval)
	defer ticker.Stop()
	for {
		select {
		case <-h.stopReaper:
			return
		case now := <-ticker.C:
			h.ReapIdle(now, wsIdleMaxAge)
		}
	}
}

// ReapIdle forcibly evicts and closes any connection whose last activity is older than maxAge.
func (h *deviceWSHub) ReapIdle(now time.Time, maxAge time.Duration) int {
	cutoff := now.Add(-maxAge).Unix()
	h.mu.RLock()
	var stale []*deviceWSConn
	for _, set := range h.byUser {
		for c := range set {
			if c.lastSeenUnix.Load() < cutoff {
				stale = append(stale, c)
			}
		}
	}
	h.mu.RUnlock()

	for _, c := range stale {
		h.unregister(c)
		c.closeWithReason(websocket.CloseGoingAway, "idle_timeout")
	}
	return len(stale)
}

func wsUserKey(tenantID, userID string) string {
	return tenantID + "|" + userID
}

func wsSessionKey(tenantID, userID, sessionID string) string {
	return tenantID + "|" + userID + "|" + sessionID
}

func wsDeviceSessionKey(tenantID, userID, sessionID, deviceID string) string {
	return tenantID + "|" + userID + "|" + sessionID + "|" + deviceID
}

func (h *deviceWSHub) register(c *deviceWSConn) bool {
	c.touch()
	var replaced *deviceWSConn

	h.mu.Lock()
	dsk := wsDeviceSessionKey(c.tenantID, c.userID, c.sessionID, c.deviceID)
	if old, exists := h.byDeviceSession[dsk]; exists && old != c {
		replaced = old
		h.unregisterLocked(old)
	}
	uk := wsUserKey(c.tenantID, c.userID)
	if h.total >= h.maxTotal || len(h.byUser[uk]) >= h.maxPerUser {
		h.mu.Unlock()
		if replaced != nil {
			replaced.closeWithReason(websocket.CloseNormalClosure, "replaced_by_reconnect")
		}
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
	h.byDeviceSession[dsk] = c
	h.total++
	h.mu.Unlock()

	if replaced != nil {
		replaced.closeWithReason(websocket.CloseNormalClosure, "replaced_by_reconnect")
	}
	return true
}

func (h *deviceWSHub) unregister(c *deviceWSConn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.unregisterLocked(c)
}

func (h *deviceWSHub) unregisterLocked(c *deviceWSConn) {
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
	dsk := wsDeviceSessionKey(c.tenantID, c.userID, c.sessionID, c.deviceID)
	if cur, ok := h.byDeviceSession[dsk]; ok && cur == c {
		delete(h.byDeviceSession, dsk)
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
