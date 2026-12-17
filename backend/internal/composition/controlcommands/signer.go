package controlcommands

import (
	"crypto/ed25519"
	"encoding/base64"
	"errors"
	"os"
	"strings"
	"sync"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-identity-sdk/securefile"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	maximumSigningKeyFileBytes = 256
	commandLifetime            = 30 * time.Second
)

type Config struct {
	KeyID          string
	SigningKeyFile string
}

func ConfigFromEnvironment() (Config, error) {
	config := Config{
		KeyID:          strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_COMMAND_SIGNING_KEY_ID")),
		SigningKeyFile: strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_COMMAND_SIGNING_KEY_FILE")),
	}
	if !validKeyID(config.KeyID) || config.SigningKeyFile == "" {
		return Config{}, errors.New("Control command signing configuration is invalid")
	}
	return config, nil
}

type Signer struct {
	mutex      sync.RWMutex
	keyID      string
	privateKey ed25519.PrivateKey
}

func Open(config Config) (*Signer, error) {
	if !validKeyID(config.KeyID) || strings.TrimSpace(config.SigningKeyFile) == "" {
		return nil, errors.New("Control command signing configuration is invalid")
	}
	content, err := securefile.Read(config.SigningKeyFile, securefile.Policy{
		Label: "Control command signing key", Maximum: maximumSigningKeyFileBytes, Private: true,
	})
	if err != nil {
		return nil, errors.New("Control command signing key is invalid")
	}
	defer clear(content)
	encoded := strings.TrimSpace(string(content))
	if encoded == "" || strings.ContainsAny(encoded, " \t\r\n") {
		return nil, errors.New("Control command signing key is invalid")
	}
	seed, err := base64.RawURLEncoding.DecodeString(encoded)
	if err != nil || len(seed) != ed25519.SeedSize || base64.RawURLEncoding.EncodeToString(seed) != encoded {
		clear(seed)
		return nil, errors.New("Control command signing key is invalid")
	}
	privateKey := ed25519.NewKeyFromSeed(seed)
	clear(seed)
	return &Signer{keyID: config.KeyID, privateKey: privateKey}, nil
}

func (signer *Signer) SignNodeResponse(
	nodeID protocol.NodeID,
	response *protocol.NodeHeartbeatResponse,
	now time.Time,
) error {
	if signer == nil || response == nil || nodeID == "" || now.IsZero() || response.AcknowledgedSequence == 0 ||
		int64(response.AcknowledgedAt) != now.UTC().UnixMilli() {
		return errors.New("Control command response is invalid")
	}
	signer.mutex.RLock()
	defer signer.mutex.RUnlock()
	if len(signer.privateKey) != ed25519.PrivateKeySize || !validKeyID(signer.keyID) {
		return errors.New("Control command signer is unavailable")
	}
	issuedAt := now.UTC()
	response.Authentication = protocol.ControlCommandAuthentication{
		KeyID: signer.keyID, IssuedAt: protocol.UnixMillis(issuedAt.UnixMilli()),
		ExpiresAt: protocol.UnixMillis(issuedAt.Add(commandLifetime).UnixMilli()),
	}
	payload, err := protocol.NodeHeartbeatResponseSigningPayload(nodeID, *response)
	if err != nil {
		return errors.New("Control command response cannot be signed")
	}
	defer clear(payload)
	response.Authentication.Signature = base64.RawURLEncoding.EncodeToString(ed25519.Sign(signer.privateKey, payload))
	return nil
}

func (signer *Signer) AttestKubernetesLaunchReceipt(
	receipt domain.KubernetesLaunchReceipt,
) (domain.AttestedKubernetesLaunchReceipt, error) {
	if signer == nil {
		return domain.AttestedKubernetesLaunchReceipt{}, errors.New("Control launch receipt signer is unavailable")
	}
	signer.mutex.RLock()
	defer signer.mutex.RUnlock()
	if len(signer.privateKey) != ed25519.PrivateKeySize || !validKeyID(signer.keyID) {
		return domain.AttestedKubernetesLaunchReceipt{}, errors.New("Control launch receipt signer is unavailable")
	}
	payload, err := receipt.SigningPayload(domain.KubernetesLaunchReceiptIssuer, signer.keyID)
	if err != nil {
		return domain.AttestedKubernetesLaunchReceipt{}, errors.New("Kubernetes Launch Receipt cannot be attested")
	}
	defer clear(payload)
	return domain.AttestedKubernetesLaunchReceipt{
		AttestationIssuer: domain.KubernetesLaunchReceiptIssuer,
		KeyID:             signer.keyID,
		Receipt:           receipt,
		Signature:         base64.RawURLEncoding.EncodeToString(ed25519.Sign(signer.privateKey, payload)),
	}, nil
}

func VerifyKubernetesLaunchReceipt(
	publicKey ed25519.PublicKey,
	expectedKeyID string,
	attested domain.AttestedKubernetesLaunchReceipt,
	observation domain.Observation,
) error {
	if len(publicKey) != ed25519.PublicKeySize || attested.ValidateAttestation(expectedKeyID, observation) != nil {
		return domain.ErrObservationDrift
	}
	signature, err := base64.RawURLEncoding.DecodeString(attested.Signature)
	if err != nil || len(signature) != ed25519.SignatureSize || base64.RawURLEncoding.EncodeToString(signature) != attested.Signature {
		return domain.ErrObservationDrift
	}
	payload, err := attested.Receipt.SigningPayload(attested.AttestationIssuer, attested.KeyID)
	if err != nil {
		return domain.ErrObservationDrift
	}
	defer clear(payload)
	if !ed25519.Verify(publicKey, payload, signature) {
		return domain.ErrObservationDrift
	}
	return nil
}

func (signer *Signer) KeyID() string {
	if signer == nil {
		return ""
	}
	signer.mutex.RLock()
	defer signer.mutex.RUnlock()
	return signer.keyID
}

func (signer *Signer) PublicKey() ed25519.PublicKey {
	if signer == nil {
		return nil
	}
	signer.mutex.RLock()
	defer signer.mutex.RUnlock()
	if len(signer.privateKey) != ed25519.PrivateKeySize {
		return nil
	}
	publicKey, ok := signer.privateKey.Public().(ed25519.PublicKey)
	if !ok {
		return nil
	}
	return append(ed25519.PublicKey(nil), publicKey...)
}

func (signer *Signer) Close() {
	if signer == nil {
		return
	}
	signer.mutex.Lock()
	clear(signer.privateKey)
	signer.privateKey = nil
	signer.mutex.Unlock()
}

func (*Signer) String() string   { return "[redacted]" }
func (*Signer) GoString() string { return "[redacted]" }

func validKeyID(value string) bool {
	return value != "" && len(value) <= 128 && value == strings.TrimSpace(value) && strings.IndexFunc(value, func(character rune) bool {
		return !(character >= 'a' && character <= 'z' || character >= 'A' && character <= 'Z' || character >= '0' && character <= '9' || character == '-' || character == '_' || character == '.' || character == ':')
	}) == -1
}

// SignMemberRequest binds this response to one Node and one outbound poll.
func (signer *Signer) SignMemberRequest(node, nonce string, body []byte) (string, string, error) {
	signer.mutex.RLock()
	defer signer.mutex.RUnlock()
	if len(signer.privateKey) != ed25519.PrivateKeySize || !validKeyID(signer.keyID) || !strings.HasPrefix(node, "pool-") || strings.ContainsAny(node+nonce, "\r\n") || len(nonce) != 32 || len(body) > 3<<20 {
		return "", "", errors.New("invalid member exchange")
	}
	message := append([]byte("praxis-member-request-v1\n"+node+"\n"+nonce+"\n"), body...)
	defer clear(message)
	return signer.keyID, base64.RawURLEncoding.EncodeToString(ed25519.Sign(signer.privateKey, message)), nil
}
