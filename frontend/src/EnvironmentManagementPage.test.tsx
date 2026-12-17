import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import React from "react";
import { EnvironmentManagementPage } from "./EnvironmentManagementPage";
import type { BrokerRequest, PraxisControlHost } from "./contracts";

test("Environment page creates a user-owned environment through a dialog without browser-supplied authority", async () => {
  const requests: BrokerRequest[] = [];
  render(<EnvironmentManagementPage host={environmentHost(requests, true)} />);

  assert.ok((await screen.findAllByText("Primary environment")).length >= 1);
  fireEvent.click(screen.getByRole("button", { name: "Create environment" }));
  const dialog = await screen.findByRole("dialog");
  assert.equal(within(dialog).queryByLabelText(/tenant/i), null);
  assert.equal(within(dialog).queryByLabelText(/owner/i), null);
  assert.equal(within(dialog).queryByLabelText(/secret/i), null);
  assert.equal(within(dialog).getByLabelText("Environment ID").closest("details")?.open, false);
  fireEvent.change(within(dialog).getByLabelText("Display name"), { target: { value: "Secondary environment" } });
  const blueprintTrigger = within(dialog).getByLabelText("Blueprint");
  fireEvent.keyDown(blueprintTrigger, { key: "ArrowDown" });
  fireEvent.click(await screen.findByRole("option", { name: /Standard blueprint/ }));
  fireEvent.click(within(dialog).getByRole("button", { name: "Create environment" }));

  await waitFor(() => assert.equal(requests.some((request) => request.init?.method === "POST"), true));
  const mutation = requests.find((request) => request.init?.method === "POST");
  assert.equal(mutation?.audience, "praxis-control");
  assert.equal(mutation?.path, "/api/control-management/v1/environments");
  const headers = new Headers(mutation?.init?.headers);
  assert.match(headers.get("Idempotency-Key") ?? "", /^environment-environment-[0-9a-f]{32}$/);
  assert.equal(headers.has("Authorization"), false);
  assert.equal(headers.has("Cookie"), false);
  assert.equal(headers.has("X-Tenant-ID"), false);
  const body = JSON.parse(String(mutation?.init?.body)) as Record<string, unknown>;
  assert.match(String(body.environment_id), /^env-[a-f0-9-]{36}$/);
  assert.deepEqual(Object.keys(body).sort(), ["blueprint_id", "blueprint_version", "display_name", "environment_id"]);
  assert.ok(await screen.findByRole("status"));
});

test("Environment page exposes details in a drawer and hides all mutation entry points without capabilities", async () => {
  render(<EnvironmentManagementPage host={environmentHost([], false)} />);

  assert.ok((await screen.findAllByText("Primary environment")).length >= 1);
  assert.equal(screen.queryByRole("button", { name: "Create environment" }), null);
  assert.equal(screen.queryByText("environment-a"), null);
  fireEvent.click(screen.getAllByText("Primary environment")[0]!.closest("tr")!);
  assert.ok(await screen.findByText("Environment details"));
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  fireEvent.click(screen.getByRole("tab", { name: "Blueprint catalog" }));
  assert.ok((await screen.findAllByText("Standard blueprint")).length >= 1);
  assert.equal(screen.queryByRole("button", { name: "Publish blueprint" }), null);
});

function environmentHost(requests: BrokerRequest[], canManage: boolean): PraxisControlHost {
  return {
    locale: "en-US",
    hasCapability(capability) {
      return capability === "code.environments.read" || canManage;
    },
    async request(input) {
      requests.push(input);
      if (input.init?.method === "POST") {
        return jsonResponse({
          environment_id: "environment-b", owner_user_id: "user-a", display_name: "Secondary environment",
          blueprint_id: "blueprint-a", blueprint_version: 1, blueprint_revision: digest("c"), revision: digest("e"), active: true,
          created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
        }, 201);
      }
      if (input.path.includes("environment-blueprints")) {
        return jsonResponse({ items: [blueprintWire], page: 1, page_size: 100, total: 1 });
      }
      return jsonResponse({ items: [environmentWire], page: 1, page_size: 25, total: 1 });
    },
  };
}

const blueprintWire = {
  blueprint_id: "blueprint-a", version: 1, display_name: "Standard blueprint", repository_binding_id: "binding-a",
  repository_binding_revision: digest("b"), execution_profile: "standard", workspace_disk_bytes: 20 * 1024 ** 3,
  coding_agent_provider: "codex-acp", coding_agent_mode: "smart_approve", requested_model_id: "model-a",
  revision: digest("c"), active: true, created_by_user_id: "admin-a", created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
} as const;

const environmentWire = {
  environment_id: "environment-a", owner_user_id: "user-a", display_name: "Primary environment",
  blueprint_id: "blueprint-a", blueprint_version: 1, blueprint_revision: blueprintWire.revision,
  revision: digest("d"), active: true, created_at_ms: 1765368000000, updated_at_ms: 1765368000000,
} as const;

function digest(character: string): string { return `sha256:${character.repeat(64)}`; }
function jsonResponse(value: unknown, status = 200): Response { return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } }); }

test("Environment creation starts the workspace and resumes after a lost response without duplicate creation",async()=>{
 const requests:BrokerRequest[]=[];
 const host=environmentHost(requests,true);
 host.userId="user-a";
 const original=host.request;
 const commands:string[]=[];
 let id="";
 host.request=async input=>{
 if(!input.path.endsWith("/workspaces/command"))return original(input);
 const {command,params}=JSON.parse(String(input.init?.body));
 commands.push(command);
 const key=new Headers(input.init?.headers).get("Idempotency-Key");
 const ws={workspaceId:id,status:"ready",spec:{environmentId:"environment-b"},activeRuntimeId:"runtime-a"};
 if(command==="list"){
 assert.equal(key,null);
 return jsonResponse({result:"workspace_list",data:{items:id?[ws]:[],nextCursor:null}});
 }
 if(command==="create"){
 assert.equal(key,params.commandId);
 assert.deepEqual(params.spec,{displayName:"Secondary environment",environmentId:"environment-b"});
 id=params.workspaceId;
 throw new Error("response lost");
 }
 assert.equal(command,"get");
 assert.equal(key,null);
 assert.equal(params.workspaceId,id);
 return jsonResponse({result:"workspace",data:ws});
 };
 render(<EnvironmentManagementPage host={host}/>);
 await screen.findAllByText("Primary environment");
 fireEvent.click(screen.getByRole("button",{name:"Create environment"}));
 const dialog=within(await screen.findByRole("dialog"));
 fireEvent.change(dialog.getByLabelText("Environment ID"),{target:{value:"environment-b"}});
 fireEvent.change(dialog.getByLabelText("Display name"),{target:{value:"Secondary environment"}});
 fireEvent.keyDown(dialog.getByLabelText("Blueprint"),{key:"ArrowDown"});
 fireEvent.click(await screen.findByRole("option",{name:/Standard blueprint/}));
 fireEvent.click(dialog.getByRole("button",{name:"创建并启动"}));
 await screen.findByText(/创建并启动开发环境失败/);
 fireEvent.click(screen.getByRole("button",{name:"继续"}));
 const link=await screen.findByRole("link",{name:"打开工作台"});
 assert.equal(link.getAttribute("href"),"/code/?workspace="+id);
 assert.deepEqual(commands,["list","create","list","get"]);
 assert.equal(requests.filter(r=>r.init?.method==="POST").length,1);
});
