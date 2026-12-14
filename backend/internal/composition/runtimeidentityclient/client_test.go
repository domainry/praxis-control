package runtimeidentityclient

import "testing"

func TestNormalizeRuntimePublicOrigin(t *testing.T) {
	valid := []struct {
		name        string
		raw         string
		development bool
		want        string
	}{
		{name: "empty", raw: "", development: false, want: ""},
		{name: "production https", raw: "https://identity.example.com/", development: false, want: "https://identity.example.com"},
		{name: "development praxis-identity http", raw: "http://praxis-identity:31810/", development: true, want: "http://praxis-identity:31810"},
	}
	for _, tc := range valid {
		t.Run(tc.name, func(t *testing.T) {
			got, err := normalizeRuntimePublicOrigin(tc.raw, tc.development)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tc.want {
				t.Fatalf("got %q want %q", got, tc.want)
			}
		})
	}

	invalid := []struct {
		name        string
		raw         string
		development bool
	}{
		{name: "production http rejected", raw: "http://praxis-identity:31810", development: false},
		{name: "development arbitrary http host rejected", raw: "http://127.0.0.1:31810", development: true},
		{name: "path rejected", raw: "https://identity.example.com/prefix", development: true},
		{name: "userinfo rejected", raw: "https://user:pass@identity.example.com", development: true},
		{name: "query rejected", raw: "https://identity.example.com?a=1", development: true},
		{name: "scheme rejected", raw: "ftp://identity.example.com", development: true},
	}
	for _, tc := range invalid {
		t.Run(tc.name, func(t *testing.T) {
			if _, err := normalizeRuntimePublicOrigin(tc.raw, tc.development); err == nil {
				t.Fatalf("expected error for %q (dev=%v)", tc.raw, tc.development)
			}
		})
	}
}
