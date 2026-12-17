import React, {useEffect, useState} from "react";
import type {PraxisControlHost} from "./contracts";
import {Button, Input} from "./components/ui";
import {
  githubAccount, beginAccountLink, confirmAccountLink, createRepositoryIdempotencyKey,
  type AccountLink, type AccountConfirmation,
} from "./project-client";

export function GitHubAccount({host, changed}: {host: PraxisControlHost; changed():void}) {
  const t=(zh:string,en:string,ja:string)=>host.locale==="zh-CN"?zh:host.locale==="ja-JP"?ja:en;
  const [account,setAccount]=useState<AccountLink>();
  const [challenge,setChallenge]=useState<{value:AccountConfirmation; key:string}>();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const [otp,setOtp]=useState("");
  const [reload,setReload]=useState(0);
  useEffect(()=>{
    const c=new AbortController();
    setAccount(undefined);
    setError(false);
    githubAccount(host,c.signal).then(result=>{if(!c.signal.aborted)setAccount(result)})
      .catch(()=>{if(!c.signal.aborted)setError(true)});
    return ()=>c.abort();
  },[host,reload]);

  function clear() { setOtp(""); setChallenge(undefined); }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!account || busy) return;
    setError(false);
    setBusy(true);
    try {
      if (!challenge) {
        const key=createRepositoryIdempotencyKey("connection");
        const value=await beginAccountLink(host,account,key);
        setChallenge({key,value});
      } else {
        if (!/^[0-9]{6}$/.test(otp)) return;
        const result=await confirmAccountLink(host,account,challenge.key,challenge.value,otp);
        clear();
        setAccount(result);
        changed();
      }
    } catch {
      clear();
      setError(true);
    } finally {setBusy(false)}
  }
  if (!error && !account?.ClientID && !account?.Active) return null;
  const login=challenge?.value.github_login ?? account?.Login;
  return <div className="pc-gov pc-account">
    <form onSubmit={submit}>
      <span>{t("我的 GitHub 账号","My GitHub account","自分の GitHub アカウント")}</span>
      {login && (account?.Active || challenge) && <a href={"https://github.com/"+login} target="_blank" rel="noreferrer">
        @{login} · ID {challenge?.value.github_id ?? account?.ID} ↗
      </a>}
      {account && !challenge && <>
        <Button disabled={busy} type="submit" variant={account.Active?"ghost":"primary"}>
          {account.Active?t("解除关联","Disconnect","連携解除"):t("关联 GitHub 账号","Link GitHub account","GitHub アカウントを連携")}
        </Button>
        {!account.Active && <small>{t("关联后仍需取得仓库授权。","Repository access requires a separate grant.","連携後もリポジトリの権限が必要です。")}</small>}
      </>}
      {challenge && <>
        <small role="status">{account?.Active
          ? t("解除后停止新的受管访问，GitHub 原有权限不变。","Disconnecting stops new managed access. Native GitHub permissions remain.","新しい管理アクセスは停止します。GitHub 側の権限は残ります。")
          : t("请核对账号，关联后只能重新关联同一 ID。","Check this account. Only the same ID can be linked again.","同じ ID のみ再連携できます。アカウントを確認してください。")} {challenge.value.destination}</small>
        <Input className="pc-input" required autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
          placeholder={t("六位验证码","Six-digit code","6桁の確認コード")} aria-label={t("账号验证码","Account code","アカウント確認コード")}
          value={otp} disabled={busy} onChange={e=>setOtp(e.target.value.replace(/[^0-9]/g,""))}/>
        <Button type="submit" disabled={busy||otp.length!==6}>{account?.Active?t("确认解除","Confirm disconnect","解除を確認"):t("确认关联","Confirm link","連携を確認")}</Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={clear}>{t("取消","Cancel","キャンセル")}</Button>
      </>}
      {error && <span role="alert">
        {t("未能确认关联状态，请核对账号、验证器和成员配置。","Check your account, authenticator and membership settings.","アカウント、認証アプリ、メンバー設定を確認してください。")}
        <a href="#identity/account-security" target="_blank" rel="noreferrer">{t("账号安全","Account security","アカウントセキュリティ")} ↗</a>
        <Button type="button" variant="ghost" disabled={busy} onClick={()=>{setReload(v=>v+1);changed()}}>{t("刷新状态","Refresh status","状態を更新")}</Button>
      </span>}
    </form>
  </div>;
}
