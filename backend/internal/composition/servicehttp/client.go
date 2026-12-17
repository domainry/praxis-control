package servicehttp

import (
	"context"
	"crypto/tls"
	"errors"
	"net"
	"net/http"
	"net/netip"
	"net/url"
	"strconv"
	"strings"
	"time"

	"github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol/netpolicy"
)

var ErrUnavailable = errors.New("service unavailable")

func ValidateEndpoint(raw string, development bool, configuredDevelopmentHost string) (*url.URL, string, error) {
	developmentHost := strings.ToLower(strings.TrimSuffix(strings.TrimSpace(configuredDevelopmentHost), "."))
	if developmentHost != "" && (!development || !validDNSName(developmentHost)) {
		return nil, "", errors.New("Control service development host is invalid")
	}
	endpoint, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || endpoint.Host == "" || endpoint.User != nil || endpoint.RawQuery != "" || endpoint.Fragment != "" || endpoint.RawPath != "" || (endpoint.Path != "" && endpoint.Path != "/") {
		return nil, "", errors.New("Control service endpoint is invalid")
	}
	host := strings.ToLower(strings.TrimSuffix(endpoint.Hostname(), "."))
	loopback := host == "localhost" || host == "127.0.0.1" || host == "::1"
	scheme := strings.ToLower(endpoint.Scheme)
	if scheme != "https" && !(development && scheme == "http" && (loopback || host == developmentHost)) {
		return nil, "", errors.New("Control service endpoint must use HTTPS")
	}
	port := endpoint.Port()
	if port == "" {
		if scheme == "https" {
			port = "443"
		} else {
			port = "80"
		}
	}
	parsedPort, err := strconv.ParseUint(port, 10, 16)
	if err != nil || parsedPort == 0 || host == "" {
		return nil, "", errors.New("Control service endpoint is invalid")
	}
	if address, err := netip.ParseAddr(host); err == nil && !AllowedAddress(address.Unmap(), development, host, developmentHost) {
		return nil, "", errors.New("Control service endpoint address is forbidden")
	}
	endpoint.Scheme, endpoint.Host, endpoint.Path = scheme, net.JoinHostPort(host, port), ""
	return endpoint, developmentHost, nil
}

func New(endpoint *url.URL, development bool, developmentHost string) (*http.Client, error) {
	host, port := endpoint.Hostname(), endpoint.Port()
	dialer := &net.Dialer{Timeout: 3 * time.Second, KeepAlive: 30 * time.Second}
	dialContext := func(ctx context.Context, network, address string) (net.Conn, error) {
		addressHost, addressPort, err := net.SplitHostPort(address)
		if err != nil || (network != "tcp" && network != "tcp4" && network != "tcp6") || !strings.EqualFold(strings.TrimSuffix(addressHost, "."), host) || addressPort != port {
			return nil, ErrUnavailable
		}
		addresses, err := net.DefaultResolver.LookupNetIP(ctx, "ip", host)
		if err != nil || len(addresses) == 0 {
			return nil, ErrUnavailable
		}
		for _, address := range addresses {
			address = address.Unmap()
			if !AllowedAddress(address, development, host, developmentHost) {
				return nil, ErrUnavailable
			}
			connection, err := dialer.DialContext(ctx, network, net.JoinHostPort(address.String(), port))
			if err == nil {
				return connection, nil
			}
		}
		return nil, ErrUnavailable
	}
	transport := &http.Transport{
		Proxy: nil, DialContext: dialContext, DisableCompression: true, ForceAttemptHTTP2: true,
		TLSClientConfig: &tls.Config{MinVersion: tls.VersionTLS13, ServerName: host},
		MaxIdleConns:    16, MaxIdleConnsPerHost: 8, IdleConnTimeout: 30 * time.Second,
	}
	return &http.Client{Transport: transport, Timeout: 12 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}, nil
}

func AllowedAddress(address netip.Addr, development bool, host, developmentHost string) bool {
	address = address.Unmap()
	if netpolicy.IsAlwaysForbidden(address) {
		return false
	}
	if address.IsLoopback() {
		return development && (host == "localhost" || host == "127.0.0.1" || host == "::1" || host == developmentHost)
	}
	return true
}

func validDNSName(value string) bool {
	if value == "" || len(value) > 253 || strings.Contains(value, "..") {
		return false
	}
	for _, label := range strings.Split(value, ".") {
		if label == "" || len(label) > 63 || label[0] == '-' || label[len(label)-1] == '-' {
			return false
		}
	}
	return true
}
