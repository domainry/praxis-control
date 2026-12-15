import { connectionOptions } from "./choices";
import { EmptyResults, PageIntro } from "./components/PageIntro";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ChevronRight, Plus, RefreshCw } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Badge, Button, Checkbox, Dialog, DialogContent, Field, Input, RowActions, Select, SelectOption, SheetContent } from "./components/ui";
import {
  ApiFailure, createEnvironment, createEnvironmentBlueprint, createEnvironmentIdempotencyKey, createGitConnection, createRepositoryBinding, createRepositoryIdempotencyKey, listGitConnections, listRepositoryBindings,
  type ActiveFilter, type GitConnectionItem, type GitConnectionQuery, type GitConnectionSortField, type GitProvider, type Page,
  type RepositoryAccess, type RepositoryBindingItem, type RepositoryBindingQuery, type RepositoryBindingSortField,
} from "./project-client";
import {
  controlEnvironmentBlueprintManageCapability, controlEnvironmentManageCapability, controlRepositoryBindingManageCapability, controlRepositoryConnectionManageCapability, type PraxisControlHost,
} from "./contracts";
import { translator, type Translator } from "./i18n";

type RepositoryTab = "connections" | "bindings";
type LoadState<T> = { loading: boolean; value?: Page<T>; error?: ApiFailure };
type ConnectionDraft = { provider: string; active: string };
type BindingDraft = { connectionId: string; access: string; active: string };

const initialConnectionQuery: GitConnectionQuery = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };
const initialBindingQuery: RepositoryBindingQuery = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };
const emptyConnectionDraft: ConnectionDraft = { provider: "", active: "" };
const emptyBindingDraft: BindingDraft = { connectionId: "", access: "", active: "" };

export function RepositoryManagementPage({ host }: { host: PraxisControlHost }) {
  const t = useMemo(() => translator(host.locale), [host.locale]);
  const [tab, setTab] = useState<RepositoryTab>("connections");
  const [connectionQuery, setConnectionQuery] = useState<GitConnectionQuery>(initialConnectionQuery);
  const [bindingQuery, setBindingQuery] = useState<RepositoryBindingQuery>(initialBindingQuery);
  const [connectionDraft, setConnectionDraft] = useState<ConnectionDraft>(emptyConnectionDraft);
  const [bindingDraft, setBindingDraft] = useState<BindingDraft>(emptyBindingDraft);
  const [connectionState, setConnectionState] = useState<LoadState<GitConnectionItem>>({ loading: true });
  const [bindingState, setBindingState] = useState<LoadState<RepositoryBindingItem>>({ loading: false });
  const [selectedConnection, setSelectedConnection] = useState<GitConnectionItem>();
  const [selectedBinding, setSelectedBinding] = useState<RepositoryBindingItem>();
  const [connectionDialog, setConnectionDialog] = useState(false);
  const [bindingDialog, setBindingDialog] = useState(false);
  const [initialBindingConnectionId, setInitialBindingConnectionId] = useState<string>();
  const [success, setSuccess] = useState<"connection" | "binding" | string>();
  const [quickEnvBusy, setQuickEnvBusy] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    if (tab === "connections") {
      setConnectionState((current) => ({ ...current, loading: true, error: undefined }));
      listGitConnections(host, connectionQuery, controller.signal).then(
        (value) => setConnectionState({ loading: false, value }),
        (error: unknown) => { if (!controller.signal.aborted) setConnectionState((current) => repositoryFailureState(current, error)); },
      );
    } else {
      setBindingState((current) => ({ ...current, loading: true, error: undefined }));
      listRepositoryBindings(host, bindingQuery, controller.signal).then(
        (value) => setBindingState({ loading: false, value }),
        (error: unknown) => { if (!controller.signal.aborted) setBindingState((current) => repositoryFailureState(current, error)); },
      );
    }
    return () => controller.abort();
  }, [host, tab, connectionQuery, bindingQuery, attempt]);

  const canCreateConnection = host.hasCapability(controlRepositoryConnectionManageCapability);
  const canCreateBinding = host.hasCapability(controlRepositoryBindingManageCapability);
  const canQuickEnv = host.hasCapability(controlEnvironmentBlueprintManageCapability) && host.hasCapability(controlEnvironmentManageCapability);

  async function quickCreateEnvironment(binding: RepositoryBindingItem) {
    setQuickEnvBusy(binding.repositoryBindingId);
    try {
      const base = slugId(binding.repositoryPath.replace("/", "-"));
      const ts = Date.now().toString(36).slice(-4);
      const blueprintId = `bp-${base}-${ts}`.slice(0, 120);
      const environmentId = `env-${base}-${ts}`.slice(0, 120);
      await createEnvironmentBlueprint(host, {
        blueprintId,
        version: 1,
        displayName: `${binding.repositoryPath} 开发蓝图`,
        repositoryBindingId: binding.repositoryBindingId,
        executionProfile: "standard",
        workspaceDiskBytes: 20 * 1024 ** 3,
        codingAgentProvider: "codex-acp",
        codingAgentMode: "smart_approve",
        requestedModelId: "",
      }, createEnvironmentIdempotencyKey("blueprint"));
      await createEnvironment(host, {
        environmentId,
        displayName: `${binding.repositoryPath} 研发环境`,
        blueprintId,
        blueprintVersion: 1,
      }, createEnvironmentIdempotencyKey("environment"));
      setSuccess(`已为 ${binding.repositoryPath} 一键创建蓝图 (${blueprintId}) 与研发环境 (${environmentId})，可前往「环境」页查看。`);
    } catch {
      setSuccess(`一键创建环境失败，请确认已配置可用节点或前往「环境」页手动创建。`);
    } finally {
      setQuickEnvBusy(undefined);
    }
  }
  const activeState = tab === "connections" ? connectionState : bindingState;

  function switchTab(next: RepositoryTab) {
    setTab(next); setSuccess(undefined); setSelectedConnection(undefined); setSelectedBinding(undefined);
  }

  function applyConnectionFilters(event: React.FormEvent) {
    event.preventDefault();
    setConnectionQuery((current) => ({
      ...current, page: 1,
      ...(connectionDraft.provider ? { provider: connectionDraft.provider as GitProvider } : { provider: undefined }),
      ...(connectionDraft.active ? { active: connectionDraft.active as ActiveFilter } : { active: undefined }),
    }));
  }

  function applyBindingFilters(event: React.FormEvent) {
    event.preventDefault();
    const connectionId = bindingDraft.connectionId.trim();
    if (connectionId && !validIdentifier(connectionId)) return;
    setBindingQuery((current) => ({
      ...current, page: 1,
      ...(connectionId ? { connectionId } : { connectionId: undefined }),
      ...(bindingDraft.access ? { access: bindingDraft.access as RepositoryAccess } : { access: undefined }),
      ...(bindingDraft.active ? { active: bindingDraft.active as ActiveFilter } : { active: undefined }),
    }));
  }

  return <main className="pc-page">
    <header className="pc-page__header">
      <PageIntro title={t.text("repositoryTitle")} description={t.text("repositoryDescription")}
        help={t.text("repositoryBoundary")} scope={t.text("repositoryBoundaryDescription")} />
      <Button onClick={() => setAttempt((value) => value + 1)} disabled={activeState.loading}><RefreshCw aria-hidden="true" size={15} />{t.text("refresh")}</Button>
    </header>
    {success ? <p className="pc-success" role="status">{success === "connection" ? t.text("connectionCreated") : success === "binding" ? t.text("bindingCreated") : success}</p> : null}
    <div data-praxis-tabs role="tablist" aria-label={t.text("repositoryTitle")}>
      <Button variant="ghost" role="tab" id="repository-connections" aria-controls="repository-panel" tabIndex={tab === "connections" ? 0 : -1} aria-selected={tab === "connections"} onClick={() => switchTab("connections")}>{t.text("connections")}</Button>
      <Button variant="ghost" role="tab" id="repository-bindings" aria-controls="repository-panel" tabIndex={tab === "bindings" ? 0 : -1} aria-selected={tab === "bindings"} onClick={() => switchTab("bindings")}>{t.text("bindings")}</Button>
    </div>
    <section className="pc-workspace" id="repository-panel" role="tabpanel" aria-labelledby={`repository-${tab}`}>
      {tab === "connections" ? <>
        <ConnectionToolbar draft={connectionDraft} setDraft={setConnectionDraft} query={connectionQuery} setQuery={setConnectionQuery} apply={applyConnectionFilters} clear={() => { setConnectionDraft(emptyConnectionDraft); setConnectionQuery((current) => ({ ...current, page: 1, provider: undefined, active: undefined })); }} canCreate={canCreateConnection} create={() => setConnectionDialog(true)} t={t} />
        <ConnectionTable state={connectionState} t={t} retry={() => setAttempt((value) => value + 1)} select={setSelectedConnection} canCreateBinding={canCreateBinding} bindConnection={(connection) => { setInitialBindingConnectionId(connection.connectionId); setBindingDialog(true); }} />
        <RepositoryPagination state={connectionState} query={connectionQuery} setQuery={setConnectionQuery} t={t} />
      </> : <>
        <BindingToolbar host={host} draft={bindingDraft} setDraft={setBindingDraft} query={bindingQuery} setQuery={setBindingQuery} apply={applyBindingFilters} clear={() => { setBindingDraft(emptyBindingDraft); setBindingQuery((current) => ({ ...current, page: 1, connectionId: undefined, access: undefined, active: undefined })); }} canCreate={canCreateBinding} create={() => { setInitialBindingConnectionId(undefined); setBindingDialog(true); }} t={t} />
        <BindingTable state={bindingState} t={t} retry={() => setAttempt((value) => value + 1)} select={setSelectedBinding} canQuickEnv={canQuickEnv} quickEnvBusy={quickEnvBusy} onQuickEnv={(b) => { void quickCreateEnvironment(b); }} />
        <RepositoryPagination state={bindingState} query={bindingQuery} setQuery={setBindingQuery} t={t} />
      </>}
    </section>
    <CreateConnectionDialog open={connectionDialog} host={host} t={t} close={() => setConnectionDialog(false)} complete={() => { setConnectionDialog(false); setSuccess("connection"); setTab("connections"); setConnectionQuery((current) => ({ ...current, page: 1 })); setAttempt((value) => value + 1); }} />
    <CreateBindingDialog open={bindingDialog} initialConnectionId={initialBindingConnectionId} host={host} t={t} close={() => { setBindingDialog(false); setInitialBindingConnectionId(undefined); }} complete={() => { setBindingDialog(false); setInitialBindingConnectionId(undefined); setSuccess("binding"); setTab("bindings"); setBindingQuery((current) => ({ ...current, page: 1 })); setAttempt((value) => value + 1); }} />
    <ConnectionSheet value={selectedConnection} t={t} close={() => setSelectedConnection(undefined)} />
    <BindingSheet value={selectedBinding} t={t} close={() => setSelectedBinding(undefined)} />
  </main>;
}

function ConnectionToolbar({ draft, setDraft, query, setQuery, apply, clear, canCreate, create, t }: {
  draft: ConnectionDraft; setDraft(value: ConnectionDraft): void; query: GitConnectionQuery; setQuery(value: React.SetStateAction<GitConnectionQuery>): void;
  apply(event: React.FormEvent): void; clear(): void; canCreate: boolean; create(): void; t: Translator;
}) {
  return <form className="pc-toolbar" onSubmit={apply} aria-label={t.text("connectionFilters")}>
    <div className="pc-filter-grid">
      <label><span>{t.text("provider")}</span><Select value={draft.provider} onChange={(event) => setDraft({ ...draft, provider: event.target.value })}><SelectOption value="">{t.text("allProviders")}</SelectOption>{(["github", "gitlab", "gitea", "public"] as GitProvider[]).map((value) => <SelectOption value={value} key={value}>{t.text(value)}</SelectOption>)}</Select></label>
      <label><span>{t.text("status")}</span><Select value={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.value })}><SelectOption value="">{t.text("allStatuses")}</SelectOption><SelectOption value="true">{t.text("enabled")}</SelectOption><SelectOption value="false">{t.text("disabled")}</SelectOption></Select></label>
      <label><span>{t.text("sortBy")}</span><Select value={query.sort} onChange={(event) => setQuery((current) => ({ ...current, page: 1, sort: event.target.value as GitConnectionSortField }))}><SelectOption value="updated_at">{t.text("updated")}</SelectOption><SelectOption value="created_at">{t.text("created")}</SelectOption><SelectOption value="connection_id">{t.text("connectionId")}</SelectOption><SelectOption value="provider">{t.text("provider")}</SelectOption></Select></label>
      <label><span>{t.text("direction")}</span><Select value={query.direction} onChange={(event) => setQuery((current) => ({ ...current, page: 1, direction: event.target.value as "asc" | "desc" }))}><SelectOption value="desc">{t.text("descending")}</SelectOption><SelectOption value="asc">{t.text("ascending")}</SelectOption></Select></label>
    </div>
    <div className="pc-toolbar__controls"><div className="pc-toolbar__actions"><Button type="button" variant="ghost" onClick={clear}>{t.text("clearFilters")}</Button><Button type="submit">{t.text("applyFilters")}</Button>{canCreate ? <Button type="button" variant="primary" onClick={create}><Plus aria-hidden="true" size={15} />{t.text("newConnection")}</Button> : null}</div></div>
  </form>;
}

function BindingToolbar({ host, draft, setDraft, query, setQuery, apply, clear, canCreate, create, t }: {
  host: PraxisControlHost;
  draft: BindingDraft; setDraft(value: BindingDraft): void; query: RepositoryBindingQuery; setQuery(value: React.SetStateAction<RepositoryBindingQuery>): void;
  apply(event: React.FormEvent): void; clear(): void; canCreate: boolean; create(): void; t: Translator;
}) {
  const invalid = Boolean(draft.connectionId.trim()) && !validIdentifier(draft.connectionId.trim());
  return <form className="pc-toolbar" onSubmit={apply} aria-label={t.text("bindingFilters")}>
    <div className="pc-filter-grid">
      <label><span>{t.text("connectionId")}</span><praxis-choice config={{ label: t.text("connectionId"), value: draft.connectionId, custom: true,
      load: signal => connectionOptions(host, signal, false), onPick: connectionId => setDraft({ ...draft, connectionId }) }} /></label>
      <label><span>{t.text("access")}</span><Select value={draft.access} onChange={(event) => setDraft({ ...draft, access: event.target.value })}><SelectOption value="">{t.text("allAccessModes")}</SelectOption><SelectOption value="read_only">{t.text("read_only")}</SelectOption><SelectOption value="read_write">{t.text("read_write")}</SelectOption></Select></label>
      <label><span>{t.text("status")}</span><Select value={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.value })}><SelectOption value="">{t.text("allStatuses")}</SelectOption><SelectOption value="true">{t.text("enabled")}</SelectOption><SelectOption value="false">{t.text("disabled")}</SelectOption></Select></label>
      <label><span>{t.text("sortBy")}</span><Select value={query.sort} onChange={(event) => setQuery((current) => ({ ...current, page: 1, sort: event.target.value as RepositoryBindingSortField }))}><SelectOption value="updated_at">{t.text("updated")}</SelectOption><SelectOption value="created_at">{t.text("created")}</SelectOption><SelectOption value="repository_path">{t.text("repositoryPath")}</SelectOption><SelectOption value="access">{t.text("access")}</SelectOption></Select></label>
    </div>
    <div className="pc-toolbar__controls"><label><span>{t.text("direction")}</span><Select value={query.direction} onChange={(event) => setQuery((current) => ({ ...current, page: 1, direction: event.target.value as "asc" | "desc" }))}><SelectOption value="desc">{t.text("descending")}</SelectOption><SelectOption value="asc">{t.text("ascending")}</SelectOption></Select></label><div className="pc-toolbar__actions"><Button type="button" variant="ghost" onClick={clear}>{t.text("clearFilters")}</Button><Button type="submit" disabled={invalid}>{t.text("applyFilters")}</Button>{canCreate ? <Button type="button" variant="primary" onClick={create}><Plus aria-hidden="true" size={15} />{t.text("newBinding")}</Button> : null}</div></div>
    {invalid ? <p className="pc-filter-error" role="alert">{t.text("invalidFilter")}</p> : null}
  </form>;
}

function ConnectionTable({ state, t, retry, select, canCreateBinding, bindConnection }: { state: LoadState<GitConnectionItem>; t: Translator; retry(): void; select(value: GitConnectionItem): void; canCreateBinding: boolean; bindConnection(value: GitConnectionItem): void }) {
  const columns = useMemo<Array<ColumnDef<GitConnectionItem>>>(() => [
    { id: "connection", header: t.text("connectionId"), cell: ({ row }) => <PrimaryCell primary={row.original.connectionId} secondary={row.original.revision} /> },
    { id: "provider", header: t.text("provider"), cell: ({ row }) => t.text(row.original.provider) },
    { id: "origin", header: t.text("upstreamOrigin"), cell: ({ row }) => <code>{row.original.upstreamOrigin}</code> },
    { id: "credential", header: t.text("credentialState"), cell: ({ row }) => <Badge tone={row.original.credentialConfigured ? "success" : "neutral"}>{t.text(row.original.credentialConfigured ? "credentialConfigured" : "noCredential")}</Badge> },
    { id: "status", header: t.text("status"), cell: ({ row }) => <ActiveBadge active={row.original.active} t={t} /> },
    { id: "updated", header: t.text("updated"), cell: ({ row }) => <time dateTime={new Date(row.original.updatedAtMilliseconds).toISOString()}>{t.dateTime(row.original.updatedAtMilliseconds)}</time> },
    { id: "actions", header: t.text("actions"), cell: ({ row }) => <RowActions moreLabel={t.text("moreActions")} actions={[
      ...(canCreateBinding && row.original.active ? [{ key: "bind", label: t.text("bindRepository"), onClick: () => bindConnection(row.original) }] : []),
    ]} /> },
  ], [bindConnection, canCreateBinding, select, t]);
  return <RepositoryTable state={state} columns={columns} t={t} retry={retry} empty={t.text("emptyConnections")} loading={t.text("loadingConnections")} rowId={(value) => value.connectionId} select={select} mobile={(value) => <><div><ActiveBadge active={value.active} t={t} /><strong>{value.connectionId}</strong><ChevronRight aria-hidden="true" size={17} /></div><span>{t.text(value.provider)} · {value.upstreamOrigin}</span><small>{t.dateTime(value.updatedAtMilliseconds)}</small></>} />;
}

function BindingTable({ state, t, retry, select, canQuickEnv, quickEnvBusy, onQuickEnv }: { state: LoadState<RepositoryBindingItem>; t: Translator; retry(): void; select(value: RepositoryBindingItem): void; canQuickEnv: boolean; quickEnvBusy?: string; onQuickEnv(value: RepositoryBindingItem): void }) {
  const columns = useMemo<Array<ColumnDef<RepositoryBindingItem>>>(() => [
    { id: "repository", header: t.text("repositoryPath"), cell: ({ row }) => <PrimaryCell primary={row.original.repositoryPath} secondary={row.original.repositoryBindingId} /> },
    { id: "connection", header: t.text("connectionId"), cell: ({ row }) => <code>{row.original.connectionId}</code> },
    { id: "branch", header: t.text("defaultBranch"), cell: ({ row }) => row.original.defaultBranch || t.text("notSpecified") },
    { id: "access", header: t.text("access"), cell: ({ row }) => <Badge tone={row.original.access === "read_write" ? "warning" : "neutral"}>{t.text(row.original.access)}</Badge> },
    { id: "status", header: t.text("status"), cell: ({ row }) => <ActiveBadge active={row.original.active} t={t} /> },
    { id: "updated", header: t.text("updated"), cell: ({ row }) => <time dateTime={new Date(row.original.updatedAtMilliseconds).toISOString()}>{t.dateTime(row.original.updatedAtMilliseconds)}</time> },
    ...(canQuickEnv ? [{
      id: "actions",
      header: t.text("actions"),
      cell: ({ row }: { row: { original: RepositoryBindingItem } }) => <RowActions moreLabel={t.text("moreActions")} actions={[
        ...(row.original.active ? [{
          key: "quick-env",
          label: quickEnvBusy === row.original.repositoryBindingId ? "创建中..." : "一键建环境",
          disabled: Boolean(quickEnvBusy),
          onClick: () => onQuickEnv(row.original),
        }] : []),
      ]} />,
    }] : []),
  ], [canQuickEnv, onQuickEnv, quickEnvBusy, select, t]);
  return <RepositoryTable state={state} columns={columns} t={t} retry={retry} empty={t.text("emptyBindings")} loading={t.text("loadingBindings")} rowId={(value) => value.repositoryBindingId} select={select} mobile={(value) => <><div><ActiveBadge active={value.active} t={t} /><strong>{value.repositoryPath}</strong><ChevronRight aria-hidden="true" size={17} /></div><span>{value.connectionId} · {t.text(value.access)}</span><small>{t.dateTime(value.updatedAtMilliseconds)}</small></>} />;
}

function RepositoryTable<T>({ state, columns, t, retry, empty, loading, rowId, select, mobile }: {
  state: LoadState<T>; columns: Array<ColumnDef<T>>; t: Translator; retry(): void; empty: string; loading: string;
  rowId(value: T): string; select(value: T): void; mobile(value: T): React.ReactNode;
}) {
  const data = state.value?.items ?? [];
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
  if (state.loading && !state.value) return <div className="pc-state" role="status">{loading}</div>;
  if (state.error && !state.value) return <div className="pc-state" role="alert">
    <strong>{repositoryFailureText(state.error, t)}</strong>
    {state.error.status !== 403 && <Button variant="ghost" onClick={retry}>{t.text("retry")}</Button>}
  </div>;

  return <div className="pc-table-region" aria-busy={state.loading}>
    {state.error && state.value ? <div className="pc-stale" role="status">{t.text("stale")} <Button variant="ghost" onClick={retry}>{t.text("retry")}</Button></div> : null}
    {data.length === 0 ? <EmptyResults>{empty}</EmptyResults> : <>
    <div className="pc-table-boundary"><table className="pc-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>
      {table.getRowModel().rows.map((row) => <tr key={rowId(row.original)} tabIndex={0} onClick={() => select(row.original)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(row.original); } }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}
    </tbody></table></div>
    <div className="pc-mobile-list">{data.map((value) => <Button variant="ghost" key={rowId(value)} onClick={() => select(value)}>{mobile(value)}</Button>)}</div>
    </>}
  </div>;
}

function RepositoryPagination<T, Q extends { page: number; pageSize: number }>({ state, query, setQuery, t }: { state: LoadState<T>; query: Q; setQuery(value: React.SetStateAction<Q>): void; t: Translator }) {
  const total = state.value?.total ?? 0; const pages = Math.max(1, Math.ceil(total / query.pageSize));
  const start = total === 0 ? 0 : (query.page - 1) * query.pageSize + 1; const end = Math.min(total, query.page * query.pageSize);
  if (!total && query.page === 1) return null;
  return <footer className="pc-pagination"><span>{t.text("pageSummary", { start: t.number(start), end: t.number(end), total: t.number(total) })}</span><div className="pc-pagination__controls"><label><span>{t.text("rowsPerPage")}</span><Select value={query.pageSize} onChange={(event) => setQuery((current) => ({ ...current, page: 1, pageSize: Number(event.target.value) }))}><SelectOption value="10">10</SelectOption><SelectOption value="20">20</SelectOption><SelectOption value="50">50</SelectOption><SelectOption value="100">100</SelectOption></Select></label><Button disabled={query.page <= 1 || state.loading} onClick={() => setQuery((current) => ({ ...current, page: current.page - 1 }))}>{t.text("previous")}</Button><span>{t.text("pageNumber", { page: query.page, pages })}</span><Button disabled={query.page >= pages || state.loading} onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}>{t.text("next")}</Button></div></footer>;
}

type RemoteRepo = { path: string; defaultBranch: string; isPrivate: boolean; description?: string };

async function fetchRemoteRepositories(provider: GitProvider, origin: string, token: string): Promise<RemoteRepo[]> {
  const cleanOrigin = origin.replace(/\/+$/, "");
  if (provider === "github") {
    const apiBase = cleanOrigin === "https://github.com" ? "https://api.github.com" : `${cleanOrigin}/api/v3`;
    const res = await fetch(`${apiBase}/user/repos?per_page=100&sort=updated`, {
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`GitHub API HTTP ${res.status}`);
    const data = await res.json() as Array<{ full_name?: string; default_branch?: string; private?: boolean; description?: string }>;
    return data.filter((r) => r.full_name).map((r) => ({
      path: r.full_name!,
      defaultBranch: r.default_branch || "main",
      isPrivate: Boolean(r.private),
      description: r.description || undefined,
    }));
  }
  if (provider === "gitlab") {
    const res = await fetch(`${cleanOrigin}/api/v4/projects?membership=true&per_page=100&order_by=updated_at`, {
      headers: { Accept: "application/json", "PRIVATE-TOKEN": token },
    });
    if (!res.ok) throw new Error(`GitLab API HTTP ${res.status}`);
    const data = await res.json() as Array<{ path_with_namespace?: string; default_branch?: string; visibility?: string; description?: string }>;
    return data.filter((r) => r.path_with_namespace).map((r) => ({
      path: r.path_with_namespace!,
      defaultBranch: r.default_branch || "main",
      isPrivate: r.visibility !== "public",
      description: r.description || undefined,
    }));
  }
  if (provider === "gitea") {
    const res = await fetch(`${cleanOrigin}/api/v1/user/repos?limit=100`, {
      headers: { Accept: "application/json", Authorization: `token ${token}` },
    });
    if (!res.ok) throw new Error(`Gitea API HTTP ${res.status}`);
    const data = await res.json() as Array<{ full_name?: string; default_branch?: string; private?: boolean; description?: string }>;
    return data.filter((r) => r.full_name).map((r) => ({
      path: r.full_name!,
      defaultBranch: r.default_branch || "main",
      isPrivate: Boolean(r.private),
      description: r.description || undefined,
    }));
  }
  return [];
}

function slugId(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9._:-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || `repo-${Date.now()}`;
}

function CreateConnectionDialog({ open, host, t, close, complete }: { open: boolean; host: PraxisControlHost; t: Translator; close(): void; complete(): void }) {
  const canQuickSecret = Boolean(host.provisionSecretGrant);
  const [mode, setMode] = useState<"quick" | "existing">(canQuickSecret ? "quick" : "existing");
  const [draft, setDraft] = useState({ connectionId: "", provider: "github" as GitProvider, upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: true });
  const [token, setToken] = useState("");
  const [discovering, setDiscovering] = useState(false);
  const [discoverError, setDiscoverError] = useState<string>();
  const [repos, setRepos] = useState<RemoteRepo[]>([]);
  const [repoSearch, setRepoSearch] = useState("");
  const [selectedRepos, setSelectedRepos] = useState<Set<string>>(() => new Set());
  const [bindAccess, setBindAccess] = useState<RepositoryAccess>("read_write");
  const [submitting, setSubmitting] = useState(false);
  const [statusNote, setStatusNote] = useState<string>();
  const [error, setError] = useState<ApiFailure>();

  function clearDraft() {
    setDraft({ connectionId: "", provider: "github", upstreamOrigin: "https://github.com", credentialSecretId: "", credentialGrantId: "", active: true });
    setToken("");
    setRepos([]);
    setRepoSearch("");
    setSelectedRepos(new Set());
    setDiscoverError(undefined);
    setStatusNote(undefined);
  }
  function dismiss() { if (!submitting) { clearDraft(); setError(undefined); close(); } }
  function changeOpen(next: boolean) { if (!next) dismiss(); }

  async function discoverRepos() {
    if (!token.trim() || draft.provider === "public") return;
    setDiscovering(true);
    setDiscoverError(undefined);
    try {
      const list = await fetchRemoteRepositories(draft.provider, draft.upstreamOrigin, token.trim());
      setRepos(list);
      if (!draft.connectionId.trim()) {
        const owner = list[0]?.path.split("/")[0] || "main";
        setDraft((cur) => ({ ...cur, connectionId: slugId(`${cur.provider}-${owner}`) }));
      }
      if (list.length === 0) setDiscoverError("Token 验证成功，但未发现可见仓库。");
    } catch (err) {
      setDiscoverError(`拉取失败：${err instanceof Error ? err.message : String(err)}（仍可直接保存连接）`);
    } finally {
      setDiscovering(false);
    }
  }

  function toggleRepo(path: string) {
    setSelectedRepos((cur) => {
      const next = new Set(cur);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(undefined);
    setStatusNote(undefined);
    try {
      const connId = draft.connectionId.trim() || slugId(`${draft.provider}-${Date.now().toString(36)}`);
      let secretId = draft.credentialSecretId.trim();
      let grantId = draft.credentialGrantId.trim();
      if (draft.provider !== "public" && mode === "quick" && host.provisionSecretGrant) {
        if (!token.trim()) {
          setDiscoverError("请粘贴 Personal Access Token");
          setSubmitting(false);
          return;
        }
        setStatusNote("正在自动托管加密密钥与授权...");
        const provisioned = await host.provisionSecretGrant({
          name: `git-${connId}`,
          kind: "bearer_token",
          secretValue: token.trim(),
          purpose: "git_repository",
          connectionKey: connId,
          routeKey: connId,
        });
        secretId = provisioned.secretId;
        grantId = provisioned.grantId;
      }
      setStatusNote("正在创建 Git 连接...");
      await createGitConnection(host, {
        ...draft,
        connectionId: connId,
        credentialSecretId: draft.provider === "public" ? "" : secretId,
        credentialGrantId: draft.provider === "public" ? "" : grantId,
      }, createRepositoryIdempotencyKey("connection"));

      const toBind = repos.filter((r) => selectedRepos.has(r.path));
      if (toBind.length > 0) {
        setStatusNote(`正在自动绑定 ${toBind.length} 个仓库...`);
        for (const repo of toBind) {
          await createRepositoryBinding(host, {
            repositoryBindingId: slugId(`${connId}-${repo.path.replace("/", "-")}`),
            connectionId: connId,
            repositoryPath: repo.path,
            defaultBranch: repo.defaultBranch || "main",
            access: bindAccess,
            active: true,
          }, createRepositoryIdempotencyKey("binding"));
        }
      }
      clearDraft();
      complete();
    } catch (value) {
      setError(value instanceof ApiFailure ? value : new ApiFailure(503, "request_failed"));
    } finally {
      setSubmitting(false);
      setStatusNote(undefined);
    }
  }

  const filteredRepos = useMemo(() => {
    const q = repoSearch.trim().toLowerCase();
    return q ? repos.filter((r) => r.path.toLowerCase().includes(q) || (r.description ?? "").toLowerCase().includes(q)) : repos;
  }, [repos, repoSearch]);

  return <Dialog open={open} onOpenChange={changeOpen}><DialogContent title={t.text("newConnectionTitle")} description={t.text("newConnectionDescription")} closeLabel={t.text("close")}><form className="pc-repository-form" onSubmit={submit}>
    {canQuickSecret && draft.provider !== "public" ? (
      <div style={{ display: "flex", gap: "8px", marginBottom: "4px" }}>
        <Button type="button" variant={mode === "quick" ? "primary" : "ghost"} onClick={() => setMode("quick")}>一步快速连接（推荐）</Button>
        <Button type="button" variant={mode === "existing" ? "primary" : "ghost"} onClick={() => setMode("existing")}>选择已有密钥</Button>
      </div>
    ) : null}
    <Field label={t.text("provider")} help={draft.provider === "public" ? t.text("publicConnectionHelp") : undefined} htmlFor="pc-new-provider"><Select id="pc-new-provider" value={draft.provider} onChange={(event) => { const provider = event.target.value as GitProvider; const defaults = { github: "https://github.com", gitlab: "https://gitlab.com", gitea: "", public: "" };
      const standard = !draft.upstreamOrigin || draft.upstreamOrigin === defaults[draft.provider];
      setDraft({ ...draft, provider, upstreamOrigin: standard ? defaults[provider] : draft.upstreamOrigin, credentialSecretId: "", credentialGrantId: "" }); setRepos([]); setSelectedRepos(new Set()); }}>{(["github", "gitlab", "gitea", "public"] as GitProvider[]).map((value) => <SelectOption value={value} key={value}>{t.text(value)}</SelectOption>)}</Select></Field>
    <Field label={t.text("upstreamOrigin")} help={t.text("upstreamOriginHelp")} htmlFor="pc-new-origin"><Input id="pc-new-origin" required type="url" maxLength={1024} autoComplete="off" spellCheck={false} value={draft.upstreamOrigin} onChange={(event) => setDraft({ ...draft, upstreamOrigin: event.target.value })} /></Field>
    <Field label={t.text("connectionId")} help={t.text("connectionIdHelp")} htmlFor="pc-new-connection-id"><Input id="pc-new-connection-id" placeholder="留空将自动生成，如 github-org" maxLength={191} autoComplete="off" spellCheck={false} value={draft.connectionId} onChange={(event) => setDraft({ ...draft, connectionId: event.target.value })} /></Field>
    {draft.provider !== "public" && mode === "quick" && canQuickSecret ? (
      <>
        <Field label="访问令牌 (PAT Token)" help="粘贴 GitHub / GitLab / Gitea Token，将自动加密托管到组织密钥并签发授权" htmlFor="pc-quick-git-token">
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <Input id="pc-quick-git-token" type="password" autoComplete="new-password" placeholder="ghp_... / glpat-..." value={token} onChange={(event) => setToken(event.target.value)} />
            <Button type="button" disabled={discovering || !token.trim() || !draft.upstreamOrigin.trim()} onClick={() => { void discoverRepos(); }}>
              {discovering ? "拉取中..." : "拉取仓库"}
            </Button>
          </div>
        </Field>
        {discoverError ? <p className="pc-inline-error" role="status">{discoverError}</p> : null}
        {repos.length > 0 ? (
          <div style={{ border: "1px solid #e2e8f0", borderRadius: "8px", padding: "10px", display: "grid", gap: "8px", background: "#f8fafc" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <strong style={{ fontSize: "13px" }}>已发现 {repos.length} 个仓库（已选 {selectedRepos.size} 个一键绑定）</strong>
              <Select aria-label="默认权限" value={bindAccess} onChange={(event) => setBindAccess(event.target.value as RepositoryAccess)}>
                <SelectOption value="read_write">读写 (read_write)</SelectOption>
                <SelectOption value="read_only">只读 (read_only)</SelectOption>
              </Select>
            </div>
            <Input type="search" placeholder="搜索仓库名..." value={repoSearch} onChange={(event) => setRepoSearch(event.target.value)} />
            <div style={{ maxHeight: "180px", overflowY: "auto", display: "grid", gap: "4px", background: "#fff", borderRadius: "6px", padding: "6px", border: "1px solid #e2e8f0" }}>
              {filteredRepos.map((repo) => (
                <label key={repo.path} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "4px 6px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
                  <input type="checkbox" checked={selectedRepos.has(repo.path)} onChange={() => toggleRepo(repo.path)} />
                  <span style={{ fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{repo.path}</span>
                  <small style={{ color: "#64748b" }}>{repo.defaultBranch}</small>
                  <Badge tone={repo.isPrivate ? "neutral" : "success"}>{repo.isPrivate ? "私有" : "公开"}</Badge>
                </label>
              ))}
            </div>
          </div>
        ) : null}
      </>
    ) : draft.provider !== "public" ? <>
      <Field label={t.text("credentialSecretId")} help={t.text("credentialReferenceHelp")} htmlFor="pc-new-secret">{host.choices?.gitSecrets ? <praxis-choice config={{ inputId: "pc-new-secret", label: t.text("credentialSecretId"), value: draft.credentialSecretId, required: true, custom: true,
        load: host.choices.gitSecrets, onPick: credentialSecretId => setDraft({ ...draft, credentialSecretId, credentialGrantId: "" }) }} /> : <Input id="pc-new-secret" required maxLength={191} autoComplete="off" spellCheck={false} value={draft.credentialSecretId} onChange={(event) => setDraft({ ...draft, credentialSecretId: event.target.value })} />}</Field>
      <Field label={t.text("credentialGrantId")} help={t.text("credentialReferenceHelp")} htmlFor="pc-new-grant">{host.choices?.gitGrants ? <praxis-choice config={{ inputId: "pc-new-grant", label: t.text("credentialGrantId"), value: draft.credentialGrantId, required: true, custom: true,
        load: host.choices.gitGrants, parent: draft.credentialSecretId, disabled: !draft.credentialSecretId, onPick: credentialGrantId => setDraft({ ...draft, credentialGrantId }) }} /> : <Input id="pc-new-grant" required maxLength={191} autoComplete="off" spellCheck={false} value={draft.credentialGrantId} onChange={(event) => setDraft({ ...draft, credentialGrantId: event.target.value })} />}</Field>
    </> : null}
    <div className="pc-checkbox"><Checkbox id="pc-new-connection-active" checked={draft.active} onCheckedChange={(active) => setDraft({ ...draft, active })} /><span className="praxis-title"><label htmlFor="pc-new-connection-active"><strong>{t.text("enableConnection")}</strong></label><praxis-tip label={t.text("enableConnection")} text={t.text("enableConnectionHelp")} /></span></div>
    {statusNote ? <p role="status" style={{ fontSize: "12.5px", color: "#2563eb", margin: 0 }}>{statusNote}</p> : null}
    {error ? <p className="pc-inline-error" role="alert">{repositoryMutationFailure(error, t)}</p> : null}
    <div className="pc-dialog__actions"><Button type="button" onClick={dismiss} disabled={submitting}>{t.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting}>{submitting ? t.text("savingRepository") : selectedRepos.size > 0 ? `连接并绑定 (${selectedRepos.size})` : t.text("createConnection")}</Button></div>
  </form></DialogContent></Dialog>;
}

function CreateBindingDialog({ open, initialConnectionId, host, t, close, complete }: { open: boolean; initialConnectionId?: string; host: PraxisControlHost; t: Translator; close(): void; complete(): void }) {
  const [draft, setDraft] = useState({ repositoryBindingId: "", connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only" as RepositoryAccess, active: true });
  const [submitting, setSubmitting] = useState(false); const [error, setError] = useState<ApiFailure>();
  useEffect(() => {
    if (open && initialConnectionId) setDraft((current) => ({ ...current, connectionId: initialConnectionId }));
  }, [initialConnectionId, open]);
  function clearDraft() { setDraft({ repositoryBindingId: "", connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: true }); }
  function dismiss() { if (!submitting) { clearDraft(); setError(undefined); close(); } }
  function changeOpen(next: boolean) { if (!next) dismiss(); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setSubmitting(true); setError(undefined);
    try { await createRepositoryBinding(host, draft, createRepositoryIdempotencyKey("binding")); clearDraft(); complete(); }
    catch (value) { setError(value instanceof ApiFailure ? value : new ApiFailure(503, "request_failed")); }
    finally { setSubmitting(false); }
  }
  return <Dialog open={open} onOpenChange={changeOpen}><DialogContent title={t.text("newBindingTitle")} description={t.text("newBindingDescription")} closeLabel={t.text("close")}><form className="pc-repository-form" onSubmit={submit}>
    <Field label={t.text("repositoryBindingId")} help={t.text("bindingIdHelp")} htmlFor="pc-new-binding-id"><Input id="pc-new-binding-id" required maxLength={191} autoComplete="off" spellCheck={false} value={draft.repositoryBindingId} onChange={(event) => setDraft({ ...draft, repositoryBindingId: event.target.value })} /></Field>
    <Field label={t.text("connectionId")} help={t.text("bindingConnectionHelp")} htmlFor="pc-binding-connection"><praxis-choice config={{ inputId: "pc-binding-connection", label: t.text("connectionId"), value: draft.connectionId, required: true,
      load: signal => connectionOptions(host, signal, true), onPick: connectionId => setDraft({ ...draft, connectionId }) }} /></Field>
    <Field label={t.text("repositoryPath")} help={t.text("repositoryPathHelp")} htmlFor="pc-repository-path"><Input id="pc-repository-path" required maxLength={512} autoComplete="off" spellCheck={false} placeholder="支持 owner/repo 或直接粘贴 Git URL" value={draft.repositoryPath} onChange={(event) => {
      const raw = event.target.value.trim();
      const urlMatch = raw.match(/^(?:https?:\/\/[^/]+\/|git@[^:]+:)([^/]+\/[^/\s]+?)(?:\.git)?\/?$/i);
      const parsed = urlMatch ? urlMatch[1]! : event.target.value;
      setDraft((cur) => ({
        ...cur,
        repositoryPath: parsed,
        repositoryBindingId: cur.repositoryBindingId || (urlMatch ? slugId(`bind-${parsed.replace("/", "-")}`) : cur.repositoryBindingId),
      }));
    }} /></Field>
    <Field label={t.text("defaultBranch")} help={t.text("defaultBranchHelp")} htmlFor="pc-default-branch"><Input id="pc-default-branch" maxLength={255} autoComplete="off" spellCheck={false} value={draft.defaultBranch} onChange={(event) => setDraft({ ...draft, defaultBranch: event.target.value })} /></Field>
    <Field label={t.text("access")} help={t.text("accessHelp")} htmlFor="pc-binding-access"><Select id="pc-binding-access" value={draft.access} onChange={(event) => setDraft({ ...draft, access: event.target.value as RepositoryAccess })}><SelectOption value="read_only">{t.text("read_only")}</SelectOption><SelectOption value="read_write">{t.text("read_write")}</SelectOption></Select></Field>
    <div className="pc-checkbox"><Checkbox id="pc-new-binding-active" checked={draft.active} onCheckedChange={(active) => setDraft({ ...draft, active })} /><span className="praxis-title"><label htmlFor="pc-new-binding-active"><strong>{t.text("enableBinding")}</strong></label><praxis-tip label={t.text("enableBinding")} text={t.text("enableBindingHelp")} /></span></div>
    {error ? <p className="pc-inline-error" role="alert">{repositoryMutationFailure(error, t)}</p> : null}
    <div className="pc-dialog__actions"><Button type="button" onClick={dismiss} disabled={submitting}>{t.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting}>{t.text(submitting ? "savingRepository" : "createBinding")}</Button></div>
  </form></DialogContent></Dialog>;
}

function ConnectionSheet({ value, t, close }: { value?: GitConnectionItem; t: Translator; close(): void }) {
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) close(); }}>{value ? <SheetContent title={t.text("connectionDetails")} description={t.text("connectionDetailsDescription")} closeLabel={t.text("close")}><DetailSection title={t.text("connectionFacts")} values={[[t.text("connectionId"), value.connectionId], [t.text("provider"), t.text(value.provider)], [t.text("upstreamOrigin"), value.upstreamOrigin], [t.text("credentialState"), t.text(value.credentialConfigured ? "credentialConfigured" : "noCredential")], [t.text("status"), t.text(value.active ? "enabled" : "disabled")], [t.text("revision"), value.revision], [t.text("created"), t.dateTime(value.createdAtMilliseconds)], [t.text("updated"), t.dateTime(value.updatedAtMilliseconds)]]} /></SheetContent> : null}</Dialog>;
}

function BindingSheet({ value, t, close }: { value?: RepositoryBindingItem; t: Translator; close(): void }) {
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) close(); }}>{value ? <SheetContent title={t.text("bindingDetails")} description={t.text("bindingDetailsDescription")} closeLabel={t.text("close")}><DetailSection title={t.text("bindingFacts")} values={[[t.text("repositoryBindingId"), value.repositoryBindingId], [t.text("repositoryPath"), value.repositoryPath], [t.text("connectionId"), value.connectionId], [t.text("defaultBranch"), value.defaultBranch || t.text("notSpecified")], [t.text("access"), t.text(value.access)], [t.text("status"), t.text(value.active ? "enabled" : "disabled")], [t.text("revision"), value.revision], [t.text("created"), t.dateTime(value.createdAtMilliseconds)], [t.text("updated"), t.dateTime(value.updatedAtMilliseconds)]]} /></SheetContent> : null}</Dialog>;
}

function DetailSection({ title, values }: { title: string; values: Array<[string, string]> }) { return <section className="pc-detail-section"><h2>{title}</h2><dl>{values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>; }
function PrimaryCell({ primary, secondary }: { primary: string; secondary: string }) { return <div className="pc-primary-cell"><strong>{primary}</strong><small>{secondary}</small></div>; }
function ActiveBadge({ active, t }: { active: boolean; t: Translator }) { return <Badge tone={active ? "success" : "neutral"}>{t.text(active ? "enabled" : "disabled")}</Badge>; }
function repositoryFailureState<T>(current: LoadState<T>, error: unknown): LoadState<T> { return { ...current, loading: false, error: error instanceof ApiFailure ? error : new ApiFailure(503, "request_failed") }; }
function repositoryFailureText(error: ApiFailure | undefined, t: Translator): string { if (error?.status === 403) return t.text("repositoryForbidden"); if (error?.status === 429) return t.text("rateLimited"); return t.text("repositoryLoadFailed"); }
function repositoryMutationFailure(error: ApiFailure, t: Translator): string { if (error.status === 403) return t.text("repositoryManageForbidden"); if (error.status === 409) return t.text("repositoryConflict"); if (error.status === 429) return t.text("rateLimited"); if (error.status === 400) return t.text("repositoryInvalid"); return t.text("repositoryCreateFailed"); }
function validIdentifier(value: string): boolean { return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(value); }
