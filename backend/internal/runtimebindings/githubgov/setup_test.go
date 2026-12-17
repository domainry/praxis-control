package githubgov

import (
	"encoding/json"
	gov "github.com/domainry/praxis-control/internal/domain/githubgov"
	"os"
	"strings"
	"testing"
)

func TestRunbookRegistry(t *testing.T) {
	data, err := os.ReadFile("../../../../docs/github-governance-setup.md")
	if err != nil {
		t.Fatal(err)
	}
	_, jsonPart, ok := strings.Cut(string(data), "```json\n")
	if !ok {
		t.Fatal("missing example")
	}
	config, _, _ := strings.Cut(jsonPart, "```")
	path := t.TempDir() + "/registry.json"
	if err = os.WriteFile(path, []byte(config), 0600); err != nil {
		t.Fatal(err)
	}
	registry, err := Load(path)
	if err != nil || len(registry.Entries) != 1 || !registry.Entries[0].Frozen {
		t.Fatal(err)
	}
	unpinned := strings.NewReplacer(`"reviewer":805`, `"reviewer":0`, `"security":806`, `"security":0`).Replace(config)
	if err := os.WriteFile(path, []byte(unpinned), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := Load(path); err != nil {
		t.Fatal(err)
	}
	var parsed configuration
	if err := json.Unmarshal([]byte(config), &parsed); err != nil {
		t.Fatal(err)
	}
	other := parsed.Repositories[0]
	other.FullName = "example/second"
	other.Scope.RepoID++
	other.Grants = append([]gov.Grant{}, other.Grants...)
	for i := range other.Grants {
		other.Grants[i].Scope = other.Scope
	}
	parsed.Repositories = append(parsed.Repositories, other)
	raw, err := json.Marshal(parsed)
	if err != nil {
		t.Fatal(err)
	}
	if err = os.WriteFile(path, raw, 0600); err != nil {
		t.Fatal(err)
	}
	both, err := Load(path)
	if err != nil || len(both.Entries) != 2 {
		t.Fatal(err)
	}
	for _, entry := range both.Entries {
		if entry.Template != "standard-v1" || entry.Protection == nil || entry.Protection.Reviews != 1 {
			t.Fatal(entry.Template)
		}
	}
	live := strings.Replace(config, `"OwnerReviewers":["reviewer"]`, `"OwnerTeam":{"ID":44,"Slug":"owners"}`, 1)
	live = strings.Replace(live, `"SecurityReviewers":["security"]`, `"SecurityTeam":{"ID":45,"Slug":"security"}`, 1)
	if err = os.WriteFile(path, []byte(live), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := Load(path); err != nil {
		t.Fatal(err)
	}
	for name, invalid := range map[string]string{
		"invalid baseline":    strings.Replace(config, strings.Repeat("a", 40), "bad", 1),
		"zero baseline":       strings.Replace(config, strings.Repeat("a", 40), strings.Repeat("0", 40), 1),
		"wildcard baseline":   strings.Replace(config, `"Branch":"main"`, `"Branch":"*"`, 1),
		"shared code hook":    strings.Replace(config, "/code-webhook", "/merge-webhook", 1),
		"missing code hook":   strings.Replace(config, `,"WebhookSecretFile":"/run/secrets/praxis-github/code-webhook"`, "", 1),
		"shared hook":         strings.Replace(config, "/merge-webhook", "/webhook", 1),
		"key as hook":         strings.Replace(config, "/merge-webhook", "/merge.pem", 1),
		"missing hook":        strings.Replace(config, `,"WebhookSecretFile":"/run/secrets/praxis-github/merge-webhook"`, "", 1),
		"same bot":            strings.Replace(config, `"CodeBotID":503`, `"CodeBotID":502`, 1),
		"human bot":           strings.Replace(config, `"CodeBotID":503`, `"CodeBotID":804`, 1),
		"same team":           strings.Replace(live, `"ID":45`, `"ID":44`, 1),
		"invalid team slug":   strings.Replace(live, `"Slug":"owners"`, `"Slug":"../owners"`, 1),
		"team plus fallback":  strings.Replace(live, `"OwnerTeam":`, `"OwnerReviewers":["reviewer"],"OwnerTeam":`, 1),
		"same identity":       strings.Replace(config, `"SecurityReviewers":["security"]`, `"SecurityReviewers":["reviewer"]`, 1),
		"missing grant":       strings.Replace(config, `"User":"security","Action":"review"`, `"User":"security","Action":"read"`, 1),
		"unknown template":    strings.Replace(config, `"Template":"standard-v1"`, `"Template":"unknown"`, 1),
		"ambiguous template":  strings.Replace(config, `"Template":`, `"Protection":{},"Template":`, 1),
		"unchecked CI":        strings.Replace(config, `"integration_id":601`, `"integration_id":302`, 1),
		"extra document":      config + "{}",
		"shared application":  strings.Replace(config, "303", "301", 1),
		"shared installation": strings.Replace(config, "403", "401", 1),
		"shared key":          strings.Replace(config, "code.pem", "merge.pem", 1),
		"wrong merge app":     strings.Replace(config, "302", "304", 1),
		"unknown action":      strings.Replace(config, "manage", "mange", 1),
	} {
		t.Run(name, func(t *testing.T) {
			if err := os.WriteFile(path, []byte(invalid), 0600); err != nil {
				t.Fatal(err)
			}
			if _, err := Load(path); err == nil {
				t.Fatal("accepted invalid registry")
			}
		})
	}
}
