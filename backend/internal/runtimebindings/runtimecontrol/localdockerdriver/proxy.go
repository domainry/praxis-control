package localdockerdriver

import (
	"bufio"
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os/exec"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
)

const maxProxyBodyBytes = 16 << 20

type containerProxy struct {
	endpoint string
	server   *http.Server
	listener net.Listener
}

func (p *containerProxy) close() {
	if p == nil {
		return
	}
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	_ = p.server.Shutdown(ctx)
	_ = p.listener.Close()
}

type loopbackProxyRegistry struct {
	mu      sync.Mutex
	proxies map[string]*containerProxy
}

func (r *loopbackProxyRegistry) ensure(runner commandRunner, container string) (string, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.proxies == nil {
		r.proxies = make(map[string]*containerProxy)
	}
	if existing, ok := r.proxies[container]; ok {
		return existing.endpoint, nil
	}
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return "", errors.New("Local Docker loopback Runtime proxy failed to listen")
	}
	server := &http.Server{
		Handler:           &dockerExecProxyHandler{runner: runner, container: container},
		ReadHeaderTimeout: 10 * time.Second,
	}
	go func() { _ = server.Serve(listener) }()
	endpoint := listener.Addr().String()
	r.proxies[container] = &containerProxy{endpoint: endpoint, server: server, listener: listener}
	return endpoint, nil
}

func (r *loopbackProxyRegistry) remove(container string) {
	r.mu.Lock()
	existing := r.proxies[container]
	delete(r.proxies, container)
	r.mu.Unlock()
	existing.close()
}

type dockerExecProxyHandler struct {
	runner    commandRunner
	container string
}

func allowedLocalProxyPath(path string) bool {
	if path == "/health" {
		return true
	}
	return strings.HasPrefix(path, "/praxis/v1/") && !strings.Contains(path, "..") && !strings.ContainsAny(path, "\r\n\x00\\")
}

func (h *dockerExecProxyHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if !allowedLocalProxyPath(r.URL.Path) {
		httpresponse.WriteError(w, r, httpresponse.Failure{Status: http.StatusNotFound, Code: "local_docker_proxy.not_found", Message: "not found"})
		return
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, maxProxyBodyBytes+1))
	if err != nil || len(body) > maxProxyBodyBytes {
		httpresponse.WriteError(w, r, httpresponse.Failure{Status: http.StatusBadRequest, Code: "local_docker_proxy.invalid_body", Message: "invalid request body"})
		return
	}
	target := "http://127.0.0.1:3000" + r.URL.RequestURI()
	var config bytes.Buffer
	fmt.Fprintf(&config, "request = %s\n", strconv.Quote(r.Method))
	fmt.Fprintf(&config, "url = %s\n", strconv.Quote(target))
	for name, values := range r.Header {
		lower := strings.ToLower(name)
		if lower == "host" || lower == "connection" || lower == "transfer-encoding" || lower == "content-length" || lower == "proxy-connection" {
			continue
		}
		for _, value := range values {
			if strings.ContainsAny(name+value, "\r\n\x00") {
				httpresponse.WriteError(w, r, httpresponse.Failure{Status: http.StatusBadRequest, Code: "local_docker_proxy.invalid_header", Message: "invalid header"})
				return
			}
			fmt.Fprintf(&config, "header = %s\n", strconv.Quote(name+": "+value))
		}
	}
	args := []string{"exec", "--interactive", h.container, "curl", "--silent", "--show-error", "--include", "--no-buffer", "--max-time", "60", "--config", "-"}
	if len(body) > 0 {
		fmt.Fprintf(&config, "data-binary = %s\n", strconv.Quote(string(body)))
	}
	payload := config.Bytes()
	defer clear(payload)
	cmd := exec.CommandContext(r.Context(), "docker", args...)
	cmd.Stdin = bytes.NewReader(payload)
	stdout := &boundedBuffer{maximum: maxProxyBodyBytes}
	cmd.Stdout = stdout
	if err := cmd.Run(); err != nil {
		httpresponse.WriteError(w, r, httpresponse.Failure{Status: http.StatusBadGateway, Code: "local_docker_proxy.runtime_unavailable", Message: "runtime unavailable"})
		return
	}
	resp, err := http.ReadResponse(bufio.NewReader(bytes.NewReader(stdout.Bytes())), r)
	if err != nil {
		httpresponse.WriteError(w, r, httpresponse.Failure{Status: http.StatusBadGateway, Code: "local_docker_proxy.invalid_runtime_response", Message: "invalid runtime response"})
		return
	}
	defer resp.Body.Close()
	for name, values := range resp.Header {
		lower := strings.ToLower(name)
		if lower == "connection" || lower == "transfer-encoding" {
			continue
		}
		for _, value := range values {
			w.Header().Add(name, value)
		}
	}
	w.WriteHeader(resp.StatusCode)
	_, _ = io.Copy(w, resp.Body)
}
