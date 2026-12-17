import React, { useEffect, useRef, useState } from "react";
import type { PraxisControlHost } from "./contracts";
import { githubReadiness, type PullReadiness } from "./project-client";
import { Button } from "./components/ui";

export function GitHubReadiness({host, id, number, head, base, url, canMerge, merge, teamLinks}: {
  host: PraxisControlHost; id:number; number:number; head:string; base:string;
  url:string; canMerge:boolean; merge:React.ReactNode; teamLinks?:React.ReactNode;
}) {
  const t=(zh:string,en:string,ja:string)=>host.locale==="zh-CN"?zh:host.locale==="ja-JP"?ja:en;
  const [data,setData]=useState<PullReadiness>();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const active=useRef<AbortController|null>(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  async function inspect(){
    const controller=new AbortController();
    active.current?.abort();
    active.current=controller;
    setBusy(true);
    setError(false);
    setData(undefined);
    try{
      const status=await githubReadiness(host,id,number,controller.signal);
      if(!controller.signal.aborted) setData(status);
    }catch{
      if(!controller.signal.aborted) setError(true);
    }finally{
      if(!controller.signal.aborted) setBusy(false);
    }
  }
  const issues:string[]=[];
  if(data){
    if(data.Head!==head || data.Base!==base) issues.push(t("提交或基线已变化，请刷新仓库","Head or base changed. Refresh the repository.","変更があります。再読み込みしてください"));
    if(!data.Independent) issues.push(t("需要独立操作人","An independent operator is required","独立した担当者が必要です"));
    if(!data.Mergeable) issues.push(t("请检查冲突、基线或 GitHub 计算状态","Check conflicts, base or pending GitHub calculation","競合やベースの状態を確認してください"));
    if(data.ChangesRequested) issues.push(t("仍有修改请求","Changes requested","変更依頼あり"));
    if(data.Accepted<data.Required) issues.push(t("有效审批不足","More approvals required","承認不足"));
    if(data.Sensitive){
      if(!data.CanFillBothRoles) issues.push(t("当前无法选出两位独立审核人，请核对团队和仓库授权","No eligible independent pair. Check team membership and repository grants.","独立した 2 名を選べません。チームと権限を確認してください"));
      if(!data.HasOwner) issues.push(t("缺少负责人审批","Owner approval required","責任者の承認が必要です"));
      if(!data.HasSecurity) issues.push(t("缺少安全审核人审批","Security approval required","セキュリティ承認が必要です"));
      if(data.HasOwner && data.HasSecurity && !data.IndependentRoles) issues.push(t("负责人和安全审核人必须是两个人","Owner and security votes must be from different people","責任者とセキュリティ担当者は別人が必要です"));
    }
    if(!data.ChecksVerified) issues.push(t("无法核验 CI","CI could not be verified","CI を確認できません"));
    else if(data.FailedChecks?.length) issues.push(t("未通过或缺失的检查","Missing or failed checks","未完了のチェック")+" · "+data.FailedChecks.join(", "));
  }
  return <div className="pc-pr-readiness">
    <Button variant="ghost" disabled={busy} onClick={inspect}>
      {busy?t("核验中…","Checking…","確認中…"):t("检查合并条件","Check merge requirements","マージ条件を確認")}
    </Button>
    {error && <span role="alert">{t("无法核验，请检查 PR 状态、目标分支、保护文件和权限。","Check the PR state, base branch, protected files and permissions.","PR、対象ブランチ、保護ファイルと権限を確認してください。")}</span>}
    {data && <span role="status">
      {data.Sensitive && <strong>{t("敏感变更","Sensitive changes","重要な変更")} · </strong>}
      {t("有效审批","Verified reviews","有効な承認")} {data.Accepted}/{data.Required}
      {issues.length ? " · "+issues.join(" · ") : t(" · 预检通过，合并时重新核验"," · Preflight passed. Rechecked at merge."," · 事前確認済み。マージ時に再確認します")}
    </span>}
    {data?.Sensitive && <small>{t("符合条件的负责人","Eligible owners","対象責任者")} {data.OwnerCandidates} · {t("安全审核人","Security reviewers","セキュリティ担当者")} {data.SecurityCandidates}</small>}
    {(data?.Sensitive || error) && teamLinks}
    {data && <details className="pc-changes">
      <summary>{t("变更文件","Changed files","変更ファイル")} · {data.ChangedFiles}</summary>
      {data.Files.map(f=><div key={f.Filename}>
        {f.Sensitive && <strong>{t("敏感","Sensitive","重要")} · </strong>}
        <code><bdi>{f.Previous && f.Previous+" → "}{f.Filename}</bdi></code> · {f.Status}
      </div>)}
      {data.ChangedFiles>data.Files.length && <small>{t("仅展示前 20 项，敏感文件优先","First 20 shown, sensitive files first","重要なファイルを優先して 20 件表示")}</small>}
      <a href={url+"/files"} target="_blank" rel="noreferrer">{t("查看完整差异","Full diff","差分を表示")}</a>
    </details>}
    {(data || error) && <>
      <a href={url} target="_blank" rel="noreferrer">{t("查看审查","Reviews","レビュー")}</a>
      <a href={url+"/checks"} target="_blank" rel="noreferrer">{t("查看检查","Checks","チェック")}</a>
    </>}
    {data && canMerge && !issues.length && merge}
  </div>
}
