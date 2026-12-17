package runtimeidentityclient

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"io"
	"net/http"
	"time"

	"github.com/domainry/praxis-control/internal/composition/servicehttp"
	identity "github.com/domainry/praxis-identity-sdk/serviceidentity"
)

func DepartmentLookup(cfg Config) (func(context.Context, string, string) (string, error), error) {
	origin, host, err := servicehttp.ValidateEndpoint(cfg.Endpoint, cfg.Development, cfg.DevelopmentHost)
	if err != nil {
		return nil, err
	}
	client, err := servicehttp.New(origin, cfg.Development, host)
	if err != nil {
		return nil, err
	}
	workload, err := identity.NewClient(identity.ClientConfig{Endpoint: cfg.Endpoint, ApplicationKey: applicationKey, KeyID: cfg.KeyID, PrivateKeyFile: cfg.PrivateKeyFile, Development: cfg.Development, DevelopmentHost: cfg.DevelopmentHost})
	if err != nil {
		return nil, err
	}
	origin.Path = "/praxis/service/projects/member"
	return func(ctx context.Context, tenant, user string) (string, error) {
		ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
		defer cancel()
		token, err := workload.Token(ctx, tenant, "praxis-identity", []identity.Grant{{Resource: "project_membership", Action: "resolve"}})
		if err != nil {
			return "", err
		}
		payload, _ := json.Marshal(map[string]string{"user_id": user})
		req, err := http.NewRequestWithContext(ctx, "POST", origin.String(), bytes.NewReader(payload))
		if err != nil {
			return "", err
		}
		req.Header.Set("Authorization", "Bearer "+token.Bearer())
		req.Header.Set("Accept", "application/json")
		req.Header.Set("Content-Type", "application/json")
		res, err := client.Do(req)
		if err != nil {
			return "", err
		}
		defer res.Body.Close()
		var v struct {
			Department *string `json:"department"`
		}
		b, err := io.ReadAll(io.LimitReader(res.Body, 1025))
		if err == nil && res.StatusCode == 403 {
			var denial struct {
				Code string `json:"error"`
			}
			if json.Unmarshal(b, &denial) == nil && denial.Code == "member_inactive" {
				return "", domain.ErrMemberInactive
			}
		}
		if err != nil || len(b) > 1024 || res.StatusCode != 200 || json.Unmarshal(b, &v) != nil || v.Department == nil {
			return "", errors.New("department unavailable")
		}
		return *v.Department, nil
	}, nil
}
