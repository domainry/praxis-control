import React from "react";

export type Protection = {
  SensitivePaths?:string[] | null;
  Branches?: string[] | null;
  Reviews: number;
  CI: { context: string; integration_id: number }[];
  Signed: boolean;
  Linear: boolean;
};

export function ProtectionSummary({ policy, locale }: {policy?: Protection; locale:string}) {
  if (!policy) return null;
  const t=(zh:string,en:string,ja:string)=>locale==="zh-CN"?zh:locale==="ja-JP"?ja:en;
  const branches=[t("默认分支","Default branch","既定ブランチ"),...(policy.Branches ?? [])];
  const checks=["Praxis / Approval", ...policy.CI.map(c=>c.context+" (App "+c.integration_id+")")];
  return <span className="pc-rule-summary">
    <span>{branches.join(" · ")}</span>
    <span>{t("最低审批人数","Minimum approvals","最低承認数")} · {policy.Reviews} · CODEOWNERS</span>
    {!!policy.SensitivePaths?.length && <span>{t("负责人和安全审核人分别批准","Independent owner and security approvals","責任者とセキュリティ担当者の個別承認")} · {policy.SensitivePaths.join(", ")}</span>}
    <span>{t("必需检查","Required checks","必須チェック")} · {checks.join(" · ")}</span>
    <span>{t("禁止直推、强推和上游同步例外，仅允许 squash 合并","No direct pushes, force pushes or upstream sync exception. Squash only.","直接・強制プッシュと上流同期の例外を禁止。スカッシュのみ")}
      {policy.Signed && " · "+t("签名提交","Signed commits","署名付きコミット")}
      {policy.Linear && " · "+t("线性历史","Linear history","線形履歴")}
    </span>
  </span>;
}

export type ProtectionGaps={MergeBlock?:string;HiddenBypass?:string[];Inactive?:string[];Conflicts?:string[]};
export function ProtectionIssues({plan,locale}:{plan:ProtectionGaps; locale:string}){
  const t=(zh:string,en:string,ja:string)=>locale==="zh-CN"?zh:locale==="ja-JP"?ja:en;
  const reasons:Record<string,string>={
    queue:t("默认分支要求进入合并队列，队列执行身份尚未核验。保留现有队列，暂停受管合并。","Merge queue required. Queue identity is unverified. Managed merge is paused.","既定ブランチでマージキューが必須です。実行者を確認できるまで管理マージを停止します。"),
    disabled:t("仓库未启用 squash 合并","Squash merging is disabled in repository settings","リポジトリでスカッシュが無効です"),
    restricted:t("默认分支的生效规则不允许 squash 合并","Effective default branch rules prohibit squash merging","既定ブランチのルールでスカッシュが禁止されています"),
    unverified:t("无法核验仓库的 squash 合并设置","Cannot verify squash merge settings","スカッシュ設定を確認できません"),
  };
  return <>
    {plan.MergeBlock && <small role="alert">{reasons[plan.MergeBlock] || reasons.unverified}</small>}
    {!!plan.HiddenBypass?.length && <small role="alert">{t("无法核验例外名单，请检查治理应用权限和 VerifyBypass 配置","Cannot verify bypass actors. Check governance app permissions and VerifyBypass.","例外リストを確認できません。アプリ権限と VerifyBypass を確認してください")} · {plan.HiddenBypass.join(", ")}</small>}
    {!!plan.Inactive?.length && <small role="alert">{t("默认分支生效规则与模板不符","Effective default branch rules differ from template","既定ブランチの有効ルールが一致しません")} · {plan.Inactive.join(", ")}</small>}
    {!!plan.Conflicts?.length && <small role="alert">{t("同名规则冲突","Name conflict or drift","同名ルールの競合")} · {plan.Conflicts.join(", ")}</small>}
  </>;
}

export type RuleInventory={
  Rules?: { id:number; name:string; enforcement:string; source_type?:string; source?:string; target?:string }[];
  Effective?: { ruleset_id:number; ruleset_source_type:string; ruleset_source:string; type:string }[]|null;
};
export function RuleOrigin({rule,active,repo,locale}:{rule:NonNullable<RuleInventory["Rules"]>[number];active:RuleInventory["Effective"];repo:string;locale:string}){
  const t=(zh:string,en:string,ja:string)=>locale==="zh-CN"?zh:locale==="ja-JP"?ja:en;
  const org=repo.split("/")[0];
  const local=rule.source_type==="Repository" && rule.source?.toLowerCase()===repo.toLowerCase();
  const inherited=rule.source_type==="Organization" && rule.source?.toLowerCase()===org.toLowerCase();
  const url=local?"https://github.com/"+repo+"/settings/rules/"+rule.id:
    inherited?"https://github.com/organizations/"+encodeURIComponent(org)+"/settings/rules/"+rule.id:"";
  const matches=active?.filter(r=>r.ruleset_id===rule.id && r.ruleset_source_type===rule.source_type && r.ruleset_source.toLowerCase()===rule.source?.toLowerCase());
  return <div>
    <span className="pc-rule-summary">
      {url?<a href={url} target="_blank" rel="noreferrer">{rule.name} ↗</a>:<strong>{rule.name}</strong>}
      <small>{local?t("仓库","Repository","リポジトリ"):inherited?t("继承自组织","Organization","組織から継承"):rule.source_type || t("来源未核验","Unknown source","付与元未確認")} · {rule.source}</small>
      {!!matches?.length && <small>{t("默认分支已生效","Active on default branch","既定ブランチで有効")} · {matches.map(r=>r.type).join(", ")}</small>}
      {!matches?.length && rule.target==="branch" && <small>{matches?t("未出现在默认分支生效规则中","Not active on default branch","既定ブランチで無効"):t("默认分支未核验","Default branch unverified","既定ブランチ未確認")}</small>}
    </span>
    <code>{rule.enforcement}</code>
  </div>
}

export type RuleRepair = {ID:number;Name:string;Changes:string[]};
export function RuleChanges({plan,repo,locale}:{
  plan:{Repairs?:RuleRepair[];Missing?:string[]};repo:string;locale:string;
}) {
  if (!plan.Repairs?.length && !plan.Missing?.length) return null;
  const t=(zh:string,en:string,ja:string)=>locale==="zh-CN"?zh:locale==="ja-JP"?ja:en;
  const labels:Record<string,string>={
    activate:t("重新启用","Reactivate","再有効化"),
    "remove-extra-bypass":t("移除模板外的例外","Remove extra bypasses","追加の例外を削除"),
    "require:deletion":t("禁止删除","Block deletion","削除を禁止"),
    "require:non_fast_forward":t("禁止强推","Block force pushes","強制プッシュを禁止"),
    "require:required_signatures":t("强制提交签名","Require signed commits","署名を必須化"),
    "require:required_linear_history":t("强制线性历史","Require linear history","直線履歴を必須化"),
    "require:pull_request":t("恢复 PR 审批要求","Restore PR review requirements","PR 承認要件を復元"),
    "require:required_status_checks":t("恢复必需检查","Restore required checks","必須チェックを復元"),
    "require:update":t("恢复分支更新限制","Restore update restrictions","更新制限を復元"),
    "tighten:require_code_owner_review":t("恢复 CODEOWNERS 审批","Require code owner review","コード所有者承認を必須化"),
    "tighten:require_last_push_approval":t("最新推送需他人批准","Require approval of the latest push","最新のプッシュの承認を必須化"),
    "tighten:dismiss_stale_reviews_on_push":t("新推送使旧审批失效","Dismiss stale reviews","古い承認を無効化"),
    "tighten:required_review_thread_resolution":t("要求解决所有讨论","Resolve all conversations","全スレッドの解決を必須化"),
  };
  function describe(key:string){
    const values=/^reviews:(\d+):(\d+)$/.exec(key);
    return values?t("最低审批人数","Minimum approvals","最低承認数")+" "+values[1]+" → "+values[2]:labels[key]??key;
  }
  return <span className="pc-rule-summary">
    {plan.Missing?.map(n=><span key={n}>{t("新增","Create","新規作成")} · {n}</span>)}
    {plan.Repairs?.map(r=><span key={r.ID}>
      <a href={"https://github.com/"+repo+"/settings/rules/"+r.ID} target="_blank" rel="noreferrer">{r.Name} #{r.ID} ↗</a>
      {" · "}{r.Changes.map(describe).join(" · ")}
    </span>)}
  </span>;
}
