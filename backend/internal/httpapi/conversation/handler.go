package conversation

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"mime"
	"net/http"
	"strconv"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttp "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	BasePath                     = "/api/code/v1"
	maximumRequestBodyBytes      = 2 << 20
	maximumRevisionRetryAttempts = 3
)

var (
	ErrConversationRuntimeNotFound  = errors.New("conversation Runtime was not found")
	ErrConversationRevisionConflict = errors.New("conversation revision conflicts with the request")
	ErrRuntimeRequestRejected       = errors.New("runtime request was rejected")
	ErrMessageRejected              = errors.New("conversation message was rejected")
)

type runtimeResolver interface {
	ResolveConversationRuntime(context.Context, string, string, domain.WorkspaceID) (domain.ConversationRuntime, error)
}

type runtimePort interface {
	ConversationRevision(context.Context, time.Time, string, string, string, string) (protocol.ConversationRevision, error)
	SubmitConversationPrompt(context.Context, time.Time, string, string, string, string, protocol.SubmitConversationPromptRequest) (protocol.ConversationRunAccepted, error)
	SteerConversationRun(context.Context, time.Time, string, string, string, string, string, protocol.SteerConversationRunRequest) (protocol.ConversationRunAccepted, error)
}

type guardPort interface {
	Evaluate(context.Context, string, string, GuardEvaluateRequest) (GuardEvaluateResponse, error)
	Consume(context.Context, string, string, string) error
}

type GuardEvaluateRequest struct {
	IdempotencyKey       string
	WorkspaceID          string
	SessionID            string
	ConversationRevision string
	MessageID            string
	MessageUse           string
	RunID                string
	Content              string
	Attachments          []GuardAttachment
}

type GuardEvaluateResponse struct{ AdmissionToken string }

type relayPort interface {
	IssueSessionDirectory(context.Context, time.Time, string, string, []domain.WorkspaceID, domain.RuntimeID, string) (protocol.WorkspaceConnection, []protocol.WorkspaceAccess, error)
	IssueWorkspaceConnection(context.Context, time.Time, string, string, domain.WorkspaceID, domain.RuntimeID, string) (protocol.WorkspaceConnection, error)
}

type sessionLocatorPort interface {
	ObserveSessionLocator(context.Context, domain.SessionLocatorObservation) error
}

type Clock interface{ Now() time.Time }

type Config struct {
	Clock         Clock
	PublishGitHub Publisher
}

type handler struct {
	publish        Publisher
	mux            *http.ServeMux
	authentication *identityhttp.Middleware
	resolver       runtimeResolver
	runtimes       runtimePort
	guard          guardPort
	relay          relayPort
	sessions       sessionLocatorPort
	clock          Clock
}

func NewHandler(config Config, authenticator identitysdk.PrincipalAuthenticator, resolver runtimeResolver, runtimes runtimePort, guard guardPort, relay relayPort, sessions sessionLocatorPort) (http.Handler, error) {
	if authenticator == nil || resolver == nil || runtimes == nil || guard == nil || relay == nil || sessions == nil {
		return nil, errors.New("Enterprise conversation adapter dependencies are required")
	}
	authentication, err := identityhttp.New(authenticator)
	if err != nil {
		return nil, err
	}
	clock := config.Clock
	if clock == nil {
		clock = systemClock{}
	}
	value := &handler{publish: config.PublishGitHub, mux: http.NewServeMux(), authentication: authentication, resolver: resolver, runtimes: runtimes, guard: guard, relay: relay, sessions: sessions, clock: clock}
	value.register("POST "+BasePath+"/workspaces/session-directory", http.HandlerFunc(value.sessionDirectory))
	value.register("POST "+BasePath+"/workspaces/{workspace_id}/connection", http.HandlerFunc(value.workspaceConnection))
	value.register("POST "+BasePath+"/workspaces/{workspace_id}/sessions/{session_id}/runs", http.HandlerFunc(value.prompt))
	value.register("POST "+BasePath+"/workspaces/{workspace_id}/sessions/{session_id}/runs/{run_id}/steer", http.HandlerFunc(value.steer))
	value.register("POST "+BasePath+"/workspaces/{workspace_id}/sessions/{session_id}/runs/{run_id}/github-publication", http.HandlerFunc(value.publication))
	value.mux.HandleFunc("/", func(response http.ResponseWriter, _ *http.Request) {
		writeError(response, http.StatusNotFound, "not_found", false)
	})
	return value, nil
}

type workspaceConnectionRequest struct {
	ProofKeyThumbprint string `json:"proofKeyThumbprint"`
}

func (handler *handler) workspaceConnection(response http.ResponseWriter, request *http.Request) {
	var input workspaceConnectionRequest
	if decodeRequest(response, request, &input) != nil || !validProofKeyThumbprint(input.ProofKeyThumbprint) {
		writeError(response, http.StatusBadRequest, "invalid_request", false)
		return
	}
	identity, ok := identitysdk.RequestIdentityFromContext(request.Context())
	workspaceID := request.PathValue("workspace_id")
	if !ok || !validIdentifier(identity.Principal.TenantID) || !validIdentifier(identity.Principal.UserID) || !validIdentifier(workspaceID) {
		writeError(response, http.StatusBadRequest, "invalid_request", false)
		return
	}
	resolved, err := handler.resolver.ResolveConversationRuntime(
		request.Context(), identity.Principal.TenantID, identity.Principal.UserID, domain.WorkspaceID(workspaceID),
	)
	if err != nil {
		handler.writeWorkspaceConnectionResult(response, protocol.WorkspaceConnection{}, err)
		return
	}
	connection, err := handler.relay.IssueWorkspaceConnection(
		request.Context(), handler.clock.Now().UTC(), identity.Principal.TenantID, identity.Principal.UserID,
		resolved.WorkspaceID, resolved.RuntimeID, input.ProofKeyThumbprint,
	)
	handler.writeWorkspaceConnectionResult(response, connection, err)
}

func (handler *handler) writeWorkspaceConnectionResult(response http.ResponseWriter, connection protocol.WorkspaceConnection, err error) {
	switch {
	case err == nil:
		writeJSON(response, http.StatusOK, connection)
	case errors.Is(err, ErrConversationRuntimeNotFound):
		writeError(response, http.StatusNotFound, "workspace_not_found", false)
	case errors.Is(err, domain.ErrInvalid):
		writeError(response, http.StatusBadRequest, "invalid_request", false)
	default:
		writeError(response, http.StatusServiceUnavailable, "connection_unavailable", true)
	}
}

func (handler *handler) register(pattern string, endpoint http.Handler) {
	endpoint = handler.authentication.RequirePasswordChanged(endpoint)
	endpoint = handler.authentication.Authenticate(endpoint)
	endpoint = enforceRequestShape(endpoint)
	handler.mux.Handle(pattern, endpoint)
}

func (handler *handler) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setSecurityHeaders(response.Header())
	handler.mux.ServeHTTP(response, request)
}

type promptRequest struct {
	MessageID string                              `json:"messageId"`
	Content   []protocol.ConversationContentBlock `json:"content"`
}

func (handler *handler) prompt(response http.ResponseWriter, request *http.Request) {
	var input promptRequest
	if decodeRequest(response, request, &input) != nil || !validIdentifier(input.MessageID) {
		writeError(response, http.StatusBadRequest, "invalid_request", false)
		return
	}
	accepted, err := handler.admitAndPrompt(request.Context(), request, input)
	handler.writeConversationResult(response, accepted, err)
}

type steerRequest struct {
	MessageID     string                              `json:"messageId"`
	ExpectedRunID protocol.RunID                      `json:"expectedRunId"`
	Content       []protocol.ConversationContentBlock `json:"content"`
}

func (handler *handler) steer(response http.ResponseWriter, request *http.Request) {
	var input steerRequest
	if decodeRequest(response, request, &input) != nil || !validIdentifier(input.MessageID) || !validIdentifier(string(input.ExpectedRunID)) || string(input.ExpectedRunID) != request.PathValue("run_id") {
		writeError(response, http.StatusBadRequest, "invalid_request", false)
		return
	}
	accepted, err := handler.admitAndSteer(request.Context(), request, input)
	handler.writeConversationResult(response, accepted, err)
}

type conversationContext struct {
	TenantID     string
	UserID       string
	SubjectToken string
	WorkspaceID  string
	SessionID    string
	RuntimeID    string
}

func (handler *handler) resolveContext(ctx context.Context, request *http.Request) (conversationContext, error) {
	identity, ok := identitysdk.RequestIdentityFromContext(ctx)
	workspaceID, sessionID := request.PathValue("workspace_id"), request.PathValue("session_id")
	if !ok || !validBearer(identity.AccessToken) || !validIdentifier(identity.Principal.TenantID) || !validIdentifier(identity.Principal.UserID) ||
		!validIdentifier(workspaceID) || !validIdentifier(sessionID) {
		return conversationContext{}, domain.ErrInvalid
	}
	resolved, err := handler.resolver.ResolveConversationRuntime(ctx, identity.Principal.TenantID, identity.Principal.UserID, domain.WorkspaceID(workspaceID))
	if err != nil {
		return conversationContext{}, err
	}
	return conversationContext{
		TenantID: identity.Principal.TenantID, UserID: identity.Principal.UserID, SubjectToken: identity.AccessToken, WorkspaceID: workspaceID,
		SessionID: sessionID, RuntimeID: string(resolved.RuntimeID),
	}, nil
}

func (handler *handler) admitAndPrompt(ctx context.Context, request *http.Request, input promptRequest) (protocol.ConversationRunAccepted, error) {
	resolved, err := handler.resolveContext(ctx, request)
	if err != nil {
		return protocol.ConversationRunAccepted{}, err
	}
	canonical, err := canonicalize(input.Content)
	if err != nil {
		return protocol.ConversationRunAccepted{}, domain.ErrInvalid
	}
	runID := stableRunID(resolved.WorkspaceID, resolved.SessionID, input.MessageID)
	return handler.admit(ctx, resolved, input.MessageID, "prompt", runID, canonical, func(artifact string) (protocol.ConversationRunAccepted, error) {
		return handler.runtimes.SubmitConversationPrompt(ctx, handler.clock.Now().UTC(), resolved.TenantID, resolved.RuntimeID, resolved.WorkspaceID, resolved.SessionID, protocol.SubmitConversationPromptRequest{
			MessageID: input.MessageID, AdmissionArtifact: &artifact, Content: input.Content,
		})
	})
}

func (handler *handler) admitAndSteer(ctx context.Context, request *http.Request, input steerRequest) (protocol.ConversationRunAccepted, error) {
	resolved, err := handler.resolveContext(ctx, request)
	if err != nil {
		return protocol.ConversationRunAccepted{}, err
	}
	canonical, err := canonicalize(input.Content)
	if err != nil {
		return protocol.ConversationRunAccepted{}, domain.ErrInvalid
	}
	runID := string(input.ExpectedRunID)
	return handler.admit(ctx, resolved, input.MessageID, "steer", runID, canonical, func(artifact string) (protocol.ConversationRunAccepted, error) {
		return handler.runtimes.SteerConversationRun(ctx, handler.clock.Now().UTC(), resolved.TenantID, resolved.RuntimeID, resolved.WorkspaceID, resolved.SessionID, runID, protocol.SteerConversationRunRequest{
			MessageID: input.MessageID, AdmissionArtifact: &artifact, ExpectedRunID: input.ExpectedRunID, Content: input.Content,
		})
	})
}

func (handler *handler) admit(
	ctx context.Context,
	resolved conversationContext,
	messageID string,
	messageUse string,
	runID string,
	canonical canonicalMessage,
	submit func(string) (protocol.ConversationRunAccepted, error),
) (protocol.ConversationRunAccepted, error) {
	for attempt := 0; attempt < maximumRevisionRetryAttempts; attempt++ {
		revision, err := handler.runtimes.ConversationRevision(ctx, handler.clock.Now().UTC(), resolved.TenantID, resolved.RuntimeID, resolved.WorkspaceID, resolved.SessionID)
		if err != nil {
			return protocol.ConversationRunAccepted{}, err
		}
		revisionValue := strconv.FormatUint(uint64(revision.EventSequence), 10)
		binding := []string{resolved.TenantID, resolved.WorkspaceID, resolved.SessionID, revisionValue, messageID, messageUse, runID}
		evaluated, err := handler.guard.Evaluate(ctx, resolved.TenantID, resolved.SubjectToken, GuardEvaluateRequest{
			IdempotencyKey: stableID("guard-evaluation-v1", binding...), WorkspaceID: resolved.WorkspaceID, SessionID: resolved.SessionID,
			ConversationRevision: revisionValue, MessageID: messageID, MessageUse: messageUse, RunID: runID,
			Content: canonical.Content, Attachments: canonical.Attachments,
		})
		if err != nil {
			return protocol.ConversationRunAccepted{}, err
		}
		artifact := evaluated.AdmissionToken
		evaluated.AdmissionToken = ""
		consumptionID := stableID("guard-consumption-v1", binding...)
		if err := handler.guard.Consume(ctx, resolved.TenantID, artifact, consumptionID); err != nil {
			artifact = ""
			return protocol.ConversationRunAccepted{}, err
		}
		accepted, err := submit(artifact)
		artifact = ""
		if errors.Is(err, ErrConversationRevisionConflict) {
			continue
		}
		if err == nil {
			observation := domain.SessionLocatorObservation{
				TenantID: resolved.TenantID, UserID: resolved.UserID, WorkspaceID: domain.WorkspaceID(resolved.WorkspaceID),
				SessionID: resolved.SessionID, ObservedAt: handler.clock.Now().UTC(),
			}
			if observeErr := handler.sessions.ObserveSessionLocator(ctx, observation); observeErr != nil {
				slog.Error("session locator observation failed", "error_class", "storage_unavailable")
			}
		}
		return accepted, err
	}
	return protocol.ConversationRunAccepted{}, ErrConversationRevisionConflict
}

func stableRunID(workspaceID, sessionID, messageID string) string {
	digest := sha256.Sum256([]byte("runtime-run-v1\n" + workspaceID + "\n" + sessionID + "\n" + messageID))
	return "run_" + hex.EncodeToString(digest[:])[:32]
}

func stableID(domain string, parts ...string) string {
	hash := sha256.New()
	_, _ = hash.Write([]byte(domain))
	for _, part := range parts {
		_, _ = hash.Write([]byte{'\n'})
		_, _ = hash.Write([]byte(part))
	}
	return "id_" + hex.EncodeToString(hash.Sum(nil))
}

func enforceRequestShape(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		mediaType, parameters, mediaErr := mime.ParseMediaType(strings.TrimSpace(request.Header.Get("Content-Type")))
		if request.Method != http.MethodPost || request.ContentLength > maximumRequestBodyBytes || len(request.TransferEncoding) != 0 ||
			mediaErr != nil || mediaType != "application/json" || len(parameters) != 0 || len(request.Header.Values("Content-Type")) != 1 ||
			len(request.Header.Values("Content-Encoding")) != 0 || len(request.Header.Values("Authorization")) != 1 || len(request.Header.Values("Cookie")) != 0 || request.URL.RawQuery != "" {
			writeError(response, http.StatusBadRequest, "invalid_request", false)
			return
		}
		if _, ok := identityhttp.BearerToken(request); !ok {
			writeError(response, http.StatusUnauthorized, "unauthorized", false)
			return
		}
		for _, header := range []string{"X-Tenant-ID", "X-Domainry-Tenant-ID", "X-Praxis-Tenant-ID", "X-User-ID", "X-Domainry-User-ID", "X-Principal-ID", "X-Praxis-Subject-Token", "DPoP"} {
			if len(request.Header.Values(header)) != 0 {
				writeError(response, http.StatusBadRequest, "identity_header_forbidden", false)
				return
			}
		}
		next.ServeHTTP(response, request)
	})
}

func decodeRequest(response http.ResponseWriter, request *http.Request, output any) error {
	request.Body = http.MaxBytesReader(response, request.Body, maximumRequestBodyBytes)
	decoder := json.NewDecoder(request.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(output); err != nil {
		return err
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return errors.New("request has trailing content")
	}
	return nil
}

func (handler *handler) writeConversationResult(response http.ResponseWriter, accepted protocol.ConversationRunAccepted, err error) {
	switch {
	case err == nil:
		writeJSON(response, http.StatusAccepted, accepted)
	case errors.Is(err, ErrConversationRuntimeNotFound):
		writeError(response, http.StatusNotFound, "workspace_not_found", false)
	case errors.Is(err, domain.ErrInvalid), errors.Is(err, ErrRuntimeRequestRejected):
		writeError(response, http.StatusBadRequest, "invalid_request", false)
	case errors.Is(err, ErrMessageRejected):
		writeError(response, http.StatusForbidden, "message_rejected", false)
	case errors.Is(err, ErrConversationRevisionConflict):
		writeError(response, http.StatusConflict, "conversation_revision_conflict", true)
	default:
		writeError(response, http.StatusServiceUnavailable, "conversation_unavailable", true)
	}
}

type errorResponse struct {
	Code      string `json:"code"`
	Message   string `json:"message"`
	Retryable bool   `json:"retryable"`
}

func writeError(response http.ResponseWriter, status int, code string, retryable bool) {
	writeJSON(response, status, errorResponse{Code: code, Message: "Request could not be completed", Retryable: retryable})
}

func writeJSON(response http.ResponseWriter, status int, value any) {
	response.Header().Set("Content-Type", "application/json")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(value)
}

func setSecurityHeaders(header http.Header) {
	header.Set("Cache-Control", "no-store")
	header.Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
	header.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
	header.Set("Referrer-Policy", "no-referrer")
	header.Set("X-Content-Type-Options", "nosniff")
	header.Set("X-Frame-Options", "DENY")
}

func validIdentifier(value string) bool {
	if value == "" || len(value) > 191 || value != strings.TrimSpace(value) {
		return false
	}
	for _, character := range value {
		if character != '-' && character != '_' && character != '.' && character != ':' &&
			(character < 'a' || character > 'z') && (character < 'A' || character > 'Z') && (character < '0' || character > '9') {
			return false
		}
	}
	return true
}

func validBearer(value string) bool {
	return value != "" && len(value) <= 16<<10 && value == strings.TrimSpace(value) && !strings.ContainsAny(value, " \t\r\n")
}

func validProofKeyThumbprint(value string) bool {
	decoded, err := base64.RawURLEncoding.DecodeString(value)
	return err == nil && len(decoded) == sha256.Size && base64.RawURLEncoding.EncodeToString(decoded) == value
}

type systemClock struct{}

func (systemClock) Now() time.Time { return time.Now().UTC() }
