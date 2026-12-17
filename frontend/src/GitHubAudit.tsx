import { RuleChanges, ProtectionIssues } from "./GitHubProtection";
import { InstallationLoss } from "./InstallationLoss";
import { GitHubPush } from "./GitHubPush";
import React, { useEffect, useRef, useState } from "react";
import type { PraxisControlHost } from "./contracts";
import { githubAudit, type GitHubAuditPage } from "./project-client";
import { Button, Input } from "./components/ui";

export function GitHubAudit({host, id, name, labels}: {
  host: PraxisControlHost; id: number; name: string; labels: Record<string,string>;
}) {
  const t=(zh:string,en:string,ja:string)=>host.locale==="zh-CN"?zh:host.locale==="ja-JP"?ja:en;
  const [input,setInput]=useState("");
  const [query,setQuery]=useState({filter:"", cursors:[0]});
  const [page,setPage]=useState<GitHubAuditPage>();
  const [error,setError]=useState(false);
  const [busy,setBusy]=useState(false);
  const downloading=useRef<AbortController | null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    setPage(undefined);
    setError(false);
    githubAudit(host,id,query.filter,query.cursors.at(-1)!,controller.signal)
      .then(data=>{if(!controller.signal.aborted) setPage(data)})
      .catch(()=>{if(!controller.signal.aborted) setError(true)});
    return ()=>{controller.abort();downloading.current?.abort()};
  },[host,id,query]);

  async function download(){
    if (!page || busy) return;
    const controller=new AbortController();
    downloading.current=controller;
    setBusy(true);
    setError(false);
    try {
      const first=await githubAudit(host,id,query.filter,0,controller.signal);
      const entries=[...first.Entries];
      let next=first.Next;
      while(next){
        const data=await githubAudit(host,id,query.filter,next,controller.signal);
        if(data.Tenant!==first.Tenant || data.FullName!==first.FullName) throw new Error("scope changed");
        entries.push(...data.Entries);
        next=data.Next;
      }
      if(controller.signal.aborted) return;
      const blob=new Blob([JSON.stringify({Tenant:first.Tenant, Repository:id, FullName:first.FullName, Filter:query.filter, Entries:entries},null,2)],{type:"application/json"});
      const link=document.createElement("a");
      link.href=URL.createObjectURL(blob);
      link.download="praxis-github-audit-"+id+".json";
      try {link.click()} finally {setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
    } catch {
      if(!controller.signal.aborted) setError(true);
    } finally {
      if(!controller.signal.aborted) setBusy(false);
    }
  }

  const url="https://github.com/"+name;
  return <section className="pc-gov-audit">
    <header>
      <strong>{t("仓库审计","Repository audit","リポジトリ監査")}</strong>
      <Button variant="ghost" disabled={busy || !page?.Entries.length} onClick={download}>
        {busy?t("导出中…","Exporting…","出力中…"):t("导出全部匹配记录为 JSON","Export all matches as JSON","一致する全件を JSON 出力")}
      </Button>
    </header>
    <form onSubmit={e=>{e.preventDefault();setQuery({filter:input.trim(),cursors:[0]})}}>
      <Input className="pc-input" aria-label={t("任务 ID 或 PR 编号","Task ID or PR number","タスク ID または PR 番号")}
        placeholder={t("输入任务 ID 或 #123","Task ID or #123","タスク ID または #123")} pattern="#[1-9][0-9]*|[a-zA-Z0-9_\x2d]+" maxLength={100}
        disabled={busy} value={input} onChange={e=>setInput(e.target.value)}/>
      <Button disabled={busy} type="submit">{t("查询","Search","検索")}</Button>
      <Button disabled={busy} type="button" variant="ghost" onClick={()=>{setInput("");setQuery({filter:"",cursors:[0]})}}>{t("重置","Reset","リセット")}</Button>
    </form>
    {error && <p role="alert">{t("未能获取完整审计记录，请重新查询。","Could not retrieve the complete audit history. Retry the search.","全履歴を取得できませんでした。再検索してください。")}</p>}
    {!page && !error && <p role="status">{t("查询中…","Loading…","読み込み中…")}</p>}
    {page && !page.Entries.length && <p>{t("暂无匹配记录","No matching events","一致する記録なし")}</p>}
    {page?.Entries.map(e=><article key={e.ID}>
      <header>
        <strong>{labels[e.Kind] ?? e.Kind} · {e.Actor}</strong>
        <small>{new Date(e.At).toLocaleString(host.locale)} · {e.Sequence}</small>
      </header>
      <div>
        {e.Pull>0 && <a href={url+"/pull/"+e.Pull} target="_blank" rel="noreferrer">PR #{e.Pull}</a>}
        {e.HeadCheck && [e.HeadCheck.Expected,e.HeadCheck.Actual].map((ref,i)=> ref.SHA && <a key={i} href={url+"/commit/"+ref.SHA} target="_blank" rel="noreferrer">
          {i?t("实际","Observed","実際"):t("预期","Expected","想定")} · {ref.Branch} @ {ref.SHA.slice(0,12)}
        </a>)}
        {e.Task && <code>{e.Task}</code>}
        {e.Agent && <span>{e.Agent} · {e.Workspace}</span>}
        {e.Inspection && <>
          <RuleChanges plan={e.Inspection} repo={name} locale={host.locale}/>
          {!e.Inspection.Repairs?.length && <ProtectionIssues plan={e.Inspection} locale={host.locale}/>}
        </>}
        <RuleChanges plan={e} repo={name} locale={host.locale}/>
        {e.CreatedRules?.map(r=><a key={r.ID} target="_blank" rel="noreferrer" href={url+"/settings/rules/"+r.ID}>{r.Name} #{r.ID}</a>)}
        {e.Installation && <InstallationLoss item={e.Installation} host={host} name={name}/>}
        {e.Push && <GitHubPush host={host} url={url} push={e.Push} after={e.Head}/>}
        {!e.Push && e.Head && <code>{e.Head.slice(0,12)}</code>}
        {e.MergeSHA && <a href={url+"/commit/"+e.MergeSHA} target="_blank" rel="noreferrer">{e.MergeSHA.slice(0,12)}</a>}
        {!e.Installation && !e.Push && e.Operation && e.Operation!==e.Kind && <span>{labels[e.Operation] ?? e.Operation}</span>}
        {e.Requester && e.Requester!==e.Actor && <span>{t("发起人","Requested by","申請者")} · {e.Requester}</span>}
        {e.Beneficiary && <span>→ {e.Beneficiary}</span>}
        {!!e.Reviewers?.length && <span>{t("审批人","Reviewers","承認者")} · {e.Reviewers.join(", ")}</span>}
        {([e.OwnerVote,e.SecurityVote]).map((vote,i)=>vote && e.Pull>0 && <a key={i}
          href={url+"/pull/"+e.Pull+"#pullrequestreview-"+vote.ReviewID} target="_blank" rel="noreferrer"
          title={"GitHub ID · "+vote.GitHubID+(vote.TeamID ? " · Team ID · "+vote.TeamID : "")}>
          {i===0?t("负责人","Owner","責任者"):t("安全审核人","Security reviewer","セキュリティ承認者")} · {vote.User}
        </a>)}
        {!!e.CheckID && <a href={url+"/runs/"+e.CheckID} target="_blank" rel="noreferrer">
          Praxis / Approval · {e.CheckState==="withdrawn"?t("已撤销","Withdrawn","取り消し済み"):
            e.CheckState==="success"?t("检查已通过","Check passed","チェック成功"):t("撤销未确认","Withdrawal unconfirmed","取り消し未確認")}
        </a>}
        {e.OTPVerified && <small>{t("已通过二次验证", "OTP verified", "追加認証済み")}</small>}
        {e.AppID>0 && <small>App ID · {e.AppID}</small>}
      </div>
      {e.Reason && <small>{e.Reason}</small>}
    </article>)}
    {page && (query.cursors.length>1 || page.Next>0) && <footer>
      <Button disabled={busy || query.cursors.length===1} onClick={()=>setQuery({...query,cursors:query.cursors.slice(0,-1)})}>{t("上一页","Previous","前へ")}</Button>
      <span>{query.cursors.length}</span>
      <Button disabled={busy || !page.Next} onClick={()=>setQuery({...query,cursors:[...query.cursors,page.Next]})}>{t("下一页","Next","次へ")}</Button>
    </footer>}
  </section>
}
