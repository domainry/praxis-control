import { profileChoices } from "./choices";
import { EmptyResults, PageIntro } from "./components/PageIntro";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ChevronRight, RefreshCw } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { ApiFailure, listInfrastructureStatus, type DriverKind, type InfrastructureNodeState, type InfrastructureReadiness, type InfrastructureStatusItem, type InfrastructureStatusQuery, type Page } from "./project-client";
import { Badge, Button, Dialog, Input, RowActions, Select, SelectOption, SheetContent } from "./components/ui";
import type { PraxisControlHost } from "./contracts";
import { translator, type Translator } from "./i18n";

type LoadState = { loading: boolean; value?: Page<InfrastructureStatusItem>; error?: ApiFailure };
const initialQuery: InfrastructureStatusQuery = { page: 1, pageSize: 25, sort: "updated_at", direction: "desc" };

export function InfrastructureStatusPage({ host }: { host: PraxisControlHost }) {
  const t = useMemo(() => translator(host.locale), [host.locale]);
  const [query, setQuery] = useState<InfrastructureStatusQuery>(initialQuery);
  const [draft, setDraft] = useState({ driver: "", userId: "", executionProfile: "" });
  const [filterError, setFilterError] = useState(false);
  const [state, setState] = useState<LoadState>({ loading: true });
  const [selected, setSelected] = useState<InfrastructureStatusItem>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: undefined }));
    listInfrastructureStatus(host, query, controller.signal).then(
      (value) => setState({ loading: false, value }),
      (error: unknown) => { if (!controller.signal.aborted) setState((current) => failureState(current, error)); },
    );
    return () => controller.abort();
  }, [host, query, attempt]);

  function applyFilters(event: React.FormEvent) {
    event.preventDefault();
    const userId = draft.userId.trim(); const executionProfile = draft.executionProfile.trim();
    if (![userId, executionProfile].every((value) => value === "" || validFilterIdentifier(value))) { setFilterError(true); return; }
    setFilterError(false);
    setQuery((current) => ({
      ...current, page: 1,
      ...(draft.driver ? { driver: draft.driver as DriverKind } : { driver: undefined }),
      ...(userId ? { userId } : { userId: undefined }),
      ...(executionProfile ? { executionProfile } : { executionProfile: undefined }),
    }));
  }

  function clearFilters() {
    setDraft({ driver: "", userId: "", executionProfile: "" }); setFilterError(false);
    setQuery((current) => ({ ...current, page: 1, driver: undefined, userId: undefined, executionProfile: undefined }));
  }

  return <main className="pc-page">
    <header className="pc-page__header">
      <PageIntro title={t.text("infrastructureTitle")} description={t.text("infrastructureDescription")}
        help={t.text("infrastructureBoundary")} scope={t.text("infrastructureBoundaryDescription")} />
      <Button onClick={() => setAttempt((value) => value + 1)} disabled={state.loading}><RefreshCw aria-hidden="true" size={15} />{t.text("refresh")}</Button>
    </header>
    <section className="pc-workspace">
      <form className="pc-toolbar" onSubmit={applyFilters}>
        <div className="pc-filter-grid">
          <label>{t.text("driver")}<Select value={draft.driver} onChange={(event) => setDraft((value) => ({ ...value, driver: event.target.value }))}><SelectOption value="">{t.text("allDrivers")}</SelectOption><SelectOption value="local_docker">{t.text("local_docker")}</SelectOption><SelectOption value="remote_docker">{t.text("remote_docker")}</SelectOption><SelectOption value="kubernetes">{t.text("kubernetes")}</SelectOption></Select></label>
          <label>{t.text("userId")}{host.choices?.members ? <praxis-choice config={{ label: t.text("userId"), value: draft.userId, load: host.choices.members, custom: true, placeholder: t.text("filterUserPlaceholder"),
        onPick: userId => { setFilterError(false); setDraft({ ...draft, userId }); } }} /> : <Input value={draft.userId} aria-invalid={filterError || undefined} placeholder={t.text("filterUserPlaceholder")} onChange={(event) => { setFilterError(false); setDraft((value) => ({ ...value, userId: event.target.value })); }} />}</label>
          <label>{t.text("executionProfile")}<praxis-choice config={{ label: t.text("executionProfile"), value: draft.executionProfile, placeholder: t.text("filterProfilePlaceholder"), custom: true,
        load: signal => profileChoices(host, signal), onPick: executionProfile => setDraft({ ...draft, executionProfile }) }} /></label>
          {filterError ? <p className="pc-filter-error" role="alert">{t.text("invalidFilter")}</p> : null}
        </div>
        <div className="pc-toolbar__controls">
          <label>{t.text("sortBy")}<Select value={query.sort} onChange={(event) => setQuery((value) => ({ ...value, page: 1, sort: event.target.value as InfrastructureStatusQuery["sort"] }))}><SelectOption value="updated_at">{t.text("updated")}</SelectOption><SelectOption value="state">{t.text("status")}</SelectOption><SelectOption value="user_id">{t.text("userId")}</SelectOption></Select></label>
          <label>{t.text("direction")}<Select value={query.direction} onChange={(event) => setQuery((value) => ({ ...value, page: 1, direction: event.target.value as InfrastructureStatusQuery["direction"] }))}><SelectOption value="desc">{t.text("descending")}</SelectOption><SelectOption value="asc">{t.text("ascending")}</SelectOption></Select></label>
          <div className="pc-toolbar__actions"><Button type="button" variant="ghost" onClick={clearFilters}>{t.text("clearFilters")}</Button><Button type="submit" variant="primary">{t.text("applyFilters")}</Button></div>
        </div>
      </form>
      <InfrastructureTable state={state} query={query} setQuery={setQuery} retry={() => setAttempt((value) => value + 1)} select={(item) => setSelected((current) => (current === item ? undefined : item))} t={t} />
    </section>
    <InfrastructureSheet value={selected} close={() => setSelected(undefined)} t={t} />
  </main>;
}

function InfrastructureTable({ state, query, setQuery, retry, select, t }: { state: LoadState; query: InfrastructureStatusQuery; setQuery(value: InfrastructureStatusQuery | ((current: InfrastructureStatusQuery) => InfrastructureStatusQuery)): void; retry(): void; select(value: InfrastructureStatusItem): void; t: Translator }) {
  const columns = useMemo<ColumnDef<InfrastructureStatusItem>[]>(() => [
    { header: t.text("runtimeId"), accessorKey: "runtimeId", cell: ({ row }) => <PrimaryCell primary={row.original.runtimeId} secondary={row.original.executionProfile} /> },
    { header: t.text("userId"), accessorKey: "userId" },
    { header: t.text("driver"), accessorKey: "driver", cell: ({ row }) => t.text(row.original.driver) },
    { header: t.text("runtime"), accessorKey: "runtimeState", cell: ({ row }) => <RuntimeBadge value={row.original.runtimeState} t={t} /> },
    { header: t.text("nodeHeartbeat"), accessorKey: "nodeState", cell: ({ row }) => <NodeBadge value={row.original.nodeState} t={t} /> },
    { header: t.text("connectionPath"), accessorKey: "readiness", cell: ({ row }) => <ReadinessBadge value={row.original.readiness} t={t} /> },
    { header: t.text("updated"), accessorKey: "updatedAtMilliseconds", cell: ({ row }) => t.dateTime(row.original.updatedAtMilliseconds) },
  ], [select, t]);
  const table = useReactTable({ data: state.value?.items ?? [], columns, getCoreRowModel: getCoreRowModel(), manualPagination: true, manualSorting: true, rowCount: state.value?.total ?? 0 });
  const total = state.value?.total ?? 0; const pages = Math.max(1, Math.ceil(total / query.pageSize));
  if (state.loading && !state.value) return <div className="pc-state" role="status">{t.text("loadingInfrastructure")}</div>;
  if (state.error && !state.value) return <div className="pc-state" role="alert">
    <strong>{failureText(state.error, t)}</strong>
    {state.error.status !== 403 && <Button variant="ghost" onClick={retry}>{t.text("retry")}</Button>}
  </div>;
  return <div className="pc-table-region">
    {state.error && state.value ? <div className="pc-stale">{t.text("stale")} <Button variant="ghost" onClick={retry}>{t.text("retry")}</Button></div> : null}
    {state.value?.items.length === 0 ? <EmptyResults>{t.text("emptyInfrastructure")}</EmptyResults> : <>
    <div className="pc-table-boundary"><table className="pc-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>
      {table.getRowModel().rows.map((row) => <tr key={row.id} tabIndex={0} onClick={() => select(row.original)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(row.original); } }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}
    </tbody></table></div>
    <div className="pc-mobile-list">{state.value?.items.map((item) => <Button variant="ghost" key={item.runtimeId} onClick={() => select(item)} aria-label={t.text("openDetails", { id: item.runtimeId })}><div><RuntimeBadge value={item.runtimeState} t={t} /><strong>{item.runtimeId}</strong><ChevronRight aria-hidden="true" size={15} /></div><span>{item.userId} · {t.text(item.driver)}</span><small>{t.text("nodeHeartbeat")}: {nodeLabel(item.nodeState, t)} · {t.text("connectionPath")}: {readinessLabel(item.readiness, t)}</small></Button>)}</div>
    </>}
    {state.value && (total > 0 || query.page > 1) ? <footer className="pc-pagination"><span>{t.text("pageSummary", { start: total === 0 ? 0 : (query.page - 1) * query.pageSize + 1, end: Math.min(query.page * query.pageSize, total), total })}</span><div className="pc-pagination__controls"><label><span>{t.text("rowsPerPage")}</span><Select value={query.pageSize} onChange={(event) => setQuery({ ...query, page: 1, pageSize: Number(event.target.value) })}><SelectOption value="10">10</SelectOption><SelectOption value="20">20</SelectOption><SelectOption value="25">25</SelectOption><SelectOption value="50">50</SelectOption><SelectOption value="100">100</SelectOption></Select></label><Button disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>{t.text("previous")}</Button><span>{t.text("pageNumber", { page: query.page, pages })}</span><Button disabled={query.page >= pages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>{t.text("next")}</Button></div></footer> : null}
  </div>;
}

function InfrastructureSheet({ value, close, t }: { value?: InfrastructureStatusItem; close(): void; t: Translator }) {
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) close(); }}>{value ? <SheetContent title={t.text("infrastructureDetails")} description={t.text("infrastructureDetailsDescription")} closeLabel={t.text("close")}>
    <DetailSection title={t.text("runtime")} values={[[t.text("runtimeId"), value.runtimeId], [t.text("userId"), value.userId], [t.text("executionProfile"), value.executionProfile], [t.text("driver"), t.text(value.driver)], [t.text("status"), t.text(value.runtimeState)], [t.text("updated"), t.dateTime(value.updatedAtMilliseconds)]]} />
    <DetailSection title={t.text("nodeHeartbeat")} values={[[t.text("status"), nodeLabel(value.nodeState, t)], [t.text("observed"), value.nodeLastSeenAtMilliseconds ? t.dateTime(value.nodeLastSeenAtMilliseconds) : t.text("notApplicable")]]} />
    <DetailSection title={t.text("connectionPath")} values={[[t.text("connectionMode"), connectionModeLabel(value.connectionMode, t)], [t.text("readiness"), readinessLabel(value.readiness, t)], [t.text("reason"), reasonLabel(value.reason, t)]]} />
  </SheetContent> : null}</Dialog>;
}

function RuntimeBadge({ value, t }: { value: InfrastructureStatusItem["runtimeState"]; t: Translator }) { const tone = value === "ready" ? "success" : value === "failed" ? "danger" : value === "provisioning" || value === "stopping" ? "warning" : "neutral"; return <Badge tone={tone}>{t.text(value)}</Badge>; }
function NodeBadge({ value, t }: { value: InfrastructureNodeState; t: Translator }) { const tone = value === "online" || value === "busy" ? "success" : value === "stale" || value === "sleeping" ? "warning" : value === "offline" ? "danger" : "neutral"; return <Badge tone={tone}>{nodeLabel(value, t)}</Badge>; }
function ReadinessBadge({ value, t }: { value: InfrastructureReadiness; t: Translator }) { return <Badge tone={value === "ready" ? "success" : value === "waiting" ? "warning" : "danger"}>{readinessLabel(value, t)}</Badge>; }
function nodeLabel(value: InfrastructureNodeState, t: Translator): string { return t.text(({ not_applicable: "notApplicable", online: "nodeOnline", busy: "nodeBusy", sleeping: "nodeSleeping", offline: "nodeOffline", stale: "nodeStale", unknown: "nodeUnknown" } as const)[value]); }
function readinessLabel(value: InfrastructureReadiness, t: Translator): string { return value === "ready" ? t.text("ready") : value === "waiting" ? t.text("waiting") : t.text("unavailable"); }
function connectionModeLabel(value: InfrastructureStatusItem["connectionMode"], t: Translator): string { return value === "runtime_gateway" ? t.text("runtimeGateway") : t.text("encryptedRelay"); }
function reasonLabel(value: InfrastructureStatusItem["reason"], t: Translator): string { return t.text(({ ready: "reasonReady", runtime_not_ready: "reasonRuntimeNotReady", gateway_not_configured: "reasonGatewayNotConfigured", node_unregistered: "reasonNodeUnregistered", node_stale: "reasonNodeStale", node_offline: "reasonNodeOffline", relay_unsupported: "reasonRelayUnsupported" } as const)[value]); }
function DetailSection({ title, values }: { title: string; values: Array<[string, string]> }) { return <section className="pc-detail-section"><h2>{title}</h2><dl>{values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>; }
function PrimaryCell({ primary, secondary }: { primary: string; secondary: string }) { return <span className="pc-primary-cell"><strong>{primary}</strong><small>{secondary}</small></span>; }
function failureState(current: LoadState, error: unknown): LoadState { const failure = error instanceof ApiFailure ? error : new ApiFailure(503, "request_failed"); return { ...current, value: failure.status === 401 || failure.status === 403 ? undefined : current.value, loading: false, error: failure }; }
function failureText(error: ApiFailure | undefined, t: Translator): string { if (error?.status === 403) return t.text("infrastructureForbidden"); if (error?.status === 429) return t.text("rateLimited"); return t.text("infrastructureLoadFailed"); }
function validFilterIdentifier(value: string): boolean { return /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u.test(value); }
