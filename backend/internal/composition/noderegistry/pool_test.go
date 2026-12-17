package noderegistry

import (
	"crypto/ed25519"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"os"
	"path/filepath"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestPoolBootstrap(t *testing.T) {
	dir := t.TempDir()
	master := filepath.Join(dir, "master")
	ticket := filepath.Join(dir, "ticket")
	enc := base64.RawURLEncoding
	if e := os.WriteFile(master, []byte(enc.EncodeToString(make([]byte, 32))), 0600); e != nil {
		t.Fatal(e)
	}
	t.Setenv("PRAXIS_NODE_ENROLLMENT_KEY_FILE", master)
	v, e := Open(Config{master})
	if e != nil {
		t.Fatal(e)
	}
	const id = "pool-1234567890abcdef1234567890abcdef"
	pub, priv, e := ed25519.GenerateKey(nil)
	if e != nil {
		t.Fatal(e)
	}
	public := enc.EncodeToString(pub)
	if e = IssuePoolKey(id, public, ticket); e != nil {
		t.Fatal(e)
	}
	if IssuePoolKey(id, public, ticket) == nil {
		t.Fatal("overwrote ticket")
	}
	mode, e := os.Stat(ticket)
	if e != nil || mode.Mode().Perm() != 0600 {
		t.Fatal("private file expected", e)
	}
	raw, e := os.ReadFile(ticket)
	if e != nil {
		t.Fatal(e)
	}
	key, e := enc.DecodeString(string(raw))
	if e != nil {
		t.Fatal(e)
	}
	data := []byte("registration")
	mac := hmac.New(sha256.New, key)
	mac.Write(data)
	now := time.Now()
	current := protocol.CurrentProtocolVersion()
	r := domain.NodeRegistrationRequest{NodeID: id, PublicKey: public, ProtocolVersion: domain.ProtocolVersion{Major: current.Major, Minor: current.Minor, Patch: current.Patch},
		Authentication: &domain.NodeProof{IssuedAt: now, Payload: data, Value: enc.EncodeToString(ed25519.Sign(priv, data))},
		Enrollment:     &domain.NodeProof{IssuedAt: now, Payload: data, Value: enc.EncodeToString(mac.Sum(nil))}}
	if !v.VerifyRegistrationProof(r, true, now) {
		t.Fatal("ticket rejected")
	}
	if v.verifyPool(id, public, now.Add(15*time.Minute), data, mac.Sum(nil)) || v.verifyPool(id, "other", now, data, mac.Sum(nil)) {
		t.Fatal("expired or mismatched ticket admitted")
	}
	r.NodeID = "pool-1234567890abcdef1234567890abcdea"
	if v.VerifyRegistrationProof(r, true, now) {
		t.Fatal("cross-node replay")
	}
}

func TestVolumePressureSignaturesCoverAssignmentAndMeasurement(t *testing.T) {
	now := time.Now().UTC()
	public, private, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	reg := domain.NodeRegistration{NodeID: "pool-0123456789abcdef0123456789abcdef", RegistrationIssuedAt: now, PublicKey: base64.RawURLEncoding.EncodeToString(public)}
	report := domain.VolumePressureReport{NodeID: reg.NodeID, Issued: now.UnixMilli(), Event: domain.VolumePressureEvent{Fence: 1, Level: 100, Sequence: 5}}
	report.Signature = base64.RawURLEncoding.EncodeToString(ed25519.Sign(private, report.Payload()))
	verifier := new(Verifier)
	if !verifier.VerifyPressureProof(report, reg, now) || verifier.VerifyPressureProof(report, reg, now.Add(3*time.Minute)) {
		t.Fatal("incorrect signature freshness check")
	}
	bad := report
	bad.Event.Level = 0
	if verifier.VerifyPressureProof(bad, reg, now) {
		t.Fatal("accepted modified level")
	}
	bad = report
	bad.Event.Fence++
	if verifier.VerifyPressureProof(bad, reg, now) {
		t.Fatal("accepted modified assignment")
	}
}

func TestMemberLimitProofBindsOwnerAndResolution(t *testing.T) {
	now := time.Now().UTC()
	public, private, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	reg := domain.NodeRegistration{NodeID: "pool-0123456789abcdef0123456789abcdef", RegistrationIssuedAt: now, PublicKey: base64.RawURLEncoding.EncodeToString(public)}
	report := domain.MemberLimitReport{NodeID: reg.NodeID, Issued: now.UnixMilli(), Event: domain.MemberLimitEvent{Owner: "alice", RuntimeID: "test-runtime", Fence: 1, Active: true, Sequence: 1, Created: now.Unix()}}
	report.Signature = base64.RawURLEncoding.EncodeToString(ed25519.Sign(private, report.Payload()))
	verifier := new(Verifier)
	if !verifier.VerifyMemberLimitProof(report, reg, now) || verifier.VerifyMemberLimitProof(report, reg, now.Add(3*time.Minute)) {
		t.Fatal("limit report freshness")
	}
	for _, change := range []func(*domain.MemberLimitEvent){
		func(e *domain.MemberLimitEvent) { e.Active = false },
		func(e *domain.MemberLimitEvent) { e.Owner = "bob" },
		func(e *domain.MemberLimitEvent) { e.Fence++ },
		func(e *domain.MemberLimitEvent) { e.Sequence++ },
	} {
		bad := report
		change(&bad.Event)
		if verifier.VerifyMemberLimitProof(bad, reg, now) {
			t.Fatal("accepted tampered limit report")
		}
	}
}
