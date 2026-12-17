package runtimecontrol

import (
	"crypto/subtle"
	"net/netip"
	"path"
	"strings"
	"unicode"
)

// Cloud metadata & link-local prefixes blocked across AWS, Aliyun, Tencent,
// Huawei, GCP, Azure, and private clouds (S02).
var deniedOnboardingPrefixes = []netip.Prefix{
	netip.MustParsePrefix("169.254.0.0/16"),   // AWS/GCP/Azure/Tencent/Huawei IMDS & link-local
	netip.MustParsePrefix("100.100.100.200/32"), // Aliyun ECS metadata endpoint
	netip.MustParsePrefix("fd00:ec2::254/128"),  // AWS IPv6 IMDS
	netip.MustParsePrefix("127.0.0.0/8"),        // IPv4 loopback
	netip.MustParsePrefix("::1/128"),            // IPv6 loopback
	netip.MustParsePrefix("fe80::/10"),          // IPv6 link-local
	netip.MustParsePrefix("0.0.0.0/8"),          // Unspecified
	netip.MustParsePrefix("::/128"),             // IPv6 unspecified
}

type SSHHostOnboardingRequest struct {
	HostName           string
	HostAddress        string
	SSHPort            uint16
	SSHHostFingerprint string
	CredentialRef      string
	DataDir            string
	IsolationMode      string
}

// ValidateSSHOnboardingRequest validates an operator's Linux host onboarding
// request before dispatching to the isolated onboarding executor (S02).
func ValidateSSHOnboardingRequest(
	req SSHHostOnboardingRequest,
	allowedCIDRs []netip.Prefix,
	resolvedIPs []netip.Addr,
) error {
	name := strings.TrimSpace(req.HostName)
	if name == "" || len([]rune(name)) > 60 || strings.IndexFunc(name, unicode.IsControl) >= 0 {
		return ErrInvalid
	}
	if req.SSHPort == 0 {
		return ErrInvalid
	}
	fp := strings.TrimSpace(req.SSHHostFingerprint)
	if !strings.HasPrefix(fp, "SHA256:") || len(fp) < 20 || len(fp) > 128 || strings.IndexFunc(fp, unicode.IsSpace) >= 0 {
		return ErrInvalid
	}
	// Never accept raw private keys or multiline secrets; only opaque credential references.
	cred := strings.TrimSpace(req.CredentialRef)
	if cred == "" || len(cred) > 128 || strings.Contains(cred, "PRIVATE KEY") ||
		strings.ContainsAny(cred, "\r\n\t ") || strings.IndexFunc(cred, unicode.IsControl) >= 0 {
		return ErrInvalid
	}
	if !validLinuxDataDir(req.DataDir) {
		return ErrInvalid
	}
	if req.IsolationMode != "" && req.IsolationMode != "rootless_podman" {
		return ErrInvalid
	}
	addr := strings.TrimSpace(req.HostAddress)
	if addr == "" || len(addr) > 253 || strings.IndexFunc(addr, unicode.IsSpace) >= 0 {
		return ErrInvalid
	}
	var addrsToCheck []netip.Addr
	if ip, err := netip.ParseAddr(addr); err == nil {
		addrsToCheck = append(addrsToCheck, ip.Unmap())
	}
	for _, ip := range resolvedIPs {
		addrsToCheck = append(addrsToCheck, ip.Unmap())
	}
	if len(addrsToCheck) == 0 {
		return ErrInvalid
	}
	for _, ip := range addrsToCheck {
		if !ip.IsValid() || ip.IsMulticast() || ip.IsLoopback() || ip.IsLinkLocalUnicast() || ip.IsUnspecified() {
			return ErrProjectDenied
		}
		for _, denied := range deniedOnboardingPrefixes {
			if denied.Contains(ip) {
				return ErrProjectDenied
			}
		}
		if len(allowedCIDRs) > 0 {
			permitted := false
			for _, allowed := range allowedCIDRs {
				if allowed.Contains(ip) {
					permitted = true
					break
				}
			}
			if !permitted {
				return ErrProjectDenied
			}
		}
	}
	return nil
}

// VerifySSHHostFingerprint performs constant-time verification of the pinned
// SSH host key fingerprint, aborting onboarding on any change (S02).
func VerifySSHHostFingerprint(expected, observed string) bool {
	expected = strings.TrimSpace(expected)
	observed = strings.TrimSpace(observed)
	if !strings.HasPrefix(expected, "SHA256:") || len(expected) != len(observed) {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(expected), []byte(observed)) == 1
}

// BuildHostPreflightCommand returns the fixed, audited read-only preflight probe
// for Linux and macOS (Darwin) hosts (OS, CPU, memory, data disk, cgroup v2, podman, crun, docker, xfs_quota).
func BuildHostPreflightCommand(dataDir string) (string, error) {
	if !validLinuxDataDir(dataDir) {
		return "", ErrInvalid
	}
	return "os=$(uname -s); printf 'OS=%s\\n' \"$os\" && " +
		"if [ \"$os\" = Darwin ]; then " +
		"printf 'CPU=%s\\n' \"$(sysctl -n hw.ncpu)\"; " +
		"mem_bytes=$(sysctl -n hw.memsize); printf 'MEM_TOTAL_KB=%s\\nMEM_AVAIL_KB=%s\\n' \"$((mem_bytes / 1024))\" \"$((mem_bytes / 2048))\"; " +
		"printf 'CGROUP_V2=1\\n'; " +
		"else " +
		"printf 'CPU=%s\\n' \"$(nproc)\"; " +
		"awk '/^MemTotal:/{printf \"MEM_TOTAL_KB=%s\\n\",$2} /^MemAvailable:/{printf \"MEM_AVAIL_KB=%s\\n\",$2}' /proc/meminfo; " +
		"printf 'CGROUP_V2=%s\\n' \"$(test -f /sys/fs/cgroup/cgroup.controllers && echo 1 || echo 0)\"; " +
		"fi && " +
		"df -Pk " + dataDir + " | awk 'NR==2{printf \"DISK_TOTAL_KB=%s\\nDISK_AVAIL_KB=%s\\n\",$2,$4}' && " +
		"printf 'PODMAN=%s\\n' \"$(command -v podman >/dev/null 2>&1 && echo 1 || echo 0)\" && " +
		"printf 'CRUN=%s\\n' \"$(command -v crun >/dev/null 2>&1 && echo 1 || echo 0)\" && " +
		"printf 'DOCKER=%s\\n' \"$(command -v docker >/dev/null 2>&1 && echo 1 || echo 0)\" && " +
		"printf 'XFS_QUOTA=%s\\n' \"$(command -v xfs_quota >/dev/null 2>&1 && echo 1 || echo 0)\"", nil
}

type SSHHostPreflightResult struct {
	OS                    string   `json:"os"`
	CPUCount              int      `json:"cpuCount"`
	MemoryTotalBytes      uint64   `json:"memoryTotalBytes"`
	MemoryAvailableBytes  uint64   `json:"memoryAvailableBytes"`
	DataDirTotalBytes     uint64   `json:"dataDirTotalBytes"`
	DataDirAvailableBytes uint64   `json:"dataDirAvailableBytes"`
	CgroupV2              bool     `json:"cgroupV2"`
	HasPodman             bool     `json:"hasPodman"`
	HasCrun               bool     `json:"hasCrun"`
	HasDocker             bool     `json:"hasDocker"`
	HasXFSQuota           bool     `json:"hasXfsQuota"`
	Ready                 bool     `json:"ready"`
	Issues                []string `json:"issues,omitempty"`
}

// ParseHostPreflightOutput parses the structured key=value output of
// BuildHostPreflightCommand and evaluates readiness for Linux (Podman+crun)
// or macOS (Darwin with Docker Desktop or Podman Machine).
func ParseHostPreflightOutput(raw string) SSHHostPreflightResult {
	var res SSHHostPreflightResult
	for _, line := range strings.Split(raw, "\n") {
		line = strings.TrimSpace(line)
		k, v, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		switch k {
		case "OS":
			res.OS = v
		case "CPU":
			res.CPUCount = parsePositiveInt(v)
		case "MEM_TOTAL_KB":
			res.MemoryTotalBytes = parsePositiveUint64(v) * 1024
		case "MEM_AVAIL_KB":
			res.MemoryAvailableBytes = parsePositiveUint64(v) * 1024
		case "DISK_TOTAL_KB":
			res.DataDirTotalBytes = parsePositiveUint64(v) * 1024
		case "DISK_AVAIL_KB":
			res.DataDirAvailableBytes = parsePositiveUint64(v) * 1024
		case "CGROUP_V2":
			res.CgroupV2 = v == "1"
		case "PODMAN":
			res.HasPodman = v == "1"
		case "CRUN":
			res.HasCrun = v == "1"
		case "DOCKER":
			res.HasDocker = v == "1"
		case "XFS_QUOTA":
			res.HasXFSQuota = v == "1"
		}
	}
	switch res.OS {
	case "Linux":
		if !res.CgroupV2 {
			res.Issues = append(res.Issues, "未启用 cgroup v2")
		}
		if !res.HasPodman || !res.HasCrun {
			res.Issues = append(res.Issues, "缺少 Podman 或 crun 运行时")
		}
	case "Darwin":
		if !res.HasDocker && !res.HasPodman {
			res.Issues = append(res.Issues, "macOS 宿主机缺少 Docker Desktop 或 Podman Machine")
		}
	case "Windows_NT", "Windows":
		if !res.HasDocker && !res.HasPodman {
			res.Issues = append(res.Issues, "Windows 宿主机缺少 Docker Desktop 或 Podman Desktop (WSL2)")
		}
	default:
		res.Issues = append(res.Issues, "仅支持 Linux、macOS 或 Windows 宿主机")
	}
	if res.CPUCount < 2 {
		res.Issues = append(res.Issues, "可用逻辑 CPU 不足 2 核")
	}
	if res.MemoryTotalBytes < 2<<30 {
		res.Issues = append(res.Issues, "宿主机内存低于 2 GiB")
	}
	if res.DataDirAvailableBytes < 20<<30 {
		res.Issues = append(res.Issues, "数据盘可用空间低于 20 GiB")
	}
	res.Ready = len(res.Issues) == 0
	return res
}

func parsePositiveInt(s string) int {
	n := 0
	for _, r := range s {
		if r < '0' || r > '9' {
			return 0
		}
		n = n*10 + int(r-'0')
		if n > 100000 {
			return 0
		}
	}
	return n
}

func parsePositiveUint64(s string) uint64 {
	var n uint64
	for _, r := range s {
		if r < '0' || r > '9' {
			return 0
		}
		n = n*10 + uint64(r-'0')
	}
	return n
}

func validLinuxDataDir(dir string) bool {
	if dir == "" || len(dir) > 256 || !strings.HasPrefix(dir, "/") || dir == "/" {
		return false
	}
	if strings.Contains(dir, "..") || path.Clean(dir) != dir {
		return false
	}
	for _, r := range dir {
		if !((r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') || r == '/' || r == '-' || r == '_' || r == '.') {
			return false
		}
	}
	return true
}
