import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { ToolPolicyPage } from "./ToolPolicyPage";
import type { BrokerRequest, PraxisControlHost } from "./contracts";

const policy = {
  revision: "default-require-approval-v1", default_action: "require_approval",
  rules: [{ rule_id: "rule-workspace-read", origin: "runtime_tool", capability: "workspace_read", action: "allow" }],
  updated_by: "praxis-control", updated_at_ms: 1765368000000,
};

test("Tool Policy page keeps editing in a dialog and submits an optimistic tenant-derived mutation", async () => {
  const requests: BrokerRequest[] = [];
  render(<ToolPolicyPage host={hostWith(requests, true)} />);
  assert.ok((await screen.findAllByText("rule-workspace-read")).length >= 1);
  fireEvent.click(screen.getByRole("button", { name: "Edit policy" }));
  const dialog = await screen.findByRole("dialog");
  assert.equal(Array.from(dialog.querySelectorAll("praxis-tip")).some((tip) => tip.getAttribute("text")?.includes("Rule order does not change precedence")), true);
  const defaultActionTrigger = screen.getByLabelText("Default action");
  fireEvent.keyDown(defaultActionTrigger, { key: "ArrowDown" });
  fireEvent.click(await screen.findByRole("option", { name: "Deny" }));
  fireEvent.click(screen.getByRole("button", { name: "Save policy" }));
  await waitFor(() => assert.equal(requests.some((request) => request.init?.method === "POST"), true));
  const mutation = requests.find((request) => request.init?.method === "POST");
  const headers = new Headers(mutation?.init?.headers);
  assert.equal(headers.get("If-Match"), `"${policy.revision}"`);
  assert.match(headers.get("Idempotency-Key") ?? "", /^tool-policy-[0-9a-f]{32}$/);
  assert.equal(headers.has("Authorization"), false);
  assert.equal(headers.has("X-Tenant-ID"), false);
  assert.equal(String(mutation?.init?.body).includes("tenant"), false);
  assert.ok(await screen.findByRole("status"));
});

test("Tool Policy page is read-only without the manage capability", async () => {
  render(<ToolPolicyPage host={hostWith([], false)} />);
  assert.ok((await screen.findAllByText("rule-workspace-read")).length >= 1);
  assert.equal(screen.queryByRole("button", { name: "Edit policy" }), null);
});

function hostWith(requests: BrokerRequest[], canManage: boolean): PraxisControlHost {
  return {
    locale: "en-US", hasCapability: (capability) => capability === "code.tool_policy.read" || canManage,
    async request(input) {
      requests.push(input);
      const body = input.init?.method === "POST" ? { ...policy, revision: "policy-saved-revision", default_action: "deny", updated_by: "admin" } : policy;
      return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json", ETag: `"${body.revision}"` } });
    },
  };
}
