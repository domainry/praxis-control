import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import {render,fireEvent,screen} from "@testing-library/react";
import {GitHubPanel} from "./GitHubPanel";
import type {PraxisControlHost} from "./contracts";

test("link before inventory, confirm verified ID and disconnect without leaking OAuth data",async()=>{
  const bodies:Record<string,string>[]=[];
  let authorizations=0;
  const host:PraxisControlHost={
    locale:"zh-CN",userId:"dev",hasCapability:()=>false,
    authorizeReview: async client=>{
      assert.equal(client,"my-user-app");
      authorizations++;
      return {code:"github-test-code",verifier:"x".repeat(43)};
    },
    request:async({path,init})=>{
      if (path.includes("/inventory")) return Response.json([]);
      assert.ok(path.endsWith("/github/account"));
      const base={ClientID:"my-user-app",ID:"",Login:"",Revision:"0",Active:false};
      if (init?.method!=="POST") return Response.json(base);
      const body=JSON.parse(String(init.body));
      bodies.push(body);
      if (body.assurance==="begin")return Response.json({
        state:"test-challenge",provider:"totp",destination:"Authenticator",expires_at:new Date(Date.now()+60000).toISOString(),
        ...(body.action==="link"?{github_id:"1234",github_login:"my-account"}:{}),
      });
      return Response.json({...base,ID:"1234",Login:"my-account",Active:body.action==="link",Revision:body.action==="link"?"1":"2"});
    },
  };
  render(<GitHubPanel host={host} attempt={0}/>);
  for (const [start,confirm] of [["关联 GitHub 账号","确认关联"],["解除关联","确认解除"]] as const){
    fireEvent.click(await screen.findByRole("button",{name:start}));
    const field=await screen.findByLabelText("账号验证码");
    assert.equal(screen.getByRole("link",{name:/@my-account/}).getAttribute("href"),"https://github.com/my-account");
    assert.ok((screen.getByRole("button",{name:confirm}) as HTMLButtonElement).disabled);
    fireEvent.change(field,{target:{value:"123456"}});
    fireEvent.click(screen.getByRole("button",{name:confirm}));
  }
  await screen.findByRole("button",{name:"关联 GitHub 账号"});
  assert.equal(authorizations,1);
  assert.equal(bodies.length,4);
  assert.equal(bodies[0]?.github_code,"github-test-code");
  assert.equal(bodies[1]?.github_id,"1234");
  assert.equal(bodies[2]?.revision,"1");
  assert.equal(bodies[3]?.action,"unlink");
  assert.ok(bodies.slice(1).every(b=>!("github_code" in b)&&!("github_verifier" in b)));
});
