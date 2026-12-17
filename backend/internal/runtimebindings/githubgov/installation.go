package githubgov

import (
	"context"
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type Installation struct {
	appGate, installGate  *rateGate
	WebhookSecretFile     string
	AppID, InstallationID int64
	Slug, KeyFile         string
}

func (i Installation) jwt(now time.Time) (string, error) {
	if i.AppID <= 0 || i.InstallationID <= 0 {
		return "", gov.ErrInvalid
	}
	raw, err := os.ReadFile(i.KeyFile)
	if err != nil {
		return "", gov.ErrDenied
	}
	block, _ := pem.Decode(raw)
	if block == nil {
		return "", gov.ErrInvalid
	}
	key, err := x509.ParsePKCS1PrivateKey(block.Bytes)
	if err != nil {
		obj, err := x509.ParsePKCS8PrivateKey(block.Bytes)
		if err != nil {
			return "", gov.ErrInvalid
		}
		var ok bool
		if key, ok = obj.(*rsa.PrivateKey); !ok {
			return "", gov.ErrInvalid
		}
	}
	if key.N.BitLen() < 2048 {
		return "", gov.ErrInvalid
	}
	enc := base64.RawURLEncoding.EncodeToString
	payload := fmt.Sprintf(`{"iat":%d,"exp":%d,"iss":"%d"}`, now.Unix()-60, now.Unix()+480, i.AppID)
	data := enc([]byte(`{"alg":"RS256","typ":"JWT"}`)) + "." + enc([]byte(payload))
	hash := sha256.Sum256([]byte(data))
	signature, err := rsa.SignPKCS1v15(rand.Reader, key, crypto.SHA256, hash[:])
	if err != nil {
		return "", err
	}
	return data + "." + enc(signature), nil
}
func (i Installation) issue(ctx context.Context, s gov.Scope, transport http.RoundTripper, permissions map[string]string) (string, error) {
	if err := i.installGate.blocked(time.Now()); err != nil {
		return "", err
	}
	if err := i.appGate.blocked(time.Now()); err != nil {
		return "", err
	}
	jwt, err := i.jwt(time.Now())
	if err != nil {
		return "", err
	}
	api := Client{gate: i.appGate, Transport: transport, Token: func(context.Context, gov.Scope, Role, int64) (string, error) { return jwt, nil }}
	path := "/app/installations/" + strconv.FormatInt(i.InstallationID, 10)
	var install struct {
		ID        int64
		AppID     int64 `json:"app_id"`
		Account   User
		Suspended json.RawMessage `json:"suspended_at"`
	}
	if err = api.call(ctx, s, Governance, 0, "GET", path, nil, &install); err != nil {
		return "", err
	}
	if install.ID != i.InstallationID || install.AppID != i.AppID || install.Account.ID != s.OwnerID || string(install.Suspended) != "null" {
		return "", gov.ErrDenied
	}
	var res struct {
		Token        string
		Expires      time.Time `json:"expires_at"`
		Repositories []Repository
		Permissions  map[string]string
	}
	if err = api.call(ctx, s, Governance, 0, "POST", path+"/access_tokens", map[string]any{"repository_ids": []int64{s.RepoID}, "permissions": permissions}, &res); err != nil {
		return "", err
	}
	if len(res.Repositories) != 1 || res.Repositories[0].ID != s.RepoID || res.Token == "" || !time.Now().Before(res.Expires) {
		return "", gov.ErrDenied
	}
	for k, v := range permissions {
		if res.Permissions[k] != v {
			return "", gov.ErrDenied
		}
	}
	for k, v := range res.Permissions {
		if permissions[k] != v && !(k == "metadata" && v == "read") {
			return "", gov.ErrDenied
		}
	}
	return res.Token, nil
}

// scoped creates a short-lived client for a single synchronous transaction.
// It cannot request credentials for another tenant, role or repository.
func (i Installation) scoped(ctx context.Context, s gov.Scope, r Role, transport http.RoundTripper, permissions map[string]string) (Client, error) {
	token, err := i.issue(ctx, s, transport, permissions)
	if err != nil {
		return Client{}, err
	}
	return Client{gate: i.installGate, Transport: transport, Token: func(_ context.Context, requested gov.Scope, role Role, user int64) (string, error) {
		if requested != s || role != r || user != 0 {
			return "", gov.ErrDenied
		}
		return token, nil
	}}, nil
}
