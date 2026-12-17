import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { WorkspaceActionDialog, availableActions, operateWorkspace } from "./WorkspaceActions";
import type { PraxisControlHost } from "./contracts";
import type { WorkspaceItem } from "./project-client";
const item: WorkspaceItem = {
  workspaceId: "ws-a",
  userId: "me",
  runtimeId: "runtime-a",
  state: "ready",
  executionProfile: "standard",
  relativePath: "/workspaces/ws-a",
  createdAtMilliseconds: 123,
  updatedAtMilliseconds: 124,
};
function fixture(calls: string[], listFails = false): PraxisControlHost {
  let state = "ready";
  return {
    locale: "zh-CN",
    userId: "me",
    hasCapability: () => true,
    async request(input) {
      const { command, params } = JSON.parse(String(input.init?.body));
      calls.push(command);
      if (command === "list") {
        if (listFails) return Response.json({ code: "not_found" }, { status: 404 });
        assert.equal(state, "delete");
        return Response.json({ result: "workspace_list", data: { items: [], nextCursor: params.cursor ? null : "next" } });
      }
      assert.equal(params.workspaceId, "ws-a");
      if (command === "get") {
        return Response.json({
          result: "workspace",
          data: { workspaceId: "ws-a", activeRuntimeId: "runtime-a", status: state, createdAt: 123 },
        });
      }
      assert.equal(params.commandId, new Headers(input.init?.headers).get("Idempotency-Key"));
      if (command === "delete") assert.equal(params.deleteData, true);
      state = command === "stop" ? "stopped" : command === "start" ? "ready" : command;
      return Response.json({ result: "accepted", data: params });
    },
  };
}
test("workspace commands respect owner, permissions and state", () => {
  const host = fixture([]);
  assert.deepEqual(availableActions(host, item), ["stop", "restart", "delete"]);
  assert.deepEqual(availableActions(host, { ...item, state: "sleeping" }), ["resume", "delete"]);
  assert.deepEqual(availableActions(host, { ...item, state: "stopped" }), ["start", "delete"]);
  assert.deepEqual(availableActions(host, { ...item, state: "starting" }), []);
  assert.deepEqual(availableActions(host, { ...item, userId: "other" }), []);
  assert.deepEqual(availableActions({ ...host, hasCapability: () => false }, item), []);
});
test("restart observes stop before start and confirms readiness", async () => {
  const calls: string[] = [];
  await operateWorkspace(fixture(calls), { item, action: "restart" }, new AbortController().signal, () => {});
  assert.deepEqual(calls, ["get", "stop", "get", "start", "get"]);
});
test("destroy requires the exact ID and confirms resource removal", async () => {
  const calls: string[] = [];
  render(<WorkspaceActionDialog host={fixture(calls)} selection={{ item, action: "delete" }} close={() => {}} />);
  const button = screen.getByRole("button", { name: "确认销毁" });
  fireEvent.click(button);
  assert.deepEqual(calls, []);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "ws-a" } });
  fireEvent.click(button);
  await screen.findByText(/已销毁工作区/);
  assert.deepEqual(calls, ["get", "delete", "list", "list"]);
  await assert.rejects(
    operateWorkspace(fixture([], true), { item, action: "delete" }, new AbortController().signal, () => {}),
  );
});
