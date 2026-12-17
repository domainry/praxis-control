import React, { useEffect, useRef, useState } from "react";
import type { PraxisControlHost } from "./contracts";
import { Button } from "./components/ui";
import { githubSources, type GitHubAccessReport } from "./project-client";

export function GitHubSources({host,repository,repo,member,login,role}:{
  host:PraxisControlHost;repository:number;repo:string;member:number;login:string;role:string;
}){
  const t=(zh:string,en:string,ja:string)=>host.locale==="zh-CN"?zh:host.locale==="ja-JP"?ja:en;
  const [data,setData]=useState<GitHubAccessReport>();
  const [state,setState]=useState("closed");
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  async function inspect(){
    pending.current?.abort();
    setData(undefined);
    if(state==="open"){setState("closed");return}
    const controller=new AbortController();
    pending.current=controller;
    setState("loading");
    try {
      const value=await githubSources(host,repository,member,controller.signal);
      if(value.Login!==login || value.Role!==role) throw new Error("stale collaborator");
      if(!controller.signal.aborted){setData(value);setState("open")}
    }catch{
      if(!controller.signal.aborted)setState("failed");
    }
  }
  const org=encodeURIComponent(repo.split("/")[0]);
  const labels:Record<string,string>={
    config:t("配置清单","Configuration","設定"),ticket:t("审批单","Access ticket","承認申請"),Team:t("团队","Team","チーム"),Organization:t("组织","Organization","組織"),
    Repository:t("仓库","Repository","リポジトリ"),Owner:t("所有者","Owner","所有者"),
    read:t("工作区读取","Workspace read","読み取り"),manage:t("管理","Manage","管理"),
    review:t("审查","Review","レビュー"),merge:t("合并","Merge","マージ"),publish:t("受管发布","Publish","公開")
  };
  return <>
    <Button aria-expanded={!!data} disabled={state==="loading"} onClick={inspect}>
      {data?t("收起","Collapse","閉じる"):state==="loading"?t("核验中…","Checking…","確認中…"):t("查看权限来源","Access sources","権限の付与元")}
    </Button>
    {state==="failed" && <small role="alert">{t("无法核验，请刷新成员列表","Unable to verify. Refresh members.","メンバーを再読み込みしてください")}</small>}
    {data && <div className="pc-sources">
      <strong>GitHub · {data.Role}</strong>
      {data.Partial && <small role="alert">{t("来源不完整，仍可能有组织或其他授权。","Partial results. Other access may remain.","一部の付与元のみ確認済みです。")}</small>}
      {data.Sources?.map(s=><a key={s.Kind+s.ID} target="_blank" rel="noreferrer"
        href={s.Kind==="Team"?"https://github.com/orgs/"+org+"/teams/"+encodeURIComponent(s.Name)+"/members":
          s.Kind==="Organization"?"https://github.com/organizations/"+org+"/settings/member_privileges":"https://github.com/"+repo+"/settings/access"}>
        {labels[s.Kind]} · {s.Name} · {s.RoleName || s.Permission} ↗
      </a>)}
      <strong>Praxis · {data.User || t("未关联","Unlinked","未連携")}</strong>
      {data.TeamReadUnverified && <small role="alert">{t("团队读取权未完全核实","Team read not fully verified","チーム権限の一部は未確認です")}</small>}
      <span>{data.Frozen?t("已冻结","Frozen","凍結中"):data.Allowed?.map(a=>labels[a]).join(" · ") || t("无已核验权限","No verified grants","確認済みの権限なし")}</span>
      {data.Grants?.map((g,i)=><div key={i}>
        <span>{g.Deny?t("拒绝","Deny","拒否"):t("允许","Allow","許可")} · {labels[g.Action]}
          {g.TeamID>0?" · "+labels.Team+" #"+g.TeamID:" · "+labels[g.Origin]}
          {!g.Until.startsWith("0001-") && " · "+new Date(g.Until).toLocaleString(host.locale)}</span>
        {g.Action==="read" && !data.TeamReadUnverified && <small>{g.ReadWithout?
          t("移除此项后，工作区仍可读取","Workspace read remains after removal","削除後も読み取り可能"):
          t("移除此项后，工作区不可读取","No workspace read after removal","削除後は読み取り不可")}</small>}
      </div>)}
      <small>{t("仅模拟移除单项 Praxis 授权，GitHub 权限保持不变。","Preview removes one Praxis grant only. GitHub access stays unchanged.","Praxis 権限のみの削除予測です。GitHub は変更しません。")} · {new Date(data.CheckedAt).toLocaleString(host.locale)}</small>
    </div>}
  </>
}
