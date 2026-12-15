package runtimeconfiguration

import (
	"strings"
	"testing"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

func TestLocalDockerDriverRequiresDevelopmentMode(t *testing.T) {
	idle := uint32(900)
	base := Config{
		Driver:       domain.DriverLocalDocker,
		RuntimeImage: protocol.OCIImage{Reference: "registry.example/praxis-code", Digest: "sha256:" + strings.Repeat("a", 64)},
		RuntimeProfiles: []protocol.RuntimeProfile{{
			ExecutionProfile:   "standard",
			Resources:          protocol.RuntimeResources{CPUMillis: 2000, MemoryBytes: 2 << 30, VolumeBytes: 20 << 30, PIDsLimit: 512},
			IdleTimeoutSeconds: &idle,
		}},
		CodingAgents:            []CodingAgentPolicy{{Provider: "codex", Modes: []protocol.CodingAgentMode{protocol.CodingAgentApprove}}},
		SecurityProfileRevision: "runtime-security-v1",
		NetworkPolicyRevision:   "runtime-network-v1",
		GitBrokerOrigin:         "https://git.example.test",
	}
	production := base
	if production.initialize() == nil {
		t.Fatal("Local Docker Driver was accepted outside development mode")
	}
	development := base
	development.development = true
	if err := development.initialize(); err != nil {
		t.Fatalf("development Local Docker Driver was rejected: %v", err)
	}
}

func TestModelGatewayNativeRouteResolution(t *testing.T) {
	idle := uint32(900)
	cfg := Config{
		Driver:       domain.DriverRemoteDocker,
		RuntimeImage: protocol.OCIImage{Reference: "registry.example/praxis-code", Digest: "sha256:" + strings.Repeat("b", 64)},
		RuntimeProfiles: []protocol.RuntimeProfile{{
			ExecutionProfile:   "standard",
			Resources:          protocol.RuntimeResources{CPUMillis: 2000, MemoryBytes: 2 << 30, VolumeBytes: 20 << 30, PIDsLimit: 512},
			IdleTimeoutSeconds: &idle,
		}},
		CodingAgents: []CodingAgentPolicy{
			{Provider: "codex-acp", Modes: []protocol.CodingAgentMode{protocol.CodingAgentApprove}},
			{Provider: "praxis-llm-gateway", Modes: []protocol.CodingAgentMode{protocol.CodingAgentApprove}},
		},
		ModelGateway: &ModelGatewayPolicy{
			Origin: "http://praxis-model:31940",
			Routes: []ModelGatewayRoutePolicy{{
				RouteKey:           "enterprise-default",
				RouteRevision:      "rev-1",
				InvocationProtocol: protocol.RuntimeModelOpenAIChatCompletions,
				Capabilities:       []protocol.RuntimeModelCapability{protocol.RuntimeModelToolCalling},
			}},
		},
		SecurityProfileRevision: "runtime-security-v1",
		NetworkPolicyRevision:   "runtime-network-v1",
		GitBrokerOrigin:         "http://praxis-git-broker:31950",
		development:             true,
	}
	if err := cfg.initialize(); err != nil {
		t.Fatalf("failed to initialize config with modelGateway: %v", err)
	}
	route, ok := cfg.NativeModelRoute("", protocol.CodingAgentApprove)
	if !ok || route.RouteKey != "enterprise-default" || route.GatewayOrigin != "http://praxis-model:31940" {
		t.Fatalf("unexpected default native model route: ok=%v route=%+v", ok, route)
	}
	if _, ok := cfg.NativeModelRoute("unknown-route", protocol.CodingAgentApprove); ok {
		t.Fatal("unknown model route should be rejected")
	}
}
