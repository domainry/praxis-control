package runtimecontrol

import (
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"testing"
	"time"
)

func makeDomainToolRequestFact(
	origin ToolRequestOrigin,
	capability ToolCapability,
	minRisk ToolRiskLevel,
	now time.Time,
) ToolRequestFact {
	payloadDigest := sha256.Sum256([]byte(`{"toolName":"shell","arguments":{"command":"rm -rf /tmp/x"}}`))
	requestDigest := sha256.Sum256([]byte(string(origin) + ":" + string(capability) + ":" + hex.EncodeToString(payloadDigest[:])))
	return ToolRequestFact{
		ApprovalID:      "approval-1",
		WorkspaceID:     "workspace-a",
		SessionID:       "session-a",
		RunID:           "run-a",
		Origin:          origin,
		Provider:        "codex-acp",
		Capability:      capability,
		MinimumRisk:     minRisk,
		PayloadDigest:   hex.EncodeToString(payloadDigest[:]),
		RequestDigest:   hex.EncodeToString(requestDigest[:]),
		RequestedAt:     now,
		ExpiresAt:       now.Add(2 * time.Minute),
		ExpectedVersion: 0,
	}
}

func makeTrustedDeviceFixture(t *testing.T, tenantID, userID, deviceID string) (TrustedDeviceRecord, ed25519.PrivateKey) {
	t.Helper()
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	fingerprint, err := DeviceKeyFingerprint(publicKey)
	if err != nil {
		t.Fatal(err)
	}
	return TrustedDeviceRecord{
		TenantID:              tenantID,
		UserID:                userID,
		DeviceID:              deviceID,
		KeyFingerprint:        fingerprint,
		PublicKeyBase64:       base64.RawURLEncoding.EncodeToString(publicKey),
		AuthorizationRevision: "auth-rev-1",
		Active:                true,
	}, privateKey
}

func makeTrustedApprovalRequestFixture(
	device TrustedDeviceRecord,
	privateKey ed25519.PrivateKey,
	challenge TrustedApprovalChallenge,
) TrustedApprovalRequest {
	signature := ed25519.Sign(privateKey, []byte(challenge.ChallengeID+":"+challenge.ApprovalID+":"+challenge.ToolRequestDigest))
	return TrustedApprovalRequest{
		Challenge: challenge,
		Authentication: DeviceAuthentication{
			DeviceID:       device.DeviceID,
			KeyFingerprint: device.KeyFingerprint,
			Signature:      base64.RawURLEncoding.EncodeToString(signature),
		},
	}
}

func TestEffectiveToolRiskCannotDowngradeHighRisk(t *testing.T) {
	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	fact := makeDomainToolRequestFact(ToolOriginExternalCodingAgent, ToolCapabilityProcessExecution, ToolRiskLow, now)
	if err := fact.Validate(now); err != nil {
		t.Fatal(err)
	}
	if EffectiveToolRisk(fact) != ToolRiskHigh {
		t.Fatalf("expected high risk floor, got %s", EffectiveToolRisk(fact))
	}

	policy := toolPolicyFixture(now)
	policy.Rules = []ToolPolicyRule{{
		RuleID: "allow-process", Origin: ToolOriginExternalCodingAgent,
		Capability: ToolCapabilityProcessExecution, Action: ToolPolicyAllow,
	}}
	decision, err := EvaluateToolPolicy(policy, fact, now)
	if err != nil {
		t.Fatal(err)
	}
	if decision.Action != ToolPolicyRequireApproval {
		t.Fatalf("high risk tool must require approval even with allow rule, got %s", decision.Action)
	}
	if _, err := BuildPolicyResolveCommand(decision, fact, now); err == nil {
		t.Fatal("EnterprisePolicy authority must never build an approval command for require_approval/high-risk")
	}
}

func TestValidateTrustedApprovalBindingsEnforcesAllSevenBindings(t *testing.T) {
	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	fact := makeDomainToolRequestFact(ToolOriginExternalCodingAgent, ToolCapabilityProcessExecution, ToolRiskHigh, now)
	policy := toolPolicyFixture(now)
	decision, err := EvaluateToolPolicy(policy, fact, now)
	if err != nil {
		t.Fatal(err)
	}
	device, privateKey := makeTrustedDeviceFixture(t, "tenant-a", "user-a", "device-1")
	baseChallenge := TrustedApprovalChallenge{
		ChallengeID:       "challenge-1",
		ApprovalID:        "approval-1",
		ExpectedVersion:   0,
		WorkspaceID:       "workspace-a",
		RunID:             "run-a",
		ToolRequestDigest: fact.RequestDigest,
		PolicyRevision:    decision.PolicyRevision,
		Decision:          ApprovalApprove,
		IssuedAtMs:        now.UnixMilli(),
		ExpiresAtMs:       now.Add(time.Minute).UnixMilli(),
	}

	validRequest := makeTrustedApprovalRequestFixture(device, privateKey, baseChallenge)
	verified, err := ValidateTrustedApprovalBindings(device, decision, "user-a", validRequest, now)
	if err != nil {
		t.Fatalf("valid trusted approval rejected: %v", err)
	}
	command, record, err := BuildTrustedApprovalResolveCommand(verified)
	if err != nil {
		t.Fatal(err)
	}
	if command.Authority.Kind != ApprovalAuthorityTrustedDevice || command.Authority.DeviceID != "device-1" || command.Authority.TenantID != "tenant-a" || command.Authority.UserID != "user-a" {
		t.Fatalf("unexpected trusted device authority: %+v", command.Authority)
	}
	if record.DeviceID != "device-1" || record.ToolRequestDigest != fact.RequestDigest {
		t.Fatalf("unexpected resolution record: %+v", record)
	}

	// 1. Wrong Tenant
	otherTenantDevice, otherTenantKey := makeTrustedDeviceFixture(t, "tenant-b", "user-a", "device-1")
	if _, err := ValidateTrustedApprovalBindings(otherTenantDevice, decision, "user-a", makeTrustedApprovalRequestFixture(otherTenantDevice, otherTenantKey, baseChallenge), now); err == nil {
		t.Fatal("cross-tenant device approval was accepted")
	}
	// 2. Wrong User
	if _, err := ValidateTrustedApprovalBindings(device, decision, "user-b", validRequest, now); err == nil {
		t.Fatal("cross-user device approval was accepted")
	}
	// 3. Wrong Device / Revoked Device
	inactiveDevice := device
	inactiveDevice.Active = false
	if _, err := ValidateTrustedApprovalBindings(inactiveDevice, decision, "user-a", validRequest, now); err == nil {
		t.Fatal("inactive device approval was accepted")
	}
	// 4. Wrong Workspace
	wrongWorkspace := baseChallenge
	wrongWorkspace.WorkspaceID = "workspace-b"
	if _, err := ValidateTrustedApprovalBindings(device, decision, "user-a", makeTrustedApprovalRequestFixture(device, privateKey, wrongWorkspace), now); err == nil {
		t.Fatal("wrong workspace challenge was accepted")
	}
	// 5. Wrong Run
	wrongRun := baseChallenge
	wrongRun.RunID = "run-b"
	if _, err := ValidateTrustedApprovalBindings(device, decision, "user-a", makeTrustedApprovalRequestFixture(device, privateKey, wrongRun), now); err == nil {
		t.Fatal("wrong run challenge was accepted")
	}
	// 6. Wrong Tool Request Digest
	wrongDigest := baseChallenge
	wrongDigest.ToolRequestDigest = "0000000000000000000000000000000000000000000000000000000000000000"
	if _, err := ValidateTrustedApprovalBindings(device, decision, "user-a", makeTrustedApprovalRequestFixture(device, privateKey, wrongDigest), now); err == nil {
		t.Fatal("wrong tool request digest was accepted")
	}
	// 7. Expired TTL
	if _, err := ValidateTrustedApprovalBindings(device, decision, "user-a", validRequest, now.Add(2*time.Minute)); err == nil {
		t.Fatal("expired challenge was accepted")
	}
	// 8. Malformed signature encoding
	badSig := validRequest
	badSig.Authentication.Signature = "not-a-valid-signature"
	if _, err := ValidateTrustedApprovalBindings(device, decision, "user-a", badSig, now); err == nil {
		t.Fatal("malformed Ed25519 signature was accepted")
	}
}
