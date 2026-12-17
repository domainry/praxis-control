package runtimeconnections

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"

	"encoding/base64"
	"encoding/json"

	"net"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"testing"
	"time"

	"github.com/domainry/praxis-control/internal/composition/controlcommands"
	"github.com/domainry/praxis-control/internal/composition/internal/membertest"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type wireDirectory struct{ public string }

func (d wireDirectory) LoadNodeRegistration(_ context.Context, id domain.NodeID) (domain.NodeRegistration, error) {
	return domain.NodeRegistration{NodeID: "pool-wire", PublicKey: d.public, RegistrationIssuedAt: time.Unix(1, 0), LastSeenAt: time.Now(), HeartbeatSequence: 1}, nil
}

func memberFixture(t *testing.T) (*Registry, Connection, string) {
	t.Helper()
	registry, err := NewRegistry(&Policy{})
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	var entropy [32]byte
	rand.Read(entropy[:])
	secret := base64.RawURLEncoding.EncodeToString(entropy[:])
	expires := now.Add(time.Minute)
	access, err := issueRuntimeAccessToken([]byte(secret), expires)
	if err != nil {
		t.Fatal(err)
	}
	control, err := issueRuntimeCapability([]byte(secret), expires, runtimeControlTokenContext)
	if err != nil {
		t.Fatal(err)
	}
	c := Connection{Driver: domain.DriverRemoteDocker, TenantID: "tenant-a", UserID: "user-a", ExecutionProfile: "standard", RuntimeID: "runtime-a", NodeID: "pool-wire", Endpoint: memberURI, SupportsEncryptedRelay: true, AccessToken: access, AccessExpiresAt: expires, ControlToken: control, ControlExpiresAt: expires, PrincipalAccessToken: "principal", PrincipalExpiresAt: now.Add(5 * time.Minute), FencingRevision: 3, AuthorizationRevision: "revision-a"}
	if err := registry.ValidateNodeConnections("pool-wire", []Connection{c}, now); err != nil {
		t.Fatal(err)
	}
	registry.ReplaceNodeConnections("pool-wire", []Connection{c})
	return registry, c, secret
}

func TestMemberRejectsDirectAndUnverifiedPoll(t *testing.T) {
	r, c, _ := memberFixture(t)
	c.Endpoint = "http://127.0.0.1:12345"
	if r.ValidateNodeConnections("pool-wire", []Connection{c}, time.Now()) == nil {
		t.Fatal("accepted direct loopback")
	}
	c.Endpoint = memberURI
	c.SupportsEncryptedRelay = false
	if r.ValidateNodeConnections("pool-wire", []Connection{c}, time.Now()) == nil {
		t.Fatal("accepted no relay")
	}
	pub, key, _ := ed25519.GenerateKey(rand.Reader)
	handler := r.MemberHandler(wireDirectory{base64.RawURLEncoding.EncodeToString(pub)}, nil)
	poll := memberPoll{Node: "pool-wire", Nonce: "0123456789abcdef0123456789abcdef", At: time.Now().UnixMilli()}
	data, _ := json.Marshal(poll)
	sig := ed25519.Sign(key, append([]byte("praxis-member-poll-v1\n"), data...))
	call := func(data []byte) int {
		ctx, cancel := context.WithCancel(t.Context())
		cancel()
		req := httptest.NewRequestWithContext(ctx, "POST", MemberPath, bytes.NewReader(data))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("X-Praxis-Node-Signature", base64.RawURLEncoding.EncodeToString(sig))
		w := httptest.NewRecorder()
		handler(w, req)
		return w.Code
	}
	if call(append(data, ' ')) != 403 || call(data) == 403 || call(data) != 403 {
		t.Fatal("poll signature or replay check failed")
	}
}

func TestMemberNodeWire(t *testing.T) {
	bin := os.Getenv("PRAXIS_MEMBER_NODE_TEST")
	if bin == "" {
		t.Skip("requires praxis-node test executable")
	}
	r, c, secret := memberFixture(t)
	dir := t.TempDir()
	write := func(name string, data []byte) string {
		path := filepath.Join(dir, name)
		if err := os.WriteFile(path, data, 0600); err != nil {
			t.Fatal(err)
		}
		return path
	}
	pub, key, _ := ed25519.GenerateKey(rand.Reader)
	encode := base64.RawURLEncoding.EncodeToString
	write("node-signing-key", []byte(encode(key.Seed())))
	ctrl, seed, _ := ed25519.GenerateKey(rand.Reader)
	signer, err := controlcommands.Open(controlcommands.Config{KeyID: "test", SigningKeyFile: write("signing", []byte(encode(seed.Seed())))})
	if err != nil {
		t.Fatal(err)
	}
	defer signer.Close()
	write("trust.json", []byte(`{"contractVersion":"praxis-control-command-trust-bundle-v1","issuer":"praxis-control","audience":"praxis-node","keys":[{"keyId":"test","algorithm":"Ed25519","publicKey":"`+encode(ctrl)+`"}]}`))
	server := httptest.NewUnstartedServer(r.MemberHandler(wireDirectory{encode(pub)}, signer))
	if host := os.Getenv("PRAXIS_MEMBER_WIRE_HOST"); host != "" {
		ip := net.ParseIP(host)
		if ip == nil || !ip.IsPrivate() {
			t.Fatal("private test bridge required")
		}
		server.Listener.Close()
		server.Listener, err = net.ListenTCP("tcp", &net.TCPAddr{IP: ip})
		if err != nil {
			t.Fatal(err)
		}
	}
	ca := membertest.StartTLS(t, server)
	t.Logf("Control test listener %s", server.Listener.Addr().(*net.TCPAddr).IP)
	defer server.Close()
	ctx, cancel := context.WithTimeout(t.Context(), 20*time.Second)
	defer cancel()
	payload, err := json.Marshal(map[string]string{"dir": dir, "origin": server.URL, "ca": base64.StdEncoding.EncodeToString(ca), "secret": secret})
	if err != nil {
		t.Fatal(err)
	}
	cmd := exec.CommandContext(ctx, bin, "--ignored", "--exact", "control::member_exchange::tests::member_node_wire")
	cmd.Stdin = bytes.NewReader(payload)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() {
		if cmd.ProcessState == nil {
			cancel()
			cmd.Wait()
		}
	}()
	verified, err := r.ResolveVerified(ctx, time.Now(), c.TenantID, c.RuntimeID)
	if err != nil || verified != c {
		t.Fatal("identity through Node failed", err)
	}
	t.Log("verified runtime identity through signed outbound Node channel")
	var result struct {
		Accepted bool `json:"accepted"`
	}
	status, err := r.runtimeControlRequest(ctx, c, "POST", "/praxis/v1/runtime/workspaces/command", map[string]string{"workspaceId": "workspace-a"}, 200, &result)
	if err != nil || !result.Accepted {
		t.Fatal("workspace command through Node failed", status, err)
	}
	t.Log("workspace command accepted with separate control credential")
	if err := cmd.Wait(); err != nil {
		t.Fatal(err)
	}
}

func TestMemberQueuedRequestRevocation(t *testing.T) {
	r, c, _ := memberFixture(t)
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	job := &memberJob{ctx: ctx, connection: c, request: memberRequest{Control: true}}
	if !r.memberCurrent(job) {
		t.Fatal("current request denied")
	}
	for _, change := range []func(*Connection){
		func(c *Connection) { c.UserID = "user-b" },
		func(c *Connection) { c.ExecutionProfile = "other" },
		func(c *Connection) { c.FencingRevision++ },
		func(c *Connection) { c.RuntimeKeyThumbprint = "replacement" },
		func(c *Connection) { c.AuthorizationRevision = "revision-b" },
		func(c *Connection) { c.ControlExpiresAt = time.Now().Add(-time.Second) },
		func(c *Connection) { c.PrincipalExpiresAt = time.Now().Add(-time.Second) },
	} {
		next := c
		change(&next)
		r.ReplaceNodeConnections(domain.NodeID(c.NodeID), []Connection{next})
		if r.memberCurrent(job) {
			t.Fatal("stale request accepted")
		}
	}
	r.ReplaceNodeConnections(domain.NodeID(c.NodeID), []Connection{c})
	cancel()
	if r.memberCurrent(job) {
		t.Fatal("cancelled request accepted")
	}
}

func TestMemberReplyRequiresDispatchRegistration(t *testing.T) {
	pub, key, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	directory := wireDirectory{base64.RawURLEncoding.EncodeToString(pub)}
	current, _ := directory.LoadNodeRegistration(t.Context(), "pool-wire")
	for _, state := range []string{"not dispatched", "rotated key", "re-enrolled", "renewed heartbeat"} {
		t.Run(state, func(t *testing.T) {
			r, _, _ := memberFixture(t)
			sent := current
			switch state {
			case "not dispatched":
				sent = domain.NodeRegistration{}
			case "rotated key":
				sent.PublicKey = base64.RawURLEncoding.EncodeToString(bytes.Repeat([]byte{1}, 32))
			case "re-enrolled":
				sent.RegistrationIssuedAt = time.Unix(2, 0)
			case "renewed heartbeat":
				sent.LastSeenAt = sent.LastSeenAt.Add(-time.Second)
			}
			job := &memberJob{dispatchedTo: sent, result: make(chan memberReply, 1)}
			line := r.members.line("pool-wire")
			line.pending["job"] = job
			poll := memberPoll{Node: "pool-wire", Nonce: "0123456789abcdef0123456789abcdef", At: time.Now().UnixMilli(), Reply: &memberReply{ID: "job", Status: 200}}
			body, err := json.Marshal(poll)
			if err != nil {
				t.Fatal(err)
			}
			ctx, cancel := context.WithCancel(t.Context())
			cancel() // Return immediately instead of waiting for another job.
			req := httptest.NewRequestWithContext(ctx, "POST", MemberPath, bytes.NewReader(body))
			req.Header.Set("Content-Type", "application/json")
			req.Header.Set("X-Praxis-Node-Signature", base64.RawURLEncoding.EncodeToString(ed25519.Sign(key, append([]byte("praxis-member-poll-v1\n"), body...))))
			w := httptest.NewRecorder()
			r.MemberHandler(directory, nil)(w, req)
			if len(line.pending) != 0 || len(job.result) != 1 {
				t.Fatal("reply did not settle the pending request")
			}
			reply := <-job.result
			if state == "renewed heartbeat" {
				if w.Code != 200 || reply.Status != 200 {
					t.Fatal("heartbeat refresh rejected")
				}
			} else if w.Code != 403 || reply.Status != 0 {
				t.Fatal("accepted reply without matching dispatch")
			}
		})
	}
}
