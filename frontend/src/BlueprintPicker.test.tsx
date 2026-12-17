import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { QuickEnvironment } from "./BlueprintPicker";
import type { PraxisControlHost } from "./contracts";

const binding = {
  repositoryBindingId: "repo",
  connectionId: "git",
  repositoryPath: "org/project",
  defaultBranch: "main",
  access: "read_only" as const,
  active: true,
  revision: "sha256:" + "a".repeat(64),
  createdAtMilliseconds: 1,
  updatedAtMilliseconds: 1,
};
for (const mode of ["auto", "manual", "failed"]) {
  test("Quick environment chooses profile " + mode, async () => {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const posts: Record<string, unknown>[] = [];
    const host: PraxisControlHost = {
      locale: "zh-CN",
      hasCapability: () => true,
      async request(input) {
        const body = JSON.parse(String(input.init?.body));
        if (input.path.endsWith("/stack")) {
          assert.deepEqual(body, { repository_binding_id: "repo" });
          await pending;
          return mode === "failed"
            ? new Response(null, { status: 502 })
            : Response.json({ profile: "fullstack", files: ["go.mod", "package.json"], partial: true });
        }
        posts.push(body);
        return new Response(null, { status: 409 });
      },
    };
    render(<QuickEnvironment host={host} binding={binding} close={() => {}} complete={() => assert.fail()} />);
    if (mode === "manual") fireEvent.click(screen.getByRole("radio", { name: /Python/ }));
    release();
    await screen.findByText(mode === "failed" ? /无法读取仓库/ : /推荐 全栈开发/);
    if (mode === "failed") fireEvent.click(screen.getByRole("radio", { name: /Go/ }));
    fireEvent.click(screen.getByRole("button", { name: "创建环境" }));
    await waitFor(() => assert.equal(posts.length, 1));
    assert.equal(posts[0].execution_profile, "standard");
    assert.match(String(posts[0].display_name), mode === "auto" ? /全栈/ : mode === "manual" ? /Python/ : /Go/);
    assert.equal(posts[0].coding_agent_mode, "smart_approve");
    assert.equal(posts[0].workspace_disk_bytes, 20 * 1024 ** 3);
    await screen.findByRole("alert");
  });
}

test("Repository quick setup waits for a confirmed workspace before offering the workbench", async () => {
  const calls: string[] = [];
  const digest = "sha256:" + "a".repeat(64);
  const metadata = { revision: digest, active: true, created_at_ms: 1765368000000, updated_at_ms: 1765368000000 };
  let environmentId = "",
    workspaceId = "";
  const host: PraxisControlHost = {
    locale: "zh-CN",
    userId: "me",
    hasCapability: () => true,
    async request(input) {
      const body = JSON.parse(String(input.init?.body));
      if (input.path.endsWith("/stack")) return Response.json({ profile: "go", files: ["go.mod"] });
      if (input.path.endsWith("/environment-blueprints"))
        return Response.json(
          { ...body, ...metadata, created_by_user_id: "me", repository_binding_revision: digest },
          { status: 201 },
        );
      if (input.path.endsWith("/environments")) {
        environmentId = body.environment_id;
        return Response.json(
          { ...body, ...metadata, owner_user_id: "me", blueprint_revision: digest },
          { status: 201 },
        );
      }
      calls.push(body.command);
      if (body.command === "list")
        return Response.json({ result: "workspace_list", data: { items: [], nextCursor: null } });
      if (body.command === "create") {
        assert.equal(body.params.spec.environmentId, environmentId);
        workspaceId = body.params.workspaceId;
        return Response.json({
          result: "accepted",
          data: { workspaceId, commandId: body.params.commandId, observedStatus: "pending" },
        });
      }
      const ready = calls.length === 4;
      return Response.json({
        result: "workspace",
        data: {
          workspaceId,
          status: ready ? "ready" : "starting",
          activeRuntimeId: ready ? "runtime" : null,
          spec: { environmentId },
        },
      });
    },
  };
  render(<QuickEnvironment host={host} binding={binding} close={() => {}} complete={() => assert.fail()} />);
  await screen.findByText(/推荐 Go/);
  fireEvent.click(screen.getByRole("button", { name: "创建并启动" }));
  await screen.findByText(/等待开发环境就绪/);
  assert.equal(screen.queryByRole("link"), null);
  const link = await screen.findByRole("link", { name: "打开工作台" }, { timeout: 4000 });
  assert.equal(link.getAttribute("href"), "/code/?workspace=" + workspaceId);
  assert.deepEqual(calls, ["list", "create", "get", "get"]);
});

for (const status of [403, 409]) {
  test("Repository inspection handles " + status + " in the dialog without publishing", async () => {
    const calls: string[] = [];
    const host: PraxisControlHost = {
      locale: "zh-CN",
      hasCapability: () => true,
      async request(input) {
        calls.push(input.path);
        assert.equal(input.errorPresentation, "inline");
        return Response.json({code: status === 403 ? "control.repository_access_denied" : "control.connection_unavailable"}, {status});
      },
      openWorkflow: (kind, id) => calls.push(kind + "/" + id),
    };
    render(<QuickEnvironment host={host} binding={binding} close={() => calls.push("close")} complete={() => assert.fail()} />);
    await screen.findByText(status === 403 ? /没有此仓库的读取权限/ : /Git 连接不可用/);
    assert.equal(screen.queryByRole("button", { name: "创建环境" }), null);
    assert.deepEqual(calls, ["/api/control-management/v1/git-repositories/stack"]);
    if (status === 403) {
      fireEvent.click(screen.getByRole("button", {name: "权限管理"}));
      assert.deepEqual(calls.slice(1), ["close", "repository/repo"]);
    } else {
      assert.equal(screen.queryByRole("button", {name: "权限管理"}), null);
    }
  });
}
