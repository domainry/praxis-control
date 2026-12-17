package runtimecontrol

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	NodeBasePath                       = "/v1/nodes"
	nodeRegisterPath                   = NodeBasePath + "/register"
	nodeHeartbeatPath                  = NodeBasePath + "/heartbeat"
	maximumNodeRequestBytes      int64 = 4 << 20
	nodeHeartbeatIntervalSeconds       = uint32(2)
)

type nodeHandler struct {
	application   NodeApplication
	commandSigner NodeCommandResponseSigner
	clock         Clock
}

type NodeApplication interface {
	ReportMemberLimit(context.Context, domain.MemberLimitReport, time.Time) error
	ReportVolumePressure(context.Context, domain.VolumePressureReport, time.Time) error
	RegisterNode(context.Context, domain.NodeRegistrationRequest, time.Time) error
	ProcessNodeHeartbeat(context.Context, domain.NodeHeartbeatRequest, time.Time) (domain.NodeHeartbeatResult, error)
}

func (f NodeApplicationFunctions) ReportVolumePressure(ctx context.Context, report domain.VolumePressureReport, now time.Time) error {
	if f.Pressure == nil {
		return domain.ErrInvalid
	}
	return f.Pressure(ctx, report, now)
}

func (f NodeApplicationFunctions) ReportMemberLimit(ctx context.Context, report domain.MemberLimitReport, now time.Time) error {
	if f.Limit == nil {
		return domain.ErrInvalid
	}
	return f.Limit(ctx, report, now)
}

type NodeApplicationFunctions struct {
	Limit     func(context.Context, domain.MemberLimitReport, time.Time) error
	Pressure  func(context.Context, domain.VolumePressureReport, time.Time) error
	Register  func(context.Context, domain.NodeRegistrationRequest, time.Time) error
	Heartbeat func(context.Context, domain.NodeHeartbeatRequest, time.Time) (domain.NodeHeartbeatResult, error)
}

func (functions NodeApplicationFunctions) RegisterNode(ctx context.Context, request domain.NodeRegistrationRequest, now time.Time) error {
	return functions.Register(ctx, request, now)
}

func (functions NodeApplicationFunctions) ProcessNodeHeartbeat(ctx context.Context, request domain.NodeHeartbeatRequest, now time.Time) (domain.NodeHeartbeatResult, error) {
	return functions.Heartbeat(ctx, request, now)
}

type NodeCommandResponseSigner interface {
	SignNodeResponse(protocol.NodeID, *protocol.NodeHeartbeatResponse, time.Time) error
}

func NewNodeHandler(
	application NodeApplication,
	commandSigner NodeCommandResponseSigner,
	clock Clock,
) (http.Handler, error) {
	if application == nil || commandSigner == nil {
		return nil, errors.New("Control Node dependencies are required")
	}
	if clock == nil {
		clock = systemClock{}
	}
	return &nodeHandler{application: application, commandSigner: commandSigner, clock: clock}, nil
}

func (handler *nodeHandler) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setSecurityHeaders(response.Header())
	if !validNodeRequestShape(request) {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	switch request.URL.Path {
	case nodeRegisterPath:
		handler.register(response, request)
	case NodeBasePath + "/member-limit":
		var report domain.MemberLimitReport
		request.Body = http.MaxBytesReader(response, request.Body, 4096)
		if decodeNodeRequest(request, &report) != nil {
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		if err := handler.application.ReportMemberLimit(request.Context(), report, handler.clock.Now().UTC()); err != nil {
			writeNodeError(response, err)
			return
		}
		writeJSON(response, http.StatusOK, map[string]any{"eventId": report.Event.EventID, "sequence": report.Event.Sequence})
	case NodeBasePath + "/volume-pressure":
		var report domain.VolumePressureReport
		if request.ContentLength > 4096 || decodeNodeRequest(request, &report) != nil {
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		if err := handler.application.ReportVolumePressure(request.Context(), report, handler.clock.Now().UTC()); err != nil {
			writeNodeError(response, err)
			return
		}
		writeJSON(response, http.StatusOK, map[string]any{"eventId": report.Event.EventID, "sequence": report.Event.Sequence})
	case nodeHeartbeatPath:
		handler.heartbeat(response, request)
	default:
		writeError(response, http.StatusNotFound, "not_found")
	}
}

func (handler *nodeHandler) register(response http.ResponseWriter, request *http.Request) {
	var input protocol.RegisterNodeRequest
	if err := decodeNodeRequest(request, &input); err != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	now := handler.clock.Now().UTC()
	registration, err := nodeRegistrationRequest(input)
	if err != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := handler.application.RegisterNode(request.Context(), registration, now); err != nil {
		slog.Warn("node request rejected", "error", err)
		writeNodeError(response, err)
		return
	}
	writeJSON(response, http.StatusOK, protocol.RegisterNodeResponse{
		NodeID: input.NodeID, HeartbeatIntervalSeconds: nodeHeartbeatIntervalSeconds,
		AcceptedProtocolVersion: protocol.CurrentProtocolVersion(), RegisteredAt: protocol.UnixMillis(now.UnixMilli()),
	})
}

func (handler *nodeHandler) heartbeat(response http.ResponseWriter, request *http.Request) {
	var input protocol.NodeHeartbeatRequest
	if err := decodeNodeRequest(request, &input); err != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	now := handler.clock.Now().UTC()
	heartbeat, err := nodeHeartbeatRequest(input)
	if err != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	result, err := handler.application.ProcessNodeHeartbeat(request.Context(), heartbeat, now)
	if err != nil {
		slog.Warn("node request rejected", "error", err)
		writeNodeError(response, err)
		return
	}
	output, err := nodeHeartbeatResponse(result)
	if err != nil || handler.commandSigner.SignNodeResponse(input.NodeID, &output, now) != nil {
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
		return
	}
	writeJSON(response, http.StatusOK, output)
}

func nodeRegistrationRequest(input protocol.RegisterNodeRequest) (domain.NodeRegistrationRequest, error) {
	if input.Authentication == nil {
		return domain.NodeRegistrationRequest{}, domain.ErrInvalid
	}
	authenticationPayload, err := protocol.RegisterNodeSigningPayload(input, input.Authentication.IssuedAt)
	if err != nil {
		return domain.NodeRegistrationRequest{}, domain.ErrInvalid
	}
	drivers := make([]string, len(input.Capabilities.RuntimeDrivers))
	for index, driver := range input.Capabilities.RuntimeDrivers {
		drivers[index] = string(driver)
	}
	value := domain.NodeRegistrationRequest{
		NodeID: domain.NodeID(input.NodeID), DisplayName: input.DisplayName, PublicKey: input.PublicKey,
		Placement: domain.NodePlacement{
			Kind: input.Placement.Kind, RequiresUserSession: input.Placement.RequiresUserSession, Provider: input.Placement.Provider,
			Region: input.Placement.Region, AvailabilityZone: input.Placement.AvailabilityZone, SiteID: input.Placement.SiteID,
			NetworkZone: input.Placement.NetworkZone, AirGapped: input.Placement.AirGapped,
		},
		Capabilities: domain.NodeCapabilities{
			OperatingSystem: string(input.Capabilities.OperatingSystem), Architecture: string(input.Capabilities.Architecture), RuntimeDrivers: drivers,
			Resources: domain.NodeResources{
				CPUTotalMillis: input.Capabilities.Resources.CPUTotalMillis, CPUAvailableMillis: input.Capabilities.Resources.CPUAvailableMillis,
				MemoryTotalBytes: input.Capabilities.Resources.MemoryTotalBytes, MemoryAvailableBytes: input.Capabilities.Resources.MemoryAvailableBytes,
				DiskTotalBytes: input.Capabilities.Resources.DiskTotalBytes, DiskAvailableBytes: input.Capabilities.Resources.DiskAvailableBytes,
			},
			MaxActiveRuntimes: input.Capabilities.MaxActiveRuntimes, SupportsPersistentVolumes: input.Capabilities.SupportsPersistentVolumes,
			SupportsSnapshots: input.Capabilities.SupportsSnapshots, SupportsMigrationSource: input.Capabilities.SupportsMigrationSource,
			SupportsMigrationTarget: input.Capabilities.SupportsMigrationTarget, SupportsDirectConnection: input.Capabilities.SupportsDirectConnection,
			SupportsEncryptedRelay: input.Capabilities.SupportsEncryptedRelay, Labels: input.Capabilities.Labels,
		},
		ProtocolVersion: domain.ProtocolVersion{Major: input.ProtocolVersion.Major, Minor: input.ProtocolVersion.Minor, Patch: input.ProtocolVersion.Patch},
		Authentication: &domain.NodeProof{
			IssuedAt: time.UnixMilli(int64(input.Authentication.IssuedAt)).UTC(), Value: input.Authentication.Signature, Payload: authenticationPayload,
		},
	}
	if input.Enrollment != nil {
		payload, payloadErr := protocol.RegisterNodeEnrollmentPayload(input, input.Enrollment.IssuedAt)
		if payloadErr != nil {
			return domain.NodeRegistrationRequest{}, domain.ErrInvalid
		}
		value.Enrollment = &domain.NodeProof{
			IssuedAt: time.UnixMilli(int64(input.Enrollment.IssuedAt)).UTC(), Value: input.Enrollment.MAC, Payload: payload,
		}
	}
	descriptor := input
	descriptor.Authentication = nil
	descriptor.Enrollment = nil
	value.DescriptorJSON, err = json.Marshal(descriptor)
	if err != nil || value.Validate() != nil {
		return domain.NodeRegistrationRequest{}, domain.ErrInvalid
	}
	return value, nil
}

func validNodeRequestShape(request *http.Request) bool {
	return request != nil && request.Method == http.MethodPost && request.URL != nil && request.URL.RawQuery == "" && request.URL.Fragment == "" &&
		request.ContentLength > 0 && request.ContentLength <= maximumNodeRequestBytes && len(request.TransferEncoding) == 0 &&
		len(request.Header.Values("Content-Type")) == 1 && strings.EqualFold(strings.TrimSpace(request.Header.Get("Content-Type")), "application/json") &&
		len(request.Header.Values("Content-Encoding")) == 0 && len(request.Header.Values("Authorization")) == 0 &&
		len(request.Header.Values("Cookie")) == 0 && len(request.Header.Values("Origin")) == 0
}

func decodeNodeRequest(request *http.Request, target any) error {
	body, err := io.ReadAll(io.LimitReader(request.Body, maximumNodeRequestBytes+1))
	defer clear(body)
	if err != nil || int64(len(body)) != request.ContentLength || int64(len(body)) > maximumNodeRequestBytes {
		return domain.ErrInvalid
	}
	return protocol.DecodeStrict(body, target)
}

func writeNodeError(response http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, domain.ErrNodeAuthentication), errors.Is(err, domain.ErrNodeNotFound), errors.Is(err, domain.ErrPrincipalRejected):
		writeError(response, http.StatusUnauthorized, "node_authentication_failed")
	case errors.Is(err, domain.ErrInvalid):
		writeError(response, http.StatusBadRequest, "invalid_request")
	case errors.Is(err, domain.ErrObservationDrift):
		writeError(response, http.StatusConflict, "node_state_rejected")
	default:
		writeError(response, http.StatusServiceUnavailable, "control_unavailable")
	}
}
