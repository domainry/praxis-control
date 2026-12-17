import React, { useState } from "react";
import { Input, Select, SelectOption } from "./components/ui";

export function GitHubSetup({locale}:{locale:string}) {
  const t=(zh:string,en:string,ja:string)=>locale==="zh-CN"?zh:locale==="ja-JP"?ja:en;
  const [org,setOrg]=useState("");
  const [mode,setMode]=useState("read");
  const [site,setSite]=useState(()=>/^https?:$/.test(window.location.protocol)?window.location.origin:"");
  const validOrg=!org || /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(org) && !org.includes("--");
  let root="";
  try {
    const u=new URL(site);
    if ((u.protocol==="https:" || (u.protocol==="http:" && ["localhost","127.0.0.1"].includes(u.hostname))) &&
      !u.username && !u.password && u.pathname==="/" && !u.search && !u.hash) root=u.origin+"/";
  } catch { /* Incomplete input. */ }
  const base="https://github.com/"+(org?"organizations/"+org+"/":"")+"settings/";
  const live=root.startsWith("https://");
  const register=(role:string,permissions:Record<string,string>)=>{
    const q=new URLSearchParams({url:root,public:"false",webhook_active:"false",...permissions});
    if(role==="Code") q.set("callback_urls[]",root);
    if(live){
      q.set("webhook_active","true");
      q.set("webhook_url",root+"api/github/v1/webhook");
      for(const event of role==="Code"?[]:role==="Merge"?["push"]:["repository","member","repository_ruleset","pull_request","pull_request_review",...(org?["team"]:[])])
        q.append("events[]",event);
    }
    return <li><a href={base+"apps/new?"+q} target="_blank" rel="noreferrer">{role} ↗</a>
      <small>{Object.entries(permissions).map(([key,value])=>key+" · "+value).join(" / ")}</small></li>
  };
  return <div className="pc-setup">
    <strong>{t("1. 选择安装范围","1. Choose installation scope","1. インストール先")}</strong>
    <div>
      <label>{t("组织名（个人账号留空）","Organization (blank for personal)","組織名（個人は空欄）")}
        <Input value={org} onChange={e=>setOrg(e.target.value.trim())} placeholder="acme" /></label>
      <label>{t("控制台根地址","Console origin","コンソール URL")}
        <Input value={site} onChange={e=>setSite(e.target.value.trim())} placeholder="https://praxis.example.com" /></label>
      <label>{t("治理权限","Governance permissions","管理権限")}
        <Select value={mode} onChange={e=>setMode(e.target.value)}>
          <SelectOption value="read">{t("只读盘点","Read-only inventory","読み取り専用")}</SelectOption>
          <SelectOption value="write">{t("管理权限与规则","Manage access and rules","権限とルールの管理")}</SelectOption>
        </Select></label>
    </div>
    {!validOrg || !root ? <span role="alert">{t("请核对组织名和 HTTPS 根地址，本地开发可用 localhost 或 127.0.0.1。","Check the organization and HTTPS origin. Localhost and 127.0.0.1 allow HTTP.","組織名と HTTPS URL を確認してください。ローカル開発は HTTP も利用可能です。")}</span> : <>
      <strong>{t("2. 分别注册 GitHub App","2. Register separate GitHub Apps","2. GitHub App を個別に登録")}</strong>
      <small>{t("链接会预填权限。只读盘点仅需 Governance。启用发布与合并前请另外安装 Code 和 Merge。","Links prefill permissions. Inventory only needs Governance. Install Code and Merge before enabling publication and merging.","権限を事前入力します。棚卸しには Governance のみ必要です。公開とマージには Code と Merge も導入してください。")}</small>
      <ul>
        {register("Governance",{administration:mode,pull_requests:"read",...(org?{members:"read"}:{})})}
        {mode==="write" && register("Code",{contents:"write",pull_requests:"write"})}
        {mode==="write" && register("Merge",{checks:"write",contents:"write",pull_requests:"read"})}
      </ul>
      <small>{live?t("为每个接收事件的应用设置独立 Webhook 密钥，并在服务端分别保管。","Set a separate webhook secret for each subscribed app and store each secret on the server.","アプリごとに個別の Webhook シークレットを設定し、サーバー側で保管してください。"):t("本地地址未启用 Webhook。联调需配置外部 HTTPS 入口。","Webhook disabled for local HTTP. Configure external HTTPS for integration.","ローカル HTTP では Webhook 無効。外部 HTTPS が必要です。")}</small>
      <strong>{t("3. 安装并核验","3. Install and verify","3. インストールと確認")}</strong>
      <span>{t("每个应用仅安装到指定仓库。将 App ID、安装 ID、仓库 ID 和各自的私钥文件路径配置到 Control，重新加载服务后刷新本页。","Install each app only on selected repositories. Configure app, installation and repository IDs and separate key paths in Control. Reload the service and refresh.","対象リポジトリのみに導入し、各 ID と個別の鍵パスを Control に設定してサービスと画面を再読み込みしてください。")}</span>
      <a href={base+"installations"} target="_blank" rel="noreferrer">{t("管理安装范围","Manage installations","インストールを管理")} ↗</a>
    </>}
  </div>
}
