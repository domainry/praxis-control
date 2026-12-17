package noderegistry

import (
	"crypto/ed25519"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"os"
	"strings"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-identity-sdk/securefile"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const maximumEnrollmentKeyFileBytes = 256

type Config struct {
	EnrollmentKeyFile string
}

type Verifier struct {
	key [sha256.Size]byte
}

func ConfigFromEnvironment() (Config, error) {
	config := Config{EnrollmentKeyFile: strings.TrimSpace(os.Getenv("PRAXIS_NODE_ENROLLMENT_KEY_FILE"))}
	if config.EnrollmentKeyFile == "" {
		return Config{}, errors.New("Node enrollment key file is required")
	}
	return config, nil
}

func Open(config Config) (*Verifier, error) {
	content, err := securefile.Read(config.EnrollmentKeyFile, securefile.Policy{
		Label: "Node enrollment key", Maximum: maximumEnrollmentKeyFileBytes, Private: true,
	})
	if err != nil {
		return nil, err
	}
	defer clear(content)
	encoded := strings.TrimSpace(string(content))
	if encoded == "" || strings.ContainsAny(encoded, " \t\r\n") {
		return nil, errors.New("Node enrollment key is invalid")
	}
	key, err := base64.RawURLEncoding.DecodeString(encoded)
	if err != nil || base64.RawURLEncoding.EncodeToString(key) != encoded {
		clear(key)
		return nil, errors.New("Node enrollment key is invalid")
	}
	if len(key) != sha256.Size {
		clear(key)
		return nil, errors.New("Node enrollment key is invalid")
	}
	verifier := &Verifier{}
	copy(verifier.key[:], key)
	clear(key)
	return verifier, nil
}

func (verifier *Verifier) VerifyRegistrationProof(request domain.NodeRegistrationRequest, requireEnrollment bool, now time.Time) bool {
	current := protocol.CurrentProtocolVersion()
	if verifier == nil || request.Authentication == nil || request.ProtocolVersion != (domain.ProtocolVersion{Major: current.Major, Minor: current.Minor, Patch: current.Patch}) ||
		!freshProof(request.Authentication.IssuedAt, now) || !verifySignature(request.PublicKey, request.Authentication.Value, request.Authentication.Payload) {
		return false
	}
	if !requireEnrollment {
		return true
	}
	if request.Enrollment == nil || !request.Enrollment.IssuedAt.Equal(request.Authentication.IssuedAt) || !freshProof(request.Enrollment.IssuedAt, now) {
		return false
	}
	supplied, err := base64.RawURLEncoding.DecodeString(request.Enrollment.Value)
	if err != nil || len(supplied) != sha256.Size {
		return false
	}
	if strings.HasPrefix(string(request.NodeID), "pool-") {
		return verifier.verifyPool(string(request.NodeID), request.PublicKey, now, request.Enrollment.Payload, supplied)
	}
	mac := hmac.New(sha256.New, verifier.key[:])
	_, _ = mac.Write(request.Enrollment.Payload)
	return hmac.Equal(supplied, mac.Sum(nil))
}

func (*Verifier) VerifyHeartbeatProof(request domain.NodeHeartbeatRequest, registration domain.NodeRegistration, now time.Time) bool {
	if registration.Validate() != nil || request.NodeID != registration.NodeID || request.Sequence == 0 ||
		request.Sequence <= registration.HeartbeatSequence || !request.Authentication.IssuedAt.Equal(request.SentAt) ||
		!freshProof(request.SentAt, now) {
		return false
	}
	return verifySignature(registration.PublicKey, request.Authentication.Value, request.Authentication.Payload)
}

func verifySignature(publicKeyValue, signatureValue string, payload []byte) bool {
	publicKey, publicErr := base64.RawURLEncoding.DecodeString(publicKeyValue)
	signature, signatureErr := base64.RawURLEncoding.DecodeString(signatureValue)
	return publicErr == nil && signatureErr == nil && len(publicKey) == ed25519.PublicKeySize && len(signature) == ed25519.SignatureSize &&
		ed25519.Verify(ed25519.PublicKey(publicKey), payload, signature)
}

func freshProof(issuedAt, now time.Time) bool {
	return !issuedAt.IsZero() && !now.IsZero() && issuedAt.UTC().Sub(now.UTC()).Abs() <= 2*time.Minute
}

func (*Verifier) VerifyPressureProof(report domain.VolumePressureReport, registration domain.NodeRegistration, now time.Time) bool {
	return report.NodeID == registration.NodeID && registration.Validate() == nil && freshProof(time.UnixMilli(report.Issued), now) && verifySignature(registration.PublicKey, report.Signature, report.Payload())
}

func (*Verifier) VerifyMemberLimitProof(report domain.MemberLimitReport, registration domain.NodeRegistration, now time.Time) bool {
	return report.NodeID == registration.NodeID && registration.Validate() == nil && freshProof(time.UnixMilli(report.Issued), now) && verifySignature(registration.PublicKey, report.Signature, report.Payload())
}
