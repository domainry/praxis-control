package githubgov

import (
	"context"
	"errors"
	"regexp"
	"strconv"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type pullDetails struct {
	Pull
	State          string
	Merged         bool
	MergedBy       User   `json:"merged_by"`
	MergeSHA       string `json:"merge_commit_sha"`
	Mergeable      *bool
	MergeableState string `json:"mergeable_state"`
	ChangedFiles   int    `json:"changed_files"`
}
type changedFile struct {
	Filename, SHA, Status string
	Previous              string `json:"previous_filename"`
}
type nativeReview struct {
	ID     int64
	User   User
	State  string
	Commit string `json:"commit_id"`
}
type pullSnapshot struct {
	Roles     reviewRoles
	Inventory Inventory
	Pull      pullDetails
	Plan      *Plan
	Files     []changedFile
	Reviews   []nativeReview
}

var commitPattern = regexp.MustCompile("^[0-9a-f]{40}$")

func pullPath(s gov.Scope, n int64) string { return repo(s) + "/pulls/" + strconv.FormatInt(n, 10) }
func (c Client) pullSnapshot(ctx context.Context, m Managed, n int64) (pullSnapshot, error) {
	var x pullSnapshot
	if n <= 0 {
		return x, gov.ErrInvalid
	}
	inv, err := c.Inventory(ctx, m.Scope)
	if err != nil {
		return x, err
	}
	plan, err := m.plan(inv)
	if err != nil || !plan.Current {
		return x, gov.ErrStale
	}
	x.Inventory = inv
	x.Plan = plan
	path := pullPath(m.Scope, n)
	if err = c.call(ctx, m.Scope, Governance, 0, "GET", path, nil, &x.Pull); err != nil {
		return x, err
	}
	p := x.Pull
	// Restrict the initial merge path to same-repository PRs into the default branch.
	if p.Number != n || p.Draft || p.State != "open" || p.Merged || p.User.ID <= 0 || p.Head.Repo.ID != m.Scope.RepoID || p.Base.Repo.ID != m.Scope.RepoID || p.Base.Ref != inv.Repository.DefaultBranch || !commitPattern.MatchString(p.Head.SHA) || !commitPattern.MatchString(p.Base.SHA) || p.ChangedFiles < 1 {
		return x, gov.ErrDenied
	}
	x.Files, err = list[changedFile](ctx, c, m.Scope, Governance, path+"/files")
	if err != nil || len(x.Files) != p.ChangedFiles {
		return x, gov.ErrStale
	}
	for _, f := range x.Files {
		if f.Filename == "" || (f.Status == "renamed" && f.Previous == "") {
			return x, gov.ErrStale
		}
		for _, file := range []string{f.Filename, f.Previous} {
			name := "/" + strings.ToLower(file)
			if strings.Contains(name, "/.github/") || strings.Contains(name, "/.praxis/") || strings.HasSuffix(name, "/codeowners") {
				return x, gov.ErrDenied
			}
		}
	}
	if x.sensitive(m) {
		x.Roles, err = c.resolveReviewRoles(ctx, m, inv)
		if err != nil {
			return x, err
		}
	}
	x.Reviews, err = list[nativeReview](ctx, c, m.Scope, Governance, path+"/reviews")
	return x, err
}
func (x pullSnapshot) fingerprint(m Managed) string {
	return digest([]any{x.Plan.Fingerprint, x.Roles, x.Inventory.People, m.Grants, m.Accounts, m.epochs, x.Pull.Number, x.Pull.User.ID, x.Pull.User.Type, x.Pull.Head.Ref, x.Pull.Head.SHA, x.Pull.Base.SHA, x.Pull.Base.Ref, x.Files, x.Reviews})
}

type checkRun struct {
	External                 string `json:"external_id"`
	ID                       int64
	App                      struct{ ID int64 }
	Name, Conclusion, Status string
	Head                     string `json:"head_sha"`
}

func (check checkRun) matches(m Managed, head, external, conclusion string) bool {
	return check.ID > 0 && check.App.ID == m.MergeAppID && check.Head == head && check.External == external && check.Name == gov.ApprovalCheck && check.Status == "completed" && check.Conclusion == conclusion
}

func (c Client) verifyChecks(ctx context.Context, m Managed, head string, approval int64) error {
	failed, err := c.failedChecks(ctx, m, head, approval)
	if err != nil {
		return err
	}
	if len(failed) != 0 {
		return gov.ErrDenied
	}
	return nil
}
func (c Client) failedChecks(ctx context.Context, m Managed, head string, approval int64) ([]string, error) {
	var checks struct {
		Total int        `json:"total_count"`
		Runs  []checkRun `json:"check_runs"`
	}
	if err := c.call(ctx, m.Scope, Merger, 0, "GET", repo(m.Scope)+"/commits/"+head+"/check-runs?filter=latest&per_page=100", nil, &checks); err != nil {
		return nil, err
	}
	if checks.Total != len(checks.Runs) {
		return nil, gov.ErrStale
	}
	required := append([]gov.Check{}, m.Protection.CI...)
	if approval != 0 {
		required = append(required, gov.Check{Context: gov.ApprovalCheck, AppID: m.MergeAppID})
	}
	failed := []string{}
	for _, requiredCheck := range required {
		matches := 0
		for _, run := range checks.Runs {
			if run.Name != requiredCheck.Context || run.App.ID != requiredCheck.AppID {
				continue
			}
			if run.Head != head || run.Status != "completed" || run.Conclusion != "success" || run.Name == gov.ApprovalCheck && run.ID != approval {
				matches = -1
				break
			}
			matches++
		}
		if matches != 1 {
			failed = append(failed, requiredCheck.Context)
		}
	}
	return failed, nil
}
func (r Registry) merge(ctx context.Context, m Managed, actor string, n int64, expected string, seq int64, result *gov.Event) (string, error) {
	if m.Merge.AppID != m.MergeAppID || m.MergeBotID <= 0 || m.Merge.AppID == m.Admin.AppID {
		return "", gov.ErrInvalid
	}
	reader, err := r.reader(ctx, m)
	if err != nil {
		return "", err
	}
	api, err := m.Merge.scoped(ctx, m.Scope, Merger, r.Transport, map[string]string{"checks": "write"})
	if err != nil {
		return "", err
	}
	verify := func() (pullDetails, error) {
		x, err := reader.pullSnapshot(ctx, m, n)
		if err != nil {
			return pullDetails{}, err
		}
		if !r.unchanged(ctx, m) || x.fingerprint(m) != expected || !m.access(actor, x.Inventory.People).Allows(m.Scope, gov.Merge, time.Now()) {
			return pullDetails{}, gov.ErrDenied
		}
		events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
		if err != nil || !x.independent(m, events, actor) || !x.approval(m, actor, events, time.Now()).ready() || int64(len(events)) < seq || gov.Project(m.Scope, events, time.Now()).Frozen {
			return pullDetails{}, gov.ErrStale
		}
		for _, event := range events[seq:] {
			if event.Kind != "invalidate" {
				return pullDetails{}, gov.ErrStale
			}
		}
		return x.Pull, nil
	}
	p, err := verify()
	if err != nil {
		return "", err
	}
	head := p.Head.SHA
	if err = api.verifyChecks(ctx, m, head, 0); err != nil {
		return "", err
	}
	var check checkRun
	if err = api.call(ctx, m.Scope, Merger, 0, "POST", repo(m.Scope)+"/check-runs", map[string]any{"name": gov.ApprovalCheck, "head_sha": head, "external_id": expected, "status": "completed", "conclusion": "success"}, &check); err != nil {
		return "", err
	}
	if !check.matches(m, head, expected, "success") {
		return "", gov.ErrStale
	}
	result.CheckID = check.ID
	result.CheckState = "success"
	// Never leave a known stale green check when the second authorization
	// fails. After a merge request has been sent its outcome may be unknown.
	submitted := false
	defer func() {
		if submitted {
			return
		}
		result.CheckState = "withdrawal-unconfirmed"
		cleanup, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
		defer cancel()
		var updated checkRun
		if api.call(cleanup, m.Scope, Merger, 0, "PATCH", repo(m.Scope)+"/check-runs/"+strconv.FormatInt(check.ID, 10), map[string]string{"status": "completed", "conclusion": "failure"}, &updated) == nil && updated.ID == check.ID && updated.matches(m, head, expected, "failure") {
			result.CheckState = "withdrawn"
		}
	}()
	mergeOnly, err := m.Merge.scoped(ctx, m.Scope, Merger, r.Transport, map[string]string{"contents": "write"})
	if err != nil {
		return "", err
	}
	p, err = verify()
	if err != nil {
		return "", err
	}
	if p.MergeableState != "clean" {
		return "", gov.ErrDenied
	}
	if err = api.verifyChecks(ctx, m, head, check.ID); err != nil {
		return "", err
	}
	path := pullPath(m.Scope, n)
	var response struct {
		Merged bool
		SHA    string
	}
	live, err := r.readHead(ctx, m, p.Base.Ref)
	if err != nil || live.SHA != p.Base.SHA {
		return "", gov.ErrStale
	}
	// The last checks request can race a freeze or an account unlink.
	events, err := r.Journal.Events(ctx, m.Scope.Tenant, m.Scope.RepoID)
	if err != nil || gov.Project(m.Scope, events, time.Now()).Frozen || !r.unchanged(ctx, m) {
		return "", gov.ErrStale
	}
	submitted = true
	writeErr := mergeOnly.call(ctx, m.Scope, Merger, 0, "PUT", path+"/merge", map[string]string{"sha": head, "merge_method": "squash"}, &response)
	var actual pullDetails
	if err = reader.call(ctx, m.Scope, Governance, 0, "GET", path, nil, &actual); err != nil {
		return "", err
	}
	if !actual.confirmedMerge(m, n, head, p.Base.Ref) || writeErr == nil && (!response.Merged || actual.MergeSHA != response.SHA) {
		return "", errors.New("merge not confirmed")
	}
	if !r.squashParent(ctx, m, actual.MergeSHA, p.Base.SHA) {
		return "", gov.ErrStale
	}
	return actual.MergeSHA, nil
}

func (x pullSnapshot) policy(m Managed) string {
	return digest([]any{x.Plan.Fingerprint, x.Roles, m.Accounts, m.epochs, m.Grants, x.Inventory.People})
}

// Only a unique signed publication receipt for the current head, base and
// Code bot establishes provenance. Never trust PR titles or branch names alone.
func (x pullSnapshot) taskOrigin(m Managed, events []gov.Event) *TaskOrigin {
	p := x.Pull
	if p.User.Type != "Bot" || p.User.ID <= 0 || p.User.ID != m.CodeBotID || p.Head.Repo.ID != m.Scope.RepoID || p.Base.Repo.ID != m.Scope.RepoID {
		return nil
	}
	var origin *TaskOrigin
	for _, e := range events {
		if e.Kind != "published" || e.Subject != strconv.FormatInt(p.Number, 10) {
			continue
		}
		if origin != nil || e.Scope != m.Scope || e.Change == nil || e.AppID != m.Code.AppID || e.AppID <= 0 || e.Agent == "" || e.Workspace == "" || e.Change.JobTask == "" {
			return nil
		}
		proof := e.Change.Evidence
		if proof.Scope != m.Scope || proof.Kind != "publication" || proof.Number != p.Number || proof.Requester != m.identity(e.Actor) || proof.Requester.GitHubID <= 0 || proof.AuthorID != p.User.ID {
			return nil
		}
		if p.Head.Ref != "praxis/"+e.Change.JobTask || p.Head.SHA != proof.Head || p.Base.Ref != proof.Branch || p.Base.SHA != proof.Base {
			return nil
		}
		origin = &TaskOrigin{Initiator: e.Actor, Agent: e.Agent, Workspace: e.Workspace, Task: e.Change.JobTask}
	}
	return origin
}

func (x pullSnapshot) independent(m Managed, events []gov.Event, user string) bool {
	p := x.Pull
	if p.User.ID <= 0 || m.Accounts[user] <= 0 || p.User.ID == m.Accounts[user] {
		return false
	}
	if p.User.Type == "User" {
		if strings.HasPrefix(p.Head.Ref, "praxis/") {
			return false
		}
		for _, e := range events {
			if e.Kind == "published" && e.Subject == strconv.FormatInt(p.Number, 10) {
				return false
			}
		}
		return true
	}
	origin := x.taskOrigin(m, events)
	if origin == nil || !m.Agents[origin.Agent] || origin.Initiator == user || m.Accounts[origin.Initiator] == m.Accounts[user] {
		return false
	}
	now := time.Now()
	actor := m.access(origin.Initiator, x.Inventory.People)
	return actor.Allows(m.Scope, gov.Read, now) && actor.Allows(m.Scope, gov.Publish, now)
}

func (pr pullDetails) confirmedMerge(m Managed, number int64, head, branch string) bool {
	return pr.Merged && pr.Number == number && pr.Base.Repo.ID == m.Scope.RepoID && pr.Head.Repo.ID == m.Scope.RepoID && pr.Base.Ref == branch && pr.MergedBy.ID == m.MergeBotID && m.MergeBotID > 0 && pr.Head.SHA == head && commitPattern.MatchString(pr.MergeSHA)
}
