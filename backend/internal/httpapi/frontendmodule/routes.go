package frontendmodule

import (
	"bytes"
	"crypto/sha256"
	"crypto/subtle"
	"embed"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strconv"
	"strings"

	"github.com/domainry/domainry-foundation/httpresponse"
)

const (
	ModuleBasePath = "/praxis/modules/praxis-control/0.5.29"
	manifestPath   = ModuleBasePath + "/module.json"
	assetName      = "praxis-control-module.v0.5.29.js"
	AssetPath      = ModuleBasePath + "/" + assetName
)

//go:embed assets/module.json assets/praxis-control-module.v0.5.29.js
var distribution embed.FS

type descriptor struct {
	Schema                string            `json:"schema"`
	ModuleKey             string            `json:"module_key"`
	OwnerService          string            `json:"owner_service"`
	Version               string            `json:"version"`
	ShellContractVersion  string            `json:"shell_contract_version"`
	FrontendEntry         string            `json:"frontend_entry"`
	ContentDigestSHA256   string            `json:"content_digest_sha256"`
	Integrity             string            `json:"integrity"`
	Routes                []descriptorRoute `json:"routes"`
	Navigation            []navigationItem  `json:"navigation"`
	APIBindings           []apiBinding      `json:"api_bindings"`
	Locales               []string          `json:"locales"`
	MinimumConsoleVersion string            `json:"minimum_console_version"`
}

type descriptorRoute struct {
	Path                 string   `json:"path"`
	Export               string   `json:"export"`
	RequiredCapabilities []string `json:"required_capabilities"`
}

type navigationItem struct {
	Group                string            `json:"group"`
	Key                  string            `json:"key"`
	Route                string            `json:"route"`
	Icon                 string            `json:"icon"`
	Labels               map[string]string `json:"labels"`
	RequiredCapabilities []string          `json:"required_capabilities"`
}

type apiBinding struct {
	Audience           string   `json:"audience"`
	PathPrefixes       []string `json:"path_prefixes"`
	Methods            []string `json:"methods"`
	BrowserSessionPath string   `json:"browser_session_path"`
}

type routes struct {
	manifest []byte
	asset    []byte
	etag     string
}

func NewRoutes() (http.Handler, error) {
	manifest, err := distribution.ReadFile("assets/module.json")
	if err != nil {
		return nil, errors.New("read embedded Praxis Control frontend descriptor")
	}
	asset, err := distribution.ReadFile("assets/" + assetName)
	if err != nil {
		return nil, errors.New("read embedded Praxis Control frontend module")
	}
	return newRoutes(manifest, asset)
}

func newRoutes(manifest, asset []byte) (http.Handler, error) {
	if len(manifest) == 0 || len(manifest) > 32<<10 || len(asset) == 0 || len(asset) > 4<<20 {
		return nil, errors.New("Praxis Control frontend distribution size is invalid")
	}
	decoder := json.NewDecoder(bytes.NewReader(manifest))
	decoder.DisallowUnknownFields()
	var value descriptor
	if err := decoder.Decode(&value); err != nil {
		return nil, errors.New("decode Praxis Control frontend descriptor")
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return nil, errors.New("Praxis Control frontend descriptor has trailing JSON")
	}
	if err := validateDescriptor(value, asset); err != nil {
		return nil, err
	}
	return &routes{manifest: bytes.Clone(manifest), asset: bytes.Clone(asset), etag: `"sha256-` + value.ContentDigestSHA256 + `"`}, nil
}

func validateDescriptor(value descriptor, asset []byte) error {
	resourceCapabilities := []string{"code.control_resources.read"}
	repositoryCapabilities := []string{"code.repositories.read"}
	infrastructureCapabilities := []string{"code.infrastructure.read"}
	environmentCapabilities := []string{"code.environments.read"}
	sessionCapabilities := []string{"code.sessions.read"}
	toolPolicyCapabilities := []string{"code.tool_policy.read"}
	if value.Schema != "praxis-console-source-module-v1" || value.ModuleKey != "praxis-control" || value.OwnerService != "praxis-control" ||
		value.Version != "0.5.29" || value.ShellContractVersion != "praxis-console-shell-v1" || value.FrontendEntry != AssetPath ||
		value.MinimumConsoleVersion != "0.1.0" || len(value.Routes) != 6 ||
		!exactRoute(value.Routes[0], "/code/resources", "mountPraxisControlResourcesModule", resourceCapabilities) ||
		!exactRoute(value.Routes[1], "/code/repositories", "mountPraxisControlRepositoriesModule", repositoryCapabilities) ||
		!exactRoute(value.Routes[2], "/code/infrastructure", "mountPraxisControlInfrastructureModule", infrastructureCapabilities) ||
		!exactRoute(value.Routes[3], "/code/environments", "mountPraxisControlEnvironmentsModule", environmentCapabilities) ||
		!exactRoute(value.Routes[4], "/code/sessions", "mountPraxisControlSessionsModule", sessionCapabilities) ||
		!exactRoute(value.Routes[5], "/code/tool-policy", "mountPraxisControlToolPolicyModule", toolPolicyCapabilities) ||
		len(value.Navigation) != 6 ||
		!exactNavigation(value.Navigation[0], "development", "control-resources", "/code/resources", "server", map[string]string{"en-US": "Resources", "zh-CN": "资源", "ja-JP": "リソース"}, resourceCapabilities) ||
		!exactNavigation(value.Navigation[1], "development", "control-repositories", "/code/repositories", "network", map[string]string{"en-US": "Repositories", "zh-CN": "代码仓库", "ja-JP": "リポジトリ"}, repositoryCapabilities) ||
		!exactNavigation(value.Navigation[2], "development", "control-infrastructure", "/code/infrastructure", "activity", map[string]string{"en-US": "Infrastructure", "zh-CN": "基础设施", "ja-JP": "インフラ"}, infrastructureCapabilities) ||
		!exactNavigation(value.Navigation[3], "development", "control-environments", "/code/environments", "boxes", map[string]string{"en-US": "Environments", "zh-CN": "环境", "ja-JP": "環境"}, environmentCapabilities) ||
		!exactNavigation(value.Navigation[4], "development", "control-sessions", "/code/sessions", "search", map[string]string{"en-US": "Sessions", "zh-CN": "会话", "ja-JP": "セッション"}, sessionCapabilities) ||
		!exactNavigation(value.Navigation[5], "security", "tool-policy", "/code/tool-policy", "shield-check", map[string]string{"en-US": "Tool policy", "zh-CN": "工具审批规则", "ja-JP": "ツールポリシー"}, toolPolicyCapabilities) ||
		len(value.APIBindings) != 1 || value.APIBindings[0].Audience != "praxis-control" ||
		!exactStrings(value.APIBindings[0].PathPrefixes, []string{"/api/control-management/v1/", "/api/code/v1/workspaces/"}) ||
		!exactStrings(value.APIBindings[0].Methods, []string{"GET", "POST"}) || value.APIBindings[0].BrowserSessionPath != "/api/code/v1/auth" ||
		!exactStrings(value.Locales, []string{"en-US", "zh-CN", "ja-JP"}) {
		return errors.New("Praxis Control frontend descriptor contract is invalid")
	}
	digest := sha256.Sum256(asset)
	declaredDigest, err := hex.DecodeString(value.ContentDigestSHA256)
	if err != nil || len(declaredDigest) != sha256.Size || subtle.ConstantTimeCompare(declaredDigest, digest[:]) != 1 {
		return errors.New("Praxis Control frontend digest does not match embedded module")
	}
	if !strings.HasPrefix(value.Integrity, "sha256-") {
		return errors.New("Praxis Control frontend integrity is invalid")
	}
	declaredIntegrity, err := base64.StdEncoding.DecodeString(strings.TrimPrefix(value.Integrity, "sha256-"))
	if err != nil || len(declaredIntegrity) != sha256.Size || subtle.ConstantTimeCompare(declaredIntegrity, digest[:]) != 1 {
		return errors.New("Praxis Control frontend integrity does not match embedded module")
	}
	return nil
}

func exactRoute(actual descriptorRoute, path, export string, capabilities []string) bool {
	return actual.Path == path && actual.Export == export && exactStrings(actual.RequiredCapabilities, capabilities)
}

func exactNavigation(actual navigationItem, group, key, route, icon string, labels map[string]string, capabilities []string) bool {
	if actual.Group != group || actual.Key != key || actual.Route != route || actual.Icon != icon ||
		!exactStrings(actual.RequiredCapabilities, capabilities) || len(actual.Labels) != len(labels) {
		return false
	}
	for locale, label := range labels {
		if actual.Labels[locale] != label {
			return false
		}
	}
	return true
}

func exactStrings(actual, expected []string) bool {
	if len(actual) != len(expected) {
		return false
	}
	for index := range expected {
		if actual[index] != expected[index] {
			return false
		}
	}
	return true
}

func (handler *routes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setSecurityHeaders(response.Header())
	if request == nil || request.URL == nil || request.URL.RawQuery != "" || request.URL.Fragment != "" {
		httpresponse.WriteError(response, request, httpresponse.Failure{Status: http.StatusBadRequest, Code: "control.frontend_request_invalid"})
		return
	}
	if request.Method != http.MethodGet && request.Method != http.MethodHead {
		response.Header().Set("Allow", "GET, HEAD")
		httpresponse.WriteError(response, request, httpresponse.Failure{Status: http.StatusMethodNotAllowed, Code: "control.frontend_method_not_allowed"})
		return
	}
	switch request.URL.Path {
	case manifestPath:
		response.Header().Set("Cache-Control", "no-store")
		response.Header().Set("Content-Type", "application/json")
		handler.write(response, request, handler.manifest)
	case AssetPath:
		response.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		response.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		response.Header().Set("ETag", handler.etag)
		if request.Header.Get("If-None-Match") == handler.etag {
			response.WriteHeader(http.StatusNotModified)
			return
		}
		handler.write(response, request, handler.asset)
	default:
		httpresponse.WriteError(response, request, httpresponse.Failure{Status: http.StatusNotFound, Code: "control.frontend_not_found"})
	}
}

func (handler *routes) write(response http.ResponseWriter, request *http.Request, content []byte) {
	response.Header().Set("Content-Length", strconv.Itoa(len(content)))
	response.WriteHeader(http.StatusOK)
	if request.Method == http.MethodHead {
		return
	}
	_, _ = response.Write(content)
}

func setSecurityHeaders(header http.Header) {
	header.Set("Content-Security-Policy", "default-src 'none'; base-uri 'none'; frame-ancestors 'none'")
	header.Set("Cross-Origin-Resource-Policy", "same-origin")
	header.Set("Referrer-Policy", "no-referrer")
	header.Set("X-Content-Type-Options", "nosniff")
	header.Set("X-Frame-Options", "DENY")
	header.Set("X-Robots-Tag", "noindex, nofollow")
}
