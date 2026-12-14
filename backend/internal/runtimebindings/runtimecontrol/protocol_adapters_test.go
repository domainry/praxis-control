package runtimecontrol

import (
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestProtocolAdaptersValidateDigestAndEd25519ApprovalSignature(t *testing.T) {
	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	protoFact := protocol.ToolRequestFact{
		WorkspaceID:   "workspace-a",
		SessionID:     "session-a",
		RunID:         "run-a",
		Origin:        protocol.ToolOriginExternalCodingAgent,
		Provider:      "codex-acp",
		Capability:    protocol.ToolCapabilityProcessExecution,
		MinimumRisk:   protocol.ToolRiskLow,
		PayloadDigest: protocol.ToolRequestPayloadDigest([]byte(`{"toolName":"shell"}`)),
		RequestedAt:   protocol.UnixMillis(now.UnixMilli()),
		ExpiresAt:     protocol.UnixMillis(now.Add(2 * time.Minute).UnixMilli()),
	}
	digest, err := protocol.ToolRequestFactDigest(protoFact)
	if err != nil {
		t.Fatal(err)
	}
	protoFact.RequestDigest = digest

	fact, err := ToolRequestFactFromProtocol("approval-1", 0, protoFact, now)
	if err != nil {
		t.Fatalf("ToolRequestFactFromProtocol failed: %v", err)
	}
	if domain.EffectiveToolRisk(fact) != domain.ToolRiskHigh {
		t.Fatalf("expected high risk floor, got %s", domain.EffectiveToolRisk(fact))
	}

	tampered := protoFact
	tampered.Capability = protocol.ToolCapabilityWorkspaceRead
	if _, err := ToolRequestFactFromProtocol("approval-1", 0, tampered, now); err == nil {
		t.Fatal("tampered ToolRequestFact digest was accepted")
	}

	pub, priv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	fingerprint, err := domain.DeviceKeyFingerprint(pub)
	if err != nil {
		t.Fatal(err)
	}
	device := domain.TrustedDeviceRecord{
		TenantID:              "tenant-a",
		UserID:                "user-a",
		DeviceID:              "device-1",
		KeyFingerprint:        fingerprint,
		PublicKeyBase64:       base64.RawURLEncoding.EncodeToString(pub),
		AuthorizationRevision: "auth-rev-1",
		Active:                true,
	}
	protoChallenge := protocol.TrustedApprovalChallenge{
		ChallengeID:       "challenge-1",
		ApprovalID:        "approval-1",
		ExpectedVersion:   0,
		WorkspaceID:       "workspace-a",
		RunID:             "run-a",
		ToolRequestDigest: fact.RequestDigest,
		PolicyRevision:    "policy-1",
		Decision:          protocol.ApprovalApprove,
		IssuedAt:          protocol.UnixMillis(now.UnixMilli()),
		ExpiresAt:         protocol.UnixMillis(now.Add(time.Minute).UnixMilli()),
	}
	payload, err := protocol.TrustedApprovalSigningPayload(protoChallenge)
	if err != nil {
		t.Fatal(err)
	}
	validReq := TrustedApprovalRequestFromProtocol(protocol.TrustedApprovalRequest{
		Challenge: protoChallenge,
		Authentication: protocol.DeviceAuthentication{
			DeviceID:       "device-1",
			KeyFingerprint: fingerprint,
			Signature:      base64.RawURLEncoding.EncodeToString(ed25519.Sign(priv, payload)),
		},
	})
	if !VerifyTrustedApprovalSignature(device, validReq) {
		t.Fatal("valid Ed25519 trusted approval signature rejected")
	}

	_, attackerPriv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	forgedReq := TrustedApprovalRequestFromProtocol(protocol.TrustedApprovalRequest{
		Challenge: protoChallenge,
		Authentication: protocol.DeviceAuthentication{
			DeviceID:       "device-1",
			KeyFingerprint: fingerprint,
			Signature:      base64.RawURLEncoding.EncodeToString(ed25519.Sign(attackerPriv, payload)),
		},
	})
	if VerifyTrustedApprovalSignature(device, forgedReq) {
		t.Fatal("forged Ed25519 signature was accepted")
	}
}
