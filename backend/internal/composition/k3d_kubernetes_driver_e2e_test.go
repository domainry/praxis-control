package composition_test

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/netip"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-control/internal/composition/controlcommands"
	"github.com/domainry/praxis-control/internal/composition/relayconnections"
	"github.com/domainry/praxis-control/internal/composition/runtimeconnections"
	runtimecomposition "github.com/domainry/praxis-control/internal/composition/runtimecontrol"
	"github.com/domainry/praxis-control/internal/composition/runtimeidentityclient"
	domain "github.com/domainry/praxis-control/internal/domain/runtimecontrol"
	handlers "github.com/domainry/praxis-control/internal/handlers/runtimecontrol"
	"github.com/domainry/praxis-control/internal/runtimebindings/runtimecontrol/kubernetesdriver"
	protocol "github.com/domainry/praxis-protocol/go/v9"
	corev1 "k8s.io/api/core/v1"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/client-go/kubernetes"
	"k8s.io/client-go/kubernetes/scheme"
	"k8s.io/client-go/rest"
	"k8s.io/client-go/tools/remotecommand"
)

type k3dUnusedNodeResolver struct{}

func (k3dUnusedNodeResolver) LoadNodeRegistration(context.Context, domain.NodeID) (domain.NodeRegistration, error) {
	return domain.NodeRegistration{}, errors.New("thin node agent must not be invoked in Kubernetes direct mode")
}

type k3dUnusedTicketIssuer struct{}

func (k3dUnusedTicketIssuer) IssueRelayTicket(context.Context, runtimeidentityclient.RelayTicketRequest) (runtimeidentityclient.RelayTicket, error) {
	return runtimeidentityclient.RelayTicket{}, errors.New("relay ticket issuer must not be invoked in Kubernetes direct mode")
}

type k3dDirectVerifiedResolver struct {
	connection runtimeconnections.Connection
}

func (resolver k3dDirectVerifiedResolver) ResolveVerified(context.Context, time.Time, string, string) (runtimeconnections.Connection, error) {
	return resolver.connection, nil
}

func TestK3DRealKubernetesDriverAndLaunchReceiptE2E(t *testing.T) {
	kubeconfigPath := strings.TrimSpace(os.Getenv("PRAXIS_K3D_VERIFY_KUBECONFIG"))
	if kubeconfigPath == "" {
		t.Skip("set PRAXIS_K3D_VERIFY_KUBECONFIG to run live k3d Kubernetes driver verification")
	}
	egressIPRaw := strings.TrimSpace(os.Getenv("PRAXIS_K3D_VERIFY_EGRESS_IP"))
	imageDigest := strings.TrimSpace(os.Getenv("PRAXIS_K3D_VERIFY_IMAGE_DIGEST"))
	evidencePath := strings.TrimSpace(os.Getenv("PRAXIS_K3D_VERIFY_EVIDENCE_PATH"))
	if egressIPRaw == "" || imageDigest == "" || evidencePath == "" {
		t.Fatal("PRAXIS_K3D_VERIFY_EGRESS_IP, PRAXIS_K3D_VERIFY_IMAGE_DIGEST, and PRAXIS_K3D_VERIFY_EVIDENCE_PATH are required")
	}
	egressIP, err := netip.ParseAddr(egressIPRaw)
	if err != nil {
		t.Fatalf("invalid egress proxy IP: %v", err)
	}

	restConfig, err := loadKubeconfigJSON(kubeconfigPath)
	if err != nil {
		t.Fatalf("load kubeconfig: %v", err)
	}
	clientset, err := kubernetes.NewForConfig(restConfig)
	if err != nil {
		t.Fatalf("create kubernetes clientset: %v", err)
	}

	namespace := "praxis-runtime-verify"
	serviceAccountName := "praxis-runtime"
	driverConfig := kubernetesdriver.Config{
		Namespace:                namespace,
		ServiceAccountName:       serviceAccountName,
		StorageClassName:         "local-path",
		RuntimeClassName:         "praxis-runtime",
		ClusterIsolationProfile:  kubernetesdriver.ClusterIsolationAWSEKSVPCCNIIMDSv2Hop1,
		EgressProxyAddress:       egressIP,
		RuntimeNodeSelectorKey:   "praxis.io/runtime-isolation",
		RuntimeNodeSelectorValue: "dedicated",
		RuntimeTolerationKey:     "praxis.io/runtime-isolation",
		RuntimeTolerationValue:   "dedicated",
		PodSecurityVersion:       "v1.36",
		SecurityProfileRevision:  "restricted-v1",
		NetworkPolicyRevision:    "egress-v1",
		EphemeralStorageBytes:    512 << 20,
		ControlPeer: kubernetesdriver.PeerSelector{
			NamespaceLabels: map[string]string{"kubernetes.io/metadata.name": "praxis-control"},
			PodLabels:       map[string]string{"app": "praxis-control"},
		},
		RuntimeGatewayPeer: kubernetesdriver.PeerSelector{
			NamespaceLabels: map[string]string{"kubernetes.io/metadata.name": "praxis-runtime-verify"},
			PodLabels:       map[string]string{"app": "praxis-runtime-gateway"},
		},
		EgressGatewayPeer: kubernetesdriver.PeerSelector{
			NamespaceLabels: map[string]string{"kubernetes.io/metadata.name": "praxis-egress"},
			PodLabels:       map[string]string{"app": "praxis-runtime-egress"},
		},
		EgressPolicyConfigMap: "praxis-runtime-egress-policy",
		EgressDestinations:    []string{"identity.praxis.local"},
		OmitAppArmorProfile:   true,
	}
	driver, err := kubernetesdriver.OpenWithRESTConfig(driverConfig, restConfig)
	if err != nil {
		t.Fatalf("open kubernetes driver: %v", err)
	}

	owner := domain.Owner{
		TenantID:         "tenant-k3d-verify",
		UserID:           "user-k3d-verify",
		ExecutionProfile: "standard",
	}
	spec := domain.RuntimeSpec{
		TenantID:  owner.TenantID,
		RuntimeID: "runtime-k3d-verify",
		OwnerKey:  "owner-k3d-verify",
		Driver:    domain.DriverKubernetes,
		Image: domain.Image{
			Reference: "docker.io/library/praxis-code-runtime",
			Digest:    imageDigest,
		},
		Resources: domain.ResourceProfile{
			CPUCount:       1,
			MemoryBytes:    1 << 30,
			VolumeBytes:    1 << 30,
			PIDLimit:       512,
			IdleTimeout:    30 * time.Minute,
			ReadOnlyRootFS: true,
		},
		SecurityProfileRevision: "restricted-v1",
		NetworkPolicyRevision:   "egress-v1",
		FencingRevision:         7,
	}

	// Build real Control-derived access secret + ephemeral Ed25519 signer (Control, NOT Node).
	tempDir := t.TempDir()
	accessKeyRaw := make([]byte, 32)
	if _, err := rand.Read(accessKeyRaw); err != nil {
		t.Fatal(err)
	}
	accessKeyPath := filepath.Join(tempDir, "runtime-access.key")
	if err := os.WriteFile(accessKeyPath, []byte(base64.RawURLEncoding.EncodeToString(accessKeyRaw)), 0o600); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PRAXIS_CONTROL_RUNTIME_ACCESS_KEY_FILE", accessKeyPath)
	accessSecrets, err := runtimecomposition.OpenRuntimeAccessSecretsFromEnvironment()
	if err != nil {
		t.Fatalf("open runtime access secrets: %v", err)
	}
	defer accessSecrets.Close()

	derivedSecret, err := accessSecrets.DeriveBytes(spec)
	if err != nil {
		t.Fatalf("derive access secret: %v", err)
	}
	defer clear(derivedSecret)

	controlSeed := make([]byte, ed25519.SeedSize)
	if _, err := rand.Read(controlSeed); err != nil {
		t.Fatal(err)
	}
	signerKeyPath := filepath.Join(tempDir, "control-signing.key")
	if err := os.WriteFile(signerKeyPath, []byte(base64.RawURLEncoding.EncodeToString(controlSeed)), 0o600); err != nil {
		t.Fatal(err)
	}
	controlSigner, err := controlcommands.Open(controlcommands.Config{
		KeyID:          "control-k8s-attest-v1",
		SigningKeyFile: signerKeyPath,
	})
	if err != nil {
		t.Fatalf("open control signer: %v", err)
	}
	defer controlSigner.Close()

	bootstrapSecretBytes := make([]byte, 24)
	if _, err := rand.Read(bootstrapSecretBytes); err != nil {
		t.Fatal(err)
	}
	bootstrapPayload, err := json.Marshal(protocol.RuntimeBootstrap{
		Version:         protocol.RuntimeBootstrapVersion,
		AccessSecret:    string(derivedSecret),
		RuntimeID:       protocol.RuntimeID(spec.RuntimeID),
		RuntimeOwnerKey: protocol.RuntimeOwnerKey(spec.OwnerKey),
		Identity: protocol.RuntimeIdentityBootstrap{
			IdentityEndpoint: "https://identity.praxis.local/praxis/public/runtime-principals/exchange",
			BootstrapID:      "boot-k3d-verify-01",
			BootstrapSecret:  base64.RawURLEncoding.EncodeToString(bootstrapSecretBytes),
			Audience:         "praxis-runtime",
			ExecutionProfile: "standard",
			ExpiresAt:        protocol.UnixMillis(time.Now().UTC().Add(5 * time.Minute).UnixMilli()),
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	ownedBootstrap, err := runtimecomposition.NewOwnedBootstrap(bootstrapPayload)
	if err != nil {
		t.Fatal(err)
	}

	// 1. I1-003: Provision against real k3d API server
	provisionCtx, cancelProvision := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancelProvision()
	provisionObs, err := driver.Provision(provisionCtx, handlers.ProvisionRequest{
		Spec:      spec,
		Bootstrap: ownedBootstrap,
	})
	if err != nil {
		dumpK3DPodDiagnostics(t, clientset, namespace)
		t.Fatalf("Driver.Provision failed: %v", err)
	}
	if provisionObs.State != domain.StateReady {
		t.Fatalf("expected Ready observation, got %s", provisionObs.State)
	}
	if provisionObs.Driver != domain.DriverKubernetes || provisionObs.NodeID != "" {
		t.Fatalf("expected direct kubernetes observation with empty NodeID, got driver=%s node=%q", provisionObs.Driver, provisionObs.NodeID)
	}
	if provisionObs.KubernetesLaunchReceipt == nil {
		t.Fatal("expected KubernetesLaunchReceipt on Ready observation")
	}

	// 2. Inspect live K8s resources directly from API server
	pods, err := clientset.CoreV1().Pods(namespace).List(context.Background(), metav1.ListOptions{
		LabelSelector: "app.kubernetes.io/name=praxis-runtime,app.kubernetes.io/managed-by=praxis-control",
	})
	if err != nil || len(pods.Items) != 1 {
		t.Fatalf("expected 1 managed runtime pod, count=%d err=%v", len(pods.Items), err)
	}
	livePod := pods.Items[0]
	livePVC, err := clientset.CoreV1().PersistentVolumeClaims(namespace).Get(context.Background(), livePod.Spec.Volumes[0].PersistentVolumeClaim.ClaimName, metav1.GetOptions{})
	if err != nil {
		t.Fatalf("get live PVC: %v", err)
	}
	liveService, err := clientset.CoreV1().Services(namespace).Get(context.Background(), livePod.Name, metav1.GetOptions{})
	if err != nil {
		t.Fatalf("get live Service: %v", err)
	}
	liveNetPol, err := clientset.NetworkingV1().NetworkPolicies(namespace).Get(context.Background(), livePod.Name, metav1.GetOptions{})
	if err != nil {
		t.Fatalf("get live NetworkPolicy: %v", err)
	}
	liveBaselineNetPol, err := clientset.NetworkingV1().NetworkPolicies(namespace).Get(context.Background(), "praxis-runtime-default-deny", metav1.GetOptions{})
	if err != nil {
		t.Fatalf("get live baseline NetworkPolicy: %v", err)
	}
	liveSA, err := clientset.CoreV1().ServiceAccounts(namespace).Get(context.Background(), serviceAccountName, metav1.GetOptions{})
	if err != nil {
		t.Fatalf("get live ServiceAccount: %v", err)
	}

	// Verify S0-011: Pod + SA automountServiceAccountToken=false, 0 RBAC bindings, 0 cloud identity annotations, 0 token file in container
	if livePod.Spec.AutomountServiceAccountToken == nil || *livePod.Spec.AutomountServiceAccountToken {
		t.Fatal("S0-011 failed: Pod automountServiceAccountToken is not false")
	}
	if liveSA.AutomountServiceAccountToken == nil || *liveSA.AutomountServiceAccountToken {
		t.Fatal("S0-011 failed: ServiceAccount automountServiceAccountToken is not false")
	}
	roleBindings, err := clientset.RbacV1().RoleBindings("").List(context.Background(), metav1.ListOptions{})
	if err != nil {
		t.Fatalf("list rolebindings: %v", err)
	}
	roleBindingRefs := 0
	for _, rb := range roleBindings.Items {
		for _, subject := range rb.Subjects {
			if subject.Kind == "ServiceAccount" && subject.Name == serviceAccountName && (subject.Namespace == "" && rb.Namespace == namespace || subject.Namespace == namespace) {
				roleBindingRefs++
			}
		}
	}
	clusterRoleBindings, err := clientset.RbacV1().ClusterRoleBindings().List(context.Background(), metav1.ListOptions{})
	if err != nil {
		t.Fatalf("list clusterrolebindings: %v", err)
	}
	clusterRoleBindingRefs := 0
	for _, crb := range clusterRoleBindings.Items {
		for _, subject := range crb.Subjects {
			if subject.Kind == "ServiceAccount" && subject.Name == serviceAccountName && subject.Namespace == namespace {
				clusterRoleBindingRefs++
			}
		}
	}
	if roleBindingRefs != 0 || clusterRoleBindingRefs != 0 {
		t.Fatalf("S0-011 failed: found RBAC bindings roleBindings=%d clusterRoleBindings=%d", roleBindingRefs, clusterRoleBindingRefs)
	}
	cloudIdentityAnnotationCount := 0
	for key := range liveSA.Annotations {
		if key == "eks.amazonaws.com/role-arn" || key == "iam.gke.io/gcp-service-account" || strings.HasPrefix(key, "azure.workload.identity/") {
			cloudIdentityAnnotationCount++
		}
	}
	if len(liveSA.Annotations) != 0 || cloudIdentityAnnotationCount != 0 {
		t.Fatalf("S0-011 failed: SA has unexpected annotations count=%d cloud=%d", len(liveSA.Annotations), cloudIdentityAnnotationCount)
	}

	tokenCheckOut, err := execInPod(context.Background(), restConfig, clientset, namespace, livePod.Name, "runtime", []string{
		"/bin/sh", "-c", "if [ -e /var/run/secrets/kubernetes.io/serviceaccount/token ]; then echo TOKEN_PRESENT; exit 1; else echo TOKEN_ABSENT; fi",
	})
	if err != nil || strings.TrimSpace(tokenCheckOut) != "TOKEN_ABSENT" {
		t.Fatalf("S0-011 container token check failed: out=%q err=%v", tokenCheckOut, err)
	}

	// Verify I1-026: Control-attested Launch Receipt + exact live UIDs + negative tamper suite
	receipt := *provisionObs.KubernetesLaunchReceipt
	if receipt.PodUID != string(livePod.UID) ||
		receipt.PersistentVolumeClaimUID != string(livePVC.UID) ||
		receipt.ServiceUID != string(liveService.UID) ||
		receipt.NetworkPolicyUID != string(liveNetPol.UID) ||
		receipt.ImageDigest != imageDigest ||
		receipt.SecurityProfileRevision != spec.SecurityProfileRevision ||
		receipt.NetworkPolicyRevision != spec.NetworkPolicyRevision ||
		receipt.FencingRevision != spec.FencingRevision ||
		receipt.LaunchedAt.IsZero() {
		t.Fatalf("I1-026 failed: launch receipt does not match live K8s API server facts: %+v", receipt)
	}
	attested, err := controlSigner.AttestKubernetesLaunchReceipt(receipt)
	if err != nil {
		t.Fatalf("I1-026 failed to attest launch receipt: %v", err)
	}
	if attested.AttestationIssuer != domain.KubernetesLaunchReceiptIssuer {
		t.Fatalf("I1-026 expected issuer %q, got %q", domain.KubernetesLaunchReceiptIssuer, attested.AttestationIssuer)
	}
	if err := controlcommands.VerifyKubernetesLaunchReceipt(controlSigner.PublicKey(), controlSigner.KeyID(), attested, provisionObs); err != nil {
		t.Fatalf("I1-026 valid Control-attested launch receipt failed verification: %v", err)
	}

	fakeNodeSeed := make([]byte, ed25519.SeedSize)
	_, _ = rand.Read(fakeNodeSeed)
	fakeNodePriv := ed25519.NewKeyFromSeed(fakeNodeSeed)
	signingPayload, err := receipt.SigningPayload(domain.KubernetesLaunchReceiptIssuer, controlSigner.KeyID())
	if err != nil {
		t.Fatal(err)
	}
	tamperResults := map[string]bool{}
	tamperSpecs := []struct {
		name   string
		mutate func(*domain.AttestedKubernetesLaunchReceipt, *domain.Observation)
	}{
		{name: "tamper_pod_uid", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Receipt.PodUID = "00000000-0000-0000-0000-000000000001"
		}},
		{name: "tamper_pvc_uid", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Receipt.PersistentVolumeClaimUID = "00000000-0000-0000-0000-000000000002"
		}},
		{name: "tamper_service_uid", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Receipt.ServiceUID = "00000000-0000-0000-0000-000000000003"
		}},
		{name: "tamper_network_policy_uid", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Receipt.NetworkPolicyUID = "00000000-0000-0000-0000-000000000004"
		}},
		{name: "tamper_image_digest", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, o *domain.Observation) {
			a.Receipt.ImageDigest = "sha256:" + strings.Repeat("0", 64)
			o.ImageDigest = a.Receipt.ImageDigest
		}},
		{name: "tamper_fencing_revision", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, o *domain.Observation) {
			a.Receipt.FencingRevision++
			o.FencingRevision = a.Receipt.FencingRevision
		}},
		{name: "forged_node_issuer", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.AttestationIssuer = "praxis-node"
		}},
		{name: "forged_node_signature", mutate: func(a *domain.AttestedKubernetesLaunchReceipt, _ *domain.Observation) {
			a.Signature = base64.RawURLEncoding.EncodeToString(ed25519.Sign(fakeNodePriv, signingPayload))
		}},
	}
	for _, tc := range tamperSpecs {
		mutAttested := attested
		mutObs := provisionObs
		tc.mutate(&mutAttested, &mutObs)
		verifyErr := controlcommands.VerifyKubernetesLaunchReceipt(controlSigner.PublicKey(), controlSigner.KeyID(), mutAttested, mutObs)
		if verifyErr == nil {
			t.Fatalf("I1-026 negative test %s unexpectedly passed", tc.name)
		}
		tamperResults[tc.name] = true
	}

	// Verify I1-005 & I1-009: direct K8s runtime binding + zero Node + zero Relay + direct in-cluster Service HTTP /health probe
	policyPath := filepath.Join(tempDir, "node-policy.json")
	if err := os.WriteFile(policyPath, []byte(`{"nodes":[{"node_id":"unused-remote-node","scheme":"http","host":"10.20.30.40","port_min":30000,"port_max":30100}]}`), 0o600); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PRAXIS_CONTROL_NODE_CONNECTION_POLICY_FILE", policyPath)
	t.Setenv("PRAXIS_CONTROL_KUBERNETES_RUNTIME_NAMESPACE", namespace)
	connPolicy, err := runtimeconnections.PolicyFromEnvironment(false)
	if err != nil {
		t.Fatalf("load connection policy: %v", err)
	}
	registry, err := runtimeconnections.NewRegistry(connPolicy)
	if err != nil {
		t.Fatal(err)
	}
	bindNow := time.Now().UTC()
	if err := registry.RegisterDirectRuntime(owner, spec, provisionObs, derivedSecret, bindNow); err != nil {
		t.Fatalf("RegisterDirectRuntime failed: %v", err)
	}
	// Real in-cluster HTTP GET to Kubernetes Service endpoint from praxis-control namespace (no Relay!)
	waitForServiceEndpointReady(t, clientset, namespace, liveService.Name)
	probeOutput := runInClusterServiceProbe(t, clientset, provisionObs.Endpoint+"/health")
	if !strings.Contains(probeOutput, "STATUS=200") {
		t.Fatalf("I1-009 in-cluster direct Service probe did not return 200: %q", probeOutput)
	}
	directExpires := bindNow.Add(time.Minute)
	directMac := hmac.New(sha256.New, derivedSecret)
	_, _ = directMac.Write([]byte("praxis-runtime-access-v1:v1:" + strconv.FormatInt(directExpires.UnixMilli(), 10)))
	directAccessToken := "v1." + strconv.FormatInt(directExpires.UnixMilli(), 10) + "." + base64.RawURLEncoding.EncodeToString(directMac.Sum(nil))
	verifiedResolver := k3dDirectVerifiedResolver{
		connection: runtimeconnections.Connection{
			Driver:           domain.DriverKubernetes,
			TenantID:         owner.TenantID,
			UserID:           owner.UserID,
			ExecutionProfile: owner.ExecutionProfile,
			RuntimeID:        string(spec.RuntimeID),
			NodeID:           "",
			Endpoint:         provisionObs.Endpoint,
			AccessToken:      directAccessToken,
			AccessExpiresAt:  directExpires,
			ControlToken:     directAccessToken,
			ControlExpiresAt: directExpires,
			FencingRevision:  spec.FencingRevision,
		},
	}
	relayCoordinator, err := relayconnections.Open(relayconnections.Config{
		PublicOrigin:               "https://relay.praxis.example",
		RuntimeGatewayPublicOrigin: "https://control.praxis.example/api/runtime",
	}, verifiedResolver, k3dUnusedNodeResolver{}, k3dUnusedTicketIssuer{})
	if err != nil {
		t.Fatalf("open relay coordinator: %v", err)
	}
	clientPub := make([]byte, 32)
	_, _ = rand.Read(clientPub)
	clientThumbprintSum := sha256.Sum256(clientPub)
	clientThumbprint := base64.RawURLEncoding.EncodeToString(clientThumbprintSum[:])
	workspaceConn, err := relayCoordinator.IssueWorkspaceConnection(
		context.Background(), bindNow, owner.TenantID, owner.UserID, "ws-k3d-verify", spec.RuntimeID, clientThumbprint,
	)
	if err != nil {
		t.Fatalf("IssueWorkspaceConnection failed: %v", err)
	}
	if workspaceConn.NodeID != "" || workspaceConn.Relay != nil {
		t.Fatalf("I1-005/I1-009 failed: expected direct K8s connection without Node or Relay, got node=%q relay=%v", workspaceConn.NodeID, workspaceConn.Relay != nil)
	}

	// 3. I1-003: Driver.Inspect against real k3d API server
	inspectObs, err := driver.Inspect(context.Background(), spec)
	if err != nil {
		t.Fatalf("Driver.Inspect failed: %v", err)
	}
	if inspectObs.State != domain.StateReady || inspectObs.KubernetesLaunchReceipt == nil ||
		inspectObs.KubernetesLaunchReceipt.PodUID != receipt.PodUID ||
		inspectObs.KubernetesLaunchReceipt.PersistentVolumeClaimUID != receipt.PersistentVolumeClaimUID ||
		inspectObs.KubernetesLaunchReceipt.ServiceUID != receipt.ServiceUID ||
		inspectObs.KubernetesLaunchReceipt.NetworkPolicyUID != receipt.NetworkPolicyUID {
		t.Fatalf("Driver.Inspect drift: %+v", inspectObs)
	}

	// 4. I1-003: Driver.Stop against real k3d API server
	stopCtx, cancelStop := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancelStop()
	stopObs, err := driver.Stop(stopCtx, spec.Identity())
	if err != nil {
		t.Fatalf("Driver.Stop failed: %v", err)
	}
	if stopObs.State != domain.StateStopped || stopObs.KubernetesLaunchReceipt != nil {
		t.Fatalf("Driver.Stop unexpected observation: %+v", stopObs)
	}
	// Verify Owner PVC persists across Stop
	if _, err := clientset.CoreV1().PersistentVolumeClaims(namespace).Get(context.Background(), livePVC.Name, metav1.GetOptions{}); err != nil {
		t.Fatalf("expected Owner PVC to remain after Stop: %v", err)
	}

	// 5. I1-003: Driver.Remove against real k3d API server (idempotent) + Inspect returns ErrRuntimeNotFound
	removeCtx, cancelRemove := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancelRemove()
	if err := driver.Remove(removeCtx, spec.Identity()); err != nil {
		t.Fatalf("Driver.Remove failed: %v", err)
	}
	if _, err := driver.Inspect(context.Background(), spec); !errors.Is(err, handlers.ErrRuntimeNotFound) {
		t.Fatalf("expected ErrRuntimeNotFound after Remove, got %v", err)
	}

	// Write secret-free JSON evidence
	mainContainer := livePod.Spec.Containers[0]
	evidence := map[string]any{
		"verified_at_utc": time.Now().UTC().Format(time.RFC3339),
		"cluster": map[string]any{
			"provider":  "k3d",
			"image":     "rancher/k3s:v1.36.4-k3s1",
			"namespace": namespace,
		},
		"i1_003_kubernetes_driver": map[string]any{
			"lifecycle_verified":        []string{"Provision", "Inspect", "Stop", "Remove"},
			"pod_name":                  livePod.Name,
			"pod_uid":                   string(livePod.UID),
			"pvc_name":                  livePVC.Name,
			"pvc_uid":                   string(livePVC.UID),
			"pvc_retained_after_stop":   true,
			"service_name":              liveService.Name,
			"service_uid":               string(liveService.UID),
			"service_type":              string(liveService.Spec.Type),
			"network_policy_name":       liveNetPol.Name,
			"network_policy_uid":        string(liveNetPol.UID),
			"baseline_default_deny_uid": string(liveBaselineNetPol.UID),
			"pinned_image":              mainContainer.Image,
			"runtime_class_name":        *livePod.Spec.RuntimeClassName,
			"resources": map[string]any{
				"requests": map[string]string{
					"cpu":               mainContainer.Resources.Requests.Cpu().String(),
					"memory":            mainContainer.Resources.Requests.Memory().String(),
					"ephemeral-storage": mainContainer.Resources.Requests.StorageEphemeral().String(),
				},
				"limits": map[string]string{
					"cpu":               mainContainer.Resources.Limits.Cpu().String(),
					"memory":            mainContainer.Resources.Limits.Memory().String(),
					"ephemeral-storage": mainContainer.Resources.Limits.StorageEphemeral().String(),
				},
			},
			"security_context": map[string]any{
				"run_as_user":                *mainContainer.SecurityContext.RunAsUser,
				"run_as_group":               *mainContainer.SecurityContext.RunAsGroup,
				"run_as_non_root":            *mainContainer.SecurityContext.RunAsNonRoot,
				"read_only_root_filesystem":  *mainContainer.SecurityContext.ReadOnlyRootFilesystem,
				"allow_privilege_escalation": *mainContainer.SecurityContext.AllowPrivilegeEscalation,
				"privileged":                 *mainContainer.SecurityContext.Privileged,
				"capabilities_drop":          mainContainer.SecurityContext.Capabilities.Drop,
				"seccomp_profile_type":       string(mainContainer.SecurityContext.SeccompProfile.Type),
				"apparmor_profile_omitted_for_non_apparmor_kernel": mainContainer.SecurityContext.AppArmorProfile == nil,
				"host_network": livePod.Spec.HostNetwork,
				"host_pid":     livePod.Spec.HostPID,
				"host_ipc":     livePod.Spec.HostIPC,
				"dns_policy":   string(livePod.Spec.DNSPolicy),
			},
			"pass": true,
		},
		"i1_026_control_attested_launch_receipt": map[string]any{
			"attestation_issuer":          attested.AttestationIssuer,
			"key_id":                      attested.KeyID,
			"pod_uid":                     receipt.PodUID,
			"pvc_uid":                     receipt.PersistentVolumeClaimUID,
			"service_uid":                 receipt.ServiceUID,
			"network_policy_uid":          receipt.NetworkPolicyUID,
			"image_digest":                receipt.ImageDigest,
			"security_profile_revision":   receipt.SecurityProfileRevision,
			"network_policy_revision":     receipt.NetworkPolicyRevision,
			"fencing_revision":            receipt.FencingRevision,
			"started_at_utc":              receipt.LaunchedAt.UTC().Format(time.RFC3339),
			"observed_at_utc":             receipt.ObservedAt.UTC().Format(time.RFC3339),
			"cryptographic_verify_pass":   true,
			"tamper_rejected_fail_closed": tamperResults,
			"pass":                        true,
		},
		"s0_011_zero_k8s_token_zero_cloud_identity": map[string]any{
			"service_account_name":                liveSA.Name,
			"service_account_uid":                 string(liveSA.UID),
			"pod_automount_service_account_token": *livePod.Spec.AutomountServiceAccountToken,
			"sa_automount_service_account_token":  *liveSA.AutomountServiceAccountToken,
			"role_binding_references":             roleBindingRefs,
			"cluster_role_binding_references":     clusterRoleBindingRefs,
			"sa_annotation_count":                 len(liveSA.Annotations),
			"cloud_workload_identity_annotations": cloudIdentityAnnotationCount,
			"container_exec_sa_token_check":       strings.TrimSpace(tokenCheckOut),
			"pass":                                true,
		},
		"i1_005_i1_009_no_thin_node_no_forced_relay": map[string]any{
			"remote_node_used":             false,
			"relay_used":                   false,
			"observation_node_id":          string(provisionObs.NodeID),
			"in_cluster_service_endpoint":  provisionObs.Endpoint,
			"workspace_connection_node_id": string(workspaceConn.NodeID),
			"workspace_connection_relay":   workspaceConn.Relay != nil,
			"direct_service_health_probe":  strings.TrimSpace(probeOutput),
			"pass":                         true,
		},
	}
	encoded, err := json.MarshalIndent(evidence, "", "  ")
	if err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(filepath.Dir(evidencePath), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(evidencePath, encoded, 0o644); err != nil {
		t.Fatal(err)
	}
}

func execInPod(
	ctx context.Context,
	config *rest.Config,
	clientset kubernetes.Interface,
	namespace, podName, containerName string,
	command []string,
) (string, error) {
	request := clientset.CoreV1().RESTClient().Post().
		Resource("pods").
		Name(podName).
		Namespace(namespace).
		SubResource("exec")
	request.VersionedParams(&corev1.PodExecOptions{
		Container: containerName,
		Command:   command,
		Stdout:    true,
		Stderr:    true,
	}, scheme.ParameterCodec)
	executor, err := remotecommand.NewSPDYExecutor(config, http.MethodPost, request.URL())
	if err != nil {
		return "", err
	}
	var stdout, stderr bytes.Buffer
	if err := executor.StreamWithContext(ctx, remotecommand.StreamOptions{
		Stdout: &stdout,
		Stderr: &stderr,
	}); err != nil {
		return stdout.String() + stderr.String(), err
	}
	return stdout.String(), nil
}

func waitForServiceEndpointReady(t *testing.T, clientset kubernetes.Interface, namespace, serviceName string) {
	t.Helper()
	ctx := context.Background()
	deadline := time.Now().Add(20 * time.Second)
	for time.Now().Before(deadline) {
		slices, err := clientset.DiscoveryV1().EndpointSlices(namespace).List(ctx, metav1.ListOptions{
			LabelSelector: "kubernetes.io/service-name=" + serviceName,
		})
		if err == nil {
			for _, slice := range slices.Items {
				for _, endpoint := range slice.Endpoints {
					if endpoint.Conditions.Ready != nil && *endpoint.Conditions.Ready && len(endpoint.Addresses) > 0 {
						time.Sleep(1500 * time.Millisecond)
						return
					}
				}
			}
		}
		time.Sleep(300 * time.Millisecond)
	}
	t.Fatalf("timed out waiting for EndpointSlice ready address for service %s/%s", namespace, serviceName)
}

func runInClusterServiceProbe(t *testing.T, clientset kubernetes.Interface, url string) string {
	t.Helper()
	ctx := context.Background()
	probePod := &corev1.Pod{
		ObjectMeta: metav1.ObjectMeta{
			Name:      "praxis-control-direct-probe",
			Namespace: "praxis-control",
			Labels:    map[string]string{"app": "praxis-control"},
		},
		Spec: corev1.PodSpec{
			RestartPolicy: corev1.RestartPolicyNever,
			Containers: []corev1.Container{{
				Name:            "probe",
				Image:           "praxis-code-runtime:k3d-verify",
				ImagePullPolicy: corev1.PullNever,
				Command: []string{
					"/bin/sh", "-c",
					`for attempt in 1 2 3 4 5 6 7 8; do out="$(curl -sS -m 2 -w ' STATUS=%{http_code}' "$1" 2>/dev/null)" && case "$out" in *"STATUS=200"*) echo "$out"; exit 0;; esac; sleep 1; done; exit 1`,
					"--", url,
				},
			}},
		},
	}
	if _, err := clientset.CoreV1().Pods("praxis-control").Create(ctx, probePod, metav1.CreateOptions{}); err != nil {
		t.Fatalf("create in-cluster direct probe pod: %v", err)
	}
	defer func() {
		_ = clientset.CoreV1().Pods("praxis-control").Delete(context.Background(), probePod.Name, metav1.DeleteOptions{})
	}()

	deadline := time.Now().Add(30 * time.Second)
	for time.Now().Before(deadline) {
		current, err := clientset.CoreV1().Pods("praxis-control").Get(ctx, probePod.Name, metav1.GetOptions{})
		if err != nil {
			t.Fatalf("get probe pod: %v", err)
		}
		if current.Status.Phase == corev1.PodSucceeded || current.Status.Phase == corev1.PodFailed {
			raw, logErr := clientset.CoreV1().Pods("praxis-control").GetLogs(probePod.Name, &corev1.PodLogOptions{}).DoRaw(ctx)
			if logErr != nil {
				t.Fatalf("read probe logs: %v", logErr)
			}
			if current.Status.Phase != corev1.PodSucceeded {
				t.Fatalf("in-cluster direct Service probe pod failed: %s", string(raw))
			}
			return string(raw)
		}
		time.Sleep(500 * time.Millisecond)
	}
	t.Fatal("timed out waiting for in-cluster direct Service probe pod")
	return ""
}

func loadKubeconfigJSON(path string) (*rest.Config, error) {
	raw, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	defer clear(raw)
	var doc struct {
		Clusters []struct {
			Cluster struct {
				Server                   string `json:"server"`
				CertificateAuthorityData string `json:"certificate-authority-data"`
			} `json:"cluster"`
		} `json:"clusters"`
		Users []struct {
			User struct {
				ClientCertificateData string `json:"client-certificate-data"`
				ClientKeyData         string `json:"client-key-data"`
			} `json:"user"`
		} `json:"users"`
	}
	if err := json.Unmarshal(raw, &doc); err != nil {
		return nil, err
	}
	if len(doc.Clusters) == 0 || len(doc.Users) == 0 {
		return nil, errors.New("kubeconfig JSON missing cluster or user")
	}
	caData, err := base64.StdEncoding.DecodeString(doc.Clusters[0].Cluster.CertificateAuthorityData)
	if err != nil {
		return nil, err
	}
	certData, err := base64.StdEncoding.DecodeString(doc.Users[0].User.ClientCertificateData)
	if err != nil {
		return nil, err
	}
	keyData, err := base64.StdEncoding.DecodeString(doc.Users[0].User.ClientKeyData)
	if err != nil {
		return nil, err
	}
	return &rest.Config{
		Host: doc.Clusters[0].Cluster.Server,
		TLSClientConfig: rest.TLSClientConfig{
			CAData:   caData,
			CertData: certData,
			KeyData:  keyData,
		},
	}, nil
}

func dumpK3DPodDiagnostics(t *testing.T, clientset kubernetes.Interface, namespace string) {
	t.Helper()
	ctx := context.Background()
	pods, err := clientset.CoreV1().Pods(namespace).List(ctx, metav1.ListOptions{})
	if err != nil {
		t.Logf("list pods diagnostic error: %v", err)
		return
	}
	for _, pod := range pods.Items {
		t.Logf("pod=%s phase=%s conditions=%+v initStatuses=%+v containerStatuses=%+v",
			pod.Name, pod.Status.Phase, pod.Status.Conditions, pod.Status.InitContainerStatuses, pod.Status.ContainerStatuses)
		for _, c := range append(append([]corev1.Container{}, pod.Spec.InitContainers...), pod.Spec.Containers...) {
			raw, logErr := clientset.CoreV1().Pods(namespace).GetLogs(pod.Name, &corev1.PodLogOptions{Container: c.Name}).DoRaw(ctx)
			if logErr == nil && len(raw) > 0 {
				t.Logf("logs[%s/%s]: %s", pod.Name, c.Name, string(raw))
			}
		}
	}
	events, err := clientset.CoreV1().Events(namespace).List(ctx, metav1.ListOptions{})
	if err == nil {
		for _, event := range events.Items {
			t.Logf("event %s/%s: %s - %s", event.InvolvedObject.Kind, event.InvolvedObject.Name, event.Reason, event.Message)
		}
	}
}
