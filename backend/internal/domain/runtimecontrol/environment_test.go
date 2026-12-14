package runtimecontrol

import (
	"testing"
	"time"
)

func TestEnvironmentBlueprintRevisionBindsNonSecretConfiguration(t *testing.T) {
	now := time.Date(2026, 12, 11, 12, 0, 0, 0, time.UTC)
	value, err := NewEnvironmentBlueprint(
		"tenant-a", "blueprint-a", 1, "Standard", "binding-a",
		"sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "standard", 20<<30,
		"codex-acp", CodingAgentSmartApprove, "model-a", "user-a", true, now,
	)
	if err != nil {
		t.Fatal(err)
	}
	changed := value
	changed.CodingAgentProvider = "other-agent"
	if changed.Validate() == nil {
		t.Fatal("blueprint accepted a configuration change without a new revision")
	}
	if value.RepositoryBindingRevision == "" || value.Revision == value.RepositoryBindingRevision {
		t.Fatal("blueprint revision does not independently bind its complete configuration")
	}
}

func TestEnvironmentRevisionBindsOwnerAndExactBlueprintVersion(t *testing.T) {
	now := time.Date(2026, 12, 11, 12, 0, 0, 0, time.UTC)
	value, err := NewEnvironment(
		"tenant-a", "environment-a", "user-a", "Primary", "blueprint-a", 3,
		"sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", true, now,
	)
	if err != nil {
		t.Fatal(err)
	}
	changed := value
	changed.OwnerUserID = "user-b"
	if changed.Validate() == nil {
		t.Fatal("environment accepted an owner change without a new revision")
	}
	changed = value
	changed.BlueprintVersion++
	if changed.Validate() == nil {
		t.Fatal("environment accepted blueprint version drift without a new revision")
	}
}
