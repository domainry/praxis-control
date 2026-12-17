package runtimecontrol

import (
	"testing"
	"time"
)

func TestPersonalRequests(t *testing.T) {
	now := time.Now().UTC().Truncate(time.Second)
	p := ProjectPlan{Packages: []JobPackage{{Name: "qa", Repos: []ProjectRepo{{ID: "one", Access: "read_only"}, {ID: "two", Access: "read_write", Path: "pay"}}}}, Machines: map[string]ProjectMachine{"dev": {CPU: 2, MemoryBytes: 4 << 30, State: "ready", SpecDigest: "spec-a", ExecutionProfile: "standard", VolumeBytes: 20 << 30, PIDLimit: 512}}}
	apply := func(actor string, c ProjectChange, want bool) {
		t.Helper()
		c.Reason = "测试申请"
		if err := p.Apply(actor, c.Action, actor == "admin", c, nil, now); (err == nil) != want {
			t.Fatalf("%+v: %v", c, err)
		}
	}
	a := ProjectChange{Action: "request", Access: "read_write", Source: "one", Days: 7}
	apply("dev", a, false)
	a.Source = "two"
	apply("dev", a, true)
	apply("dev", a, false)
	approve := ProjectChange{Action: "approve", Source: "request"}
	apply("dev", approve, false)
	apply("admin", approve, true)
	if !p.Allows("dev", "two", "", "pay", "push", now.Add(6*24*time.Hour)) || p.Allows("dev", "two", "", "pay", "push", now.Add(7*24*time.Hour)) {
		t.Fatal("write lease")
	}
	apply("dev", ProjectChange{Action: "request_upgrade", CPU: 4, MemoryGiB: 8}, true)
	approve.Source = "request_upgrade"
	apply("admin", approve, true)
	verify := ProjectChange{Action: "complete_upgrade", Source: "request_upgrade"}
	apply("admin", verify, false)
	p.Machines["dev"] = ProjectMachine{CPU: 4, MemoryBytes: 8 << 30, State: "ready"}
	apply("dev", verify, false)
	apply("admin", verify, false)
	grant := &p.Requests[len(p.Requests)-1]
	if grant.UpgradeDigest != "spec-a" || grant.PIDLimit != 512 || grant.VolumeBytes != 20<<30 || grant.Profile != "standard" {
		t.Fatal("upgrade not bound to current machine")
	}
	grant.State = "applying"
	apply("admin", ProjectChange{Action: "revoke", Source: grant.ID}, false)
}

func TestPermanentRepositoryGrant(t *testing.T) {
	now := time.Now().UTC()
	later := now.AddDate(10, 0, 0)
	for _, access := range []string{"read_only", "read_write"} {
		t.Run(access, func(t *testing.T) {
			p := ProjectPlan{Packages: []JobPackage{{Name: "dev", Repos: []ProjectRepo{{ID: "two", Path: "pay", Access: "read_write"}}}}}
			req := ProjectChange{Action: "request", Access: access, Source: "two", Reason: "长期维护", Permanent: true, Days: 7}
			if p.Apply("dev", "id", false, req, nil, now) == nil {
				t.Fatal("ambiguous duration")
			}
			req.Days = 0
			if err := p.Apply("dev", "id", false, req, nil, now); err != nil {
				t.Fatal(err)
			}
			if p.Has("dev", "two", now) {
				t.Fatal("pending request granted access")
			}
			decide := func(action string) {
				t.Helper()
				if err := p.Apply("admin", "review", true, ProjectChange{Action: action, Source: "id", Reason: "审核"}, nil, now); err != nil {
					t.Fatal(err)
				}
			}
			decide("approve")
			if p.Requests[0].Until != "" || !p.Allows("dev", "two", "", "pay", "fetch", later) || p.Allows("dev", "two", "", "pay", "push", later) != (access == "read_write") {
				t.Fatal("unexpected permanent permissions")
			}
			decide("revoke")
			if p.Has("dev", "two", later) || p.Allows("dev", "two", "", "pay", "push", later) {
				t.Fatal("revoked grant still active")
			}
		})
	}
}
