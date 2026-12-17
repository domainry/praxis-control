import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import React from "react";
import { RepositoryManagementPage } from "./RepositoryManagementPage";
import type { BrokerRequest, PraxisControlHost } from "./contracts";

test("Repository page keeps creation in a dialog and never injects browser identity", async () => {
  const requests: BrokerRequest[] = [];
  render(<RepositoryManagementPage host={repositoryHost(requests, true)} />);
  fireEvent.click(screen.getByRole("tab", { name: "Connections" }));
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
  fireEvent.click(screen.getByRole("tab", { name: "Connections" }));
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

test("resuming a partial batch reuses the failed binding and leaves completed repositories alone", async () => {
  const host = repositoryHost([], true);
  const request = host.request;
  const keys: string[] = [], grants: string[] = [], paths: string[] = [];
  let provisioned = 0, saved = 0;
  host.provisionSecretGrant = async () => {
    provisioned++;
    return {secretId:"secret-a", grantId:"grant-a"};
  };
  host.issueRouteGrant = async input => { grants.push(input.requestId!); return "binding-grant"; };
  host.request = async input => {
    if (input.init?.method !== "POST") return request(input);
    if (input.path.endsWith("/git-repositories/discover")) {
      const {page} = JSON.parse(String(input.init.body));
      return jsonResponse({items:[{path:page===1?"acme/one":"acme/two",defaultBranch:"main",isPrivate:true}], more:page===1});
    }
    if (input.path.endsWith("/git-connections")) { saved++; return request(input); }
    const {credential_grant_id, binding_revision, ...binding} = JSON.parse(String(input.init.body));
    keys.push(new Headers(input.init.headers).get("Idempotency-Key")!);
    paths.push(binding.repository_path);
    if (paths.length === 2) return jsonResponse({}, 503);
    return jsonResponse({...binding, revision: binding_revision}, 201);
  };
  render(<RepositoryManagementPage host={host} />);
  fireEvent.click(screen.getByRole("tab", { name: "Connections" }));
  fireEvent.click(await screen.findByRole("button", {name:"New connection"}));
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(dialog.querySelector('input[type="password"]')!, {target:{value:"example"}});
  fireEvent.click(within(dialog).getByText("拉取仓库"));
  fireEvent.click(await within(dialog).findByText("加载更多仓库"));
  await within(dialog).findByText("acme/two");
  const search = within(dialog).getByPlaceholderText("搜索已加载的仓库...");
  fireEvent.change(search, {target:{value:"two"}});
  assert.ok(!within(dialog).queryByText("acme/one"));
  assert.ok(within(dialog).getByText("acme/two"));
  fireEvent.change(search, {target:{value:""}});
  for (const name of ["acme/one","acme/two"]) {
    const checkbox = (await within(dialog).findByText(name)).closest("label")!.querySelector('[role="checkbox"]')!;
    if (checkbox.getAttribute("aria-checked")!=="true") fireEvent.click(checkbox);
  }
  const submit = within(dialog).getByText(/连接并绑定/);
  fireEvent.click(submit);
  assert.match((await within(dialog).findByRole("alert")).textContent!, /acme\/two/);
  assert.match(within(dialog).getByRole("status").textContent!, /1\/2.*acme\/one/);
  fireEvent.click(submit);
  await waitFor(() => assert.ok(!screen.queryByRole("dialog")));
  assert.deepEqual(paths, ["acme/one","acme/two","acme/two"]);
  assert.equal(keys[1],keys[2]);
  assert.deepEqual(grants, keys.map(key => "grant-"+key));
  assert.equal(provisioned,1);
  assert.equal(saved,1);
});

test("a rejected PAT cannot create a secret or a connection", async () => {
  const host = repositoryHost([],true);
  const request = host.request;
  let writes = 0;
  host.provisionSecretGrant = async () => { writes++; throw new Error(); };
  host.request = async input => {
    if (input.path.endsWith("/git-repositories/discover")) return jsonResponse({},422);
    if (input.init?.method === "POST") writes++;
    return request(input);
  };
  render(<RepositoryManagementPage host={host}/>);
  fireEvent.click(screen.getByRole("tab", { name: "Connections" }));
  fireEvent.click(await screen.findByRole("button",{name:"New connection"}));
  const dialog=await screen.findByRole("dialog");
  fireEvent.change(dialog.querySelector('input[type="password"]')!,{target:{value:"unusable"}});
  fireEvent.click(within(dialog).getByText("Create connection"));
  await within(dialog).findByText(/令牌验证失败/);
  assert.equal(writes,0);
});

test("sync skips existing paths, refreshes before submit and retries only the selected failed path",async () => {
  const {repositoryRevision}=await import("./project-client");
  const rev=await repositoryRevision("github","https://github.com","secret-a","discovery-grant");
  const host=repositoryHost([],true);
  host.choices={gitSecrets:async()=>[{value:"secret-a",label:"git-connection-a"}],
    gitGrants:async()=>[{value:"discovery-grant",label:"main"}]};
  const writes:string[]=[];
  const grants:string[]=[];
  let snapshots=0;
  host.issueRouteGrant=async input=>{
    assert.equal(input.connectionRevision,rev);
    assert.equal(input.secretId,"secret-a");
    grants.push(input.requestId!);
    return "binding-grant";
  };
  host.request=async input=>{
    if(input.path.endsWith("/git-repositories/sync")){
      assert.deepEqual(JSON.parse(String(input.init?.body)),{connection_id:"connection-a",revision:rev,page:1});
      return jsonResponse({items:["bound","concurrent","one","two"].map(name=>({path:"acme/"+name,defaultBranch:"trunk",isPrivate:true})),more:false});
    }
    if(input.path.endsWith("/repository-bindings") && input.init?.method==="POST"){
      const {credential_grant_id,binding_revision,...binding}=JSON.parse(String(input.init.body));
      writes.push(binding.repository_path);
      assert.equal(binding.default_branch,"trunk");
      if(writes.length<=2)return jsonResponse({},503);
      return jsonResponse({...binding,revision:binding_revision},201);
    }
    assert.notEqual(input.init?.method,"POST");
    const page={page:1,page_size:100};
    if(input.path.includes("/repository-bindings?")){
      snapshots++;
      const items=(snapshots===1?["bound"]:["bound","concurrent"]).map(name=>({
        repository_binding_id:"binding-"+name,connection_id:"connection-a",repository_path:"acme/"+name,default_branch:"main",
        access:"read_only",revision:digest("b"),active:true,created_at_ms:1765368000000,updated_at_ms:1765368000000,
      }));
      return jsonResponse({...page,items,total:items.length});
    }
    return jsonResponse({...page,items:[{connection_id:"connection-a",provider:"github",upstream_origin:"https://github.com",
      credential_configured:true,revision:rev,active:true,created_at_ms:1765368000000,updated_at_ms:1765368000000}],total:1});
  };
  render(<RepositoryManagementPage host={host}/>);
  fireEvent.click(screen.getByRole("tab", { name: "Connections" }));
  fireEvent.click(await screen.findByText("同步仓库"));
  const dialog=await screen.findByRole("dialog");
  const ui=within(dialog);
  await ui.findByText("acme/bound");
  assert.equal(dialog.querySelector('input[type="password"]'),null);
  assert.ok(ui.getByText("acme/bound").closest("label")!.querySelector<HTMLButtonElement>('[role="checkbox"]')!.disabled);
  for(const name of ["concurrent","one","two"])fireEvent.click(ui.getByText("acme/"+name));
  fireEvent.click(ui.getByText(/绑定所选仓库/));
  fireEvent.click(await ui.findByText("重试 acme/two"));
  await waitFor(()=>assert.deepEqual(writes,["acme/one","acme/two","acme/two"]));
  await waitFor(()=>assert.ok(!ui.queryByText("重试 acme/two")));
  fireEvent.click(ui.getByText("重试 acme/one"));
  await waitFor(()=>assert.ok(!screen.queryByRole("dialog")));
  assert.deepEqual(writes,["acme/one","acme/two","acme/two","acme/one"]);
  assert.equal(grants[0],grants[3]);
  assert.equal(grants[1],grants[2]);
});

for (const variant of ["disable","enable","edit","delete","reauthorize"] as const) {
  const oauth=variant==="reauthorize";
  const action=oauth?"edit":variant;
  test("connection management previews dependencies and confirms "+variant,async () => {
    const requests:BrokerRequest[]=[];
    const host=repositoryHost(requests,true);
    const request=host.request;
    if(oauth){
      host.githubClientId=async()=>"test-client";
      host.authorizeGitHub=async()=>({code:"new-oauth-code",verifier:"Y".repeat(43)});
    }
    const edits:Array<Record<string,unknown>>=[];
    const active=action!=="enable";
    const updated=1765368000000;
    let tested=0;
    const scopes:string[]=[];
    host.issueRouteGrant=async g=>{scopes.push(g.routeKey);return "grant-"+g.routeKey;};
    host.provisionSecretGrant=async input=>{
      assert.equal(input.purpose,"git_discovery");
      assert.equal(input.secretValue,oauth?"":"private-test-token");
      if(oauth)assert.equal(input.githubOAuth?.code,"new-oauth-code");
      input.onSecretCreated?.("new-secret");
      return {secretId:"new-secret",grantId:"new-grant"};
    };
    host.request=async input=>{
      if(input.path.includes("/git-connections/impact?")){
        return jsonResponse({active,updated_at_ms:updated,revision:digest("a"),fingerprint:digest("b"),
          bindings:[{id:"repo-one",path:"org/one",revision:digest("c")},{id:"repo-two",path:"org/two",revision:digest("d")}],
          environments:[{id:"env-a",name:"Team workspace"}]});
      }
      if(input.path.endsWith("/git-repositories/sync")||input.path.endsWith("/git-repositories/discover")){
        tested++;
        if(oauth)return jsonResponse({},422);
        return jsonResponse({items:[],more:false});
      }
      if(input.path.endsWith("/git-connections/change")){
        const body=JSON.parse(String(input.init?.body));
        assert.ok(!String(input.init?.body).includes("private-test-token"));
        edits.push(body);
        return jsonResponse({action,connection_id:body.connection_id});
      }
      if(!active && input.path.includes("git-connections?")){
        const data=await (await request(input)).json();
        data.items[0].active=false;
        return jsonResponse(data);
      }
      return request(input);
    };
    render(<RepositoryManagementPage host={host}/>);
  fireEvent.click(screen.getByRole("tab", { name: "Connections" }));
    fireEvent.click(await screen.findByRole("button",{name:"Manage connection"}));
    const dialog=within(await screen.findByRole("dialog"));
    await dialog.findByText(/Team workspace/);
    assert.ok(dialog.getByText(/org\/one/));
    assert.ok(dialog.getByText(/org\/two/));
    if(oauth){
      assert.equal((await dialog.findByRole("link")).getAttribute("href"),"https://github.com/settings/connections/applications/test-client");
      fireEvent.click(dialog.getByText("Test connection"));
      await dialog.findByRole("alert");
    }
    if(action==="disable"){
      fireEvent.click(dialog.getByText("Test connection"));
      await dialog.findByText(/Authenticated and read/);
      assert.equal(tested,1);
    }
    const label=action.charAt(0).toUpperCase()+action.slice(1)+" connection";
    fireEvent.click(dialog.getByRole("button",{name:label}));
    assert.equal(edits.length,0);
    if(action==="edit"){
      if (oauth) {
        const tab = await dialog.findByRole("tab", { name: "GitHub OAuth" });
        fireEvent.click(tab);
        assert.equal(tab.getAttribute("aria-selected"), "true");
        assert.equal(dialog.queryByLabelText(/New access token/), null);
      }
      else fireEvent.change(dialog.getByLabelText("New access token"),{target:{value:"private-test-token"}});
    }
    fireEvent.click(dialog.getByRole("button",{name:action==="delete"?label:"Confirm changes"}));
    await waitFor(()=>assert.ok(!screen.queryByRole("dialog")));
    assert.equal(edits.length,1);
    assert.equal(edits[0]?.action,action);
    assert.equal(edits[0]?.fingerprint,digest("b"));
    if(action==="edit"){
      assert.equal(tested,1);
      assert.deepEqual(scopes,["repo-one","repo-two"]);
      assert.deepEqual(edits[0]?.grants,[{id:"repo-one",grant_id:"grant-repo-one"},{id:"repo-two",grant_id:"grant-repo-two"}]);
    }
  });
}

test("GitHub authorization can be cancelled then retried without sending a code to Control",async()=>{
  const requests:BrokerRequest[]=[];
  const host=repositoryHost(requests,true);
  host.githubClientId=async()=>"example";
  let attempts=0;
  host.authorizeGitHub=async()=>{
    if(++attempts===1)throw new Error("cancelled");
    return {code:"example-code",verifier:"K".repeat(43)};
  };
  host.provisionSecretGrant=async input=>{
    assert.equal(input.githubOAuth?.code,"example-code");
    assert.equal(input.secretValue,"");
    return {secretId:"managed-secret",grantId:"managed-grant"};
  };
  render(<RepositoryManagementPage host={host}/>);
  fireEvent.click(screen.getByRole("tab", { name: "Connections" }));
  fireEvent.click(await screen.findByRole("button",{name:"New connection"}));
  const dialog=within(await screen.findByRole("dialog"));
  fireEvent.change(dialog.getByLabelText("Connection ID"),{target:{value:"connection-b"}});
  fireEvent.click(await dialog.findByLabelText(/Use GitHub OAuth/));
  const submit=dialog.getByRole("button",{name:"Create connection"});
  fireEvent.click(submit);
  await dialog.findByText(/GitHub sign-in cancelled/);
  assert.ok(!requests.some(r=>r.init?.method==="POST"));
  fireEvent.click(submit);
  await waitFor(()=>assert.ok(!screen.queryByRole("dialog")));
  assert.equal(attempts,2);
  assert.ok(!JSON.stringify(requests).includes("example-code"));
  assert.ok(JSON.stringify(requests).includes("managed-secret"));
});
