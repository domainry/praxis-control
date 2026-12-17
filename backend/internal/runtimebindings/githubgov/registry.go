package githubgov

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

type configuration struct {
	Templates    map[string]gov.Protection
	Repositories []Managed
}

type Managed struct {
	InitialHead                       gov.BranchHead
	eligible, epochs                  map[string]int64
	CodeBotID                         int64
	VerifyBypass                      bool
	OwnerTeam, SecurityTeam           *ReviewTeam
	OwnerReviewers, SecurityReviewers []string
	Template                          string
	Auditors                          map[string]bool
	SelfServiceRead                   bool
	Code                              Installation
	PublisherKey                      []byte
	Agents                            map[string]bool
	Teams                             map[int64]string
	ReviewApp                         ReviewApp
	Merge                             Installation
	MergeBotID                        int64
	Protection                        *gov.Protection
	MergeAppID                        int64
	Scope                             gov.Scope
	FullName                          string
	Admin                             Installation
	Frozen                            bool
	Accounts                          map[string]int64
	Grants                            []gov.Grant
}
type Registry struct {
	Links     gov.AccountStore
	Journal   gov.Journal
	Entries   []Managed
	Transport http.RoundTripper
}

var namePattern = regexp.MustCompile("^[A-Za-z0-9-]+/[A-Za-z0-9_.-]+$")

func Load(path string) (Registry, error) {
	var registry Registry
	if path == "" {
		return registry, nil
	}
	file, err := os.Open(path)
	if err != nil {
		return registry, err
	}
	defer file.Close()
	dec := json.NewDecoder(file)
	dec.DisallowUnknownFields()
	var config configuration
	if err = dec.Decode(&config); err != nil || len(config.Repositories) == 0 || dec.Decode(new(any)) != io.EOF {
		return Registry{}, gov.ErrInvalid
	}
	if !consistentIdentities(config.Repositories) {
		return Registry{}, gov.ErrInvalid
	}
	registry.Entries = config.Repositories
	for name := range config.Templates {
		if name == "" || strings.TrimSpace(name) != name || len(name) > 100 || strings.ContainsAny(name, "\r\n\t") {
			return Registry{}, gov.ErrInvalid
		}
	}
	ids := map[int64]bool{}
	names := map[string]bool{}
	for i := range registry.Entries {
		m := &registry.Entries[i]
		if m.Template != "" {
			protection, ok := config.Templates[m.Template]
			if !ok || m.Protection != nil {
				return Registry{}, gov.ErrInvalid
			}
			m.Protection = &protection
		}
		name := strings.ToLower(m.FullName)
		if !m.Scope.Valid() || ids[m.Scope.RepoID] || names[name] || !namePattern.MatchString(m.FullName) || !m.validApplications() {
			return Registry{}, gov.ErrInvalid
		}
		ids[m.Scope.RepoID] = true
		names[name] = true
		people := map[int64]bool{}
		for u, id := range m.Accounts {
			if u == "" || id < 0 || id > 0 && (people[id] || id == m.CodeBotID || id == m.MergeBotID) || id == 0 && m.ReviewApp.ClientID == "" {
				return Registry{}, gov.ErrInvalid
			}
			people[id] = true
		}
		if (m.OwnerTeam != nil || m.SecurityTeam != nil) && (m.Protection == nil || len(m.Protection.SensitivePaths) == 0) {
			return Registry{}, gov.ErrInvalid
		}
		if m.Protection != nil && len(m.Protection.SensitivePaths) > 0 && !m.validReviewers() {
			return Registry{}, gov.ErrInvalid
		}
		for _, g := range m.Grants {
			switch g.Action {
			case gov.Read, gov.Publish, gov.Merge, gov.Manage, gov.Review:
			default:
				return Registry{}, gov.ErrInvalid
			}
			if _, ok := m.Accounts[g.User]; g.Scope != m.Scope || g.User == "" || !ok || g.TeamID != 0 {
				return Registry{}, gov.ErrInvalid
			}
		}
		m.eligible = m.Accounts
		m.Accounts = nil
	}
	attachLimits(registry.Entries)
	return registry, nil
}

// An inventory-only installation may omit both write identities.
func (m Managed) validApplications() bool {
	if m.Admin == (Installation{}) || m.Merge.AppID != m.MergeAppID {
		return false
	}
	if m.Code.AppID != 0 && (m.CodeBotID <= 0 || m.CodeBotID == m.MergeBotID) {
		return false
	}
	apps, installs, keys := map[int64]bool{}, map[int64]bool{}, map[string]bool{}
	for _, app := range []Installation{m.Admin, m.Merge, m.Code} {
		if app == (Installation{}) {
			continue
		}
		key := filepath.Clean(app.KeyFile)
		if app.AppID <= 0 || app.InstallationID <= 0 || key == "." {
			return false
		}
		if apps[app.AppID] || installs[app.InstallationID] || keys[key] {
			return false
		}
		apps[app.AppID], installs[app.InstallationID], keys[key] = true, true, true
	}
	if m.Protection != nil {
		for _, app := range []Installation{m.Admin, m.Code, m.Merge} {
			if app.AppID == 0 {
				continue
			}
			hook := filepath.Clean(app.WebhookSecretFile)
			if hook == "." || keys[hook] {
				return false
			}
			keys[hook] = true
		}
		if _, err := m.Protection.Rulesets(m.MergeAppID); err != nil || m.MergeBotID <= 0 || !m.InitialHead.Valid() {
			return false
		}
	}
	return true
}

func (r Registry) reader(ctx context.Context, m Managed) (Client, error) {
	perms := map[string]string{"administration": "read", "pull_requests": "read"}
	if len(m.Teams) > 0 || m.OwnerTeam != nil || m.SecurityTeam != nil {
		perms["members"] = "read"
	}
	api, err := m.Admin.scoped(ctx, m.Scope, Governance, r.Transport, perms)
	if err == nil && m.VerifyBypass && m.Protection != nil {
		api.ruleVerifier = func(ctx context.Context, s gov.Scope) (Client, error) {
			if s != m.Scope {
				return Client{}, gov.ErrDenied
			}
			return m.Admin.scoped(ctx, s, Governance, r.Transport, map[string]string{"administration": "write"})
		}
	}
	return api, err
}
func (r Registry) Authorize(ctx context.Context, tenant, user, origin, path, operation string) error {
	u, err := url.Parse(origin)
	if err != nil {
		return gov.ErrDenied
	}
	host := strings.TrimSuffix(strings.ToLower(u.Hostname()), ".")
	if host != "github.com" && host != "www.github.com" && host != "api.github.com" {
		return nil
	}
	name := strings.TrimSuffix(strings.ToLower(strings.TrimPrefix(path, "/")), ".git")
	enforce := false
	for _, m := range r.Entries {
		if m.Scope.Tenant == tenant {
			enforce = true
		}
		if strings.ToLower(m.FullName) != name {
			continue
		}
		m, err := r.Linked(ctx, m)
		if err != nil {
			return gov.ErrDenied
		}
		var state gov.State
		id := m.Accounts[user]
		if operation != "fetch" || m.Scope.Tenant != tenant || m.Frozen || id <= 0 {
			return gov.ErrDenied
		}
		if r.Journal != nil {
			events, err := r.Journal.Events(ctx, tenant, m.Scope.RepoID)
			if err != nil {
				return gov.ErrDenied
			}
			state = gov.Project(m.Scope, events, time.Now())
			if state.Frozen {
				return gov.ErrDenied
			}
			m.Grants = append(append([]gov.Grant{}, m.Grants...), state.Grants...)
		}
		api, err := r.reader(ctx, m)
		if err != nil {
			return gov.ErrDenied
		}
		repoInfo, err := api.Inspect(ctx, m.Scope)
		if err != nil || !strings.EqualFold(repoInfo.FullName, m.FullName) {
			return gov.ErrDenied
		}
		people, err := list[Collaborator](ctx, api, m.Scope, Governance, repo(m.Scope)+"/collaborators")
		if err != nil {
			return gov.ErrDenied
		}
		for _, person := range people {
			if person.ID != id || person.Type != "User" || !person.Permissions["pull"] {
				continue
			}
			access := m.access(user, people)
			api.addTeamReads(ctx, m, state, repoInfo, &access)
			if access.Allows(m.Scope, gov.Read, time.Now()) {
				return nil
			}
		}
		return gov.ErrDenied
	}
	if enforce {
		return gov.ErrDenied
	}
	return nil
}

type TaskOrigin struct {
	Initiator, Agent, Workspace, Task string
}
type Pull struct {
	Origin      *TaskOrigin
	Independent bool
	Number      int64
	Title       string
	User        User
	Draft       bool
	Head, Base  struct {
		Ref, SHA string
		Repo     Repository
	}
}
type Summary struct {
	OwnerTeam, SecurityTeam *ReviewTeam
	Template                string
	CanManage               bool
	CanAudit                bool
	SelfRead                *ReadRequest
	AvailableTeams          map[int64]string
	ReviewClientID          string
	CanReview, CanMerge     bool
	Plan                    *Plan
	State                   gov.State
	Accounts                map[string]int64

	ID        int64
	FullName  string
	Frozen    bool
	Inventory Inventory
	Pulls     []Pull
	Status    string
	RetryAt   string `json:",omitempty"`
}

func (r Registry) Dashboard(ctx context.Context, tenant string, id int64) (any, error) {
	return r.View(ctx, tenant, "", id, true)
}
func (r Registry) memberAccess(ctx context.Context, m Managed, user string) gov.Access {
	api, err := r.reader(ctx, m)
	if err != nil {
		return gov.Access{}
	}
	info, err := api.Inspect(ctx, m.Scope)
	if err != nil || !strings.EqualFold(info.FullName, m.FullName) {
		return gov.Access{}
	}
	people, err := list[Collaborator](ctx, api, m.Scope, Governance, repo(m.Scope)+"/collaborators")
	if err != nil {
		return gov.Access{}
	}
	return m.access(user, people)
}

func (r Registry) View(ctx context.Context, tenant, user string, id int64, admin bool) (any, error) {
	result := []Summary{}
	var links map[string]gov.AccountLink
	for _, m := range r.Entries {
		if m.Scope.Tenant != tenant {
			continue
		}
		if m.eligible != nil && links == nil {
			var err error
			links, err = r.activeAccounts(ctx, tenant)
			if err != nil {
				return nil, err
			}
		}
		m = m.withLinks(links)
		row := Summary{ID: m.Scope.RepoID, FullName: m.FullName, Frozen: m.Frozen, Status: "configured"}
		if admin {
			row.Template = m.Template
			row.OwnerTeam = m.OwnerTeam
			row.SecurityTeam = m.SecurityTeam
		}
		if !admin {
			if m.Frozen || m.Accounts[user] <= 0 {
				continue
			}
			now := time.Now()
			reviewer := m.mayInspectPull(user, now)
			if !m.SelfServiceRead && !reviewer {
				continue
			}
			if id != m.Scope.RepoID || !reviewer {
				var state gov.State
				if r.Journal != nil {
					events, err := r.Journal.Events(ctx, tenant, m.Scope.RepoID)
					if err != nil {
						continue
					}
					state = gov.Project(m.Scope, events, now)
					if state.Frozen {
						continue
					}
				}
				actor := r.memberAccess(ctx, m, user)
				own := m.selfRead(actor, state, now)
				if own == nil && !(m.ReviewApp.ClientID != "" && actor.Allows(m.Scope, gov.Review, now)) && !actor.Allows(m.Scope, gov.Merge, now) {
					continue
				}
				if id == m.Scope.RepoID {
					row.SelfRead = own
					row.State = gov.State{Revision: state.Revision, Tickets: map[string]*gov.Ticket{}}
					row.Status = "access"
				}
				result = append(result, row)
				continue
			}
		}
		if id == m.Scope.RepoID {
			var events []gov.Event
			if r.Journal != nil {
				var err error
				events, err = r.Journal.Events(ctx, tenant, id)
				if err != nil {
					return nil, err
				}
				row.State = gov.Project(m.Scope, events, time.Now())
				row.Frozen = m.Frozen || row.State.Frozen
				row.Accounts = m.Accounts
				if admin {
					row.AvailableTeams = m.Teams
				}
				row.CanAudit = admin && m.Auditors[user]
			}
			api, err := r.reader(ctx, m)
			if err == nil {
				row.Inventory, err = api.Inventory(ctx, m.Scope)
				if err == nil && m.Protection != nil {
					row.Plan, err = m.protectionPreview(row.Inventory, row.State)
				}
				if row.Inventory.Repository.ID == m.Scope.RepoID && strings.EqualFold(m.FullName, row.Inventory.Repository.FullName) {
					var pullErr error
					row.Pulls, pullErr = list[Pull](ctx, api, m.Scope, Governance, repo(m.Scope)+"/pulls")
					for i, p := range row.Pulls {
						x := pullSnapshot{Inventory: row.Inventory, Pull: pullDetails{Pull: p}}
						row.Pulls[i].Origin = x.taskOrigin(m, events)
						row.Pulls[i].Independent = x.independent(m, events, user)
					}
					if err == nil {
						err = pullErr
					}
				}
			}
			row.Status = "inventory"
			if err != nil {
				row.Status = "unverified"
				var failure *Failure
				if errors.As(err, &failure) && failure.Status == 403 {
					row.Status = "forbidden"
				}
				if failure != nil && failure.PlanRequired {
					row.Status = "plan"
				}
				if failure != nil && !failure.RetryAt.IsZero() {
					row.RetryAt = failure.RetryAt.UTC().Format(time.RFC3339Nano)
					row.Status = "retry"
				}
			}
		}
		if id == m.Scope.RepoID {
			row.SelfRead = m.selfRead(m.access(user, row.Inventory.People), row.State, time.Now())
			m.Grants = append(append([]gov.Grant{}, m.Grants...), row.State.Grants...)
			actor := m.access(user, row.Inventory.People)
			row.CanManage = admin && actor.Allows(m.Scope, gov.Manage, time.Now())
			row.CanReview = actor.Allows(m.Scope, gov.Review, time.Now()) && m.ReviewApp.ClientID != ""
			row.CanMerge = actor.Allows(m.Scope, gov.Merge, time.Now())
			if row.CanReview {
				row.ReviewClientID = m.ReviewApp.ClientID
			}
			if !admin && (row.Frozen || !strings.EqualFold(m.FullName, row.Inventory.Repository.FullName)) {
				continue
			}
			if admin && user != "" && (row.Frozen || (!row.CanReview && !row.CanMerge && !actor.Allows(m.Scope, gov.Read, time.Now()))) {
				row.Pulls = nil
			}
			if !admin {
				row.Inventory = Inventory{}
				row.Accounts = nil

				row.State = gov.State{Revision: row.State.Revision, Tickets: map[string]*gov.Ticket{}}
				if !row.CanReview && !row.CanMerge {
					if row.SelfRead == nil {
						continue
					}
					row.Plan = nil
					row.Pulls = nil
					row.Status = "access"
				}
			}
		}
		row.Inventory.redactRuleDetails()
		result = append(result, row)
	}
	return result, nil
}
