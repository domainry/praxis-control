package usageclient

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	externalAgentObservationPath = "/api/usage-service/v1/external-agent-observations"
	maximumResponseBytes         = 64 << 10
	defaultTimeout               = 15 * time.Second
)

var (
	ErrUsageClientUnavailable = errors.New("praxis-llm-usage advisory observation service is unavailable")
	ErrUsageClientRejected    = errors.New("praxis-llm-usage rejected advisory observation")
)

type ServiceTokenProvider func(ctx context.Context, tenantID string) (string, error)

type Client struct {
	baseURL       *url.URL
	tokenProvider ServiceTokenProvider
	httpClient    *http.Client
}

func New(rawBaseURL string, tokenProvider ServiceTokenProvider, httpClient *http.Client) (*Client, error) {
	parsed, err := url.Parse(strings.TrimSpace(rawBaseURL))
	if err != nil || parsed.Scheme != "http" && parsed.Scheme != "https" || parsed.Host == "" || parsed.RawQuery != "" || parsed.Fragment != "" || tokenProvider == nil {
		return nil, domain.ErrInvalid
	}
	if httpClient == nil {
		httpClient = &http.Client{Timeout: defaultTimeout}
	}
	return &Client{
		baseURL:       parsed,
		tokenProvider: tokenProvider,
		httpClient:    httpClient,
	}, nil
}

type tokenUsageBody struct {
	Input      int64 `json:"input"`
	Output     int64 `json:"output"`
	CacheRead  int64 `json:"cache_read"`
	CacheWrite int64 `json:"cache_write"`
}

type externalAgentObservationBody struct {
	ObservationID       string         `json:"observation_id"`
	UserID              string         `json:"user_id"`
	RuntimeID           string         `json:"runtime_id"`
	WorkspaceID         string         `json:"workspace_id"`
	SessionID           string         `json:"session_id"`
	RunID               string         `json:"run_id"`
	MessageID           string         `json:"message_id"`
	AgentProvider       string         `json:"agent_provider"`
	ProviderModel       string         `json:"provider_model"`
	Tokens              tokenUsageBody `json:"tokens"`
	SourceEventSequence int64          `json:"source_event_sequence"`
	ObservedAt          time.Time      `json:"observed_at"`
}

type externalAgentObservationResponse struct {
	ObservationID string    `json:"observation_id"`
	UsageSource   string    `json:"usage_source"`
	UsageTrusted  bool      `json:"usage_trusted"`
	Replayed      bool      `json:"replayed"`
	RecordedAt    time.Time `json:"recorded_at"`
}

func (client *Client) ForwardAdvisoryExternalAgentUsage(
	ctx context.Context,
	advisory domain.AdvisoryExternalAgentUsage,
) (domain.AdvisoryExternalAgentUsageReceipt, error) {
	if client == nil || ctx == nil || advisory.Validate(time.Time{}) != nil {
		return domain.AdvisoryExternalAgentUsageReceipt{}, domain.ErrInvalid
	}
	token, err := client.tokenProvider(ctx, advisory.TenantID)
	if err != nil || strings.TrimSpace(token) == "" || strings.ContainsAny(token, "\r\n") {
		return domain.AdvisoryExternalAgentUsageReceipt{}, ErrUsageClientUnavailable
	}

	payload := externalAgentObservationBody{
		ObservationID: advisory.ObservationID,
		UserID:        advisory.UserID,
		RuntimeID:     string(advisory.RuntimeID),
		WorkspaceID:   string(advisory.WorkspaceID),
		SessionID:     advisory.SessionID,
		RunID:         advisory.RunID,
		MessageID:     advisory.MessageID,
		AgentProvider: advisory.AgentProvider,
		ProviderModel: advisory.ProviderModel,
		Tokens: tokenUsageBody{
			Input:      advisory.Tokens.Input,
			Output:     advisory.Tokens.Output,
			CacheRead:  advisory.Tokens.CacheRead,
			CacheWrite: advisory.Tokens.CacheWrite,
		},
		SourceEventSequence: int64(advisory.SourceEventSequence),
		ObservedAt:          advisory.ObservedAt.UTC(),
	}
	body, err := json.Marshal(payload)
	if err != nil {
		return domain.AdvisoryExternalAgentUsageReceipt{}, ErrUsageClientRejected
	}
	defer clear(body)

	endpoint := *client.baseURL
	endpoint.Path = strings.TrimRight(client.baseURL.Path, "/") + externalAgentObservationPath
	request, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint.String(), bytes.NewReader(body))
	if err != nil {
		return domain.AdvisoryExternalAgentUsageReceipt{}, ErrUsageClientUnavailable
	}
	request.Header.Set("Authorization", "Bearer "+token)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Accept", "application/json")

	response, err := client.httpClient.Do(request)
	if err != nil {
		return domain.AdvisoryExternalAgentUsageReceipt{}, ErrUsageClientUnavailable
	}
	defer response.Body.Close()
	content, err := io.ReadAll(io.LimitReader(response.Body, maximumResponseBytes+1))
	if err != nil || len(content) == 0 || len(content) > maximumResponseBytes {
		clear(content)
		return domain.AdvisoryExternalAgentUsageReceipt{}, ErrUsageClientUnavailable
	}
	defer clear(content)

	if response.StatusCode != http.StatusOK {
		if response.StatusCode == http.StatusConflict {
			return domain.AdvisoryExternalAgentUsageReceipt{}, domain.ErrConflict
		}
		if response.StatusCode >= 400 && response.StatusCode < 500 {
			return domain.AdvisoryExternalAgentUsageReceipt{}, ErrUsageClientRejected
		}
		return domain.AdvisoryExternalAgentUsageReceipt{}, ErrUsageClientUnavailable
	}

	var decoded externalAgentObservationResponse
	if protocol.DecodeStrict(content, &decoded) != nil {
		return domain.AdvisoryExternalAgentUsageReceipt{}, ErrUsageClientUnavailable
	}
	receipt := domain.AdvisoryExternalAgentUsageReceipt{
		ObservationID: decoded.ObservationID,
		UsageSource:   decoded.UsageSource,
		UsageTrusted:  decoded.UsageTrusted,
		LedgerDebited: false,
		Replayed:      decoded.Replayed,
		RecordedAt:    decoded.RecordedAt.UTC(),
	}
	if receipt.Validate() != nil || receipt.ObservationID != advisory.ObservationID {
		return domain.AdvisoryExternalAgentUsageReceipt{}, domain.ErrObservationDrift
	}
	return receipt, nil
}
