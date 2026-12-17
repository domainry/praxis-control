package guardclient

import (
	"fmt"
	"net/netip"
	"strings"
	"testing"

	"github.com/domainry/praxis-control/internal/composition/servicehttp"
)

func TestProductionGuardEndpointRequiresHTTPSAndRejectsMetadata(t *testing.T) {
	for _, endpoint := range []string{
		"http://guard.internal:31930", "http://169.254.169.254:31930", "https://user:password@guard.example.com", "https://guard.example.com/path",
	} {
		if _, _, err := servicehttp.ValidateEndpoint(endpoint, false, ""); err == nil {
			t.Fatalf("unsafe Guard endpoint accepted: %s", endpoint)
		}
	}
	if _, _, err := servicehttp.ValidateEndpoint("https://guard.example.com", false, ""); err != nil {
		t.Fatal(err)
	}
}

func TestGuardAddressPolicyRejectsCloudMetadataAndFabric(t *testing.T) {
	for _, value := range []string{"168.63.129.16", "169.254.169.254", "fd00:ec2::254", "fd20:ce::254"} {
		if servicehttp.AllowedAddress(netip.MustParseAddr(value), false, "guard.internal", "") {
			t.Fatalf("cloud metadata or fabric address %s accepted", value)
		}
	}
}

func TestEvaluateResponseFormattingRedactsAdmissionToken(t *testing.T) {
	response := EvaluateResponse{DecisionID: "decision-a", Verdict: "allow", AdmissionToken: "signed-secret-artifact"}
	formatted := fmt.Sprintf("%v %#v", response, response)
	if strings.Contains(formatted, response.AdmissionToken) || !strings.Contains(formatted, "[redacted]") {
		t.Fatalf("Admission token leaked: %s", formatted)
	}
}
