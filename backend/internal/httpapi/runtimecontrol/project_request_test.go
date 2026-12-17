package runtimecontrol

import (
	"net/http/httptest"
	"strings"
	"testing"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

func TestProjectRequestFields(t *testing.T) {
	for _, tc := range []struct {
		endpoint, body string
		allowed        bool
	}{
		{myProjectWrite, `{"action":"register_local","revision":"0","reason":"本机","source":"browser-1"}`, true},
		{myProjectWrite, `{"action":"register_remote","revision":"0","reason":"远程个人设备","source":"https://ide.example.org/"}`, true},
		{myProjectWrite, `{"action":"request_cloud","profile":"large","environment":"python","revision":"0","reason":"云端开发"}`, true},
		{myProjectWrite, `{"action":"approve","revision":"0","reason":"批准","source":"ticket"}`, false},
		{myProjectWrite, `{"action":"request","revision":"1","source":"repo","reason":"临时开发","access":"read_write","days":7}`, true},
		{myProjectWrite, `{"action":"request_upgrade","revision":"2","reason":"本地开发","cpu":4,"memory_gib":8}`, true},
		{myProjectWrite, `{"action":"complete_upgrade","revision":"3","reason":"核验配置","source":"ticket"}`, false},
		{projectWrite, `{"action":"complete_upgrade","revision":"3","reason":"核验配置","source":"ticket"}`, false},
	} {
		found := false
		for _, policy := range managementPolicyTemplates {
			if policy.ID != tc.endpoint {
				continue
			}
			found = true
			req := httptest.NewRequest("POST", "/", strings.NewReader(tc.body))
			err := managementhttp.DecodeStrictJSON(req, policy.ManagementEndpointSecurityPolicy, new(domain.ProjectChange))
			if (err == nil) != tc.allowed {
				t.Fatalf("%s: %s: %v", tc.endpoint, tc.body, err)
			}
		}
		if !found {
			t.Fatal(tc.endpoint)
		}
	}
}
