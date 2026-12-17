package githubgov

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

// Event records only the facts needed for reconciliation and audit. Never
// serialize credentials, raw webhook bodies or source files here.
type RuleInspection struct {
	Missing, Conflicts, HiddenBypass, Inactive []string
	MergeBlock                                 string
	Repairs                                    []RuleRepair
}

type Event struct {
	Manager, ApplicantName                   string                `json:",omitempty"`
	Inspection                               *RuleInspection       `json:",omitempty"`
	CreatedRules                             []RuleReceipt         `json:",omitempty"`
	Installation                             *InstallationIncident `json:",omitempty"`
	HeadCheck                                *HeadCheck            `json:",omitempty"`
	Notice                                   *MergeNotice          `json:",omitempty"`
	OTPVerified                              bool
	CheckID                                  int64
	CheckState                               string
	AppID                                    int64
	InvitationID                             int64
	Operation                                string
	Agent, Workspace                         string
	ReviewID                                 int64
	Scope                                    Scope
	Sequence                                 int64
	ID, Kind, Actor, Digest, Subject, Reason string
	At                                       time.Time
	Change                                   *Change
}
type RoleVote struct {
	User                       string
	GitHubID, ReviewID, TeamID int64
}
type RuleReceipt struct {
	Name       string
	ID         int64
	PolicyHash string
}
type RuleRepair struct {
	Name    string
	ID      int64
	Changes []string
}
type Change struct {
	Repairs                 []RuleRepair `json:",omitempty"`
	Missing                 []string     `json:",omitempty"`
	OwnerVote, SecurityVote *RoleVote
	Sensitive               bool
	Template                string
	JobTask                 string
	Reviewers               []string
	Evidence                Evidence
	Protection              *Protection
	Login, Permission       string
	Until                   time.Time
	Targets                 []int64
}

func (e Event) Valid() bool {
	return e.Scope.Valid() && e.hasKey() && e.hasFacts() && !e.At.IsZero()
}

type Journal interface {
	Events(context.Context, string, int64) ([]Event, error)
	Append(context.Context, Event) error
}

func (e Event) Equal(other Event) bool {
	e.Sequence = 0
	other.Sequence = 0
	e.At = time.Time{}
	other.At = time.Time{}
	a, err := json.Marshal(e)
	if err != nil {
		return false
	}
	b, err := json.Marshal(other)
	return err == nil && string(a) == string(b)
}

func (c Command) RequiresOTP() bool {
	return c.Action == "approve" || c.Action == "merge" || c.ChangesAccount()
}

func (c Command) ChangesAccount() bool {
	return c.Action == "link" || c.Action == "unlink"
}

type Command struct {
	Manager, ApplicantName string    `json:"-"`
	VerifiedUntil          time.Time `json:"-"`
	Code                   string    `json:"github_code,omitempty"`
	Verifier               string    `json:"github_verifier,omitempty"`
	Repository             string    `json:"repository_id"`
	Action                 string    `json:"action"`
	Subject                string    `json:"subject"`
	Revision               string    `json:"revision"`
	Reason                 string    `json:"reason"`
}
type Ticket struct {
	WorkflowRun  string `json:",omitempty"`
	Reason       string
	InvitationID int64
	ID           string
	Request      Change
	Votes        []string
	State        string
}
type InstallationIncident struct {
	Role, InstallationID, Reason string
	Organization                 bool
}

type State struct {
	OwnedRules      map[string]RuleReceipt          `json:"-"`
	Installations   map[string]InstallationIncident `json:",omitempty"`
	TrustedHead     BranchHead
	HeadIncident    *HeadCheck `json:",omitempty"`
	FreezeSequence  int64
	UnexpectedPush  *MergeNotice `json:",omitempty"`
	UnexpectedMerge *MergeNotice `json:",omitempty"`
	Frozen          bool
	Tickets         map[string]*Ticket
	Grants          []Grant
	Revision        string
}

// Receipt ownership survives policy revision changes, but not transfers.
// A partial operation can include independently read-back creation receipts.
func (e Event) recordsRuleCreation() bool {
	return strings.HasPrefix(e.ID, "result-") && (e.Kind == "applied" || e.Kind == "unverified")
}

func Project(s Scope, events []Event, now time.Time) State {
	result := State{Tickets: map[string]*Ticket{}, Revision: fmt.Sprintf("%d-%d", s.Version, len(events))}
	pending := map[string][]Event{}
	for _, e := range events {
		if e.Scope.Tenant != s.Tenant || e.Scope.RepoID != s.RepoID {
			continue
		}
		if e.Scope.Host == s.Host && e.Scope.OwnerID == s.OwnerID && e.recordsRuleCreation() {
			for _, receipt := range e.CreatedRules {
				if result.OwnedRules == nil {
					result.OwnedRules = map[string]RuleReceipt{}
				}
				result.OwnedRules[receipt.Name] = receipt
			}
		}
		result.projectHead(e)
		for _, notice := range pending[e.ID] {
			if !notice.MatchesMerge(e) {
				result.freezeForMerge(notice.Notice, e.Sequence)
			}
		}
		delete(pending, e.ID)
		switch e.Kind {
		case "installation-loss":
			result.Frozen = true
			result.FreezeSequence = e.Sequence
			if e.Installation != nil {
				if result.Installations == nil {
					result.Installations = map[string]InstallationIncident{}
				}
				result.Installations[e.Installation.Role] = *e.Installation
			}
		case "external-merge", "external-push":
			result.freezeForMerge(e.Notice, e.Sequence)
		case "merge-pending", "push-pending":
			if e.Notice != nil {
				key := "result-" + e.Notice.Attempt
				pending[key] = append(pending[key], e)
			}
		case "freeze":
			result.FreezeSequence = e.Sequence
			result.Frozen = true
		case "restored":
			result.Frozen = false
			result.Installations = nil
			result.UnexpectedMerge = nil
			result.UnexpectedPush = nil
			result.HeadIncident = nil
		}
		if e.Scope != s {
			continue
		}
		if e.Kind == "request" && e.Change != nil {
			result.Tickets[e.ID] = &Ticket{ID: e.ID, Reason: e.Reason, Request: *e.Change, State: "pending"}
			continue
		}
		t := result.Tickets[e.Subject]
		if t == nil {
			continue
		}
		switch e.Kind {
		case "workflow-approved":
			t.WorkflowRun = e.ID
		case "approve":
			t.Votes = append(t.Votes, e.Actor)
		case "invitation-ended", "invited", "revoking", "revoked", "residual", "granted", "restored", "applied", "executing", "unverified", "reject", "withdraw":
			t.State = e.Kind
			if e.InvitationID > 0 {
				t.InvitationID = e.InvitationID
			}

		}
	}
	for _, t := range result.Tickets {
		if t.State == "granted" || t.State == "applied" && t.Request.Evidence.Kind == "member" {
			result.Grants = append(result.Grants, Grant{Scope: s, User: t.Request.Login, Action: Read, Until: t.Request.Until})
		}
		if t.State == "pending" && !now.Before(t.Request.Evidence.Expires) {
			t.State = "expired"
		}
		if t.State == "granted" && !now.Before(t.Request.Until) {
			t.State = "expired"
		}
	}
	return result
}

func (e Event) hasKey() bool   { return e.ID != "" && len(e.ID) <= 191 && e.Sequence > 0 }
func (e Event) hasFacts() bool { return e.Kind != "" && e.Actor != "" && e.Digest != "" }

func (t Ticket) ExternalGrant() bool {
	if t.Request.Evidence.Kind == "team" {
		return t.State == "applied"
	}
	return t.Request.Evidence.Kind == "member" && (t.State == "invited" || t.State == "applied")
}
