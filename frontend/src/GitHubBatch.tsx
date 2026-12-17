import { ProtectionIssues, ProtectionSummary } from "./GitHubProtection";
import React, {useEffect, useRef, useState} from "react";
import type { PraxisControlHost } from "./contracts";
import {Button, Checkbox, Input, Select, SelectOption} from "./components/ui";
import type {RepoSummary} from "./GitHubPanel";
import {ApiFailure, createRepositoryIdempotencyKey, githubChange, githubInventory} from "./project-client";

type Status = "ready" | "submitted" | "pending" | "current" | "conflict" | "frozen" | "denied" | "failed" | "unknown" | "stale";
type Item = {status:Status; repo?:RepoSummary; key?:string; reason?:string};

function preview(repo:RepoSummary | undefined, expected:RepoSummary):Item {
  if(!repo || repo.Template!==expected.Template || repo.FullName!==expected.FullName) return {status:"stale"};
  if(repo.Frozen) return {status:"frozen"};
  if(repo.Status==="forbidden" || (repo.Status==="inventory" && !repo.CanManage)) return {status:"denied"};
  if(repo.Status!=="inventory" || !repo.State?.Revision || !repo.Plan?.Fingerprint) return {status:"failed"};
  if(repo.Plan.Conflict) return {status:"conflict",repo};
  if(repo.Plan.Current) return {status:"current",repo};
  if(Object.values(repo.State.Tickets).some(t=>t.State==="pending" && t.Request.Evidence.Kind==="policy")) return {status:"pending",repo};
  return {status:"ready",repo,key:createRepositoryIdempotencyKey("connection")};
}

export function GitHubBatch({host,rows,open}:{
  host:PraxisControlHost; rows:RepoSummary[]; open:(id:number)=>void;
}){
  const t=(zh:string,en:string,ja:string)=>host.locale==="zh-CN"?zh:host.locale==="ja-JP"?ja:en;
  const templates=Array.from(new Set(rows.flatMap(r=>r.Template?[r.Template]:[]))).sort();
  const [template,setTemplate]=useState(templates[0]);
  const [chosen,setChosen]=useState<number[]>([]);
  const [results,setResults]=useState<Record<number,Item>>({});
  const [reason,setReason]=useState("");
  const [busy,setBusy]=useState(false);
  const active=useRef<AbortController|null>(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  const candidates=rows.filter(row=>row.Template===template);
  const selected=candidates.filter(row=>chosen.includes(row.ID));
  const count=(status:Status)=>selected.filter(row=>results[row.ID]?.status===status).length;
  const labels:Record<Status,string>={
    ready:t("可申请","Ready","申請可能"),
    submitted:t("已提交，等待双人审批","Submitted for two approvals","承認待ち（2 名）"),
    pending:t("已有待审批申请","Already pending","申請済み"),
    current:t("已生效","Already applied","適用済み"),
    conflict:t("保护核验未通过","Protection verification failed","保護の確認に失敗"),
    frozen:t("已冻结","Frozen","凍結中"),
    denied:t("权限或套餐不支持","Insufficient permissions or plan","権限またはプラン不足"),
    failed:t("核验失败，请重新预览","Verification failed. Preview again.","確認に失敗しました"),
    unknown:t("提交结果未确认","Submission unconfirmed","結果未確認"),
    stale:t("配置已变更，请重新预览","Changed. Preview again.","再確認が必要です"),
  };
  async function run(mode:"preview"|"submit"|"retry"){
    if(active.current) return;
    const controller=new AbortController();
    active.current=controller;
    setBusy(true);
    try{
      for(const row of selected){
        if(controller.signal.aborted) break;
        const prior=results[row.ID];
        let result:Item;
        if(mode==="preview"){
          try{
            const list=await githubInventory(host,controller.signal,row.ID);
            result=preview(list.find(r=>r.ID===row.ID),row);
          }catch{result={status:"failed"}}
        }else{
          if(prior?.status!==(mode==="submit"?"ready":"unknown") || !prior.key || !prior.repo?.State || !prior.repo.Plan) continue;
          const why=prior.reason ?? reason.trim();
          if(!why) continue;
          result={...prior,reason:why,status:"unknown"};
          try{
            const kind=await githubChange(host,row.ID,prior.repo.State.Revision,"rules",prior.repo.Plan.Fingerprint,why,prior.key);
            if(kind==="request") result.status="submitted";
          }catch(err){
            if(err instanceof ApiFailure && err.status===409) result.status="stale";
            if(err instanceof ApiFailure && err.status===403) result.status="denied";
          }
        }
        if(!controller.signal.aborted) setResults(old=>({...old,[row.ID]:result}));
      }
    }finally{
      if(!controller.signal.aborted){active.current=null;setBusy(false)}
    }
  }
  return <section className="pc-batch">
    <header>
      <strong>{t("批量申请分支保护","Batch protection requests","保護ルールの一括申請")}</strong>
      <Select aria-label={t("保护模板","Protection template","保護テンプレート")} value={template} disabled={busy}
        onChange={e=>{setTemplate(e.target.value);setChosen([]);setResults({});setReason("")}}>
        {templates.map(key=><SelectOption value={key} key={key}>{key}</SelectOption>)}
      </Select>
    </header>
    <p>{t("仅列出分配了此模板的仓库。仅创建缺失规则，每个仓库由两位管理员独立审批。","Only assigned repositories are shown. Missing rules require two independent approvals per repository.","割り当て済みのリポジトリのみ表示します。不足ルールの作成には各 2 名の承認が必要です。")}</p>
    <header>
      <label><Checkbox disabled={busy} checked={selected.length===candidates.length && !!selected.length}
        onCheckedChange={checked=>{setChosen(checked?candidates.map(r=>r.ID):[]);setResults({})}}/>
        {t("全选","Select all","すべて選択")} · {selected.length}/{candidates.length}</label>
      <Button disabled={busy || !selected.length} onClick={()=>void run("preview")}>{t("预览变更","Preview changes","変更を確認")}</Button>
    </header>
    {candidates.map(row=>{
      const item=results[row.ID],plan=item?.repo?.Plan;
      return <article key={row.ID}>
        <header>
          <label><Checkbox aria-label={row.FullName} disabled={busy} checked={chosen.includes(row.ID)} onCheckedChange={checked=>{
            setChosen(old=>checked?[...old,row.ID]:old.filter(v=>v!==row.ID));
            setResults(old=>{const next={...old};delete next[row.ID];return next});
          }}/>{row.FullName}</label>
          {item && <span>{labels[item.status]}</span>}
          <Button variant="ghost" disabled={busy} onClick={()=>open(row.ID)}>{t("查看审批","Approvals","承認")}</Button>
        </header>
        {plan && <details>
          <summary>{plan.Conflicts?.join(", ") || plan.Missing?.join(", ") || t("目标规则","Target rules","対象ルール")}
            {" · "}{t("未关闭 PR","Open PRs","未完了 PR")} {item.repo?.Pulls?.length ?? "—"}
            {" · "}{t("成员","Members","メンバー")} {item.repo?.Inventory.People?.length ?? "—"}</summary>
          <ProtectionIssues plan={plan} locale={host.locale} />
          <ProtectionSummary policy={plan.Protection} locale={host.locale}/>
          <details><summary>{t("查看规则 JSON","Rule JSON","ルール JSON")}</summary><pre>{JSON.stringify(plan.Sets,null,2)}</pre></details>
        </details>}
      </article>
    })}
    <footer>
      {count("ready")>0 && <form onSubmit={e=>{e.preventDefault();void run("submit")}}>
        <Input required maxLength={160} placeholder={t("申请原因","Reason","申請理由")} value={reason} disabled={busy} onChange={e=>setReason(e.target.value)}/>
        <Button variant="primary" type="submit" disabled={busy || !reason.trim()}>{t("提交申请","Submit requests","申請する")} · {count("ready")}</Button>
      </form>}
      {count("unknown")>0 && <Button disabled={busy} onClick={()=>void run("retry")}>{t("重试未确认项","Retry unconfirmed","未確認項目を再試行")} · {count("unknown")}</Button>}
      {busy && <small role="status">{t("正在逐仓处理…","Processing repositories…","処理中…")}</small>}
    </footer>
  </section>
}
