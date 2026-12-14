package runtimecontrol

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"time"
)

const (
	ExecutionEvidenceContractVersion = "praxis-code-execution-evidence-v1"
	deliveryReceiptDigestContext     = "praxis-verified-delivery-receipt-v1"
)

var (
	ErrDeliveryEvidenceIncomplete = errors.New("delivery execution evidence is incomplete")
	ErrDeliveryEvidenceFailed     = errors.New("delivery execution evidence indicates failed or unready state")
	ErrDeliveryEvidenceTampered   = errors.New("delivery execution evidence scope or binding is tampered")

	commitSHAPattern = regexp.MustCompile(`^[0-9a-fA-F]{7,64}$`)
)

type ExecutionRunStatus string

const (
	ExecutionRunCompleted ExecutionRunStatus = "completed"
	ExecutionRunFailed    ExecutionRunStatus = "failed"
	ExecutionRunCancelled ExecutionRunStatus = "cancelled"
)

func (status ExecutionRunStatus) Validate() error {
	switch status {
	case ExecutionRunCompleted, ExecutionRunFailed, ExecutionRunCancelled:
		return nil
	default:
		return ErrInvalid
	}
}

type ExecutionRepositoryFact struct {
	Branch              *string `json:"branch"`
	Head                *string `json:"head"`
	Clean               bool    `json:"clean"`
	ObservedChangeCount uint32  `json:"observedChangeCount"`
}

type ExecutionPullRequestFact struct {
	Number      uint64 `json:"number"`
	Title       string `json:"title"`
	State       string `json:"state"`
	URL         string `json:"url"`
	IsDraft     bool   `json:"isDraft"`
	HeadRefName string `json:"headRefName"`
	BaseRefName string `json:"baseRefName"`
}

type ExecutionPullRequestObservation struct {
	Provider    string                    `json:"provider"`
	PullRequest *ExecutionPullRequestFact `json:"pullRequest"`
}

type RuntimeExecutionEvidence struct {
	ContractVersion string                          `json:"contractVersion"`
	WorkspaceID     WorkspaceID                     `json:"workspaceId"`
	SessionID       string                          `json:"sessionId"`
	RunID           string                          `json:"runId"`
	RunStatus       ExecutionRunStatus              `json:"runStatus"`
	ObservedAt      int64                           `json:"observedAt"`
	Repository      ExecutionRepositoryFact         `json:"repository"`
	PullRequest     ExecutionPullRequestObservation `json:"pullRequest"`
}

func (value RuntimeExecutionEvidence) String() string {
	return fmt.Sprintf(
		"RuntimeExecutionEvidence{workspace_id:%q, session_id:%q, run_id:%q, run_status:%q, clean:%t}",
		value.WorkspaceID, value.SessionID, value.RunID, value.RunStatus, value.Repository.Clean,
	)
}

func (value RuntimeExecutionEvidence) GoString() string { return value.String() }

func (value RuntimeExecutionEvidence) HasValidContractAndWorkspace() bool {
	return value.ContractVersion == ExecutionEvidenceContractVersion && value.WorkspaceID.Validate() == nil
}

func (value RuntimeExecutionEvidence) HasValidRunIdentity() bool {
	return validToolIdentifier(value.SessionID) && validToolIdentifier(value.RunID)
}

func (value RuntimeExecutionEvidence) HasValidRunStateAndTime() bool {
	return value.RunStatus.Validate() == nil && value.ObservedAt > 0
}

func (value RuntimeExecutionEvidence) Validate() error {
	if !value.HasValidContractAndWorkspace() || !value.HasValidRunIdentity() || !value.HasValidRunStateAndTime() {
		return ErrInvalid
	}
	if value.Repository.Clean && value.Repository.ObservedChangeCount != 0 {
		return ErrInvalid
	}
	if !value.Repository.Clean && value.Repository.ObservedChangeCount == 0 {
		return ErrInvalid
	}
	return nil
}

type VerificationReceiptStatus string

const (
	VerificationReceiptPassed  VerificationReceiptStatus = "passed"
	VerificationReceiptFailed  VerificationReceiptStatus = "failed"
	VerificationReceiptPending VerificationReceiptStatus = "pending"
)

func (status VerificationReceiptStatus) Validate() error {
	switch status {
	case VerificationReceiptPassed, VerificationReceiptFailed, VerificationReceiptPending:
		return nil
	default:
		return ErrInvalid
	}
}

type ObservedTestReceipt struct {
	ReceiptID   string
	TenantID    string
	RuntimeID   RuntimeID
	WorkspaceID WorkspaceID
	SessionID   string
	RunID       string
	CommitSHA   string
	SuiteID     string
	Status      VerificationReceiptStatus
	ObservedAt  time.Time
}

func (receipt ObservedTestReceipt) HasValidOwnerScope() bool {
	return validUsageIdentity(receipt.ReceiptID) && validIdentifier(receipt.TenantID) && receipt.RuntimeID.Validate() == nil
}

func (receipt ObservedTestReceipt) HasValidExecutionScope() bool {
	return receipt.WorkspaceID.Validate() == nil && validToolIdentifier(receipt.SessionID) && validToolIdentifier(receipt.RunID)
}

func (receipt ObservedTestReceipt) HasValidVerificationArtifact() bool {
	return commitSHAPattern.MatchString(receipt.CommitSHA) && validUsageIdentity(receipt.SuiteID)
}

func (receipt ObservedTestReceipt) HasValidOutcome() bool {
	return receipt.Status.Validate() == nil && !receipt.ObservedAt.IsZero()
}

func (receipt ObservedTestReceipt) MatchesOwnerScope(owner RuntimeWorkspaceOwner) bool {
	return receipt.TenantID == owner.TenantID && receipt.RuntimeID == owner.RuntimeID && receipt.WorkspaceID == owner.WorkspaceID
}

func (receipt ObservedTestReceipt) MatchesExecutionCommit(sessionID, runID, commitSHA string) bool {
	return receipt.SessionID == sessionID && receipt.RunID == runID && strings.EqualFold(receipt.CommitSHA, commitSHA)
}

func (receipt ObservedTestReceipt) Validate() error {
	if !receipt.HasValidOwnerScope() || !receipt.HasValidExecutionScope() ||
		!receipt.HasValidVerificationArtifact() || !receipt.HasValidOutcome() {
		return ErrInvalid
	}
	return nil
}

type ObservedDeployReceipt struct {
	ReceiptID    string
	TenantID     string
	RuntimeID    RuntimeID
	WorkspaceID  WorkspaceID
	SessionID    string
	RunID        string
	CommitSHA    string
	Environment  string
	DeploymentID string
	Status       VerificationReceiptStatus
	ObservedAt   time.Time
}

func (receipt ObservedDeployReceipt) HasValidOwnerScope() bool {
	return validUsageIdentity(receipt.ReceiptID) && validIdentifier(receipt.TenantID) && receipt.RuntimeID.Validate() == nil
}

func (receipt ObservedDeployReceipt) HasValidExecutionScope() bool {
	return receipt.WorkspaceID.Validate() == nil && validToolIdentifier(receipt.SessionID) && validToolIdentifier(receipt.RunID)
}

func (receipt ObservedDeployReceipt) HasValidDeploymentTarget() bool {
	return commitSHAPattern.MatchString(receipt.CommitSHA) && validUsageIdentity(receipt.Environment) && validUsageIdentity(receipt.DeploymentID)
}

func (receipt ObservedDeployReceipt) HasValidOutcome() bool {
	return receipt.Status.Validate() == nil && !receipt.ObservedAt.IsZero()
}

func (receipt ObservedDeployReceipt) MatchesOwnerScope(owner RuntimeWorkspaceOwner) bool {
	return receipt.TenantID == owner.TenantID && receipt.RuntimeID == owner.RuntimeID && receipt.WorkspaceID == owner.WorkspaceID
}

func (receipt ObservedDeployReceipt) MatchesExecutionCommit(sessionID, runID, commitSHA string) bool {
	return receipt.SessionID == sessionID && receipt.RunID == runID && strings.EqualFold(receipt.CommitSHA, commitSHA)
}

func (receipt ObservedDeployReceipt) Validate() error {
	if !receipt.HasValidOwnerScope() || !receipt.HasValidExecutionScope() ||
		!receipt.HasValidDeploymentTarget() || !receipt.HasValidOutcome() {
		return ErrInvalid
	}
	return nil
}

type DeliveryVerificationPolicy struct {
	RequireCleanRepository bool
	RequirePullRequest     bool
	RequireTestReceipt     bool
	RequireDeployReceipt   bool
}

type DeliveryEvidenceBundle struct {
	Owner             RuntimeWorkspaceOwner
	ExpectedSessionID string
	ExpectedRunID     string
	ExecutionEvidence RuntimeExecutionEvidence
	TestReceipt       *ObservedTestReceipt
	DeployReceipt     *ObservedDeployReceipt
	AgentClaimText    string
}

func (bundle DeliveryEvidenceBundle) String() string {
	return fmt.Sprintf(
		"DeliveryEvidenceBundle{workspace_id:%q, session_id:%q, run_id:%q, has_test:%t, has_deploy:%t, agent_claim:[redacted]}",
		bundle.Owner.WorkspaceID, bundle.ExpectedSessionID, bundle.ExpectedRunID,
		bundle.TestReceipt != nil, bundle.DeployReceipt != nil,
	)
}

func (bundle DeliveryEvidenceBundle) GoString() string { return bundle.String() }

type VerifiedDeliveryReceipt struct {
	ReceiptID         string
	TenantID          string
	UserID            string
	RuntimeID         RuntimeID
	WorkspaceID       WorkspaceID
	SessionID         string
	RunID             string
	CommitSHA         string
	Branch            string
	PullRequestNumber uint64
	PullRequestURL    string
	TestReceiptID     string
	DeployReceiptID   string
	VerifiedAt        time.Time
}

func (receipt VerifiedDeliveryReceipt) String() string {
	return fmt.Sprintf(
		"VerifiedDeliveryReceipt{receipt_id:%q, workspace_id:%q, run_id:%q, commit:%q, pr:%d}",
		receipt.ReceiptID, receipt.WorkspaceID, receipt.RunID, receipt.CommitSHA, receipt.PullRequestNumber,
	)
}

func (receipt VerifiedDeliveryReceipt) GoString() string { return receipt.String() }

func (bundle DeliveryEvidenceBundle) HasValidExpectedIdentifiers() bool {
	return validToolIdentifier(bundle.ExpectedSessionID) && validToolIdentifier(bundle.ExpectedRunID)
}

func (receipt VerifiedDeliveryReceipt) HasValidOwnerIdentity() bool {
	return toolDigestPattern.MatchString(receipt.ReceiptID) && validIdentifier(receipt.TenantID) && validIdentifier(receipt.UserID)
}

func (receipt VerifiedDeliveryReceipt) HasValidExecutionScope() bool {
	return receipt.RuntimeID.Validate() == nil && receipt.WorkspaceID.Validate() == nil && validToolIdentifier(receipt.SessionID)
}

func (receipt VerifiedDeliveryReceipt) HasValidGitArtifact() bool {
	return validToolIdentifier(receipt.RunID) && commitSHAPattern.MatchString(receipt.CommitSHA) && validGitRefName(receipt.Branch)
}

func (receipt VerifiedDeliveryReceipt) Validate() error {
	if !receipt.HasValidOwnerIdentity() || !receipt.HasValidExecutionScope() ||
		!receipt.HasValidGitArtifact() || receipt.VerifiedAt.IsZero() {
		return ErrInvalid
	}
	if receipt.PullRequestNumber > 0 && !validPullRequestURL(receipt.PullRequestURL) {
		return ErrInvalid
	}
	if receipt.PullRequestNumber == 0 && receipt.PullRequestURL != "" {
		return ErrInvalid
	}
	if receipt.TestReceiptID != "" && !validUsageIdentity(receipt.TestReceiptID) {
		return ErrInvalid
	}
	if receipt.DeployReceiptID != "" && !validUsageIdentity(receipt.DeployReceiptID) {
		return ErrInvalid
	}
	return nil
}

func (receipt VerifiedDeliveryReceipt) MatchesOwnerScope(other VerifiedDeliveryReceipt) bool {
	return receipt.ReceiptID == other.ReceiptID && receipt.TenantID == other.TenantID && receipt.UserID == other.UserID
}

func (receipt VerifiedDeliveryReceipt) MatchesRuntimeWorkspace(other VerifiedDeliveryReceipt) bool {
	return receipt.RuntimeID == other.RuntimeID && receipt.WorkspaceID == other.WorkspaceID
}

func (receipt VerifiedDeliveryReceipt) MatchesRunIdentity(other VerifiedDeliveryReceipt) bool {
	return receipt.SessionID == other.SessionID && receipt.RunID == other.RunID
}

func (receipt VerifiedDeliveryReceipt) MatchesGitRef(other VerifiedDeliveryReceipt) bool {
	return receipt.CommitSHA == other.CommitSHA && receipt.Branch == other.Branch
}

func (receipt VerifiedDeliveryReceipt) MatchesPullRequest(other VerifiedDeliveryReceipt) bool {
	return receipt.PullRequestNumber == other.PullRequestNumber && receipt.PullRequestURL == other.PullRequestURL
}

func (receipt VerifiedDeliveryReceipt) MatchesVerificationReceipts(other VerifiedDeliveryReceipt) bool {
	return receipt.TestReceiptID == other.TestReceiptID && receipt.DeployReceiptID == other.DeployReceiptID
}

func (receipt VerifiedDeliveryReceipt) Equivalent(other VerifiedDeliveryReceipt) bool {
	return receipt.MatchesOwnerScope(other) &&
		receipt.MatchesRuntimeWorkspace(other) &&
		receipt.MatchesRunIdentity(other) &&
		receipt.MatchesGitRef(other) &&
		receipt.MatchesPullRequest(other) &&
		receipt.MatchesVerificationReceipts(other)
}

// EvaluateDeliveryReceipt computes a VerifiedDeliveryReceipt strictly from observed
// Git, PR, Test, and Deploy receipts bound to Control's authoritative owner record.
// Untrusted AgentClaimText is never used as verification evidence.
func EvaluateDeliveryReceipt(
	bundle DeliveryEvidenceBundle,
	policy DeliveryVerificationPolicy,
	now time.Time,
) (VerifiedDeliveryReceipt, error) {
	now = now.UTC()
	if bundle.Owner.Validate() != nil || !bundle.HasValidExpectedIdentifiers() || now.IsZero() {
		return VerifiedDeliveryReceipt{}, ErrInvalid
	}
	evidence := bundle.ExecutionEvidence
	if evidence.Validate() != nil {
		return VerifiedDeliveryReceipt{}, ErrInvalid
	}
	if evidence.WorkspaceID != bundle.Owner.WorkspaceID ||
		evidence.SessionID != bundle.ExpectedSessionID ||
		evidence.RunID != bundle.ExpectedRunID {
		return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceTampered
	}
	if evidence.RunStatus != ExecutionRunCompleted {
		return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceFailed
	}
	if evidence.Repository.Branch == nil || evidence.Repository.Head == nil {
		return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceIncomplete
	}
	branch := strings.TrimSpace(*evidence.Repository.Branch)
	commitSHA := strings.TrimSpace(*evidence.Repository.Head)
	if !validGitRefName(branch) || !commitSHAPattern.MatchString(commitSHA) {
		return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceIncomplete
	}
	if policy.RequireCleanRepository && (!evidence.Repository.Clean || evidence.Repository.ObservedChangeCount != 0) {
		return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceFailed
	}

	var prNumber uint64
	var prURL string
	if evidence.PullRequest.PullRequest != nil {
		pr := evidence.PullRequest.PullRequest
		if strings.TrimSpace(evidence.PullRequest.Provider) == "" || pr.Number == 0 || !validPullRequestURL(pr.URL) {
			return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceIncomplete
		}
		if pr.HeadRefName != branch {
			return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceTampered
		}
		state := strings.ToUpper(strings.TrimSpace(pr.State))
		if pr.IsDraft || (state != "OPEN" && state != "MERGED") {
			return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceFailed
		}
		prNumber = pr.Number
		prURL = pr.URL
	} else if policy.RequirePullRequest {
		return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceIncomplete
	}

	var testReceiptID string
	if bundle.TestReceipt != nil {
		if err := validateBoundTestReceipt(*bundle.TestReceipt, bundle.Owner, bundle.ExpectedSessionID, bundle.ExpectedRunID, commitSHA); err != nil {
			return VerifiedDeliveryReceipt{}, err
		}
		testReceiptID = bundle.TestReceipt.ReceiptID
	} else if policy.RequireTestReceipt {
		return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceIncomplete
	}

	var deployReceiptID string
	if bundle.DeployReceipt != nil {
		if err := validateBoundDeployReceipt(*bundle.DeployReceipt, bundle.Owner, bundle.ExpectedSessionID, bundle.ExpectedRunID, commitSHA); err != nil {
			return VerifiedDeliveryReceipt{}, err
		}
		deployReceiptID = bundle.DeployReceipt.ReceiptID
	} else if policy.RequireDeployReceipt {
		return VerifiedDeliveryReceipt{}, ErrDeliveryEvidenceIncomplete
	}

	receipt := VerifiedDeliveryReceipt{
		TenantID:          bundle.Owner.TenantID,
		UserID:            bundle.Owner.UserID,
		RuntimeID:         bundle.Owner.RuntimeID,
		WorkspaceID:       bundle.Owner.WorkspaceID,
		SessionID:         bundle.ExpectedSessionID,
		RunID:             bundle.ExpectedRunID,
		CommitSHA:         strings.ToLower(commitSHA),
		Branch:            branch,
		PullRequestNumber: prNumber,
		PullRequestURL:    prURL,
		TestReceiptID:     testReceiptID,
		DeployReceiptID:   deployReceiptID,
		VerifiedAt:        now,
	}
	receipt.ReceiptID = deliveryReceiptDigest(receipt)
	if err := receipt.Validate(); err != nil {
		return VerifiedDeliveryReceipt{}, err
	}
	return receipt, nil
}

func validateBoundTestReceipt(
	receipt ObservedTestReceipt,
	owner RuntimeWorkspaceOwner,
	sessionID string,
	runID string,
	commitSHA string,
) error {
	if receipt.Validate() != nil {
		return ErrInvalid
	}
	if !receipt.MatchesOwnerScope(owner) || !receipt.MatchesExecutionCommit(sessionID, runID, commitSHA) {
		return ErrDeliveryEvidenceTampered
	}
	if receipt.Status != VerificationReceiptPassed {
		return ErrDeliveryEvidenceFailed
	}
	return nil
}

func validateBoundDeployReceipt(
	receipt ObservedDeployReceipt,
	owner RuntimeWorkspaceOwner,
	sessionID string,
	runID string,
	commitSHA string,
) error {
	if receipt.Validate() != nil {
		return ErrInvalid
	}
	if !receipt.MatchesOwnerScope(owner) || !receipt.MatchesExecutionCommit(sessionID, runID, commitSHA) {
		return ErrDeliveryEvidenceTampered
	}
	if receipt.Status != VerificationReceiptPassed {
		return ErrDeliveryEvidenceFailed
	}
	return nil
}

func deliveryReceiptDigest(receipt VerifiedDeliveryReceipt) string {
	parts := []string{
		deliveryReceiptDigestContext,
		receipt.TenantID,
		receipt.UserID,
		string(receipt.RuntimeID),
		string(receipt.WorkspaceID),
		receipt.SessionID,
		receipt.RunID,
		receipt.CommitSHA,
		receipt.Branch,
		strconv.FormatUint(receipt.PullRequestNumber, 10),
		receipt.PullRequestURL,
		receipt.TestReceiptID,
		receipt.DeployReceiptID,
	}
	sum := sha256.New()
	for _, part := range parts {
		_, _ = sum.Write([]byte(strconv.Itoa(len(part))))
		_, _ = sum.Write([]byte{':'})
		_, _ = sum.Write([]byte(part))
		_, _ = sum.Write([]byte{'\n'})
	}
	return hex.EncodeToString(sum.Sum(nil))
}

type gitRefName string

func (ref gitRefName) HasBoundedTrimmedLength() bool {
	return ref != "" && len(ref) <= 256 && strings.TrimSpace(string(ref)) == string(ref)
}

func (ref gitRefName) HasForbiddenSyntax() bool {
	return strings.ContainsAny(string(ref), " \t\r\n\x00~^:?*[\\") || strings.Contains(string(ref), "..")
}

func validGitRefName(value string) bool {
	ref := gitRefName(value)
	return ref.HasBoundedTrimmedLength() && !ref.HasForbiddenSyntax()
}

type pullRequestURL string

func (url pullRequestURL) HasBoundedTrimmedLength() bool {
	return url != "" && len(url) <= 1024 && strings.TrimSpace(string(url)) == string(url)
}

func (url pullRequestURL) HasHTTPSAndNoControlChars() bool {
	return !strings.ContainsAny(string(url), " \t\r\n\x00") && strings.HasPrefix(string(url), "https://")
}

func validPullRequestURL(value string) bool {
	url := pullRequestURL(value)
	return url.HasBoundedTrimmedLength() && url.HasHTTPSAndNoControlChars()
}
