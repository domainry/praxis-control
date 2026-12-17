package runtimecontrol

import (
	"errors"
	"net/netip"
	"testing"
)

func TestSSHOnboardingValidationAndCrossCloudMetadataBlocking(t *testing.T) {
	allowed := []netip.Prefix{netip.MustParsePrefix("10.0.0.0/8")}
	validReq := SSHHostOnboardingRequest{
		HostName:           "研发服务器01",
		HostAddress:        "10.0.1.100",
		SSHPort:            22,
		SSHHostFingerprint: "SHA256:47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU",
		CredentialRef:      "secret:ssh-cert-01",
		DataDir:            "/data/praxis",
		IsolationMode:      "rootless_podman",
	}
	if err := ValidateSSHOnboardingRequest(validReq, allowed, nil); err != nil {
		t.Fatalf("expected valid onboarding request, got %v", err)
	}

	unsupported := validReq
	unsupported.IsolationMode = IsolationTierIsolatedKernel
	if err := ValidateSSHOnboardingRequest(unsupported, allowed, nil); !errors.Is(err, ErrInvalid) {
		t.Fatalf("expected unsupported SSH host isolation to be rejected, got %v", err)
	}

	// Cross-cloud metadata & loopback addresses must be denied even without CIDR restriction.
	for _, blocked := range []string{"169.254.169.254", "100.100.100.200", "fd00:ec2::254", "127.0.0.1", "::1"} {
		bad := validReq
		bad.HostAddress = blocked
		if err := ValidateSSHOnboardingRequest(bad, nil, nil); !errors.Is(err, ErrProjectDenied) {
			t.Fatalf("expected %s to be denied, got %v", blocked, err)
		}
	}

	// Out-of-CIDR host address must be denied.
	outOfCIDR := validReq
	outOfCIDR.HostAddress = "192.168.1.50"
	if err := ValidateSSHOnboardingRequest(outOfCIDR, allowed, nil); !errors.Is(err, ErrProjectDenied) {
		t.Fatalf("expected out-of-CIDR address to be denied, got %v", err)
	}

	// Raw private key in CredentialRef must be rejected.
	rawKey := validReq
	rawKey.CredentialRef = "-----BEGIN OPENSSH PRIVATE KEY-----\nabc"
	if err := ValidateSSHOnboardingRequest(rawKey, allowed, nil); !errors.Is(err, ErrInvalid) {
		t.Fatalf("expected raw private key to be rejected, got %v", err)
	}

	// Shell metacharacters or traversal in DataDir must be rejected.
	for _, badDir := range []string{"/", "data/praxis", "/data/../etc", "/data/praxis;rm -rf /"} {
		bad := validReq
		bad.DataDir = badDir
		if err := ValidateSSHOnboardingRequest(bad, allowed, nil); !errors.Is(err, ErrInvalid) {
			t.Fatalf("expected bad data dir %q to be rejected, got %v", badDir, err)
		}
	}

	// Host fingerprint pinning must detect any change.
	if !VerifySSHHostFingerprint(validReq.SSHHostFingerprint, validReq.SSHHostFingerprint) {
		t.Fatal("expected matching fingerprint to pass")
	}
	if VerifySSHHostFingerprint(validReq.SSHHostFingerprint, "SHA256:differentFingerprintValue1234567890") {
		t.Fatal("expected changed fingerprint to fail")
	}

	cmd, err := BuildHostPreflightCommand("/data/praxis")
	if err != nil || cmd == "" {
		t.Fatalf("expected valid preflight command, got %q err=%v", cmd, err)
	}

	readyOut := "OS=Linux\nCPU=8\nMEM_TOTAL_KB=16777216\nMEM_AVAIL_KB=12582912\nCGROUP_V2=1\nDISK_TOTAL_KB=209715200\nDISK_AVAIL_KB=104857600\nPODMAN=1\nCRUN=1\nXFS_QUOTA=1\n"
	parsed := ParseHostPreflightOutput(readyOut)
	if !parsed.Ready || parsed.CPUCount != 8 || !parsed.HasPodman || !parsed.HasCrun || !parsed.HasXFSQuota {
		t.Fatalf("expected ready Linux host, got %+v", parsed)
	}
	macReadyOut := "OS=Darwin\nCPU=10\nMEM_TOTAL_KB=16777216\nMEM_AVAIL_KB=8388608\nCGROUP_V2=1\nDISK_TOTAL_KB=500000000\nDISK_AVAIL_KB=200000000\nPODMAN=0\nCRUN=0\nDOCKER=1\nXFS_QUOTA=0\n"
	macParsed := ParseHostPreflightOutput(macReadyOut)
	if !macParsed.Ready || macParsed.OS != "Darwin" || !macParsed.HasDocker {
		t.Fatalf("expected ready macOS host, got %+v", macParsed)
	}
	winReadyOut := "OS=Windows_NT\nCPU=8\nMEM_TOTAL_KB=16777216\nMEM_AVAIL_KB=8388608\nCGROUP_V2=1\nDISK_TOTAL_KB=500000000\nDISK_AVAIL_KB=200000000\nPODMAN=0\nCRUN=0\nDOCKER=1\nXFS_QUOTA=0\n"
	winParsed := ParseHostPreflightOutput(winReadyOut)
	if !winParsed.Ready || winParsed.OS != "Windows_NT" || !winParsed.HasDocker {
		t.Fatalf("expected ready Windows host, got %+v", winParsed)
	}
	badOut := "OS=FreeBSD\nCPU=1\nMEM_TOTAL_KB=1048576\nMEM_AVAIL_KB=524288\nCGROUP_V2=0\nDISK_TOTAL_KB=10485760\nDISK_AVAIL_KB=1048576\nPODMAN=0\nCRUN=0\nDOCKER=0\nXFS_QUOTA=0\n"
	badParsed := ParseHostPreflightOutput(badOut)
	if badParsed.Ready || len(badParsed.Issues) < 4 {
		t.Fatalf("expected unready host with issues, got %+v", badParsed)
	}
}
