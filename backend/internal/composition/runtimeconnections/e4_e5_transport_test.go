package runtimeconnections

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestRegistryResolveApprovalAndFetchRuntimeFactsUseControlTokenAndStrictDecode(t *testing.T) {
	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	var seenControlToken string
	var seenQuery string
	rejectExtraField := false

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
		seenControlToken = request.Header.Get("X-Praxis-Control-Token")
		if seenControlToken != "control-token-v1" || request.Header.Get("X-Secret-Key") != "" {
			response.WriteHeader(http.StatusUnauthorized)
			return
		}
		switch request.URL.Path {
		case "/praxis/v1/workspaces/workspace-1/approvals/approval-1/resolve":
			var cmd protocol.ResolveApprovalCommand
			if err := json.NewDecoder(request.Body).Decode(&cmd); err != nil {
				response.WriteHeader(http.StatusBadRequest)
				return
			}
			authority := cmd.Authority
			_ = json.NewEncoder(response).Encode(protocol.NewAcceptedApproval(protocol.ApprovalResolution{
				ApprovalID: cmd.ApprovalID,
				Status:     protocol.ApprovalApproved,
				Authority:  &authority,
				ResolvedAt: cmd.RespondedAt,
				Version:    1,
			}))
		case "/praxis/v1/runtime/workspaces/workspace-1/facts":
			seenQuery = request.URL.RawQuery
			if rejectExtraField {
				_, _ = response.Write([]byte(`{"workspaceId":"workspace-1","facts":[{"sourceEventId":"ev-1","workspaceId":"workspace-1","sourceSequence":5,"sessionId":"s-1","occurredAt":1000,"data":{"fact":"run_status_changed","payload":{"runId":"r-1","previous":"running","current":"failed","prompt":"leaked-prompt"}}}],"lastSequence":5,"hasMore":false}`))
				return
			}
			sessionID := protocol.SessionID("session-1")
			_ = json.NewEncoder(response).Encode(protocol.RuntimeFactBatch{
				WorkspaceID: "workspace-1",
				Facts: []protocol.RuntimeFact{{
					SourceEventID: "ev-5", WorkspaceID: "workspace-1", SourceSequence: 5, SessionID: &sessionID, OccurredAt: 1000,
					Data: protocol.NewApprovalRequestedFactData(protocol.ApprovalRequestedFact{
						ApprovalID: "approval-1", RunID: "run-1", Status: protocol.ApprovalPending,
					}),
				}},
				LastSequence: 5,
				HasMore:      false,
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
	connection := Connection{
		Driver: domain.DriverLocalDocker, TenantID: "tenant-1", UserID: "user-1", ExecutionProfile: "standard",
		RuntimeID: "runtime-1", Endpoint: server.URL,
		AccessToken: "user-access-token", AccessExpiresAt: now.Add(time.Hour),
		ControlToken: "control-token-v1", ControlExpiresAt: now.Add(time.Hour),
		PrincipalAccessToken: "principal-token", PrincipalExpiresAt: now.Add(time.Hour),
		FencingRevision: 1, AuthorizationRevision: "auth-1",
	}
	registry.connections[connectionKey(connection.TenantID, connection.RuntimeID)] = connection

	command := protocol.ResolveApprovalCommand{
		CommandID:         "cmd-1",
		ApprovalID:        "approval-1",
		ExpectedVersion:   0,
		WorkspaceID:       "workspace-1",
		RunID:             "run-1",
		ToolRequestDigest: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
		Authority: protocol.NewTrustedDeviceAuthority(protocol.TrustedDeviceAuthority{
			TenantID: "tenant-1", UserID: "user-1", DeviceID: "device-1",
			AuthorizationRevision: "auth-1", DeviceKeyFingerprint: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
			PolicyRevision: "policy-1",
		}),
		Decision:    protocol.ApprovalApprove,
		RespondedAt: protocol.UnixMillis(now.UnixMilli()),
		ExpiresAt:   protocol.UnixMillis(now.Add(time.Minute).UnixMilli()),
	}
	resolved, err := registry.ResolveApproval(t.Context(), now, "tenant-1", "runtime-1", "workspace-1", command)
	if err != nil || resolved.Outcome() != "accepted" {
		t.Fatalf("ResolveApproval failed: result=%+v err=%v", resolved, err)
	}

	after := protocol.EventSequence(4)
	batch, err := registry.FetchRuntimeFacts(t.Context(), now, "tenant-1", "runtime-1", "workspace-1", &after, 50)
	if err != nil || len(batch.Facts) != 1 || batch.LastSequence != 5 || seenQuery != "afterSequence=4&limit=50" {
		t.Fatalf("FetchRuntimeFacts failed: batch=%+v query=%q err=%v", batch, seenQuery, err)
	}

	// E5-003 strict decode: reject any wire fact containing sensitive/additive fields like prompt
	rejectExtraField = true
	if _, err := registry.FetchRuntimeFacts(t.Context(), now, "tenant-1", "runtime-1", "workspace-1", &after, 50); err == nil {
		t.Fatal("FetchRuntimeFacts accepted a RuntimeFact containing a forbidden prompt field")
	}
}
