package runtimeconnections

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"io"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

// This URI is a transport discriminator. Never pass it to an HTTP client.
const memberURI = "praxis-node://member"
const MemberPath = "/v1/nodes/member-exchange"

func remoteEndpoint(policy *Policy, c Connection) (*url.URL, error) {
	if strings.HasPrefix(c.NodeID, "pool-") {
		if c.Endpoint != memberURI || !c.SupportsEncryptedRelay {
			return nil, ErrRuntimeConnectionUnavailable
		}
		return url.Parse(memberURI)
	}
	return policy.ValidateEndpoint(c.NodeID, c.Endpoint)
}

type memberDirectory interface {
	LoadNodeRegistration(context.Context, domain.NodeID) (domain.NodeRegistration, error)
}
type memberSigner interface {
	SignMemberRequest(node, nonce string, body []byte) (keyID, signature string, err error)
}
type memberRequest struct {
	ID           string `json:"id"`
	Runtime      string `json:"runtime"`
	Fence        uint64 `json:"fence"`
	Expires      int64  `json:"expires"`
	Method       string `json:"method"`
	Path         string `json:"path"`
	Control      bool   `json:"control"`
	TokenExpires int64  `json:"tokenExpires"`
	TokenDigest  string `json:"tokenDigest"`
	Body         []byte `json:"body"`
}
type memberReply struct {
	ID          string `json:"id"`
	Status      int    `json:"status"`
	ContentType string `json:"contentType"`
	Body        []byte `json:"body"`
}
type memberPoll struct {
	Node  string       `json:"node"`
	At    int64        `json:"at"`
	Nonce string       `json:"nonce"`
	Reply *memberReply `json:"reply"`
}
type memberJob struct {
	// Protected by memberBroker.mu. A new enrollment must not finish a job
	// dispatched to an earlier holder of the same node ID.
	dispatchedTo domain.NodeRegistration
	ctx          context.Context
	connection   Connection
	request      memberRequest
	result       chan memberReply
}
type memberLine struct {
	send    chan *memberJob
	pending map[string]*memberJob
	seen    map[string]time.Time
	polls   int
}
type memberBroker struct {
	mu    sync.Mutex
	lines map[string]*memberLine
}

func (b *memberBroker) line(node string) *memberLine {
	if b.lines == nil {
		b.lines = make(map[string]*memberLine)
	}
	l := b.lines[node]
	if l == nil {
		l = &memberLine{send: make(chan *memberJob), pending: make(map[string]*memberJob), seen: make(map[string]time.Time)}
		b.lines[node] = l
	}
	return l
}

func (r *Registry) memberRequest(c Connection, req *http.Request) (*http.Response, error) {
	if req.URL.Scheme != "praxis-node" || req.URL.Host != "member" || !strings.HasPrefix(req.URL.Path, "/praxis/v1/") {
		return nil, ErrRuntimeConnectionUnavailable
	}
	body := []byte{}
	if req.Body != nil {
		defer req.Body.Close()
		var err error
		body, err = io.ReadAll(io.LimitReader(req.Body, maximumRuntimeRequestBytes+1))
		if err != nil || len(body) > maximumRuntimeRequestBytes {
			return nil, ErrRuntimeRequestRejected
		}
	}
	token, expiry := c.AccessToken, c.AccessExpiresAt
	control := req.Header.Get("X-Praxis-Control-Token") != ""
	if control {
		token, expiry = c.ControlToken, c.ControlExpiresAt
	}
	header, _, _ := runtimeAccessAuthority.credential(c)
	if control {
		header, _, _ = runtimeControlAuthority.credential(c)
	}
	if token == "" || req.Header.Get(header) != token {
		return nil, ErrRuntimeConnectionUnavailable
	}
	deadline := time.Now().Add(10 * time.Second)
	for _, at := range []time.Time{expiry, c.PrincipalExpiresAt} {
		if at.Before(deadline) {
			deadline = at
		}
	}
	if d, ok := req.Context().Deadline(); ok && d.Before(deadline) {
		deadline = d
	}
	if !deadline.After(time.Now()) {
		return nil, ErrRuntimeConnectionUnavailable
	}
	ctx, cancel := context.WithDeadline(req.Context(), deadline)
	defer cancel()
	digest := sha256.Sum256([]byte(token))
	id := rand.Text()
	job := &memberJob{ctx: ctx, connection: c, request: memberRequest{ID: id, Runtime: c.RuntimeID, Fence: c.FencingRevision, Expires: deadline.UnixMilli(), Method: req.Method, Path: req.URL.RequestURI(), Control: control, TokenExpires: expiry.UnixMilli(), TokenDigest: base64.RawURLEncoding.EncodeToString(digest[:]), Body: body}, result: make(chan memberReply, 1)}
	b := &r.members
	b.mu.Lock()
	l := b.line(c.NodeID)
	if len(l.pending) >= 32 {
		b.mu.Unlock()
		return nil, ErrRuntimeConnectionUnavailable
	}
	l.pending[id] = job
	b.mu.Unlock()
	defer func() { b.mu.Lock(); delete(l.pending, id); b.mu.Unlock() }()
	// No retry after handing a mutation to a worker, including lost responses.
	select {
	case l.send <- job:
	case <-ctx.Done():
		return nil, ErrRuntimeConnectionUnavailable
	}
	select {
	case response := <-job.result:
		if !r.memberCurrent(job) || response.Status < 200 || response.Status > 599 || len(response.Body) > maximumRuntimeResponseBytes || len(response.ContentType) > 256 || strings.ContainsAny(response.ContentType, "\r\n") {
			return nil, ErrRuntimeConnectionUnavailable
		}
		return &http.Response{StatusCode: response.Status, Header: http.Header{"Content-Type": []string{response.ContentType}}, Body: io.NopCloser(bytes.NewReader(response.Body)), ContentLength: int64(len(response.Body)), Request: req}, nil
	case <-ctx.Done():
		return nil, ErrRuntimeConnectionUnavailable
	}
}

// Recheck ownership both before dispatch and before returning a reply.
// Heartbeat token renewals alone do not change the authorization scope.
func (r *Registry) memberCurrent(job *memberJob) bool {
	c := job.connection
	now := time.Now()
	current, ok := r.resolve(now, c.TenantID, c.RuntimeID)
	return ok && job.ctx.Err() == nil && current.NodeID == c.NodeID && current.UserID == c.UserID &&
		current.ExecutionProfile == c.ExecutionProfile && current.FencingRevision == c.FencingRevision &&
		current.RuntimeKeyThumbprint == c.RuntimeKeyThumbprint &&
		current.AuthorizationRevision == c.AuthorizationRevision && current.Endpoint == memberURI &&
		current.SupportsEncryptedRelay && current.PrincipalExpiresAt.After(now) &&
		(!job.request.Control || current.ControlExpiresAt.After(now))
}

func freshMember(reg domain.NodeRegistration, node string) bool {
	return reg.Validate() == nil && string(reg.NodeID) == node && reg.HeartbeatSequence > 0 &&
		reg.LastSeenAt.Add(domain.NodeHeartbeatFreshness).After(time.Now())
}

// One signed poll can deliver one previous reply and claim one next request.
func (r *Registry) MemberHandler(directory memberDirectory, signer memberSigner) http.HandlerFunc {
	return func(w http.ResponseWriter, req *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		reject := func() { w.WriteHeader(http.StatusForbidden) }
		if req.Method != "POST" || req.URL.RequestURI() != MemberPath || req.Header.Get("Content-Type") != "application/json" || len(req.Header.Values("X-Praxis-Node-Signature")) != 1 {
			reject()
			return
		}
		data, err := io.ReadAll(http.MaxBytesReader(w, req.Body, 384<<10))
		if err != nil {
			reject()
			return
		}
		var p memberPoll
		if json.Unmarshal(data, &p) != nil || !strings.HasPrefix(p.Node, "pool-") || !validIdentifier(p.Node) || len(p.Nonce) != 32 || !validIdentifier(p.Nonce) || p.At < time.Now().Add(-10*time.Second).UnixMilli() || p.At > time.Now().Add(5*time.Second).UnixMilli() {
			reject()
			return
		}
		registration, err := directory.LoadNodeRegistration(req.Context(), domain.NodeID(p.Node))
		if err != nil || !freshMember(registration, p.Node) {
			reject()
			return
		}
		pub, err := base64.RawURLEncoding.DecodeString(registration.PublicKey)
		if err != nil || len(pub) != ed25519.PublicKeySize {
			reject()
			return
		}
		sig, err := base64.RawURLEncoding.DecodeString(req.Header.Get("X-Praxis-Node-Signature"))
		if err != nil || !ed25519.Verify(pub, append([]byte("praxis-member-poll-v1\n"), data...), sig) {
			reject()
			return
		}
		b := &r.members
		b.mu.Lock()
		l := b.line(p.Node)
		now := time.Now()
		for nonce, t := range l.seen {
			if !t.After(now) {
				delete(l.seen, nonce)
			}
		}
		if _, ok := l.seen[p.Nonce]; ok || len(l.seen) >= 4096 || l.polls >= 8 {
			b.mu.Unlock()
			reject()
			return
		}
		l.seen[p.Nonce] = now.Add(16 * time.Second)
		if p.Reply != nil {
			if job := l.pending[p.Reply.ID]; job != nil {
				delete(l.pending, p.Reply.ID)
				if job.dispatchedTo.PublicKey != registration.PublicKey ||
					!job.dispatchedTo.RegistrationIssuedAt.Equal(registration.RegistrationIssuedAt) {
					job.result <- memberReply{}
					b.mu.Unlock()
					reject()
					return
				}
				job.result <- *p.Reply
			}
		}
		l.polls++
		b.mu.Unlock()
		defer func() { b.mu.Lock(); l.polls--; b.mu.Unlock() }()
		select {
		case <-req.Context().Done():
			return
		case <-time.After(7 * time.Second):
			w.WriteHeader(http.StatusNoContent)
		case job := <-l.send:
			current, err := directory.LoadNodeRegistration(req.Context(), domain.NodeID(p.Node))
			if err != nil || !freshMember(current, p.Node) || current.PublicKey != registration.PublicKey ||
				!current.RegistrationIssuedAt.Equal(registration.RegistrationIssuedAt) || !r.memberCurrent(job) {
				b.mu.Lock()
				if l.pending[job.request.ID] == job {
					delete(l.pending, job.request.ID)
					job.result <- memberReply{}
				}
				b.mu.Unlock()
				reject()
				return
			}
			payload, err := json.Marshal(job.request)
			if err != nil {
				reject()
				return
			}
			key, signature, err := signer.SignMemberRequest(p.Node, p.Nonce, payload)
			if err != nil {
				reject()
				return
			}
			b.mu.Lock()
			if l.pending[job.request.ID] != job || job.ctx.Err() != nil {
				b.mu.Unlock()
				reject()
				return
			}
			job.dispatchedTo = current
			b.mu.Unlock()
			w.Header().Set("Content-Type", "application/json")
			w.Header().Set("X-Praxis-Key-Id", key)
			w.Header().Set("X-Praxis-Control-Signature", signature)
			w.Write(payload)
		}
	}
}
