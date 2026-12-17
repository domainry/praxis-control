package runtimecontrol

import (
	"net/url"
	"strings"
	"unicode/utf8"
)

func (p ProjectPlan) CloudGrant(user string) *ProjectRequest {
	if !p.Departed(user) {
		for i := range p.Requests {
			a := &p.Requests[i]
			if a.Cloud && a.User == user && a.State == "approved" {
				return a
			}
		}
	}
	return nil
}

func (p *ProjectPlan) changeDevice(actor, key string, admin bool, c ProjectChange) error {
	if admin || actor == "" || c.User != "" || c.Source == "" {
		return ErrProjectDenied
	}
	devices := p.Devices[actor]
	if c.Action == "remove_device" {
		for i, d := range devices {
			if d.ID == c.Source {
				p.Devices[actor] = append(devices[:i], devices[i+1:]...)
				return nil
			}
		}
		return ErrProjectDenied
	}
	name := strings.TrimSpace(c.Reason)
	if utf8.RuneCountInString(name) > 60 || len(devices) >= 32 {
		return ErrInvalid
	}
	kind := strings.TrimPrefix(c.Action, "register_")
	if kind == "remote" {
		u, e := url.Parse(c.Source)
		if e != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil || strings.ContainsAny(c.Source, "?#\\") {
			return ErrInvalid
		}
	} else if !validIdentifier(c.Source) {
		return ErrInvalid
	}
	for _, d := range devices {
		if d.Source == c.Source && d.Kind == kind {
			return ErrProjectConflict
		}
	}
	if p.Devices == nil {
		p.Devices = map[string][]PersonalDevice{}
	}
	p.Devices[actor] = append(devices, PersonalDevice{ID: key, Name: name, Kind: kind, Source: c.Source})
	return nil
}
