import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import {render,fireEvent} from "@testing-library/react";
import {GitHubReviewTeams} from "./GitHubReviewTeams";
import {GitHubReadiness} from "./GitHubReadiness";
import type {PraxisControlHost} from "./contracts";

test("sensitive pull exposes missing reviewer and check links; only verified current snapshot offers merge",async()=>{
  let status={ChangedFiles:1,Files:[{Filename:"new.ts",Previous:"auth/login.ts",Status:"renamed",Sensitive:true}],Repository:7,Number:42,Head:"head",Base:"base",Required:2,Accepted:1,Sensitive:true,Independent:true,
    OwnerCandidates:1,SecurityCandidates:0,CanFillBothRoles:false,HasOwner:true,HasSecurity:false,IndependentRoles:false,Mergeable:true,ChangesRequested:false,
    ChecksVerified:true,FailedChecks:["ci-test"]};
  const host:PraxisControlHost={locale:"zh-CN",hasCapability:()=>true,request:async({path})=>{
    assert.equal(path,"/api/control-management/v1/github/readiness?repository_id=7&pull=42");
    return Response.json(status);
  }};
  const url="https://github.com/org/test/pull/42";
  const ui=render(<GitHubReadiness host={host} id={7} number={42} head="head" base="base" url={url} canMerge teamLinks={<GitHubReviewTeams locale="zh-CN" repo="org/test" security={{ID:45,Slug:"security"}}/>} merge={<span>merge</span>}/>);
  async function check(){
    fireEvent.click(ui.getByText("检查合并条件"));
    return (await ui.findByRole("status")).textContent ?? "";
  }
  assert.equal(ui.queryByText("merge"),null);
  assert.match(await check(),/缺少安全审核人审批.*ci-test/);
  assert.ok(ui.getByText(/当前无法选出两位独立审核人/));
  assert.equal(ui.getByText("安全审核团队 · @security").getAttribute("href"),"https://github.com/orgs/org/teams/security/members");
  assert.ok(ui.getByText("auth/login.ts → new.ts"));
  assert.equal(ui.getByText("查看完整差异").getAttribute("href"),url+"/files");
  assert.equal(ui.getByText("查看检查").getAttribute("href"),url+"/checks");
  assert.equal(ui.queryByText("merge"),null);
  status={...status,Accepted:2,SecurityCandidates:2,CanFillBothRoles:true,HasSecurity:true,FailedChecks:[]};
  assert.match(await check(),/必须是两个人/);
  assert.equal(ui.queryByText("merge"),null);
  status={...status,IndependentRoles:true};
  assert.match(await check(),/预检通过/);
  assert.ok(ui.getByText("merge"));
  status={...status,Base:"new-base"};
  assert.match(await check(),/基线已变化/);
  assert.equal(ui.queryByText("merge"),null);
  ui.unmount();
});
