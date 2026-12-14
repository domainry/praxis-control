package localdockerdriver

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

type volumeDriftRunner struct {
	volume  []byte
	stopped bool
}

func (runner *volumeDriftRunner) Run(_ context.Context, _ []byte, arguments ...string) ([]byte, error) {
	switch arguments[0] {
	case "inspect":
		return nil, nil
	case "volume":
		return runner.volume, nil
	case "stop":
		runner.stopped = true
		return nil, nil
	default:
		return nil, fmt.Errorf("unexpected Docker command: %s", arguments[0])
	}
}

func testIdentity() domain.Identity {
	return domain.Identity{TenantID: "tenant-a", RuntimeID: "runtime-a", OwnerKey: "owner-a", FencingRevision: 1}
}

func testSpec() domain.RuntimeSpec {
	return domain.RuntimeSpec{
		TenantID: "tenant-a", RuntimeID: "runtime-a", OwnerKey: "owner-a", Driver: domain.DriverLocalDocker,
		Image:                   domain.Image{Reference: "registry.example/praxis-code", Digest: "sha256:" + strings.Repeat("b", 64)},
		Resources:               domain.ResourceProfile{CPUCount: 2, MemoryBytes: 2 << 30, VolumeBytes: 10 << 30, PIDLimit: 512, IdleTimeout: 30 * time.Minute, ReadOnlyRootFS: true},
		SecurityProfileRevision: "runtime-security-v1", NetworkPolicyRevision: "runtime-network-v1", FencingRevision: 1,
	}
}

func TestRuntimeCreatePlanHasNoHostOrCredentialEscape(t *testing.T) {
	config := validTestConfig()
	driver := &Driver{config: config}
	names, err := namesFor(testIdentity())
	if err != nil {
		t.Fatal(err)
	}
	arguments, err := driver.runtimeCreateArguments(testSpec(), names, "http://172.30.0.2:32100")
	if err != nil {
		t.Fatal(err)
	}
	joined := strings.Join(arguments, "\n")
	for _, required := range []string{"--read-only", "--cap-drop\nALL", "no-new-privileges=true", "seccomp=builtin", "127.0.0.1::3000", "--dns\n127.0.0.1", "--dns-search\n.", "--dns-opt\nndots:0", "HTTPS_PROXY=http://172.30.0.2:32100", "--tmpfs\n" + runtimePrivateMount, "XDG_DATA_HOME=" + runtimePrivateState + "/data"} {
		if !strings.Contains(joined, required) {
			t.Fatalf("missing Runtime isolation argument %q", required)
		}
	}
	for _, forbidden := range []string{"/var/run/docker.sock", "host.docker.internal", "host-gateway", "--privileged", "--network\nhost", "GOOSE_PATH_ROOT="} {
		if strings.Contains(joined, forbidden) {
			t.Fatalf("forbidden Runtime argument %q", forbidden)
		}
	}
}

func TestForbiddenEnvironmentRecognizesCredentialFamilies(t *testing.T) {
	for _, name := range []string{
		"OPENAI_API_KEY",
		"ANTHROPIC_API_KEY",
		"CODEX_HOME",
		"CODEX_API_KEY",
		"CLAUDE_CODE_USE_BEDROCK",
		"CLAUDE_CODE_OAUTH_TOKEN",
		"CLAUDE_CONFIG_DIR",
		"GITHUB_TOKEN",
		"GH_TOKEN",
		"GH_CONFIG_DIR",
		"GIT_ASKPASS",
		"GIT_CONFIG_GLOBAL",
		"AWS_ACCESS_KEY_ID",
		"AWS_SECRET_ACCESS_KEY",
		"AWS_PROFILE",
		"AWS_SHARED_CREDENTIALS_FILE",
		"GOOGLE_APPLICATION_CREDENTIALS",
		"DATABASE_DSN",
		"PGHOST",
		"PRAXIS_CODE_POSTGRES_DSN_FILE",
		"GOOSE_PATH_ROOT",
		"KUBECONFIG",
		"SERVICE_PRIVATE_KEY",
	} {
		if !forbiddenEnvironment(name) {
			t.Fatalf("credential environment %s was accepted", name)
		}
	}
	for _, name := range []string{"PATH", "HOME", "HTTPS_PROXY", "NO_PROXY", "PRAXIS_ADMISSION_TRUST_BUNDLE_FILE"} {
		if forbiddenEnvironment(name) {
			t.Fatalf("safe Runtime environment %s was rejected", name)
		}
	}
}

func TestValidateRuntimeContainerRejectsSharedCredentialsAndHostMounts(t *testing.T) {
	spec := testSpec()
	names, err := namesFor(spec.Identity())
	if err != nil {
		t.Fatal(err)
	}
	digest, err := spec.Digest()
	if err != nil {
		t.Fatal(err)
	}
	egressProxyURL := "http://172.30.0.2:32100"
	baseInspection := func() dockerInspection {
		initEnabled := true
		var inspected dockerInspection
		inspected.Name = "/" + names.container
		inspected.Config.User = "10001:10001"
		inspected.Config.Image = spec.Image.Reference + "@" + spec.Image.Digest
		inspected.Config.WorkingDir = "/workspaces"
		inspected.Config.Labels = map[string]string{
			labelManaged:      "true",
			labelOwnerScope:   names.ownerScope,
			labelRuntimeScope: names.runtimeScope,
			labelSpecDigest:   digest,
			labelImageDigest:  spec.Image.Digest,
			labelSecurity:     spec.SecurityProfileRevision,
			labelNetwork:      spec.NetworkPolicyRevision,
			labelFencing:      "1",
		}
		inspected.Config.Env = []string{
			"PATH=/usr/local/bin:/usr/bin:/bin",
			"HTTPS_PROXY=" + egressProxyURL,
			"https_proxy=" + egressProxyURL,
			"NO_PROXY=127.0.0.1,localhost",
			"no_proxy=127.0.0.1,localhost",
			"HOME=/home/praxis",
			"XDG_CONFIG_HOME=" + runtimePrivateState + "/config",
			"XDG_DATA_HOME=" + runtimePrivateState + "/data",
		}
		inspected.HostConfig.ReadonlyRootfs = true
		inspected.HostConfig.Init = &initEnabled
		inspected.HostConfig.IpcMode = "private"
		inspected.HostConfig.CgroupnsMode = "private"
		inspected.HostConfig.NetworkMode = names.network
		inspected.HostConfig.DNS = []string{"127.0.0.1"}
		inspected.HostConfig.DNSSearch = []string{"."}
		inspected.HostConfig.DNSOptions = []string{"ndots:0"}
		inspected.HostConfig.CapDrop = []string{"ALL"}
		inspected.HostConfig.SecurityOpt = []string{"no-new-privileges=true", "seccomp=builtin"}
		inspected.HostConfig.Memory = spec.Resources.MemoryBytes
		inspected.HostConfig.MemorySwap = spec.Resources.MemoryBytes
		inspected.HostConfig.NanoCPUs = int64(spec.Resources.CPUCount) * 1_000_000_000
		inspected.HostConfig.PidsLimit = int64(spec.Resources.PIDLimit)
		inspected.HostConfig.RestartPolicy.Name = "no"
		inspected.HostConfig.LogConfig.Type = "none"
		inspected.HostConfig.Tmpfs = map[string]string{
			"/tmp":              "rw,noexec,nosuid,nodev,size=256m",
			runtimePrivateState: "rw,noexec,nosuid,nodev,size=64m,uid=10001,gid=10001,mode=0700",
		}
		inspected.HostConfig.PortBindings = map[string][]struct {
			HostIP   string `json:"HostIp"`
			HostPort string `json:"HostPort"`
		}{
			runtimePort: {{HostIP: "127.0.0.1", HostPort: "49152"}},
		}
		for _, specMount := range []struct{ subpath, target string }{
			{"workspaces", "/workspaces"},
			{"runtime", "/var/lib/praxis"},
			{"home", "/home/praxis"},
		} {
			inspected.HostConfig.Mounts = append(inspected.HostConfig.Mounts, struct {
				Type          string `json:"Type"`
				Source        string `json:"Source"`
				Target        string `json:"Target"`
				ReadOnly      bool   `json:"ReadOnly"`
				VolumeOptions *struct {
					Subpath string `json:"Subpath"`
				} `json:"VolumeOptions"`
			}{
				Type:   "volume",
				Source: names.ownerVolume,
				Target: specMount.target,
				VolumeOptions: &struct {
					Subpath string `json:"Subpath"`
				}{Subpath: specMount.subpath},
			})
			inspected.Mounts = append(inspected.Mounts, struct {
				Type        string `json:"Type"`
				Name        string `json:"Name"`
				Source      string `json:"Source"`
				Destination string `json:"Destination"`
				RW          bool   `json:"RW"`
			}{
				Type:        "volume",
				Name:        names.ownerVolume,
				Destination: specMount.target,
				RW:          true,
			})
		}
		return inspected
	}

	if _, err := validateRuntimeContainer(baseInspection(), spec, names, egressProxyURL, ""); err != nil {
		t.Fatalf("baseline hardened container rejected: %v", err)
	}
	for _, entry := range []string{
		"OPENAI_API_KEY=shared-fixture",
		"ANTHROPIC_API_KEY=shared-fixture",
		"CODEX_HOME=/shared/codex",
		"CLAUDE_CODE_USE_BEDROCK=1",
		"GITHUB_TOKEN=shared-fixture",
		"GH_TOKEN=shared-fixture",
		"GIT_ASKPASS=/usr/local/bin/platform-askpass",
		"AWS_PROFILE=platform-prod",
		"GOOGLE_APPLICATION_CREDENTIALS=/run/secrets/gcp.json",
	} {
		mutated := baseInspection()
		mutated.Config.Env = append(mutated.Config.Env, entry)
		if _, err := validateRuntimeContainer(mutated, spec, names, egressProxyURL, ""); !errors.Is(err, domain.ErrObservationDrift) {
			t.Fatalf("shared credential env %s was accepted (err=%v)", entry, err)
		}
	}
	for _, bind := range []string{
		"/home/platform/.codex:/home/praxis/.codex:ro",
		"/home/platform/.claude:/home/praxis/.claude:ro",
		"/home/platform/.aws:/home/praxis/.aws:ro",
		"/home/platform/.git-credentials:/home/praxis/.git-credentials:ro",
	} {
		mutated := baseInspection()
		mutated.HostConfig.Binds = []string{bind}
		if _, err := validateRuntimeContainer(mutated, spec, names, egressProxyURL, ""); !errors.Is(err, domain.ErrObservationDrift) {
			t.Fatalf("host credential bind mount %s was accepted (err=%v)", bind, err)
		}
	}
}

func TestInspectStopsRuntimeWhenOwnerVolumeConfigurationDrifts(t *testing.T) {
	spec := testSpec()
	names, err := namesFor(spec.Identity())
	if err != nil {
		t.Fatal(err)
	}
	config := validTestConfig()
	quota := fmt.Sprint(spec.Resources.VolumeBytes)
	for _, tc := range []struct {
		name    string
		options map[string]string
	}{
		{name: "missing quota", options: map[string]string{"type": "tmpfs"}},
		{name: "changed quota", options: map[string]string{"type": "tmpfs", "size": "1"}},
		{name: "changed backend", options: map[string]string{"type": "other", "size": quota}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			volume, err := json.Marshal(map[string]any{
				"Driver": config.VolumeDriver,
				"Labels": map[string]string{
					labelManaged: "true", labelOwnerScope: names.ownerScope, labelVolumeBytes: quota,
				},
				"Options": tc.options,
			})
			if err != nil {
				t.Fatal(err)
			}
			runner := &volumeDriftRunner{volume: volume}
			driver := &Driver{config: config, runner: runner}
			if _, err := driver.Inspect(context.Background(), spec); !errors.Is(err, domain.ErrObservationDrift) || !runner.stopped {
				t.Fatalf("expected volume drift and stopped Runtime, err=%v stopped=%t", err, runner.stopped)
			}
		})
	}
}

func TestHostBindSourceAndProxyPathValidation(t *testing.T) {
	if !matchesHostBindSource("/var/lib/praxis/bundle.json", "/var/lib/praxis/bundle.json") {
		t.Fatal("exact host bind source rejected")
	}
	if !matchesHostBindSource("/host_mnt/private/tmp/bundle.json", "/private/tmp/bundle.json") {
		t.Fatal("Docker Desktop /host_mnt bind source rejected")
	}
	if matchesHostBindSource("/etc/passwd", "/private/tmp/bundle.json") {
		t.Fatal("mismatched host bind source accepted")
	}
	for _, valid := range []string{"/health", "/praxis/v1/runtime/status"} {
		if !allowedLocalProxyPath(valid) {
			t.Fatalf("valid proxy path rejected: %s", valid)
		}
	}
	for _, invalid := range []string{"/", "/praxis/v1/../etc/passwd", "/admin", "/praxis/v1/foo\r\nbar"} {
		if allowedLocalProxyPath(invalid) {
			t.Fatalf("invalid proxy path accepted: %s", invalid)
		}
	}
}
