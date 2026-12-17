package githubgov

import (
	"context"
	"log/slog"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func pendingCommands(events []gov.Event) map[string]gov.Event {
	pending := map[string]gov.Event{}
	for _, event := range events {
		switch event.Kind {
		case "executing", "publishing", "revoking":
			pending[event.ID] = event
		default:
			if strings.HasPrefix(event.ID, "result-") {
				delete(pending, strings.TrimPrefix(event.ID, "result-"))
			}
		}
	}
	return pending
}

// Recover by observing, never by replaying a possibly completed external write.
func (r Registry) recover(ctx context.Context, m Managed, now time.Time) error {
	events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
	if err != nil {
		return err
	}
	for _, e := range pendingCommands(events) {
		if now.Sub(e.At) < 5*time.Minute {
			continue
		}
		result := gov.Event{Scope: e.Scope, ID: "result-" + e.ID, Kind: "unverified", Actor: "reconciliation", Subject: e.Subject, At: now, Sequence: int64(len(events) + 1), Digest: e.Digest}
		if e.Scope == m.Scope && e.Kind == "executing" {
			api, err := r.reader(ctx, m)
			if err == nil {
				if e.Change != nil && e.Change.Evidence.Kind == "pull" && e.Operation == "merge" {
					proof := e.Change.Evidence
					var pr pullDetails
					if api.call(ctx, m.Scope, Governance, 0, "GET", pullPath(m.Scope, proof.Number), nil, &pr) == nil && pr.confirmedMerge(m, proof.Number, proof.Head, proof.Branch) && r.squashParent(ctx, m, pr.MergeSHA, proof.Base) {
						result.HeadCheck = mergeHeadCheck(proof, pr.MergeSHA)
						result.Kind = "merged"
						result.Subject = pr.MergeSHA
					}
				} else if ticket := gov.Project(m.Scope, events, now).Tickets[e.Subject]; ticket != nil && ticket.Request.Evidence.Kind == "policy" {
					inv, err := api.Inventory(ctx, m.Scope)
					if err == nil {
						if plan, err := m.plan(inv); err == nil && plan.Current && digest(m.Protection) == digest(ticket.Request.Protection) {
							result.Kind = "applied"
						}
					}
				}
			}
		}
		return r.appendResult(ctx, events, result)
	}
	return nil
}
func (r Registry) auditDrift(ctx context.Context, m Managed, now time.Time) error {
	if m.Protection == nil {
		return nil
	}
	events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
	if err != nil {
		return err
	}
	var last gov.Event
	var inspection *gov.RuleInspection
	for _, e := range events {
		if e.Scope == m.Scope && (e.Kind == "drift" || e.Kind == "rules-verified" || e.Kind == "inspection-failed") {
			last = e
		}
	}
	kind := "inspection-failed"
	api, err := r.reader(ctx, m)
	if err == nil {
		inv, err := api.Inventory(ctx, m.Scope)
		if err == nil {
			if plan, err := m.protectionPreview(inv, gov.Project(m.Scope, events, now)); err == nil {
				inspection = &gov.RuleInspection{Missing: plan.Missing, Conflicts: plan.Conflicts, Inactive: plan.Inactive, HiddenBypass: plan.HiddenBypass, MergeBlock: plan.MergeBlock, Repairs: plan.Repairs}
				kind = "drift"
				if len(plan.HiddenBypass) > 0 || plan.MergeBlock == "unverified" {
					kind = "inspection-failed"
				} else if plan.Current {
					kind = "rules-verified"
				}
			}
		}
	}
	if last.Kind == kind && digest(last.Inspection) == digest(inspection) {
		return nil
	}
	if kind != "rules-verified" {
		slog.Warn("GitHub branch protection requires review", "repository_id", m.Scope.RepoID, "status", kind)
	}
	fp := digest([]any{m.Scope, kind, inspection, len(events)})
	return r.Journal.Append(ctx, gov.Event{Scope: m.Scope, Sequence: int64(len(events) + 1), Kind: kind, Inspection: inspection, Actor: "reconciliation", At: now, ID: "audit-" + fp, Digest: fp, Subject: m.FullName})
}
func (r Registry) Reconcile(ctx context.Context) {
	tick := time.NewTicker(time.Minute)
	defer tick.Stop()
	var next time.Time
	for {
		now := time.Now().UTC()
		for _, m := range r.Entries {
			if ctx.Err() != nil {
				return
			}
			op, cancel := context.WithTimeout(ctx, 45*time.Second)
			linked, err := r.Linked(op, m)
			if err == nil {
				m = linked
				err = r.recover(op, m, now)
			}
			if err == nil && m.Protection != nil {
				if headErr := r.auditHead(op, m, now); headErr != nil {
					slog.Warn("GitHub head inspection incomplete", "repository_id", m.Scope.RepoID)
				}
			}
			if err == nil {
				err = r.expire(op, m, now)
			}
			if err == nil && !now.Before(next) {
				err = r.auditDrift(op, m, now)
			}
			if err != nil {
				slog.Warn("GitHub reconciliation incomplete", "repository_id", m.Scope.RepoID)
			}
			cancel()
		}
		if !now.Before(next) {
			next = now.Add(5 * time.Minute)
		}
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
		}
	}
}
