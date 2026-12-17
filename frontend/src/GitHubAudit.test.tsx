import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import {render,fireEvent} from "@testing-library/react";
import type {PraxisControlHost} from "./contracts";
import {GitHubAudit} from "./GitHubAudit";
import {githubAudit} from "./project-client";

test("history navigates a stable cursor and queries by PR or task",async()=>{
  const paths:string[]=[];
  const host:PraxisControlHost={
    locale:"en-US", hasCapability:()=>true,
    request:async({path})=>{
      paths.push(path);
      const older=path.includes("before=9");
      const task=path.includes("task=task-42");
      return Response.json({Tenant:"t",Repository:7,Next:older?0:9,Entries:[
        {Sequence:older?8:9,ID:older?"a":"b",Actor:older?"bob":"admin",At:"2026-01-01T00:00:00Z",Task:"task-42",Kind:"merged",OTPVerified:!older,CheckID:55,CheckState:"success",Pull:task?2:12,MergeSHA:"a".repeat(40)}
      ]});
    },
  };
  const ui=render(<GitHubAudit host={host} id={7} name="org/repo" labels={{merged:"Merged"}}/>);
  assert.equal((await ui.findByText("PR #12")).getAttribute("href"),"https://github.com/org/repo/pull/12");
  assert.equal(ui.getByText("Praxis / Approval · Check passed").getAttribute("href"),"https://github.com/org/repo/runs/55");
  assert.ok(ui.getByText("OTP verified"));
  fireEvent.click(ui.getByText("Next"));
  await ui.findByText("Merged · bob");
  assert.equal(ui.queryByText("OTP verified"),null);
  assert.ok(paths.at(-1)?.endsWith("repository_id=7&before=9"));
  const input=ui.getByLabelText("Task ID or PR number");
  fireEvent.change(input,{target:{value:"#12"}});
  fireEvent.click(ui.getByText("Search"));
  await ui.findByText("Merged · admin");
  assert.ok(paths.at(-1)?.endsWith("repository_id=7&pull=12"));
  fireEvent.change(input,{target:{value:"task-42"}});
  fireEvent.click(ui.getByText("Search"));
  await ui.findByText("PR #2");
  assert.ok(paths.at(-1)?.endsWith("repository_id=7&task=task-42"));
  ui.unmount();
});

test("rejects crossed repositories, unordered events and looping audit cursors",async()=>{
  for (const response of [
    {Repository:9,Entries:[],Next:0},
    {Repository:7,Entries:[{Sequence:6},{Sequence:7}],Next:0},
    {Repository:7,Entries:[{Sequence:10}],Next:10},
    {Repository:7,Entries:[{Sequence:8}],Next:9},
  ]){
    const host:PraxisControlHost={locale:"en-US",hasCapability:()=>true,request:async()=>Response.json(response)};
    await assert.rejects(githubAudit(host,7,"",10,new AbortController().signal));
  }
});
