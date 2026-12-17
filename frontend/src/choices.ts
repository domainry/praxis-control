import { ApiFailure, repositoryRevision, listWorkspaces, listRuntimes, listGitConnections, listRepositoryBindings, listEnvironmentBlueprints, type Page } from "./project-client";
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
  if (kind !== "workspaces"&&kind!=="playgroundWorkspaces") throw new Error("unknown_choice");
  const items = await pages(page => listWorkspaces(host, { ...defaults, page, userId: host.userId }, signal), signal);
  if(kind==="playgroundWorkspaces")return items.filter(item=>item.userId===host.userId&&item.state==="ready").map(item=>({
    value:item.workspaceId,label:item.relativePath+" · "+item.executionProfile,meta:{runtimeId:item.runtimeId},
  }));
  return items.filter(item => item.userId === host.userId && item.state !== "deleting").map(item =>
    ({ value: item.workspaceId, label: item.workspaceId, detail: item.relativePath + " · " + item.executionProfile }));
}

export async function workspaceChoices(host: PraxisControlHost, signal: AbortSignal, userId?: string) {
  const items = await pages(page => listWorkspaces(host, { ...defaults, page, userId: userId || undefined }, signal), signal);
  return items.map(item => ({ value: item.workspaceId, label: item.workspaceId, detail: item.relativePath + " · " + item.userId }));
}

export async function bindingCredentials(host: PraxisControlHost, connectionId: string, signal: AbortSignal) {
  const connections = await pages(page => listGitConnections(host, { ...defaults, page, active: "true" }, signal), signal);
  const connection = connections.find(item => item.connectionId === connectionId && item.active);
  if (!connection) throw new ApiFailure(404, "not_found");
  if (connection.provider === "public") return undefined;
  const { gitSecrets, gitGrants } = host.choices ?? {};
  if (!host.issueRouteGrant || !gitSecrets || !gitGrants) throw new ApiFailure(403, "forbidden");
  const secrets = await gitSecrets(signal);
  secrets.sort((a,b) => Number(b.label === "git-"+connectionId) - Number(a.label === "git-"+connectionId));
  for (const secret of secrets) {
    for (const grant of await gitGrants(signal, secret.value)) {
      if (await repositoryRevision(connection.provider, connection.upstreamOrigin, secret.value, grant.value) === connection.revision) {
        return {secretId: secret.value, connectionRevision: connection.revision};
      }
    }
  }
  throw new ApiFailure(403, "forbidden");
}

export async function connectionOptions(host: PraxisControlHost, signal: AbortSignal, onlyActive: boolean) {
  const values = await pages(page => listGitConnections(host, { ...defaults, page, active: onlyActive ? "true" : undefined }, signal), signal);
  return values.filter(item => !onlyActive || item.active).map(item => ({
    value: item.connectionId, label: item.connectionId, detail: item.provider + " · " + item.upstreamOrigin,
  }));
}

export async function disabledRepository(host: PraxisControlHost, bindingId: string, signal: AbortSignal) {
  for (let page = 1; ; page++) {
    signal.throwIfAborted();
    const result = await listRepositoryBindings(host, { ...defaults, page, active: "false" }, signal);
    const item = result.items.find(row => row.repositoryBindingId === bindingId && !row.active);
    if (item || !result.items.length || page * defaults.pageSize >= result.total) return item;
  }
}

export async function bindingOptions(host: PraxisControlHost, signal: AbortSignal) {
  const values = await pages(page => listRepositoryBindings(host, { ...defaults, page, active: "true" }, signal), signal);
  return values.filter(item => item.active).map(item => ({
    value: item.repositoryBindingId, label: item.repositoryPath, detail: item.defaultBranch + " · " + item.connectionId,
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

export async function boundRepositories(host: PraxisControlHost, connectionId: string, signal: AbortSignal) {
  const bindings = await pages(page => listRepositoryBindings(host, {...defaults, connectionId, page}, signal),signal);
  return new Set(bindings.map(item => item.repositoryPath));
}
