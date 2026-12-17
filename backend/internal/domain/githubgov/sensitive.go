package githubgov

import (
	"path"
	"strings"
)

// Sensitive paths are repository-relative exact filenames, directory/** or **.
// Ambiguous patterns are rejected instead of silently reducing coverage.
func (p Protection) validSensitivePaths() bool {
	seen := map[string]bool{}
	for _, pattern := range p.SensitivePaths {
		if seen[pattern] || !sensitivePattern(pattern).valid() {
			return false
		}
		seen[pattern] = true
	}
	return true
}

type sensitivePattern string

func (p sensitivePattern) valid() bool {
	if p == "**" {
		return true
	}
	base := sensitivePattern(strings.TrimSuffix(string(p), "/**"))
	return base.named() && base.relative() && base.literal()
}
func (p sensitivePattern) named() bool { return p != "" && p != "." && p != ".." }
func (p sensitivePattern) relative() bool {
	base := string(p)
	return !strings.HasPrefix(base, "/") && !strings.HasPrefix(base, "../") && path.Clean(base) == base
}
func (p sensitivePattern) literal() bool {
	base := string(p)
	return strings.TrimSpace(base) == base && !strings.ContainsAny(base, "*?[]\\\x00\r\n")
}
func (p sensitivePattern) matches(file string) bool {
	if p == "**" || string(p) == file {
		return true
	}
	return p.contains(file)
}
func (p sensitivePattern) contains(file string) bool {
	prefix, ok := strings.CutSuffix(string(p), "/**")
	return ok && strings.HasPrefix(file, prefix+"/")
}
func (p Protection) Sensitive(file string) bool {
	if file == "" {
		return false
	}
	for _, pattern := range p.SensitivePaths {
		if sensitivePattern(pattern).matches(file) {
			return true
		}
	}
	return false
}

// The same GitHub identity may hold both roles, but one vote never fills both.
func IndependentReviewers(owners, security []int64) bool {
	_, _, ok := ReviewerPair(owners, security)
	return ok
}

func ReviewerPair(owners, security []int64) (int64, int64, bool) {
	for _, o := range owners {
		for _, s := range security {
			if o > 0 && s > 0 && o != s {
				return o, s, true
			}
		}
	}
	return 0, 0, false
}
