package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"strings"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type ToolPolicyStoreCapabilities interface {
	GetToolPolicy(context.Context, string) (domain.ToolPolicy, error)
	RecordToolPolicyDecision(context.Context, domain.ToolRequestFact, domain.ToolPolicyDecision, string) (domain.ToolPolicyDecision, bool, error)
}

type ManagedToolPolicyStoreCapabilities interface {
	GetToolPolicy(context.Context, string) (domain.ToolPolicy, error)
	PutToolPolicy(context.Context, domain.ToolPolicy, string, ManagedToolPolicyMutation) (domain.ToolPolicy, bool, error)
}

type ToolPolicyPrincipal = domain.ToolPolicyPrincipal

type PutManagedToolPolicyInput = domain.PutManagedToolPolicyInput

type ManagedToolPolicyMutation = domain.ManagedToolPolicyMutation

type ToolPolicyClockCapabilities interface {
	Now() time.Time
}

func EvaluateToolPolicy(
	ctx context.Context,
	store ToolPolicyStoreCapabilities,
	clock ToolPolicyClockCapabilities,
	tenantID string,
	fact domain.ToolRequestFact,
) (domain.ToolPolicyDecision, bool, error) {
	if ctx == nil || store == nil || clock == nil {
		return domain.ToolPolicyDecision{}, false, domain.ErrInvalid
	}
	now := clock.Now().UTC()
	policy, err := store.GetToolPolicy(ctx, tenantID)
	if errors.Is(err, domain.ErrNotFound) {
		policy, err = domain.DefaultToolPolicy(tenantID, now)
	}
	if err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	decision, err := domain.EvaluateToolPolicy(policy, fact, now)
	if err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	fingerprint, err := domain.ToolPolicyRequestFingerprint(fact)
	if err != nil {
		return domain.ToolPolicyDecision{}, false, err
	}
	return store.RecordToolPolicyDecision(ctx, fact, decision, fingerprint)
}

func GetManagedToolPolicy(
	ctx context.Context,
	store ManagedToolPolicyStoreCapabilities,
	clock ToolPolicyClockCapabilities,
	tenantID string,
) (domain.ToolPolicy, error) {
	if ctx == nil || store == nil || clock == nil {
		return domain.ToolPolicy{}, domain.ErrInvalid
	}
	if !ValidTenantID(tenantID) {
		return domain.ToolPolicy{}, domain.ErrInvalid
	}
	policy, err := store.GetToolPolicy(ctx, tenantID)
	if errors.Is(err, domain.ErrNotFound) {
		return domain.DefaultToolPolicy(tenantID, clock.Now().UTC())
	}
	return policy, err
}

func PutManagedToolPolicy(
	ctx context.Context,
	store ManagedToolPolicyStoreCapabilities,
	clock ToolPolicyClockCapabilities,
	input PutManagedToolPolicyInput,
) (domain.ToolPolicy, bool, error) {
	input.ExpectedRevision = strings.TrimSpace(input.ExpectedRevision)
	input.IdempotencyKey = strings.TrimSpace(input.IdempotencyKey)
	if ctx == nil || store == nil || clock == nil {
		return domain.ToolPolicy{}, false, domain.ErrInvalid
	}
	if !input.HasValidEnvelope() {
		return domain.ToolPolicy{}, false, domain.ErrInvalid
	}
	now := clock.Now().UTC()
	requestExpectedRevision := input.ExpectedRevision
	expectedRevision := input.ExpectedRevision
	_, err := store.GetToolPolicy(ctx, input.Principal.TenantID)
	if errors.Is(err, domain.ErrNotFound) {
		defaultPolicy, defaultErr := domain.DefaultToolPolicy(input.Principal.TenantID, now)
		if defaultErr != nil {
			return domain.ToolPolicy{}, false, defaultErr
		}
		if expectedRevision != defaultPolicy.Revision {
			return domain.ToolPolicy{}, false, domain.ErrConflict
		}
		expectedRevision = ""
	} else if err != nil {
		return domain.ToolPolicy{}, false, err
	}
	policy := domain.ToolPolicy{
		TenantID: input.Principal.TenantID, DefaultAction: input.DefaultAction,
		Rules: append([]domain.ToolPolicyRule(nil), input.Rules...), UpdatedBy: input.Principal.UserID, UpdatedAt: now,
	}
	requestDigest, err := managedToolPolicyRequestDigest(policy, input.Principal, requestExpectedRevision, input.IdempotencyKey)
	if err != nil {
		return domain.ToolPolicy{}, false, err
	}
	policy.Revision = "policy-" + requestDigest
	if policy.Validate() != nil {
		return domain.ToolPolicy{}, false, domain.ErrInvalid
	}
	mutation := ManagedToolPolicyMutation{Principal: input.Principal, IdempotencyKey: input.IdempotencyKey, RequestDigest: requestDigest}
	return store.PutToolPolicy(ctx, policy, expectedRevision, mutation)
}

func managedToolPolicyRequestDigest(policy domain.ToolPolicy, principal ToolPolicyPrincipal, expectedRevision, idempotencyKey string) (string, error) {
	rules, err := domain.ToolPolicyRulesJSON(policy.Rules)
	if err != nil {
		return "", err
	}
	payload, err := json.Marshal(struct {
		TenantID              string `json:"tenant_id"`
		UpdatedBy             string `json:"updated_by"`
		AuthorizationRevision string `json:"authorization_revision"`
		ExpectedRevision      string `json:"expected_revision"`
		IdempotencyKey        string `json:"idempotency_key"`
		DefaultAction         string `json:"default_action"`
		Rules                 string `json:"rules"`
	}{
		TenantID: policy.TenantID, UpdatedBy: policy.UpdatedBy, AuthorizationRevision: principal.AuthorizationRevision,
		ExpectedRevision: expectedRevision, IdempotencyKey: idempotencyKey,
		DefaultAction: string(policy.DefaultAction), Rules: rules,
	})
	if err != nil {
		return "", err
	}
	digest := sha256.Sum256(payload)
	return hex.EncodeToString(digest[:]), nil
}
