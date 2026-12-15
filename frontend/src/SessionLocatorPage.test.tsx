import assert from "node:assert/strict";
import test from "node:test";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import React from "react";
import { SessionLocatorPage } from "./SessionLocatorPage";
import type { BrokerRequest, PraxisControlHost } from "./contracts";

class ChoiceField extends HTMLElement {
  config!: React.JSX.IntrinsicElements["praxis-choice"]["config"];
}
window.customElements.define("praxis-choice", ChoiceField);

test("Session Locator applies exact server filters and opens only low-sensitive drawer facts", async () => {
  const requests: BrokerRequest[] = [];
  render(<SessionLocatorPage host={sessionHost(requests)} />);
  assert.ok((await screen.findAllByText("session-a")).length >= 1);

  const [sessions, workspaces] = document.querySelectorAll<ChoiceField>("praxis-choice");
  assert.ok(sessions && workspaces);
  assert.equal(sessions.config.options?.[0]?.value, "session-a");
  act(() => sessions.config.onPick("session-a"));
  assert.equal(workspaces.config.value, "workspace-a");
  assert.equal(screen.getByLabelText<HTMLInputElement>("User ID").value, "user-a");
  fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
  await waitFor(() => assert.equal(requests.length >= 2, true));
  const filtered = requests.at(-1);
  assert.match(filtered?.path ?? "", /session_id=session-a/);
  assert.match(filtered?.path ?? "", /workspace_id=workspace-a/);
  assert.match(filtered?.path ?? "", /user_id=user-a/);
  assert.equal(filtered?.path.includes("tenant"), false);

  fireEvent.click(screen.getAllByText("session-a")[0]!.closest("tr")!);
  const dialog = await screen.findByRole("dialog");
  assert.ok(await screen.findByText("Session locator details"));
  assert.equal(within(dialog).queryByText(/prompt|summary|tool output|runtime endpoint/i), null);
  fireEvent.keyDown(dialog, { key: "Escape" });
  await waitFor(() => assert.equal(screen.queryByRole("dialog"), null));
});

test("Session Locator rejects malformed filters before a broker request", async () => {
  const requests: BrokerRequest[] = [];
  render(<SessionLocatorPage host={sessionHost(requests)} />);
  assert.ok((await screen.findAllByText("session-a")).length >= 1);
  const before = requests.length;
  const [sessions, workspaces] = document.querySelectorAll<ChoiceField>("praxis-choice");
  assert.ok(sessions && workspaces);
  act(() => sessions.config.onPick("session-a"));
  fireEvent.change(screen.getByLabelText("User ID"), { target: { value: "user-b" } });
  assert.equal(workspaces.config.value, "");
  assert.equal(sessions.config.value, "");
  act(() => sessions.config.onPick("../tenant-b"));
  fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
  assert.ok(await screen.findByRole("alert"));
  assert.equal(requests.length, before);
});

function sessionHost(requests: BrokerRequest[]): PraxisControlHost {
  return {
    locale: "en-US", hasCapability: (capability) => capability === "code.sessions.read",
    async request(input) {
      requests.push(input);
      return new Response(JSON.stringify({ items: [{
        session_id: "session-a", workspace_id: "workspace-a", user_id: "user-a",
        first_observed_at_ms: 1765364400000, last_observed_at_ms: 1765368000000,
      }], page: 1, page_size: 25, total: 1 }), { status: 200, headers: { "Content-Type": "application/json" } });
    },
  };
}
