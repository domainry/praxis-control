import { EnvironmentManagementPage } from "./EnvironmentManagementPage";
import { controlEnvironmentReadCapability, controlEnvironmentManageCapability } from "./contracts";
import {runtimeButtons,type RuntimeSelection} from "./RuntimeActions";
import { WorkspaceActionDialog } from "./WorkspaceActions";
import { profileChoices } from "./choices";
import { EmptyResults, PageIntro } from "./components/PageIntro";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ChevronRight, RefreshCw } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { ApiFailure, listRuntimes, type DriverKind, type Page, type PageQuery, type RuntimeItem, type RuntimeState, type SortField } from "./project-client";
import { Badge, Button, Dialog, Input, RowActions, Select, SelectOption, SheetContent } from "./components/ui";
import type { PraxisControlHost } from "./contracts";
import { translator, type Translator } from "./i18n";

type ResourceTab = "runtimes" | "templates";
type LoadState<T> = { loading: boolean; value?: Page<T>; error?: ApiFailure; refreshedAt?: number };

const initialQuery: PageQuery = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc" };

export function ControlResourcesPage({ host }: { host: PraxisControlHost }) {
  const t = useMemo(() => translator(host.locale), [host.locale]);
  const [query, setQuery] = useState<PageQuery>(initialQuery);
  const [draft, setDraft] = useState({ state: "", driver: "", userId: "", executionProfile: "" });
  const [filterError, setFilterError] = useState(false);
  const [runtimeState, setRuntimeState] = useState<LoadState<RuntimeItem>>({ loading: true });
  const canViewTemplates = host.templatesAvailable !== false && host.hasCapability(controlEnvironmentReadCapability) && host.hasCapability(controlEnvironmentManageCapability);
  const [tab, setTab] = useState<ResourceTab>(canViewTemplates && host.view === "blueprints" ? "templates" : "runtimes");
  function switchTab(next: ResourceTab) {
    if (host.selectResourceTab) host.selectResourceTab(next === "templates");
    else setTab(next);
  }
  const templateHost = useMemo(() => ({ ...host, view: "blueprints" as const }), [host]);
  const [operation,setOperation]=useState<RuntimeSelection>();
  const [selectedRuntime, setSelectedRuntime] = useState<RuntimeItem>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    if (tab === "runtimes") {
      setRuntimeState((current) => ({ ...current, loading: true, error: undefined }));
      listRuntimes(host, query, controller.signal).then(
        (value) => setRuntimeState({ loading: false, value, refreshedAt: Date.now() }),
        (error: unknown) => { if (!controller.signal.aborted) setRuntimeState((current) => failureState(current, error)); },
      );
    }
    return () => controller.abort();
  }, [host, query, attempt]);

  function applyFilters(event: React.FormEvent) {
    event.preventDefault();
    const userId = draft.userId.trim(); const executionProfile = draft.executionProfile.trim();
    if (![userId, executionProfile].every((value) => value === "" || validFilterIdentifier(value))) { setFilterError(true); return; }
    setFilterError(false);
    setQuery((current) => ({
      ...current, page: 1,
      ...(draft.state ? { state: draft.state as RuntimeState } : { state: undefined }),
      ...(draft.driver ? { driver: draft.driver as DriverKind } : { driver: undefined }),
      ...(userId ? { userId } : { userId: undefined }),
      ...(executionProfile ? { executionProfile } : { executionProfile: undefined }),
    }));
  }
  function clearFilters() {
    setDraft({ state: "", driver: "", userId: "", executionProfile: "" });
    setFilterError(false);
    setQuery((current) => ({ ...current, page: 1, state: undefined, driver: undefined, userId: undefined, executionProfile: undefined }));
  }

  return <main className="pc-page">
    <header className="pc-page__header">
      <PageIntro title={t.text("title")} description={t.text("description")}
        help={t.text("tenantBoundary")} scope={t.text("tenantBoundaryDescription")} />
      <Button onClick={() => setAttempt((value) => value + 1)} disabled={tab === "runtimes" && runtimeState.loading}><RefreshCw aria-hidden="true" size={15} />{t.text("refresh")}</Button>
    </header>
    <div data-praxis-tabs role="tablist" aria-label={t.text("title")}>
      <Button variant="ghost" role="tab" id="resource-runtimes" aria-controls="resource-panel" tabIndex={tab === "runtimes" ? 0 : -1} aria-selected={tab === "runtimes"} onClick={() => switchTab("runtimes")}>{t.text("runtimes")}</Button>
      {canViewTemplates && <Button variant="ghost" role="tab" id="resource-templates" aria-controls="resource-panel" tabIndex={tab === "templates" ? 0 : -1} aria-selected={tab === "templates"} onClick={() => switchTab("templates")}>{t.text("imageTemplates")}</Button>}
    </div>
    <div id="resource-panel" role="tabpanel" aria-labelledby={`resource-${tab}`}>
    {tab === "templates" && canViewTemplates ? <EnvironmentManagementPage host={templateHost} embeddedRefresh={attempt} /> :
    <section className="pc-workspace">
      <FilterToolbar host={host} query={query} draft={draft} setDraft={(value) => { setDraft(value); setFilterError(false); }} filterError={filterError} setQuery={setQuery} apply={applyFilters} clear={clearFilters} t={t} />
      <RuntimeTable host={host} operate={setOperation} state={runtimeState} query={query} t={t} retry={() => setAttempt((value) => value + 1)} select={setSelectedRuntime} />
      <Pagination state={runtimeState} query={query} setQuery={setQuery} t={t} />
    </section>}
    </div>
    {operation&&<WorkspaceActionDialog host={host} selection={operation} close={()=>{setOperation(undefined);setAttempt(v=>v+1)}}/>}
    <RuntimeSheet value={selectedRuntime} t={t} close={() => setSelectedRuntime(undefined)} />
  </main>;
}

function FilterToolbar({ host, query, draft, setDraft, filterError, setQuery, apply, clear, t }: {
  host: PraxisControlHost;
  query: PageQuery; draft: { state: string; driver: string; userId: string; executionProfile: string };
  setDraft(value: { state: string; driver: string; userId: string; executionProfile: string }): void; filterError: boolean;
  setQuery(value: React.SetStateAction<PageQuery>): void; apply(event: React.FormEvent): void; clear(): void; t: Translator;
}) {
  const runtimeStates: RuntimeState[] = ["provisioning", "ready", "stopping", "stopped", "failed"];
  const update = (key: keyof typeof draft, value: string) => setDraft({ ...draft, [key]: value });
  return <form className="pc-toolbar" onSubmit={apply} aria-label={t.text("runtimeFilters")}>
    <div className="pc-filter-grid">
      <label><span>{t.text("state")}</span><Select value={draft.state} onChange={(event) => update("state", event.target.value)}><SelectOption value="">{t.text("allStates")}</SelectOption>{runtimeStates.map((value) => <SelectOption key={value} value={value}>{t.text(value)}</SelectOption>)}</Select></label>
      <label><span>{t.text("driver")}</span><Select value={draft.driver} onChange={(event) => update("driver", event.target.value)}><SelectOption value="">{t.text("allDrivers")}</SelectOption>{(["local_docker", "remote_docker", "kubernetes"] as DriverKind[]).map((value) => <SelectOption key={value} value={value}>{t.text(value)}</SelectOption>)}</Select></label>
      <label><span>{t.text("userId")}</span>{host.choices?.members ? <praxis-choice config={{ label: t.text("userId"), value: draft.userId, load: host.choices.members, custom: true, placeholder: t.text("filterUserPlaceholder"),
        onPick: userId => { setDraft({ ...draft, userId }); } }} /> : <Input value={draft.userId} aria-invalid={filterError || undefined} maxLength={191} onChange={(event) => update("userId", event.target.value)} placeholder={t.text("filterUserPlaceholder")} />}</label>
      <label><span>{t.text("executionProfile")}</span><praxis-choice config={{ label: t.text("executionProfile"), value: draft.executionProfile, placeholder: t.text("filterProfilePlaceholder"), custom: true,
        load: signal => profileChoices(host, signal), onPick: executionProfile => setDraft({ ...draft, executionProfile }) }} /></label>
    </div>
    <div className="pc-toolbar__controls">
      <label><span>{t.text("sortBy")}</span><Select value={query.sort} onChange={(event) => setQuery((current) => ({ ...current, page: 1, sort: event.target.value as SortField }))}><SelectOption value="updated_at">{t.text("updated")}</SelectOption><SelectOption value="created_at">{t.text("created")}</SelectOption><SelectOption value="state">{t.text("state")}</SelectOption><SelectOption value="user_id">{t.text("userId")}</SelectOption></Select></label>
      <label><span>{t.text("direction")}</span><Select value={query.direction} onChange={(event) => setQuery((current) => ({ ...current, page: 1, direction: event.target.value as "asc" | "desc" }))}><SelectOption value="desc">{t.text("descending")}</SelectOption><SelectOption value="asc">{t.text("ascending")}</SelectOption></Select></label>
      <div className="pc-toolbar__actions"><Button type="button" variant="ghost" onClick={clear}>{t.text("clearFilters")}</Button><Button type="submit" variant="primary">{t.text("applyFilters")}</Button></div>
    </div>
    {filterError ? <p className="pc-filter-error" role="alert">{t.text("invalidFilter")}</p> : null}
  </form>;
}

function RuntimeTable({ host, operate, state, query, t, retry, select }: { host:PraxisControlHost; operate(value:RuntimeSelection):void; state: LoadState<RuntimeItem>; query: PageQuery; t: Translator; retry(): void; select(value: RuntimeItem): void }) {
  const columns = useMemo<Array<ColumnDef<RuntimeItem>>>(() => [
    { id: "runtime", header: t.text("runtime"), cell: ({ row }) => <PrimaryCell primary={resourceLabel(row.original.runtimeId, t.text("runtime"))} secondary={row.original.executionProfile} /> },
    { id: "user", header: t.text("userId"), cell: ({ row }) => row.original.userId === host.userId ? (host.locale==="zh-CN"?"我":host.locale==="ja-JP"?"自分":"Me") : <code>{row.original.userId}</code> },
    { id: "status", header: t.text("status"), cell: ({ row }) => <StateBadge value={row.original.state} t={t} /> },
    { id: "driver", header: t.text("driver"), cell: ({ row }) => t.text(row.original.driver) },
    { id: "resources", header: t.text("resources"), cell: ({ row }) => `${t.number(row.original.cpuCount)} ${t.text("cpu")} · ${t.bytes(row.original.memoryBytes)}` },
    { id: "updated", header: t.text("updated"), cell: ({ row }) => <time dateTime={new Date(row.original.updatedAtMilliseconds).toISOString()}>{t.dateTime(row.original.updatedAtMilliseconds)}</time> },
    {id:"actions",header:t.text("actions"),cell:({row})=><RowActions moreLabel={t.text("moreActions")} actions={runtimeButtons(host,row.original,operate)}/>},
  ], [host, operate, select, t]);
  return <ResourceTable data={state.value?.items ?? []} columns={columns} state={state} query={query} empty={t.text("emptyRuntimes")} loading={t.text("loadingRuntimes")} t={t} retry={retry} rowId={(value) => value.runtimeId} select={select} mobile={(value) => <><div><StateBadge value={value.state} t={t} /><strong>{value.runtimeId}</strong><ChevronRight aria-hidden="true" size={17} /></div><span>{value.userId} · {t.text(value.driver)}</span><small>{t.number(value.cpuCount)} {t.text("cpu")} · {t.bytes(value.memoryBytes)} · {t.dateTime(value.updatedAtMilliseconds)}</small></>} />;
}

function ResourceTable<T>({ data, columns, state, empty, loading, t, retry, rowId, select, mobile }: {
  data: T[]; columns: Array<ColumnDef<T>>; state: LoadState<T>; query: PageQuery; empty: string; loading: string; t: Translator; retry(): void;
  rowId(value: T): string; select(value: T): void; mobile(value: T): React.ReactNode;
}) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
  if (state.loading && !state.value) return <div className="pc-state" role="status">{loading}</div>;
  if (state.error && !state.value) return <div className="pc-state" role="alert">
    <strong>{failureText(state.error, t)}</strong>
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

function Pagination<T>({ state, query, setQuery, t }: { state: LoadState<T>; query: PageQuery; setQuery(value: React.SetStateAction<PageQuery>): void; t: Translator }) {
  const total = state.value?.total ?? 0; const pages = Math.max(1, Math.ceil(total / query.pageSize));
  const start = total === 0 ? 0 : (query.page - 1) * query.pageSize + 1; const end = Math.min(total, query.page * query.pageSize);
  if (!total && query.page === 1) return null;
  return <footer className="pc-pagination"><span>{t.text("pageSummary", { start: t.number(start), end: t.number(end), total: t.number(total) })}</span><div className="pc-pagination__controls"><label><span>{t.text("rowsPerPage")}</span><Select value={query.pageSize} onChange={(event) => setQuery((current) => ({ ...current, page: 1, pageSize: Number(event.target.value) }))}><SelectOption value="10">10</SelectOption><SelectOption value="20">20</SelectOption><SelectOption value="50">50</SelectOption><SelectOption value="100">100</SelectOption></Select></label><Button disabled={query.page <= 1 || state.loading} onClick={() => setQuery((current) => ({ ...current, page: current.page - 1 }))}>{t.text("previous")}</Button><span>{t.text("pageNumber", { page: query.page, pages })}</span><Button disabled={query.page >= pages || state.loading} onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}>{t.text("next")}</Button></div></footer>;
}

function RuntimeSheet({ value, t, close }: { value?: RuntimeItem; t: Translator; close(): void }) {
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) close(); }}>{value ? <SheetContent title={t.text("runtimeDetails")} description={t.text("runtimeDetailsDescription")} closeLabel={t.text("close")}>
    <DetailSection title={t.text("identity")} values={[[t.text("runtimeId"), value.runtimeId], [t.text("userId"), value.userId], [t.text("executionProfile"), value.executionProfile], [t.text("driver"), t.text(value.driver)]]} />
    <DetailSection title={t.text("health")} values={[[t.text("status"), t.text(value.state)], [t.text("observed"), value.observedAtMilliseconds ? t.dateTime(value.observedAtMilliseconds) : t.text("notReported")], [t.text("created"), t.dateTime(value.createdAtMilliseconds)], [t.text("updated"), t.dateTime(value.updatedAtMilliseconds)]]} />
    <DetailSection title={t.text("launchFacts")} values={[[t.text("imageReference"), value.imageReference], [t.text("imageDigest"), value.imageDigest], [t.text("securityProfile"), value.securityProfileRevision], [t.text("networkPolicy"), value.networkPolicyRevision], [t.text("fencingRevision"), t.number(value.fencingRevision)], [t.text("readOnlyRoot"), t.text(value.readOnlyRootFS ? "yes" : "no")]]} />
    <DetailSection title={t.text("capacity")} values={[[t.text("cpu"), t.number(value.cpuCount)], [t.text("memory"), t.bytes(value.memoryBytes)], [t.text("volume"), t.bytes(value.volumeBytes)], [t.text("pidLimit"), t.number(value.pidLimit)], [t.text("idleTimeout"), t.duration(value.idleTimeoutMilliseconds)]]} />
  </SheetContent> : null}</Dialog>;
}

function DetailSection({ title, values }: { title: string; values: Array<[string, string]> }) { return <section className="pc-detail-section"><h2>{title}</h2><dl>{values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>; }
function resourceLabel(id: string, name: string) {
  return /^runtime_[a-f0-9]{20,}$/.test(id) ? name+" · "+id.slice(-6) : id;
}

function PrimaryCell({ primary, secondary }: { primary: string; secondary: string }) { return <span className="pc-primary-cell"><strong>{primary}</strong><small>{secondary}</small></span>; }
function StateBadge({ value, t }: { value: RuntimeState; t: Translator }) { const tone = value === "ready" ? "success" : value === "failed" ? "danger" : ["provisioning", "stopping"].includes(value) ? "warning" : "neutral"; return <Badge tone={tone}>{t.text(value)}</Badge>; }
function failureState<T>(current: LoadState<T>, error: unknown): LoadState<T> { const failure = error instanceof ApiFailure ? error : new ApiFailure(503, "request_failed"); return { ...current, value: failure.status === 401 || failure.status === 403 ? undefined : current.value, loading: false, error: failure }; }
function failureText(error: ApiFailure | undefined, t: Translator): string { if (error?.status === 403) return t.text("forbidden"); if (error?.status === 429) return t.text("rateLimited"); return t.text("loadFailed"); }
function validFilterIdentifier(value: string): boolean { return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(value); }
