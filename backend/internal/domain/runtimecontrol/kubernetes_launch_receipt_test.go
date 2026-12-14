package runtimecontrol

import (
	"strings"
	"testing"
	"time"
)

func TestAttestedKubernetesLaunchReceiptDomainInvariants(t *testing.T) {
	now := time.Date(2026, 12, 14, 8, 20, 0, 0, time.UTC)
	observation := Observation{
		TenantID:                "tenant-a",
		RuntimeID:               "runtime-a",
		OwnerKey:                "owner-a",
		Driver:                  DriverKubernetes,
		ImageDigest:             "sha256:" + strings.Repeat("a", 64),
		SecurityProfileRevision: "restricted-v1",
		NetworkPolicyRevision:   "egress-v1",
		FencingRevision:         7,
		State:                   StateReady,
		Endpoint:                "http://prx-runtime-0123456789abcdef0123456789abcdef.praxis-runtime-verify.svc:3000",
		ObservedAt:              now,
	}
	receipt := KubernetesLaunchReceipt{
		TenantID:                 observation.TenantID,
		RuntimeID:                observation.RuntimeID,
		OwnerKey:                 observation.OwnerKey,
		ImageDigest:              observation.ImageDigest,
		SecurityProfileRevision:  observation.SecurityProfileRevision,
		NetworkPolicyRevision:    observation.NetworkPolicyRevision,
		FencingRevision:          observation.FencingRevision,
		PodUID:                   "11111111-1111-1111-1111-111111111111",
		PersistentVolumeClaimUID: "22222222-2222-2222-2222-222222222222",
		ServiceUID:               "33333333-3333-3333-3333-333333333333",
		NetworkPolicyUID:         "44444444-4444-4444-4444-444444444444",
		LaunchedAt:               now.Add(-30 * time.Second),
		ObservedAt:               now,
	}
	observation.KubernetesLaunchReceipt = &receipt

	payload, err := receipt.SigningPayload(KubernetesLaunchReceiptIssuer, "control-key-1")
	if err != nil || len(payload) == 0 {
		t.Fatalf("valid signing payload failed: %v", err)
	}
	if _, err := receipt.SigningPayload("praxis-node", "control-key-1"); err == nil {
		t.Fatal("forged node issuer was accepted for Kubernetes launch receipt payload")
	}

	attested := AttestedKubernetesLaunchReceipt{
		AttestationIssuer: KubernetesLaunchReceiptIssuer,
		KeyID:             "control-key-1",
		Receipt:           receipt,
		Signature:         "placeholder-signature",
	}
	if err := attested.ValidateAttestation("control-key-1", observation); err != nil {
		t.Fatalf("valid attested receipt domain invariants failed: %v", err)
	}

	forgedIssuer := attested
	forgedIssuer.AttestationIssuer = "praxis-node"
	if err := forgedIssuer.ValidateAttestation("control-key-1", observation); err == nil {
		t.Fatal("forged node issuer passed domain validation")
	}

	forgedNodeObs := observation
	forgedNodeObs.NodeID = "node-forged"
	if err := attested.ValidateAttestation("control-key-1", forgedNodeObs); err == nil {
		t.Fatal("forged node observation passed domain validation")
	}
}
