import { EmptyResults, PageIntro } from "./components/PageIntro";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { AlertTriangle, ChevronRight, Plus, RefreshCw, Trash2 } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Badge, Button, Dialog, DialogContent, Field, Input, RowActions, Select, SelectOption, SheetContent } from "./components/ui";
import { controlToolPolicyManageCapability, type PraxisControlHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  ApiFailure,
  createToolPolicyIdempotencyKey,
  getToolPolicy,
  updateToolPolicy,
  type ToolCapability,
  type ToolPolicy,
  type ToolPolicyAction,
  type ToolPolicyDraft,
  type ToolPolicyRule,
  type ToolRequestOrigin,
} from "./project-client";

type LoadState = { loading: boolean; value?: ToolPolicy; error?: ApiFailure };

const origins: ToolRequestOrigin[] = ["external_coding_agent", "runtime_tool"];
const capabilities: ToolCapability[] = ["workspace_read", "workspace_change", "process_execution", "network_access", "integration_call", "external_agent_action", "unknown"];
const actions: ToolPolicyAction[] = ["allow", "require_approval", "deny"];
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/;

export function ToolPolicyPage({ host }: { host: PraxisControlHost }) {
  const t = useMemo(() => translator(host.locale), [host.locale]);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ loading: true });
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<ToolPolicyRule>();
  const [success, setSuccess] = useState(false);
  const canManage = host.hasCapability(controlToolPolicyManageCapability);

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: undefined }));
    void getToolPolicy(host, controller.signal).then(
      (value) => setState({ loading: false, value }),
      (cause: unknown) => { if (!controller.signal.aborted) setState((current) => ({ ...current, loading: false, value: failureKeepsValue(cause) ? current.value : undefined, error: asFailure(cause) })); },
    );
    return () => controller.abort();
  }, [attempt, host]);

  function refreshed(value: ToolPolicy) {
    setState({ loading: false, value });
    setEditing(false);
    setSuccess(true);
  }

  return <main className="pc-page pc-policy-page">
    <header className="pc-page__header">
      <PageIntro title={t.text("toolPolicyTitle")} description={t.text("toolPolicyDescription")}
        help={t.text("minimumRiskBoundary")} scope={t.text("minimumRiskBoundaryDescription")} />
      <div className="pc-page__actions"><Button onClick={() => setAttempt((value) => value + 1)} disabled={state.loading}><RefreshCw aria-hidden="true" size={15} />{t.text("refresh")}</Button>{canManage ? <Button variant="primary" disabled={!state.value || state.loading} onClick={() => { setSuccess(false); setEditing(true); }}>{t.text("editPolicy")}</Button> : null}</div>
    </header>
    {success ? <div className="pc-success" role="status">{t.text("policySaved")}</div> : null}
    <PolicyWorkspace state={state} t={t} retry={() => setAttempt((value) => value + 1)} select={(item) => setSelected((current) => (current === item ? undefined : item))} canManage={canManage} edit={() => { setSuccess(false); setEditing(true); }} />
    <EditPolicyDialog host={host} policy={state.value} open={editing} t={t} onOpenChange={setEditing} onSaved={refreshed} onReload={() => { setEditing(false); setAttempt((value) => value + 1); }} />
    <RuleSheet rule={selected} t={t} close={() => setSelected(undefined)} />
  </main>;
}

function PolicyWorkspace({ state, t, retry, select, canManage, edit }: { state: LoadState; t: Translator; retry(): void; select(rule: ToolPolicyRule): void; canManage: boolean; edit(): void }) {
  if (state.loading && !state.value) return <section className="pc-workspace"><div className="pc-state" role="status">{t.text("loadingToolPolicy")}</div></section>;
  if (state.error && !state.value) return <section className="pc-workspace"><div className="pc-state" role="alert">{failureText(state.error, t)}{state.error.status === 403 ? null : <Button variant="ghost" onClick={retry}>{t.text("retry")}</Button>}</div></section>;
  const policy = state.value;
  if (!policy) return null;
  return <section className="pc-policy-workspace">
    {state.error ? <div className="pc-stale" role="status">{t.text("stale")} <Button variant="ghost" onClick={retry}>{t.text("retry")}</Button></div> : null}
    {t.locale === "zh-CN" && <p className="pc-policy-hint">可按工具类型设置文件读写、命令执行、网络访问及外部集成的权限。{t.text("minimumRiskBoundaryDescription")}</p>}
    <div className="pc-policy-summary" aria-label={t.text("effectivePolicy")}>
      <SummaryFact label={t.text("defaultAction")} value={<ActionBadge value={policy.defaultAction} t={t} />} />
      <SummaryFact label={t.text("ruleCount")} value={t.number(policy.rules.length)} />
      <SummaryFact label={t.text("updatedBy")} value={<code>{policy.updatedBy}</code>} />
      <SummaryFact label={t.text("updated")} value={t.dateTime(policy.updatedAtMilliseconds)} />
      <SummaryFact label={t.text("revision")} value={<code>{policy.revision}</code>} wide />
    </div>
    <RuleTable rules={policy.rules} t={t} select={select} canManage={canManage} edit={edit} />
  </section>;
}

function SummaryFact({ label, value, wide = false }: { label: string; value: React.ReactNode; wide?: boolean }) { return <div className={wide ? "pc-policy-summary__wide" : ""}><dt>{label}</dt><dd>{value}</dd></div>; }

function RuleTable({ rules, t, select, canManage, edit }: { rules: ToolPolicyRule[]; t: Translator; select(rule: ToolPolicyRule): void; canManage: boolean; edit(): void }) {
  const columns = useMemo<Array<ColumnDef<ToolPolicyRule>>>(() => [
    { id: "origin", header: t.text("origin"), cell: ({ row }) => t.text(row.original.origin) },
    { id: "capability", header: t.text("capability"), cell: ({ row }) => t.text(row.original.capability) },
    { id: "provider", header: t.text("providerScope"), cell: ({ row }) => row.original.provider ? <code>{row.original.provider}</code> : t.text("allProviders") },
    { id: "action", header: t.text("policyAction"), cell: ({ row }) => <ActionBadge value={row.original.action} t={t} /> },
    { id: "actions", header: t.text("actions"), cell: ({ row }) => <RowActions moreLabel={t.text("moreActions")} actions={[
      ...(canManage ? [{ key: "edit", label: t.text("edit"), onClick: edit }] : []),
    ]} /> },
  ], [canManage, edit, select, t]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const pages = Math.max(1, Math.ceil(rules.length / pageSize));
  const safePage = Math.min(page, pages);
  const pageRules = useMemo(() => rules.slice((safePage - 1) * pageSize, safePage * pageSize), [rules, safePage, pageSize]);
  const start = rules.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(rules.length, safePage * pageSize);
  const table = useReactTable({ data: pageRules, columns, getCoreRowModel: getCoreRowModel() });
  return <div className="pc-policy-rules"><header><span className="praxis-title"><h2>{t.text("rules")}</h2><praxis-tip label={t.text("rules")} text={t.text("rulePrecedence")} /></span><span>{t.text("ruleTotal", { total: t.number(rules.length) })}</span></header>
    {rules.length === 0 ? <EmptyResults>{t.text("emptyRules")}</EmptyResults> : <>
      <div className="pc-table-boundary"><table className="pc-table pc-policy-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.ruleId} tabIndex={0} onClick={() => select(row.original)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(row.original); } }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table></div>
      <div className="pc-mobile-list">{pageRules.map((rule) => <Button variant="ghost" key={rule.ruleId} onClick={() => select(rule)}><div><ActionBadge value={rule.action} t={t} /><strong>{rule.ruleId}</strong><ChevronRight aria-hidden="true" size={17} /></div><span>{t.text(rule.origin)} · {t.text(rule.capability)}</span><small>{rule.provider ?? t.text("allProviders")}</small></Button>)}</div>
      <footer className="pc-pagination"><span>{t.text("pageSummary", { start: t.number(start), end: t.number(end), total: t.number(rules.length) })}</span><div className="pc-pagination__controls"><label><span>{t.text("rowsPerPage")}</span><Select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}><SelectOption value="10">10</SelectOption><SelectOption value="20">20</SelectOption><SelectOption value="50">50</SelectOption><SelectOption value="100">100</SelectOption></Select></label><Button disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>{t.text("previous")}</Button><span>{t.text("pageNumber", { page: safePage, pages })}</span><Button disabled={safePage >= pages} onClick={() => setPage((p) => Math.min(pages, p + 1))}>{t.text("next")}</Button></div></footer>
    </>}
  </div>;
}

function EditPolicyDialog({ host, policy, open, t, onOpenChange, onSaved, onReload }: { host: PraxisControlHost; policy?: ToolPolicy; open: boolean; t: Translator; onOpenChange(open: boolean): void; onSaved(value: ToolPolicy): void; onReload(): void }) {
  const [draft, setDraft] = useState<ToolPolicyDraft>({ defaultAction: "require_approval", rules: [] });
  const [saving, setSaving] = useState(false); const [error, setError] = useState<ApiFailure>();
  useEffect(() => { if (open && policy) { setDraft({ defaultAction: policy.defaultAction, rules: policy.rules.map((rule) => ({ ...rule })) }); setError(undefined); } }, [open, policy]);
  const valid = validDraft(draft);
  if (!policy) return null;
  const expectedRevision = policy.revision;
  function addRule() { setDraft((current) => ({ ...current, rules: [...current.rules, { ruleId: nextRuleID(current.rules), origin: "runtime_tool", capability: "workspace_read", action: "require_approval" }] })); }
  function updateRule(index: number, change: Partial<ToolPolicyRule>) { setDraft((current) => ({ ...current, rules: current.rules.map((rule, ruleIndex) => ruleIndex === index ? { ...rule, ...change } : rule) })); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); if (!valid || saving) return; setSaving(true); setError(undefined);
    try { onSaved(await updateToolPolicy(host, expectedRevision, draft, createToolPolicyIdempotencyKey())); }
    catch (cause) { setError(asFailure(cause)); }
    finally { setSaving(false); }
  }
  return <Dialog open={open} onOpenChange={(value) => { if (!saving) onOpenChange(value); }}><DialogContent title={t.text("editPolicyTitle")} description={t.text("editPolicyDescription")} closeLabel={t.text("close")}>
    <form className="pc-policy-form" onSubmit={(event) => void submit(event)}>
      <Field label={t.text("defaultAction")} help={t.text("defaultActionHelp")} htmlFor="tool-policy-default"><Select id="tool-policy-default" value={draft.defaultAction} onChange={(event) => setDraft((current) => ({ ...current, defaultAction: event.target.value as ToolPolicyDraft["defaultAction"] }))}><SelectOption value="require_approval">{t.text("require_approval")}</SelectOption><SelectOption value="deny">{t.text("deny")}</SelectOption></Select></Field>
      <datalist id="pc-tool-providers">{[...new Set(policy.rules.map(rule => rule.provider))].filter(Boolean).map(provider => <option key={provider} value={provider} />)}</datalist>
      <section className="pc-policy-editor" aria-labelledby="tool-policy-rules-title"><header><span className="praxis-title"><h3 id="tool-policy-rules-title">{t.text("rules")}</h3><praxis-tip label={t.text("rules")} text={t.text("ruleEditorHelp")} /></span><Button type="button" disabled={draft.rules.length >= 256} onClick={addRule}><Plus aria-hidden="true" size={15} />{t.text("addRule")}</Button></header>
        <div className="pc-policy-editor__list">{draft.rules.length === 0 ? <p className="pc-policy-editor__empty">{t.text("noCustomRules")}</p> : draft.rules.map((rule, index) => <RuleEditor key={`${index}-${rule.ruleId}`} rule={rule} index={index} t={t} update={(change) => updateRule(index, change)} remove={() => setDraft((current) => ({ ...current, rules: current.rules.filter((_, ruleIndex) => ruleIndex !== index) }))} />)}</div>
      </section>
      <div className="pc-policy-warning"><AlertTriangle aria-hidden="true" size={17} /><span>{t.text("minimumRiskWarning")}</span></div>
      {!valid ? <p className="pc-inline-error" role="alert">{t.text("invalidPolicyForm")}</p> : null}
      {error ? <PolicyFailure error={error} t={t} onReload={onReload} /> : null}
      <footer className="pc-dialog__actions"><Button type="button" disabled={saving} onClick={() => onOpenChange(false)}>{t.text("cancel")}</Button><Button type="submit" variant="primary" disabled={!valid || saving}>{saving ? t.text("savingPolicy") : t.text("savePolicy")}</Button></footer>
    </form>
  </DialogContent></Dialog>;
}

function RuleEditor({ rule, index, t, update, remove }: { rule: ToolPolicyRule; index: number; t: Translator; update(change: Partial<ToolPolicyRule>): void; remove(): void }) {
  const prefix = `tool-policy-rule-${index}`;
  return <fieldset className="pc-rule-editor"><legend>{t.text("ruleNumber", { number: index + 1 })}</legend>
    <Field label={t.text("ruleId")} htmlFor={`${prefix}-id`}><Input id={`${prefix}-id`} aria-invalid={!identifier.test(rule.ruleId.trim()) || undefined} value={rule.ruleId} maxLength={191} onChange={(event) => update({ ruleId: event.target.value })} /></Field>
    <Field label={t.text("origin")} htmlFor={`${prefix}-origin`}><Select id={`${prefix}-origin`} value={rule.origin} onChange={(event) => update({ origin: event.target.value as ToolRequestOrigin })}>{origins.map((value) => <SelectOption key={value} value={value}>{t.text(value)}</SelectOption>)}</Select></Field>
    <Field label={t.text("capability")} htmlFor={`${prefix}-capability`}><Select id={`${prefix}-capability`} value={rule.capability} onChange={(event) => update({ capability: event.target.value as ToolCapability })}>{capabilities.map((value) => <SelectOption key={value} value={value}>{t.text(value)}</SelectOption>)}</Select></Field>
    <Field label={t.text("providerScope")} help={t.text("providerScopeHelp")} htmlFor={`${prefix}-provider`}><Input list="pc-tool-providers" id={`${prefix}-provider`} aria-invalid={Boolean(rule.provider?.trim() && !identifier.test(rule.provider.trim())) || undefined} value={rule.provider ?? ""} maxLength={191} placeholder={t.text("allProviders")} onChange={(event) => update({ provider: event.target.value || undefined })} /></Field>
    <Field label={t.text("policyAction")} htmlFor={`${prefix}-action`}><Select id={`${prefix}-action`} value={rule.action} onChange={(event) => update({ action: event.target.value as ToolPolicyAction })}>{actions.map((value) => <SelectOption key={value} value={value}>{t.text(value)}</SelectOption>)}</Select></Field>
    <Button type="button" variant="ghost" aria-label={t.text("removeRule", { id: rule.ruleId || String(index + 1) })} onClick={remove}><Trash2 aria-hidden="true" size={15} />{t.text("remove")}</Button>
  </fieldset>;
}

function RuleSheet({ rule, t, close }: { rule?: ToolPolicyRule; t: Translator; close(): void }) {
  return <Dialog open={Boolean(rule)} onOpenChange={(open) => { if (!open) close(); }}>{rule ? <SheetContent title={t.text("ruleDetails")} description={rule.ruleId} closeLabel={t.text("close")}><section className="pc-detail-section"><h2>{t.text("matchingFacts")}</h2><dl><Detail label={t.text("origin")} value={t.text(rule.origin)} /><Detail label={t.text("capability")} value={t.text(rule.capability)} /><Detail label={t.text("providerScope")} value={rule.provider ?? t.text("allProviders")} /><Detail label={t.text("policyAction")} value={t.text(rule.action)} /></dl></section><div className="pc-policy-warning"><AlertTriangle aria-hidden="true" size={17} /><span>{t.text("ruleDetailWarning")}</span></div></SheetContent> : null}</Dialog>;
}

function Detail({ label, value }: { label: string; value: string }) { return <div><dt>{label}</dt><dd>{value}</dd></div>; }
function ActionBadge({ value, t }: { value: ToolPolicyAction; t: Translator }) { const tone = value === "deny" ? "danger" : value === "require_approval" ? "warning" : "success"; return <Badge tone={tone}>{t.text(value)}</Badge>; }
function PolicyFailure({ error, t, onReload }: { error: ApiFailure; t: Translator; onReload(): void }) { return <div className="pc-inline-error" role="alert"><span>{error.status === 409 ? t.text("policyConflict") : error.status === 403 ? t.text("policyForbidden") : error.status === 429 ? t.text("rateLimited") : error.status === 400 ? t.text("invalidPolicyForm") : t.text("savePolicyFailed")}</span>{error.status === 409 ? <Button type="button" variant="ghost" onClick={onReload}>{t.text("reloadPolicy")}</Button> : null}</div>; }
function validDraft(value: ToolPolicyDraft): boolean { if (!value || !["deny", "require_approval"].includes(value.defaultAction) || value.rules.length > 256) return false; const ids = new Set<string>(); return value.rules.every((rule) => { const ruleID = rule.ruleId.trim(); const provider = rule.provider?.trim(); if (!identifier.test(ruleID) || ids.has(ruleID) || provider && !identifier.test(provider)) return false; ids.add(ruleID); return origins.includes(rule.origin) && capabilities.includes(rule.capability) && actions.includes(rule.action); }); }
function nextRuleID(rules: ToolPolicyRule[]): string { const used = new Set(rules.map((rule) => rule.ruleId)); for (let value = 1; value <= 257; value += 1) { const candidate = `rule-${value}`; if (!used.has(candidate)) return candidate; } return "rule-new"; }
function asFailure(cause: unknown): ApiFailure { return cause instanceof ApiFailure ? cause : new ApiFailure(503, "request_failed"); }
function failureKeepsValue(cause: unknown): boolean { const failure = asFailure(cause); return failure.status !== 401 && failure.status !== 403; }
function failureText(error: ApiFailure, t: Translator): string { if (error.status === 403) return t.text("policyForbidden"); if (error.status === 429) return t.text("rateLimited"); return t.text("loadPolicyFailed"); }

