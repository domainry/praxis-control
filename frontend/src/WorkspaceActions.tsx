import { operateRuntime, type RuntimeSelection } from "./RuntimeActions";
import React, { useEffect, useState, useRef } from "react";
import type { PraxisControlHost } from "./contracts";
import type { WorkspaceItem } from "./project-client";
import { Button, Dialog, DialogContent, Input } from "./components/ui";
import { canLaunch, findWorkspace, getWorkspace, pause, workspaceCommand, WorkspaceFailure } from "./WorkspaceLaunch";

const labels = { start: "启动", resume: "唤醒", stop: "停止", restart: "重启", delete: "销毁" };
export type WorkspaceAction = keyof typeof labels;
export type WorkspaceSelection = { item: WorkspaceItem; action: WorkspaceAction };
export function availableActions(host: PraxisControlHost, item: WorkspaceItem): WorkspaceAction[] {
  if (!canLaunch(host) || host.userId !== item.userId) return [];
  switch (item.state) {
    case "ready":
      return ["stop", "restart", "delete"];
    case "stopped":
    case "unavailable":
    case "failed":
      return ["start", "delete"];
    case "sleeping":
      return ["resume", "delete"];
    default:
      return [];
  }
}
export function workspaceButtons(
  host: PraxisControlHost,
  item: WorkspaceItem,
  select: (v: WorkspaceSelection) => void,
) {
  return availableActions(host, item).map((action) => ({
    key: action,
    label: labels[action],
    danger: action === "delete",
    onClick: () => select({ action, item }),
  }));
}
export async function operateWorkspace(
  host: PraxisControlHost,
  { action, item }: WorkspaceSelection,
  signal: AbortSignal,
  progress: (s: string) => void,
) {
  if (!availableActions(host, item).includes(action)) throw new WorkspaceFailure("当前状态或权限不允许操作。");
  const workspaceId = item.workspaceId;
  const current = await getWorkspace(host, workspaceId, signal);
  if (
    !current ||
    current.status !== item.state ||
    current.activeRuntimeId !== item.runtimeId ||
    current.createdAt !== item.createdAtMilliseconds
  )
    throw new WorkspaceFailure("工作区已变化，请刷新后重试。");
  const steps: WorkspaceAction[] = action === "restart" ? ["stop", "start"] : [action];
  for (const step of steps) {
    signal.throwIfAborted();
    progress("正在" + labels[step] + "工作区");
    await workspaceCommand(
      host,
      step,
      { workspaceId, commandId: crypto.randomUUID(), ...(step === "delete" ? { deleteData: true } : {}) },
      signal,
    );
    const expected = step === "stop" ? "stopped" : "ready";
    for (;;) {
      signal.throwIfAborted();
      // A successful deletion makes get return 404, which the console reports as a page error.
      const result = step === "delete"
        ? await findWorkspace(host, signal, { workspaceId })
        : await getWorkspace(host, workspaceId, signal);
      if (!result) {
        if (step === "delete") return;
        throw new WorkspaceFailure("工作区不存在。");
      }
      if (result.activeRuntimeId !== item.runtimeId || result.createdAt !== current.createdAt)
        throw new WorkspaceFailure("工作区已被替换。");
      if (step !== "delete" && result.status === expected) break;
      if (result.status === "failed") throw new WorkspaceFailure("工作区操作失败，请检查运行实例。");
      await pause(signal);
    }
  }
}
export function WorkspaceActionDialog({
  host,
  selection,
  close,
}: {
  host: PraxisControlHost;
  selection: WorkspaceSelection | RuntimeSelection;
  close(): void;
}) {
  const { item, action } = selection;
  const runtime = "runtime" in selection;
  const id = runtime ? selection.item.runtimeId : selection.item.workspaceId;
  const resource = runtime ? "运行实例" : "工作区";
  const [confirmation, setConfirmation] = useState("");
  const [step, setStep] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  async function run() {
    if (step || (action === "delete" && confirmation !== id)) return;
    setStep("正在核对" + resource);
    const controller = new AbortController();
    pending.current = controller;
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(120000)]);
    try {
      if (runtime) await operateRuntime(host, selection, signal, setStep);
      else await operateWorkspace(host, selection, signal, setStep);
      setDone(true);
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          signal.aborted
            ? "等待超时，请刷新核对实际状态。"
            : e instanceof WorkspaceFailure
              ? e.message
              : "无法核对操作结果，请刷新后重试。",
        );
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent
        title={labels[action] + resource}
        description={runtime ? id : id + " · " + item.runtimeId}
        closeLabel="关闭"
      >
        {done ? (
          <p role="status">
            已{labels[action]}
            {resource}并核对结果。
          </p>
        ) : error ? (
          <p role="alert">
            {step}时出错。{error}
          </p>
        ) : step ? (
          <p role="status">
            {step}… 已提交的命令会继续执行。
            {action === "restart" ? "停止等待可能使重启停在已停止状态，可手动启动。" : ""}
          </p>
        ) : action === "delete" ? (
          <>
            <p>
              {runtime
                ? "只允许销毁已经停止且没有关联工作区的实例。将移除计算资源与实例记录，保留持久数据卷。实例 ID 无法恢复。"
                : "将删除此工作区的本地目录和未推送的修改，无法撤销。远端仓库、其他工作区和共享实例保留。"}
            </p>
            <label>
              输入{resource} ID 确认销毁
              <Input value={confirmation} onChange={(e) => setConfirmation(e.target.value)} autoComplete="off" />
            </label>
          </>
        ) : runtime ? (
          <p>
            {action === "start" ? "将重新分配计算资源。" : "请先停止此实例的所有工作区，确认任务已经结束。"}
            {action === "restart" ? "确认实例已停止后将再次启动。" : ""}持久数据卷会保留。
          </p>
        ) : (
          <p>
            {action === "restart"
              ? "先停止工作区，确认已停止后再次启动。"
              : action === "stop"
                ? "将暂停当前工作区，请先保存进行中的任务。"
                : "将启动此工作区，必要时唤醒运行实例。"}
            工作区文件会保留。
          </p>
        )}
        <div className="pc-dialog__actions">
          {step && !done && !error && <Button onClick={close}>停止等待并刷新</Button>}
          {(!step || done || error) && <Button onClick={close}>{step ? "关闭并刷新" : "取消"}</Button>}
          {!step && (
            <Button
              variant="primary"
              disabled={action === "delete" && confirmation !== id}
              onClick={() => void run()}
            >
              确认{labels[action]}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
