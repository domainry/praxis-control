import { EmptyResults, PageIntro } from "./components/PageIntro";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef, type Table } from "@tanstack/react-table";
import { ChevronRight, RefreshCw, Search } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Button, Dialog, Input, RowActions, Select, SelectOption, SheetContent } from "./components/ui";
import { ApiFailure, listSessionLocator, type Page, type SessionLocatorItem, type SessionLocatorQuery } from "./project-client";
import { workspaceChoices, distinct } from "./choices";
import { controlCapability, type PraxisControlHost } from "./contracts";
import { translator, type Translator } from "./i18n";

type LoadState = { loading: boolean; value?: Page<SessionLocatorItem>; error?: ApiFailure };
type FilterDraft = { sessionId: string; workspaceId: string; userId: string };

const initialQuery: SessionLocatorQuery = { page: 1, pageSize: 25, sort: "last_observed_at", direction: "desc" };
const emptyFilters: FilterDraft = { sessionId: "", workspaceId: "", userId: "" };
const identifier = /^[\p{L}\p{N}][\p{L}\p{N}_.:-]{0,190}$/u;

export function SessionLocatorPage({ host }: { host: PraxisControlHost }) {
  const t = useMemo(() => translator(host.locale), [host.locale]);
  const [query, setQuery] = useState<SessionLocatorQuery>(initialQuery);
  const [draft, setDraft] = useState<FilterDraft>(emptyFilters);
  const [state, setState] = useState<LoadState>({ loading: true });
  const [selected, setSelected] = useState<SessionLocatorItem>();
  const [attempt, setAttempt] = useState(0);
  const [filterError, setFilterError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: undefined }));
    listSessionLocator(host, query, controller.signal).then(
      (value) => setState({ loading: false, value }),
      (error: unknown) => { if (!controller.signal.aborted) setState((current) => ({ ...current, loading: false, error: error instanceof ApiFailure ? error : new ApiFailure(503, "request_failed") })); },
    );
    return () => controller.abort();
  }, [host, query, attempt]);

  const columns = useMemo<Array<ColumnDef<SessionLocatorItem>>>(() => [
    { id: "session", header: t.text("sessionId"), cell: ({ row }) => <code>{row.original.sessionId}</code> },
    { id: "workspace", header: t.text("workspaceId"), cell: ({ row }) => <code>{row.original.workspaceId}</code> },
    { id: "user", header: t.text("userId"), cell: ({ row }) => <code>{row.original.userId}</code> },
    { id: "first", header: t.text("firstObserved"), cell: ({ row }) => <time dateTime={new Date(row.original.firstObservedAtMilliseconds).toISOString()}>{t.dateTime(row.original.firstObservedAtMilliseconds)}</time> },
    { id: "last", header: t.text("lastObserved"), cell: ({ row }) => <time dateTime={new Date(row.original.lastObservedAtMilliseconds).toISOString()}>{t.dateTime(row.original.lastObservedAtMilliseconds)}</time> },
  ], [t]);
  const table = useReactTable({ data: state.value?.items ?? [], columns, getCoreRowModel: getCoreRowModel() });

  const sessions = state.value?.items ?? [];
  const canReadWorkspaces = host.hasCapability(controlCapability);
  function chooseUser(userId: string) {
    setDraft(current => current.userId === userId ? current : { ...emptyFilters, userId });
    setFilterError(false);
  }
  function chooseSession(sessionId: string) {
    const hit = sessions.find(item => item.sessionId === sessionId);
    setDraft(hit ? { sessionId, workspaceId: hit.workspaceId, userId: hit.userId } : { ...draft, sessionId });
    setFilterError(false);
  }

  function applyFilters(event: React.FormEvent) {
    event.preventDefault();
    const values = { sessionId: draft.sessionId.trim(), workspaceId: draft.workspaceId.trim(), userId: draft.userId.trim() };
    if (Object.values(values).some((value) => value !== "" && !identifier.test(value))) { setFilterError(true); return; }
    setFilterError(false);
    setQuery((current) => ({ ...current, page: 1, sessionId: values.sessionId || undefined, workspaceId: values.workspaceId || undefined, userId: values.userId || undefined }));
  }

  function resetFilters() {
    setDraft(emptyFilters); setFilterError(false);
    setQuery((current) => ({ page: 1, pageSize: current.pageSize, sort: current.sort, direction: current.direction }));
  }

  return <main className="pc-page">
    <header className="pc-page__header">
      <PageIntro title={t.text("sessionTitle")} description={t.text("sessionDescription")}
        help={t.text("sessionBoundary")} scope={t.text("sessionBoundaryDescription")} />
      <Button onClick={() => setAttempt((value) => value + 1)} disabled={state.loading}><RefreshCw aria-hidden="true" size={15} />{t.text("refresh")}</Button>
    </header>
    <section className="pc-workspace">
      <form className="pc-toolbar pc-session-toolbar" aria-label={t.text("sessionFilters")} onSubmit={applyFilters}>
        <div className="pc-filter-grid">
          <label><span>{t.text("sessionId")}</span><praxis-choice config={{ label: t.text("sessionId"), value: draft.sessionId,
            custom: true, options: sessions.map(item => ({ value: item.sessionId, label: item.sessionId, detail: item.workspaceId + " · " + item.userId })),
            onPick: chooseSession }} /></label>
          <label><span>{t.text("workspaceId")}</span><praxis-choice config={{ label: t.text("workspaceId"), value: draft.workspaceId,
            parent: draft.userId, custom: true, load: canReadWorkspaces ? signal => workspaceChoices(host, signal, draft.userId) : undefined,
            options: canReadWorkspaces ? undefined : distinct(sessions.filter(item => !draft.userId || item.userId === draft.userId).map(item => item.workspaceId)),
            onPick: workspaceId => { setFilterError(false); if (workspaceId !== draft.workspaceId) setDraft({ ...draft, workspaceId, sessionId: "" }); } }} /></label>
          <label><span>{t.text("userId")}</span>{host.choices?.members ? <praxis-choice config={{ label: t.text("userId"), value: draft.userId, load: host.choices.members, custom: true, placeholder: t.text("filterUserPlaceholder"),
        onPick: chooseUser }} /> : <Input value={draft.userId} maxLength={191} autoComplete="off" onChange={(event) => chooseUser(event.target.value)} placeholder={t.text("exactIdentifier")} />}</label>
          <label><span>{t.text("sortBy")}</span><Select value={query.sort} onChange={(event) => setQuery((current) => ({ ...current, page: 1, sort: event.target.value as SessionLocatorQuery["sort"] }))}><SelectOption value="last_observed_at">{t.text("lastObserved")}</SelectOption><SelectOption value="first_observed_at">{t.text("firstObserved")}</SelectOption><SelectOption value="user_id">{t.text("userId")}</SelectOption></Select></label>
          <label><span>{t.text("direction")}</span><Select value={query.direction} onChange={(event) => setQuery((current) => ({ ...current, page: 1, direction: event.target.value as "asc" | "desc" }))}><SelectOption value="desc">{t.text("descending")}</SelectOption><SelectOption value="asc">{t.text("ascending")}</SelectOption></Select></label>
        </div>
        {filterError ? <p className="pc-inline-error" role="alert">{t.text("sessionFilterInvalid")}</p> : null}
        <div className="pc-toolbar__actions"><praxis-tip label={t.text("sessionFilters")} text={t.text("sessionExactFilterHelp")} /><Button type="button" onClick={resetFilters}>{t.text("reset")}</Button><Button type="submit" variant="primary"><Search aria-hidden="true" size={15} />{t.text("applyFilters")}</Button></div>
      </form>
      <SessionTable state={state} table={table} t={t} retry={() => setAttempt((value) => value + 1)} select={(item) => setSelected((current) => (current === item ? undefined : item))} />
      <Pagination state={state} query={query} setQuery={setQuery} t={t} />
    </section>
    <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(undefined); }}>{selected ? <SheetContent title={t.text("sessionDetails")} description={t.text("sessionDetailsDescription")} closeLabel={t.text("close")}><section className="pc-detail-section"><h2>{t.text("sessionFacts")}</h2><dl>{[
      [t.text("sessionId"), selected.sessionId], [t.text("workspaceId"), selected.workspaceId], [t.text("userId"), selected.userId],
      [t.text("firstObserved"), t.dateTime(selected.firstObservedAtMilliseconds)], [t.text("lastObserved"), t.dateTime(selected.lastObservedAtMilliseconds)],
    ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section></SheetContent> : null}</Dialog>
  </main>;
}

function SessionTable({ state, table, t, retry, select }: { state: LoadState; table: Table<SessionLocatorItem>; t: Translator; retry(): void; select(value: SessionLocatorItem): void }) {
  if (state.loading && !state.value) return <div className="pc-state" aria-live="polite">{t.text("loadingSessions")}</div>;
  if (state.error && !state.value) return <div className="pc-state"><strong>{failureMessage(state.error, t)}</strong><Button onClick={retry}>{t.text("retry")}</Button></div>;
  const rows = table.getRowModel().rows;
  return <>{state.error ? <p className="pc-stale" role="status">{t.text("stale")}</p> : null}{rows.length === 0 ? <EmptyResults>{t.text("emptySessions")}</EmptyResults> : <>
    <div className="pc-table-boundary"><table className="pc-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{rows.map((row) => <tr key={row.original.sessionId} tabIndex={0} onClick={() => select(row.original)} onKeyDown={(event) => { if (event.key === "Enter") select(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table></div>
    <div className="pc-mobile-list">{rows.map((row) => <Button variant="ghost" type="button" key={row.original.sessionId} onClick={() => select(row.original)}><div><strong>{row.original.sessionId}</strong><ChevronRight aria-hidden="true" size={17} /></div><span>{row.original.workspaceId} · {row.original.userId}</span><small>{t.dateTime(row.original.lastObservedAtMilliseconds)}</small></Button>)}</div>
  </>}</>;
}

function Pagination({ state, query, setQuery, t }: { state: LoadState; query: SessionLocatorQuery; setQuery(value: React.SetStateAction<SessionLocatorQuery>): void; t: Translator }) {
  const total = state.value?.total ?? 0; const pages = Math.max(1, Math.ceil(total / query.pageSize));
  const start = total === 0 ? 0 : (query.page - 1) * query.pageSize + 1; const end = Math.min(total, query.page * query.pageSize);
  if (!total && query.page === 1) return null;
  return <footer className="pc-pagination"><span>{t.text("pageSummary", { start: t.number(start), end: t.number(end), total: t.number(total) })}</span><div className="pc-pagination__controls"><label><span>{t.text("rowsPerPage")}</span><Select value={query.pageSize} onChange={(event) => setQuery((current) => ({ ...current, page: 1, pageSize: Number(event.target.value) }))}><SelectOption value="10">10</SelectOption><SelectOption value="20">20</SelectOption><SelectOption value="25">25</SelectOption><SelectOption value="50">50</SelectOption><SelectOption value="100">100</SelectOption></Select></label><Button disabled={query.page <= 1 || state.loading} onClick={() => setQuery((current) => ({ ...current, page: current.page - 1 }))}>{t.text("previous")}</Button><span>{t.text("pageNumber", { page: query.page, pages })}</span><Button disabled={query.page >= pages || state.loading} onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}>{t.text("next")}</Button></div></footer>;
}

function failureMessage(error: ApiFailure, t: Translator): string { return error.status === 403 ? t.text("sessionForbidden") : error.status === 429 ? t.text("rateLimited") : t.text("sessionLoadFailed"); }
