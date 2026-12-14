package usageclient

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestUsageClientForwardsAdvisoryObservationAndRejectsTrustedResponse(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	var mu sync.Mutex
	var seenPath string
	var seenTenantToken string
	var seenBody map[string]any
	returnTrusted := false
	seenIDs := make(map[string]bool)

	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		mu.Lock()
		seenPath = request.URL.Path
		seenTenantToken = request.Header.Get("Authorization")
		trusted := returnTrusted
		mu.Unlock()

		var body map[string]any
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			response.WriteHeader(http.StatusBadRequest)
			return
		}
		obsID, _ := body["observation_id"].(string)

		mu.Lock()
		seenBody = body
		replayed := seenIDs[obsID]
		seenIDs[obsID] = true
		mu.Unlock()

		response.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(response).Encode(externalAgentObservationResponse{
			ObservationID: obsID,
			UsageSource:   domain.ExternalAgentUsageSource,
			UsageTrusted:  trusted,
			Replayed:      replayed,
			RecordedAt:    now,
		})
	}))
	defer server.Close()

	client, err := New(server.URL, func(_ context.Context, tenantID string) (string, error) {
		return "svc-token-" + tenantID, nil
	}, server.Client())
	if err != nil {
		t.Fatal(err)
	}

	advisory := domain.AdvisoryExternalAgentUsage{
		TenantID:            "tenant-authoritative",
		UserID:              "user-authoritative",
		RuntimeID:           "runtime-authoritative",
		WorkspaceID:         "workspace-authoritative",
		ObservationID:       "usage_001",
		SessionID:           "session-1",
		RunID:               "run-1",
		MessageID:           "msg-1",
		AgentProvider:       "codex-acp",
		ProviderModel:       "openai/gpt-5.2",
		Tokens:              domain.ExternalAgentTokenUsage{Input: 500, Output: 200},
		SourceEventSequence: 1,
		ObservedAt:          now,
		UsageSource:         domain.ExternalAgentUsageSource,
		UsageTrusted:        false,
		LedgerDebitAllowed:  false,
	}

	receipt, err := client.ForwardAdvisoryExternalAgentUsage(t.Context(), advisory)
	if err != nil {
		t.Fatalf("ForwardAdvisoryExternalAgentUsage failed: %v", err)
	}
	if receipt.UsageTrusted || receipt.LedgerDebited || receipt.Replayed || receipt.UsageSource != domain.ExternalAgentUsageSource {
		t.Fatalf("unexpected advisory receipt: %+v", receipt)
	}
	if seenPath != externalAgentObservationPath || seenTenantToken != "Bearer svc-token-tenant-authoritative" {
		t.Fatalf("unexpected transport route or auth: path=%q", seenPath)
	}
	if seenBody["user_id"] != "user-authoritative" || seenBody["runtime_id"] != "runtime-authoritative" {
		t.Fatalf("unexpected forwarded ownership body: %+v", seenBody)
	}
	// Body must NOT carry usage_trusted or ledger debit fields (matches praxis-llm-usage DisallowUnknownFields)
	for _, forbidden := range []string{"tenant_id", "usage_trusted", "cost", "pricing"} {
		if _, exists := seenBody[forbidden]; exists {
			t.Fatalf("forwarded body contained forbidden field %q", forbidden)
		}
	}

	// Second call is idempotent replay
	replayReceipt, err := client.ForwardAdvisoryExternalAgentUsage(t.Context(), advisory)
	if err != nil || !replayReceipt.Replayed || replayReceipt.UsageTrusted {
		t.Fatalf("expected idempotent replay receipt, got %+v err=%v", replayReceipt, err)
	}

	// If usage service ever claims usage_trusted=true, client MUST reject with ErrObservationDrift
	mu.Lock()
	returnTrusted = true
	mu.Unlock()
	if _, err := client.ForwardAdvisoryExternalAgentUsage(t.Context(), advisory); !errors.Is(err, domain.ErrObservationDrift) {
		t.Fatalf("expected ErrObservationDrift when response claims usage_trusted=true, got %v", err)
	}
}
