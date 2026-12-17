package runtimecontrol

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"io"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type workflowCommand struct {
	Tenant, Source, ID, Reviewer, Decision, Note, Nonce, Run string
	At, Revision                                             int64
	Tools                                                    []string
	Confirmed                                                bool
}
type workflowSource struct{ Key, Name, Metric, Result string }
type workflowItem struct {
	Source, ID, Applicant, ApplicantName, Manager, Title, Reason, Period string
	Created, Value, Revision                                             int64
	Details, Tools                                                       []string
	RequiresTools                                                        bool
}
type workflowBatch struct {
	Sources []workflowSource
	Items   []workflowItem
	Applied bool
}

// The private endpoint accepts only short-lived, service-specific signed
// commands. A retry is bound to the same immutable request and decision.
func workflowEndpoint(handle func(context.Context, workflowCommand) (workflowBatch, error)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		key := os.Getenv("PRAXIS_WORKFLOW_KEY")
		raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
		h := hmac.New(sha256.New, []byte(key))
		h.Write(raw)
		var q workflowCommand
		now := time.Now().Unix()
		if len(key) < 32 || r.Method != "POST" || err != nil || !hmac.Equal([]byte(hex.EncodeToString(h.Sum(nil))), []byte(r.Header.Get("X-Workflow-MAC"))) || json.Unmarshal(raw, &q) != nil || q.At < now-60 || q.At > now+60 || len(q.Nonce) != 32 || q.Tenant == "" || q.ID != "" && (q.Reviewer == "" || q.Run == "" || q.Decision != "approved" && q.Decision != "rejected") {
			w.WriteHeader(403)
			return
		}
		result, err := handle(r.Context(), q)
		if err != nil {
			w.WriteHeader(409)
			return
		}
		body, err := json.Marshal(result)
		if err != nil {
			w.WriteHeader(500)
			return
		}
		h.Reset()
		h.Write([]byte(q.Nonce))
		h.Write(body)
		w.Header().Set("X-Workflow-MAC", hex.EncodeToString(h.Sum(nil)))
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		w.Write(body)
	}
}

type GitHubWorkflow struct {
	Journal      gov.Journal
	Repositories map[gov.Scope]string
}

func WorkflowEndpoint(repo interface {
	ProjectPlan(context.Context, string, string, bool, string, *domain.ProjectChange) (domain.ProjectPlan, error)
}, github GitHubWorkflow) http.HandlerFunc {
	return workflowEndpoint(func(ctx context.Context, q workflowCommand) (workflowBatch, error) {
		b := workflowBatch{Sources: []workflowSource{{"control.repository", "仓库权限", "申请天数", "按申请范围授予仓库权限"}, {"control.permanent", "仓库永久授权", "", "授予永久仓库权限"}, {"control.cloud", "云开发机开通", "CPU 核数", "进入云开发机开通队列"}, {"control.upgrade", "开发机资源调整", "CPU 核数", "进入资源调整核验队列"}}}
		if q.ID == "" || strings.HasPrefix(q.Source, "control.github.") {
			if err := github.collect(ctx, q, &b); err != nil || q.ID != "" {
				return b, err
			}
		}
		p, e := repo.ProjectPlan(ctx, q.Tenant, "workflow", true, "", nil)
		if e != nil {
			return b, e
		}
		for _, r := range p.Requests {
			if q.ID == "" && r.State != "pending" || q.ID != "" && q.ID != r.ID {
				continue
			}
			item := workflowItem{ID: r.ID, Source: "control.repository", Applicant: r.User, ApplicantName: r.ApplicantName, Manager: r.Manager, Created: r.Created, Reason: r.Reason, Value: int64(r.Days), Title: "仓库权限 · " + r.Repo, Details: []string{r.Access}}
			if r.Permanent {
				item.Details = append(item.Details, "永久授权")
				item.Source = "control.permanent"
			}
			if r.CPU > 0 {
				item.Source = "control.upgrade"
				name := "资源调整"
				if r.Cloud {
					item.Source = "control.cloud"
					name = "云开发机开通"
				}
				item.Title = fmt.Sprintf("%s · %d 核 / %d GiB", name, r.CPU, r.MemoryGiB)
				item.Value = int64(r.CPU)
				item.Details = []string{r.Profile}
				if r.Environment != nil {
					item.Details = append(item.Details, r.Environment.Name)
				}
			}
			if q.ID == "" {
				b.Items = append(b.Items, item)
				continue
			}
			if q.Source != item.Source || q.Reviewer == r.User {
				return b, domain.ErrProjectDenied
			}
			// The reconciler can advance the same approval before the workflow retries.
			approved := q.Decision == "approved" && r.CPU > 0 && (r.State == "applying" || r.State == "completed")
			if (r.State == q.Decision || approved) && r.Reviewer == q.Reviewer {
				b.Applied = true
				return b, nil
			}
			if r.State != "pending" {
				return b, domain.ErrProjectConflict
			}
			action := "reject"
			if q.Decision == "approved" {
				action = "approve"
			}
			if q.Note == "" {
				q.Note = "工作流审批通过"
			}
			_, e = repo.ProjectPlan(ctx, q.Tenant, q.Reviewer, true, "wf-"+q.Run, &domain.ProjectChange{Revision: strconv.FormatInt(p.Revision, 10), Action: action, Source: q.ID, Reason: q.Note})
			b.Applied = e == nil
			return b, e
		}
		return b, nil
	})
}

// Workflow decisions are journaled against the exact ticket and repository
// revision. They never carry a GitHub credential or authorize a remote write.
func (g GitHubWorkflow) collect(ctx context.Context, q workflowCommand, b *workflowBatch) error {
	sources := []workflowSource{
		{"control.github.access", "GitHub 临时只读", "", "等待 GitHub 身份验证与执行确认"},
		{"control.github.member", "GitHub 成员权限", "", "等待 GitHub 双人执行确认"},
		{"control.github.team", "GitHub 团队权限", "", "等待 GitHub 双人执行确认"},
		{"control.github.policy", "GitHub 保护规则", "", "等待 GitHub 双人执行确认"},
		{"control.github.unfreeze", "GitHub 仓库解冻", "", "等待 GitHub 双人执行确认"},
	}
	labels := map[string]string{}
	for scope, name := range g.Repositories {
		if scope.Tenant != q.Tenant {
			continue
		}
		if len(labels) == 0 {
			for _, src := range sources {
				labels[src.Key] = src.Name
			}
			b.Sources = append(b.Sources, sources...)
		}
		events, e := g.Journal.Events(ctx, q.Tenant, scope.RepoID)
		if e != nil {
			return e
		}
		now := time.Now().UTC()
		state := gov.Project(scope, events, now)
		for _, event := range events {
			if event.Scope != scope || event.Kind != "request" {
				continue
			}
			ticket := state.Tickets[event.ID]
			if ticket == nil {
				continue
			}
			req := ticket.Request
			source := "control.github." + req.Evidence.Kind
			id := fmt.Sprintf("github:%d:%d:%s", scope.RepoID, scope.Version, event.ID)
			if labels[source] == "" {
				continue
			}
			if q.ID != "" {
				if id != q.ID || source != q.Source {
					continue
				}
				kind := "workflow-approved"
				if q.Decision == "rejected" {
					kind = "reject"
				}
				for _, old := range events {
					if old.ID == "workflow-"+q.Run && old.Kind == kind && old.Subject == event.ID && old.Actor == q.Reviewer {
						b.Applied = true
						return nil
					}
				}
				if ticket.State != "pending" || ticket.WorkflowRun != "" || q.Reviewer == req.Evidence.Requester.User || q.Reviewer == req.Login {
					return gov.ErrDenied
				}
				decision := gov.Event{ID: "workflow-" + q.Run, Scope: scope, Sequence: int64(len(events) + 1), Operation: "workflow", Kind: kind, Subject: event.ID, Actor: q.Reviewer, Reason: q.Note, At: now, Digest: event.Digest}
				if err := g.Journal.Append(ctx, decision); err != nil {
					return err
				}
				b.Applied = true
				return nil
			}
			if ticket.State != "pending" || ticket.WorkflowRun != "" {
				continue
			}
			details := []string{req.Login, req.Permission, req.Template, req.Evidence.Branch, req.Evidence.Head, "截止时间 · " + req.Evidence.Expires.Format(time.RFC3339)}
			for _, repair := range req.Repairs {
				details = append(details, repair.Name+" · "+strings.Join(repair.Changes, "、"))
			}
			b.Items = append(b.Items, workflowItem{Source: source, ID: id, Title: labels[source] + " · " + name, Reason: event.Reason, Manager: event.Manager, ApplicantName: event.ApplicantName, Applicant: req.Evidence.Requester.User, Created: event.At.UnixMilli(), Details: details})
		}
	}
	if q.ID != "" {
		return gov.ErrStale
	}
	return nil
}
