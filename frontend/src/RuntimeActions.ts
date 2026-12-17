import { listRuntimes, type RuntimeItem } from "./project-client";
import type { PraxisControlHost } from "./contracts";
import { canLaunch, pause, WorkspaceFailure } from "./WorkspaceLaunch";
type RuntimeAction = "start" | "stop" | "restart" | "delete";
export type RuntimeSelection = { item: RuntimeItem; action: RuntimeAction; runtime: true };
const labels = { start: "启动", stop: "停止", restart: "重启", delete: "销毁" };
function available(host: PraxisControlHost, item: RuntimeItem): RuntimeAction[] {
  if (!host.hasCapability("code.control_resources.read") || !canLaunch(host) || host.userId !== item.userId)
    return [];
  switch (item.state) {
    case "ready":
      return ["stop", "restart"];
    case "stopped":
      return ["start", "delete"];
    case "failed":
      return ["start"];
    default:
      return [];
  }
}
export function runtimeButtons(
  host: PraxisControlHost,
  item: RuntimeItem,
  select: (value: RuntimeSelection) => void,
) {
  return available(host, item).map((action) => ({
    key: action,
    label: labels[action],
    danger: action === "delete",
    onClick: () => select({ action, item, runtime: true }),
  }));
}
async function readRuntime(host: PraxisControlHost, item: RuntimeItem, signal: AbortSignal) {
  // Control reserves one runtime per tenant/user. Never infer deletion from a filtered page.
  const page = await listRuntimes(
    host,
    { page: 1, pageSize: 100, sort: "updated_at", direction: "desc", userId: item.userId },
    signal,
  );
  if (page.total !== page.items.length || page.items.some((row) => row.userId !== item.userId))
    throw new WorkspaceFailure("无法核对实例列表。");
  const result = page.items.find((row) => row.runtimeId === item.runtimeId);
  if (
    result &&
    (result.fencingRevision !== item.fencingRevision ||
      result.createdAtMilliseconds !== item.createdAtMilliseconds)
  )
    throw new WorkspaceFailure("实例已被替换，请刷新。");
  return result;
}
export async function operateRuntime(
  host: PraxisControlHost,
  { action, item }: RuntimeSelection,
  signal: AbortSignal,
  progress: (label: string) => void,
) {
  if (!available(host, item).includes(action)) throw new WorkspaceFailure("当前状态或权限不允许操作。");
  const current = await readRuntime(host, item, signal);
  if (current?.state !== item.state) throw new WorkspaceFailure("实例状态已变化，请刷新。");
  const steps: RuntimeAction[] = action === "restart" ? ["stop", "start"] : [action];
  for (const step of steps) {
    signal.throwIfAborted();
    progress("正在" + labels[step] + "运行实例");
    const response = await host.request({
      audience: "praxis-control",
      path: "/api/control-management/v1/runtimes/action",
      init: {
        method: "POST",
        signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Idempotency-Key": "runtime-" + crypto.randomUUID(),
        },
        body: JSON.stringify({
          runtime_id: item.runtimeId,
          execution_profile: item.executionProfile,
          fencing_revision: item.fencingRevision,
          action: step,
        }),
      },
    });
    if (!response.ok)
      throw new WorkspaceFailure(
        response.status === 403
          ? "缺少实例操作权限。"
          : response.status === 409
            ? step === "delete"
              ? "请确认实例已停止且没有关联工作区。"
              : "请检查实例状态、工作区及运行中的任务，稍后重试。"
            : "服务暂不可用。",
      );
    const accepted = (await response.json()) as { runtime_id: string; action: string };
    if (accepted.runtime_id !== item.runtimeId || accepted.action !== step)
      throw new WorkspaceFailure("实例操作回执不匹配。");
    for (;;) {
      const row = await readRuntime(host, item, signal);
      if (!row) {
        if (step === "delete") return;
        throw new WorkspaceFailure("实例不存在。");
      }
      if ((step === "start" && row.state === "ready") || (step === "stop" && row.state === "stopped")) break;
      if (row.state === "failed") throw new WorkspaceFailure("实例操作失败，请查看节点状态。");
      await pause(signal);
    }
  }
}
