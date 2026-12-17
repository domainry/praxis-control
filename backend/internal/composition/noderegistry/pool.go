package noderegistry

import (
	"crypto/ed25519"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"os"
	"regexp"
	"strconv"
	"time"
)

var poolID = regexp.MustCompile("^pool-[0-9a-f]{32}$")

// The published Node protocol accepts one 32-byte enrollment key. Bind it to
// the intended signing key and a UTC minute without changing that wire format.
func (v *Verifier) poolKey(id, public string, minute int64) []byte {
	mac := hmac.New(sha256.New, v.key[:])
	mac.Write([]byte("praxis-pool-v1:" + id + ":" + public + ":" + strconv.FormatInt(minute, 10)))
	return mac.Sum(nil)
}

func (v *Verifier) verifyPool(id, public string, now time.Time, payload, supplied []byte) bool {
	if !poolID.MatchString(id) {
		return false
	}
	for i := int64(0); i < 15; i++ {
		key := v.poolKey(id, public, now.Unix()/60-i)
		mac := hmac.New(sha256.New, key)
		clear(key)
		mac.Write(payload)
		if hmac.Equal(supplied, mac.Sum(nil)) {
			return true
		}
	}
	return false
}

// IssuePoolKey runs on the Control host. Never write a credential to stdout.
func IssuePoolKey(id, public, path string) error {
	decoded, err := base64.RawURLEncoding.Strict().DecodeString(public)
	if !poolID.MatchString(id) || err != nil || len(decoded) != ed25519.PublicKeySize || base64.RawURLEncoding.EncodeToString(decoded) != public {
		return errors.New("invalid pool node ID or signing public key")
	}
	config, err := ConfigFromEnvironment()
	if err != nil {
		return err
	}
	v, err := Open(config)
	if err != nil {
		return err
	}
	defer clear(v.key[:])
	key := v.poolKey(id, public, time.Now().Unix()/60)
	defer clear(key)
	encoded := base64.RawURLEncoding.AppendEncode(nil, key)
	defer clear(encoded)
	f, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0600)
	if err != nil {
		return err
	}
	_, writeErr := f.Write(encoded)
	if err = errors.Join(writeErr, f.Close()); err != nil {
		_ = os.Remove(path)
	}
	return err
}
