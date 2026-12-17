package githubgov

import (
	"encoding/json"
	"io"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"
)

// App JWT requests and installation-token requests use separate credentials.
// All copies of a registry share these gates. No credentials or bodies are cached.
type rateGate struct {
	mu    sync.Mutex
	until time.Time
	delay time.Duration
}

func attachLimits(entries []Managed) {
	apps, installs := map[int64]*rateGate{}, map[int64]*rateGate{}
	for n := range entries {
		m := &entries[n]
		for _, i := range []*Installation{&m.Admin, &m.Code, &m.Merge} {
			if i.AppID == 0 {
				continue
			}
			if apps[i.AppID] == nil {
				apps[i.AppID] = new(rateGate)
			}
			if installs[i.InstallationID] == nil {
				installs[i.InstallationID] = new(rateGate)
			}
			i.appGate, i.installGate = apps[i.AppID], installs[i.InstallationID]
		}
	}
}

func (g *rateGate) blocked(now time.Time) error {
	if g == nil {
		return nil
	}
	g.mu.Lock()
	defer g.mu.Unlock()
	if now.Before(g.until) {
		return &Failure{Status: 429, RetryAt: g.until}
	}
	return nil
}

func (g *rateGate) record(now, deadline time.Time, success bool) time.Time {
	if g == nil {
		g = new(rateGate)
	}
	g.mu.Lock()
	defer g.mu.Unlock()
	if !now.Before(g.until) {
		if success {
			g.delay = 0
		} else {
			g.delay = min(max(time.Minute, g.delay*2), time.Hour)
		}
	}
	if !success && (deadline.IsZero() || g.delay > time.Minute) && deadline.Before(now.Add(g.delay)) {
		deadline = now.Add(g.delay)
	}
	if deadline.After(g.until) {
		g.until = deadline
	}
	return g.until
}

func (g *rateGate) response(res *http.Response, now time.Time) error {
	status := res.StatusCode
	success := status >= 200 && status < 300
	exhausted := res.Header.Get("X-RateLimit-Remaining") == "0"
	var deadline time.Time
	if exhausted {
		if epoch, err := strconv.ParseInt(res.Header.Get("X-RateLimit-Reset"), 10, 64); err == nil && epoch > now.Unix() && epoch < 253402300800 {
			deadline = time.Unix(epoch, 0)
		}
	}
	if success {
		if exhausted && deadline.IsZero() {
			deadline = now.Add(time.Minute)
		}
		g.record(now, deadline, true)
		return nil
	}
	f := &Failure{Status: status, RequestID: res.Header.Get("X-GitHub-Request-Id")}
	if status != 403 && status != 429 {
		return f
	}
	retry := res.Header.Get("Retry-After")
	if n, err := strconv.ParseUint(retry, 10, 32); err == nil && n > 0 && now.Add(time.Duration(n)*time.Second).After(deadline) {
		deadline = now.Add(time.Duration(n) * time.Second)
	}
	if status == 403 && !exhausted && deadline.IsZero() {
		var body struct{ Message string }
		_ = json.NewDecoder(io.LimitReader(res.Body, 8192)).Decode(&body)
		msg := strings.ToLower(body.Message)
		if strings.Contains(msg, "upgrade to github") {
			f.PlanRequired = true
			return f
		}
		if !strings.Contains(msg, "secondary rate limit") && !strings.Contains(msg, "api rate limit exceeded") {
			return f
		}
	}
	f.RetryAt = g.record(now, deadline, false)
	return f
}
