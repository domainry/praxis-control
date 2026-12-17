package runtimecontrol

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"regexp"
)

var (
	ErrLethalTrifectaBlocked = errors.New("task cannot combine private data read, untrusted code execution, and external write without trusted approval")
	ErrSecretLeakQuarantined = errors.New("real secret detected and quarantined")
)

// TaskCapabilityFlags tracks the three S06 risk legs for a single task.
type TaskCapabilityFlags struct {
	HasPrivateRead   bool
	HasUntrustedExec bool
	HasExternalWrite bool
	TrustedApproved  bool
}

// EnforceSplitCapabilityGate blocks simultaneous PrivateRead + UntrustedExec + ExternalWrite
// unless explicitly approved via a trusted single-use approval (S06).
func EnforceSplitCapabilityGate(flags TaskCapabilityFlags) error {
	if flags.HasPrivateRead && flags.HasUntrustedExec && flags.HasExternalWrite && !flags.TrustedApproved {
		return ErrLethalTrifectaBlocked
	}
	return nil
}

// RedactedSecretFinding records a secret hit without ever retaining plaintext (S06).
type RedactedSecretFinding struct {
	RuleID     string
	MatchHash  string
	Quarantine bool
}

type secretPattern struct {
	ruleID string
	re     *regexp.Regexp
}

var secretPatterns = []secretPattern{
	{ruleID: "aws-access-key", re: regexp.MustCompile(`\bAKIA[0-9A-Z]{16}\b`)},
	{ruleID: "github-pat", re: regexp.MustCompile(`\bgh[pousr]_[A-Za-z0-9]{20,}\b`)},
	{ruleID: "pem-private-key", re: regexp.MustCompile(`-----BEGIN [A-Z ]*PRIVATE KEY-----`)},
}

// ScanAndRedactSecrets scans text for real credentials and returns only hashed,
// redacted findings suitable for quarantine and revocation without logging plaintext (S06).
func ScanAndRedactSecrets(content string) []RedactedSecretFinding {
	var findings []RedactedSecretFinding
	for _, pat := range secretPatterns {
		for _, match := range pat.re.FindAllString(content, -1) {
			sum := sha256.Sum256([]byte(match))
			findings = append(findings, RedactedSecretFinding{
				RuleID:     pat.ruleID,
				MatchHash:  hex.EncodeToString(sum[:8]),
				Quarantine: true,
			})
		}
	}
	return findings
}
