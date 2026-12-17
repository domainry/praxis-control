import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { ControlResourcesPage } from "./ControlResourcesPage";
import type { BrokerRequest, PraxisControlHost } from "./contracts";
import { runtimeWire } from "./test/fixtures";

test("resource page loads tenant-derived runtime data and opens a read-only sheet", async () => {
  const requests: BrokerRequest[] = [];
  render(<ControlResourcesPage host={hostWith(requests)} />);
  assert.ok((await screen.findAllByText("runtime-a")).length >= 1);
  assert.equal(screen.queryByText("tenant-a"), null);
  const trigger = screen.getAllByText("runtime-a")[0]!.closest("tr")!;
  fireEvent.click(trigger);
  const dialog = await screen.findByRole("dialog");
  assert.equal(dialog.textContent?.includes("Internal endpoints and credentials are never exposed"), true);
  assert.equal(dialog.textContent?.includes("registry.example.com/coding"), true);
  assert.equal(screen.queryByRole("button", { name: /stop|delete|rebuild/i }), null);
  assert.equal(requests.some(request => request.path.includes("/workspaces?")), false);
  fireEvent.keyDown(dialog, { key: "Escape" });
  await waitFor(() => assert.equal(screen.queryByRole("dialog"), null));
  assert.equal(requests.some((request) => request.path.includes("tenant_id")), false);
});

test("invalid exact filters are rejected before any backend request", async () => {
  const requests: BrokerRequest[] = [];
  render(<ControlResourcesPage host={hostWith(requests)} />);
  await screen.findAllByText("runtime-a");
  const before = requests.length;
  fireEvent.change(screen.getByPlaceholderText("Exact user ID"), { target: { value: "../../tenant-b" } });
  fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
  assert.ok(await screen.findByRole("alert"));
  assert.equal(requests.length, before);
});

test("image templates use only the blueprint endpoint and switch back to runtimes", async () => {
  const requests: BrokerRequest[] = [];
  render(<ControlResourcesPage host={hostWith(requests)} />);
  await screen.findAllByText("runtime-a");
  assert.equal(screen.getAllByRole("tab").length, 2);
  fireEvent.click(screen.getByRole("tab", { name: "Image templates" }));
  await waitFor(() => assert.ok(requests.some(r => r.path.includes("/environment-blueprints?"))));
  assert.ok(requests.every(r => !/\/(workspaces|environments)\?/.test(r.path)));
  fireEvent.click(screen.getByRole("tab", { name: "Runtimes" }));
  await screen.findAllByText("runtime-a");
});

test("runtime-only users cannot open image templates", async () => {
  const host = {...hostWith([]), view:"blueprints" as const, hasCapability:(key:string)=>key==="code.control_resources.read"};
  render(<ControlResourcesPage host={host} />);
  await screen.findAllByText("runtime-a");
  assert.equal(screen.queryByRole("tab", { name: "Image templates" }), null);
});

function hostWith(requests: BrokerRequest[]): PraxisControlHost {
  return {
    locale: "en-US", hasCapability: () => true,
    async request(input) { requests.push(input); return input.path.includes("/environment-blueprints?") ? jsonResponse({ items: [], page: 1, page_size: 100, total: 0 }) : jsonResponse({ items: [runtimeWire], page: 1, page_size: 25, total: 1 }); },
  };
}
function jsonResponse(value: unknown, status=200): Response { return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } }); }

test("runtime restart confirms actual stop before requesting start and refreshes the row",async()=>{
 const commands:string[]=[];
 let state="ready";
 const host:PraxisControlHost={locale:"zh-CN",userId:runtimeWire.user_id,hasCapability:()=>true,async request(input){
 if(input.path.endsWith("/runtimes/action")){
 const body=JSON.parse(String(input.init?.body));
 assert.deepEqual(Object.keys(body).sort(),["action","execution_profile","fencing_revision","runtime_id"]);
 assert.equal(body.fencing_revision,runtimeWire.fencing_revision);
 assert.equal(body.runtime_id,runtimeWire.runtime_id);
 commands.push(body.action);
 state=body.action==="stop"?"stopped":"ready";
 return jsonResponse({runtime_id:body.runtime_id,action:body.action},202);
 }
 if(input.path.includes("user_id="))commands.push("read-"+state);
 return jsonResponse({items:[{...runtimeWire,state}],page:1,page_size:100,total:1});
 }};
 render(<ControlResourcesPage host={host}/>);
 fireEvent.click(await screen.findByRole("button",{name:"重启"}));
 fireEvent.click(await screen.findByRole("button",{name:"确认重启"}));
 await screen.findByText(/已重启运行实例/);
 assert.deepEqual(commands,["read-ready","stop","read-stopped","start","read-ready"]);
 fireEvent.click(screen.getByRole("button",{name:"关闭并刷新"}));
 await waitFor(()=>assert.equal(screen.queryByRole("dialog"),null));
});
