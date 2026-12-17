package runtimecontrol

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"strings"
	"time"
	"unicode"
)

var ErrProjectConflict = errors.New("project revision or state changed")
var ErrProjectDenied = errors.New("project operation denied")

type ProjectStore interface {
	ProjectPlan(context.Context, string, string, bool, string, *ProjectChange) (ProjectPlan, error)
}
type ProjectChange struct {
	Manager, ApplicantName string           `json:"-"`
	Profile                string           `json:"profile,omitempty"`
	Environment            string           `json:"environment,omitempty"`
	Access                 string           `json:"access,omitempty"`
	Permanent              bool             `json:"permanent,omitempty"`
	Days                   int              `json:"days,omitempty"`
	CPU                    int              `json:"cpu,omitempty"`
	MemoryGiB              int              `json:"memory_gib,omitempty"`
	Action                 string           `json:"action"`
	Revision               string           `json:"revision"`
	User                   string           `json:"user,omitempty"`
	Source                 string           `json:"source,omitempty"`
	Until                  string           `json:"until,omitempty"`
	Reason                 string           `json:"reason"`
	Nodes                  []ProjectNodeRef `json:"nodes,omitempty"`
	Repos                  []ProjectTarget  `json:"repos,omitempty"`
}
type ProjectNodeRef struct {
	ID string `json:"id"`
}
type ProjectNode struct {
	LastSeenAtMS              int64
	Paused                    bool
	ID, Name, Status, Blocker string
	Fresh                     bool
	Memory, Disk, CPU         uint64
}
type ProjectTarget struct {
	Access string `json:"access,omitempty"`
	ID     string `json:"id"`
}
type ProjectRepo struct{ ID, Path, Origin, Access string }
type JobPackage struct {
	Name, Role string
	Repos      []ProjectRepo
}
type ProjectSeat struct {
	User, Package, Until string
	Inherited            bool `json:",omitempty"`
}
type PersonalDevice struct{ ID, Name, Kind, Source string }
type CloudEnvironment struct {
	ID, Name string
	Image    Image
}
type CloudCatalog struct {
	Provider     string          `json:"-"`
	Mode         CodingAgentMode `json:"-"`
	Profiles     []ProjectMachine
	Environments []CloudEnvironment
}
type ProjectRequest struct {
	UpgradeDigest                                                             string `json:",omitempty"`
	PIDLimit                                                                  uint32 `json:",omitempty"`
	Manager, ApplicantName                                                    string
	Created                                                                   int64
	Profile                                                                   string            `json:",omitempty"`
	Environment                                                               *CloudEnvironment `json:",omitempty"`
	Cloud                                                                     bool
	VolumeBytes                                                               int64
	Permanent                                                                 bool
	Days, CPU, MemoryGiB                                                      int
	Access, ID, User, Repo, Package, Reason, State, Until, Reviewer, Decision string
}
type ProjectExit struct{ User, Successor, Reason, At string }
type ProjectDepartment struct{ Org, Package, Until string }

var ErrRuntimeInactive = errors.New("runtime principal is inactive")
var ErrMemberInactive = errors.New("inactive enterprise member")

type ProjectMachine struct {
	SpecDigest               string `json:"-"`
	LimitAlertAtMS           int64  `json:",omitempty"`
	PIDLimit                 uint32 `json:",omitempty"`
	DiskUsedBytes            *int64 `json:",omitempty"`
	DiskPressureLevel        int64  `json:",omitempty"`
	DiskInodesFree           *int64 `json:",omitempty"`
	DiskMeasuredAtMS         int64  `json:",omitempty"`
	ImageReference           string `json:",omitempty"`
	UpdatedAtMS              int64  `json:",omitempty"`
	NodeID                   string `json:",omitempty"`
	HomeID                   string `json:",omitempty"`
	ExecutionProfile         string
	Host, State              string
	CPU                      int
	MemoryBytes, VolumeBytes int64
}
type ProjectPlan struct {
	Hosts                 map[string]string           `json:",omitempty"`
	PausedNodes           map[string]bool             `json:",omitempty"`
	RequireIsolatedKernel bool                        `json:",omitempty"`
	Devices               map[string][]PersonalDevice `json:",omitempty"`
	CloudCatalog          *CloudCatalog               `json:",omitempty"`
	Placements            map[string][]ProjectNodeRef `json:",omitempty"`
	Machines              map[string]ProjectMachine   `json:",omitempty"`
	Departments           []ProjectDepartment

	Nodes    []ProjectNode `json:",omitempty"`
	Revision int64
	Packages []JobPackage
	Seats    []ProjectSeat
	Requests []ProjectRequest
	Exits    []ProjectExit
}

func (p ProjectPlan) Departed(user string) bool {
	for _, v := range p.Exits {
		if v.User == user {
			return true
		}
	}
	return false
}
func current(until string, now time.Time) bool {
	if until == "" {
		return true
	}
	end, err := time.Parse(time.RFC3339, until)
	return err == nil && now.Before(end)
}
func (a ProjectRequest) repositoryActive(now time.Time) bool {
	if a.Until == "" {
		return a.Permanent
	}
	return current(a.Until, now)
}

func (p ProjectPlan) Has(user, id string, now time.Time) bool {
	if p.Departed(user) {
		return false
	}
	if id == "" {
		return false
	}
	for _, pkg := range p.Packages {
		if !p.member(user, pkg.Name, now) {
			continue
		}
		for _, r := range pkg.Repos {
			if r.ID == id {
				return true
			}
		}
	}
	for _, a := range p.Requests {
		if a.Repo == id && a.User == user && a.State == "approved" && a.repositoryActive(now) {
			return true
		}
	}
	return false
}

func (p ProjectPlan) requestedWrite(user, id string, now time.Time) bool {
	for _, a := range p.Requests {
		if a.User == user && a.Repo == id && a.Access == "read_write" && a.State == "approved" && a.repositoryActive(now) {
			return true
		}
	}
	return false
}

func (c ProjectChange) Personal() bool {
	switch c.Action {
	case "request_cloud", "register_local", "register_remote", "remove_device", "request", "request_upgrade", "cleanup_space", "cancel":
		return true
	}
	return false
}

// An enrolled repository stays protected after its last member leaves. Other bindings
// for the same remote cannot be used to bypass the project's read restriction.
func (p ProjectPlan) Allows(user, id, origin, path, operation string, now time.Time) bool {
	if p.Departed(user) {
		return false
	}
	norm := func(s string) string { return strings.TrimSuffix(strings.ToLower(strings.Trim(s, "/")), ".git") }
	controlled, allowed := false, false
	for _, pkg := range p.Packages {
		for _, repo := range pkg.Repos {
			same := norm(origin) == norm(repo.Origin) && norm(path) == norm(repo.Path)
			if id == repo.ID || same {
				controlled = true
			}
			if same && id == repo.ID && (operation == "fetch" && p.Has(user, id, now) || operation == "push" && repo.Access == "read_write" && (p.member(user, pkg.Name, now) || p.requestedWrite(user, id, now))) {
				allowed = true
			}
		}
	}
	return !controlled || allowed
}
func (p *ProjectPlan) Apply(actor, key string, admin bool, c ProjectChange, repos []ProjectRepo, now time.Time) error {
	if !admin && (!c.Personal() || p.Departed(actor)) {
		return ErrProjectDenied
	}
	if strings.TrimSpace(c.Reason) == "" || !current(c.Until, now) {
		return ErrInvalid
	}

	if c.Permanent {
		if c.Action != "request" || c.Days != 0 || c.Until != "" {
			return ErrInvalid
		}
	} else if c.Action == "request" {
		if c.Days == 0 {
			c.Days = 1
		}
		if c.Days != 1 && c.Days != 7 && c.Days != 30 {
			return ErrInvalid
		}
	}
	known, writable, hasWrite := false, false, p.requestedWrite(actor, c.Source, now)
	for _, v := range p.Packages {
		for _, r := range v.Repos {
			if r.ID == c.Source {
				known = true
				if r.Access == "read_write" {
					writable = true
					hasWrite = hasWrite || p.member(actor, v.Name, now)
				}
			}
		}
	}
	switch c.Action {
	case "grant_repository", "revoke_repository":
		return p.changeRepositoryAccess(c, repos)
	case "register_node":
		name := strings.TrimSpace(c.Source)
		if !admin || name == "" || len([]rune(name)) > 60 || strings.IndexFunc(name, unicode.IsControl) >= 0 {
			return ErrInvalid
		}
		for _, existing := range p.Hosts {
			if strings.EqualFold(name, existing) {
				return ErrProjectConflict
			}
		}
		var nonce [16]byte
		if _, err := rand.Read(nonce[:]); err != nil {
			return err
		}
		if p.Hosts == nil {
			p.Hosts = map[string]string{}
		}
		p.Hosts["pool-"+hex.EncodeToString(nonce[:])] = name
	case "remove_node":
		if !admin || p.Hosts[c.Source] == "" {
			return ErrProjectDenied
		}
		if !p.PausedNodes[c.Source] {
			return ErrProjectConflict
		}
		for _, refs := range p.Placements {
			for _, ref := range refs {
				if ref.ID == c.Source {
					return ErrProjectConflict
				}
			}
		}
		delete(p.Hosts, c.Source)
		delete(p.PausedNodes, c.Source)
	case "pause_node", "resume_node":
		if !admin || c.Source == "" {
			return ErrProjectDenied
		}
		if c.Action == "pause_node" {
			if p.PausedNodes == nil {
				p.PausedNodes = map[string]bool{}
			}
			p.PausedNodes[c.Source] = true
		} else {
			delete(p.PausedNodes, c.Source)
		}
	case "set_isolation_tier":
		if !admin {
			return ErrProjectDenied
		}
		switch c.Source {
		case IsolationTierIsolatedKernel:
			p.RequireIsolatedKernel = true
		case IsolationTierSharedKernel:
			p.RequireIsolatedKernel = false
		default:
			return ErrInvalid
		}
	case "placement", "auto_placement":
		if !validIdentifier(c.User) || p.Departed(c.User) {
			return ErrInvalid
		}
		if c.Action == "auto_placement" {
			delete(p.Placements, c.User)
			break
		}
		if len(c.Nodes) == 0 || len(c.Nodes) > 64 {
			return ErrInvalid
		}
		if p.Placements == nil {
			p.Placements = map[string][]ProjectNodeRef{}
		}
		p.Placements[c.User] = append([]ProjectNodeRef(nil), c.Nodes...)
	case "register_local", "register_remote", "remove_device":
		return p.changeDevice(actor, key, admin, c)
	case "request_cloud":
		if admin || c.CPU != 0 || c.MemoryGiB != 0 || c.Source != "" || c.User != "" {
			return ErrInvalid
		}
		if _, ok := p.Machines[actor]; ok {
			return ErrProjectConflict
		}
		for _, a := range p.Requests {
			if a.User == actor && a.Cloud && (a.State == "pending" || a.State == "approved") {
				return ErrProjectConflict
			}
		}
		if p.CloudCatalog == nil {
			return ErrInvalid
		}
		var m *ProjectMachine
		var env *CloudEnvironment
		for i, v := range p.CloudCatalog.Profiles {
			if c.Profile == v.ExecutionProfile {
				m = &p.CloudCatalog.Profiles[i]
			}
		}
		for i, v := range p.CloudCatalog.Environments {
			if c.Environment == v.ID {
				env = &p.CloudCatalog.Environments[i]
			}
		}
		if env == nil {
			return ErrInvalid
		}
		if m == nil || m.CPU <= 0 || m.MemoryBytes < 1<<30 || m.MemoryBytes%(1<<30) != 0 || m.VolumeBytes <= 0 || m.PIDLimit == 0 || m.PIDLimit > MaxPIDLimit {
			return ErrInvalid
		}
		p.Requests = append(p.Requests, ProjectRequest{ID: key, User: actor, Created: now.UnixMilli(), Manager: c.Manager, ApplicantName: c.ApplicantName, Cloud: true, Profile: c.Profile, Environment: env, CPU: m.CPU, MemoryGiB: int(m.MemoryBytes >> 30), VolumeBytes: m.VolumeBytes, PIDLimit: m.PIDLimit, Reason: c.Reason, State: "pending"})
	case "request_upgrade":
		m, ok := p.Machines[actor]
		if !ok || m.SpecDigest == "" || m.ExecutionProfile == "" || m.PIDLimit == 0 || m.VolumeBytes <= 0 || p.Departed(actor) || c.CPU < m.CPU || c.CPU > 64 || c.MemoryGiB < 1 || c.MemoryGiB > 512 || int64(c.MemoryGiB)<<30 < m.MemoryBytes || (c.CPU == m.CPU && int64(c.MemoryGiB)<<30 == m.MemoryBytes) {
			return ErrInvalid
		}
		for _, a := range p.Requests {
			if a.User == actor && a.CPU > 0 && (a.State == "pending" || a.State == "approved" || a.State == "applying") {
				return ErrProjectConflict
			}
		}
		p.Requests = append(p.Requests, ProjectRequest{ID: key, User: actor, Created: now.UnixMilli(), Manager: c.Manager, ApplicantName: c.ApplicantName, Profile: m.ExecutionProfile, UpgradeDigest: m.SpecDigest, VolumeBytes: m.VolumeBytes, PIDLimit: m.PIDLimit, CPU: c.CPU, MemoryGiB: c.MemoryGiB, Reason: c.Reason, State: "pending"})
	case "cleanup_space":
		if _, ok := p.Machines[actor]; !ok || p.Departed(actor) {
			return ErrProjectDenied
		}
		p.Requests = append(p.Requests, ProjectRequest{
			ID: key, User: actor, Created: now.UnixMilli(),
			Reason: c.Reason, State: "completed", Decision: "restricted_cleanup_requested",
		})
	case "request":
		if c.Access == "" {
			c.Access = "read_only"
		}
		if !known || c.User != "" || p.Departed(actor) || !(c.Access == "read_only" && !p.Has(actor, c.Source, now) || c.Access == "read_write" && writable && !hasWrite) {
			return ErrProjectDenied
		}
		for _, a := range p.Requests {
			if a.User == actor && a.Repo == c.Source && a.State == "pending" {
				return ErrProjectConflict
			}
		}
		p.Requests = append(p.Requests, ProjectRequest{ID: key, User: actor, Created: now.UnixMilli(), Manager: c.Manager, ApplicantName: c.ApplicantName, Repo: c.Source, Days: c.Days, Permanent: c.Permanent, Access: c.Access, Reason: c.Reason, State: "pending"})
	case "cancel", "approve", "reject", "revoke":
		for i := range p.Requests {
			a := &p.Requests[i]
			if a.ID != c.Source {
				continue
			}
			if c.Action == "cancel" && a.User != actor || c.Action == "approve" && a.User == actor {
				return ErrProjectDenied
			}
			if c.Action == "revoke" && a.State != "approved" || c.Action != "revoke" && a.State != "pending" {
				return ErrProjectConflict
			}
			if c.Action == "approve" {
				if p.Departed(a.User) {
					return ErrProjectDenied
				}
				if a.CPU == 0 && !a.Permanent {
					a.Until = now.Add(time.Duration(a.Days) * 24 * time.Hour).UTC().Format(time.RFC3339)
				}
			}
			a.State = map[string]string{"approve": "approved", "reject": "rejected", "cancel": "cancelled", "revoke": "revoked"}[c.Action]
			a.Reviewer = actor
			a.Decision = c.Reason
			return nil
		}
		return ErrProjectConflict
	case "exit":
		if actor == c.User || c.Source == c.User || !validIdentifier(c.User) || !validIdentifier(c.Source) || p.Departed(c.Source) || p.Departed(c.User) {
			return ErrProjectDenied
		}
		keep := []ProjectSeat{}
		for _, s := range p.Seats {
			if s.User != c.User {
				keep = append(keep, s)
			}
		}
		p.Seats = keep
		for i := range p.Requests {
			a := &p.Requests[i]
			if a.User == c.User && (a.State == "pending" || a.State == "approved" || a.State == "applying") {
				a.State = "revoked"
				a.Reviewer = actor
				a.Decision = c.Reason
			}
		}
		delete(p.Devices, c.User)
		delete(p.Placements, c.User)
		p.Exits = append(p.Exits, ProjectExit{c.User, c.Source, c.Reason, now.UTC().Format(time.RFC3339)})
	default:
		return ErrInvalid
	}
	return nil
}

func (p ProjectPlan) member(user, name string, now time.Time) bool {
	// Temporary access grants the same repository permissions as the assigned role.
	for _, a := range p.Requests {
		if name != "" && a.User == user && a.Package == name && a.State == "approved" && a.Until != "" && current(a.Until, now) {
			return true
		}
	}
	for _, s := range p.Seats {
		if s.User == user && s.Package == name && current(s.Until, now) {
			return true
		}
	}
	return false
}

// Placement is per tenant member, independent of repository or department grants.
func (p ProjectPlan) PermitsNode(user, node string) bool {
	if user == "" || p.Departed(user) || p.PausedNodes[node] {
		return false
	}
	allowed, limited := p.Placements[user]
	if !limited {
		return true
	}
	for _, n := range allowed {
		if n.ID == node {
			return true
		}
	}
	return false
}
