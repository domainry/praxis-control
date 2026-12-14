package runtimeconnections

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestRegistryFetchExternalAgentUsageAndExecutionEvidenceStrictDecode(t *testing.T) {
	now := time.Date(2026, time.December, 14, 4, 0, 0, 0, time.UTC)
	var mu sync.Mutex
	usageTamper := ""
	evidenceTamper := ""
	var seenUsageQuery string

	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		if request.URL.Path == runtimeIdentityPath {
			if request.Header.Get("X-Secret-Key") != "user-access-token" || request.Header.Get("X-Praxis-Control-Token") != "" {
				response.WriteHeader(http.StatusUnauthorized)
				return
			}
			_, _ = response.Write([]byte(`{"runtimeId":"runtime-1"}`))
			return
		}
		if request.Header.Get("X-Praxis-Control-Token") != "control-token-v1" || request.Header.Get("X-Secret-Key") != "" {
			response.WriteHeader(http.StatusUnauthorized)
			return
		}
		mu.Lock()
		uTamper := usageTamper
		eTamper := evidenceTamper
		mu.Unlock()

		switch request.URL.Path {
		case "/praxis/v1/runtime/workspaces/workspace-1/external-agent-usage":
			mu.Lock()
			seenUsageQuery = request.URL.RawQuery
			mu.Unlock()
			if uTamper != "" {
				_, _ = response.Write([]byte(`{"workspaceId":"workspace-1","observations":[{"observationId":"usage_1","workspaceId":"workspace-1","sourceSequence":2,"sessionId":"s-1","runId":"r-1","messageId":"m-1","agentProvider":"codex-acp","providerModel":"gpt-5","tokens":{"input":10,"output":20,"cacheRead":0,"cacheWrite":0},"observedAt":1000,` + uTamper + `}],"lastSequence":2,"hasMore":false}`))
				return
			}
			_ = json.NewEncoder(response).Encode(protocol.ExternalAgentUsageObservationBatch{
				WorkspaceID: "workspace-1",
				Observations: []protocol.ExternalAgentUsageObservation{{
					ObservationID: "usage_1", WorkspaceID: "workspace-1", SourceSequence: 2,
					SessionID: "s-1", RunID: "r-1", MessageID: "m-1",
					AgentProvider: "codex-acp", ProviderModel: "gpt-5",
					Tokens:     protocol.ExternalAgentTokenUsage{Input: 10, Output: 20},
					ObservedAt: 1000,
				}},
				LastSequence: 2,
				HasMore:      false,
			})
		case "/praxis/v1/workspaces/workspace-1/sessions/session-1/runs/run-1/execution-evidence":
			if eTamper != "" {
				_, _ = response.Write([]byte(eTamper))
				return
			}
			branch := "feat/test"
			head := "0123456789abcdef0123456789abcdef01234567"
			_ = json.NewEncoder(response).Encode(domain.RuntimeExecutionEvidence{
				ContractVersion: domain.ExecutionEvidenceContractVersion,
				WorkspaceID:     "workspace-1",
				SessionID:       "session-1",
				RunID:           "run-1",
				RunStatus:       domain.ExecutionRunCompleted,
				ObservedAt:      now.UnixMilli(),
				Repository: domain.ExecutionRepositoryFact{
					Branch: &branch, Head: &head, Clean: true, ObservedChangeCount: 0,
				},
				PullRequest: domain.ExecutionPullRequestObservation{
					Provider: "github",
					PullRequest: &domain.ExecutionPullRequestFact{
						Number: 12, Title: "Test PR", State: "OPEN",
						URL: "https://github.com/org/repo/pull/12", HeadRefName: branch, BaseRefName: "main",
					},
				},
			})
		default:
			response.WriteHeader(http.StatusNotFound)
		}
	}))
	defer server.Close()

	registry, err := NewRegistry(&Policy{development: true})
	if err != nil {
		t.Fatal(err)
	}
	seedConn := func() {
		registry.connections[connectionKey("tenant-1", "runtime-1")] = Connection{
			Driver: domain.DriverLocalDocker, TenantID: "tenant-1", UserID: "user-1", ExecutionProfile: "standard",
			RuntimeID: "runtime-1", Endpoint: server.URL,
			AccessToken: "user-access-token", AccessExpiresAt: now.Add(time.Hour),
			ControlToken: "control-token-v1", ControlExpiresAt: now.Add(time.Hour),
			PrincipalAccessToken: "principal-token", PrincipalExpiresAt: now.Add(time.Hour),
			FencingRevision: 1, AuthorizationRevision: "auth-1",
		}
	}
	seedConn()

	after := protocol.UsageObservationSequence(1)
	batch, err := registry.FetchExternalAgentUsageObservations(t.Context(), now, "tenant-1", "runtime-1", "workspace-1", &after, 50)
	if err != nil || len(batch.Observations) != 1 || batch.LastSequence != 2 || seenUsageQuery != "afterSequence=1&limit=50" {
		t.Fatalf("FetchExternalAgentUsageObservations failed: batch=%+v query=%q err=%v", batch, seenUsageQuery, err)
	}

	// E2-015: Reject any tampered Runtime usage observation claiming tenantId, userId, usageTrusted, or cost
	for _, tampered := range []string{
		`"tenantId":"tenant-spoofed"`,
		`"userId":"user-spoofed"`,
		`"usageTrusted":true`,
		`"cost":999`,
	} {
		mu.Lock()
		usageTamper = tampered
		mu.Unlock()
		if _, err := registry.FetchExternalAgentUsageObservations(t.Context(), now, "tenant-1", "runtime-1", "workspace-1", &after, 50); err == nil {
			t.Fatalf("FetchExternalAgentUsageObservations accepted tampered field %s", tampered)
		}
	}

	// E5-007: Valid ExecutionEvidence decodes cleanly
	evidence, err := registry.FetchRuntimeExecutionEvidence(t.Context(), now, "tenant-1", "runtime-1", "workspace-1", "session-1", "run-1")
	if err != nil || evidence.RunStatus != domain.ExecutionRunCompleted || evidence.PullRequest.PullRequest == nil || evidence.PullRequest.PullRequest.Number != 12 {
		t.Fatalf("FetchRuntimeExecutionEvidence failed: evidence=%+v err=%v", evidence, err)
	}

	// E5-007: Reject retired delivery fields (tests/deployment) or cross-workspace mismatch
	for _, bad := range []string{
		`{"contractVersion":"praxis-code-execution-evidence-v1","workspaceId":"workspace-1","sessionId":"session-1","runId":"run-1","runStatus":"completed","observedAt":1000,"repository":{"branch":"main","head":"01234567","clean":true,"observedChangeCount":0},"pullRequest":{"provider":"github","pullRequest":null},"tests":{"verificationStatus":"verified"}}`,
		`{"contractVersion":"praxis-code-execution-evidence-v1","workspaceId":"workspace-other","sessionId":"session-1","runId":"run-1","runStatus":"completed","observedAt":1000,"repository":{"branch":"main","head":"01234567","clean":true,"observedChangeCount":0},"pullRequest":{"provider":"github","pullRequest":null}}`,
	} {
		seedConn()
		mu.Lock()
		evidenceTamper = bad
		mu.Unlock()
		if _, err := registry.FetchRuntimeExecutionEvidence(t.Context(), now, "tenant-1", "runtime-1", "workspace-1", "session-1", "run-1"); err == nil {
			t.Fatalf("FetchRuntimeExecutionEvidence accepted tampered payload: %s", bad)
		}
	}
}
