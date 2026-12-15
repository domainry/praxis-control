import { listWorkspaces, listRuntimes, listGitConnections, listRepositoryBindings, listEnvironmentBlueprints, type Page } from "./project-client";
import { controlCapability, type PraxisControlHost } from "./contracts";
import type { Choice } from "./choice";

const defaults = { pageSize: 100, sort: "updated_at", direction: "desc" } as const;

async function pages<T>(fetchPage: (page: number) => Promise<Page<T>>, signal: AbortSignal) {
  const rows: T[] = [];
  for (let page = 1; ; page++) {
    signal.throwIfAborted();
    const result = await fetchPage(page);
    rows.push(...result.items);
    if (rows.length >= result.total || !result.items.length) return rows;
  }
}

export async function provideChoices(host: PraxisControlHost & { userId: string }, kind: string, signal: AbortSignal): Promise<Choice[]> {
  if (kind !== "workspaces") throw new Error("unknown_choice");
  const items = await pages(page => listWorkspaces(host, { ...defaults, page, userId: host.userId }, signal), signal);
  return items.filter(item => item.userId === host.userId && item.state !== "deleting").map(item =>
    ({ value: item.workspaceId, label: item.workspaceId, detail: item.relativePath + " · " + item.executionProfile }));
}

export async function workspaceChoices(host: PraxisControlHost, signal: AbortSignal, userId?: string) {
  const items = await pages(page => listWorkspaces(host, { ...defaults, page, userId: userId || undefined }, signal), signal);
  return items.map(item => ({ value: item.workspaceId, label: item.workspaceId, detail: item.relativePath + " · " + item.userId }));
}

export async function connectionOptions(host: PraxisControlHost, signal: AbortSignal, onlyActive: boolean) {
  const values = await pages(page => listGitConnections(host, { ...defaults, page, active: onlyActive ? "true" : undefined }, signal), signal);
  return values.filter(item => !onlyActive || item.active).map(item => ({
    value: item.connectionId, label: item.connectionId, detail: item.provider + " · " + item.upstreamOrigin,
  }));
}

export async function bindingOptions(host: PraxisControlHost, signal: AbortSignal) {
  const values = await pages(page => listRepositoryBindings(host, { ...defaults, page, active: "true" }, signal), signal);
  return values.filter(item => item.active).map(item => ({
    value: item.repositoryBindingId, label: item.repositoryPath, detail: item.connectionId + " · " + item.defaultBranch + " · " + item.repositoryBindingId,
  }));
}

export function activeBlueprints(host: PraxisControlHost, signal: AbortSignal) {
  return pages(page => listEnvironmentBlueprints(host, { ...defaults, page, active: "true" }, signal), signal);
}

export async function profileChoices(host: PraxisControlHost, signal: AbortSignal) {
  if (!host.hasCapability(controlCapability)) return [];
  const rows = await pages(page => listRuntimes(host, { ...defaults, page }, signal), signal);
  return distinct(rows.map(item => item.executionProfile));
}

export function distinct(values: string[]): Choice[] {
  return [...new Set(values.filter(Boolean))].map(value => ({ value, label: value }));
}
