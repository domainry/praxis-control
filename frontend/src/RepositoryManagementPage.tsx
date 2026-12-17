import {GitHubPanel} from "./GitHubPanel";
import {QuickEnvironment} from "./BlueprintPicker";
import { boundRepositories, bindingCredentials, connectionOptions } from "./choices";
import { EmptyResults, PageIntro } from "./components/PageIntro";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ChevronRight, Plus, RefreshCw } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, Checkbox, Dialog, DialogContent, Field, Input, RowActions, Select, SelectOption, SheetContent } from "./components/ui";
import {
  ApiFailure, gitImpact, changeGitConnection, type GitAction, type GitImpact, type GitEdit, repositoryRevision, validHTTPSOrigin, createGitConnection, createRepositoryBinding, createRepositoryIdempotencyKey, listGitConnections, listRepositoryBindings,
  type ActiveFilter, type GitConnectionItem, type GitConnectionQuery, type GitConnectionSortField, type GitProvider, type Page,
  type RepositoryAccess, type RepositoryBindingItem, type RepositoryBindingQuery, type RepositoryBindingSortField,
} from "./project-client";
import {
  controlEnvironmentBlueprintManageCapability, controlEnvironmentManageCapability, controlRepositoryBindingManageCapability, controlRepositoryConnectionManageCapability, type PraxisControlHost,
} from "./contracts";
import { translator, type Translator } from "./i18n";

type RepositoryTab = "connections" | "bindings" | "github";
type LoadState<T> = { loading: boolean; value?: Page<T>; error?: ApiFailure };
type ConnectionDraft = { provider: string; active: string };
type BindingDraft = { connectionId: string; access: string; active: string };

const initialConnectionQuery: GitConnectionQuery = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };
const initialBindingQuery: RepositoryBindingQuery = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };
const emptyConnectionDraft: ConnectionDraft = { provider: "", active: "" };
const emptyBindingDraft: BindingDraft = { connectionId: "", access: "", active: "" };

export function RepositoryManagementPage({ host }: { host: PraxisControlHost }) {
  const t = useMemo(() => translator(host.locale), [host.locale]);
  const [tab, setTab] = useState<RepositoryTab>("bindings");
  const [connectionQuery, setConnectionQuery] = useState<GitConnectionQuery>(initialConnectionQuery);
  const [bindingQuery, setBindingQuery] = useState<RepositoryBindingQuery>(initialBindingQuery);
  const [connectionDraft, setConnectionDraft] = useState<ConnectionDraft>(emptyConnectionDraft);
  const [bindingDraft, setBindingDraft] = useState<BindingDraft>(emptyBindingDraft);
  const [connectionState, setConnectionState] = useState<LoadState<GitConnectionItem>>({ loading: false });
  const [bindingState, setBindingState] = useState<LoadState<RepositoryBindingItem>>({ loading: true });
  const [selectedConnection, setSelectedConnection] = useState<GitConnectionItem>();
  const [selectedBinding, setSelectedBinding] = useState<RepositoryBindingItem>();
  const [manage,setManage] = useState<GitConnectionItem>();
  const [syncConnection,setSyncConnection] = useState<GitConnectionItem>();
  const [connectionDialog, setConnectionDialog] = useState(false);
  const [bindingDialog, setBindingDialog] = useState(false);
  const [initialBindingConnectionId, setInitialBindingConnectionId] = useState<string>();
  const [success, setSuccess] = useState<"connection" | "binding" | string>();
  const [quickBinding, setQuickBinding] = useState<RepositoryBindingItem>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (tab === "github") return;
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
      <Button onClick={() => setAttempt((value) => value + 1)} disabled={tab !== "github" && activeState.loading}><RefreshCw aria-hidden="true" size={15} />{t.text("refresh")}</Button>
    </header>
    {success ? <p className="pc-success" role="status">{success === "connection" ? t.text("connectionCreated") : success === "binding" ? t.text("bindingCreated") : success}</p> : null}
    <div data-praxis-tabs role="tablist" aria-label={t.text("repositoryTitle")}>
      {(["bindings", "connections", "github"] as const).map((key) => (
        <Button key={key} variant="ghost" role="tab" id={`repository-${key}`} aria-controls="repository-panel"
          tabIndex={tab === key ? 0 : -1} aria-selected={tab === key} onClick={() => switchTab(key)}
          onKeyDown={(event) => {
            const tabs = Array.from(event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
            const index = tabs.indexOf(event.currentTarget);
            const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            tabs[next].focus();
            tabs[next].click();
          }}>
          {key === "github" ? (host.locale === "zh-CN" ? "GitHub 治理" : host.locale === "ja-JP" ? "GitHub 管理" : "GitHub governance") : t.text(key)}
        </Button>
      ))}
    </div>
    <section className="pc-workspace" id="repository-panel" role="tabpanel" aria-labelledby={`repository-${tab}`}>
      {tab === "github" ? <GitHubPanel host={host} attempt={attempt}/> : tab === "connections" ? <>
        <ConnectionToolbar draft={connectionDraft} setDraft={setConnectionDraft} query={connectionQuery} setQuery={setConnectionQuery} apply={applyConnectionFilters} clear={() => { setConnectionDraft(emptyConnectionDraft); setConnectionQuery((current) => ({ ...current, page: 1, provider: undefined, active: undefined })); }} canCreate={canCreateConnection} create={() => setConnectionDialog(true)} t={t} />
        <ConnectionTable manage={canCreateConnection ? setManage : undefined} sync={canCreateConnection && canCreateBinding && host.issueRouteGrant ? setSyncConnection : undefined} state={connectionState} t={t} retry={() => setAttempt((value) => value + 1)} select={setSelectedConnection} canCreateBinding={canCreateBinding} bindConnection={(connection) => { setInitialBindingConnectionId(connection.connectionId); setBindingDialog(true); }} />
        <RepositoryPagination state={connectionState} query={connectionQuery} setQuery={setConnectionQuery} t={t} />
      </> : <>
        <BindingToolbar host={host} draft={bindingDraft} setDraft={setBindingDraft} query={bindingQuery} setQuery={setBindingQuery} apply={applyBindingFilters} clear={() => { setBindingDraft(emptyBindingDraft); setBindingQuery((current) => ({ ...current, page: 1, connectionId: undefined, access: undefined, active: undefined })); }} canCreate={canCreateBinding} create={() => { setInitialBindingConnectionId(undefined); setBindingDialog(true); }} t={t} />
        <BindingTable openWorkflow={host.openWorkflow} state={bindingState} t={t} retry={() => setAttempt((value) => value + 1)} select={setSelectedBinding} canQuickEnv={canQuickEnv} onQuickEnv={setQuickBinding} />
        <RepositoryPagination state={bindingState} query={bindingQuery} setQuery={setBindingQuery} t={t} />
      </>}
    </section>
    {quickBinding && <QuickEnvironment host={host} binding={quickBinding} close={() => setQuickBinding(undefined)} complete={message=>{setQuickBinding(undefined);setSuccess(message)}} />}
    <CreateConnectionDialog open={connectionDialog} host={host} t={t} close={() => setConnectionDialog(false)} complete={() => { setConnectionDialog(false); setSuccess("connection"); setTab("connections"); setConnectionQuery((current) => ({ ...current, page: 1 })); setAttempt((value) => value + 1); }} />
    {syncConnection && <CreateConnectionDialog key={syncConnection.connectionId} saved={syncConnection} open host={host} t={t} close={() => setSyncConnection(undefined)} complete={() => {
      setSyncConnection(undefined); switchTab("bindings"); setSuccess("binding");
      setBindingDraft({...emptyBindingDraft,connectionId:syncConnection.connectionId});
      setBindingQuery({...initialBindingQuery,connectionId:syncConnection.connectionId});
    }} />}
    <CreateBindingDialog open={bindingDialog} initialConnectionId={initialBindingConnectionId} host={host} t={t} close={() => { setBindingDialog(false); setInitialBindingConnectionId(undefined); }} complete={() => { setBindingDialog(false); setInitialBindingConnectionId(undefined); switchTab("bindings"); setSuccess("binding"); setBindingQuery((current) => ({ ...current, page: 1 })); setAttempt((value) => value + 1); }} />
    {manage && <GitLifecycleDialog connection={manage} host={host} t={t} close={() => setManage(undefined)} complete={(action) => {
      setManage(undefined); setSuccess(t.text(action==="delete" ? "gitRemoved" : "gitUpdated"));
      setAttempt(value=>value+1);
    }}/>}
    <ConnectionSheet manage={canCreateConnection ? () => { setManage(selectedConnection); setSelectedConnection(undefined); } : undefined} value={selectedConnection} t={t} close={() => setSelectedConnection(undefined)} />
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

function ConnectionTable({ manage, sync, state, t, retry, select, canCreateBinding, bindConnection }: { manage?: (item:GitConnectionItem)=>void; sync?: (item:GitConnectionItem) => void; state: LoadState<GitConnectionItem>; t: Translator; retry(): void; select(value: GitConnectionItem): void; canCreateBinding: boolean; bindConnection(value: GitConnectionItem): void }) {
  const columns = useMemo<Array<ColumnDef<GitConnectionItem>>>(() => [
    { id: "connection", header: t.text("connectionId"), cell: ({ row }) => <strong>{row.original.connectionId}</strong> },
    { id: "provider", header: t.text("provider"), cell: ({ row }) => t.text(row.original.provider) },
    { id: "origin", header: t.text("upstreamOrigin"), cell: ({ row }) => <code>{row.original.upstreamOrigin}</code> },
    { id: "credential", header: t.text("credentialState"), cell: ({ row }) => <Badge tone={row.original.credentialConfigured ? "success" : "neutral"}>{t.text(row.original.credentialConfigured ? "credentialConfigured" : "noCredential")}</Badge> },
    { id: "status", header: t.text("status"), cell: ({ row }) => <ActiveBadge active={row.original.active} t={t} /> },
    { id: "updated", header: t.text("updated"), cell: ({ row }) => <time dateTime={new Date(row.original.updatedAtMilliseconds).toISOString()}>{t.dateTime(row.original.updatedAtMilliseconds)}</time> },
    { id: "actions", header: t.text("actions"), cell: ({ row }) => <RowActions moreLabel={t.text("moreActions")} actions={[
      ...(manage ? [{key:"manage",label:t.text("manageGit"),onClick:()=>manage(row.original)}] : []),
      ...(sync && row.original.active && row.original.provider !== "public" ? [{key:"sync", label:"同步仓库", onClick:()=>sync(row.original)}] : []),
      ...(canCreateBinding && row.original.active ? [{ key: "bind", label: t.text("bindRepository"), onClick: () => bindConnection(row.original) }] : []),
    ]} /> },
  ], [bindConnection, canCreateBinding, select, manage, sync, t]);
  return <RepositoryTable state={state} columns={columns} t={t} retry={retry} empty={t.text("emptyConnections")} loading={t.text("loadingConnections")} rowId={(value) => value.connectionId} select={select} mobile={(value) => <><div><ActiveBadge active={value.active} t={t} /><strong>{value.connectionId}</strong><ChevronRight aria-hidden="true" size={17} /></div><span>{t.text(value.provider)} · {value.upstreamOrigin}</span><small>{t.dateTime(value.updatedAtMilliseconds)}</small></>} />;
}

function BindingTable({ openWorkflow, state, t, retry, select, canQuickEnv, onQuickEnv }: { openWorkflow?: PraxisControlHost["openWorkflow"]; state: LoadState<RepositoryBindingItem>; t: Translator; retry(): void; select(value: RepositoryBindingItem): void; canQuickEnv: boolean; onQuickEnv(value: RepositoryBindingItem): void }) {
  const columns = useMemo<Array<ColumnDef<RepositoryBindingItem>>>(() => [
    { id: "repository", header: t.text("repositoryPath"), cell: ({ row }) => <strong>{row.original.repositoryPath}</strong> },
    { id: "connection", header: t.text("connectionId"), cell: ({ row }) => <code>{row.original.connectionId}</code> },
    { id: "branch", header: t.text("defaultBranch"), cell: ({ row }) => row.original.defaultBranch || t.text("notSpecified") },
    { id: "access", header: t.text("access"), cell: ({ row }) => <Badge tone={row.original.access === "read_write" ? "warning" : "neutral"}>{t.text(row.original.access)}</Badge> },
    { id: "status", header: t.text("status"), cell: ({ row }) => <ActiveBadge active={row.original.active} t={t} /> },
    { id: "updated", header: t.text("updated"), cell: ({ row }) => <time dateTime={new Date(row.original.updatedAtMilliseconds).toISOString()}>{t.dateTime(row.original.updatedAtMilliseconds)}</time> },
    ...(canQuickEnv || openWorkflow ? [{
      id: "actions",
      header: t.text("actions"),
      cell: ({ row }: { row: { original: RepositoryBindingItem } }) => <RowActions moreLabel={t.text("moreActions")} actions={[
        ...(openWorkflow && row.original.active ? [{
          key: "permissions", label: "权限管理", onClick: () => openWorkflow("repository", row.original.repositoryBindingId),
        }] : []),
        ...(canQuickEnv && row.original.active ? [{
          key: "quick-env",
          label: "一键建环境",
          disabled: !row.original.active,
          onClick: () => onQuickEnv(row.original),
        }] : []),
      ]} />,
    }] : []),
  ], [openWorkflow, canQuickEnv, onQuickEnv, select, t]);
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

async function fetchRemoteRepositories(host: PraxisControlHost, provider: GitProvider, origin: string, token: string, page: number, signal: AbortSignal, saved?: GitConnectionItem) {
  const response = await host.request({
    audience: "praxis-control", path: "/api/control-management/v1/git-repositories/" + (saved ? "sync":"discover"),
    init: {
      method: "POST", signal,
      headers: {"Content-Type":"application/json", Accept:"application/json", "Idempotency-Key":crypto.randomUUID()},
      body: JSON.stringify(saved ? {connection_id:saved.connectionId,revision:saved.revision,page} : {provider, upstream_origin:origin.trim().replace(/\/+$/, ""), token, page}),
    },
  });
  if (!response.ok) throw new ApiFailure(response.status, "request_failed");
  const data = await response.json() as {items:RemoteRepo[]; more:boolean};
  if (!Array.isArray(data.items) || typeof data.more !== "boolean" ||
      data.items.some(item => typeof item?.path !== "string" || typeof item.defaultBranch !== "string" ||
        typeof item.isPrivate !== "boolean" || (item.description !== undefined && typeof item.description !== "string"))) {
    throw new Error("invalid_repository_page");
  }
  return data;
}

function slugId(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9._:-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || `repo-${Date.now()}`;
}

function useGitHubApp(host:PraxisControlHost, enabled:boolean){
  const [id,setId]=useState("");
  useEffect(()=>{
    let current=true;
    setId("");
    if(enabled && host.authorizeGitHub && host.githubClientId){
      host.githubClientId().then(id=>{if(current)setId(id);}).catch(()=>{});
    }
    return ()=>{current=false};
  },[host,enabled]);
  return enabled?id:"";
}

function CreateConnectionDialog({ saved, open, host, t, close, complete }: { saved?: GitConnectionItem; open: boolean; host: PraxisControlHost; t: Translator; close(): void; complete(): void }) {
  const canQuickSecret = Boolean(saved || host.provisionSecretGrant);
  const [mode, setMode] = useState<"quick" | "existing">(canQuickSecret ? "quick" : "existing");
  const [draft, setDraft] = useState({ connectionId: saved?.connectionId ?? "", provider: saved?.provider ?? "github" as GitProvider, upstreamOrigin: saved?.upstreamOrigin ?? "https://github.com", credentialSecretId: "", credentialGrantId: "", active: true });
  const showModes = !saved && draft.provider !== "public" && canQuickSecret;
  const [token, setToken] = useState("");
  const appId=useGitHubApp(host,Boolean(open&&!saved&&mode==="quick"&&draft.provider==="github"&&draft.upstreamOrigin==="https://github.com"));
  const [useOAuth,setUseOAuth]=useState(false);
  const oauth=Boolean(mode === "quick" && appId && useOAuth);
  const [discovering, setDiscovering] = useState(false);
  const [discoverError, setDiscoverError] = useState<string>();
  const verified = useRef(false);
  const [bound,setBound] = useState<Set<string>>(new Set());
  const [repos, setRepos] = useState<RemoteRepo[]>([]);
  const [nextPage, setNextPage] = useState<number>();
  const discovery = useRef<AbortController | null>(null);
  useEffect(() => {
    setUseOAuth(false); verified.current=false; setToken(""); setRepos([]); setNextPage(undefined); setSelectedRepos(new Set()); setDiscoverError(undefined); setDiscovering(false);
    return () => discovery.current?.abort();
  }, [draft.provider, draft.upstreamOrigin, open]);
  const [repoSearch, setRepoSearch] = useState("");
  const [selectedRepos, setSelectedRepos] = useState<Set<string>>(() => new Set());
  const [bindAccess, setBindAccess] = useState<RepositoryAccess>("read_only");
  const [submitting, setSubmitting] = useState(false);
  const [statusNote, setStatusNote] = useState<string>();
  const [error, setError] = useState<ApiFailure>();

  // Only opaque references and request keys survive a retry. Never retain the PAT in a receipt.
  const setup = useRef<{
    id: string; connectionId: string; savedSecretId?: string; refs?: {secretId: string; grantId: string}; revision?: string;
    bindings: Map<string, string>; completed: Set<string>;
  } | null>(null);
  const [failed, setFailed] = useState<Array<{path:string; message:string}>>([]);

  function clearDraft() {
    setup.current = null;
    setFailed([]);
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

  useEffect(() => {
    if (saved && open) void discoverRepos();
  },[saved,open]);
  async function discoverRepos(page = 1) {
    if ((!saved && !token.trim()) || draft.provider === "public") return;
    discovery.current?.abort();
    const controller = new AbortController();
    discovery.current = controller;
    setDiscovering(true);
    setDiscoverError(undefined);
    try {
      const [{items:list, more}, existing] = await Promise.all([
        fetchRemoteRepositories(host, draft.provider, draft.upstreamOrigin, token.trim(), page, controller.signal, saved),
        saved && page===1 ? boundRepositories(host,saved.connectionId,controller.signal) : bound,
      ]);
      if (controller.signal.aborted) return;
      verified.current=true; setBound(existing);
      const merged = new Map((page === 1 ? [] : repos).map(repo => [repo.path, repo]));
      for (const repo of list) merged.set(repo.path, repo);
      setRepos([...merged.values()]);
      setNextPage(more && (page === 1 || merged.size > repos.length) ? page + 1 : undefined);
      if (page === 1) setSelectedRepos(new Set());
      if (!draft.connectionId.trim()) {
        const owner = list[0]?.path.split("/")[0] || "main";
        setDraft((cur) => ({ ...cur, connectionId: slugId(`${cur.provider}-${owner}`) }));
      }
      if (page === 1 && list.length === 0) setDiscoverError("Token 验证成功，但未发现可见仓库。");
    } catch (err) {
      if (!controller.signal.aborted) setDiscoverError(saved && err instanceof ApiFailure && err.status === 409
        ? "连接版本已变更、已停用或发现授权不可用，请刷新后检查授权。" : err instanceof ApiFailure && err.status === 422
        ? "上游拒绝访问，请检查令牌和仓库权限。" : "拉取失败，请检查公网 HTTPS 地址或稍后重试。");
    } finally {
      if (!controller.signal.aborted) setDiscovering(false);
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

  async function submit(event: React.FormEvent | React.MouseEvent, onlyPath?: string) {
    event.preventDefault();
    if (discovering || submitting) return;
    setSubmitting(true);
    setError(undefined);
    if (!saved && draft.provider !== "public" && mode === "quick" && !oauth && !token.trim() && !setup.current?.savedSecretId && !setup.current?.refs) {
      setDiscoverError("请粘贴 Personal Access Token");
      setSubmitting(false);
      return;
    }
    if (!validHTTPSOrigin(draft.upstreamOrigin.trim().replace(/\/+$/, ""))) {
      setError(new ApiFailure(400, "invalid_upstream_origin"));
      setSubmitting(false);
      return;
    }
    if (draft.connectionId.trim() && !validIdentifier(draft.connectionId.trim())) {
      setError(new ApiFailure(400, "invalid_connection_id"));
      setSubmitting(false);
      return;
    }
    const attempt = setup.current ??= {
      id: createRepositoryIdempotencyKey("connection"),
      connectionId: draft.connectionId.trim() || slugId(`${draft.provider}-${Date.now().toString(36)}`),
      bindings: new Map<string, string>(), completed: new Set<string>(),
    };
    const connId = attempt.connectionId;
    const toBind = mode === "quick" && draft.provider !== "public" ? repos.filter(r => selectedRepos.has(r.path)) : [];
    try {
      if (toBind.length && !host.issueRouteGrant) throw new ApiFailure(403, "forbidden");
      if (saved) {
        if (!toBind.length) return;
        const controller=new AbortController();
        const existing=await boundRepositories(host,saved.connectionId,controller.signal);
        for (const repo of toBind) if (existing.has(repo.path)) attempt.completed.add(repo.path);
        if (attempt.completed.size===toBind.length) {complete(); return;}
        const credentials=await bindingCredentials(host,saved.connectionId,controller.signal);
        if (!credentials || credentials.connectionRevision !== saved.revision) throw new ApiFailure(409,"conflict");
        attempt.savedSecretId=credentials.secretId;
        attempt.revision=saved.revision;
      } else if (draft.provider !== "public" && host.provisionSecretGrant && !attempt.refs) {
        let githubOAuth;
        if(oauth&&!attempt.savedSecretId){
          try {githubOAuth=await host.authorizeGitHub!(appId)}
          catch {setup.current=null;setDiscoverError(t.text("gitOAuthCancelled"));return;}
        }
        if (!oauth && mode === "quick" && !verified.current && !attempt.savedSecretId) {
          try {
            await fetchRemoteRepositories(host,draft.provider,draft.upstreamOrigin,token.trim(),1,new AbortController().signal);
            verified.current=true;
          } catch (err) {
            setup.current=null;
            setDiscoverError(err instanceof ApiFailure && err.status===422 ? "令牌验证失败，请检查仓库权限。" : "无法验证令牌，请检查上游地址并重试。");
            return;
          }
        }
        if (mode==="existing") attempt.savedSecretId=draft.credentialSecretId;
        const digest=await repositoryRevision("git_discovery",draft.provider,draft.upstreamOrigin.trim().replace(/\/+$/, ""),connId);
        setStatusNote(t.text(attempt.savedSecretId ? "setupGrant" : "setupSecret"));
        attempt.refs = await host.provisionSecretGrant({
          githubOAuth, name: `git-${connId}`, kind: "bearer_token", secretValue: mode === "quick" ? token.trim() : "", purpose: "git_discovery", connectionRevision:digest, routeRevision:digest,
          connectionKey: connId, routeKey: connId, setupId: attempt.id, savedSecretId: attempt.savedSecretId,
          onSecretCreated: secretId => {
            attempt.savedSecretId = secretId;
            setToken("");
            setStatusNote(t.text("setupGrant"));
          },
        });
        setToken("");
      }
      const secretId = attempt.refs?.secretId ?? attempt.savedSecretId ?? draft.credentialSecretId.trim();
      if (!attempt.revision) {
        setStatusNote(attempt.refs ? t.text("setupConnection") : t.text("savingRepository"));
        attempt.revision = await createGitConnection(host, {
          ...draft, connectionId: connId, upstreamOrigin: draft.upstreamOrigin.trim().replace(/\/+$/, ""),
          credentialSecretId: draft.provider === "public" ? "" : secretId,
          credentialGrantId: draft.provider === "public" ? "" : attempt.refs?.grantId ?? draft.credentialGrantId.trim(),
        }, attempt.id);
      }
      const failures = onlyPath ? failed.filter(item => item.path !== onlyPath && !attempt.completed.has(item.path)) : [];
      for (const repo of toBind) {
        if (attempt.completed.has(repo.path) || (onlyPath && onlyPath !== repo.path)) continue;
        const key = attempt.bindings.get(repo.path) ?? createRepositoryIdempotencyKey("binding");
        attempt.bindings.set(repo.path, key);
        setStatusNote(`${t.text("setupBindings")} ${attempt.completed.size}/${toBind.length} · ${repo.path}`);
        try {
          await createRepositoryBinding(host, {
            repositoryBindingId: slugId(`${connId}-${repo.path.replace("/", "-")}`).slice(0, 102) + "-" + key.slice(-16),
            connectionId: connId, repositoryPath: repo.path, defaultBranch: repo.defaultBranch || "main",
            access: bindAccess, active: true,
          }, key, undefined, {secretId, connectionRevision: attempt.revision});
          attempt.completed.add(repo.path);
        } catch (value) {
          failures.push({path:repo.path, message:repositoryMutationFailure(setupFailure(value),t)});
        }
      }
      if (failures.length) {
        setStatusNote(`${t.text("setupBindings")} ${attempt.completed.size}/${toBind.length} · ${[...attempt.completed].join(", ")}`);
        setFailed(failures);
        return;
      }
      clearDraft();
      complete();
    } catch (value) {
      if(oauth&&!attempt.savedSecretId){setStatusNote(undefined);setup.current=null;setDiscoverError(t.text("gitOAuthFailed"));return;}
      setError(setupFailure(value));
    } finally {
      setSubmitting(false);
    }
  }

  const filteredRepos = useMemo(() => {
    const q = repoSearch.trim().toLowerCase();
    return q ? repos.filter((r) => r.path.toLowerCase().includes(q) || (r.description ?? "").toLowerCase().includes(q)) : repos;
  }, [repos, repoSearch]);

  return <Dialog open={open} onOpenChange={changeOpen}><DialogContent title={saved ? "同步仓库" : t.text("newConnectionTitle")} description={saved ? saved.connectionId+" · "+saved.upstreamOrigin : t.text("newConnectionDescription")} closeLabel={t.text("close")}><form className="pc-repository-form pc-connect" noValidate onSubmit={submit}>
    <div inert={submitting || Boolean(statusNote)} style={{display: "contents"}}>
    {!saved && <>
    <div className="pc-platform-row">
    <Field label={t.text("provider")} help={draft.provider === "public" ? t.text("publicConnectionHelp") : undefined} htmlFor="pc-new-provider"><Select id="pc-new-provider" value={draft.provider} onChange={(event) => { const provider = event.target.value as GitProvider; const defaults = { github: "https://github.com", gitlab: "https://gitlab.com", gitea: "", public: "" };
      const standard = !draft.upstreamOrigin || draft.upstreamOrigin === defaults[draft.provider];
      setDraft({ ...draft, provider, upstreamOrigin: standard ? defaults[provider] : draft.upstreamOrigin, credentialSecretId: "", credentialGrantId: "" }); setRepos([]); setSelectedRepos(new Set()); }}>{(["github", "gitlab", "gitea", "public"] as GitProvider[]).map((value) => <SelectOption value={value} key={value}>{t.text(value)}</SelectOption>)}</Select></Field>
    <Field label={t.text("upstreamOrigin")} help={t.text("upstreamOriginHelp")} htmlFor="pc-new-origin"><Input id="pc-new-origin" placeholder="https://" required type="url" maxLength={1024} autoComplete="off" spellCheck={false} aria-invalid={error?.code === "invalid_upstream_origin" || undefined} value={draft.upstreamOrigin} onChange={(event) => setDraft({ ...draft, upstreamOrigin: event.target.value })} /></Field>
    </div>
    </>}
    {draft.provider !== "public" && <>
      <CredentialTabs label={t.text("credentialMode")} enabled={showModes} first={t.text("quickMode")}
        second={t.text("existingMode")} alternate={mode === "existing"} change={next => setMode(next ? "existing" : "quick")}>
    {!canQuickSecret ? <p role="note">{t.text("quickSecretPermission")}</p> : null}
    {mode === "quick" && canQuickSecret ? (
      <>
        {appId && <label><Checkbox checked={oauth} disabled={discovering} onChange={event=>{
          setUseOAuth(event.target.checked);setToken("");setRepos([]);setSelectedRepos(new Set());setNextPage(undefined);setDiscoverError(undefined);verified.current=false;
        }}/>{t.text("gitOAuth")}</label>}
        {saved ? <Button type="button" disabled={discovering} onClick={() => void discoverRepos()}>{discovering?"正在同步…":"重新同步"}</Button> : oauth ? null : <Field label="访问令牌 (PAT)" help="粘贴 GitHub / GitLab / Gitea Token，将自动加密托管到组织密钥并签发授权" htmlFor="pc-quick-git-token">
          <div className="pc-token-row">
            <Input id="pc-quick-git-token" type="password" autoComplete="new-password" placeholder="输入平台访问令牌" value={token} onChange={(event) => {
              verified.current=false; discovery.current?.abort(); setDiscovering(false); setNextPage(undefined); setRepos([]);
              setSelectedRepos(new Set()); setDiscoverError(undefined); setToken(event.target.value);
            }} />
            <Button type="button" disabled={discovering || !token.trim() || !draft.upstreamOrigin.trim()} onClick={() => { void discoverRepos(); }}>
              {discovering ? "拉取中..." : "拉取仓库"}
            </Button>
          </div>
        </Field>}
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
            {nextPage && <Button type="button" disabled={discovering} onClick={() => void discoverRepos(nextPage)}>加载更多仓库</Button>}
            <Input type="search" placeholder="搜索已加载的仓库..." value={repoSearch} onChange={(event) => setRepoSearch(event.target.value)} />
            <div style={{ maxHeight: "180px", overflowY: "auto", display: "grid", gap: "4px", background: "#fff", borderRadius: "6px", padding: "6px", border: "1px solid #e2e8f0" }}>
              {filteredRepos.map((repo) => (
                <label key={repo.path} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "4px 6px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
                  <Checkbox disabled={bound.has(repo.path)} checked={selectedRepos.has(repo.path) || bound.has(repo.path)} onChange={() => toggleRepo(repo.path)} />
                  <span style={{ fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{repo.path}</span>
                  <small style={{ color: "#64748b" }}>{repo.defaultBranch}</small>
                  <Badge tone={repo.isPrivate ? "neutral" : "success"}>{repo.isPrivate ? "私有" : "公开"}</Badge>
                </label>
              ))}
            </div>
          </div>
        ) : null}
      </>
    ) : <>
      <Field label={t.text("credentialSecretId")} help={t.text("credentialReferenceHelp")} htmlFor="pc-new-secret">{host.choices?.gitSecrets ? <praxis-choice config={{ inputId: "pc-new-secret", label: t.text("credentialSecretId"), value: draft.credentialSecretId, required: true, custom: true,
        load: host.choices.gitSecrets, onPick: credentialSecretId => setDraft({ ...draft, credentialSecretId, credentialGrantId: "" }) }} /> : <Input id="pc-new-secret" required maxLength={191} autoComplete="off" spellCheck={false} value={draft.credentialSecretId} onChange={(event) => setDraft({ ...draft, credentialSecretId: event.target.value })} />}</Field>
      {!canQuickSecret && <Field label={t.text("credentialGrantId")} help={t.text("credentialReferenceHelp")} htmlFor="pc-new-grant">{host.choices?.gitGrants ? <praxis-choice config={{ inputId: "pc-new-grant", label: t.text("credentialGrantId"), value: draft.credentialGrantId, required: true, custom: true,
        load: host.choices.gitGrants, parent: draft.credentialSecretId, disabled: !draft.credentialSecretId, onPick: credentialGrantId => setDraft({ ...draft, credentialGrantId }) }} /> : <Input id="pc-new-grant" required maxLength={191} autoComplete="off" spellCheck={false} value={draft.credentialGrantId} onChange={(event) => setDraft({ ...draft, credentialGrantId: event.target.value })} />}</Field>}
    </>}
      </CredentialTabs>
    </>}
    {!saved && <div className="pc-checkbox"><Checkbox id="pc-new-connection-active" checked={draft.active} onCheckedChange={(active) => setDraft({ ...draft, active })} /><span className="praxis-title"><label htmlFor="pc-new-connection-active"><strong>{t.text("enableConnection")}</strong></label><praxis-tip label={t.text("enableConnection")} text={t.text("enableConnectionHelp")} /></span></div>}
    {!saved && <details><summary>{host.locale==="zh-CN"?"高级设置":host.locale==="ja-JP"?"詳細設定":"Advanced settings"}</summary>
    <Field label={t.text("connectionId")} help={t.text("connectionIdHelp")} htmlFor="pc-new-connection-id"><Input id="pc-new-connection-id" placeholder="留空将自动生成，如 github-org" maxLength={191} autoComplete="off" spellCheck={false} aria-invalid={error?.code === "invalid_connection_id" || undefined} value={draft.connectionId} onChange={(event) => setDraft({ ...draft, connectionId: event.target.value })} /></Field>

</details>}
    </div>
    {failed.length > 0 && <ul role="alert">{failed.map(({path,message}) => <li key={path}>{path} · {message} <Button type="button" disabled={submitting} onClick={e => void submit(e,path)}>重试 {path}</Button></li>)}</ul>}
    {(failed.length > 0 || error) && <p>{t.text("setupRetry")}</p>}
    {statusNote ? <p role="status" style={{ fontSize: "12.5px", color: "#2563eb", margin: 0 }}>{statusNote}</p> : null}
    {error ? <p className="pc-inline-error" role="alert">{repositoryMutationFailure(error, t)}</p> : null}
    <div className="pc-dialog__actions"><Button type="button" onClick={dismiss} disabled={submitting}>{t.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting || discovering || (Boolean(saved) && !selectedRepos.size)}>{submitting ? t.text("savingRepository") : saved ? `绑定所选仓库 (${selectedRepos.size})` : mode === "quick" && selectedRepos.size > 0 ? `连接并绑定 (${selectedRepos.size})` : t.text("createConnection")}</Button></div>
  </form></DialogContent></Dialog>;
}

function CreateBindingDialog({ open, initialConnectionId, host, t, close, complete }: { open: boolean; initialConnectionId?: string; host: PraxisControlHost; t: Translator; close(): void; complete(): void }) {
  const [draft, setDraft] = useState(() => ({ repositoryBindingId: "repo-"+crypto.randomUUID(), connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only" as RepositoryAccess, active: true }));
  const [submitting, setSubmitting] = useState(false); const [error, setError] = useState<ApiFailure>();
  useEffect(() => {
    if (open && initialConnectionId) setDraft((current) => ({ ...current, connectionId: initialConnectionId }));
  }, [initialConnectionId, open]);
  const retry = useRef<{snapshot: string; key: string} | null>(null);
  function clearDraft() { retry.current = null; setDraft({ repositoryBindingId: "repo-"+crypto.randomUUID(), connectionId: "", repositoryPath: "", defaultBranch: "main", access: "read_only", active: true }); }
  function dismiss() { if (!submitting) { clearDraft(); setError(undefined); close(); } }
  function changeOpen(next: boolean) { if (!next) dismiss(); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setSubmitting(true); setError(undefined);
    if (!draft.connectionId.trim() || !draft.repositoryPath.trim()) {
      setError(new ApiFailure(400, "invalid_request"));
      setSubmitting(false);
      return;
    }
    try {
      const credentials = await bindingCredentials(host, draft.connectionId, new AbortController().signal);
      const snapshot = JSON.stringify([draft, credentials]);
      if (retry.current?.snapshot !== snapshot) retry.current = {snapshot, key: createRepositoryIdempotencyKey("binding")};
      await createRepositoryBinding(host, draft, retry.current.key, undefined, credentials);
      clearDraft();
      complete();
    }
    catch (value) { setError(value instanceof ApiFailure ? value : new ApiFailure(503, "request_failed")); }
    finally { setSubmitting(false); }
  }
  return <Dialog open={open} onOpenChange={changeOpen}><DialogContent title={t.text("newBindingTitle")} description={t.text("newBindingDescription")} closeLabel={t.text("close")}><form className="pc-repository-form" noValidate onSubmit={submit}>
    <Field label={t.text("connectionId")} help={t.text("bindingConnectionHelp")} htmlFor="pc-binding-connection"><praxis-choice config={{ inputId: "pc-binding-connection", label: t.text("connectionId"), value: draft.connectionId, required: true,
      load: signal => connectionOptions(host, signal, true), onPick: connectionId => setDraft({ ...draft, connectionId }) }} /></Field>
    <Field label={t.text("repositoryPath")} help={t.text("repositoryPathHelp")} htmlFor="pc-repository-path"><Input id="pc-repository-path" required maxLength={512} autoComplete="off" spellCheck={false} placeholder="支持 owner/repo 或直接粘贴 Git URL" value={draft.repositoryPath} onChange={(event) => {
      const raw = event.target.value.trim();
      const urlMatch = raw.match(/^(?:https?:\/\/[^/]+\/|git@[^:]+:)([^/]+\/[^/\s]+?)(?:\.git)?\/?$/i);
      const parsed = urlMatch ? urlMatch[1]! : event.target.value;
      setDraft((cur) => ({
        ...cur,
        repositoryPath: parsed,
      }));
    }} /></Field>
    <Field label={t.text("defaultBranch")} help={t.text("defaultBranchHelp")} htmlFor="pc-default-branch"><Input id="pc-default-branch" maxLength={255} autoComplete="off" spellCheck={false} value={draft.defaultBranch} onChange={(event) => setDraft({ ...draft, defaultBranch: event.target.value })} /></Field>
    <Field label={t.text("access")} help={t.text("accessHelp")} htmlFor="pc-binding-access"><Select id="pc-binding-access" value={draft.access} onChange={(event) => setDraft({ ...draft, access: event.target.value as RepositoryAccess })}><SelectOption value="read_only">{t.text("read_only")}</SelectOption><SelectOption value="read_write">{t.text("read_write")}</SelectOption></Select></Field>
    <div className="pc-checkbox"><Checkbox id="pc-new-binding-active" checked={draft.active} onCheckedChange={(active) => setDraft({ ...draft, active })} /><span className="praxis-title"><label htmlFor="pc-new-binding-active"><strong>{t.text("enableBinding")}</strong></label><praxis-tip label={t.text("enableBinding")} text={t.text("enableBindingHelp")} /></span></div>
<details style={{gridColumn:"1 / -1"}}><summary style={{cursor:"pointer",paddingBlock:8}}>{host.locale==="zh-CN"?"高级设置":host.locale==="ja-JP"?"詳細設定":"Advanced settings"}</summary>
    <Field label={t.text("repositoryBindingId")} help={t.text("bindingIdHelp")} htmlFor="pc-new-binding-id"><Input id="pc-new-binding-id" required maxLength={191} autoComplete="off" spellCheck={false} value={draft.repositoryBindingId} onChange={(event) => setDraft({ ...draft, repositoryBindingId: event.target.value })} /></Field>
</details>
    {error ? <p className="pc-inline-error" role="alert">{repositoryMutationFailure(error, t)}</p> : null}
    <div className="pc-dialog__actions"><Button type="button" onClick={dismiss} disabled={submitting}>{t.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting}>{t.text(submitting ? "savingRepository" : "createBinding")}</Button></div>
  </form></DialogContent></Dialog>;
}

function ConnectionSheet({ manage, value, t, close }: { manage?:()=>void; value?: GitConnectionItem; t: Translator; close(): void }) {
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) close(); }}>{value ? <SheetContent title={t.text("connectionDetails")} description={t.text("connectionDetailsDescription")} closeLabel={t.text("close")}><DetailSection title={t.text("connectionFacts")} values={[[t.text("connectionId"), value.connectionId], [t.text("provider"), t.text(value.provider)], [t.text("upstreamOrigin"), value.upstreamOrigin], [t.text("credentialState"), t.text(value.credentialConfigured ? "credentialConfigured" : "noCredential")], [t.text("status"), t.text(value.active ? "enabled" : "disabled")], [t.text("revision"), value.revision], [t.text("created"), t.dateTime(value.createdAtMilliseconds)], [t.text("updated"), t.dateTime(value.updatedAtMilliseconds)]]} />{manage && <Button type="button" onClick={manage}>{t.text("manageGit")}</Button>}</SheetContent> : null}</Dialog>;
}

function BindingSheet({ value, t, close }: { value?: RepositoryBindingItem; t: Translator; close(): void }) {
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) close(); }}>{value ? <SheetContent title={t.text("bindingDetails")} description={t.text("bindingDetailsDescription")} closeLabel={t.text("close")}><DetailSection title={t.text("bindingFacts")} values={[[t.text("repositoryBindingId"), value.repositoryBindingId], [t.text("repositoryPath"), value.repositoryPath], [t.text("connectionId"), value.connectionId], [t.text("defaultBranch"), value.defaultBranch || t.text("notSpecified")], [t.text("access"), t.text(value.access)], [t.text("status"), t.text(value.active ? "enabled" : "disabled")], [t.text("revision"), value.revision], [t.text("created"), t.dateTime(value.createdAtMilliseconds)], [t.text("updated"), t.dateTime(value.updatedAtMilliseconds)]]} /></SheetContent> : null}</Dialog>;
}

function DetailSection({ title, values }: { title: string; values: Array<[string, string]> }) { return <section className="pc-detail-section"><h2>{title}</h2><dl>{values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>; }
function ActiveBadge({ active, t }: { active: boolean; t: Translator }) { return <Badge tone={active ? "success" : "neutral"}>{t.text(active ? "enabled" : "disabled")}</Badge>; }
function repositoryFailureState<T>(current: LoadState<T>, error: unknown): LoadState<T> { return { ...current, loading: false, error: error instanceof ApiFailure ? error : new ApiFailure(503, "request_failed") }; }
function repositoryFailureText(error: ApiFailure | undefined, t: Translator): string { if (error?.status === 403) return t.text("repositoryForbidden"); if (error?.status === 429) return t.text("rateLimited"); return t.text("repositoryLoadFailed"); }
function setupFailure(value: unknown): ApiFailure {
  if (value instanceof ApiFailure) return value;
  const status = value instanceof Error && "status" in value && typeof value.status === "number" ? value.status : 503;
  return new ApiFailure(status, "request_failed");
}
function repositoryMutationFailure(error: ApiFailure, t: Translator): string { if (error.code === "invalid_upstream_origin") return t.text("repositoryOriginInvalid"); if (error.code === "invalid_connection_id") return t.text("repositoryConnectionIdInvalid"); if (error.status === 403) return t.text("repositoryManageForbidden"); if (error.status === 409) return t.text("repositoryConflict"); if (error.status === 429) return t.text("rateLimited"); if (error.status === 400) return t.text("repositoryInvalid"); return t.text("repositoryCreateFailed"); }
function validIdentifier(value: string): boolean { return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(value); }

function GitLifecycleDialog({connection,host,t,close,complete}:{
  connection:GitConnectionItem;host:PraxisControlHost;t:Translator;close():void;complete(action:GitAction):void;
}){
  const [impact,setImpact]=useState<GitImpact>();
  const [action,setAction]=useState<GitAction>();
  const [origin,setOrigin]=useState(connection.upstreamOrigin);
  const [token,setToken]=useState("");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [locked,setLocked]=useState(false);
  const attempt=useRef<{key:string;secret?:string;refs?:{secretId:string;grantId:string};grants?:GitEdit["grants"];edit?:GitEdit} | null>(null);
  const privateGit=connection.provider!=="public";
  const appId=useGitHubApp(host,connection.provider==="github"&&origin==="https://github.com");
  const [useOAuth,setUseOAuth]=useState(false);
  const oauth=Boolean(appId&&useOAuth);
  const id=connection.connectionId;
  const labels={enable:"gitEnable",disable:"gitDisable",delete:"gitDelete",edit:"gitEdit"} as const;
  const canEdit=!privateGit || Boolean(host.provisionSecretGrant && (!impact?.bindings.length || host.issueRouteGrant));
  useEffect(()=>{
    const controller=new AbortController();
    gitImpact(host,connection,controller.signal).then(setImpact).catch(err=>{
      if (!controller.signal.aborted) setError(err instanceof ApiFailure && err.status===409 ? t.text("gitConflict") : repositoryMutationFailure(setupFailure(err),t));
    });
    return ()=>controller.abort();
  },[connection,host,t]);
  function choose(next:GitAction){
    setError("");setNotice("");setAction(next);attempt.current=null;
  }
  async function testConnection(){
    setError("");setNotice("");setBusy(true);
    try{
      await fetchRemoteRepositories(host,connection.provider,connection.upstreamOrigin,"",1,new AbortController().signal,connection);
      setNotice(t.text(privateGit?"gitTestOK":"gitHostOK"));
    }catch{setError(t.text("gitEditFailed"));}
    finally{setBusy(false);}
  }
  async function confirm(){
    if(!impact || !action || busy)return;
    setBusy(true);setNotice("");setError("");
    const change=attempt.current??={key:crypto.randomUUID()};
    try{
      if(action==="edit"&&!change.edit){
        const target=origin.trim().replace(/\/+$/,"");
        if(!validHTTPSOrigin(target)) throw new ApiFailure(400,"invalid_upstream_origin");
        if(privateGit){
          if(!host.provisionSecretGrant || !canEdit)throw new ApiFailure(403,"forbidden");
          let githubOAuth;
          if(oauth && !change.secret){
            try{githubOAuth=await host.authorizeGitHub!(appId)}
            catch{setError(t.text("gitOAuthCancelled"));return;}
            setLocked(true);
          }
          if(!oauth&&!locked){
            try{await fetchRemoteRepositories(host,connection.provider,target,token.trim(),1,new AbortController().signal);}
            catch{setError(t.text("gitEditFailed"));return;}
            setLocked(true);
          }
          const digest=await repositoryRevision("git_discovery",connection.provider,target,id);
          change.refs??=await host.provisionSecretGrant({
            githubOAuth,setupId:change.key,name:`git-${id.slice(0,115)}-${change.key}`,kind:"bearer_token",purpose:"git_discovery",
            secretValue:token.trim(),savedSecretId:change.secret,onSecretCreated:secret=>{change.secret=secret;setToken("");},
            routeKey:id,connectionKey:id,connectionRevision:digest,routeRevision:digest,
          });
          setToken("");
          const {secretId,grantId}=change.refs;
          const revision=await repositoryRevision(connection.provider,target,secretId,grantId);
          const grants:NonNullable<GitEdit["grants"]>=change.grants??=[];
          for(const b of impact.bindings.slice(grants.length)){
            setNotice(`${t.text("setupBindings")} ${grants.length}/${impact.bindings.length}`);
            const grant=await host.issueRouteGrant!({secretId,connectionKey:id,connectionRevision:revision,
              routeKey:b.id,routeRevision:b.revision,requestId:"binding-"+change.key+"-"+grants.length});
            grants.push({id:b.id,grant_id:grant});
          }
          change.edit={upstream_origin:target,credential_secret_id:secretId,credential_grant_id:grantId,grants};
        }else{
          change.edit={upstream_origin:target};
          setLocked(true);
        }
      }
      await changeGitConnection(host,id,action,impact,change.key,change.edit);
      complete(action);
    }catch(err){
      setNotice("");
      if(oauth&&!change.secret){setLocked(false);attempt.current=null;setError(t.text("gitOAuthFailed"));return;}
      setError(err instanceof ApiFailure && err.status===409 ? t.text("gitConflict") : repositoryMutationFailure(setupFailure(err),t));
    }finally{setBusy(false);}
  }
  return <Dialog open onOpenChange={open=>{if(!open&&!busy)close();}}>
    <DialogContent title={t.text(action?labels[action]:"manageGit")} description={id+" · "+connection.upstreamOrigin} closeLabel={t.text("close")}>
      <div className="pc-repository-form pc-git-management">
        {!action && <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {connection.active && <Button type="button" disabled={busy} onClick={()=>void testConnection()}>{t.text("gitTest")}</Button>}
          {(["edit",connection.active?"disable":"enable","delete"] as GitAction[]).map(key=>
            <Button type="button" key={key} disabled={busy||!impact||(key==="edit"&&!canEdit)} onClick={()=>choose(key)}>{t.text(labels[key])}</Button>)}
        </div>}
        {!action&&appId&&<a href={"https://github.com/settings/connections/applications/"+encodeURIComponent(appId)} target="_blank" rel="noopener noreferrer">{t.text("gitOAuthRevoke")}</a>}
        {action==="edit" && <>
          <Field label={t.text("upstreamOrigin")} htmlFor="git-target"><Input id="git-target" type="url" maxLength={512} disabled={locked||busy} value={origin} onChange={e=>{setOrigin(e.target.value);setToken("");setUseOAuth(false);}} /></Field>
          {privateGit && <CredentialTabs label={t.text("credentialMode")} enabled={Boolean(appId)}
            first={t.text("gitToken")} second="GitHub OAuth" alternate={oauth} disabled={locked || busy}
            change={next => { setUseOAuth(next); setToken(""); }}>
            {oauth ? <p role="note">{t.text("gitOAuth")}</p> : <Field label={t.text("gitToken")} htmlFor="git-token" help={t.text("gitEditNote")}><Input id="git-token" type="password" autoComplete="new-password" disabled={locked||busy} value={token} onChange={e=>setToken(e.target.value)}/></Field>}
          </CredentialTabs>}
        </>}
        {action==="delete" && <p>{t.text("gitDeleteNote")}</p>}
        {action==="disable" && <p>{t.text("gitDisableNote")}</p>}
        {impact && <section style={{maxHeight:260,overflow:"auto"}}>
          <strong>{t.text("gitImpact")}</strong>
          {!impact.bindings.length && <p>{t.text("gitNone")}</p>}
          <ul>{impact.bindings.map(b=><li key={b.id}>{b.path} · {b.id}</li>)}</ul>
          <ul>{impact.environments.map(e=><li key={e.id}>{e.name || e.id}{e.name && " · "+e.id}</li>)}</ul>
        </section>}
        {notice && <p role="status">{notice}</p>}
        {error && <p className="pc-inline-error" role="alert">{error}</p>}
        <div className="pc-dialog__actions">
          <Button type="button" disabled={busy} onClick={close}>{t.text("cancel")}</Button>
          {action && <Button type="button" variant="primary" disabled={busy||!impact||(action==="edit"&&privateGit&&!oauth&&!locked&&!token.trim())} onClick={()=>void confirm()}>{t.text(action==="delete"?"gitDelete":"gitConfirm")}</Button>}
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}

function CredentialTabs({label, enabled, first, second, alternate, disabled, change, children}: {
  label: string; enabled: boolean; first: string; second: string; alternate: boolean;
  disabled?: boolean; change(next: boolean): void; children: React.ReactNode;
}) {
  const id = React.useId();
  return <>
    {enabled && <div className="pc-mode-tabs" role="tablist" aria-label={label} onKeyDown={event => {
      if (disabled || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? false : event.key === "End" ? true : !alternate;
      (event.currentTarget.children[Number(next)] as HTMLButtonElement).focus();
      if (alternate !== next) change(next);
    }}>
      {[first, second].map((title, index) => (
        <button type="button" role="tab" key={title} id={`${id}-${index}`} disabled={disabled}
          aria-selected={alternate === Boolean(index)} tabIndex={alternate === Boolean(index) ? 0 : -1}
          aria-controls={id} onClick={() => { if (alternate !== Boolean(index)) change(Boolean(index)); }}>
          {title}
        </button>
      ))}
    </div>}
    <div className="pc-auth-panel" id={id} role={enabled ? "tabpanel" : undefined}
      aria-labelledby={enabled ? `${id}-${Number(alternate)}` : undefined}>{children}</div>
  </>;
}
