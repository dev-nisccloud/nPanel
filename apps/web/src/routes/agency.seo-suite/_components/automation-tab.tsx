"use client";

import * as React from "react";
import { format, formatDistanceToNow } from "date-fns";
import { CalendarClock, CheckCircle2, CircleSlash, Pause, Play, RefreshCw, ShieldCheck, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { toast } from "@/components/ui/sonner";
import { trpc } from "@/utils/trpc";
import type { SeoProject } from "./seo-suite-utils";

interface AutomationTabProps {
  projectId: string;
  project: SeoProject;
}

const CADENCE_LABEL: Record<string, string> = {
  daily: "Daily",
  every_3_days: "Every 3 days",
  weekly: "Weekly",
  monthly: "Monthly",
};

const RUN_STATUS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Queued", variant: "outline" },
  queued: { label: "Queued", variant: "outline" },
  running: { label: "Running", variant: "default" },
  waiting: { label: "Waiting for crawl", variant: "default" },
  succeeded: { label: "Done", variant: "secondary" },
  failed: { label: "Failed", variant: "destructive" },
  timed_out: { label: "Timed out", variant: "destructive" },
  skipped: { label: "Skipped", variant: "outline" },
  cancelled: { label: "Cancelled", variant: "outline" },
};

const FIX_LABEL: Record<string, string> = {
  page_title: "Page title",
  meta_description: "Meta description",
  image_alt: "Image alt text",
};

const FINDING_LABEL: Record<string, string> = {
  no_title: "No title",
  title_too_long: "Title too long",
  title_too_short: "Title too short",
  no_description: "No meta description",
  description_too_long: "Description too long",
  description_too_short: "Description too short",
  no_image_alt: "Images without alt text",
};

const EVENT_LABEL: Record<string, string> = {
  schedule_created: "Turned on monitoring",
  schedule_updated: "Changed the schedule",
  schedule_paused: "Paused monitoring",
  schedule_resumed: "Resumed monitoring",
  schedule_cancelled: "Turned off monitoring",
  run_scheduled: "Scheduled a run",
  run_requested: "Asked for a run now",
  run_succeeded: "Run finished",
  run_failed: "Run failed",
  run_timed_out: "Run timed out",
  run_skipped: "Run skipped",
  run_cancelled: "Run cancelled",
  run_retry_scheduled: "Run will retry",
  fixes_prepared: "Prepared fix proposals",
  fix_accepted: "Accepted a fix",
  fix_rejected: "Rejected a fix",
  fix_edited: "Edited a proposal",
  fix_resolved: "Audit confirmed a fix",
  fix_superseded: "Fix replaced by a newer finding",
};

function when(d: string | Date | null | undefined) {
  if (!d) return "—";
  const date = new Date(d);
  return `${format(date, "d MMM yyyy, HH:mm")} (${formatDistanceToNow(date, { addSuffix: true })})`;
}

function runSummary(type: string, result: unknown): string {
  const r = (result ?? {}) as Record<string, unknown>;
  if (type === "seo.rank_check" && typeof r.checked === "number") return `${r.checked} of ${r.keywords} keywords checked`;
  if (type === "seo.audit" && typeof r.pages === "number") {
    const fixes = (r.fixes ?? {}) as { created?: number; resolved?: number };
    return `${r.pages} pages, ${r.issues} issue types, ${r.newIssues ?? 0} new, ${fixes.created ?? 0} fixes proposed, ${fixes.resolved ?? 0} confirmed fixed`;
  }
  if (type === "seo.ai_visibility") return r.mentions == null ? "No mention count returned" : `${r.mentions} AI mentions found`;
  if (type === "seo.report" && r.reportId) return "Report created";
  return "";
}

export function AutomationTab({ projectId }: AutomationTabProps) {
  const utils = trpc.useUtils();
  const overview = trpc.seoSuite.seoWorkspaceOverview.useQuery({ projectId }, { staleTime: 30_000 });
  const runs = trpc.seoSuite.listWorkflowRuns.useQuery({ projectId, limit: 20 }, { staleTime: 30_000 });
  const fixes = trpc.seoSuite.listSeoFixes.useQuery({ projectId }, { staleTime: 30_000 });
  const activity = trpc.seoSuite.listAutomationActivity.useQuery({ projectId, limit: 30 }, { staleTime: 30_000 });

  const refresh = React.useCallback(() => {
    void utils.seoSuite.seoWorkspaceOverview.invalidate({ projectId });
    void utils.seoSuite.listWorkflowRuns.invalidate({ projectId });
    void utils.seoSuite.listSeoFixes.invalidate({ projectId });
    void utils.seoSuite.listAutomationActivity.invalidate({ projectId });
    void utils.seoSuite.teamUsage.invalidate();
  }, [utils, projectId]);

  if (overview.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (overview.isError || !overview.data) {
    return <p className="py-12 text-center text-sm text-muted-foreground">{overview.error?.message ?? "Could not load automation."}</p>;
  }
  const o = overview.data;
  const awaiting = (o.fixes.proposed ?? 0) + (o.fixes.needs_input ?? 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Site health" value={o.health?.score != null ? `${o.health.score}/100` : "No audit yet"} hint={o.health ? `Audit ${when(o.health.completedAt)}` : "Turn on the weekly audit below"} />
        <Stat
          label="Next run"
          value={o.nextRun ? (o.workflowTypes.find((w) => w.type === o.nextRun!.workflowType)?.label ?? o.nextRun.workflowType) : "Nothing scheduled"}
          hint={o.nextRun ? when(o.nextRun.at) : ""}
        />
        <Stat label="Open findings" value={String(o.findings)} hint="Recommendations not dismissed" />
        <Stat label="Waiting for you" value={String(awaiting)} hint="Fix proposals to review" />
        <Stat label="This month" value={`${o.thisMonth.succeeded} runs`} hint={`${o.thisMonth.credits} credits on manual runs · ${o.thisMonth.failed} failed · ${o.thisMonth.skipped} skipped`} />
      </div>

      <section className="space-y-3">
        <SectionTitle icon={CalendarClock} title="Monitoring" subtitle="Scheduled checks run on Nisc workers as part of your plan. Nothing on your website is changed." />
        <div className="divide-y rounded-lg border">
          {o.workflowTypes.map((w) => (
            <ScheduleRow key={w.type} projectId={projectId} type={w} schedule={o.schedules.find((s) => s.workflowType === w.type) ?? null} onChange={refresh} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <SectionTitle
          icon={Wrench}
          title="Proposed fixes"
          subtitle="Built from your latest audit and business profile. Accepting records your approval; update the page yourself (or ask Nisc) and the next audit confirms it."
        />
        {fixes.isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : (fixes.data ?? []).length === 0 ? (
          <Empty text="No open fix proposals. They appear after an audit finds a title, description or alt-text issue." />
        ) : (
          <div className="space-y-3">
            {(fixes.data ?? []).map((f) => (
              <FixCard key={f.id} fix={f} onChange={refresh} />
            ))}
          </div>
        )}
        {(o.fixes.resolved ?? 0) + (o.fixes.verified ?? 0) > 0 && (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-green-600" />
            {(o.fixes.resolved ?? 0) + (o.fixes.verified ?? 0)} fix(es) confirmed by a later audit.
          </p>
        )}
      </section>

      <section className="space-y-3">
        <SectionTitle icon={RefreshCw} title="Recent runs" subtitle="Every scheduled and manual run, with what it found and what it used." />
        {(runs.data ?? []).length === 0 ? (
          <Empty text="No runs yet." />
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Check</th>
                  <th className="px-3 py-2 text-left font-medium">Status</th>
                  <th className="px-3 py-2 text-left font-medium">When</th>
                  <th className="px-3 py-2 text-left font-medium">Result</th>
                  <th className="px-3 py-2 text-right font-medium">Credits</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(runs.data ?? []).map((r) => {
                  const s = RUN_STATUS[r.status] ?? { label: r.status, variant: "outline" as const };
                  return (
                    <tr key={r.id}>
                      <td className="px-3 py-2">
                        {o.workflowTypes.find((w) => w.type === r.workflowType)?.label ?? r.workflowType}
                        {r.trigger === "manual" && <span className="ml-1 text-xs text-muted-foreground">(manual)</span>}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant={s.variant}>{s.label}</Badge>
                      </td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{format(new Date(r.finishedAt ?? r.scheduledFor), "d MMM, HH:mm")}</td>
                      <td className="px-3 py-2 text-xs">{r.error ?? (r.skipReason ? r.skipReason.replace(/_/g, " ") : runSummary(r.workflowType, r.result))}</td>
                      <td className="px-3 py-2 text-right text-xs">{r.status === "succeeded" || r.status === "waiting" || r.status === "running" ? r.reservedUnits : 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <SectionTitle icon={CheckCircle2} title="Activity" subtitle="Who did what, including Nisc staff and automatic checks." />
        {(activity.data ?? []).length === 0 ? (
          <Empty text="No activity yet." />
        ) : (
          <ul className="space-y-2">
            {(activity.data ?? []).map((a) => (
              <li key={a.id} className="flex items-start justify-between gap-4 rounded-md border px-3 py-2 text-sm">
                <div>
                  <span className="font-medium">{EVENT_LABEL[a.event] ?? a.event.replace(/_/g, " ")}</span>
                  {a.message && <span className="text-muted-foreground"> — {a.message}</span>}
                </div>
                <div className="shrink-0 text-right text-xs text-muted-foreground">
                  <div>{a.actorKind === "staff" ? `Nisc staff${a.actorName ? ` (${a.actorName})` : ""}` : a.actorKind === "user" ? (a.actorName ?? "Team member") : "Automatic"}</div>
                  <div>{format(new Date(a.createdAt), "d MMM, HH:mm")}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-semibold">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, subtitle }: { icon: React.ComponentType<{ className?: string }>; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" />
      <div>
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">{text}</p>;
}

type WorkflowTypeInfo = { type: string; label: string; credits: number; cadences: readonly string[]; defaultCadence: string };
type ScheduleInfo = {
  id: string;
  cadence: string;
  status: string;
  runHour: number;
  timezone: string;
  nextRunAt: string | Date | null;
  lastRunAt: string | Date | null;
  lastRunStatus: string | null;
  pauseReason: string | null;
};

function ScheduleRow({ projectId, type, schedule, onChange }: { projectId: string; type: WorkflowTypeInfo; schedule: ScheduleInfo | null; onChange: () => void }) {
  const [cadence, setCadence] = React.useState(schedule?.cadence ?? type.defaultCadence);
  React.useEffect(() => setCadence(schedule?.cadence ?? type.defaultCadence), [schedule?.cadence, type.defaultCadence]);
  const onError = (e: { message: string }) => toast.error(e.message);
  const upsert = trpc.seoSuite.upsertWorkflowSchedule.useMutation({ onSuccess: () => (toast.success("Schedule saved"), onChange()), onError });
  const setState = trpc.seoSuite.setWorkflowScheduleState.useMutation({ onSuccess: () => onChange(), onError });
  const runNow = trpc.seoSuite.runWorkflowNow.useMutation({ onSuccess: () => (toast.success(`${type.label} queued`), onChange()), onError });
  const busy = upsert.isPending || setState.isPending || runNow.isPending;
  const active = schedule?.status === "active";
  const paused = schedule?.status === "paused";

  return (
    <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium">{type.label}</p>
          {active && <Badge variant="secondary">On</Badge>}
          {paused && <Badge variant="outline">Paused</Badge>}
          {!schedule && <Badge variant="outline">Off</Badge>}
          <span className="text-xs text-muted-foreground">Scheduled runs are included in your plan{type.credits ? ` · Run now uses ${type.credits} credits` : ""}</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {active && `Next: ${when(schedule!.nextRunAt)} · ${String(schedule!.runHour).padStart(2, "0")}:00 ${schedule!.timezone}`}
          {paused && (schedule!.pauseReason ?? "Paused")}
          {schedule?.lastRunAt && ` · Last: ${RUN_STATUS[schedule.lastRunStatus ?? ""]?.label ?? schedule.lastRunStatus} ${formatDistanceToNow(new Date(schedule.lastRunAt), { addSuffix: true })}`}
          {!schedule && "Not scheduled."}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Select value={cadence} onValueChange={setCadence}>
          <SelectTrigger className="h-8 w-[140px] text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {type.cadences.map((c) => (
              <SelectItem key={c} value={c}>
                {CADENCE_LABEL[c] ?? c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {(!schedule || cadence !== schedule.cadence) && (
          <Button size="sm" disabled={busy} onClick={() => upsert.mutate({ projectId, workflowType: type.type, cadence })}>
            {schedule ? "Save" : "Turn on"}
          </Button>
        )}
        {active && (
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setState.mutate({ scheduleId: schedule!.id, action: "pause" })}>
            <Pause className="mr-1 h-3.5 w-3.5" /> Pause
          </Button>
        )}
        {paused && (
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setState.mutate({ scheduleId: schedule!.id, action: "resume" })}>
            <Play className="mr-1 h-3.5 w-3.5" /> Resume
          </Button>
        )}
        {schedule && (
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => setState.mutate({ scheduleId: schedule.id, action: "cancel" })}>
            <CircleSlash className="mr-1 h-3.5 w-3.5" /> Turn off
          </Button>
        )}
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => runNow.mutate({ projectId, workflowType: type.type })}>
          {runNow.isPending ? <Spinner className="h-3.5 w-3.5" /> : "Run now"}
        </Button>
      </div>
    </div>
  );
}

type FixInfo = {
  id: string;
  fixType: string;
  targetUrl: string;
  finding: string;
  currentValue: string | null;
  proposedValue: string | null;
  proposalSource: string;
  risk: string;
  status: string;
  evidence?: unknown;
  verificationRequirement: string;
};

function FixCard({ fix, onChange }: { fix: FixInfo; onChange: () => void }) {
  const [editing, setEditing] = React.useState(false);
  const [text, setText] = React.useState(fix.proposedValue ?? "");
  const onError = (e: { message: string }) => toast.error(e.message);
  const decide = trpc.seoSuite.decideSeoFix.useMutation({ onSuccess: () => onChange(), onError });
  const edit = trpc.seoSuite.editSeoFixProposal.useMutation({ onSuccess: () => (setEditing(false), onChange()), onError });
  const note = (fix.evidence as { note?: string } | null)?.note;
  const max = fix.fixType === "page_title" ? 60 : fix.fixType === "meta_description" ? 155 : 125;

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{FIX_LABEL[fix.fixType] ?? fix.fixType}</Badge>
        <span className="text-sm font-medium">{FINDING_LABEL[fix.finding] ?? fix.finding.replace(/_/g, " ")}</span>
        <Badge variant={fix.risk === "low" ? "outline" : "default"}>{fix.risk} risk</Badge>
        {fix.status === "accepted" && <Badge>Accepted — waiting for the page update</Badge>}
        {fix.status === "needs_input" && <Badge variant="outline">Needs your wording</Badge>}
      </div>
      <a href={fix.targetUrl} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-muted-foreground hover:underline">
        {fix.targetUrl}
      </a>
      <div className="mt-3 grid gap-2 text-sm md:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Now</p>
          <p className="break-words">{fix.currentValue ?? <em className="text-muted-foreground">Missing</em>}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Proposed{fix.proposalSource !== "rule" ? ` (by ${fix.proposalSource})` : ""}</p>
          {editing ? (
            <div className="space-y-1">
              <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={max} />
              <p className="text-[11px] text-muted-foreground">
                {text.length}/{max} characters
              </p>
            </div>
          ) : (
            <p className="break-words">{fix.proposedValue ?? <em className="text-muted-foreground">No proposal: add your own wording</em>}</p>
          )}
        </div>
      </div>
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
      <p className="mt-1 text-xs text-muted-foreground">How it is confirmed: {fix.verificationRequirement}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {editing ? (
          <>
            <Button size="sm" disabled={edit.isPending || !text.trim()} onClick={() => edit.mutate({ fixId: fix.id, proposedValue: text })}>
              Save wording
            </Button>
            <Button size="sm" variant="ghost" onClick={() => (setEditing(false), setText(fix.proposedValue ?? ""))}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            {fix.status === "proposed" && (
              <Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ fixId: fix.id, decision: "accept" })}>
                Accept
              </Button>
            )}
            {fix.status !== "accepted" && (
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
                {fix.proposedValue ? "Edit" : "Write wording"}
              </Button>
            )}
            <Button size="sm" variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ fixId: fix.id, decision: "reject" })}>
              {fix.status === "accepted" ? "Withdraw" : "Reject"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
