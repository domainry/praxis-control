package tracecontext

import (
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"

	"github.com/domainry/domainry-foundation/requestcontext"
	"github.com/domainry/domainry-foundation/telemetry"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

func TestWrapW3CTraceparentPreservesValidTraceIDAndIgnoresSpoofedRequestID(t *testing.T) {
	const (
		incomingTraceID    = "4bf92f3577b34da6a3ce929d0e0e4736"
		incomingParentSpan = "00f067aa0ba902b7"
		incomingHeader     = "00-" + incomingTraceID + "-" + incomingParentSpan + "-01"
		incomingTracestate = "vendor1=v1,vendor2=v2"
		spoofedRequestID   = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	)

	var ctxTP, ctxTS, ctxTraceID, ctxSpanID string
	outbound := http.Header{}
	handler := WrapW3CTraceparent(WrapW3CTraceparent(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctxTP = domain.TraceparentFromContext(r.Context())
		ctxTS = domain.TracestateFromContext(r.Context())
		ctxTraceID = requestcontext.TraceID(r.Context())
		ctxSpanID = requestcontext.SpanID(r.Context())
		telemetry.InjectHTTPContext(r.Context(), outbound)
		w.WriteHeader(http.StatusOK)
	})))

	req := httptest.NewRequest(http.MethodGet, "/api/control-management/v1/workspaces", nil)
	req.Header.Set("traceparent", incomingHeader)
	req.Header.Set("tracestate", incomingTracestate)
	req.Header.Set("X-Request-ID", spoofedRequestID)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	respTP := rec.Header().Get("Traceparent")
	parsed, ok := domain.ParseTraceparent(respTP)
	if !ok {
		t.Fatalf("expected valid traceparent, got %q", respTP)
	}
	if parsed.TraceID != incomingTraceID || parsed.TraceID == spoofedRequestID {
		t.Fatalf("trace_id=%q, want %q", parsed.TraceID, incomingTraceID)
	}
	if parsed.SpanID == incomingParentSpan {
		t.Fatalf("expected fresh child span_id different from %q", incomingParentSpan)
	}
	if parsed.Flags != "01" {
		t.Fatalf("flags=%q, want 01", parsed.Flags)
	}
	if ctxTP != respTP || ctxTraceID != incomingTraceID || ctxSpanID != parsed.SpanID {
		t.Fatalf("context mismatch: ctxTP=%q respTP=%q traceID=%q spanID=%q", ctxTP, respTP, ctxTraceID, ctxSpanID)
	}
	if ctxTS != incomingTracestate || rec.Header().Get("Tracestate") != incomingTracestate {
		t.Fatalf("tracestate mismatch: ctx=%q resp=%q", ctxTS, rec.Header().Get("Tracestate"))
	}
	if outbound.Get("Traceparent") != respTP {
		t.Fatalf("outbound traceparent=%q, want %q", outbound.Get("Traceparent"), respTP)
	}
}

func TestWrapW3CTraceparentGeneratesFreshTraceOnMissingOrMalformedIgnoringRequestID(t *testing.T) {
	const spoofedRequestID = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

	cases := []struct {
		name    string
		headers []string
	}{
		{name: "missing", headers: nil},
		{name: "empty", headers: []string{""}},
		{name: "all-zero trace id", headers: []string{"00-00000000000000000000000000000000-00f067aa0ba902b7-01"}},
		{name: "all-zero span id", headers: []string{"00-4bf92f3577b34da6a3ce929d0e0e4736-0000000000000000-01"}},
		{name: "version ff", headers: []string{"ff-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"}},
		{name: "uppercase hex", headers: []string{"00-4BF92F3577B34DA6A3CE929D0E0E4736-00f067aa0ba902b7-01"}},
		{name: "multiple conflicting headers", headers: []string{
			"00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
			"00-11111111111111111111111111111111-2222222222222222-01",
		}},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			var ctxTraceID, ctxTS string
			handler := WrapW3CTraceparent(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				ctxTraceID = requestcontext.TraceID(r.Context())
				ctxTS = domain.TracestateFromContext(r.Context())
				w.WriteHeader(http.StatusNoContent)
			}))
			req := httptest.NewRequest(http.MethodGet, "/live", nil)
			for _, value := range tc.headers {
				req.Header.Add("traceparent", value)
			}
			req.Header.Set("tracestate", "untrusted=1")
			req.Header.Set("X-Request-ID", spoofedRequestID)
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)

			parsed, ok := domain.ParseTraceparent(rec.Header().Get("Traceparent"))
			if !ok || parsed.TraceID == spoofedRequestID || ctxTraceID != parsed.TraceID {
				t.Fatalf("unexpected traceparent=%q ctxTraceID=%q", rec.Header().Get("Traceparent"), ctxTraceID)
			}
			if ctxTS != "" || rec.Header().Get("Tracestate") != "" {
				t.Fatalf("untrusted tracestate leaked")
			}
		})
	}
}

func TestWrapW3CTraceparentConcurrentRaceSafety(t *testing.T) {
	handler := WrapW3CTraceparent(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if domain.TraceparentFromContext(r.Context()) == "" {
			t.Error("missing context traceparent")
		}
		w.WriteHeader(http.StatusOK)
	}))

	const workers = 32
	results := make(chan string, workers)
	var wg sync.WaitGroup
	for range workers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			req := httptest.NewRequest(http.MethodGet, "/ready", nil)
			req.Header.Set("X-Request-ID", "cccccccccccccccccccccccccccccccc")
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)
			results <- rec.Header().Get("Traceparent")
		}()
	}
	wg.Wait()
	close(results)

	seen := make(map[string]struct{}, workers)
	for tp := range results {
		parsed, ok := domain.ParseTraceparent(tp)
		if !ok || parsed.TraceID == "cccccccccccccccccccccccccccccccc" {
			t.Fatalf("invalid traceparent %q", tp)
		}
		if _, dup := seen[parsed.TraceID]; dup {
			t.Fatalf("duplicate trace_id %q", parsed.TraceID)
		}
		seen[parsed.TraceID] = struct{}{}
	}
}
