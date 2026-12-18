package observability

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

var (
	traceparentPattern = regexp.MustCompile(`^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$`)
	allZeroTraceID     = strings.Repeat("0", 32)
	allZeroSpanID      = strings.Repeat("0", 16)
	forbiddenAttrKeys  = map[string]struct{}{
		"authorization": {}, "cookie": {}, "dsn": {}, "secret": {}, "token": {},
		"password": {}, "signed_url": {}, "private_key": {},
	}
)

type SpanContext struct {
	TraceID string
	SpanID  string
}

type SpanLink struct {
	TraceID    string
	SpanID     string
	Attributes map[string]string
}

type Span struct {
	TraceID      string
	SpanID       string
	ParentSpanID string
	Name         string
	Kind         int
	StartTime    time.Time
	EndTime      time.Time
	Attributes   map[string]string
	Links        []SpanLink
	ErrorMessage string
	IsError      bool
}

type Tracer struct {
	serviceName string
	environment string
	version     string
	endpoint    string
	httpClient  *http.Client
	queue       chan Span
	dropped     atomic.Int64
	exported    atomic.Int64
	wg          sync.WaitGroup
	stopOnce    sync.Once
}

func NewTracer(serviceName, environment, version, otlpEndpoint string) *Tracer {
	if environment == "" {
		environment = strings.TrimSpace(os.Getenv("PRAXIS_ENV"))
		if environment == "" {
			environment = "local"
		}
	}
	if version == "" {
		version = strings.TrimSpace(os.Getenv("PRAXIS_VERSION"))
		if version == "" {
			version = "0.1.4"
		}
	}
	t := &Tracer{
		serviceName: serviceName,
		environment: environment,
		version:     version,
		endpoint:    strings.TrimRight(strings.TrimSpace(otlpEndpoint), "/"),
		httpClient:  &http.Client{Timeout: 2 * time.Second},
		queue:       make(chan Span, 512),
	}
	t.wg.Add(1)
	go t.run()
	return t
}

func ParseTraceparent(raw string) (SpanContext, bool) {
	m := traceparentPattern.FindStringSubmatch(strings.TrimSpace(strings.ToLower(raw)))
	if len(m) != 4 || m[1] == allZeroTraceID || m[2] == allZeroSpanID {
		return SpanContext{}, false
	}
	return SpanContext{TraceID: m[1], SpanID: m[2]}, true
}

func FormatTraceparent(sc SpanContext) string {
	return "00-" + sc.TraceID + "-" + sc.SpanID + "-01"
}

func NewTraceID() string {
	var b [16]byte
	_, _ = rand.Read(b[:])
	return hex.EncodeToString(b[:])
}

func NewSpanID() string {
	var b [8]byte
	_, _ = rand.Read(b[:])
	return hex.EncodeToString(b[:])
}

func SanitizeAttributes(attrs map[string]string) map[string]string {
	out := make(map[string]string, len(attrs))
	for k, v := range attrs {
		lk := strings.ToLower(strings.TrimSpace(k))
		if _, blocked := forbiddenAttrKeys[lk]; blocked {
			continue
		}
		if strings.Contains(lk, "secret") || strings.Contains(lk, "token") || strings.Contains(lk, "password") || strings.Contains(lk, "authorization") {
			continue
		}
		if len(v) > 256 {
			v = v[:256]
		}
		out[k] = v
	}
	return out
}

func (t *Tracer) Emit(span Span) {
	if t == nil {
		return
	}
	if span.TraceID == "" {
		span.TraceID = NewTraceID()
	}
	if span.SpanID == "" {
		span.SpanID = NewSpanID()
	}
	if span.StartTime.IsZero() {
		span.StartTime = time.Now().UTC()
	}
	if span.EndTime.IsZero() {
		span.EndTime = time.Now().UTC()
	}
	span.Attributes = SanitizeAttributes(span.Attributes)
	select {
	case t.queue <- span:
	default:
		t.dropped.Add(1)
		globalOTLPDropped.Add(1)
	}
}

func (t *Tracer) DroppedCount() int64  { return t.dropped.Load() }
func (t *Tracer) ExportedCount() int64 { return t.exported.Load() }

func (t *Tracer) Close() {
	if t == nil {
		return
	}
	t.stopOnce.Do(func() {
		close(t.queue)
		t.wg.Wait()
	})
}

func (t *Tracer) run() {
	defer t.wg.Done()
	for span := range t.queue {
		if t.endpoint == "" {
			continue
		}
		payload, err := t.encodeOTLP([]Span{span})
		if err != nil {
			t.dropped.Add(1)
			globalOTLPExportFailed.Add(1)
			continue
		}
		req, err := http.NewRequestWithContext(context.Background(), http.MethodPost, t.endpoint+"/v1/traces", bytes.NewReader(payload))
		if err != nil {
			t.dropped.Add(1)
			globalOTLPExportFailed.Add(1)
			continue
		}
		req.Header.Set("Content-Type", "application/json")
		resp, err := t.httpClient.Do(req)
		if err != nil {
			t.dropped.Add(1)
			globalOTLPExportFailed.Add(1)
			continue
		}
		_ = resp.Body.Close()
		if resp.StatusCode >= 200 && resp.StatusCode < 300 {
			t.exported.Add(1)
		} else {
			t.dropped.Add(1)
			globalOTLPExportFailed.Add(1)
		}
	}
}

func otlpAttr(k, v string) map[string]any {
	return map[string]any{"key": k, "value": map[string]any{"stringValue": v}}
}

func (t *Tracer) encodeOTLP(spans []Span) ([]byte, error) {
	otlpSpans := make([]map[string]any, 0, len(spans))
	for _, s := range spans {
		attrs := make([]map[string]any, 0, len(s.Attributes))
		for k, v := range s.Attributes {
			attrs = append(attrs, otlpAttr(k, v))
		}
		kind := s.Kind
		if kind == 0 {
			kind = 1
		}
		item := map[string]any{
			"traceId":           s.TraceID,
			"spanId":            s.SpanID,
			"name":              s.Name,
			"kind":              kind,
			"startTimeUnixNano": strconv.FormatInt(s.StartTime.UTC().UnixNano(), 10),
			"endTimeUnixNano":   strconv.FormatInt(s.EndTime.UTC().UnixNano(), 10),
			"attributes":        attrs,
			"status":            map[string]any{"code": 0},
		}
		if s.ParentSpanID != "" {
			item["parentSpanId"] = s.ParentSpanID
		}
		if s.IsError {
			item["status"] = map[string]any{"code": 2, "message": s.ErrorMessage}
		}
		if len(s.Links) > 0 {
			links := make([]map[string]any, 0, len(s.Links))
			for _, l := range s.Links {
				la := make([]map[string]any, 0, len(l.Attributes))
				for k, v := range SanitizeAttributes(l.Attributes) {
					la = append(la, otlpAttr(k, v))
				}
				links = append(links, map[string]any{"traceId": l.TraceID, "spanId": l.SpanID, "attributes": la})
			}
			item["links"] = links
		}
		otlpSpans = append(otlpSpans, item)
	}
	doc := map[string]any{
		"resourceSpans": []map[string]any{
			{
				"resource": map[string]any{
					"attributes": []map[string]any{
						otlpAttr("service.name", t.serviceName),
						otlpAttr("deployment.environment", t.environment),
						otlpAttr("service.version", t.version),
					},
				},
				"scopeSpans": []map[string]any{
					{"spans": otlpSpans},
				},
			},
		},
	}
	return json.Marshal(doc)
}
