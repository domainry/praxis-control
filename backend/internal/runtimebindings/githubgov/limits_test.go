package githubgov

import (
	"context"
	"errors"
	"net/http/httptest"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
)

func TestLimitSignals(t *testing.T) {
	now := time.Unix(2000000000, 0)
	for _, tc := range []struct {
		name                         string
		status                       int
		retry, remaining, reset, msg string
		seconds                      int
		plan                         bool
	}{
		{"primary", 403, "5", "0", "2000000090", "", 90, false},
		{"retry", 429, "12", "3", "2000000090", "", 12, false},
		{"secondary", 403, "", "", "", "You have exceeded a secondary rate limit", 60, false},
		{"forbidden", 403, "", "", "", "Resource not accessible by integration", 0, false},
		{"plan", 403, "", "", "", "Upgrade to GitHub Pro or make this repository public", 0, true},
		{"final", 200, "", "0", "2000000067", "", 67, false},
		{"expired", 403, "", "0", "1999999999", "", 60, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			gate := new(rateGate)
			w := httptest.NewRecorder()
			w.Header().Set("Retry-After", tc.retry)
			w.Header().Set("X-RateLimit-Remaining", tc.remaining)
			w.Header().Set("X-RateLimit-Reset", tc.reset)
			w.WriteHeader(tc.status)
			w.WriteString(`{"message":"` + tc.msg + ` private"}`)
			err := gate.response(w.Result(), now)
			var f *Failure
			if tc.status == 200 {
				if err != nil {
					t.Fatal(err)
				}
			} else if !errors.As(err, &f) || f.PlanRequired != tc.plan || strings.Contains(err.Error(), "private") || f.RetryAt.IsZero() != (tc.seconds == 0) {
				t.Fatal(err)
			}
			end := now.Add(time.Duration(tc.seconds) * time.Second)
			if gate.blocked(end) != nil || tc.seconds > 0 && gate.blocked(end.Add(-time.Nanosecond)) == nil {
				t.Fatal("wrong window", gate.until)
			}
		})
	}
}

func TestLimitIsolationAndBackoff(t *testing.T) {
	a := Installation{AppID: 1, InstallationID: 2}
	entries := []Managed{{Admin: a}, {Admin: a}, {Admin: Installation{AppID: 1, InstallationID: 3}}}
	attachLimits(entries)
	g := entries[0].Admin.installGate
	now := time.Now()
	end := g.record(now, time.Time{}, false)
	if g.record(end, time.Time{}, false) != end.Add(2*time.Minute) {
		t.Fatal("backoff")
	}
	if entries[2].Admin.installGate.blocked(now) != nil || entries[2].Admin.appGate != entries[0].Admin.appGate {
		t.Fatal("incorrect sharing")
	}
	var calls atomic.Int32
	api := Client{gate: g, Token: func(context.Context, gov.Scope, Role, int64) (string, error) { calls.Add(1); return "", gov.ErrDenied }}
	s := gov.Scope{Tenant: "a", Host: "github.com", RepoID: 22, OwnerID: 11, Version: 1}
	var wg sync.WaitGroup
	for n := 0; n < 32; n++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			g.record(now, time.Time{}, true)
			_, err := entries[1].Admin.issue(context.Background(), s, nil, nil)
			var f *Failure
			if !errors.As(err, &f) || f.Status != 429 {
				t.Error("mint not blocked", err)
			}
			err = api.call(context.Background(), s, Governance, 0, "PUT", "/unused", nil, nil)
			if !errors.As(err, &f) || f.Status != 429 {
				t.Error("write not blocked", err)
			}
		}()
	}
	wg.Wait()
	if calls.Load() != 0 {
		t.Fatal("requested credentials during cooldown")
	}
	resumed := end.Add(2 * time.Minute)
	g.record(resumed, time.Time{}, true)
	if g.record(resumed, time.Time{}, false) != resumed.Add(time.Minute) {
		t.Fatal("backoff did not reset")
	}
}
