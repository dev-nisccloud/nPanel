"use client";

import * as React from "react";
import { format, formatDistanceToNow } from "date-fns";
import { CircleSlash, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { toast } from "@/components/ui/sonner";
import { proposalEdit } from "@npanel/api/lib/seo-fix-rules";
import { trpc } from "@/utils/trpc";
import type { SeoProject } from "./seo-suite-utils";
import { LinkProjectTeamDialog, RemoveProjectTeamDialog } from "./link-project-team-dialog";
import { useSeoSuiteScope } from "./seo-suite-scope";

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
  page_h1: "Main heading",
  redirect: "Redirect",
  internal_link: "Internal link",
  https: "HTTPS",
  canonical: "Canonical",
  duplicate_title: "Duplicate title",
  duplicate_description: "Duplicate description",
  duplicate_content: "Duplicate content",
  broken_link: "Broken link",
  redirect_link: "Link to a redirect",
  http_link: "HTTP link",
  meta_refresh: "Meta refresh",
  page_url: "Page address",
  broken_page: "Broken page",
  duplicate_meta: "Duplicate meta tag",
  placeholder: "Placeholder text",
};

const FINDING_LABEL: Record<string, string> = {
  no_title: "No title",
  title_too_long: "Title too long",
  title_too_short: "Title too short",
  no_description: "No meta description",
  description_too_long: "Description too long",
  description_too_short: "Description too short",
  no_image_alt: "Images without alt text",
  no_h1_tag: "No main heading",
  is_redirect: "Redirect",
  redirect_chain: "Redirect chain",
  is_orphan_page: "No links to this page",
  is_http: "Served over HTTP",
  canonical_to_redirect: "Canonical points at a redirect",
  canonical_to_broken: "Canonical points at a broken page",
  recursive_canonical: "Canonical points back and forth",
  canonical_chain: "Canonical points at another canonical",
  duplicate_title: "Same title on another page",
  duplicate_title_tag: "More than one title tag",
  duplicate_description: "Same description on another page",
  irrelevant_title: "Title does not match the page",
  irrelevant_description: "Description does not match the page",
  duplicate_content: "Repeats another page",
  broken_links: "Broken link",
  has_links_to_redirects: "Links to a redirect",
  https_to_http_links: "Links to an HTTP address",
  has_meta_refresh_redirect: "Meta refresh",
  url_characters: "Address uses unusual characters",
  url_dynamic: "Address uses query parameters",
  url_too_long: "Address is too long",
  url_keywords: "Address does not match the title",
  seo_friendly_url: "Address is hard to read",
  is_4xx_code: "Page not found",
  is_5xx_code: "Page error",
  is_broken: "Page returns an error",
  duplicate_meta_tags: "Repeated meta tag",
  lorem_ipsum: "Placeholder text",
};

const SKIP_TEXT: Record<string, string> = {
  project_unavailable: "This project was archived or removed, so this schedule was cancelled.",
  permission_revoked: "The person who set this up no longer has SEO access, so it was paused.",
  plan_inactive: "The team has no active Ovnia Discover plan, so this schedule was paused.",
  budget_reached: "This project's monthly data budget is used up.",
  credits_exhausted: "This month's SEO data credits are used up.",
  no_keywords: "No keywords are tracked yet, so there was nothing to check.",
  schedule_paused: "The schedule was paused before this run started.",
  schedule_cancelled: "The schedule was turned off before this run started.",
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

function asDate(d: string | Date | null | undefined): Date | null {
  if (!d) return null;
  const date = d instanceof Date ? d : new Date(d);
  return Number.isNaN(date.getTime()) ? null : date;
}

function when(d: string | Date | null | undefined) {
  const date = asDate(d);
  if (!date) return "—";
  return `${format(date, "d MMM yyyy, HH:mm")} (${formatDistanceToNow(date, { addSuffix: true })})`;
}

function shortWhen(d: string | Date | null | undefined) {
  const date = asDate(d);
  return date ? formatDistanceToNow(date, { addSuffix: true }) : "—";
}

function stamp(d: string | Date | null | undefined) {
  const date = asDate(d);
  return date ? format(date, "d MMM, HH:mm") : "—";
}

function nextScheduleControl(
  types: readonly { type: string }[],
  scheduleFor: (type: string) => ScheduleInfo | null,
): { type: string; kind: "on" | "resume" } | null {
  for (const workflow of types) {
    if (!scheduleFor(workflow.type)) return { type: workflow.type, kind: "on" };
  }
  for (const workflow of types) {
    if (scheduleFor(workflow.type)?.status === "paused") return { type: workflow.type, kind: "resume" };
  }
  return null;
}

function creditsUsed(status: string, reservedUnits: number): string {
  if (status === "succeeded") return String(reservedUnits);
  if ((status === "running" || status === "waiting" || status === "queued" || status === "pending") && reservedUnits > 0) return `${reservedUnits} held`;
  return "0";
}

function proposalBy(source: string): string {
  if (source === "customer") return " (your wording)";
  if (source === "staff") return " (Nisc staff)";
  return "";
}

function runSummary(type: string, result: unknown): string {
  const r = (result ?? {}) as Record<string, unknown>;
  if (type === "seo.rank_check" && typeof r.checked === "number") {
    const keywords = typeof r.keywords === "number" ? r.keywords : r.checked;
    return `${r.checked} of ${keywords} keywords checked`;
  }
  if (type === "seo.audit" && typeof r.pages === "number") {
    const fixes = (r.fixes ?? {}) as { created?: number; resolved?: number };
    const issues = typeof r.issues === "number" ? r.issues : 0;
    const created = typeof fixes.created === "number" ? fixes.created : 0;
    const resolved = typeof fixes.resolved === "number" ? fixes.resolved : 0;
    return `${r.pages} pages, ${issues} issue types, ${typeof r.newIssues === "number" ? r.newIssues : 0} new, ${created} fixes proposed, ${resolved} confirmed fixed`;
  }
  if (type === "seo.ai_visibility") return r.mentions == null ? "No mention count returned" : `${r.mentions} AI mentions found`;
  if (type === "seo.report" && r.reportId) return "Report created";
  return "";
}

export function AutomationTab({ projectId, project }: AutomationTabProps) {
  const utils = trpc.useUtils();
  const overview = trpc.seoSuite.seoWorkspaceOverview.useQuery({ projectId }, { staleTime: 30_000 });
  const runs = trpc.seoSuite.listWorkflowRuns.useQuery({ projectId, limit: 20 }, { staleTime: 30_000 });
  const fixes = trpc.seoSuite.listSeoFixes.useQuery({ projectId }, { staleTime: 30_000 });
  const activity = trpc.seoSuite.listAutomationActivity.useQuery({ projectId, limit: 30 }, { staleTime: 30_000 });

  const { isCustomer } = useSeoSuiteScope();
  const [linkOpen, setLinkOpen] = React.useState(false);
  const [removeOpen, setRemoveOpen] = React.useState(false);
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
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-muted-foreground">{overview.error?.message ?? "Could not load automation."}</p>
        <Button className="mt-3 h-11" variant="outline" onClick={() => void overview.refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  const o = overview.data;
  const awaiting = (o.fixes.proposed ?? 0) + (o.fixes.needs_input ?? 0);
  const scheduleFor = (type: string) => o.schedules.find((s) => s.workflowType === type) ?? null;
  const teamless = !project.teamId;
  const nextControl = awaiting > 0 || teamless ? null : nextScheduleControl(o.workflowTypes, scheduleFor);
  const confirmed = (o.fixes.resolved ?? 0) + (o.fixes.verified ?? 0);
  const openFixes = fixes.data ?? [];
  const primaryFixId = openFixes.find((item) => item.status === "proposed")?.id ?? openFixes.find((item) => item.status === "needs_input")?.id;

  const monitoring = (
      <section className="space-y-3">
        <SectionTitle title="Monitoring" subtitle="Scheduled checks run on Nisc workers as part of your plan. Nothing on your website is changed." />
        {teamless && (
          <div role="status" className="rounded-lg border border-dashed px-4 py-3">
            <p className="text-sm text-muted-foreground">
              This project is not linked to a customer team, so checks cannot be scheduled or run from here. Checks run for a team's Ovnia Discover plan; projects a customer adds are linked automatically.
            </p>
            {!isCustomer && (
              <Button className="mt-3 h-11" onClick={() => setLinkOpen(true)}>
                Link a team
              </Button>
            )}
          </div>
        )}
        {!teamless && !isCustomer && (
          <div className="rounded-lg border px-4 py-3">
            <p className="text-sm text-muted-foreground">
              {o.schedules.length > 0
                ? "Turn off this project's checks before changing its team."
                : "Checks run on the linked team's Ovnia Discover plan."}
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Button className="h-11" variant="outline" disabled={o.schedules.length > 0} onClick={() => setLinkOpen(true)}>
                Change team
              </Button>
              <Button className="h-11" variant="outline" disabled={o.schedules.length > 0} onClick={() => setRemoveOpen(true)}>
                Remove team
              </Button>
            </div>
          </div>
        )}
        {!isCustomer && (
          <>
            <LinkProjectTeamDialog projectId={projectId} open={linkOpen} onOpenChange={setLinkOpen} changing={!teamless} />
            <RemoveProjectTeamDialog projectId={projectId} open={removeOpen} onOpenChange={setRemoveOpen} />
          </>
        )}
        <div className="divide-y rounded-lg border">
          {o.workflowTypes.map((w) => (
            <ScheduleRow
              key={w.type}
              projectId={projectId}
              type={w}
              schedule={scheduleFor(w.type)}
              primary={nextControl?.type === w.type ? nextControl.kind : null}
              locked={teamless}
              onChange={refresh}
            />
          ))}
        </div>
      </section>

  );

  const fixesSection = (
      <section id="proposed-fixes" className="space-y-3">
        <SectionTitle
          title="Proposed fixes"
          subtitle={`Built from your latest audit and business profile. ${o.findings} recommendations are still open. Accepting records your approval. You update the page, or ask Nisc to, and the next audit confirms it.`}
        />
        {fixes.isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : fixes.isError ? (
          <QueryError message={fixes.error?.message} onRetry={() => void fixes.refetch()} />
        ) : openFixes.length === 0 ? (
          <Empty text="No open fix proposals. They appear after an audit finds a title, description or alt-text issue." />
        ) : (
          <div className="space-y-3">
            {openFixes.map((f) => (
              <FixCard key={f.id} fix={f} primary={f.id === primaryFixId} onChange={refresh} />
            ))}
          </div>
        )}
        {confirmed > 0 && (
          <p className="text-xs text-muted-foreground">
            {confirmed === 1 ? "1 fix confirmed by a later audit." : `${confirmed} fixes confirmed by a later audit.`}
          </p>
        )}
      </section>
  );

  const runsSection = (
      <section className="space-y-3">
        <SectionTitle title="Recent runs" subtitle="Every scheduled and manual run, with what it found and what it used." />
        {runs.isError ? (
          <QueryError message={runs.error?.message} onRetry={() => void runs.refetch()} />
        ) : (runs.data ?? []).length === 0 ? (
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
                      <td className="px-3 py-2 text-xs text-muted-foreground">{stamp(r.finishedAt ?? r.scheduledFor)}</td>
                      <td className="px-3 py-2 text-xs">{r.error ?? (r.skipReason ? (SKIP_TEXT[r.skipReason] ?? r.skipReason.replace(/_/g, " ")) : runSummary(r.workflowType, r.result))}</td>
                      <td className="px-3 py-2 text-right text-xs">{creditsUsed(r.status, r.reservedUnits)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Site health" value={o.health?.score != null ? `${o.health.score}/100` : "No audit yet"} hint={o.health ? `Audit ${shortWhen(o.health.completedAt)}` : teamless ? "No team linked yet" : "Turn on the weekly audit below"} />
        <Stat
          label="Next run"
          value={o.nextRun ? (o.workflowTypes.find((w) => w.type === o.nextRun!.workflowType)?.label ?? o.nextRun.workflowType) : "Nothing scheduled"}
          hint={o.nextRun ? shortWhen(o.nextRun.at) : teamless ? "Needs a linked team" : "Choose a check below"}
        />
        <Stat label="Waiting for you" value={String(awaiting)} hint={awaiting > 0 ? "Fix proposals to review, first on this page" : "Nothing to approve"} standout={awaiting > 0} />
        <Stat label="This month" value={`${o.thisMonth.succeeded} runs`} hint={`${o.thisMonth.credits} credits on manual runs · ${o.thisMonth.failed} failed · ${o.thisMonth.skipped} skipped`} />
      </div>
      {awaiting > 0 ? fixesSection : monitoring}
      {awaiting > 0 ? monitoring : fixesSection}
      {runsSection}

      <section className="space-y-3">
        <SectionTitle title="Activity" subtitle="Who did what, including Nisc staff and automatic checks." />
        {activity.isError ? (
          <QueryError message={activity.error?.message} onRetry={() => void activity.refetch()} />
        ) : (activity.data ?? []).length === 0 ? (
          <Empty text="No activity yet." />
        ) : (
          <ul className="space-y-2">
            {(activity.data ?? []).map((a) => (
              <li key={a.id} className="flex flex-col gap-1 rounded-md border px-3 py-2 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div>
                  <span className="font-medium">{EVENT_LABEL[a.event] ?? a.event.replace(/_/g, " ")}</span>
                  {a.message && <span className="text-muted-foreground"> — {a.message}</span>}
                </div>
                <div className="shrink-0 text-xs text-muted-foreground sm:text-right">
                  <div>{a.actorKind === "staff" ? `Nisc staff${a.actorName ? ` (${a.actorName})` : ""}` : a.actorKind === "user" ? (a.actorName ?? "Team member") : "Automatic"}</div>
                  <div>{stamp(a.createdAt)}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, hint, standout = false }: { label: string; value: string; hint: string; standout?: boolean }) {
  return (
    <div className={cn("rounded-lg border bg-card p-3", standout && "border-primary")}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">{text}</p>;
}

function QueryError({ message, onRetry }: { message: string | undefined; onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-dashed py-8 text-center">
      <p className="text-sm text-muted-foreground">{message ?? "Could not load this section."}</p>
      <Button className="mt-3 h-11" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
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

function scheduleDetail(schedule: ScheduleInfo | null, active: boolean, paused: boolean): string {
  if (!schedule) return "Not scheduled.";
  const parts: string[] = [];
  if (active) parts.push(`Next: ${when(schedule.nextRunAt)} · ${String(schedule.runHour).padStart(2, "0")}:00 ${schedule.timezone}`);
  if (paused) parts.push(schedule.pauseReason?.trim() || "Paused");
  if (!active && !paused) parts.push("This schedule is not running.");
  if (schedule.lastRunAt) {
    const last = asDate(schedule.lastRunAt);
    const status = RUN_STATUS[schedule.lastRunStatus ?? ""]?.label ?? schedule.lastRunStatus ?? "Unknown";
    parts.push(last ? `Last: ${status} ${formatDistanceToNow(last, { addSuffix: true })}` : `Last: ${status}`);
  }
  return parts.join(" · ");
}

function ScheduleRow({
  projectId,
  type,
  schedule,
  primary,
  locked,
  onChange,
}: {
  projectId: string;
  type: WorkflowTypeInfo;
  schedule: ScheduleInfo | null;
  primary: "on" | "resume" | null;
  locked: boolean;
  onChange: () => void;
}) {
  const [cadence, setCadence] = React.useState(schedule?.cadence ?? type.defaultCadence);
  React.useEffect(() => setCadence(schedule?.cadence ?? type.defaultCadence), [schedule?.cadence, type.defaultCadence]);
  const utils = trpc.useUtils();
  const onError = (e: { message: string }) => toast.error(`Could not update ${type.label}`, { description: e.message });
  /** Shows the state the server confirmed right away; the refetch in onChange then fills in the rest. */
  const applyConfirmed = async (row: ScheduleInfo & { workflowType: string }) => {
    await utils.seoSuite.seoWorkspaceOverview.cancel({ projectId });
    utils.seoSuite.seoWorkspaceOverview.setData({ projectId }, (prev) => {
      if (!prev) return prev;
      const others = prev.schedules.filter((s) => s.workflowType !== row.workflowType);
      const current = prev.schedules.find((s) => s.workflowType === row.workflowType);
      const schedules = row.status === "cancelled" ? others : [...others, { ...(current ?? { label: type.label }), ...row } as (typeof prev.schedules)[number]];
      return { ...prev, schedules };
    });
    onChange();
  };
  const upsert = trpc.seoSuite.upsertWorkflowSchedule.useMutation({
    onSuccess: (row) => {
      toast.success(schedule ? `${type.label} schedule saved` : `${type.label} is on`);
      void applyConfirmed(row);
    },
    onError,
  });
  const setState = trpc.seoSuite.setWorkflowScheduleState.useMutation({
    onSuccess: (row) => {
      toast.success(row.status === "paused" ? `${type.label} paused` : row.status === "active" ? `${type.label} resumed` : `${type.label} is off`);
      void applyConfirmed(row);
    },
    onError,
  });
  const runNow = trpc.seoSuite.runWorkflowNow.useMutation({
    onSuccess: () => {
      toast.success(`${type.label} queued`);
      onChange();
    },
    onError,
  });
  const busy = locked || upsert.isPending || setState.isPending || runNow.isPending;
  const active = schedule?.status === "active";
  const paused = schedule?.status === "paused";
  const pausing = setState.isPending && setState.variables?.action === "pause";
  const resuming = setState.isPending && setState.variables?.action === "resume";
  const turningOff = setState.isPending && setState.variables?.action === "cancel";

  return (
    <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">{type.label}</p>
          {active && <Badge variant="secondary">On</Badge>}
          {paused && <Badge variant="outline">Paused</Badge>}
          {!schedule && <Badge variant="outline">Off</Badge>}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{scheduleDetail(schedule, active, paused)}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Scheduled runs are included in your plan{type.credits ? ` · Run now uses ${type.credits} credits` : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Select value={cadence} onValueChange={setCadence} disabled={locked}>
          <SelectTrigger className="h-11! w-40">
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
          <Button className="h-11" variant={primary === "on" && !schedule ? "default" : "outline"} disabled={busy} onClick={() => upsert.mutate({ projectId, workflowType: type.type, cadence })}>
            {upsert.isPending && <Spinner className="h-4 w-4" />}
            {schedule ? "Save" : "Turn on"}
          </Button>
        )}
        {active && (
          <Button className="h-11" variant="outline" disabled={busy} onClick={() => setState.mutate({ scheduleId: schedule!.id, action: "pause" })}>
            {pausing ? <Spinner className="h-4 w-4" /> : <Pause className="h-4 w-4" />} Pause
          </Button>
        )}
        {paused && (
          <Button className="h-11" variant={primary === "resume" ? "default" : "outline"} disabled={busy} onClick={() => setState.mutate({ scheduleId: schedule!.id, action: "resume" })}>
            {resuming ? <Spinner className="h-4 w-4" /> : <Play className="h-4 w-4" />} Resume
          </Button>
        )}
        {schedule && (
          <Button className="h-11" variant="ghost" disabled={busy} onClick={() => setState.mutate({ scheduleId: schedule.id, action: "cancel" })}>
            {turningOff ? <Spinner className="h-4 w-4" /> : <CircleSlash className="h-4 w-4" />} Turn off
          </Button>
        )}
        <Button className="h-11" variant="ghost" disabled={busy} onClick={() => runNow.mutate({ projectId, workflowType: type.type })}>
          {runNow.isPending && <Spinner className="h-4 w-4" />}
          Run now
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

function FixCard({ fix, primary, onChange }: { fix: FixInfo; primary: boolean; onChange: () => void }) {
  const [editing, setEditing] = React.useState(false);
  const [text, setText] = React.useState(fix.proposedValue ?? "");
  React.useEffect(() => {
    if (!editing) setText(fix.proposedValue ?? "");
  }, [editing, fix.proposedValue]);
  const onError = (e: { message: string }) => toast.error("Could not update this fix", { description: e.message });
  const decide = trpc.seoSuite.decideSeoFix.useMutation({
    onSuccess: (_row, vars) => {
      toast.success(vars.decision === "accept" ? "Fix accepted" : "Fix rejected");
      onChange();
    },
    onError,
  });
  const edit = trpc.seoSuite.editSeoFixProposal.useMutation({
    onSuccess: () => {
      toast.success("Wording saved");
      setEditing(false);
      onChange();
    },
    onError,
  });
  const note = (fix.evidence as { note?: string } | null)?.note;
  const editRule = proposalEdit(fix.fixType);
  const accepting = decide.isPending && decide.variables?.decision === "accept";
  const rejecting = decide.isPending && decide.variables?.decision === "reject";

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
          <p className="text-xs text-muted-foreground">Proposed{proposalBy(fix.proposalSource)}</p>
          {editing ? (
            <div className="space-y-1">
              <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={editRule.max} />
              <p className="text-xs text-muted-foreground">
                {text.length}/{editRule.max} characters
              </p>
            </div>
          ) : (
            <p className="break-words">
              {fix.proposedValue ?? (
                <em className="text-muted-foreground">
                  {editRule.address ? "No address yet" : "No proposal: add your own wording"}
                </em>
              )}
            </p>
          )}
        </div>
      </div>
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
      <p className="mt-1 text-xs text-muted-foreground">
        Confirmed when the next audit no longer reports {FINDING_LABEL[fix.finding] ?? fix.finding.replace(/_/g, " ")} on this page.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {editing ? (
          <>
            <Button className="h-11" disabled={edit.isPending || !text.trim()} onClick={() => edit.mutate({ fixId: fix.id, proposedValue: text })}>
              {edit.isPending && <Spinner className="h-4 w-4" />}
              Save wording
            </Button>
            <Button className="h-11" variant="ghost" onClick={() => (setEditing(false), setText(fix.proposedValue ?? ""))}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            {fix.status === "proposed" && (
              <Button className="h-11" variant={primary ? "default" : "outline"} disabled={decide.isPending} onClick={() => decide.mutate({ fixId: fix.id, decision: "accept" })}>
                {accepting && <Spinner className="h-4 w-4" />}
                Accept
              </Button>
            )}
            {fix.status !== "accepted" && (
              <Button className="h-11" variant={primary && fix.status === "needs_input" ? "default" : "outline"} onClick={() => setEditing(true)}>
                {fix.proposedValue ? "Edit" : "Write wording"}
              </Button>
            )}
            <Button className="h-11" variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ fixId: fix.id, decision: "reject" })}>
              {rejecting && <Spinner className="h-4 w-4" />}
              {fix.status === "accepted" ? "Withdraw" : "Reject"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
