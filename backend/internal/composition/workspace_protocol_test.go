package composition

import (
	protocol "github.com/domainry/praxis-protocol/go/v9"
	"testing"
)

func TestConsoleWorkspaceFromEnvironment(t *testing.T) {
	var wire protocol.WorkspaceCommand
	if err := protocol.DecodeStrict([]byte(`{"command":"create","params":{"commandId":"create-abc","workspaceId":"ws-abc","spec":{"environmentId":"env-abc","displayName":"Demo"},"preferredNodeId":null}}`), &wire); err != nil {
		t.Fatal(err)
	}
	cmd, err := workspaceApplicationCommand(wire)
	if err != nil || !cmd.EnvironmentSpecified || cmd.Spec.EnvironmentID != "env-abc" || cmd.Spec.DisplayName != "Demo" || !cmd.HasValidCommandEnvelope() || cmd.RepositoryBindingSpecified || cmd.RequestedModelSpecified {
		t.Fatalf("%+v %v", cmd, err)
	}
}
