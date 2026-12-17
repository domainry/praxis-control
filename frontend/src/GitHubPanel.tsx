import { InstallationLoss } from "./InstallationLoss";
import { GitHubPush, type PushDetails } from "./GitHubPush";
import {GitHubAccount} from "./GitHubAccount";
import { GitHubSources } from "./GitHubSources";
import { GitHubSetup } from "./GitHubSetup";
import { GitHubReviewTeams, type ReviewTeam } from "./GitHubReviewTeams";
import { GitHubReadiness } from "./GitHubReadiness";
import { RuleChanges, type RuleRepair, RuleOrigin, ProtectionIssues, type RuleInventory, type ProtectionGaps, ProtectionSummary, type Protection } from "./GitHubProtection";
import { GitHubBatch } from "./GitHubBatch";
import { GitHubAudit } from "./GitHubAudit";
import React, { useState, useEffect } from "react";
import {
  controlRepositoryConnectionManageCapability,
  type PraxisControlHost,
} from "./contracts";
import { Button, Input, Select, SelectOption } from "./components/ui";
import {
  githubChange, beginGitHubChallenge, type GitHubChallenge,
  createRepositoryIdempotencyKey,
  githubInventory,
} from "./project-client";
import { ExternalLink } from "lucide-react";

export interface RepoSummary {
  OwnerTeam?: ReviewTeam;
  SecurityTeam?: ReviewTeam;
  Template?: string;
  CanManage?: boolean;
  AvailableTeams?: Record<string, string>;
  SelfRead?: { Status: "available" | "pending" | "active"; PendingID?: string; Until?: string };
  CanReview?: boolean;
  CanMerge?: boolean;
  ReviewClientID?: string;
  Plan?: ProtectionGaps & {
    Protection?: Protection;
    Sets: unknown[];
    Missing?: string[];
    Repairs?: RuleRepair[];
    Fingerprint: string;
    Conflict: boolean;
    Current: boolean;
  };
  State?: {
    Installations?: Record<string,import("./project-client").InstallationIncident>;
    HeadIncident?: import("./project-client").GitHubHeadCheck;
    UnexpectedPush?: { SHA: string; ActorID: string; Push: PushDetails };
    UnexpectedMerge?: { Pull: number; SHA: string; ActorID: string };
    Tickets: Record<string, Ticket>;
    Revision: string;
    Frozen: boolean;
  };
  Accounts?: Record<string, number>;
  CanAudit?: boolean;
  ID: number;
  FullName: string;
  Status: string;
  RetryAt?: string;
  Frozen: boolean;
  Inventory: RuleInventory & {
    Repository?: { Owner: { Type: string } };
    People?: { ID: number; Login: string; role_name: string }[];
    Teams?: { ID: number; Name: string; Permission: string }[];
  };
  Pulls?: {
    Origin?:{Task:string;Initiator:string;Agent:string;Workspace:string};
    Independent: boolean;
    Number: number;
    Title: string;
    User: { Login: string };
    Head: { SHA: string };
    Base: { Ref: string; SHA: string };
  }[];
}

export function GitHubPanel({host,attempt}:{host:PraxisControlHost; attempt:number}) {
  const [revision,setRevision]=useState(0);
  return <>
    {host.authorizeReview && <GitHubAccount key={JSON.stringify([host.userId,attempt])} host={host} changed={()=>setRevision(n=>n+1)}/>}
    <Inventory key={revision} host={host} attempt={attempt}/>
  </>;
}

function Inventory({
  host,
  attempt,
}: {
  host: PraxisControlHost;
  attempt: number;
}) {
  const t = (zh: string, en: string, ja: string) =>
    host.locale === "zh-CN" ? zh : host.locale === "ja-JP" ? ja : en;
  const [rows, setRows] = useState<RepoSummary[]>();
  const [view, setView] = useState(
    host.hasCapability(controlRepositoryConnectionManageCapability)
      ? "overview"
      : "pulls",
  );
  const [id, setId] = useState<number>();
  const [refresh, setRefresh] = useState(0);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    githubInventory(host, controller.signal, id)
      .then((data) => {
        if (controller.signal.aborted) return;
        setRows(data);
        if (!data.some((r) => r.ID === id)) setId(data[0]?.ID);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [host, attempt, id, refresh]);
  const selected = rows?.find((r) => r.ID === id);
  const link = (url: string, label: string) => (
    <a href={url} target="_blank" rel="noreferrer noopener">
      {label} <ExternalLink aria-hidden size={13} />
    </a>
  );
  const url = "https://github.com/" + selected?.FullName;
  const installations = Object.values(selected?.State?.Installations ?? {});
  const push = selected?.State?.UnexpectedPush;
  const incident = selected?.State?.UnexpectedMerge;
  const drift = selected?.State?.HeadIncident;
  if (error)
    return (
      <p className="pc-gov" role="alert">
        {t(
          "无法读取仓库，请刷新重试。",
          "Unable to load inventory. Refresh to retry.",
          "リポジトリを読み込めません。再読み込みしてください。",
        )}
      </p>
    );
  if (!rows)
    return (
      <p className="pc-gov" role="status">
        {t("正在读取仓库…", "Loading repositories…", "読み込み中…")}
      </p>
    );
  const admin = host.hasCapability(controlRepositoryConnectionManageCapability);
  if (!admin && !rows.length)
    return (
      <p className="pc-gov">
        {t(
          "暂无可访问的仓库",
          "No repositories available",
          "利用可能なリポジトリはありません",
        )}
      </p>
    );
  if (!rows.length)
    return (
      <div className="pc-gov">
        <strong>
          {t(
            "尚未接入 GitHub App",
            "Connect a GitHub App",
            "GitHub App を接続",
          )}
        </strong>
        <GitHubSetup locale={host.locale} />
      </div>
    );
  if (!selected || selected.Status === "configured")
    return (
      <p className="pc-gov" role="status">
        {t("正在核验 GitHub 权限…", "Verifying access…", "権限を確認中…")}
      </p>
    );
  const group = (
    label: string,
    href: string,
    items: React.ReactNode[] | undefined,
  ) => (
    <section>
      <header>
        <strong>{label}</strong>
        {link(url + href, "GitHub")}
      </header>
      {items?.length ? (
        items
      ) : (
        <small>
          {items
            ? t("暂无记录", "No records", "記録なし")
            : t("未核验", "Unverified", "未確認")}
        </small>
      )}
    </section>
  );
  return (
    <div className="pc-gov">
      {view!=="batch" && <header>
        <Select
          className="pc-input"
          aria-label={t("仓库", "Repository", "リポジトリ")}
          value={String(selected.ID)}
          onChange={(e) => {setView(admin?"overview":"pulls");setId(Number(e.target.value))}}
        >
          {rows.map((r) => (
            <SelectOption key={r.ID} value={String(r.ID)}>
              {r.FullName}
            </SelectOption>
          ))}
        </Select>
        {link(url, t("查看仓库", "Open repository", "リポジトリを開く"))}
      </header>}
      {view!=="batch" && installations.length>0 && <div role="alert" className="pc-merge-incident">
        <strong>{t("仓库已冻结，请核验应用安装","Repository frozen. Verify app installations.","リポジトリは凍結中です。アプリのインストールを確認してください。")}</strong>
        {installations.map(item=><InstallationLoss key={item.Role} item={item} name={selected.FullName} host={host}/>)}
      </div>}
      {view!=="batch" && push && <div role="alert" className="pc-merge-incident">
        <strong>{t("仓库已冻结，发现未核实的推送","Repository frozen after an unverified push","未確認のプッシュによりリポジトリを凍結しました")}</strong>
        <GitHubPush host={host} url={url} push={push.Push} after={push.SHA}/>
        {push.ActorID!=="0" && <span>GitHub ID {push.ActorID}</span>}
      </div>}
      {view!=="batch" && selected.Frozen && ((!drift && !push && !installations.length) || incident) && (
        incident ? <div role="alert" className="pc-merge-incident">
          <strong>{t("仓库已冻结，发现未核实的合并", "Repository frozen after an unverified merge", "未確認のマージによりリポジトリを凍結しました")}</strong>
          {incident.Pull > 0 && link(url + "/pull/" + incident.Pull, "PR #" + incident.Pull)}
          {incident.SHA && link(url + "/commit/" + incident.SHA, incident.SHA.slice(0, 8))}
          {incident.ActorID !== "0" && <span>GitHub ID {incident.ActorID}</span>}
          <span>{t("请核对 GitHub 记录和审批链后再申请解冻。", "Check GitHub and the approval history before requesting to unfreeze.", "GitHub の履歴と承認記録を確認してから凍結解除を申請してください。")}</span>
        </div> : <strong role="alert">{t("已冻结", "Frozen", "凍結中")}</strong>
      )}
      {view!=="batch" && drift && <div role="alert" className="pc-merge-incident">
        <strong>{t("仓库已冻结，默认分支待核验", "Repository frozen for default branch verification", "デフォルトブランチの確認が必要です。凍結中")}</strong>
        {link(url+"/commit/"+drift.Expected.SHA, t("预期","Expected","想定")+" · "+drift.Expected.Branch+" @ "+drift.Expected.SHA.slice(0,8))}
        {drift.Actual.SHA
          ? link(url+"/commit/"+drift.Actual.SHA, t("实际","Observed","実際")+" · "+drift.Actual.Branch+" @ "+drift.Actual.SHA.slice(0,8))
          : <span>{t("暂时无法读取分支，请检查应用安装和读取权限。","Check the installation and branch read permissions.","アプリのインストールと読み取り権限を確認してください。")}</span>}
        {drift.Actual.SHA && drift.Expected.SHA!==drift.Actual.SHA && link(url+"/compare/"+drift.Expected.SHA+"..."+drift.Actual.SHA,t("比较提交","Compare commits","コミットを比較"))}
      </div>}
      {view!=="batch" && selected.Status !== "inventory" && selected.Status !== "access" && (
        <p role="alert">
          {selected.Status === "retry" && selected.RetryAt
            ? <>
                {t("GitHub 请求已限流，可在以下时间后刷新", "GitHub rate limit reached. Refresh after", "GitHub のレート制限中です。次の時刻以降に更新してください")}
                {" "}<time dateTime={selected.RetryAt}>{new Date(selected.RetryAt).toLocaleString(host.locale)}</time>
              </>
            : selected.Status === "plan"
            ? <>
                {t("当前 GitHub 套餐不支持所请求的功能。", "Your GitHub plan does not support this feature.", "現在の GitHub プランでは利用できません。")}
                {" "}{link("https://github.com/pricing", t("查看套餐", "Compare plans", "プランを確認"))}
              </>
            : selected.Status === "forbidden"
            ? t(
                "GitHub 拒绝了部分读取请求（403）。请检查应用权限和私有仓库套餐。",
                "GitHub denied a request (403). Check app permissions and private repository plan.",
                "GitHub が拒否しました（403）。権限とプランを確認してください。",
              )
            : t(
                "部分数据无法核验，请检查安装范围后刷新。",
                "Some data could not be verified. Check the installation and refresh.",
                "一部のデータを確認できません。インストール範囲を確認してください。",
              )}
        </p>
      )}
      {admin && (
        <nav aria-label={t("仓库治理", "Governance", "管理")}>
          {Object.entries({
            overview: t("仓库概览", "Overview", "概要"),
            access: t("访问权限", "Access", "権限"),
            rules: t("分支保护", "Protection", "保護"),
            ...(rows.some(r=>r.Template) ? {batch:t("批量保护","Batch protection","一括保護")} : {}),
            pulls: "Pull Requests",
            requests: t("审批", "Approvals", "承認"),
            ...(selected.CanAudit ? {audit: t("审计", "Audit", "監査")} : {}),
          }).map(([key, label]) => (
            <Button
              key={key}
              variant="ghost"
              aria-pressed={key === view}
              onClick={() => setView(key)}
            >
              {label}
            </Button>
          ))}
        </nav>
      )}
      {admin && view==="batch" && <GitHubBatch host={host} rows={rows} open={repoID=>{setId(repoID);setView("requests");setRefresh(value=>value+1)}}/>}
      {admin && view==="overview" && !!selected.Plan?.Repairs?.length &&
        <div className="pc-merge-incident" role="alert">
          <strong>{t("分支保护已被放宽，受管合并已暂停","Branch protection weakened. Managed merge is paused.","ブランチ保護が弱まったため管理マージを停止中です。")}</strong>
          <Button variant="ghost" onClick={()=>setView("rules")}>{t("查看修复方案","Review repair","修復内容を確認")}</Button>
        </div>}
      {admin && view === "overview" && <details>
        <summary>{t("GitHub App 接入向导","GitHub App setup","GitHub App の設定")}</summary>
        <GitHubSetup locale={host.locale} />
      </details>}
      {view === "overview" && (
        <section>
          <header>
            <strong>{selected.FullName}</strong>
            <small>GitHub ID · {selected.ID}</small>
          </header>
          <div>
            {t("规则核验", "Protection", "保護")}
            {selected.Plan?.Current
              ? t("规则一致", "Rules match", "一致")
              : selected.Plan?.HiddenBypass?.length ? t("例外名单未核验","Bypass actors unverified","例外リスト未確認")
              : selected.Plan?.Conflict
                ? t("存在偏差", "Drift detected", "差異あり")
                : t("未确认", "Unverified", "未確認")}
          </div>
          <div>
            {t("可见成员", "Visible members", "メンバー")}
            <strong>{selected.Inventory.People?.length ?? "—"}</strong>
          </div>
          <div>
            {t("待审批", "Pending approval", "承認待ち")}
            <strong>
              {
                Object.values(selected.State?.Tickets ?? {}).filter(
                  (v) => v.State === "pending",
                ).length
              }
            </strong>
          </div>
        </section>
      )}
      <Actions
        view={view}
        key={selected.ID + "-" + selected.State?.Revision + view}
        host={host}
        repo={selected}
        reload={() => setRefresh((v) => v + 1)}
      />
      {admin &&
        view === "access" &&
        group(
          t("有效仓库权限", "Effective access", "有効な権限"),
          "/settings/access",
          selected.Inventory.People?.map((p) => (
            <div key={p.ID}>
              <span>{p.Login}</span>
              <code>{p.role_name}</code>
              {selected.CanManage && <GitHubSources key={[selected.ID,p.ID,p.Login,p.role_name,refresh,attempt].join(":")}
                host={host} repository={selected.ID} repo={selected.FullName} member={p.ID} login={p.Login} role={p.role_name} />}
            </div>
          )),
        )}
      {admin &&
        view === "access" &&
        selected.Inventory.Repository?.Owner.Type !== "User" &&
        group(
          t("团队", "Teams", "チーム"),
          "/settings/access",
          selected.Inventory.Teams?.map((p) => (
            <div key={p.ID}>
              <span>{p.Name}</span>
              <code>{p.Permission}</code>
            </div>
          )),
        )}
      {admin &&
        view === "rules" &&
        group(
          t("分支规则", "Branch rules", "ブランチルール"),
          "/settings/rules",
          selected.Inventory.Rules?.map((r) => (
            <RuleOrigin key={r.id} rule={r} active={selected.Inventory.Effective} repo={selected.FullName} locale={host.locale} />
          )),
        )}
      {(view === "overview" || (view === "pulls" && selected.Status !== "access" && !selected.Plan?.Current)) &&
        group(
          t("待处理 PR", "Open pull requests", "オープン PR"),
          "/pulls",
          selected.Pulls?.map((p) => (
            <div key={p.Number}>
              {link(url + "/pull/" + p.Number, "#" + p.Number + " " + p.Title)}
              <span>
                {p.User.Login} · {p.Head.SHA.slice(0, 7)} → {p.Base.Ref}
              </span>
            </div>
          )),
        )}
    </div>
  );
}

type Ticket = {
  WorkflowRun?:string;
  Reason: string;
  ID: string;
  State: string;
  Votes?: string[];
  Request: {
    Login: string;
    Template?:string;
    Repairs?: RuleRepair[];
    Missing?: string[];
    Protection?:Protection;
    Permission: string;
    Until: string;
    Evidence: { Branch?: string; Head?: string; Base?: string; Requester: { User: string }; Kind: string; Expires: string };
  };
};
function Actions({
  host,
  repo,
  reload,
  view,
}: {
  view: string;
  host: PraxisControlHost;
  repo: RepoSummary;
  reload: () => void;
}) {
  const t = (zh: string, en: string, ja: string) =>
    host.locale === "zh-CN" ? zh : host.locale === "ja-JP" ? ja : en;
  const [intent, setIntent] = useState<{
    action: string;
    subject: string;
    title: string;
    key: string;
  }>();
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState<GitHubChallenge>();
  const [otp, setOtp] = useState("");
  const requiresOTP = intent?.action === "approve" || intent?.action === "merge";
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const admin = host.hasCapability(controlRepositoryConnectionManageCapability);
  const [invitee, setInvitee] = useState("");
  const [team, setTeam] = useState("");
  const [account, setAccount] = useState("");
  const labels: Record<string, string> = {
    publishing: t("正在发布任务","Publishing task","タスク公開中"),
    published: t("已创建 PR","PR opened","PR 作成済み"),
    expired: t("已过期","Expired","期限切れ"),
    review: t("本人批准", "Approve as myself", "本人として承認"),
    changes: t("要求修改", "Request changes", "変更を要求"),
    merge: t("合并已审提交", "Merge reviewed commit", "承認済みの変更をマージ"),
    "installation-loss": t("安装权限异常，已触发冻结","Installation change triggered freeze","インストール変更により凍結"),
    "external-push": t("未核实的推送，已触发冻结","Unverified push triggered freeze","未確認のプッシュにより凍結"),
    "push-pending": t("推送通知待核对","Push notice pending","プッシュ通知を確認中"),
    "push-confirmed": t("推送通知已核实","Push notice verified","プッシュ通知を確認済み"),
    "external-merge": t("未核实的合并，已触发冻结", "Unverified merge triggered freeze", "未確認マージにより凍結"),
    "merge-pending": t("合并通知待核对", "Merge notice pending", "マージ通知を確認中"),
    "merge-confirmed": t("合并通知已核实", "Merge notice verified", "マージ通知を確認済み"),
    drift: t("分支保护偏差","Branch protection drift","ブランチ保護の差異"),
    "rules-verified": t("分支保护核验通过","Branch protection verified","ブランチ保護を確認済み"),
    "inspection-failed": t("分支保护无法核验","Branch protection unverified","ブランチ保護を確認できません"),
    "head-baseline": t("已核验初始提交","Initial commit verified","初期コミットを確認済み"),
    "head-drift": t("默认分支变更待核验","Default branch change requires review","デフォルトブランチ変更を要確認"),
    "head-unverified": t("无法核验默认分支","Default branch unverifiable","デフォルトブランチを確認できません"),
    merged: t("已合并", "Merged", "マージ済み"),
    invited: t("已发邀请，等待接受", "Invitation pending", "招待中"),
    "member-read": t(
      "邀请只读 24 小时",
      "Invite to read for 24h",
      "読み取り招待 24 時間",
    ),
    "member-write": t(
      "邀请读写 24 小时",
      "Invite to write for 24h",
      "書き込み招待 24 時間",
    ),
    "team-read": t(
      "团队只读 24 小时",
      "Team read 24h",
      "チーム読み取り 24 時間",
    ),
    "team-write": t(
      "团队读写 24 小时",
      "Team write 24h",
      "チーム書き込み 24 時間",
    ),
    revoke: t("撤销授权", "Revoke", "取り消す"),
    revoked: t("已撤销", "Revoked", "取り消し済み"),
    revoking: t("正在撤权", "Revoking", "取り消し中"),
    residual: t(
      "已移除团队授权，成员仍有其他访问权限",
      "Team removed, members retain other access",
      "他のアクセス権が残っています",
    ),
    rules: t("申请发布保护规则", "Request protection", "保護ルールを申請"),
    applied: t("已回读确认", "Verified", "確認済み"),
    unverified: t("执行结果待核验", "Verification pending", "確認待ち"),
    executing: t("已开始执行", "Execution started", "実行開始"),
    "request-read": t("申请只读 24 小时", "Request 24h read", "24 時間の読み取りを申請"),
    "cancel-read": t("撤回申请", "Withdraw request", "申請を取り下げる"),
    read: t("申请只读 24 小时", "Request 24h read", "24 時間の読み取りを申請"),
    freeze: t("冻结 Git 访问", "Freeze Git access", "Git アクセスを凍結"),
    unfreeze: t("申请解冻", "Request unfreeze", "解除を申請"),
    approve: t("验证并执行", "Verify and execute", "認証して実行"),
    reject: t("拒绝", "Reject", "却下"),
    withdraw: t("撤回", "Withdraw", "取り下げ"),
    request: t("提交申请", "Requested", "申請"),
    granted: t("已授权", "Granted", "許可済み"),
    restored: t("已解冻", "Restored", "解除済み"),
    invalidate: t("收到 GitHub 事件", "GitHub event", "GitHub イベント"),
  };
  function action(kind: string, target: string, title = labels[kind]) {
    return (
      <Button
        disabled={!!intent || busy || !target}
        variant="ghost"
        onClick={() => {
          setError(false);
          setReason("");
          setIntent({
            action: kind,
            subject: target,
            title,
            key: createRepositoryIdempotencyKey("connection"),
          });
        }}
      >
        {title}
      </Button>
    );
  }
  if (!repo.State) return null;
  const activeTeams = Object.values(repo.State.Tickets).filter(
    (ticket) =>
      ticket.State === "applied" && ticket.Request.Evidence.Kind === "team",
  );
  const pending = Object.values(repo.State.Tickets).filter(
    (ticket) => ticket.State === "pending",
  );
  const users = Object.entries(repo.Accounts ?? {}).filter(([, id]) =>
    repo.Inventory.People?.some((p) => p.ID === id),
  );
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!intent || !reason.trim() || busy || !repo.State) return;
    setBusy(true);
    try {
      if (requiresOTP && !challenge) {
        const value = await beginGitHubChallenge(host, repo.ID, repo.State.Revision, intent.action,
          intent.subject, reason.trim(), intent.key);
        setChallenge(value);
        setError(false);
        return;
      }
      if (requiresOTP && !/^[0-9]{6}$/.test(otp)) return;
      const needsUser = ["review", "changes"].includes(intent.action);
      const oauth =
        needsUser && repo.ReviewClientID
          ? await host.authorizeReview?.(repo.ReviewClientID)
          : undefined;
      if (needsUser && !oauth) throw new Error("review");
      await githubChange(
        host,
        repo.ID,
        repo.State.Revision,
        intent.action,
        intent.subject,
        reason.trim(),
        intent.key,
        challenge ? { challenge, otp } : oauth,
      );
      setError(false);
      setChallenge(undefined);
      setOtp("");
      setIntent(undefined);
      reload();
    } catch {
      setChallenge(undefined);
      setOtp("");
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {!admin && repo.SelfRead && (
        <section>
          <header>
            <strong>{t("工作区只读权限", "Workspace read access", "ワークスペースの読み取り権限")}</strong>
            {repo.SelfRead.Status === "available" ? action("request-read","self") :
              repo.SelfRead.Status === "pending" ? (
                <span>
                  {t("等待流程审批和执行", "Awaiting approval", "承認待ち")}
                  {repo.SelfRead.PendingID && action("cancel-read",repo.SelfRead.PendingID)}
                </span>
              ) : <span>{labels.granted}</span>}
          </header>
          {repo.SelfRead.Until ? (
            <small>{t("截止时间", "Expires", "有効期限")} · {new Date(repo.SelfRead.Until).toLocaleString(host.locale)}</small>
          ) : repo.SelfRead.Status === "available" && (
            <small>{t("审批通过后可在 Praxis 工作区读取代码，有效期从申请时起计算。","Approval allows workspace reads for 24 hours from submission.","承認後、申請から24時間以内にコードを読み取れます。")}</small>
          )}
        </section>
      )}
      {admin && view === "access" && (
        <section>
          <header>
            <strong>
              {t("Praxis 访问控制", "Praxis access", "Praxis アクセス")}
            </strong>
            {repo.Frozen
              ? repo.State.Frozen && action("unfreeze", String(repo.ID))
              : action("freeze", String(repo.ID))}
          </header>
          {!repo.Frozen && (
            <div>
              <Select
                className="pc-input"
                aria-label={t("成员", "Member", "メンバー")}
                value={account}
                onChange={(e) => setAccount(e.target.value)}
              >
                <SelectOption value="">
                  {t(
                    "选择已关联成员",
                    "Select linked member",
                    "連携済みメンバー",
                  )}
                </SelectOption>
                {users.map(([name, id]) => (
                  <SelectOption value={name} key={name}>
                    {name} ·{" "}
                    {repo.Inventory.People?.find((p) => p.ID === id)?.Login}
                  </SelectOption>
                ))}
              </Select>
              {action("read", account)}
            </div>
          )}
          <small>
            {t(
              "只读授权仅影响 Praxis 工作区，成员必须已有 GitHub 读取权限。",
              "Workspace read requires existing GitHub access.",
              "ワークスペースの読み取りには GitHub 権限が必要です。",
            )}
          </small>
        </section>
      )}
      {admin && view === "access" && Object.values(repo.State.Tickets).some(ticket => ticket.State === "granted") && (
        <section>
          <strong>{t("工作区限时只读授权", "Temporary workspace read access", "ワークスペースの一時的な読み取り権限")}</strong>
          {Object.values(repo.State.Tickets).filter(ticket => ticket.State === "granted").map(ticket => (
            <div key={ticket.ID}>
              <span>{ticket.Request.Login} · {new Date(ticket.Request.Until).toLocaleString(host.locale)}</span>
              {action("revoke",ticket.ID)}
            </div>
          ))}
        </section>
      )}
      {view === "pulls" && repo.Plan?.Current && !!repo.Pulls?.length && (
        <section>
          <strong>{t("受控合并", "Controlled merge", "マージ管理")}</strong>
          {repo.Pulls.map((p) => {
            const target = p.Number + "-" + p.Head.SHA + "-" + p.Base.SHA;
            return (
              <div key={p.Number}>
                <a
                  href={
                    "https://github.com/" +
                    repo.FullName +
                    "/pull/" +
                    p.Number +
                    "/files"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  #{p.Number} · {p.Title} · {p.Head.SHA.slice(0, 7)} →{" "}
                  {p.Base.Ref}
                </a>
                {p.Origin && <span className="pc-rule-summary">
                  <strong>{t("AI 任务","AI task","AI タスク")} · {p.Origin.Task}</strong>
                  <small>{t("发起人","Initiator","依頼者")} · {p.Origin.Initiator}</small>
                  <small>{t("执行代理","Agent","エージェント")} · {p.Origin.Agent}</small>
                  <small>{t("工作区","Workspace","ワークスペース")} · {p.Origin.Workspace}</small>
                </span>}
                <span>
                  {!p.Independent && (repo.CanReview || repo.CanMerge) && (
                    <small>{t("仅独立人员可操作，AI 任务还须核验代理和发起人权限","Independent actors only. AI tasks require a verified agent and authorized initiator.","独立した担当者のみ操作できます。AI タスクはエージェントと依頼者の権限も確認します。")}</small>
                  )}
                  {p.Independent && !repo.Frozen && repo.CanReview && host.authorizeReview && (
                    <>
                      {action("review", target)}
                      {action("changes", target)}
                    </>
                  )}
                </span>
                {p.Independent && !repo.Frozen && (repo.CanMerge || repo.CanReview) && (
                  <GitHubReadiness key={target} host={host} id={repo.ID} number={p.Number}
                    head={p.Head.SHA} base={p.Base.SHA} canMerge={!!repo.CanMerge}
                    url={"https://github.com/"+repo.FullName+"/pull/"+p.Number}
                    teamLinks={admin && <GitHubReviewTeams locale={host.locale} repo={repo.FullName} owner={repo.OwnerTeam} security={repo.SecurityTeam} />}
                    merge={action("merge",target)}/>
                )}
              </div>
            );
          })}
        </section>
      )}
      {admin &&
        view === "access" &&
        repo.Inventory.Repository?.Owner.Type === "Organization" &&
        !!Object.keys(repo.AvailableTeams ?? {}).length && (
          <section>
            <strong>{t("团队授权", "Team grants", "チーム権限")}</strong>
            <div>
              <Select
                className="pc-input"
                aria-label={t("团队", "Team", "チーム")}
                value={team}
                onChange={(e) => setTeam(e.target.value)}
              >
                <SelectOption value="">
                  {t("选择团队", "Select team", "チームを選択")}
                </SelectOption>
                {Object.entries(repo.AvailableTeams ?? {}).map(([id, slug]) => (
                  <SelectOption key={id} value={id}>
                    {slug}
                  </SelectOption>
                ))}
              </Select>
              {!repo.Frozen && (
                <span>
                  {action("team-read", team)}
                  {repo.Plan?.Current && action("team-write", team)}
                </span>
              )}
            </div>
            {activeTeams.map((ticket) => (
              <div key={ticket.ID}>
                {ticket.Request.Login} · {ticket.Request.Permission} ·{" "}
                {new Date(ticket.Request.Until).toLocaleString(host.locale)}
                {action("revoke", ticket.ID)}
              </div>
            ))}
          </section>
        )}
      {admin &&
        view === "access" &&
        repo.Inventory.Repository?.Owner.Type === "Organization" && (
          <section>
            <strong>
              {t(
                "GitHub 协作者",
                "GitHub collaborators",
                "GitHub コラボレーター",
              )}
            </strong>
            {!repo.Frozen && (
              <div>
                <Select
                  aria-label={t("受邀成员", "Invitee", "招待先")}
                  value={invitee}
                  onChange={(e) => setInvitee(e.target.value)}
                >
                  <SelectOption value="">
                    {t(
                      "选择尚未授权的成员",
                      "Choose a member without access",
                      "未許可のメンバー",
                    )}
                  </SelectOption>
                  {Object.entries(repo.Accounts ?? {})
                    .filter(
                      ([, id]) =>
                        !repo.Inventory.People?.some(
                          (person) => person.ID === id,
                        ),
                    )
                    .map(([name, id]) => (
                      <SelectOption key={id} value={name}>
                        {name} · GitHub ID {id}
                      </SelectOption>
                    ))}
                </Select>
                <span>
                  {action("member-read", invitee)}
                  {repo.Plan?.Current && action("member-write", invitee)}
                </span>
              </div>
            )}
            {Object.values(repo.State.Tickets)
              .filter(
                (ticket) =>
                  ticket.Request.Evidence.Kind === "member" &&
                  ["invited", "applied"].includes(ticket.State),
              )
              .map((ticket) => (
                <div key={ticket.ID}>
                  {ticket.Request.Login} · {ticket.Request.Permission} ·{" "}
                  {labels[ticket.State]} ·{" "}
                  {new Date(ticket.Request.Until).toLocaleString(host.locale)}
                  {action("revoke", ticket.ID)}
                </div>
              ))}
          </section>
        )}
      {admin && view === "rules" && repo.Plan && (
        <section>
          <header>
            <strong>
              {t(
                "分支保护预览",
                "Protection preview",
                "保護ルールのプレビュー",
              )}
            </strong>
            {repo.Plan.Repairs?.length
              ? repo.CanManage && !repo.Frozen && action("rules",repo.Plan.Fingerprint,t("申请修复保护规则","Request rule repair","ルール修復を申請"))
              : repo.Plan.Conflict
              ? t(
                  "保护核验未通过，已停止写入",
                  "Protection verification failed. Writes blocked.",
                  "保護の確認に失敗しました",
                )
              : repo.Plan.Current
                ? t("规则一致", "Rules match", "一致")
                : !repo.Frozen && action("rules", repo.Plan.Fingerprint)}
          </header>
          {!repo.Plan.Repairs?.length && <ProtectionIssues plan={repo.Plan} locale={host.locale} />}
          <RuleChanges plan={repo.Plan} locale={host.locale} repo={repo.FullName}/>
          {!!repo.Plan.Repairs?.length && <small>{t("受管合并已暂停。流程通过并由两位管理员验证后，仅修复列出的差异。","Managed merge is paused. Two approvals are required to repair the listed changes.","管理マージを停止中です。修復には管理者 2 名の承認が必要です。")}</small>}
          {repo.Plan.MergeBlock==="disabled" && <a href={"https://github.com/"+repo.FullName+"/settings#merge-button-settings"} target="_blank" rel="noreferrer">{t("查看合并设置","Merge settings","マージ設定")} ↗</a>}
          <ProtectionSummary policy={repo.Plan.Protection} locale={host.locale} />
          <GitHubReviewTeams locale={host.locale} repo={repo.FullName} owner={repo.OwnerTeam} security={repo.SecurityTeam} />
          <details>
            <summary>
              {t(
                "查看目标分支、审批人数和必需检查",
                "View branches, reviews and checks",
                "ブランチ、レビュー、チェック",
              )}
            </summary>
            <pre style={{ whiteSpace: "pre-wrap" }}>
              {JSON.stringify(repo.Plan.Sets, null, 2)}
            </pre>
          </details>
        </section>
      )}
      {view === "requests" && pending.length > 0 && (
        <section>
          <strong>{t("待审批", "Pending approval", "承認待ち")}</strong>
          {pending.map((ticket) => (
            <div key={ticket.ID}>
              <span>
                {ticket.Request.Evidence.Requester.User} ·{" "}
                {
                  labels[
                    ticket.Request.Evidence.Kind === "access"
                      ? "read"
                      : ticket.Request.Evidence.Kind === "policy"
                        ? "rules"
                        : ticket.Request.Evidence.Kind === "member"
                          ? ticket.Request.Permission === "push"
                            ? "member-write"
                            : "member-read"
                          : ticket.Request.Evidence.Kind === "team"
                            ? ticket.Request.Permission === "push"
                              ? "team-write"
                              : "team-read"
                            : "unfreeze"
                  ]
                }{" "}
                {ticket.Request.Template || ticket.Request.Login} · {ticket.Votes?.length ?? 0}/
                {ticket.Request.Evidence.Kind === "access" ? 1 : 2}
                {ticket.Request.Evidence.Kind==="unfreeze" && ticket.Request.Evidence.Head && <small style={{display:"block",overflowWrap:"anywhere"}}>
                  {t("解冻后将信任此提交","Unfreezing will trust this commit","凍結解除後にこのコミットを信頼します")} · {ticket.Request.Evidence.Branch} · {" "}
                  <a target="_blank" rel="noreferrer" href={"https://github.com/"+repo.FullName+"/commit/"+ticket.Request.Evidence.Head}>{ticket.Request.Evidence.Head}</a>
                </small>}
                <RuleChanges plan={ticket.Request} locale={host.locale} repo={repo.FullName}/>
                <ProtectionSummary policy={ticket.Request.Protection} locale={host.locale} />
                <small style={{ display: "block", overflowWrap: "anywhere" }}>
                  {ticket.Reason} · {t("审批截止", "Approve by", "承認期限")} {new Date(ticket.Request.Evidence.Expires).toLocaleString(host.locale)}
                </small>
              </span>
              {ticket.Request.Evidence.Requester.User === host.userId
                ? action("withdraw", ticket.ID)
                : ticket.Request.Login !== host.userId &&
                  !ticket.Votes?.includes(host.userId ?? "") && (
                    <span>
                      {ticket.WorkflowRun ? action("approve",ticket.ID) : <a href="#company/approvals">{t("前往审批中心","Open approvals","承認センターへ")}</a>}
                    </span>
                  )}
            </div>
          ))}
        </section>
      )}
      {((view === "requests" && !pending.length) ||

        (view === "pulls" && repo.Plan?.Current && !repo.Pulls?.length)) && (
        <p>{t("暂无记录", "No records", "記録なし")}</p>
      )}
      {intent && (
        <form onSubmit={submit}>
          <strong>
            {intent.title} · {repo.FullName}{!["request-read","cancel-read"].includes(intent.action) && " · " + intent.subject}
          </strong>
          <Input
            className="pc-input"
            required
            maxLength={160}
            value={reason}
            disabled={busy || !!challenge}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t("填写操作原因", "Reason", "理由")}
          />
          {requiresOTP && !challenge && <small style={{flexBasis:"100%"}}>
            {t("批准和合并需要二次验证。", "Approval and merge require verification. ", "承認とマージには追加認証が必要です。")}
            <a href="#identity/account-security" target="_blank" rel="noreferrer">{t("设置验证器", "Set up an authenticator", "認証アプリを設定")} ↗</a>
          </small>}
          {challenge && <>
            <small role="status" style={{flexBasis:"100%"}}>
              {t("请输入本次操作的验证码", "Enter the verification code for this action", "この操作の確認コードを入力してください")} {challenge.destination}
            </small>
            <Input className="pc-input" required autoFocus inputMode="numeric" autoComplete="one-time-code"
              aria-label={t("六位验证码", "Six-digit code", "6桁の確認コード")} placeholder="000000"
              maxLength={6} pattern="[0-9]{6}" value={otp} disabled={busy}
              onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ""))} />
          </>}
          <Button disabled={!reason.trim() || busy || (!!challenge && otp.length !== 6)} type="submit">
            {requiresOTP && !challenge ? t("获取验证码", "Get verification code", "確認コードを取得")
              : challenge ? t("验证并确认", "Verify and confirm", "確認して実行") : t("确认", "Confirm", "確定")}
          </Button>
          <Button
            type="button"
            disabled={busy}
            variant="ghost"
            onClick={() => {
              setChallenge(undefined);
              setOtp("");
              setIntent(undefined);
              setError(false);
            }}
          >
            {t("取消", "Cancel", "キャンセル")}
          </Button>
          {error && (
            <p role="alert">
              {t(
                "未确认生效，请刷新并检查权限和审批状态。",
                "Not confirmed. Refresh and check permissions and approval status.",
                "未確認です。権限と承認状態を確認してください。",
              )}
            </p>
          )}
        </form>
      )}
      {view === "audit" && repo.CanAudit && admin && (
        <GitHubAudit host={host} id={repo.ID} name={repo.FullName} labels={labels} />
      )}
    </>
  );
}
