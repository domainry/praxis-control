package githubgov

import (
	"strconv"
	"strings"
	"time"
)

// AuditEntry is an allowlist. Do not return journal payloads to the browser.
type AuditEntry struct {
	Inspection                                             *RuleInspection       `json:",omitempty"`
	CreatedRules                                           []RuleReceipt         `json:",omitempty"`
	Repairs                                                []RuleRepair          `json:",omitempty"`
	Missing                                                []string              `json:",omitempty"`
	Installation                                           *InstallationIncident `json:",omitempty"`
	Push                                                   *PushDetails          `json:",omitempty"`
	HeadCheck                                              *HeadCheck            `json:",omitempty"`
	OTPVerified                                            bool
	CheckID                                                int64
	CheckState                                             string
	OwnerVote, SecurityVote                                *RoleVote
	Sensitive                                              bool
	Template                                               string
	Sequence                                               int64
	ID, RelatedID, Actor, Operation, Kind, Reason, Subject string
	At                                                     time.Time
	Version                                                int64
	Agent, Workspace, Task                                 string
	Pull, ReviewID, AppID                                  int64
	Head, Base, MergeSHA                                   string
	Requester, Beneficiary, Permission                     string
	Reviewers                                              []string
}

type AuditQuery struct {
	Repository, Before, Pull int64
	Task                     string
}

type AuditPage struct {
	Tenant, FullName string
	Repository, Next int64
	Entries          []AuditEntry
}

func (q AuditQuery) Valid() bool {
	return q.Repository > 0 && q.Before >= 0 && q.validFilter()
}
func (q AuditQuery) validFilter() bool {
	return q.Pull >= 0 && (q.Task == "" || task.MatchString(q.Task))
}

// Pair attempts with results by event key, never by adjacent sequence numbers.
// A webhook or freeze may be appended while GitHub is processing a request.
func Audit(s Scope, name string, events []Event, q AuditQuery) (AuditPage, error) {
	page := AuditPage{Tenant: s.Tenant, FullName: name, Repository: s.RepoID, Entries: []AuditEntry{}}
	if !s.Valid() || !q.Valid() || q.Repository != s.RepoID {
		return page, ErrInvalid
	}
	parents := map[string]Event{}
	tasks := map[int64]Event{}
	numbers := map[string]int64{}
	for _, e := range events {
		if e.Scope.Tenant != s.Tenant || e.Scope.RepoID != s.RepoID {
			return AuditPage{}, ErrDenied
		}
		if e.Scope.OwnerID != s.OwnerID || e.Scope.Host != s.Host {
			continue
		}
		if e.Kind == "published" {
			attempt := parents[strings.TrimPrefix(e.ID, "result-")]
			n, err := strconv.ParseInt(e.Subject, 10, 64)
			if attempt.matchesPublication(e) && err == nil && n > 0 {
				tasks[n] = attempt
				numbers[attempt.ID] = n
			}
		}
		parents[e.ID] = e
	}
	for i := len(events) - 1; i >= 0; i-- {
		e := events[i]
		if _, ok := parents[e.ID]; !ok || e.Scope.OwnerID != s.OwnerID || e.Scope.Host != s.Host {
			continue
		}
		if q.Before != 0 && e.Sequence >= q.Before {
			continue
		}
		a := auditEntry(e, parents, numbers)
		a.HeadCheck = e.HeadCheck
		a.CreatedRules = e.CreatedRules
		a.Inspection = e.Inspection
		a.Installation = e.Installation
		if n := e.Notice; n != nil {
			a.Pull, a.Head, a.MergeSHA, a.RelatedID = n.Pull, n.Head, n.SHA, n.Attempt
			if n.Push != nil {
				a.Push = n.Push
				a.Base = n.Push.Before
				a.Head = n.SHA
				a.MergeSHA = ""
			}
			if result, ok := parents["result-"+n.Attempt]; ok && (e.Kind == "merge-pending" || e.Kind == "push-pending") {
				a.Kind = "external-" + e.Operation
				if e.MatchesMerge(result) {
					a.Kind = e.Operation + "-confirmed"
				}
			}
		}
		if p, ok := tasks[a.Pull]; ok {
			a.Task = p.Subject
			a.Agent = p.Agent
			a.Workspace = p.Workspace
		}
		if q.Pull != 0 && q.Pull != a.Pull {
			continue
		}
		if q.Task != "" && q.Task != a.Task {
			continue
		}
		if len(page.Entries) == 100 {
			page.Next = page.Entries[len(page.Entries)-1].Sequence
			break
		}
		page.Entries = append(page.Entries, a)
	}
	return page, nil
}

func auditEntry(e Event, parents map[string]Event, numbers map[string]int64) AuditEntry {
	a := AuditEntry{Sequence: e.Sequence, ID: e.ID, Actor: e.Actor, Kind: e.Kind, Subject: e.Subject, At: e.At, Version: e.Scope.Version, ReviewID: e.ReviewID, AppID: e.AppID}
	a.CheckID, a.CheckState = e.CheckID, e.CheckState
	initial := e
	if id, ok := strings.CutPrefix(e.ID, "result-"); ok {
		if p, found := parents[id]; found {
			initial = p
			a.RelatedID = id
		}
	}
	a.OTPVerified = initial.OTPVerified
	a.Operation = initial.Operation
	a.Reason = initial.Reason
	if a.AppID == 0 {
		a.AppID = initial.AppID
	}
	if initial.Kind == "publishing" {
		a.Task = initial.Subject
		a.Agent = initial.Agent
		a.Workspace = initial.Workspace
		a.Pull = numbers[initial.ID]
	}
	if e.Kind == "merged" {
		a.MergeSHA = e.Subject
	}
	change := initial.Change
	if p, ok := parents[initial.Subject]; ok && p.Kind == "request" && change == nil {
		change = p.Change
		a.RelatedID = p.ID
	}
	if change != nil {
		a.Requester = change.Evidence.Requester.User
		a.Beneficiary = change.Login
		a.Permission = change.Permission
		a.Template = change.Template
		a.Repairs = change.Repairs
		a.Missing = change.Missing
		a.Sensitive = change.Sensitive
		if change.Evidence.Kind == "pull" || change.Evidence.Kind == "publication" {
			a.Pull = change.Evidence.Number
			a.Head = change.Evidence.Head
			a.Base = change.Evidence.Base
			a.Reviewers = change.Reviewers
			a.OwnerVote, a.SecurityVote = change.OwnerVote, change.SecurityVote
		}
	}
	return a
}

func (e Event) matchesPublication(result Event) bool {
	return e.Kind == "publishing" && e.Scope == result.Scope && result.ID == "result-"+e.ID
}
