import { canLaunch, WorkspaceLaunch } from "./WorkspaceLaunch";
import type { EnvironmentItem } from "./project-client";
import React, { useEffect, useState } from "react";
import { Button, Dialog, DialogContent } from "./components/ui";
import type { PraxisControlHost } from "./contracts";
import {
  createEnvironment,
  createEnvironmentBlueprint,
  createEnvironmentIdempotencyKey,
  type RepositoryBindingItem,
} from "./project-client";

export const presets = [
  { stack: "nodejs", label: "Node.js / TS", workspaceDiskGiB: 20 },
  { stack: "python", label: "Python", workspaceDiskGiB: 20 },
  { stack: "go", label: "Go", workspaceDiskGiB: 20 },
  { stack: "fullstack", label: "全栈开发", workspaceDiskGiB: 20 },
];
type Preset = (typeof presets)[number];
type Suggestion = { binding: string; preset?: Preset; blocked?: "access" | "connection" | "permission"; message: string };
export function useSuggestion(host: PraxisControlHost, binding: string) {
  const [result, setResult] = useState<Suggestion>();
  useEffect(() => {
    setResult(undefined);
    if (!binding) return;
    const controller = new AbortController();
    const signal = controller.signal;
    async function load() {
      try {
        const response = await host.request({
          audience: "praxis-control",
          path: "/api/control-management/v1/git-repositories/stack",
          errorPresentation: "inline",
          init: {
            method: "POST",
            signal,
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              "Idempotency-Key": crypto.randomUUID(),
            },
            body: JSON.stringify({ repository_binding_id: binding }),
          },
        });
        if (response.status === 403 || response.status === 409) {
          const data = await response.json().catch(() => null);
          if (signal.aborted) return;
          if (response.status === 409) {
            setResult({ binding, blocked: "connection", message: "仓库绑定或 Git 连接不可用，请检查连接状态和凭据。" });
          } else if (data?.code === "control.repository_access_denied") {
            setResult({ binding, blocked: "access", message: "当前账号没有此仓库的读取权限。请核对仓库授权和 Git 平台访问权限。" });
          } else {
            setResult({ binding, blocked: "permission", message: "当前账号无权检查仓库，请联系管理员核对操作权限。" });
          }
          return;
        }
        if (!response.ok) throw new Error();
        const data = (await response.json()) as { profile: string; files: string[]; partial: boolean };
        const preset = presets.find((p) => p.stack === data.profile);
        const message =
          (data.partial ? "仅检查了部分目录。" : "") +
          (preset ? "根据 " + data.files.join("、") + " 推荐 " + preset.label : "未识别项目类型，请手动选择。");
        if (!signal.aborted) setResult({ binding, preset, message });
      } catch {
        if (!signal.aborted) setResult({ binding, message: "无法读取仓库目录，请手动选择。" });
      }
    }
    void load();
    return () => controller.abort();
  }, [host, binding]);
  return result?.binding === binding ? result : undefined;
}
export function BlueprintPicker({
  binding,
  suggestion,
  value,
  pick,
  disabled,
}: {
  binding: string;
  suggestion?: Suggestion;
  value: string;
  pick(p: Preset): void;
  disabled?: boolean;
}) {
  const group = React.useId();
  return (
    <fieldset className="pc-toolchains" disabled={disabled || !!suggestion?.blocked}>
      <legend>开发工具链</legend>
      {binding && <p role="status">{suggestion?.message ?? "正在识别仓库，可直接手动选择…"}</p>}
      <div>
        {presets.map(p => (
          <label key={p.stack}>
            <input type="radio" name={group} value={p.stack} checked={p.stack === value} onChange={() => pick(p)} />
            <span>{p.label}</span>
            <small>{p.workspaceDiskGiB} GiB</small>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function QuickEnvironment({
  host,
  binding,
  close,
  complete,
}: {
  host: PraxisControlHost;
  binding: RepositoryBindingItem;
  close(): void;
  complete(message: string): void;
}) {
  const suggestion = useSuggestion(host, binding.repositoryBindingId);
  const [manual, setManual] = useState<Preset>();
  const selected = manual ?? suggestion?.preset;
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [environment, setEnvironment] = useState<EnvironmentItem>();
  const [published, setPublished] = useState(false);
  const [attempt] = useState(() => ({
    id: crypto.randomUUID(),
    blueprint: createEnvironmentIdempotencyKey("blueprint"),
    environment: createEnvironmentIdempotencyKey("environment"),
  }));
  const blueprintId = "bp-" + attempt.id,
    environmentId = "env-" + attempt.id;
  const name = binding.repositoryPath.slice(-100);
  async function create() {
    if (!selected || busy || !suggestion || suggestion.blocked) return;
    setBusy(true);
    setFailure("");
    setManual(selected);
    let created = published;
    try {
      if (!created) {
        await createEnvironmentBlueprint(
          host,
          {
            blueprintId,
            version: 1,
            displayName: name + " · " + selected.label,
            repositoryBindingId: binding.repositoryBindingId,
            executionProfile: "standard",
            workspaceDiskBytes: selected.workspaceDiskGiB * 1024 ** 3,
            codingAgentProvider: "codex-acp",
            codingAgentMode: "smart_approve",
            requestedModelId: "",
          },
          attempt.blueprint,
        );
        created = true;
        setPublished(true);
      }
      const result = await createEnvironment(
        host,
        { environmentId, displayName: name + " · " + selected.label + " 研发环境", blueprintId, blueprintVersion: 1 },
        attempt.environment,
      );
      if (canLaunch(host) && host.userId === result.ownerUserId) {
        setEnvironment(result);
        return;
      }
      complete("已为 " + name + " 创建 " + selected.label + " 研发环境。");
    } catch {
      setFailure(
        created ? "蓝图已发布，创建环境失败。可直接重试。" : "发布蓝图失败，请检查仓库绑定和运行配置后重试。",
      );
    } finally {
      setBusy(false);
    }
  }
  if (environment)
    return (
      <WorkspaceLaunch
        host={host}
        environment={environment}
        close={() => complete("已创建 " + environment.displayName)}
      />
    );
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v && !busy) close();
      }}
    >
      <DialogContent
        title="从仓库创建环境"
        description={binding.repositoryPath + " · " + binding.defaultBranch}
        closeLabel="关闭"
      >
        <BlueprintPicker
          binding={binding.repositoryBindingId}
          suggestion={suggestion}
          value={selected?.stack ?? ""}
          pick={setManual}
          disabled={busy || published || !!failure}
        />
        {failure && (
          <p className="pc-inline-error" role="alert">
            {failure}
          </p>
        )}
        <div className="pc-dialog__actions">
          <Button onClick={close} disabled={busy}>
            取消
          </Button>
          {suggestion?.blocked === "access" && host.openWorkflow && (
            <Button variant="primary" onClick={() => {
              close();
              host.openWorkflow?.("repository", binding.repositoryBindingId);
            }}>权限管理</Button>
          )}
          {!suggestion?.blocked && <Button variant="primary" disabled={!selected || busy || !suggestion} onClick={() => void create()}>
            {busy ? "创建中…" : failure ? "重试" : canLaunch(host) && host.userId ? "创建并启动" : "创建环境"}
          </Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
