package runtimecontrol

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type lifecycleStub struct {
	impact domain.GitImpact
	calls  int
}

func (s *lifecycleStub) GitImpact(_ context.Context, tenant, id string) (domain.GitImpact, error) {
	if tenant != "tenant-a" || id != "main" {
		return domain.GitImpact{}, domain.ErrInvalid
	}
	return s.impact, nil
}
func (s *lifecycleStub) ChangeGitConnection(_ context.Context, c domain.GitChange, m domain.RepositoryMutation) (bool, error) {
	if m.Validate() != nil || m.TenantID != "tenant-a" || m.UserID != "user-a" || m.RequestDigest != c.Digest() {
		return false, domain.ErrInvalid
	}
	s.calls++
	return false, nil
}
func TestGitChangeManagement(t *testing.T) {
	app := newManagementMutationTestApplication(t, PermissionRepositoryConnectionManage)
	stub := &lifecycleStub{impact: domain.GitImpact{Revision: "sha256:" + strings.Repeat("a", 64), Active: true, UpdatedAt: 123, Bindings: []domain.GitBindingImpact{}, Environments: []domain.GitEnvironmentImpact{}}}
	stub.impact.Seal("tenant-a", "main")
	app.handler.(*managementHandler).gitLifecycle = stub
	preview := performManagementRequest(app.handler, ManagementBasePath+"/git-connections/impact?connection_id=main")
	if preview.Code != 200 || !strings.Contains(preview.Body.String(), stub.impact.Fingerprint) {
		t.Fatal(preview.Code, preview.Body.String())
	}
	for i, action := range []string{"edit", "enable", "disable", "delete", "unknown"} {
		c := domain.GitChange{ID: "main", Fingerprint: stub.impact.Fingerprint, Action: action}
		if action == "edit" {
			c.Origin = "https://git.example.com"
		}
		body, _ := json.Marshal(c)
		req := httptest.NewRequest("POST", ManagementBasePath+"/git-connections/change", strings.NewReader(string(body)))
		req.Header.Set("Origin", "https://console.example.com")
		req.Header.Set("Authorization", "Bearer human-access-token")
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Idempotency-Key", fmt.Sprintf("git-change-%d", i))
		res := httptest.NewRecorder()
		app.handler.ServeHTTP(res, req)
		expected := http.StatusOK
		if action == "unknown" {
			expected = http.StatusBadRequest
		}
		if res.Code != expected {
			t.Fatal(action, res.Code, res.Body.String())
		}
	}
	if stub.calls != 4 {
		t.Fatal(stub.calls)
	}
}
