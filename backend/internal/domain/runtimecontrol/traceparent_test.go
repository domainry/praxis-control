package runtimecontrol

import (
	"testing"
)

func TestW3CTraceparentParseAndChildDerivation(t *testing.T) {
	const (
		validTraceID    = "4bf92f3577b34da6a3ce929d0e0e4736"
		validParentSpan = "00f067aa0ba902b7"
		validHeader     = "00-" + validTraceID + "-" + validParentSpan + "-01"
	)

	parsed, ok := ParseTraceparent(validHeader)
	if !ok || parsed.TraceID != validTraceID || parsed.SpanID != validParentSpan || parsed.Flags != "01" {
		t.Fatalf("parsed=%+v ok=%v", parsed, ok)
	}
	if !ValidTraceparent(validHeader) || NormalizeTraceparent(" "+validHeader+" ") != validHeader {
		t.Fatalf("valid/normalize failed for %q", validHeader)
	}

	child, ok := NewChildTraceparent(validHeader)
	if !ok {
		t.Fatal("expected valid child traceparent")
	}
	childParsed, ok := ParseTraceparent(child)
	if !ok || childParsed.TraceID != validTraceID || childParsed.SpanID == validParentSpan || childParsed.Flags != "01" {
		t.Fatalf("unexpected child traceparent %q", child)
	}

	root := NewRootTraceparent()
	if !ValidTraceparent(root) {
		t.Fatalf("invalid generated root traceparent %q", root)
	}

	for _, invalid := range []string{
		"",
		"00-00000000000000000000000000000000-00f067aa0ba902b7-01",
		"00-4bf92f3577b34da6a3ce929d0e0e4736-0000000000000000-01",
		"ff-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
		"00-4BF92F3577B34DA6A3CE929D0E0E4736-00f067aa0ba902b7-01",
		"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
	} {
		if ValidTraceparent(invalid) || NormalizeTraceparent(invalid) != "" {
			t.Fatalf("invalid traceparent %q accepted", invalid)
		}
	}

	ctx, derived := WithDerivedTraceparent(t.Context(), validHeader)
	if !ValidTraceparent(derived) || TraceparentFromContext(ctx) != derived {
		t.Fatalf("derived=%q ctx=%q", derived, TraceparentFromContext(ctx))
	}
	derivedParsed, _ := ParseTraceparent(derived)
	if derivedParsed.TraceID != validTraceID || derivedParsed.SpanID == validParentSpan {
		t.Fatalf("derived traceparent did not preserve TraceID with fresh child SpanID: %q", derived)
	}
}
