import React, { useState, useEffect } from "react";
import { disabledRepository } from "./choices";
import { controlRepositoryReadCapability, type PraxisControlHost } from "./contracts";
import type { EnvironmentItem } from "./project-client";
import { Button, Dialog, DialogContent } from "./components/ui";

export function canLaunch(host: PraxisControlHost) {
  return host.hasCapability("code.workspaces.read") && host.hasCapability("code.workspaces.manage");
}
export type Workspace = {
  workspaceId: string;
  status: string;
  createdAt: number;
  activeRuntimeId?: string;
  spec: { environmentId?: string };
};
type ResponseData =
  | { result: "workspace"; data: Workspace }
  | { result: "workspace_list"; data: { items: Workspace[]; nextCursor: string | null } }
  | { result: "accepted"; data: { workspaceId: string; commandId: string } };
export class WorkspaceFailure extends Error {}
class InvalidRequest extends WorkspaceFailure {}
export async function workspaceCommand(
  host: PraxisControlHost,
  command: string,
  params: { commandId?: string; workspaceId?: string; [key: string]: unknown },
  signal: AbortSignal,
) {
  const response = await host.request({
    audience: "praxis-control",
    path: "/api/code/v1/workspaces/command",
    init: {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(params.commandId ? { "Idempotency-Key": params.commandId } : {}),
      },
      body: JSON.stringify({ command, params }),
    },
  });
  if (response.status === 404 && command === "get") {
    const failure = (await response.json()) as { code?: string };
    if (failure.code === "control.workspace_not_found") return undefined;
  }
  if (response.status === 400)
    throw new InvalidRequest("请确认环境模板和关联仓库已启用，且你有仓库访问权限。");
  if (!response.ok)
    throw new WorkspaceFailure(
      response.status === 403
        ? "缺少开发环境操作权限。"
        : response.status === 409
          ? "资源状态冲突，请刷新后重试。"
          : "Control 服务暂不可用。",
    );
  const result = (await response.json()) as ResponseData;
  if (
    command === "get"
      ? result.result === "workspace" && result.data.workspaceId === params.workspaceId
      : command === "list"
        ? result.result === "workspace_list" && Array.isArray(result.data.items)
        : result.result === "accepted" &&
          result.data.workspaceId === params.workspaceId &&
          result.data.commandId === params.commandId
  )
    return result;
  throw new WorkspaceFailure("服务返回的开发环境或命令不匹配。");
}
export async function getWorkspace(host: PraxisControlHost, workspaceId: string, signal: AbortSignal) {
  const res = await workspaceCommand(host, "get", { workspaceId }, signal);
  if (res?.result === "workspace") return res.data;
}
export function pause(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, 1500);
    function stop() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener("abort", stop, { once: true });
  });
}
export async function findWorkspace(host: PraxisControlHost, signal: AbortSignal, by: { workspaceId: string } | { environmentId: string }) {
  let cursor: string | null = null;
  const seen = new Set<string>();
  let candidate: Workspace | undefined;
  do {
    const result: ResponseData | undefined = await workspaceCommand(host, "list", { cursor, limit: 100 }, signal);
    if (result?.result !== "workspace_list") throw new WorkspaceFailure("无法核对已有开发环境。");
    for (const row of result.data.items) {
      if ("workspaceId" in by) {
        if (row.workspaceId === by.workspaceId) return row;
        continue;
      }
      if (row.spec.environmentId !== by.environmentId || row.status === "deleting") continue;
      if (row.status === "ready" && row.activeRuntimeId) return row;
      candidate ??= row;
    }
    cursor = result.data.nextCursor;
    if (cursor && seen.has(cursor)) throw new WorkspaceFailure("开发环境分页重复。");
    if (cursor) seen.add(cursor);
  } while (cursor);
  return candidate;
}

export async function launch(
  host: PraxisControlHost,
  env: EnvironmentItem,
  id: string,
  signal: AbortSignal,
  stage: (label: string) => void,
) {
  if (!env.active || !canLaunch(host) || host.userId !== env.ownerUserId)
    throw new WorkspaceFailure("只能启动自己的有效环境。");
  stage("检查已有开发环境");
  const ws = await findWorkspace(host, signal, { environmentId: env.environmentId });
  const workspaceId = ws?.workspaceId ?? "ws-" + id;
  if (!ws) {
    stage("创建并启动开发环境");
    await workspaceCommand(
      host,
      "create",
      {
        commandId: "create-" + id,
        workspaceId,
        spec: { environmentId: env.environmentId, displayName: env.displayName },
        preferredNodeId: null,
      },
      signal,
    );
  } else if (["stopped", "sleeping", "failed", "unavailable"].includes(ws.status)) {
    stage("启动已有开发环境");
    await workspaceCommand(
      host,
      ws.status === "sleeping" ? "resume" : "start",
      { workspaceId, commandId: crypto.randomUUID() },
      signal,
    );
  }
  stage("等待开发环境就绪");
  for (;;) {
    signal.throwIfAborted();
    const current = await getWorkspace(host, workspaceId, signal);
    if (!current || current.spec.environmentId !== env.environmentId)
      throw new WorkspaceFailure("无法确认环境归属，请刷新后重试。");
    if (current.status === "ready" && current.activeRuntimeId) return workspaceId;
    if (current.status === "unavailable") throw new WorkspaceFailure("开发环境不可用，请检查运行实例及仓库连接后继续。");
    if (["failed", "stopped", "sleeping", "deleting", "stopping"].includes(current.status))
      throw new WorkspaceFailure("开发环境状态为 " + current.status + "，请检查运行实例。");
    await pause(signal);
  }
}

export function WorkspaceLaunch({
  host,
  environment,
  bindingId,
  redirect = false,
  close,
}: {
  host: PraxisControlHost;
  environment: EnvironmentItem;
  bindingId?: string;
  redirect?: boolean;
  close(): void;
}) {
  const [id] = useState(() => crypto.randomUUID());
  const [step, setStep] = useState("检查已有开发环境");
  const [failure, setFailure] = useState("");
  const [ready, setReady] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(120000)]);
    setFailure("");
    void launch(host, environment, id, signal, (label) => {
      if (!signal.aborted) setStep(label);
    }).then(
      (value) => {
        if (signal.aborted) return;
        setReady(value);
        if (redirect) window.location.assign("/code/?workspace=" + encodeURIComponent(value));
      },
      async (error) => {
        if (error instanceof InvalidRequest && bindingId && host.hasCapability(controlRepositoryReadCapability)) {
          const repo = await disabledRepository(host, bindingId, signal).catch(() => undefined);
          if (controller.signal.aborted) return;
          if (repo) {
            setFailure("关联仓库 " + repo.repositoryPath + " 已停用。请联系管理员恢复仓库访问，或选择其他环境。");
            return;
          }
        }
        if (!controller.signal.aborted)
          setFailure(
            signal.aborted
              ? "等待超时，后台可能仍在启动。"
              : error instanceof WorkspaceFailure
                ? error.message
                : "网络异常，请重试。",
          );
      },
    );
    return () => controller.abort();
  }, [host, environment, id, retry, redirect, bindingId]);
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent
        title={environment.displayName}
        description="关闭窗口不会停止已提交的任务，可从环境列表继续。"
        closeLabel="关闭"
      >
        {failure ? (
          <p role="alert" className="pc-inline-error">
            {step}失败。{failure}
          </p>
        ) : (
          <p role="status">{ready ? "开发环境已就绪" : step + "…"}</p>
        )}
        <div className="pc-dialog__actions">
          <Button onClick={close}>关闭</Button>
          {failure && (
            <Button variant="primary" onClick={() => setRetry((v) => v + 1)}>
              继续
            </Button>
          )}
          {ready && (
            <a
              className="pc-button pc-button--primary"
              href={"/code/?workspace=" + encodeURIComponent(ready)}
              target="_blank"
              rel="noopener noreferrer"
            >
              打开工作台
            </a>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
