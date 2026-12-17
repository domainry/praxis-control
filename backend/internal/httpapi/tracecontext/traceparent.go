package tracecontext

import (
	"context"
	cryptorand "crypto/rand"
	"encoding/hex"
	"net/http"
	"strings"

	"github.com/domainry/domainry-foundation/telemetry"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-control/internal/observability"
)

const (
	traceparentHeaderName = "Traceparent"
	tracestateHeaderName  = "Tracestate"
	maxTracestateBytes    = 512
)

type traceparentAppliedKey struct{}

func WrapW3CTraceparent(next http.Handler) http.Handler {
	if next == nil {
		next = http.NotFoundHandler()
	}
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if applied, _ := request.Context().Value(traceparentAppliedKey{}).(bool); applied {
			next.ServeHTTP(response, request)
			return
		}
		var childTraceparent, tracestate string
		if active, ok := observability.HTTPTraceFromContext(request.Context()); ok && active.TraceID != "" && active.SpanID != "" {
			// Reuse the already-exported outer SERVER span ID so downstream spans link directly
			// to a real span in Tempo instead of a phantom unexported child span ID.
			childTraceparent = "00-" + active.TraceID + "-" + active.SpanID + "-01"
			tracestate = sanitizeTracestate(request.Header.Values(tracestateHeaderName))
		} else if values := request.Header.Values(traceparentHeaderName); len(values) == 1 {
			if derived, ok := newRandomChildTraceparent(values[0]); ok {
				childTraceparent = derived
				tracestate = sanitizeTracestate(request.Header.Values(tracestateHeaderName))
			}
		}
		if childTraceparent == "" {
			childTraceparent = newRandomRootTraceparent()
		}
		carrier := http.Header{traceparentHeaderName: []string{childTraceparent}}
		if tracestate != "" {
			carrier.Set(tracestateHeaderName, tracestate)
		}
		ctx := telemetry.ExtractHTTPContext(request.Context(), carrier)
		ctx = domain.WithTraceparent(ctx, childTraceparent)
		if tracestate != "" {
			ctx = domain.WithTracestate(ctx, tracestate)
		}
		ctx = context.WithValue(ctx, traceparentAppliedKey{}, true)

		response.Header().Set(traceparentHeaderName, childTraceparent)
		if tracestate != "" {
			response.Header().Set(tracestateHeaderName, tracestate)
		}
		next.ServeHTTP(response, request.WithContext(ctx))
	})
}

func newRandomChildTraceparent(parent string) (string, bool) {
	parsed, ok := domain.ParseTraceparent(parent)
	if !ok {
		return "", false
	}
	return "00-" + parsed.TraceID + "-" + randomNonZeroLowerHex(8, parsed.SpanID) + "-" + parsed.Flags, true
}

func newRandomRootTraceparent() string {
	return "00-" + randomNonZeroLowerHex(16, "") + "-" + randomNonZeroLowerHex(8, "") + "-01"
}

func randomNonZeroLowerHex(size int, avoid string) string {
	buf := make([]byte, size)
	for {
		_, _ = cryptorand.Read(buf)
		encoded := hex.EncodeToString(buf)
		if isNonZeroHex(encoded) && encoded != avoid {
			return encoded
		}
	}
}

func isNonZeroHex(value string) bool {
	for i := 0; i < len(value); i++ {
		if value[i] != '0' {
			return true
		}
	}
	return false
}

func sanitizeTracestate(values []string) string {
	if len(values) == 0 {
		return ""
	}
	parts := make([]string, 0, len(values))
	for _, value := range values {
		trimmed := strings.TrimSpace(value)
		if trimmed == "" {
			continue
		}
		if strings.ContainsAny(trimmed, "\r\n\x00") {
			return ""
		}
		parts = append(parts, trimmed)
	}
	joined := strings.Join(parts, ",")
	if len(joined) > maxTracestateBytes {
		return ""
	}
	return joined
}
