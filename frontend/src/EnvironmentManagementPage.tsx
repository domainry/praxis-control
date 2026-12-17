import {canLaunch,WorkspaceLaunch} from "./WorkspaceLaunch";
import {BlueprintPicker,presets,useSuggestion} from "./BlueprintPicker";
import { activeBlueprints, bindingOptions, distinct, profileChoices } from "./choices";
import { controlRepositoryReadCapability } from "./contracts";
import { EmptyResults, PageIntro } from "./components/PageIntro";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ChevronRight, Plus, RefreshCw } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Badge, Button, Dialog, DialogContent, Field, Input, RowActions, Select, SelectOption, SheetContent } from "./components/ui";
import {
  ApiFailure, createEnvironment, createEnvironmentBlueprint, createEnvironmentIdempotencyKey,
  listEnvironmentBlueprints, listEnvironments, type ActiveFilter, type CodingAgentMode,
  type EnvironmentBlueprintItem, type EnvironmentBlueprintQuery, type EnvironmentItem, type EnvironmentQuery, type Page,
} from "./project-client";
import {
  controlEnvironmentBlueprintManageCapability, controlEnvironmentManageCapability, type PraxisControlHost,
} from "./contracts";
import { translator, type Translator } from "./i18n";

type EnvironmentTab = "environments" | "blueprints";
type LoadState<T> = { loading: boolean; value?: Page<T>; error?: ApiFailure };

const initialEnvironmentQuery: EnvironmentQuery = { page: 1, pageSize: 20, sort: "updated_at", direction: "desc", active: "true" };
const initialBlueprintQuery: EnvironmentBlueprintQuery = { page: 1, pageSize: 100, sort: "updated_at", direction: "desc", active: "true" };

export function EnvironmentManagementPage({ host, embeddedRefresh }: { host: PraxisControlHost; embeddedRefresh?: number }) {
  const t = useMemo(() => translator(host.locale), [host.locale]);
  const [tab, setTab] = useState<EnvironmentTab>(host.view==="blueprints"?"blueprints":"environments");
  const [environmentQuery, setEnvironmentQuery] = useState<EnvironmentQuery>(initialEnvironmentQuery);
  const [blueprintQuery, setBlueprintQuery] = useState<EnvironmentBlueprintQuery>(initialBlueprintQuery);
  const [environmentState, setEnvironmentState] = useState<LoadState<EnvironmentItem>>({ loading: true });
  const [blueprintState, setBlueprintState] = useState<LoadState<EnvironmentBlueprintItem>>({ loading: true });
  const [search, setSearch] = useState("");
  const [launching,setLaunching]=useState<{env:EnvironmentItem;redirect:boolean}>();
  const [selectedEnvironment, setSelectedEnvironment] = useState<EnvironmentItem>();
  const [selectedBlueprint, setSelectedBlueprint] = useState<EnvironmentBlueprintItem>();
  const [createEnvironmentOpen, setCreateEnvironmentOpen] = useState(false);
  const [initialBlueprintKey, setInitialBlueprintKey] = useState<string>();
  const [publishBlueprintOpen, setPublishBlueprintOpen] = useState(false);
  const [success, setSuccess] = useState<EnvironmentTab>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (host.view === "blueprints") return;
    const controller = new AbortController();
    setEnvironmentState((current) => ({ ...current, loading: true, error: undefined }));
    listEnvironments(host, environmentQuery, controller.signal).then(
      (value) => setEnvironmentState({ loading: false, value }),
      (error: unknown) => { if (!controller.signal.aborted) setEnvironmentState((current) => failureState(current, error)); },
    );
    return () => controller.abort();
  }, [host, environmentQuery, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    setBlueprintState((current) => ({ ...current, loading: true, error: undefined }));
    listEnvironmentBlueprints(host, blueprintQuery, controller.signal).then(
      (value) => setBlueprintState({ loading: false, value }),
      (error: unknown) => { if (!controller.signal.aborted) setBlueprintState((current) => failureState(current, error)); },
    );
    return () => controller.abort();
  }, [host, blueprintQuery, attempt, embeddedRefresh]);

  const normalizedSearch = search.trim().toLocaleLowerCase(t.locale);
  const environments = (environmentState.value?.items ?? []).filter((value) => !normalizedSearch ||
    `${value.displayName} ${value.environmentId} ${value.blueprintId}`.toLocaleLowerCase(t.locale).includes(normalizedSearch));
  const blueprints = (blueprintState.value?.items ?? []).filter((value) => !normalizedSearch ||
    `${value.displayName} ${value.blueprintId} ${value.executionProfile} ${value.codingAgentProvider}`.toLocaleLowerCase(t.locale).includes(normalizedSearch));
  const activeState = tab === "environments" ? environmentState : blueprintState;

  function switchTab(next: EnvironmentTab) {
    setTab(next); setSearch(""); setSuccess(undefined); setSelectedEnvironment(undefined); setSelectedBlueprint(undefined);
  }

  const embedded = embeddedRefresh !== undefined;
  const Container = embedded ? "div" : "main";
  return <Container className={embedded ? undefined : "pc-page"}>
    {!embedded && <header className="pc-page__header">
      <PageIntro title={host.locale==="zh-CN" && host.view ? (host.view==="blueprints"?"镜像模板":"开发环境") : t.text("environmentTitle")} description={t.text("environmentDescription")}
        help={t.text("environmentBoundary")} scope={t.text("environmentBoundaryDescription")} />
      <Button onClick={() => setAttempt((value) => value + 1)} disabled={activeState.loading}><RefreshCw aria-hidden="true" size={15} />{t.text("refresh")}</Button>
    </header>}
    {success ? <p className="pc-success" role="status">{t.text(success === "environments" ? "environmentCreated" : "blueprintPublished")}</p> : null}
    {!host.view && <div data-praxis-tabs role="tablist" aria-label={t.text("environmentTitle")}>
      <Button variant="ghost" role="tab" id="environment-environments" aria-controls="environment-panel" tabIndex={tab === "environments" ? 0 : -1} aria-selected={tab === "environments"} onClick={() => switchTab("environments")}>{t.text("myEnvironments")}</Button>
      <Button variant="ghost" role="tab" id="environment-blueprints" aria-controls="environment-panel" tabIndex={tab === "blueprints" ? 0 : -1} aria-selected={tab === "blueprints"} onClick={() => switchTab("blueprints")}>{t.text("blueprintCatalog")}</Button>
    </div>}
    <section className="pc-workspace" id="environment-panel" role={host.view?undefined:"tabpanel"} aria-labelledby={host.view?undefined:`environment-${tab}`}>
      <EnvironmentToolbar
        tab={tab} search={search} setSearch={setSearch} environmentQuery={environmentQuery} setEnvironmentQuery={setEnvironmentQuery}
        blueprintQuery={blueprintQuery} setBlueprintQuery={setBlueprintQuery} t={t}
        canCreate={tab === "environments" ? host.hasCapability(controlEnvironmentManageCapability) : host.hasCapability(controlEnvironmentBlueprintManageCapability)}
        create={() => { if (tab === "environments") { setInitialBlueprintKey(undefined); setCreateEnvironmentOpen(true); } else setPublishBlueprintOpen(true); }}
      />
      {tab === "environments"
        ? <EnvironmentTable templates={blueprintState.value?.items ?? []} host={host} launch={env=>setLaunching({env,redirect:true})} state={environmentState} data={environments} t={t} retry={() => setAttempt((value) => value + 1)} select={setSelectedEnvironment} />
        : <BlueprintTable state={blueprintState} data={blueprints} t={t} retry={() => setAttempt((value) => value + 1)} select={setSelectedBlueprint} canCreateEnvironment={host.hasCapability(controlEnvironmentManageCapability)} useBlueprint={(blueprint) => { setInitialBlueprintKey(`${blueprint.blueprintId}:${blueprint.version}`); setCreateEnvironmentOpen(true); }} />}
      <EnvironmentPagination tab={tab} state={activeState} environmentQuery={environmentQuery} setEnvironmentQuery={setEnvironmentQuery} blueprintQuery={blueprintQuery} setBlueprintQuery={setBlueprintQuery} t={t} />
    </section>
    {launching&&<WorkspaceLaunch host={host} environment={launching.env} bindingId={blueprintState.value?.items.find(b=>b.blueprintId===launching.env.blueprintId && b.version===launching.env.blueprintVersion)?.repositoryBindingId} redirect={launching.redirect} close={()=>setLaunching(undefined)}/>}
    <CreateEnvironmentDialog open={createEnvironmentOpen} initialBlueprintKey={initialBlueprintKey} host={host} blueprints={blueprintState.value?.items ?? []} t={t} close={() => { setCreateEnvironmentOpen(false); setInitialBlueprintKey(undefined); }} complete={(env) => { if(env)setLaunching({env,redirect:false}); setCreateEnvironmentOpen(false); setInitialBlueprintKey(undefined); setSuccess("environments"); if(!host.view)setTab("environments"); setAttempt((value) => value + 1); }} />
    <PublishBlueprintDialog open={publishBlueprintOpen} host={host} t={t} close={() => setPublishBlueprintOpen(false)} complete={() => { setPublishBlueprintOpen(false); setSuccess("blueprints"); setTab("blueprints"); setAttempt((value) => value + 1); }} />
    <EnvironmentSheet value={selectedEnvironment} t={t} close={() => setSelectedEnvironment(undefined)} />
    <BlueprintSheet value={selectedBlueprint} t={t} close={() => setSelectedBlueprint(undefined)} />
  </Container>;
}

function EnvironmentToolbar({ tab, search, setSearch, environmentQuery, setEnvironmentQuery, blueprintQuery, setBlueprintQuery, canCreate, create, t }: {
  tab: EnvironmentTab; search: string; setSearch(value: string): void;
  environmentQuery: EnvironmentQuery; setEnvironmentQuery(value: React.SetStateAction<EnvironmentQuery>): void;
  blueprintQuery: EnvironmentBlueprintQuery; setBlueprintQuery(value: React.SetStateAction<EnvironmentBlueprintQuery>): void;
  canCreate: boolean; create(): void; t: Translator;
}) {
  const active = tab === "environments" ? environmentQuery.active ?? "" : blueprintQuery.active ?? "";
  function setActive(value: string) {
    const next = value ? value as ActiveFilter : undefined;
    if (tab === "environments") setEnvironmentQuery((current) => ({ ...current, page: 1, active: next }));
    else setBlueprintQuery((current) => ({ ...current, page: 1, active: next }));
  }
  return <div className="pc-toolbar" aria-label={t.text("environmentFilters")}>
    <div className="pc-filter-grid">
      <label><span>{t.text("currentPageSearch")}</span><Input type="search" value={search} maxLength={128} onChange={(event) => setSearch(event.target.value)} placeholder={t.text("environmentSearchPlaceholder")} /></label>
      <label><span>{t.text("status")}</span><Select value={active} onChange={(event) => setActive(event.target.value)}><SelectOption value="">{t.text("allStatuses")}</SelectOption><SelectOption value="true">{t.text("enabled")}</SelectOption><SelectOption value="false">{t.text("disabled")}</SelectOption></Select></label>
      <label><span>{t.text("sortBy")}</span><Select value={tab === "environments" ? environmentQuery.sort : blueprintQuery.sort} onChange={(event) => tab === "environments" ? setEnvironmentQuery((current) => ({ ...current, page: 1, sort: event.target.value as EnvironmentQuery["sort"] })) : setBlueprintQuery((current) => ({ ...current, page: 1, sort: event.target.value as EnvironmentBlueprintQuery["sort"] }))}><SelectOption value="updated_at">{t.text("updated")}</SelectOption><SelectOption value="created_at">{t.text("created")}</SelectOption><SelectOption value="display_name">{t.text("displayName")}</SelectOption>{tab === "environments" ? <SelectOption value="environment_id">{t.text("environmentId")}</SelectOption> : <SelectOption value="blueprint_id">{t.text("blueprintId")}</SelectOption>}</Select></label>
      <label><span>{t.text("direction")}</span><Select value={tab === "environments" ? environmentQuery.direction : blueprintQuery.direction} onChange={(event) => tab === "environments" ? setEnvironmentQuery((current) => ({ ...current, page: 1, direction: event.target.value as "asc" | "desc" })) : setBlueprintQuery((current) => ({ ...current, page: 1, direction: event.target.value as "asc" | "desc" }))}><SelectOption value="desc">{t.text("descending")}</SelectOption><SelectOption value="asc">{t.text("ascending")}</SelectOption></Select></label>
    </div>
    <div className="pc-toolbar__actions">{canCreate ? <Button type="button" variant="primary" onClick={create}><Plus aria-hidden="true" size={15} />{t.text(tab === "environments" ? "createEnvironment" : "publishBlueprint")}</Button> : null}</div>
  </div>;
}

function EnvironmentTable({ templates, host, launch, state, data, t, retry, select }: { templates:EnvironmentBlueprintItem[]; host:PraxisControlHost; launch(env:EnvironmentItem):void; state: LoadState<EnvironmentItem>; data: EnvironmentItem[]; t: Translator; retry(): void; select(value: EnvironmentItem): void }) {
  const columns = useMemo<Array<ColumnDef<EnvironmentItem>>>(() => [
    { id: "environment", header: t.text("environment"), cell: ({ row }) => <strong>{row.original.displayName}</strong> },
    { id: "blueprint", header: t.text("blueprint"), cell: ({ row }) => templates.find(item => item.blueprintId === row.original.blueprintId && item.version === row.original.blueprintVersion)?.displayName ?? "—" },
    { id: "owner", header: t.text("owner"), cell: ({ row }) => row.original.ownerUserId === host.userId ? (host.locale==="zh-CN"?"我":host.locale==="ja-JP"?"自分":"Me") : <code>{row.original.ownerUserId}</code> },
    { id: "status", header: t.text("status"), cell: ({ row }) => <ActiveBadge active={row.original.active} t={t} /> },
    { id: "updated", header: t.text("updated"), cell: ({ row }) => <time dateTime={new Date(row.original.updatedAtMilliseconds).toISOString()}>{t.dateTime(row.original.updatedAtMilliseconds)}</time> },
    {id:"launch",header:t.text("actions"),cell:({row})=>row.original.active&&host.userId===row.original.ownerUserId&&canLaunch(host)?<RowActions moreLabel={t.text("moreActions")} actions={[{key:"launch",label:"启动或打开",onClick:()=>launch(row.original)}]} />:null},
  ], [select, t, host, launch, templates]);
  return <EnvironmentDataTable state={state} data={data} columns={columns} t={t} retry={retry} empty={t.text("emptyEnvironments")} loading={t.text("loadingEnvironments")} rowId={(value) => value.environmentId} select={select} mobile={(value) => <><div><ActiveBadge active={value.active} t={t} /><strong>{value.displayName}</strong><ChevronRight aria-hidden="true" size={17} /></div><span>{value.blueprintId}@{value.blueprintVersion}</span><small>{t.dateTime(value.updatedAtMilliseconds)}</small></>} />;
}

function BlueprintTable({ state, data, t, retry, select, canCreateEnvironment, useBlueprint }: { state: LoadState<EnvironmentBlueprintItem>; data: EnvironmentBlueprintItem[]; t: Translator; retry(): void; select(value: EnvironmentBlueprintItem): void; canCreateEnvironment: boolean; useBlueprint(value: EnvironmentBlueprintItem): void }) {
  const columns = useMemo<Array<ColumnDef<EnvironmentBlueprintItem>>>(() => [
    { id: "blueprint", header: t.text("blueprint"), cell: ({ row }) => <strong>{row.original.displayName}</strong> },
    { id: "repository", header: t.text("repositoryBindingId"), cell: ({ row }) => <code>{row.original.repositoryBindingId}</code> },
    { id: "runtime", header: t.text("runtime"), cell: ({ row }) => <PrimaryCell primary={row.original.executionProfile} secondary={t.bytes(row.original.workspaceDiskBytes)} /> },
    { id: "agent", header: t.text("codingAgent"), cell: ({ row }) => <PrimaryCell primary={row.original.codingAgentProvider} secondary={t.text(row.original.codingAgentMode)} /> },
    { id: "status", header: t.text("status"), cell: ({ row }) => <ActiveBadge active={row.original.active} t={t} /> },
    { id: "actions", header: t.text("actions"), cell: ({ row }) => <RowActions moreLabel={t.text("moreActions")} actions={[
      ...(canCreateEnvironment && row.original.active ? [{ key: "use", label: t.text("useBlueprint"), onClick: () => useBlueprint(row.original) }] : []),
    ]} /> },
  ], [canCreateEnvironment, select, t, useBlueprint]);
  return <EnvironmentDataTable state={state} data={data} columns={columns} t={t} retry={retry} empty={t.text("emptyBlueprints")} loading={t.text("loadingBlueprints")} rowId={(value) => `${value.blueprintId}:${value.version}`} select={select} mobile={(value) => <><div><ActiveBadge active={value.active} t={t} /><strong>{value.displayName}</strong><ChevronRight aria-hidden="true" size={17} /></div><span>{value.executionProfile} · {value.codingAgentProvider}</span><small>{value.blueprintId}@{value.version}</small></>} />;
}

function EnvironmentDataTable<T>({ state, data, columns, t, retry, empty, loading, rowId, select, mobile }: {
  state: LoadState<T>; data: T[]; columns: Array<ColumnDef<T>>; t: Translator; retry(): void; empty: string; loading: string;
  rowId(value: T): string; select(value: T): void; mobile(value: T): React.ReactNode;
}) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
  if (state.loading && !state.value) return <div className="pc-state" aria-live="polite">{loading}</div>;
  if (state.error && !state.value) return <div className="pc-state"><strong>{failureMessage(state.error, t)}</strong><Button onClick={retry}>{t.text("retry")}</Button></div>;
  return <>{state.error ? <p className="pc-stale" role="status">{t.text("stale")}</p> : null}{data.length === 0 ? <EmptyResults>{empty}</EmptyResults> : <>
    <div className="pc-table-boundary"><table className="pc-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={rowId(row.original)} tabIndex={0} onClick={() => select(row.original)} onKeyDown={(event) => { if (event.key === "Enter") select(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table></div>
    <div className="pc-mobile-list">{data.map((value) => <Button variant="ghost" type="button" key={rowId(value)} onClick={() => select(value)}>{mobile(value)}</Button>)}</div>
  </>}</>;
}

function EnvironmentPagination({ tab, state, environmentQuery, setEnvironmentQuery, blueprintQuery, setBlueprintQuery, t }: {
  tab: EnvironmentTab; state: LoadState<unknown>; environmentQuery: EnvironmentQuery; setEnvironmentQuery(value: React.SetStateAction<EnvironmentQuery>): void;
  blueprintQuery: EnvironmentBlueprintQuery; setBlueprintQuery(value: React.SetStateAction<EnvironmentBlueprintQuery>): void; t: Translator;
}) {
  const query = tab === "environments" ? environmentQuery : blueprintQuery;
  const total = state.value?.total ?? 0; const pages = Math.max(1, Math.ceil(total / query.pageSize));
  const start = total === 0 ? 0 : (query.page - 1) * query.pageSize + 1; const end = Math.min(total, query.page * query.pageSize);
  function page(next: number) { if (tab === "environments") setEnvironmentQuery((current) => ({ ...current, page: next })); else setBlueprintQuery((current) => ({ ...current, page: next })); }
  function pageSize(next: number) { if (tab === "environments") setEnvironmentQuery((current) => ({ ...current, page: 1, pageSize: next })); else setBlueprintQuery((current) => ({ ...current, page: 1, pageSize: next })); }
  if (!total && query.page === 1) return null;
  return <footer className="pc-pagination"><span>{t.text("pageSummary", { start: t.number(start), end: t.number(end), total: t.number(total) })}</span><div className="pc-pagination__controls"><label><span>{t.text("rowsPerPage")}</span><Select value={query.pageSize} onChange={(event) => pageSize(Number(event.target.value))}><SelectOption value="10">10</SelectOption><SelectOption value="20">20</SelectOption><SelectOption value="50">50</SelectOption><SelectOption value="100">100</SelectOption></Select></label><Button disabled={query.page <= 1 || state.loading} onClick={() => page(query.page - 1)}>{t.text("previous")}</Button><span>{t.text("pageNumber", { page: query.page, pages })}</span><Button disabled={query.page >= pages || state.loading} onClick={() => page(query.page + 1)}>{t.text("next")}</Button></div></footer>;
}

function newEnvironmentDraft() {
  return { environmentId: "env-"+crypto.randomUUID(), displayName: "", blueprintKey: "" };
}

function CreateEnvironmentDialog({ open, initialBlueprintKey, host, blueprints, t, close, complete }: { open: boolean; initialBlueprintKey?: string; host: PraxisControlHost; blueprints: EnvironmentBlueprintItem[]; t: Translator; close(): void; complete(env?:EnvironmentItem): void }) {
  const [directory, setDirectory] = useState<EnvironmentBlueprintItem[]>();
  const active = (directory ?? blueprints).filter(value => value.active);
  useEffect(() => {
    if (!open) { setDirectory(undefined); return; }
    if (initialBlueprintKey) setDraft((current) => ({ ...current, blueprintKey: initialBlueprintKey }));
    const controller = new AbortController();
    activeBlueprints(host, controller.signal).then(rows => {
      if (!controller.signal.aborted) setDirectory(rows);
    }).catch(() => { if (!controller.signal.aborted) setError(new ApiFailure(503, "request_failed")); });
    return () => controller.abort();
  }, [host, initialBlueprintKey, open]);
  const [draft, setDraft] = useState(newEnvironmentDraft);
  const [submitting, setSubmitting] = useState(false); const [error, setError] = useState<ApiFailure>();
  const templateName = (item: EnvironmentBlueprintItem) => active.some(other => other !== item && other.displayName === item.displayName) ? item.displayName+" · v"+item.version : item.displayName;
  const selected = active.find((value) => `${value.blueprintId}:${value.version}` === draft.blueprintKey);
  function dismiss() { if (!submitting) { setDraft(newEnvironmentDraft()); setError(undefined); close(); } }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.displayName.trim() || !selected) {
      setError(new ApiFailure(400, "invalid_request"));
      return;
    }
    setSubmitting(true); setError(undefined);
    try { const result=await createEnvironment(host, { environmentId: draft.environmentId, displayName: draft.displayName, blueprintId: selected.blueprintId, blueprintVersion: selected.version }, createEnvironmentIdempotencyKey("environment")); setDraft(newEnvironmentDraft()); complete((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="launch" ? result : undefined); }
    catch (value) { setError(value instanceof ApiFailure ? value : new ApiFailure(503, "request_failed")); }
    finally { setSubmitting(false); }
  }
  return <Dialog open={open} onOpenChange={(next) => { if (!next) dismiss(); }}><DialogContent title={t.text("createEnvironmentTitle")} description={t.text("createEnvironmentDescription")} closeLabel={t.text("close")}><form className="pc-repository-form" noValidate onSubmit={submit}>
    <Field label={t.text("displayName")} htmlFor="pc-environment-name"><Input id="pc-environment-name" required maxLength={128} autoComplete="off" aria-invalid={(error?.status === 400 && !draft.displayName.trim()) || undefined} value={draft.displayName} onChange={(event) => setDraft({ ...draft, displayName: event.target.value })} /></Field>
    <Field label={t.text("blueprint")} help={t.text("blueprintSelectionHelp")} htmlFor="pc-environment-blueprint">{active.length > 5 ? <praxis-choice config={{ inputId: "pc-environment-blueprint", label: t.text("blueprint"), value: draft.blueprintKey, required: true,
      options: active.map(item => ({ value: item.blueprintId + ":" + item.version, label: templateName(item), detail: t.bytes(item.workspaceDiskBytes) })),
      onPick: blueprintKey => setDraft({ ...draft, blueprintKey }) }} /> : <Select id="pc-environment-blueprint" required value={draft.blueprintKey} onChange={(event) => setDraft({ ...draft, blueprintKey: event.target.value })}><SelectOption value="">{t.text("selectBlueprint")}</SelectOption>{active.map((value) => <SelectOption key={`${value.blueprintId}:${value.version}`} value={`${value.blueprintId}:${value.version}`}>{templateName(value)}</SelectOption>)}</Select>}</Field>
    {selected ? <div className="pc-form-summary"><strong>{selected.displayName}</strong><span>{t.bytes(selected.workspaceDiskBytes)}</span></div> : null}
    {active.length === 0 ? <p className="pc-inline-error">{t.text("noActiveBlueprint")}</p> : null}
<details style={{gridColumn:"1 / -1"}}><summary style={{cursor:"pointer",paddingBlock:8}}>{host.locale==="zh-CN"?"高级设置":host.locale==="ja-JP"?"詳細設定":"Advanced settings"}</summary>
    <Field label={t.text("environmentId")} help={t.text("stableIdHelp")} htmlFor="pc-environment-id"><Input id="pc-environment-id" required maxLength={191} autoComplete="off" value={draft.environmentId} onChange={(event) => setDraft({ ...draft, environmentId: event.target.value })} /></Field>
</details>
    {error ? <p className="pc-inline-error" role="alert">{mutationFailure(error, t)}</p> : null}
    <div className="pc-dialog__actions"><Button type="button" onClick={dismiss} disabled={submitting}>{t.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting || !selected}>{t.text(submitting ? "savingEnvironment" : "createEnvironment")}</Button>{host.userId&&canLaunch(host)&&<Button type="submit" value="launch" disabled={submitting||!selected}>创建并启动</Button>}</div>
  </form></DialogContent></Dialog>;
}

function PublishBlueprintDialog({ open, host, t, close, complete }: { open: boolean; host: PraxisControlHost; t: Translator; close(): void; complete(): void }) {
  const empty = () => ({ stack:"", blueprintId: "bp-"+crypto.randomUUID(), version: 1, displayName: "", repositoryBindingId: "", executionProfile: "standard", workspaceDiskGiB: 20, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve" as CodingAgentMode, requestedModelId: "" });
  const [draft, setDraft] = useState(empty); const [submitting, setSubmitting] = useState(false); const [error, setError] = useState<ApiFailure>();
  const binding = open && host.hasCapability(controlRepositoryReadCapability) ? draft.repositoryBindingId : "";
  const suggestion = useSuggestion(host, binding);
  const blocked = !!binding && (!suggestion || !!suggestion.blocked);
  function dismiss() { if (!submitting) { setDraft(empty); setError(undefined); close(); } }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); if (blocked) return;
    if (!draft.displayName.trim() || !draft.repositoryBindingId.trim() || !Number.isInteger(draft.workspaceDiskGiB) || draft.workspaceDiskGiB < 1) {
      setError(new ApiFailure(400, "invalid_request"));
      return;
    }
    setSubmitting(true); setError(undefined);
    try { await createEnvironmentBlueprint(host, { ...draft, workspaceDiskBytes: draft.workspaceDiskGiB * 1024 ** 3 }, createEnvironmentIdempotencyKey("blueprint")); setDraft(empty); complete(); }
    catch (value) { setError(value instanceof ApiFailure ? value : new ApiFailure(503, "request_failed")); }
    finally { setSubmitting(false); }
  }
  return <Dialog open={open} onOpenChange={(next) => { if (!next) dismiss(); }}><DialogContent title={t.text("publishBlueprintTitle")} description={t.text("publishBlueprintDescription")} closeLabel={t.text("close")}><form className="pc-repository-form pc-blueprint" noValidate onSubmit={submit}>
    <BlueprintPicker binding={binding} suggestion={suggestion} value={draft.stack}
      pick={preset => setDraft(cur => ({ ...cur, blueprintId: cur.blueprintId || "bp-"+crypto.randomUUID(), displayName: !cur.displayName || presets.some(p=>p.label+" 研发环境"===cur.displayName) ? preset.label+" 研发环境" : cur.displayName, stack:preset.stack, executionProfile: "standard", workspaceDiskGiB: preset.workspaceDiskGiB, codingAgentProvider: "codex-acp", codingAgentMode: "smart_approve" }))} />
    <div className="pc-form-section"><span className="praxis-title"><h2>{t.text("blueprintIdentity")}</h2><praxis-tip label={t.text("blueprintIdentity")} text={t.text("immutableBlueprintWarning")} /></span><Field label={t.text("displayName")} htmlFor="pc-blueprint-name"><Input id="pc-blueprint-name" required maxLength={128} aria-invalid={(error?.status === 400 && !draft.displayName.trim()) || undefined} value={draft.displayName} onChange={(event) => setDraft({ ...draft, displayName: event.target.value })} /></Field></div>
    <div className="pc-form-section"><h2>{t.text("repositoryAndRuntime")}</h2><Field label={t.text("repositoryBindingId")} htmlFor="pc-blueprint-binding">{host.hasCapability(controlRepositoryReadCapability) ? <praxis-choice aria-invalid={(error?.status === 400 && !draft.repositoryBindingId.trim()) ? "true" : undefined} config={{ inputId: "pc-blueprint-binding", label: t.text("repositoryBindingId"), value: draft.repositoryBindingId,
      load: signal => bindingOptions(host, signal), required: true, onPick: repositoryBindingId => setDraft({ ...draft, repositoryBindingId }) }} /> : <Input id="pc-blueprint-binding" required maxLength={191} aria-invalid={(error?.status === 400 && !draft.repositoryBindingId.trim()) || undefined} value={draft.repositoryBindingId} onChange={(event) => setDraft({ ...draft, repositoryBindingId: event.target.value })} />}</Field><Field label={t.text("workspaceDiskGiB")} htmlFor="pc-blueprint-disk"><Input id="pc-blueprint-disk" required type="number" min="1" step="1" aria-invalid={(error?.status === 400 && (!Number.isInteger(draft.workspaceDiskGiB) || draft.workspaceDiskGiB < 1)) || undefined} value={draft.workspaceDiskGiB} onChange={(event) => setDraft({ ...draft, workspaceDiskGiB: Number(event.target.value) })} /></Field></div>
    <div className="pc-form-section"><h2>{t.text("codingAgent")}</h2><Field label={t.text("mode")} htmlFor="pc-blueprint-mode"><Select id="pc-blueprint-mode" value={draft.codingAgentMode} onChange={(event) => setDraft({ ...draft, codingAgentMode: event.target.value as CodingAgentMode })}><SelectOption value="auto">{t.text("auto")}</SelectOption><SelectOption value="approve">{t.text("approve")}</SelectOption><SelectOption value="smart_approve">{t.text("smart_approve")}</SelectOption></Select></Field><Field label={t.text("requestedModelId")} help={t.text("modelLabelHelp")} htmlFor="pc-blueprint-model"><praxis-choice config={{ inputId: "pc-blueprint-model", label: t.text("requestedModelId"), value: draft.requestedModelId, custom: true, load: host.choices?.models, parent: draft.codingAgentProvider, onPick: requestedModelId => setDraft({ ...draft, requestedModelId }) }} /></Field></div>
<details><summary>{host.locale==="zh-CN"?"高级设置":host.locale==="ja-JP"?"詳細設定":"Advanced settings"}</summary><div className="pc-blueprint-extra">
<Field label={t.text("blueprintId")} help={t.text("stableIdHelp")} htmlFor="pc-blueprint-id"><Input id="pc-blueprint-id" required maxLength={191} autoComplete="off" value={draft.blueprintId} onChange={(event) => setDraft({ ...draft, blueprintId: event.target.value })} /></Field>
<Field label={t.text("version")} help={t.text("immutableVersionHelp")} htmlFor="pc-blueprint-version"><Input id="pc-blueprint-version" required type="number" min="1" step="1" value={draft.version} onChange={(event) => setDraft({ ...draft, version: Number(event.target.value) })} /></Field>
<Field label={t.text("executionProfile")} htmlFor="pc-blueprint-profile"><praxis-choice config={{ inputId: "pc-blueprint-profile", label: t.text("executionProfile"), value: draft.executionProfile, custom: true, load: async signal => distinct(["standard", ...(await profileChoices(host, signal)).map(item => item.value)]), required: true, onPick: executionProfile => setDraft({ ...draft, stack:"", executionProfile }) }} /></Field>
<Field label={t.text("provider")} htmlFor="pc-blueprint-provider"><praxis-choice config={{ inputId: "pc-blueprint-provider", label: t.text("provider"), value: draft.codingAgentProvider, custom: true, load: async signal => distinct(["codex-acp", ...(await activeBlueprints(host, signal)).map(item => item.codingAgentProvider)]), required: true, onPick: codingAgentProvider => setDraft({ ...draft, codingAgentProvider, requestedModelId: "" }) }} /></Field>
</div></details>
    {error ? <p className="pc-inline-error" role="alert">{mutationFailure(error, t)}</p> : null}
    <div className="pc-dialog__actions"><Button type="button" onClick={dismiss} disabled={submitting}>{t.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting || blocked}>{t.text(submitting ? "savingEnvironment" : "publishBlueprint")}</Button></div>
  </form></DialogContent></Dialog>;
}

function EnvironmentSheet({ value, t, close }: { value?: EnvironmentItem; t: Translator; close(): void }) {
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) close(); }}>{value ? <SheetContent title={t.text("environmentDetails")} description={t.text("environmentDetailsDescription")} closeLabel={t.text("close")}><DetailSection title={t.text("environmentFacts")} values={[[t.text("displayName"), value.displayName], [t.text("environmentId"), value.environmentId], [t.text("owner"), value.ownerUserId], [t.text("blueprint"), `${value.blueprintId}@${value.blueprintVersion}`], [t.text("status"), t.text(value.active ? "enabled" : "disabled")], [t.text("revision"), value.revision], [t.text("created"), t.dateTime(value.createdAtMilliseconds)], [t.text("updated"), t.dateTime(value.updatedAtMilliseconds)]]} /></SheetContent> : null}</Dialog>;
}

function BlueprintSheet({ value, t, close }: { value?: EnvironmentBlueprintItem; t: Translator; close(): void }) {
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) close(); }}>{value ? <SheetContent title={t.text("blueprintDetails")} description={t.text("blueprintDetailsDescription")} closeLabel={t.text("close")}><DetailSection title={t.text("blueprintFacts")} values={[[t.text("displayName"), value.displayName], [t.text("blueprint"), `${value.blueprintId}@${value.version}`], [t.text("repositoryBindingId"), value.repositoryBindingId], [t.text("executionProfile"), value.executionProfile], [t.text("workspaceDisk"), t.bytes(value.workspaceDiskBytes)], [t.text("codingAgent"), `${value.codingAgentProvider} · ${t.text(value.codingAgentMode)}`], [t.text("requestedModelId"), value.requestedModelId || t.text("notSpecified")], [t.text("revision"), value.revision], [t.text("created"), t.dateTime(value.createdAtMilliseconds)]]} /></SheetContent> : null}</Dialog>;
}

function failureState<T>(current: LoadState<T>, error: unknown): LoadState<T> { return { ...current, loading: false, error: error instanceof ApiFailure ? error : new ApiFailure(503, "request_failed") }; }
function failureMessage(error: ApiFailure, t: Translator): string { return error.status === 403 ? t.text("environmentForbidden") : error.status === 429 ? t.text("rateLimited") : t.text("environmentLoadFailed"); }
function mutationFailure(error: ApiFailure, t: Translator): string { return error.status === 403 ? t.text("environmentManageForbidden") : error.status === 409 ? t.text("environmentConflict") : error.status === 400 ? t.text("environmentInvalid") : t.text("environmentMutationFailed"); }
function DetailSection({ title, values }: { title: string; values: Array<[string, string]> }) { return <section className="pc-detail-section"><h2>{title}</h2><dl>{values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>; }
function PrimaryCell({ primary, secondary }: { primary: string; secondary: string }) { return <div className="pc-primary-cell"><strong>{primary}</strong><small>{secondary}</small></div>; }
function ActiveBadge({ active, t }: { active: boolean; t: Translator }) { return <Badge tone={active ? "success" : "neutral"}>{t.text(active ? "enabled" : "disabled")}</Badge>; }
