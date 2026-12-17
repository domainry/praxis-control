import React from "react";
import type { PraxisControlHost } from "./contracts";

export type PushDetails = {
  Before: string; Branch: string; Created: boolean; Deleted: boolean; Forced: boolean;
};

export function GitHubPush({host, url, push, after}: {
  host: PraxisControlHost; url:string; push:PushDetails; after:string;
}) {
  const t=(zh:string,en:string,ja:string)=>host.locale==="zh-CN"?zh:host.locale==="ja-JP"?ja:en;
  const action=push.Deleted?t("删除分支","Branch deleted","ブランチ削除")
    :push.Created?t("创建分支","Branch created","ブランチ作成")
    :push.Forced?t("强制推送","Force push","強制プッシュ"):t("推送","Push","プッシュ");
  const commit=(sha:string,label:string)=>/^[a-f0-9]{40}$/.test(sha) && !/^0+$/.test(sha)
    ? <a href={url+"/commit/"+sha} target="_blank" rel="noreferrer" title={sha}>{label} · {sha.slice(0,10)}</a> : null;
  return <>
    <span>{action} · {push.Branch}</span>
    {commit(push.Before,t("变更前","Before","変更前"))}
    {commit(after,t("变更后","After","変更後"))}
  </>;
}
