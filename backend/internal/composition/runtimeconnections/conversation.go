package runtimeconnections

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	maximumRuntimeResponseBytes = 256 << 10
	maximumRuntimeRequestBytes  = 2 << 20
)

var (
	ErrConversationRevisionConflict = errors.New("conversation revision changed")
	ErrRuntimeRequestRejected       = handlers.ErrWorkspaceRuntimeRejected
)

func (registry *Registry) ExecuteWorkspaceCommand(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	command domain.RuntimeWorkspaceCommand,
) (domain.RuntimeWorkspaceCommandResult, error) {
	registry.mutex.RLock()
	resolver := registry.nativeModelResolver
	registry.mutex.RUnlock()
	request, err := runtimeWorkspaceProtocolCommand(command, resolver)
	if err != nil {
		return domain.RuntimeWorkspaceCommandResult{}, ErrRuntimeRequestRejected
	}
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return domain.RuntimeWorkspaceCommandResult{}, err
	}
	var output protocol.RuntimeWorkspaceCommandResult
	if _, err := registry.runtimeControlRequest(ctx, connection, http.MethodPost, "/praxis/v1/runtime/workspaces/command", request, http.StatusOK, &output); err != nil {
		return domain.RuntimeWorkspaceCommandResult{}, err
	}
	if output.CommandID != protocol.CommandID(command.CommandID) || output.Workspace.WorkspaceID != protocol.WorkspaceID(command.WorkspaceID) {
		registry.invalidate(connection)
		return domain.RuntimeWorkspaceCommandResult{}, ErrRuntimeConnectionUnavailable
	}
	return domain.RuntimeWorkspaceCommandResult{
		CommandID: string(output.CommandID), WorkspaceID: domain.WorkspaceID(output.Workspace.WorkspaceID),
		PolicyRevision: output.Workspace.PolicyRevision, Status: domain.RuntimeWorkspaceStatus(output.Workspace.Status),
	}, nil
}

func (registry *Registry) RuntimeActivity(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
) (domain.RuntimeActivity, error) {
	return registry.runtimeActivityRequest(ctx, now, tenantID, runtimeID, http.MethodGet, "/praxis/v1/activity")
}

func (registry *Registry) QuiesceRuntime(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
) (domain.RuntimeActivity, error) {
	return registry.runtimeActivityRequest(ctx, now, tenantID, runtimeID, http.MethodPost, "/praxis/v1/activity/quiesce")
}

func (registry *Registry) ResumeRuntime(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
) (domain.RuntimeActivity, error) {
	return registry.runtimeActivityRequest(ctx, now, tenantID, runtimeID, http.MethodPost, "/praxis/v1/activity/resume")
}

func (registry *Registry) runtimeActivityRequest(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	method string,
	path string,
) (domain.RuntimeActivity, error) {
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return domain.RuntimeActivity{}, err
	}
	var activity protocol.WorkspaceActivity
	if _, err := registry.runtimeControlRequest(ctx, connection, method, path, nil, http.StatusOK, &activity); err != nil {
		return domain.RuntimeActivity{}, err
	}
	lastActivityAt := time.UnixMilli(int64(activity.LastActivityAt)).UTC()
	if int64(activity.LastActivityAt) <= 0 || lastActivityAt.After(now.UTC().Add(5*time.Minute)) ||
		activity.ActiveRuns > 0 && activity.SafeCheckpoint != nil {
		registry.invalidate(connection)
		return domain.RuntimeActivity{}, ErrRuntimeConnectionUnavailable
	}
	var checkpoint *domain.SafeCheckpoint
	if activity.SafeCheckpoint != nil {
		createdAt := time.UnixMilli(int64(activity.SafeCheckpoint.CreatedAt)).UTC()
		if activity.SafeCheckpoint.CheckpointID == "" || len(activity.SafeCheckpoint.CheckpointID) > 512 ||
			strings.ContainsAny(activity.SafeCheckpoint.CheckpointID, "\x00\r\n\t ") || int64(activity.SafeCheckpoint.CreatedAt) <= 0 ||
			createdAt.After(now.UTC().Add(5*time.Minute)) {
			registry.invalidate(connection)
			return domain.RuntimeActivity{}, ErrRuntimeConnectionUnavailable
		}
		checkpoint = &domain.SafeCheckpoint{CheckpointID: activity.SafeCheckpoint.CheckpointID, CreatedAt: createdAt}
	}
	value := domain.RuntimeActivity{ActiveRuns: activity.ActiveRuns, LastActivityAt: lastActivityAt, SafeCheckpoint: checkpoint}
	if value.Validate() != nil {
		registry.invalidate(connection)
		return domain.RuntimeActivity{}, ErrRuntimeConnectionUnavailable
	}
	return value, nil
}

func (registry *Registry) ConversationRevision(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	workspaceID string,
	sessionID string,
) (protocol.ConversationRevision, error) {
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return protocol.ConversationRevision{}, err
	}
	path := conversationPath(workspaceID, sessionID) + "/revision"
	var output protocol.ConversationRevision
	if _, err := registry.runtimeRequest(ctx, connection, http.MethodGet, path, nil, http.StatusOK, &output); err != nil {
		return protocol.ConversationRevision{}, err
	}
	if string(output.WorkspaceID) != workspaceID || string(output.SessionID) != sessionID {
		registry.invalidate(connection)
		return protocol.ConversationRevision{}, ErrRuntimeConnectionUnavailable
	}
	return output, nil
}

func (registry *Registry) SubmitConversationPrompt(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	workspaceID string,
	sessionID string,
	input protocol.SubmitConversationPromptRequest,
) (protocol.ConversationRunAccepted, error) {
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return protocol.ConversationRunAccepted{}, err
	}
	var output protocol.ConversationRunAccepted
	if _, err := registry.runtimeRequest(ctx, connection, http.MethodPost, conversationPath(workspaceID, sessionID)+"/runs", input, http.StatusAccepted, &output); err != nil {
		return protocol.ConversationRunAccepted{}, err
	}
	if string(output.WorkspaceID) != workspaceID || string(output.SessionID) != sessionID || output.MessageID != input.MessageID {
		registry.invalidate(connection)
		return protocol.ConversationRunAccepted{}, ErrRuntimeConnectionUnavailable
	}
	return output, nil
}

func (registry *Registry) SteerConversationRun(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	workspaceID string,
	sessionID string,
	runID string,
	input protocol.SteerConversationRunRequest,
) (protocol.ConversationRunAccepted, error) {
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return protocol.ConversationRunAccepted{}, err
	}
	path := conversationPath(workspaceID, sessionID) + "/runs/" + url.PathEscape(runID) + "/steer"
	var output protocol.ConversationRunAccepted
	if _, err := registry.runtimeRequest(ctx, connection, http.MethodPost, path, input, http.StatusAccepted, &output); err != nil {
		return protocol.ConversationRunAccepted{}, err
	}
	if string(output.WorkspaceID) != workspaceID || string(output.SessionID) != sessionID || string(output.RunID) != runID || output.MessageID != input.MessageID {
		registry.invalidate(connection)
		return protocol.ConversationRunAccepted{}, ErrRuntimeConnectionUnavailable
	}
	return output, nil
}

func (registry *Registry) ResolveApproval(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	workspaceID string,
	command protocol.ResolveApprovalCommand,
) (protocol.ResolveApprovalResult, error) {
	if string(command.WorkspaceID) != workspaceID || command.ApprovalID == "" {
		return protocol.ResolveApprovalResult{}, ErrRuntimeRequestRejected
	}
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return protocol.ResolveApprovalResult{}, err
	}
	path := "/praxis/v1/workspaces/" + url.PathEscape(workspaceID) + "/approvals/" + url.PathEscape(string(command.ApprovalID)) + "/resolve"
	var output protocol.ResolveApprovalResult
	if _, err := registry.runtimeControlRequest(ctx, connection, http.MethodPost, path, command, http.StatusOK, &output); err != nil {
		return protocol.ResolveApprovalResult{}, err
	}
	return output, nil
}

func (registry *Registry) FetchRuntimeFacts(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	workspaceID string,
	afterSequence *protocol.EventSequence,
	limit uint32,
) (protocol.RuntimeFactBatch, error) {
	if workspaceID == "" || limit == 0 || limit > 1000 {
		return protocol.RuntimeFactBatch{}, ErrRuntimeRequestRejected
	}
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return protocol.RuntimeFactBatch{}, err
	}
	queryValues := url.Values{}
	queryValues.Set("limit", strconv.FormatUint(uint64(limit), 10))
	if afterSequence != nil {
		queryValues.Set("afterSequence", strconv.FormatUint(uint64(*afterSequence), 10))
	}
	path := "/praxis/v1/runtime/workspaces/" + url.PathEscape(workspaceID) + "/facts?" + queryValues.Encode()
	var output protocol.RuntimeFactBatch
	if _, err := registry.runtimeControlRequest(ctx, connection, http.MethodGet, path, nil, http.StatusOK, &output); err != nil {
		return protocol.RuntimeFactBatch{}, err
	}
	if string(output.WorkspaceID) != workspaceID {
		registry.invalidate(connection)
		return protocol.RuntimeFactBatch{}, ErrRuntimeConnectionUnavailable
	}
	return output, nil
}

func (registry *Registry) FetchExternalAgentUsageObservations(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	workspaceID string,
	afterSequence *protocol.UsageObservationSequence,
	limit uint32,
) (protocol.ExternalAgentUsageObservationBatch, error) {
	if workspaceID == "" || limit == 0 || limit > 1000 {
		return protocol.ExternalAgentUsageObservationBatch{}, ErrRuntimeRequestRejected
	}
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return protocol.ExternalAgentUsageObservationBatch{}, err
	}
	queryValues := url.Values{}
	queryValues.Set("limit", strconv.FormatUint(uint64(limit), 10))
	if afterSequence != nil {
		queryValues.Set("afterSequence", strconv.FormatUint(uint64(*afterSequence), 10))
	}
	path := "/praxis/v1/runtime/workspaces/" + url.PathEscape(workspaceID) + "/external-agent-usage?" + queryValues.Encode()
	var output protocol.ExternalAgentUsageObservationBatch
	if _, err := registry.runtimeControlRequest(ctx, connection, http.MethodGet, path, nil, http.StatusOK, &output); err != nil {
		return protocol.ExternalAgentUsageObservationBatch{}, err
	}
	if string(output.WorkspaceID) != workspaceID {
		registry.invalidate(connection)
		return protocol.ExternalAgentUsageObservationBatch{}, ErrRuntimeConnectionUnavailable
	}
	return output, nil
}

func (registry *Registry) FetchRuntimeExecutionEvidence(
	ctx context.Context,
	now time.Time,
	tenantID string,
	runtimeID string,
	workspaceID string,
	sessionID string,
	runID string,
) (domain.RuntimeExecutionEvidence, error) {
	if workspaceID == "" || sessionID == "" || runID == "" {
		return domain.RuntimeExecutionEvidence{}, ErrRuntimeRequestRejected
	}
	connection, err := registry.ResolveVerified(ctx, now, tenantID, runtimeID)
	if err != nil {
		return domain.RuntimeExecutionEvidence{}, err
	}
	path := conversationPath(workspaceID, sessionID) + "/runs/" + url.PathEscape(runID) + "/execution-evidence"
	var output domain.RuntimeExecutionEvidence
	if _, err := registry.runtimeControlRequest(ctx, connection, http.MethodGet, path, nil, http.StatusOK, &output); err != nil {
		return domain.RuntimeExecutionEvidence{}, err
	}
	if output.Validate() != nil || string(output.WorkspaceID) != workspaceID || output.SessionID != sessionID || output.RunID != runID {
		registry.invalidate(connection)
		return domain.RuntimeExecutionEvidence{}, ErrRuntimeConnectionUnavailable
	}
	return output, nil
}

func conversationPath(workspaceID, sessionID string) string {
	return "/praxis/v1/workspaces/" + url.PathEscape(workspaceID) + "/sessions/" + url.PathEscape(sessionID)
}

func (registry *Registry) runtimeRequest(
	ctx context.Context,
	connection Connection,
	method string,
	path string,
	input any,
	expectedStatus int,
	output any,
) (int, error) {
	return registry.runtimeRequestWithAuthority(ctx, connection, runtimeAccessAuthority, method, path, input, expectedStatus, output)
}

func (registry *Registry) runtimeControlRequest(
	ctx context.Context,
	connection Connection,
	method string,
	path string,
	input any,
	expectedStatus int,
	output any,
) (int, error) {
	return registry.runtimeRequestWithAuthority(ctx, connection, runtimeControlAuthority, method, path, input, expectedStatus, output)
}

type runtimeRequestAuthority uint8

const (
	runtimeAccessAuthority runtimeRequestAuthority = iota
	runtimeControlAuthority
)

func (authority runtimeRequestAuthority) credential(connection Connection) (string, string, bool) {
	switch authority {
	case runtimeAccessAuthority:
		return "X-Secret-Key", connection.AccessToken, connection.AccessToken != ""
	case runtimeControlAuthority:
		return "X-Praxis-Control-Token", connection.ControlToken, connection.ControlToken != ""
	default:
		return "", "", false
	}
}

func (registry *Registry) runtimeRequestWithAuthority(
	ctx context.Context,
	connection Connection,
	authority runtimeRequestAuthority,
	method string,
	path string,
	input any,
	expectedStatus int,
	output any,
) (int, error) {
	if ctx == nil || registry == nil || registry.policy == nil || path == "" || !strings.HasPrefix(path, "/praxis/v1/") {
		return 0, ErrRuntimeConnectionUnavailable
	}
	header, token, ok := authority.credential(connection)
	if !ok {
		return 0, ErrRuntimeConnectionUnavailable
	}
	endpoint, err := registry.validateEndpoint(connection)
	if err != nil {
		registry.invalidate(connection)
		return 0, ErrRuntimeConnectionUnavailable
	}
	var body []byte
	if input != nil {
		body, err = json.Marshal(input)
		if err != nil || len(body) == 0 || len(body) > maximumRuntimeRequestBytes {
			clear(body)
			return 0, ErrRuntimeRequestRejected
		}
		defer clear(body)
	}
	requestPath, rawQuery, _ := strings.Cut(path, "?")
	endpoint.Path = requestPath
	endpoint.RawQuery = rawQuery
	request, err := http.NewRequestWithContext(ctx, method, endpoint.String(), bytes.NewReader(body))
	if err != nil {
		return 0, ErrRuntimeConnectionUnavailable
	}
	request.Header.Set("Accept", "application/json")
	request.Header.Set(header, token)
	if input != nil {
		request.Header.Set("Content-Type", "application/json")
	}
	response, err := registry.doRuntimeRequest(connection, request)
	if err != nil {
		return 0, ErrRuntimeConnectionUnavailable
	}
	defer response.Body.Close()
	content, err := io.ReadAll(io.LimitReader(response.Body, maximumRuntimeResponseBytes+1))
	if err != nil || len(content) > maximumRuntimeResponseBytes || response.Header.Get("Content-Encoding") != "" {
		clear(content)
		return response.StatusCode, ErrRuntimeConnectionUnavailable
	}
	defer clear(content)
	mediaType, parameters, mediaErr := mime.ParseMediaType(strings.TrimSpace(response.Header.Get("Content-Type")))
	if mediaErr != nil || mediaType != "application/json" || len(parameters) != 0 || len(content) == 0 {
		return response.StatusCode, ErrRuntimeConnectionUnavailable
	}
	if response.StatusCode != expectedStatus {
		var runtimeError protocol.RuntimeErrorResponse
		if protocol.DecodeStrict(content, &runtimeError) != nil {
			return response.StatusCode, ErrRuntimeConnectionUnavailable
		}
		if response.StatusCode == http.StatusConflict && runtimeError.Code == protocol.RuntimeErrorConversationRevisionConflict && runtimeError.Retryable {
			return response.StatusCode, ErrConversationRevisionConflict
		}
		if response.StatusCode >= 400 && response.StatusCode < 500 {
			return response.StatusCode, ErrRuntimeRequestRejected
		}
		return response.StatusCode, ErrRuntimeConnectionUnavailable
	}
	if protocol.DecodeStrict(content, output) != nil {
		return response.StatusCode, ErrRuntimeConnectionUnavailable
	}
	return response.StatusCode, nil
}
