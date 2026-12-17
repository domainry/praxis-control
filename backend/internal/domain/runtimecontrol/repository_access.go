package runtimecontrol

import (
	"crypto/sha256"
	"fmt"
)

func repositoryScopeID(r ProjectRepo) string {
	return fmt.Sprintf("repo-%x", sha256.Sum256([]byte(r.ID+"\x00"+r.Access+"\x00"+r.Origin+"\x00"+r.Path)))
}

// Change only the selected repositories. Keep other grants and their expirations
// intact, including permissions inherited from a department.
func (p *ProjectPlan) changeRepositoryAccess(c ProjectChange, repos []ProjectRepo) error {
	if (c.User == "") == (c.Source == "") || c.User != "" && (!validIdentifier(c.User) || p.Departed(c.User)) || c.Source != "" && !validIdentifier(c.Source) || len(repos) == 0 {
		return ErrInvalid
	}
	selected := map[string]bool{}
	for _, repo := range repos {
		selected[repo.ID] = true
	}
	// Reuse a single-repository scope across subjects. The caller never names it.
	scope := func(repo ProjectRepo) string {
		for _, g := range p.Packages {
			if len(g.Repos) == 1 && g.Repos[0] == repo && g.Role == "" {
				return g.Name
			}
		}
		id := repositoryScopeID(repo)
		for existing := 0; existing < len(p.Packages); existing++ {
			if p.Packages[existing].Name == id {
				id += "-"
				existing = -1
			}
		}
		p.Packages = append(p.Packages, JobPackage{Name: id, Repos: []ProjectRepo{repo}})
		return id
	}
	remaining := func(name string) []string {
		for _, g := range p.Packages {
			if g.Name != name {
				continue
			}
			changed := false
			for _, r := range g.Repos {
				if selected[r.ID] {
					changed = true
				}
			}
			if !changed {
				break
			}
			var rest []string
			for _, r := range g.Repos {
				if !selected[r.ID] {
					rest = append(rest, scope(r))
				}
			}
			return rest
		}
		return []string{name}
	}
	if c.User != "" {
		var seats []ProjectSeat
		for _, a := range p.Seats {
			if a.User != c.User || a.Inherited {
				seats = append(seats, a)
				continue
			}
			for _, name := range remaining(a.Package) {
				seats = append(seats, ProjectSeat{User: c.User, Package: name, Until: a.Until})
			}
		}
		if c.Action == "grant_repository" {
			for _, r := range repos {
				seats = append(seats, ProjectSeat{User: c.User, Package: scope(r), Until: c.Until})
			}
		}
		p.Seats = seats
	} else {
		var depts []ProjectDepartment
		for _, a := range p.Departments {
			if a.Org != c.Source {
				depts = append(depts, a)
				continue
			}
			for _, name := range remaining(a.Package) {
				depts = append(depts, ProjectDepartment{Org: c.Source, Package: name, Until: a.Until})
			}
		}
		if c.Action == "grant_repository" {
			for _, r := range repos {
				depts = append(depts, ProjectDepartment{Org: c.Source, Package: scope(r), Until: c.Until})
			}
		}
		p.Departments = depts
	}
	return nil
}
