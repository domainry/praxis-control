import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { InfrastructureStatusPage } from "./InfrastructureStatusPage";
import type { BrokerRequest, PraxisControlHost } from "./contracts";

test("infrastructure page keeps topology redacted and opens a diagnostic sheet", async () => {
  const requests: BrokerRequest[] = [];
  render(<InfrastructureStatusPage host={hostWith(requests)} />);
  assert.ok((await screen.findAllByText("runtime-a")).length >= 1);
  assert.equal(screen.queryByText("node-a"), null);
  assert.equal(screen.queryByText("tenant-a"), null);
  fireEvent.click(screen.getAllByRole("button", { name: "Open details for runtime-a" })[0]);
  const dialog = await screen.findByRole("dialog");
  assert.equal(dialog.textContent?.includes("Encrypted relay"), true);
  assert.equal(dialog.textContent?.includes("Assigned Node"), false);
  fireEvent.keyDown(dialog, { key: "Escape" });
  await waitFor(() => assert.equal(screen.queryByRole("dialog"), null));
  assert.equal(requests.some((request) => request.path.includes("tenant")), false);
});

test("invalid infrastructure filters fail before another broker request", async () => {
  const requests: BrokerRequest[] = [];
  render(<InfrastructureStatusPage host={hostWith(requests)} />);
  await screen.findAllByText("runtime-a");
  const before = requests.length;
  fireEvent.change(screen.getByPlaceholderText("Exact user ID"), { target: { value: "../../tenant-b" } });
  fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
  assert.ok(await screen.findByRole("alert"));
  assert.equal(requests.length, before);
});

function hostWith(requests: BrokerRequest[]): PraxisControlHost {
  return {
    locale: "en-US", hasCapability: () => true,
    async request(input) { requests.push(input); return new Response(JSON.stringify({ items: [infrastructureWire], page: 1, page_size: 25, total: 1 }), { status: 200, headers: { "Content-Type": "application/json" } }); },
  };
}

const infrastructureWire = {
  runtime_id: "runtime-a", user_id: "user-a", execution_profile: "standard", driver: "remote_docker", runtime_state: "ready",
  node_state: "online", node_last_seen_at_ms: 1765367999000, connection_mode: "encrypted_relay", readiness: "ready", reason: "ready",
  updated_at_ms: 1765368000000,
} as const;
