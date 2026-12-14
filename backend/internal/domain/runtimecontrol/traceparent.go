package runtimecontrol

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"strconv"
	"strings"
	"time"
)

type traceparentContextKey struct{}
type tracestateContextKey struct{}

type TraceContext struct {
	TraceID string
	SpanID  string
	Flags   string
}

func (value TraceContext) String() string {
	return "00-" + value.TraceID + "-" + value.SpanID + "-" + value.Flags
}

func (value TraceContext) HasValidComponents() bool {
	return isLowerHexNonZero(value.TraceID) && isLowerHexNonZero(value.SpanID) && isLowerHex(value.Flags)
}

type rawTraceparent string

func (raw rawTraceparent) HasVersion00Prefix() bool {
	return len(raw) == 55 && raw[0] == '0' && raw[1] == '0'
}

func (raw rawTraceparent) HasExpectedDelimiters() bool {
	return raw[2] == '-' && raw[35] == '-' && raw[52] == '-'
}

func (raw rawTraceparent) HasValidEnvelope() bool {
	return raw.HasVersion00Prefix() && raw.HasExpectedDelimiters()
}

func ParseTraceparent(raw string) (TraceContext, bool) {
	trimmed := rawTraceparent(strings.TrimSpace(raw))
	if !trimmed.HasValidEnvelope() {
		return TraceContext{}, false
	}
	candidate := TraceContext{
		TraceID: string(trimmed[3:35]),
		SpanID:  string(trimmed[36:52]),
		Flags:   string(trimmed[53:55]),
	}
	if !candidate.HasValidComponents() {
		return TraceContext{}, false
	}
	return candidate, true
}

func ValidTraceparent(raw string) bool {
	_, ok := ParseTraceparent(raw)
	return ok
}

func NormalizeTraceparent(raw string) string {
	parsed, ok := ParseTraceparent(raw)
	if !ok {
		return ""
	}
	return parsed.String()
}

func NewChildTraceparent(parent string) (string, bool) {
	parsed, ok := ParseTraceparent(parent)
	if !ok {
		return "", false
	}
	return "00-" + parsed.TraceID + "-" + deriveLowerHex(8, parsed.String(), parsed.SpanID) + "-" + parsed.Flags, true
}

func NewRootTraceparent() string {
	seed := "root:" + strconv.FormatInt(time.Now().UTC().UnixNano(), 10)
	return "00-" + deriveLowerHex(16, seed+":trace", "") + "-" + deriveLowerHex(8, seed+":span", "") + "-01"
}

func WithTraceparent(ctx context.Context, raw string) context.Context {
	if ctx == nil {
		return nil
	}
	normalized := NormalizeTraceparent(raw)
	if normalized == "" {
		return ctx
	}
	return context.WithValue(ctx, traceparentContextKey{}, normalized)
}

func WithDerivedTraceparent(ctx context.Context, parent string) (context.Context, string) {
	if ctx == nil {
		return nil, ""
	}
	if child, ok := NewChildTraceparent(parent); ok {
		return WithTraceparent(ctx, child), child
	}
	if existing := TraceparentFromContext(ctx); existing != "" {
		if child, ok := NewChildTraceparent(existing); ok {
			return WithTraceparent(ctx, child), child
		}
	}
	return ctx, ""
}

func TraceparentFromContext(ctx context.Context) string {
	if ctx == nil {
		return ""
	}
	value, _ := ctx.Value(traceparentContextKey{}).(string)
	return NormalizeTraceparent(value)
}

func WithTracestate(ctx context.Context, raw string) context.Context {
	if ctx == nil {
		return nil
	}
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" || len(trimmed) > 512 || strings.ContainsAny(trimmed, "\r\n\x00") {
		return ctx
	}
	return context.WithValue(ctx, tracestateContextKey{}, trimmed)
}

func TracestateFromContext(ctx context.Context) string {
	if ctx == nil {
		return ""
	}
	value, _ := ctx.Value(tracestateContextKey{}).(string)
	return value
}

type hexByte byte

func (c hexByte) IsDigit() bool {
	return c >= '0' && c <= '9'
}

func (c hexByte) IsLowerHexAlpha() bool {
	return c >= 'a' && c <= 'f'
}

func (c hexByte) IsLowerHex() bool {
	return c.IsDigit() || c.IsLowerHexAlpha()
}

func isLowerHex(value string) bool {
	if value == "" {
		return false
	}
	for i := 0; i < len(value); i++ {
		if !hexByte(value[i]).IsLowerHex() {
			return false
		}
	}
	return true
}

func isLowerHexNonZero(value string) bool {
	if !isLowerHex(value) {
		return false
	}
	for i := 0; i < len(value); i++ {
		if value[i] != '0' {
			return true
		}
	}
	return false
}

func deriveLowerHex(size int, seed string, avoid string) string {
	nowNano := strconv.FormatInt(time.Now().UTC().UnixNano(), 10)
	for attempt := 0; ; attempt++ {
		sum := sha256.Sum256([]byte(seed + "|" + nowNano + "|" + strconv.Itoa(attempt)))
		encoded := hex.EncodeToString(sum[:size])
		if isLowerHexNonZero(encoded) && encoded != avoid {
			return encoded
		}
	}
}
