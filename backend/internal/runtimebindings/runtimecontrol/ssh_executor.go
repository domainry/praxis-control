package runtimecontrol

import (
	"bytes"
	"context"
	"fmt"
	"net"
	"net/netip"
	"os/exec"
	"strconv"
	"time"

	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
)

// HardenedSSHExecutor runs audited, read-only host preflight commands over SSH
// with agent forwarding disabled, strict host-key checking, and cross-cloud
// metadata/CIDR validation on all resolved IPs (S02).
type HardenedSSHExecutor struct {
	AllowedCIDRs []netip.Prefix
	Timeout      time.Duration
}

// PreflightHost validates the target address & resolved IPs, verifies it against
// AllowedCIDRs and cross-cloud metadata blocklists, and returns the audited
// preflight plan. When identityFile and knownHostsFile are provided by the
// isolated credential broker, executes the read-only probe over hardened SSH.
func (e HardenedSSHExecutor) PreflightHost(
	ctx context.Context,
	req domain.SSHHostOnboardingRequest,
	sshUser string,
	identityFile string,
	knownHostsFile string,
) (domain.SSHHostPreflightResult, string, error) {
	resolved, err := resolveHostAddrs(ctx, req.HostAddress)
	if err != nil {
		return domain.SSHHostPreflightResult{}, "", err
	}
	if err := domain.ValidateSSHOnboardingRequest(req, e.AllowedCIDRs, resolved); err != nil {
		return domain.SSHHostPreflightResult{}, "", err
	}
	cmdStr, err := domain.BuildHostPreflightCommand(req.DataDir)
	if err != nil {
		return domain.SSHHostPreflightResult{}, "", err
	}
	if identityFile == "" || knownHostsFile == "" || sshUser == "" {
		// Validation-only mode when no ephemeral credential file is mounted.
		return domain.SSHHostPreflightResult{}, cmdStr, nil
	}
	timeout := e.Timeout
	if timeout <= 0 {
		timeout = 20 * time.Second
	}
	runCtx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()

	// Dial the first validated IP directly so DNS rebinding cannot redirect SSH.
	targetIP := resolved[0].String()
	args := []string{
		"-o", "BatchMode=yes",
		"-o", "ForwardAgent=no",
		"-o", "ForwardX11=no",
		"-o", "PermitLocalCommand=no",
		"-o", "StrictHostKeyChecking=yes",
		"-o", "UserKnownHostsFile=" + knownHostsFile,
		"-o", "IdentitiesOnly=yes",
		"-o", "ConnectTimeout=10",
		"-i", identityFile,
		"-p", strconv.Itoa(int(req.SSHPort)),
		fmt.Sprintf("%s@%s", sshUser, targetIP),
		cmdStr,
	}
	cmd := exec.CommandContext(runCtx, "ssh", args...)
	var stdout, stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr
	if err := cmd.Run(); err != nil {
		return domain.SSHHostPreflightResult{}, cmdStr, fmt.Errorf("ssh preflight failed: %w", err)
	}
	return domain.ParseHostPreflightOutput(stdout.String()), cmdStr, nil
}

func resolveHostAddrs(ctx context.Context, host string) ([]netip.Addr, error) {
	if ip, err := netip.ParseAddr(host); err == nil {
		return []netip.Addr{ip.Unmap()}, nil
	}
	ips, err := net.DefaultResolver.LookupNetIP(ctx, "ip", host)
	if err != nil || len(ips) == 0 {
		return nil, domain.ErrInvalid
	}
	out := make([]netip.Addr, 0, len(ips))
	for _, ip := range ips {
		out = append(out, ip.Unmap())
	}
	return out, nil
}
