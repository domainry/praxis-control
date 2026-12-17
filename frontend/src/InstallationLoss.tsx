import React from "react";
import type { PraxisControlHost } from "./contracts";
import type { InstallationIncident } from "./project-client";

export function InstallationLoss({item,host,name}:{item:InstallationIncident;host:PraxisControlHost;name:string}) {
  const t=(zh:string,en:string,ja:string)=>host.locale==="zh-CN"?zh:host.locale==="ja-JP"?ja:en;
  const labels={
    deleted:t("应用已卸载","App uninstalled","アプリを削除済み"),
    suspend:t("应用已暂停","App suspended","アプリ停止中"),
    removed:t("仓库已移出安装范围","Repository removed","対象リポジトリから除外"),
    selection:t("安装范围待核验","Verify repository selection","対象範囲を要確認"),
  };
  const role={governance:"Governance",merge:"Merge",code:"Code"}[item.Role];
  const owner=encodeURIComponent(name.split("/")[0]);
  const settings="https://github.com/"+(item.Organization?"organizations/"+owner+"/":"")+"settings/installations";
  const url=item.Reason==="deleted"?settings:settings+"/"+encodeURIComponent(item.InstallationID);
  return <span>{role} · {labels[item.Reason]} · <a href={url} target="_blank" rel="noreferrer">
    {t("安装设置","Installation settings","インストール設定")} #{item.InstallationID} ↗
  </a></span>;
}
