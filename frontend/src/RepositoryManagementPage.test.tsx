import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import React from "react";
import { RepositoryManagementPage } from "./RepositoryManagementPage";
import type { BrokerRequest, PraxisControlHost } from "./contracts";

test("Repository page keeps creation in a dialog and never injects browser identity", async () => {
  const requests: BrokerRequest[] = [];
  render(<RepositoryManagementPage host={repositoryHost(requests, true)} />);
  assert.ok((await screen.findAllByText("connection-a")).length >= 1);
  fireEvent.click(screen.getByRole("button", { name: "New connection" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(within(dialog).getByLabelText("Connection ID"), { target: { value: "connection-b" } });
  fireEvent.change(within(dialog).getByLabelText("Credential Secret ID"), { target: { value: "secret-reference" } });
  fireEvent.change(within(dialog).getByLabelText("Credential Grant ID"), { target: { value: "grant-reference" } });
  const activeCheckbox = within(dialog).getByRole("checkbox");
  assert.equal(activeCheckbox.getAttribute("aria-checked"), "true");
  fireEvent.click(activeCheckbox);
  assert.equal(activeCheckbox.getAttribute("aria-checked"), "false");
  fireEvent.click(activeCheckbox);
  assert.equal(activeCheckbox.getAttribute("aria-checked"), "true");
  fireEvent.click(within(dialog).getByRole("button", { name: "Create connection" }));
  await waitFor(() => assert.equal(requests.some((request) => request.init?.method === "POST"), true));
  const mutation = requests.find((request) => request.init?.method === "POST");
  assert.equal(mutation?.audience, "praxis-control");
  assert.equal(mutation?.path, "/api/control-management/v1/git-connections");
  const headers = new Headers(mutation?.init?.headers);
  assert.match(headers.get("Idempotency-Key") ?? "", /^repository-connection-[0-9a-f]{32}$/);
  assert.equal(headers.has("Authorization"), false);
  assert.equal(headers.has("Cookie"), false);
  assert.equal(headers.has("X-Tenant-ID"), false);
  assert.equal(String(mutation?.init?.body).includes("tenant"), false);
  assert.ok(await screen.findByRole("status"));
});

test("Repository page hides mutation entry points without manage capabilities", async () => {
  render(<RepositoryManagementPage host={repositoryHost([], false)} />);
  assert.ok((await screen.findAllByText("connection-a")).length >= 1);
  assert.equal(screen.queryByRole("button", { name: "New connection" }), null);
  fireEvent.click(screen.getByRole("tab", { name: "Bindings" }));
  assert.ok((await screen.findAllByText("acme/repository")).length >= 1);
  assert.equal(screen.queryByRole("button", { name: "New binding" }), null);
});

function repositoryHost(requests: BrokerRequest[], canManage: boolean): PraxisControlHost {
  return {
    locale: "en-US",
    hasCapability(capability) {
      return capability === "code.repositories.read" || canManage;
    },
    async request(input) {
      requests.push(input);
      if (input.init?.method === "POST" && input.path.endsWith("/git-connections")) {
        return jsonResponse({
          connection_id: "connection-b", provider: "github", upstream_origin: "https://github.com", credential_configured: true,
          revision: digest("c"), active: true,
        }, 201);
      }
      if (input.path.includes("repository-bindings")) {
        return jsonResponse({ items: [{
          repository_binding_id: "binding-a", connection_id: "connection-a", repository_path: "acme/repository", default_branch: "main",
          access: "read_only", revision: digest("b"), active: true, created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
        }], page: 1, page_size: 25, total: 1 });
      }
      return jsonResponse({ items: [{
        connection_id: "connection-a", provider: "github", upstream_origin: "https://github.com", credential_configured: true,
        revision: digest("a"), active: true, created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
      }], page: 1, page_size: 25, total: 1 });
    },
  };
}

function digest(character: string): string { return `sha256:${character.repeat(64)}`; }
function jsonResponse(value: unknown, status = 200): Response { return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } }); }
