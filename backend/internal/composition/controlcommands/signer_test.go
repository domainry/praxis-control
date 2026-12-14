package controlcommands

import (
	"crypto/ed25519"
	"encoding/base64"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestSignerBindsTargetSequenceCommandsAndLifetime(t *testing.T) {
	seed := make([]byte, ed25519.SeedSize)
	for index := range seed {
		seed[index] = byte(index + 1)
	}
	privateKey := ed25519.NewKeyFromSeed(seed)
	signer := &Signer{keyID: "control-key-1", privateKey: privateKey}
	response := protocol.NodeHeartbeatResponse{
		AcknowledgedSequence: 7,
		AcknowledgedAt:       protocol.UnixMillis(time.Unix(1_700_000_000, 0).UnixMilli()),
		Commands:             []protocol.NodeCommand{},
	}
	now := time.Unix(1_700_000_000, 0).UTC()
	if err := signer.SignNodeResponse("node-a", &response, now); err != nil {
		t.Fatal(err)
	}
	payload, err := protocol.NodeHeartbeatResponseSigningPayload("node-a", response)
	if err != nil {
		t.Fatal(err)
	}
	signature, err := base64.RawURLEncoding.DecodeString(response.Authentication.Signature)
	if err != nil || !ed25519.Verify(privateKey.Public().(ed25519.PublicKey), payload, signature) {
		t.Fatal("Control command signature did not verify")
	}
	if response.Authentication.ExpiresAt-response.Authentication.IssuedAt != protocol.UnixMillis(commandLifetime.Milliseconds()) {
		t.Fatal("Control command lifetime changed")
	}

	response.AcknowledgedSequence++
	tampered, err := protocol.NodeHeartbeatResponseSigningPayload("node-a", response)
	if err != nil {
		t.Fatal(err)
	}
	if ed25519.Verify(privateKey.Public().(ed25519.PublicKey), tampered, signature) {
		t.Fatal("signature accepted a different heartbeat sequence")
	}
}

func TestSignerAttestsKubernetesLaunchReceiptWithControlIdentity(t *testing.T) {
	seed := make([]byte, ed25519.SeedSize)
	for index := range seed {
		seed[index] = byte(index + 3)
	}
	privateKey := ed25519.NewKeyFromSeed(seed)
	signer := &Signer{keyID: "control-key-k8s", privateKey: privateKey}
	now := time.Date(2026, 12, 14, 8, 25, 0, 0, time.UTC)
	receipt := domain.KubernetesLaunchReceipt{
		TenantID:                 "tenant-a",
		RuntimeID:                "runtime-a",
		OwnerKey:                 "owner-a",
		ImageDigest:              "sha256:" + strings.Repeat("c", 64),
		SecurityProfileRevision:  "restricted-v1",
		NetworkPolicyRevision:    "egress-v1",
		FencingRevision:          3,
		PodUID:                   "aaaaaaaa-1111-1111-1111-111111111111",
		PersistentVolumeClaimUID: "bbbbbbbb-2222-2222-2222-222222222222",
		ServiceUID:               "cccccccc-3333-3333-3333-333333333333",
		NetworkPolicyUID:         "dddddddd-4444-4444-4444-444444444444",
		LaunchedAt:               now.Add(-15 * time.Second),
		ObservedAt:               now,
	}
	observation := domain.Observation{
		TenantID:                receipt.TenantID,
		RuntimeID:               receipt.RuntimeID,
		OwnerKey:                receipt.OwnerKey,
		Driver:                  domain.DriverKubernetes,
		ImageDigest:             receipt.ImageDigest,
		SecurityProfileRevision: receipt.SecurityProfileRevision,
		NetworkPolicyRevision:   receipt.NetworkPolicyRevision,
		FencingRevision:         receipt.FencingRevision,
		State:                   domain.StateReady,
		Endpoint:                "http://prx-runtime-0123456789abcdef0123456789abcdef.praxis-runtime-verify.svc:3000",
		ObservedAt:              now,
		KubernetesLaunchReceipt: &receipt,
	}
	attested, err := signer.AttestKubernetesLaunchReceipt(receipt)
	if err != nil {
		t.Fatal(err)
	}
	if attested.AttestationIssuer != domain.KubernetesLaunchReceiptIssuer || attested.KeyID != signer.KeyID() {
		t.Fatalf("unexpected Control attestation metadata: %+v", attested)
	}
	if err := VerifyKubernetesLaunchReceipt(signer.PublicKey(), signer.KeyID(), attested, observation); err != nil {
		t.Fatalf("Control-attested launch receipt failed verification: %v", err)
	}

	nodeSeed := make([]byte, ed25519.SeedSize)
	for index := range nodeSeed {
		nodeSeed[index] = byte(index + 77)
	}
	nodePrivate := ed25519.NewKeyFromSeed(nodeSeed)
	payload, err := receipt.SigningPayload(domain.KubernetesLaunchReceiptIssuer, signer.KeyID())
	if err != nil {
		t.Fatal(err)
	}

	tamperCases := []struct {
		name   string
		mutate func(*domain.AttestedKubernetesLaunchReceipt, *domain.Observation)
	}{
		{name: "pod uid", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Receipt.PodUID = "ffffffff-9999-9999-9999-999999999999"
		}},
		{name: "pvc uid", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Receipt.PersistentVolumeClaimUID = "ffffffff-9999-9999-9999-999999999998"
		}},
		{name: "service uid", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Receipt.ServiceUID = "ffffffff-9999-9999-9999-999999999997"
		}},
		{name: "network policy uid", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Receipt.NetworkPolicyUID = "ffffffff-9999-9999-9999-999999999996"
		}},
		{name: "image digest", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, o *domain.Observation) {
			a.Receipt.ImageDigest = "sha256:" + strings.Repeat("d", 64)
			o.ImageDigest = a.Receipt.ImageDigest
		}},
		{name: "fencing revision", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, o *domain.Observation) {
			a.Receipt.FencingRevision++
			o.FencingRevision = a.Receipt.FencingRevision
		}},
		{name: "forged node issuer", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.AttestationIssuer = "praxis-node"
		}},
		{name: "forged node signature", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Signature = base64.RawURLEncoding.EncodeToString(ed25519.Sign(nodePrivate, payload))
		}},
	}
	for _, tc := range tamperCases {
		t.Run(tc.name, func(t *testing.T) {
			mutAttested := attested
			mutObs := observation
			tc.mutate(&mutAttested, &mutObs)
			if err := VerifyKubernetesLaunchReceipt(signer.PublicKey(), signer.KeyID(), mutAttested, mutObs); err == nil {
				t.Fatalf("tampered Kubernetes Launch Receipt (%s) passed Control attestation verification", tc.name)
			}
		})
	}
}
