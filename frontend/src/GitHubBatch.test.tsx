import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import {render, fireEvent, waitFor} from "@testing-library/react";
import {GitHubBatch} from "./GitHubBatch";
import type {PraxisControlHost} from "./contracts";

test("mixed rollout skips blocked repositories and retries only the uncertain submission",async()=>{
  const rows=Array.from({length:9},(_,i)=>({
    ID:i+1,Template:i===8?"release":"standard",FullName:"org/r"+(i+1),
    Status:"configured",Frozen:false,Inventory:{},
  }));
  const reads:number[]=[];
  const writes:{id:number;key:string|null;body:string}[]=[];
  const host:PraxisControlHost={
    locale:"en-US",hasCapability:()=>true,
    request:async({path,init})=>{
      if(init?.method==="POST"){
        const cmd=JSON.parse(String(init.body));
        const id=Number(cmd.repository_id);
        assert.ok(path.endsWith("/github/changes"));
        assert.equal(cmd.subject,"fingerprint"+id);
        assert.equal(cmd.action,"rules");
        assert.equal(cmd.revision,"1-"+id);
        writes.push({id,key:new Headers(init.headers).get("Idempotency-Key"),body:String(init.body)});
        if(id===2 && writes.length===2) throw new Error("timeout");
        return Response.json({Kind:"request"});
      }
      const id=Number(path.split("=")[1]);
      reads.push(id);
      return Response.json([{...rows[id-1],Status:"inventory",CanManage:id!==6,Frozen:id===5,
        Template:id===8?"changed":"standard",
        State:{Revision:"1-"+id,Tickets:id===7?{x:{State:"pending",Request:{Evidence:{Kind:"policy"}}}}:{}},
        Plan:{Current:id===3,Conflict:id===4,Fingerprint:"fingerprint"+id,Sets:[],Missing:["Praxis / Updates"]}}]);
    },
  };
  const ui=render(<GitHubBatch host={host} rows={rows.map(r=>({...r,Template:r.ID===9?"z-other":r.Template}))} open={()=>{}}/>);
  fireEvent.click(ui.getByRole("checkbox",{name:/Select all/}));
  fireEvent.click(ui.getByText("Preview changes"));
  await ui.findByText("Changed. Preview again.");
  assert.deepEqual(reads,[1,2,3,4,5,6,7,8]);
  assert.equal(writes.length,0);
  for(const status of ["Already applied","Already pending","Protection verification failed","Frozen","Insufficient permissions or plan"]) assert.ok(ui.getByText(status));
  fireEvent.change(ui.getByPlaceholderText("Reason"),{target:{value:"Deploy standard rules"}});
  fireEvent.click(ui.getByText("Submit requests · 2"));
  const retry=await ui.findByText("Retry unconfirmed · 1");
  assert.deepEqual(writes.map(w=>w.id),[1,2]);
  fireEvent.click(retry);
  await waitFor(()=>assert.equal(ui.getAllByText("Submitted for two approvals").length,2));
  assert.deepEqual(writes.map(w=>w.id),[1,2,2]);
  assert.ok(writes[1].key);
  assert.notEqual(writes[1].key,writes[0].key);
  assert.deepEqual(writes[1],writes[2]);
  ui.unmount();
});
