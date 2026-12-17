package githubgov

import "testing"

func TestSensitivePatterns(t *testing.T) {
	p := Protection{SensitivePaths: []string{"auth/**", "infra/key.yml"}}
	for file, want := range map[string]bool{"auth/login": true, "auth/sub/role": true, "infra/key.yml": true, "authority/a": false, "x/auth/a": false, "infra/key.yml.bak": false} {
		if p.Sensitive(file) != want {
			t.Fatal(file)
		}
	}
	p.SensitivePaths = []string{"**"}
	if !p.Sensitive("readme") || p.Sensitive("") {
		t.Fatal("entire repository")
	}
	for _, invalid := range []string{"", "../**", "/absolute", "dir/", "**/file", "/", "a/*", "a//b", "auth/../auth", "a\\b", "auth/**/file"} {
		p.SensitivePaths = []string{invalid}
		if p.validSensitivePaths() {
			t.Fatal(invalid)
		}
	}
	if IndependentReviewers([]int64{1}, []int64{1}) || !IndependentReviewers([]int64{1, 2}, []int64{1}) {
		t.Fatal("identity isolation")
	}
}
