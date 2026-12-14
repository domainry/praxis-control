package composition

import (
	"context"
	"errors"
	"time"

	"github.com/domainry/praxis-control/internal/composition/guardclient"
	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	conversationhttp "github.com/domainry/praxis-control/internal/httpapi/conversation"
	runtimebinding "github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

type controlConversationApplication struct {
	repository *runtimebinding.SQLRepository
	runtimes   *runtimeconnections.Registry
	guard      *guardclient.Client
}

func (application controlConversationApplication) ResolveConversationRuntime(ctx context.Context, tenantID, userID string, workspaceID domain.WorkspaceID) (domain.ConversationRuntime, error) {
	value, err := handlers.ResolveConversationRuntime(ctx, application.repository, tenantID, userID, workspaceID)
	return value, mapConversationError(err)
}

func (application controlConversationApplication) ObserveSessionLocator(ctx context.Context, observation domain.SessionLocatorObservation) error {
	return handlers.ObserveSessionLocator(ctx, application.repository, observation)
}

func (application controlConversationApplication) Evaluate(ctx context.Context, tenantID, subjectToken string, request conversationhttp.GuardEvaluateRequest) (conversationhttp.GuardEvaluateResponse, error) {
	attachments := make([]guardclient.Attachment, len(request.Attachments))
	for index, attachment := range request.Attachments {
		attachments[index] = guardclient.Attachment{ID: attachment.ID, MediaType: attachment.MediaType, SHA256: attachment.SHA256, Text: attachment.Text}
	}
	response, err := application.guard.Evaluate(ctx, tenantID, subjectToken, guardclient.EvaluateRequest{
		IdempotencyKey: request.IdempotencyKey, WorkspaceID: request.WorkspaceID, SessionID: request.SessionID,
		ConversationRevision: request.ConversationRevision, MessageID: request.MessageID, MessageUse: request.MessageUse,
		RunID: request.RunID, Content: request.Content, Attachments: attachments,
	})
	if errors.Is(err, guardclient.ErrRejected) {
		return conversationhttp.GuardEvaluateResponse{}, conversationhttp.ErrMessageRejected
	}
	return conversationhttp.GuardEvaluateResponse{AdmissionToken: response.AdmissionToken}, err
}

func (application controlConversationApplication) Consume(ctx context.Context, tenantID, admissionToken, consumptionID string) error {
	return application.guard.Consume(ctx, tenantID, admissionToken, consumptionID)
}

func (application controlConversationApplication) ConversationRevision(ctx context.Context, now time.Time, tenantID, runtimeID, workspaceID, sessionID string) (protocol.ConversationRevision, error) {
	value, err := application.runtimes.ConversationRevision(ctx, now, tenantID, runtimeID, workspaceID, sessionID)
	return value, mapConversationError(err)
}

func (application controlConversationApplication) SubmitConversationPrompt(ctx context.Context, now time.Time, tenantID, runtimeID, workspaceID, sessionID string, request protocol.SubmitConversationPromptRequest) (protocol.ConversationRunAccepted, error) {
	value, err := application.runtimes.SubmitConversationPrompt(ctx, now, tenantID, runtimeID, workspaceID, sessionID, request)
	return value, mapConversationError(err)
}

func (application controlConversationApplication) SteerConversationRun(ctx context.Context, now time.Time, tenantID, runtimeID, workspaceID, sessionID, runID string, request protocol.SteerConversationRunRequest) (protocol.ConversationRunAccepted, error) {
	value, err := application.runtimes.SteerConversationRun(ctx, now, tenantID, runtimeID, workspaceID, sessionID, runID, request)
	return value, mapConversationError(err)
}

func mapConversationError(err error) error {
	switch {
	case errors.Is(err, handlers.ErrConversationRuntimeNotFound):
		return conversationhttp.ErrConversationRuntimeNotFound
	case errors.Is(err, runtimeconnections.ErrConversationRevisionConflict):
		return conversationhttp.ErrConversationRevisionConflict
	case errors.Is(err, runtimeconnections.ErrRuntimeRequestRejected):
		return conversationhttp.ErrRuntimeRequestRejected
	default:
		return err
	}
}
