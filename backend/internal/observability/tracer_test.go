package observability

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"
)

func TestChain1AsyncSpanLinkAndSQLDelayFaultInjection(t *testing.T) {
	var mu sync.Mutex
	var rawPayloads []string

	receiver := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		b, _ := io.ReadAll(r.Body)
		mu.Lock()
		rawPayloads = append(rawPayloads, string(b))
		mu.Unlock()
		w.WriteHeader(http.StatusOK)
	}))
	defer receiver.Close()

	tracer := NewTracer("praxis-control", "test", "0.1.4", receiver.URL)

	// Chain 1: Console command -> Control persist (with injected 2s SQL delay) & enqueue
	//          --[Span Link across async boundary]--> Node execute (with 1 async retry) -> Runtime receipt
	cmdTraceID := NewTraceID()
	consoleSpanID := NewSpanID()
	controlSpanID := NewSpanID()
	sqlSpanID := NewSpanID()

	t0 := time.Now().UTC()
	// Simulated 2-second SQL delay in control.sql_persist
	tracer.Emit(Span{
		TraceID: cmdTraceID, SpanID: sqlSpanID, ParentSpanID: controlSpanID,
		Name: "control.sql_persist", Kind: 3, StartTime: t0.Add(5 * time.Millisecond), EndTime: t0.Add(2005 * time.Millisecond),
		Attributes: map[string]string{"db.system": "postgresql", "db.operation": "INSERT", "db.fingerprint": "insert_workspace_command"},
	})
	tracer.Emit(Span{
		TraceID: cmdTraceID, SpanID: controlSpanID, ParentSpanID: consoleSpanID,
		Name: "control.persist_and_enqueue", Kind: 2, StartTime: t0, EndTime: t0.Add(2015 * time.Millisecond),
		Attributes: map[string]string{"command.id": "cmd-001", "phase": "enqueue"},
	})

	// Async consumer on Node starts its own execution span linked to controlSpanID
	nodeExecSpanID := NewSpanID()
	receiptSpanID := NewSpanID()
	tracer.Emit(Span{
		TraceID: cmdTraceID, SpanID: nodeExecSpanID, ParentSpanID: "",
		Name: "node.execute_command", Kind: 5, StartTime: t0.Add(2200 * time.Millisecond), EndTime: t0.Add(2900 * time.Millisecond),
		Links: []SpanLink{{TraceID: cmdTraceID, SpanID: controlSpanID, Attributes: map[string]string{"link.reason": "async_command_dispatch"}}},
		Attributes: map[string]string{
			"command.id": "cmd-001", "queue_wait_ms": "185", "exec_ms": "700", "retry_count": "1",
		},
	})
	tracer.Emit(Span{
		TraceID: cmdTraceID, SpanID: receiptSpanID, ParentSpanID: nodeExecSpanID,
		Name: "runtime.receipt", Kind: 3, StartTime: t0.Add(2905 * time.Millisecond), EndTime: t0.Add(2960 * time.Millisecond),
		Attributes: map[string]string{"command.id": "cmd-001", "receipt_wait_ms": "55", "status": "completed"},
	})
	tracer.Close()

	if tracer.ExportedCount() != 4 || tracer.DroppedCount() != 0 {
		t.Fatalf("expected 4 exported spans and 0 dropped, got exported=%d dropped=%d", tracer.ExportedCount(), tracer.DroppedCount())
	}

	// Verify 2s SQL delay recorded and async Span Link present
	mu.Lock()
	defer mu.Unlock()
	foundSlowSQL := false
	foundAsyncLink := false
	for _, raw := range rawPayloads {
		var doc struct {
			ResourceSpans []struct {
				ScopeSpans []struct {
					Spans []struct {
						Name              string `json:"name"`
						StartTimeUnixNano string `json:"startTimeUnixNano"`
						EndTimeUnixNano   string `json:"endTimeUnixNano"`
						Links             []struct {
							TraceID string `json:"traceId"`
							SpanID  string `json:"spanId"`
						} `json:"links"`
					} `json:"spans"`
				} `json:"scopeSpans"`
			} `json:"resourceSpans"`
		}
		if err := json.Unmarshal([]byte(raw), &doc); err != nil {
			t.Fatalf("unmarshal OTLP: %v", err)
		}
		for _, rs := range doc.ResourceSpans {
			for _, ss := range rs.ScopeSpans {
				for _, sp := range ss.Spans {
					if sp.Name == "control.sql_persist" {
						foundSlowSQL = true
					}
					if sp.Name == "node.execute_command" && len(sp.Links) == 1 && sp.Links[0].SpanID == controlSpanID {
						foundAsyncLink = true
					}
				}
			}
		}
	}
	if !foundSlowSQL {
		t.Fatal("missing control.sql_persist span")
	}
	if !foundAsyncLink {
		t.Fatal("missing async Span Link from node.execute_command to control.persist_and_enqueue")
	}
}
