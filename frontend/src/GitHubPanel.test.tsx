import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { GitHubPanel } from "./GitHubPanel";
import type { PraxisControlHost } from "./contracts";

test("blocked rules retain access and PRs without suggesting enforcement", async () => {
  const requests: string[] = [];
  const host: PraxisControlHost = {
    locale: "zh-CN",
    hasCapability: () => true,
    request: async ({ path }) => {
      requests.push(path);
      return Response.json([
        {
          ID: 7,
          FullName: "acme/private",
          Status: path.includes("?") ? "forbidden" : "configured",
          Inventory: { People: [{ ID: 1, Login: "dev", role_name: "write" }] },
          Pulls: [
            {
              Number: 3,
              Title: "patch",
              Head: { SHA: "abc1234" },
              Base: { Ref: "main" },
              User: { Login: "alice" },
            },
          ],
        },
      ]);
    },
  };
  render(<GitHubPanel host={host} attempt={0} />);
  assert.match((await screen.findByRole("alert")).textContent ?? "", /403/);

  assert.equal(
    screen.getByRole("link", { name: "#3 patch" }).getAttribute("href"),
    "https://github.com/acme/private/pull/3",
  );
  fireEvent.click(screen.getByText("访问权限"));
  assert.ok(screen.getByText("dev"));
  assert.deepEqual(requests, [
    "/api/control-management/v1/github/inventory",
    "/api/control-management/v1/github/inventory?repository_id=7",
  ]);
});
test("unconfigured installation points to setup", async () => {
  render(
    <GitHubPanel
      host={{
        locale: "en-US",
        hasCapability: () => true,
        request: async () => Response.json([]),
      }}
      attempt={0}
    />,
  );
  const link = await screen.findByRole("link", { name: /Governance/ });
  const url = new URL(link.getAttribute("href")!);
  assert.equal(url.origin + url.pathname, "https://github.com/settings/apps/new");
  assert.equal(url.searchParams.get("administration"), "read");
  assert.equal(screen.getByRole("link", {name:/Manage installations/}).getAttribute("href"),
    "https://github.com/settings/installations");
});

test("developer requests and withdraws only their own read access", async () => {
  const submitted: string[] = [];
  const host: PraxisControlHost = {
    locale: "zh-CN",
    hasCapability: () => false,
    request: async ({path, init}) => {
      if (init?.method === "POST") {
        assert.equal(path,"/api/control-management/v1/github/access-requests");
        const body = JSON.parse(String(init.body));
        submitted.push(body.action + "/" + body.subject);
        return Response.json({Kind: "request"});
      }
      return Response.json([{
        ID: 42, FullName:"example/project", Inventory:{},
        Status:path.includes("?")?"access":"configured",
        State:{Revision:"1-"+submitted.length,Tickets:{}},
        SelfRead:submitted.length===1 ? {Status:"pending",PendingID:"my-ticket"} : {Status:"available"},
      }]);
    },
  };
  render(<GitHubPanel host={host} attempt={0} />);
  for (const label of ["申请只读 24 小时","撤回申请"]) {
    fireEvent.click(await screen.findByRole("button",{name:label}));
    fireEvent.change(screen.getByPlaceholderText("填写操作原因"),{target:{value:"项目排查"}});
    fireEvent.click(screen.getByRole("button",{name:"确认"}));
  }
  await screen.findByRole("button",{name:"申请只读 24 小时"});
  assert.deepEqual(submitted,["request-read/self","cancel-read/my-ticket"]);
  assert.equal(screen.queryByText("待处理 PR"),null);
});

test("administrator can inspect the request reason and revoke temporary access", async () => {
  const reason = "Review deployment fixes";
  const evidence = {Requester:{User:"dev"},Kind:"access",Expires:"2026-12-17T01:00:00Z"};
  const ticket = {ID:"pending-request",State:"pending",Reason:reason, Request:{Login:"dev",Until:"2026-12-18T00:00:00Z",Evidence:evidence}};
  let revoked = false;
  const host: PraxisControlHost = {
    userId:"admin",
    locale:"en-US",
    hasCapability:()=>true,
    request:async({path,init})=>{
      if(init?.method==="POST"){
        const body=JSON.parse(String(init.body));
        assert.equal(path,"/api/control-management/v1/github/changes");
        assert.equal(body.action,"revoke");
        assert.equal(body.subject,"active-ticket");
        revoked=true;
        return Response.json({Kind:"revoked"});
      }
      return Response.json([{ID:9,FullName:"example/test",Status:path.includes("?")?"inventory":"configured", Inventory:{People:[]},State:{Revision:revoked?"1-5":"1-4",Tickets:{pending:ticket,active:{...ticket,ID:"active-ticket",State:revoked?"revoked":"granted"}}}}]);
    },
  };
  const ui=render(<GitHubPanel host={host} attempt={0}/>);
  fireEvent.click(await ui.findByRole("button",{name:"Approvals"}));
  assert.ok(ui.getByText(/Review deployment fixes/));
  fireEvent.click(ui.getByRole("button",{name:"Access"}));
  fireEvent.click(ui.getByRole("button",{name:"Revoke"}));
  fireEvent.change(ui.getByPlaceholderText("Reason"),{target:{value:"Completed"}});
  fireEvent.click(ui.getByRole("button",{name:"Confirm"}));
  await screen.findByText("Workspace read requires existing GitHub access.");
  assert.equal(revoked,true);
});

test("admin setup defaults to a private read-only app and separates team governance, publication and merge",async()=>{
  const host: PraxisControlHost={locale:"zh-CN",hasCapability:()=>true,request:async()=>Response.json([])};
  render(<GitHubPanel host={host} attempt={0}/>);
  await screen.findByText("尚未接入 GitHub App");
  const link=(role:string)=>new URL(screen.getByRole("link",{name:new RegExp(role)}).getAttribute("href")!);
  const first=link("Governance");
  assert.equal(first.pathname,"/settings/apps/new");
  assert.equal(first.searchParams.get("public"),"false");
  assert.equal(first.searchParams.get("administration"),"read");
  assert.equal(first.searchParams.get("webhook_url"),"https://console.example.com/api/github/v1/webhook");
  assert.equal(first.searchParams.has("members"),false);
  assert.equal(screen.queryByRole("link",{name:/Merge/}),null);
  const org=screen.getByPlaceholderText("acme");
  fireEvent.change(org,{target:{value:"../foo"}});
  assert.equal(screen.queryAllByRole("link").length,0);
  fireEvent.change(org,{target:{value:"acme"}});
  fireEvent.keyDown(screen.getByRole("combobox"),{key:"ArrowDown"});
  fireEvent.click(await screen.findByRole("option",{name:"管理权限与规则"}));
  const admin=link("Governance");
  assert.equal(admin.pathname,"/organizations/acme/settings/apps/new");
  assert.equal(admin.searchParams.get("administration"),"write");
  assert.equal(admin.searchParams.get("members"),"read");
  assert.equal(admin.searchParams.has("contents"),false);
  assert.equal(link("Code").searchParams.get("callback_urls[]"),"https://console.example.com/");
  assert.equal(link("Code").searchParams.has("checks"),false);
  assert.equal(link("Merge").searchParams.get("checks"),"write");
  assert.deepEqual(link("Code").searchParams.getAll("events[]"),[]);
  assert.equal(link("Code").searchParams.get("webhook_url"),first.searchParams.get("webhook_url"));
  assert.deepEqual(link("Merge").searchParams.getAll("events[]"),["push"]);
  assert.equal(link("Merge").searchParams.get("webhook_url"),first.searchParams.get("webhook_url"));
  assert.ok(!admin.searchParams.getAll("events[]").includes("push"));
  const site=screen.getByPlaceholderText("https://praxis.example.com");
  fireEvent.change(site,{target:{value:"https://user:password@foo.com/"}});
  assert.equal(screen.queryAllByRole("link").length,0);
  fireEvent.change(site,{target:{value:"http://127.0.0.1:31800/"}});
  assert.equal(link("Governance").searchParams.has("webhook_url"),false);
  assert.equal(link("Merge").searchParams.has("webhook_url"),false);
  assert.equal(link("Code").searchParams.get("callback_urls[]"),"http://127.0.0.1:31800/");
});

test("sources show inherited access, local removal impact and partial results without writes", async()=>{
  const host:PraxisControlHost={locale:"zh-CN",hasCapability:()=>true,request:async({path,init})=>{
    assert.equal(init?.method,"GET");
    if(path.includes("/github/inventory"))return Response.json([{ID:7,FullName:"acme/demo",CanManage:true,Status:path.includes("?")?"inventory":"configured",Inventory:{People:[{ID:4,Login:"dev",role_name:"write"}]}}]);
    assert.equal(path,"/api/control-management/v1/github/sources?repository_id=7&member_id=4");
    return Response.json({Repository:7,Member:4,Login:"dev",Role:"write",User:"u4",Partial:true,Frozen:false,TeamReadUnverified:false,CheckedAt:"2026-12-16T00:00:00Z",
      Sources:[{Kind:"Team",Name:"developers",ID:88,Permission:"push"}],Allowed:["read"],
      Grants:[{Origin:"team",Action:"read",TeamID:88,Until:"2026-12-17T00:00:00Z",ReadWithout:true}]});
  }};
  render(<GitHubPanel host={host} attempt={0}/>);
  fireEvent.click(await screen.findByText("访问权限"));
  fireEvent.click(await screen.findByText("查看权限来源"));
  assert.equal((await screen.findByRole("link",{name:/developers/})).getAttribute("href"),"https://github.com/orgs/acme/teams/developers/members");
  assert.ok(screen.getByText(/来源不完整/));
  assert.ok(screen.getByText(/移除此项后，工作区仍可读取/));
  fireEvent.click(screen.getByText("收起"));
  assert.equal(screen.queryByText(/来源不完整/),null);
});

test("inherited rules link to their organization and hidden exceptions block requests",async()=>{
  const host:PraxisControlHost={locale:"zh-CN",hasCapability:()=>true,request:async({path})=>Response.json([{
    ID:7,FullName:"acme/repo",CanManage:true,Status:path.includes("?")?"inventory":"configured",State:{Revision:"1-0",Tickets:{}},
    Inventory:{Rules:[{id:5,name:"main protections",target:"branch",source:"acme",source_type:"Organization",enforcement:"active"}],
      Effective:[{ruleset_id:5,ruleset_source:"acme",ruleset_source_type:"Organization",type:"deletion"}]},
    Plan:{Conflict:true,Current:false,MergeBlock:"queue",HiddenBypass:["Praxis / Quality"],Fingerprint:"test",Sets:[]},
  }])};
  render(<GitHubPanel host={host} attempt={0}/>);
  fireEvent.click(await screen.findByText("分支保护"));
  assert.equal((await screen.findByRole("link",{name:/main protections/})).getAttribute("href"),"https://github.com/organizations/acme/settings/rules/5");
  assert.ok(screen.getByText(/默认分支已生效.*deletion/));
  assert.ok(screen.getByText(/保留现有队列/));
  assert.ok(screen.getByText(/无法核验例外名单.*Quality/));
  assert.equal(screen.queryByRole("button",{name:/申请.*规则|申请.*保护/}),null);
});

test("approval requires a challenge and locks the intent until the code is submitted", async () => {
  const writes: Array<{key: string | null; body: Record<string, string>}> = [];
  const host: PraxisControlHost = {
    locale: "zh-CN", userId: "approver", hasCapability: () => true,
    request: async ({path, init}) => {
      if (init?.method === "POST") {
        assert.equal(path, "/api/control-management/v1/github/changes");
        const body = JSON.parse(String(init.body));
        writes.push({key: new Headers(init.headers).get("idempotency-key"), body});
        return body.assurance === "begin"
          ? Response.json({provider: "totp", state: "example-challenge", destination: "Authenticator", expires_at: new Date(Date.now()+60000).toISOString()})
          : Response.json({Kind: "approved"});
      }
      return Response.json([{ID: 42, FullName: "acme/project", Status: "inventory", Inventory: {}, CanManage: true,
        State: {Revision: "1-1", Tickets: {sample: {ID: "sample", WorkflowRun:"run",State: "pending", Reason: "test",
          Request: {Login: "dev", Evidence: {Kind: "access", Requester: {User: "owner"}, Expires: new Date().toISOString()}}}}}}]);
    },
  };
  render(<GitHubPanel host={host} attempt={0} />);
  fireEvent.click(await screen.findByRole("button", {name: "审批"}));
  fireEvent.click(await screen.findByRole("button", {name: "验证并执行"}));
  const reason = screen.getByPlaceholderText("填写操作原因") as HTMLInputElement;
  fireEvent.change(reason, {target: {value: "temporary access"}});
  fireEvent.click(screen.getByRole("button", {name: "获取验证码"}));
  const code = await screen.findByLabelText("六位验证码");
  assert.equal(reason.disabled, true);
  assert.equal(writes.length, 1);
  assert.equal(writes[0]?.body.assurance, "begin");
  assert.equal((screen.getByRole("button", {name: "验证并确认"}) as HTMLButtonElement).disabled, true);
  fireEvent.change(code, {target: {value: "123456"}});
  fireEvent.click(screen.getByRole("button", {name: "验证并确认"}));
  assert.equal(writes.length, 2);
  assert.ok(writes[0]?.key);
  assert.deepEqual(writes[1], {key: writes[0].key, body: {...writes[0].body, assurance: "123456",
    challenge_provider: "totp", challenge_state: "example-challenge"}});
});

test("unexpected merge alert links to the exact GitHub PR and commit", async () => {
  const SHA = "f".repeat(40);
  const host: PraxisControlHost = {
    locale: "zh-CN", hasCapability: () => true,
    request: async () => Response.json([{
      ID: 7, FullName: "acme/private", Status: "inventory", Frozen: true, Inventory: {},
      State: { Tickets: {}, Frozen: true, UnexpectedMerge: { Pull: 18, SHA, ActorID: "999" } }
    }])
  };
  render(<GitHubPanel host={host} attempt={0}/>);
  await screen.findByText("仓库已冻结，发现未核实的合并");
  assert.equal(screen.getByText("PR #18").closest("a")?.getAttribute("href"), "https://github.com/acme/private/pull/18");
  assert.equal(screen.getByText("ffffffff").closest("a")?.getAttribute("href"), "https://github.com/acme/private/commit/"+SHA);
  assert.ok(screen.getByText("GitHub ID 999"));
});

test("branch freeze shows the precise comparison and candidate to approve",async()=>{
  const before="a".repeat(40), after="b".repeat(40);
  const host: PraxisControlHost = {
    locale:"zh-CN",hasCapability:()=>true,userId:"reviewer",
    request: async()=>Response.json([{ID:7,FullName:"org/repo",Status:"inventory",Frozen:true,Inventory:{},
      State:{Frozen:true,HeadIncident:{Expected:{Branch:"main",SHA:before},Actual:{Branch:"main",SHA:after}},
      Tickets:{id:{ID:"id",Reason:"check",State:"pending",Request:{Evidence:{Kind:"unfreeze",Branch:"main",Head:after,Requester:{User:"other"},Expires:new Date().toISOString()}}}}}
    }])
  };
  render(<GitHubPanel host={host} attempt={0}/>);
  const compare=await screen.findByText("比较提交");
  assert.equal(compare.closest("a")?.getAttribute("href"),"https://github.com/org/repo/compare/"+before+"..."+after);
  fireEvent.click(screen.getByRole("button",{name:"审批"}));
  assert.equal((await screen.findByText(after)).closest("a")?.getAttribute("href"),"https://github.com/org/repo/commit/"+after);
});

test("a deleted default branch links only to its last real commit",async()=>{
  const Before="d".repeat(40);
  const host: PraxisControlHost = {
    locale:"zh-CN",hasCapability:()=>true,
    request: async()=>Response.json([{ID:7,FullName:"org/repo",Status:"inventory",Frozen:true,Inventory:{},
      State:{Frozen:true,Tickets:{},UnexpectedPush:{ActorID:"42",SHA:"0".repeat(40),Push:{Before,Branch:"main",Deleted:true}}}
    }])
  };
  render(<GitHubPanel host={host} attempt={0}/>);
  const alert=await screen.findByRole("alert");
  assert.match(alert.textContent??"",/删除分支 · main/);
  assert.match(alert.textContent??"",/GitHub ID 42/);
  assert.equal(alert.querySelectorAll("a").length,1);
  assert.equal(alert.querySelector("a")?.getAttribute("href"),"https://github.com/org/repo/commit/"+Before);
});

test("installation alerts retain management links when GitHub inventory is unavailable",async()=>{
  const host: PraxisControlHost = {
    locale:"zh-CN",hasCapability:()=>true,
    request: async()=>Response.json([{ID:7,FullName:"org/repo",Status:"unverified",Frozen:true,Inventory:{},
      State:{Frozen:true,Tickets:{},Installations:{
        code:{Role:"code",Reason:"removed",InstallationID:"455",Organization:true},
        merge:{Role:"merge",Reason:"deleted",InstallationID:"456",Organization:true}
      }}
    }])
  };
  render(<GitHubPanel host={host} attempt={0}/>);
  await screen.findByText("仓库已冻结，请核验应用安装");
  assert.equal(screen.getByText(/安装设置 #455/).getAttribute("href"),"https://github.com/organizations/org/settings/installations/455");
  assert.equal(screen.getByText(/安装设置 #456/).getAttribute("href"),"https://github.com/organizations/org/settings/installations");
});

test("managers can preview and request repair of a known rule",async()=>{
  const host: PraxisControlHost = {
    locale:"zh-CN",hasCapability:()=>true,
    request: async()=>Response.json([{ID:7,FullName:"org/repo",Status:"inventory",CanManage:true,Inventory:{},
      Plan:{Fingerprint:"abc",Current:false,Conflict:true,Repairs:[{ID:42,Name:"Praxis / Quality",Changes:["reviews:1:2","activate"]}]},
      State:{Tickets:{},Revision:"1-8"}
    }])
  };
  render(<GitHubPanel host={host} attempt={0}/>);
  fireEvent.click(await screen.findByText("查看修复方案"));
  assert.equal(screen.getByRole("link",{name:/Quality #42/}).getAttribute("href"),"https://github.com/org/repo/settings/rules/42");
  assert.ok(screen.getByText(/最低审批人数 1 → 2/));
  fireEvent.click(screen.getByRole("button",{name:"申请修复保护规则"}));
  assert.ok(screen.getByRole("button",{name:"确认"}));
});

test("rate limits report a local retry time separately from plan restrictions", async () => {
  const retry = "2027-01-02T10:00:00Z";
  for (const status of ["retry", "plan"]) {
    const host: PraxisControlHost = {
      locale: "zh-CN",
      hasCapability: () => true,
      request: async ({ path }) => Response.json([{
        ID: 7, FullName: "acme/private", Inventory: {},
        Status: path.includes("?") ? status : "configured", RetryAt: retry,
      }]),
    };
    const panel = render(<GitHubPanel host={host} attempt={0} />);
    const alert = await panel.findByText(status === "retry" ? /GitHub 请求已限流/ : /当前 GitHub 套餐/);
    if (status === "retry") assert.equal(alert.querySelector("time")?.dateTime, retry);
    else assert.equal(alert.querySelector("a")?.href, "https://github.com/pricing");
    panel.unmount();
  }
});
