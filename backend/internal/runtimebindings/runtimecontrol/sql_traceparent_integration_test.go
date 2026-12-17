package runtimecontrol

import (
	"context"
	"crypto/ed25519"
	"encoding/base64"
	"encoding/json"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/domainry/domainry-foundation/requestcontext"
	"github.com/domainry/praxis-control/internal/composition/databasehost"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	"github.com/domainry/praxis-control/internal/runtimebindings/controlmonitoring"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestSQLiteDurableCommandAndOutboxTraceparentContract(t *testing.T) {
	repository := newSQLiteRepository(t)
	exerciseTraceparentCommandAndConsumerContract(t, repository, "sqlite")
}

func TestPostgresDurableCommandAndOutboxTraceparentContract(t *testing.T) {
	dsn := strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_TEST_POSTGRES_DSN"))
	if dsn == "" {
		t.Skip("PRAXIS_CONTROL_TEST_POSTGRES_DSN is not configured")
	}
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "postgres",
		DSN:    dsn,
		Schema: strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_TEST_POSTGRES_SCHEMA")),
	})
	if err != nil {
		t.Fatal(err)
	}
	defer host.Close()
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	repository, err := NewSQLRepository(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	// Storage fixtures exercise allocation independently of the employee approval workflow.
	repository.requireCloudApproval = false
	if err := repository.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	exerciseTraceparentCommandAndConsumerContract(t, repository, "postgres")
}

func exerciseTraceparentCommandAndConsumerContract(t *testing.T, repository *SQLRepository, driver string) {
	t.Helper()
	const (
		validTraceID     = "4bf92f3577b34da6a3ce929d0e0e4736"
		validParentSpan  = "00f067aa0ba902b7"
		validTraceparent = "00-" + validTraceID + "-" + validParentSpan + "-01"
		spoofedRequestID = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	)

	suffix := driver + "-" + time.Now().UTC().Format("20060102150405.000000000")
	suffix = strings.ReplaceAll(suffix, ".", "-")
	tenantID := "tp-tenant-" + suffix
	nodeID := domain.NodeID("tp-node-" + suffix)
	runtimeID := domain.RuntimeID("tp-runtime-" + suffix)
	ownerKey := domain.OwnerKey("tp-owner-" + suffix)
	if repository.ProjectNodes == nil {
		repository.ProjectNodes = map[string]map[string]string{}
	}
	repository.ProjectNodes[tenantID] = map[string]string{string(nodeID): string(nodeID)}

	// Register node for remote command delivery.
	pub, _, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Millisecond)
	capabilities := protocol.NodeCapabilities{Labels: map[string]string{
		domain.RuntimeMessageAdmissionLabel: domain.SignedArtifactAdmissionV1,
	}}
	descriptor, err := json.Marshal(protocol.RegisterNodeRequest{
		NodeID: protocol.NodeID(nodeID), DisplayName: string(nodeID), PublicKey: base64.RawURLEncoding.EncodeToString(pub),
		Capabilities: capabilities, ProtocolVersion: protocol.CurrentProtocolVersion(),
	})
	if err != nil {
		t.Fatal(err)
	}
	if err := repository.RegisterNode(t.Context(), domain.NodeRegistration{
		NodeID: nodeID, PublicKey: base64.RawURLEncoding.EncodeToString(pub), RegistrationIssuedAt: now,
	}, nil, descriptor); err != nil {
		t.Fatal(err)
	}

	// 1. Enqueue durable runtime provision commands with valid W3C traceparent and spoofed X-Request-ID.
	tracedCtx := domain.WithTraceparent(requestcontext.WithRequestID(t.Context(), spoofedRequestID), validTraceparent)
	owner := domain.Owner{TenantID: tenantID, UserID: "user-tp-" + suffix, ExecutionProfile: "standard"}
	spec := monitoringRemoteSpec(tenantID, string(runtimeID), string(ownerKey), string(nodeID))
	if _, err := repository.Reserve(tracedCtx, owner, spec); err != nil {
		t.Fatal(err)
	}

	queued, err := repository.ListNodeCommands(t.Context(), nodeID, 16)
	if err != nil || len(queued) != 2 {
		t.Fatalf("queued=%d err=%v", len(queued), err)
	}
	for _, cmd := range queued {
		if cmd.Traceparent != validTraceparent {
			t.Fatalf("enqueued command traceparent=%q, want %q", cmd.Traceparent, validTraceparent)
		}
		if cmd.Attempt != 0 || cmd.QueueWaitMs != 0 {
			t.Fatalf("initial command attempt=%d queue_wait_ms=%d, want 0/0", cmd.Attempt, cmd.QueueWaitMs)
		}
	}

	// 2. ProcessNodeHeartbeat consumes queued commands, propagates child traceparent to authority,
	//    tracks attempt and queue_wait_ms, and persists them via MarkNodeCommandsDelivered.
	deliverAt := queued[0].CreatedAt.Add(2500 * time.Millisecond)
	capJSON, _ := json.Marshal(capabilities)
	authority := &traceCapturingAuthority{}
	heartbeatReq := domain.NodeHeartbeatRequest{
		NodeID: nodeID, Sequence: 1, Status: domain.NodeOnline,
		Capabilities: domain.NodeCapabilities{
			OperatingSystem: "linux",
			Architecture:    "x86_64",
			RuntimeDrivers:  []string{"docker"},
			Resources: domain.NodeResources{
				CPUTotalMillis:       8000,
				CPUAvailableMillis:   4000,
				MemoryTotalBytes:     16 << 30,
				MemoryAvailableBytes: 8 << 30,
				DiskTotalBytes:       100 << 30,
				DiskAvailableBytes:   50 << 30,
			},
			MaxActiveRuntimes: 16,
			Labels:            capabilities.Labels,
		},
		CapabilitiesJSON: capJSON,
		SentAt:           deliverAt,
	}
	result, err := handlers.ProcessNodeHeartbeat(
		t.Context(), repository, authority, noopConnectionPublisher{}, noopRelayCommands{}, alwaysValidNodeProof{}, heartbeatReq, deliverAt,
	)
	if err != nil || len(result.Commands) != 2 {
		t.Fatalf("heartbeat result=%+v err=%v", result, err)
	}
	for _, cmd := range result.Commands {
		parsed, ok := domain.ParseTraceparent(cmd.Runtime.Traceparent)
		if !ok || parsed.TraceID != validTraceID || parsed.SpanID == validParentSpan {
			t.Fatalf("dispatched command traceparent=%q, want same TraceID %q with fresh child SpanID", cmd.Runtime.Traceparent, validTraceID)
		}
		if cmd.Runtime.Attempt != 1 || cmd.Runtime.QueueWaitMs < 2500 {
			t.Fatalf("dispatched command attempt=%d queue_wait_ms=%d", cmd.Runtime.Attempt, cmd.Runtime.QueueWaitMs)
		}
	}
	if len(authority.capturedTraceparents) != 1 {
		t.Fatalf("expected 1 bootstrap authority call with propagated traceparent, got %d", len(authority.capturedTraceparents))
	}
	authParsed, ok := domain.ParseTraceparent(authority.capturedTraceparents[0])
	if !ok || authParsed.TraceID != validTraceID || authParsed.SpanID == validParentSpan {
		t.Fatalf("authority ctx traceparent=%q, want TraceID=%q child span", authority.capturedTraceparents[0], validTraceID)
	}

	// Verify DB persisted attempt=1 and queue_wait_ms >= 2500.
	afterFirst, err := repository.ListNodeCommands(t.Context(), nodeID, 16)
	if err != nil || len(afterFirst) != 2 {
		t.Fatalf("afterFirst=%d err=%v", len(afterFirst), err)
	}
	for _, cmd := range afterFirst {
		if cmd.Traceparent != validTraceparent || cmd.Attempt != 1 || cmd.QueueWaitMs < 2500 {
			t.Fatalf("after first delivery: traceparent=%q attempt=%d queue_wait_ms=%d", cmd.Traceparent, cmd.Attempt, cmd.QueueWaitMs)
		}
	}

	// 3. Second heartbeat redelivers unfinished commands -> attempt increments to 2 and RetryCount updates!
	redeliverAt := queued[0].CreatedAt.Add(5 * time.Second)
	heartbeatReq.Sequence = 2
	heartbeatReq.SentAt = redeliverAt
	result2, err := handlers.ProcessNodeHeartbeat(
		t.Context(), repository, authority, noopConnectionPublisher{}, noopRelayCommands{}, alwaysValidNodeProof{}, heartbeatReq, redeliverAt,
	)
	if err != nil || len(result2.Commands) != 2 {
		t.Fatalf("second heartbeat result=%+v err=%v", result2, err)
	}
	for _, cmd := range result2.Commands {
		if cmd.Runtime.Attempt != 2 || cmd.Runtime.QueueWaitMs < 5000 {
			t.Fatalf("second delivery attempt=%d queue_wait_ms=%d", cmd.Runtime.Attempt, cmd.Runtime.QueueWaitMs)
		}
	}
	monSnapshot, err := repository.ReadControlMonitoring(t.Context(), tenantID, redeliverAt)
	if err != nil {
		t.Fatal(err)
	}
	if monSnapshot.ProvisionQueue.RetryCount != 2 {
		t.Fatalf("expected ProvisionQueue.RetryCount=2 after redelivery, got %d", monSnapshot.ProvisionQueue.RetryCount)
	}

	// 4. Enqueue without traceparent (only spoofed X-Request-ID) -> must store empty traceparent, never deriving from X-Request-ID.
	untracedCtx := requestcontext.WithRequestID(t.Context(), spoofedRequestID)
	owner2 := domain.Owner{TenantID: tenantID, UserID: "user-untraced-" + suffix, ExecutionProfile: "standard"}
	nodeID2 := domain.NodeID("tp-node-untraced-" + suffix)
	repository.ProjectNodes[tenantID][string(nodeID2)] = string(nodeID2)
	spec2 := monitoringRemoteSpec(tenantID, "tp-runtime-untraced-"+suffix, "tp-owner-untraced-"+suffix, string(nodeID2))
	if _, err := repository.Reserve(untracedCtx, owner2, spec2); err != nil {
		t.Fatal(err)
	}
	untracedQueued, err := repository.ListNodeCommands(t.Context(), nodeID2, 16)
	if err != nil || len(untracedQueued) != 2 {
		t.Fatalf("untracedQueued=%d err=%v", len(untracedQueued), err)
	}
	for _, cmd := range untracedQueued {
		if cmd.Traceparent != "" {
			t.Fatalf("expected empty traceparent when absent from context, got %q", cmd.Traceparent)
		}
	}

	// 5. Runtime fact outbox consumer persists traceparent & queue_wait_ms and reports to ProjectionHealth.
	workspaceID := domain.WorkspaceID("ws-tp-" + suffix)
	factOccurredAt := now.Add(-3 * time.Second)
	factCaps := &traceFactConsumerCaps{
		SQLRepository: repository,
		batch: protocol.RuntimeFactBatch{
			WorkspaceID:  protocol.WorkspaceID(workspaceID),
			LastSequence: 1,
			Facts: []protocol.RuntimeFact{{
				SourceEventID:  "evt-tp-1",
				SourceSequence: 1,
				WorkspaceID:    protocol.WorkspaceID(workspaceID),
				OccurredAt:     protocol.UnixMillis(factOccurredAt.UnixMilli()),
				Data: protocol.NewRunStatusFactData(protocol.RunStatusFact{
					RunID:    "run-tp-1",
					Previous: protocol.RunRunning,
					Current:  protocol.RunCompleted,
				}),
			}},
		},
	}
	health := controlmonitoring.NewProjectionHealth()
	factResult, err := handlers.ConsumeRuntimeFactOutboxWithObserver(tracedCtx, factCaps, health, tenantID, runtimeID, workspaceID, 10, now)
	if err != nil {
		t.Fatal(err)
	}
	if factResult.Traceparent != validTraceparent || factResult.Attempt != 1 || factResult.QueueWaitMs < 3000 {
		t.Fatalf("factResult=%+v", factResult)
	}
	if snap := health.Snapshot(); snap.LastTraceparent != validTraceparent || snap.LastQueueWaitMs < 3000 {
		t.Fatalf("projection health=%+v", snap)
	}
	projections, err := repository.ListConsoleLifecycleProjections(t.Context(), tenantID, workspaceID)
	if err != nil || len(projections) != 1 || projections[0].Traceparent != validTraceparent || projections[0].QueueWaitMs < 3000 {
		t.Fatalf("stored projections=%+v err=%v", projections, err)
	}
	notifications, err := repository.ListBusinessNotifications(t.Context(), tenantID, workspaceID)
	if err != nil || len(notifications) != 1 || notifications[0].Traceparent != validTraceparent || notifications[0].QueueWaitMs < 3000 {
		t.Fatalf("stored notifications=%+v err=%v", notifications, err)
	}

	// 6. External agent usage outbox consumer propagates derived child traceparent and tracks queue_wait_ms.
	wsRecord, err := newTestWorkspace(tenantID, workspaceID, ownerKey, now)
	if err != nil {
		t.Fatal(err)
	}
	if err := repository.CreateWorkspace(t.Context(), wsRecord); err != nil {
		t.Fatal(err)
	}
	usageCaps := &traceUsageConsumerCaps{
		SQLRepository: repository,
		batch: protocol.ExternalAgentUsageObservationBatch{
			WorkspaceID:  protocol.WorkspaceID(workspaceID),
			LastSequence: 1,
			Observations: []protocol.ExternalAgentUsageObservation{{
				ObservationID:  "ext-obs-tp-1",
				SourceSequence: 1,
				WorkspaceID:    protocol.WorkspaceID(workspaceID),
				SessionID:      "sess-tp-1",
				RunID:          "run-tp-1",
				MessageID:      "msg-tp-1",
				AgentProvider:  "codex-acp",
				ProviderModel:  "gpt-5",
				Tokens:         protocol.ExternalAgentTokenUsage{Input: 120, Output: 45},
				ObservedAt:     protocol.UnixMillis(now.Add(-4 * time.Second).UnixMilli()),
			}},
		},
	}
	usageRes, err := handlers.ConsumeExternalAgentUsageOutbox(tracedCtx, usageCaps, tenantID, runtimeID, workspaceID, 10, now)
	if err != nil {
		t.Fatal(err)
	}
	if usageRes.Traceparent != validTraceparent || usageRes.Attempt != 1 || usageRes.QueueWaitMs < 4000 {
		t.Fatalf("usageRes=%+v", usageRes)
	}
	if len(usageCaps.forwardedTraceparents) != 1 {
		t.Fatalf("expected 1 forwarded call, got %d", len(usageCaps.forwardedTraceparents))
	}
	fwdParsed, ok := domain.ParseTraceparent(usageCaps.forwardedTraceparents[0])
	if !ok || fwdParsed.TraceID != validTraceID || fwdParsed.SpanID == validParentSpan {
		t.Fatalf("forwarded traceparent=%q, want TraceID=%q with child span", usageCaps.forwardedTraceparents[0], validTraceID)
	}
}

type traceCapturingAuthority struct {
	capturedTraceparents []string
}

func (a *traceCapturingAuthority) ExpectedFencingRevision(domain.RuntimeSpec) (string, error) {
	return "fence-1", nil
}

func (a *traceCapturingAuthority) IntrospectRuntimePrincipal(context.Context, string, string, string) (domain.RuntimePrincipal, error) {
	return domain.RuntimePrincipal{}, nil
}

func (a *traceCapturingAuthority) IssueRuntimeBootstrap(ctx context.Context, _ domain.Owner, _ domain.RuntimeSpec, now time.Time) (domain.RuntimeIdentityBootstrap, error) {
	a.capturedTraceparents = append(a.capturedTraceparents, domain.TraceparentFromContext(ctx))
	return domain.RuntimeIdentityBootstrap{
		IdentityEndpoint: "https://identity.example.com/praxis/public/runtime-principals/exchange",
		BootstrapID:      "boot-1",
		BootstrapSecret:  "secret-1",
		Audience:         domain.RuntimePrincipalAudience,
		ExecutionProfile: "standard",
		ExpiresAt:        now.Add(5 * time.Minute),
	}, nil
}

type noopConnectionPublisher struct{}

func (noopConnectionPublisher) ValidateNodeConnections(domain.NodeID, []handlers.RuntimeConnection, time.Time) error {
	return nil
}
func (noopConnectionPublisher) ReplaceNodeConnections(domain.NodeID, []handlers.RuntimeConnection) {}

type noopRelayCommands struct{}

func (noopRelayCommands) RelayCommands(context.Context, domain.NodeRegistration, []domain.RuntimeConnection, time.Time) ([]domain.NodeCommand, error) {
	return nil, nil
}

type alwaysValidNodeProof struct{}

func (alwaysValidNodeProof) VerifyHeartbeatProof(domain.NodeHeartbeatRequest, domain.NodeRegistration, time.Time) bool {
	return true
}

type traceFactConsumerCaps struct {
	*SQLRepository
	batch protocol.RuntimeFactBatch
}

func (c *traceFactConsumerCaps) FetchRuntimeFacts(context.Context, time.Time, string, string, string, *uint64, uint32) (domain.RuntimeFactBatch, error) {
	return RuntimeFactBatchFromProtocol(c.batch)
}

type traceUsageConsumerCaps struct {
	*SQLRepository
	batch                 protocol.ExternalAgentUsageObservationBatch
	forwardedTraceparents []string
}

func (c *traceUsageConsumerCaps) FetchExternalAgentUsageObservations(context.Context, time.Time, string, string, string, *uint64, uint32) (domain.ExternalAgentUsageObservationBatch, error) {
	return ExternalAgentUsageBatchFromProtocol(c.batch), nil
}

func (c *traceUsageConsumerCaps) ForwardAdvisoryExternalAgentUsage(ctx context.Context, advisory domain.AdvisoryExternalAgentUsage) (domain.AdvisoryExternalAgentUsageReceipt, error) {
	c.forwardedTraceparents = append(c.forwardedTraceparents, domain.TraceparentFromContext(ctx))
	return domain.AdvisoryExternalAgentUsageReceipt{
		ObservationID: advisory.ObservationID,
		UsageSource:   domain.ExternalAgentUsageSource,
		UsageTrusted:  false,
		RecordedAt:    advisory.ObservedAt,
	}, nil
}
