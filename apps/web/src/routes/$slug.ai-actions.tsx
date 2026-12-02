"use client";

import * as React from "react";
import { useParams } from "react-router";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/sonner";
import { trpc } from "@/utils/trpc";

const STATUS_LABEL: Record<string, string> = {
  proposed: "Draft",
  awaiting_approval: "Waiting for approval",
  approved: "Approved, not sent",
  queued: "Queued to send",
  executing: "Sending",
  succeeded: "Sent",
  failed: "Failed",
  requires_reconciliation: "Needs review",
  rejected: "Rejected",
  cancelled: "Cancelled",
  expired: "Expired",
};

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  awaiting_approval: "default",
  approved: "default",
  queued: "secondary",
  executing: "secondary",
  succeeded: "outline",
  failed: "destructive",
  requires_reconciliation: "destructive",
};

const MODE_COPY: Record<string, { label: string; description: string }> = {
  manual: {
    label: "Self-service",
    description: "Anyone with campaign access can send. Approval requests are optional.",
  },
  approval: {
    label: "Approval required",
    description: "Campaigns are sent only after someone with campaign access approves them.",
  },
  separation_of_duties: {
    label: "Separate approver",
    description: "Someone other than the requester and the campaign creator must approve.",
  },
  autopilot: {
    label: "Autopilot (not available)",
    description: "Autopilot is not available yet, so approval is required.",
  },
  suspended: {
    label: "Suspended",
    description: "No campaigns can be sent or approved for this organization.",
  },
};

type ActionRow = {
  id: string;
  status: string;
  title: string;
  summary: string | null;
  failureReason: string | null;
  estimatedUnits: number;
  createdAt: string | Date;
  expiresAt: string | Date | null;
  approvedAt: string | Date | null;
  scopeChanged: boolean;
  scopeSnapshot: unknown;
  verification: unknown;
  requestedBy: { name: string; email: string } | null;
  approvedBy: { name: string; email: string } | null;
  executedBy: { name: string; email: string } | null;
  campaign: { name: string; status: string; scheduledAt: string | Date | null; fromEmail: string } | null;
};

type Confirm =
  | { kind: "approve" | "send" | "send_scheduled" | "cancel"; action: ActionRow }
  | { kind: "reject"; action: ActionRow }
  | null;

function when(value: string | Date | null | undefined) {
  if (!value) return null;
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function person(p: { name: string; email: string } | null) {
  return p ? p.name || p.email : "Unknown";
}

export default function TeamAiActionsPage() {
  const { slug } = useParams();
  const teamSlug = typeof slug === "string" ? slug : "";
  const utils = trpc.useUtils();
  const query = trpc.aiActions.list.useQuery(
    { teamSlug },
    { enabled: Boolean(teamSlug), refetchOnWindowFocus: false, refetchInterval: 15_000 },
  );
  const policyQuery = trpc.aiActions.getPolicy.useQuery({ teamSlug }, { enabled: Boolean(teamSlug) });
  const [confirm, setConfirm] = React.useState<Confirm>(null);
  const [rejectReason, setRejectReason] = React.useState("");

  const refresh = () => {
    void utils.aiActions.list.invalidate({ teamSlug });
    void utils.aiActions.getPolicy.invalidate({ teamSlug });
  };
  const onError = (error: { message: string }) => toast.error(error.message);
  const approve = trpc.aiActions.approve.useMutation({
    onSuccess: () => {
      toast.success("Approved. Nothing has been sent yet.");
      refresh();
    },
    onError,
  });
  const reject = trpc.aiActions.reject.useMutation({
    onSuccess: () => {
      toast.success("Request rejected");
      refresh();
    },
    onError,
  });
  const cancel = trpc.aiActions.cancel.useMutation({
    onSuccess: () => {
      toast.success("Request cancelled");
      refresh();
    },
    onError,
  });
  const execute = trpc.aiActions.execute.useMutation({
    onSuccess: (result) => {
      if (result.status === "failed") toast.error(result.failureReason ?? "The send could not start.");
      else toast.success("Send started. Delivery status updates on this page.");
      refresh();
    },
    onError: (error) => {
      toast.error(error.message);
      refresh();
    },
  });

  const data = query.data;
  const policy = data?.policy;
  const allowance = data?.allowance;
  const remaining =
    allowance?.limit != null ? Math.max(0, allowance.limit - allowance.used - allowance.inFlight) : null;
  const busy = approve.isPending || reject.isPending || cancel.isPending || execute.isPending;

  const runConfirm = () => {
    if (!confirm) return;
    const id = confirm.action.id;
    if (confirm.kind === "approve") approve.mutate({ id });
    if (confirm.kind === "send") execute.mutate({ id, sendNow: true });
    if (confirm.kind === "send_scheduled") execute.mutate({ id, sendNow: false });
    if (confirm.kind === "cancel") cancel.mutate({ id });
    if (confirm.kind === "reject") reject.mutate({ id, reason: rejectReason.trim() || undefined });
    setConfirm(null);
    setRejectReason("");
  };

  return (
    <div className="@container/main flex flex-col gap-4 px-4 py-6 md:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-base font-semibold tracking-tight">Approvals</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Campaign send requests for this organization. Approving a request does not send it: after
          approval, someone starts the send.
        </p>

        {policy ? (
          <PolicyCard
            teamSlug={teamSlug}
            policy={policy}
            canEdit={Boolean(policyQuery.data?.canEdit)}
            allowance={allowance ?? null}
            remaining={remaining}
            onSaved={refresh}
          />
        ) : null}

        <div className="mt-6 space-y-3">
          {query.isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : null}
          {query.error ? <p className="text-sm text-destructive">{query.error.message}</p> : null}
          {data?.actions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No requests yet. Use Request approval on a campaign to start one.
            </p>
          ) : null}
          {(data?.actions as ActionRow[] | undefined)?.map((action) => {
            const scope = (action.scopeSnapshot ?? {}) as { recipientCount?: number; scheduledAt?: string | null; fromEmail?: string };
            const verification = (action.verification ?? null) as {
              counts?: { sent: number; failed: number; uncertain: number; suppressed: number; queued: number; sending: number };
            } | null;
            const scheduledFuture = scope.scheduledAt && new Date(scope.scheduledAt) > new Date();
            const overAllowance = remaining != null && action.estimatedUnits > remaining;
            return (
              <div key={action.id} className="rounded-lg border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{action.title}</p>
                    {action.summary ? (
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">Subject: {action.summary}</p>
                    ) : null}
                  </div>
                  <Badge variant={STATUS_VARIANT[action.status] ?? "outline"}>
                    {STATUS_LABEL[action.status] ?? action.status}
                  </Badge>
                </div>

                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
                  <Detail label="Requested by" value={`${person(action.requestedBy)} · ${when(action.createdAt)}`} />
                  <Detail label="Recipients" value={`${(scope.recipientCount ?? action.estimatedUnits).toLocaleString()} emails`} />
                  <Detail label="From" value={scope.fromEmail ?? action.campaign?.fromEmail ?? "—"} />
                  <Detail label="Schedule" value={scope.scheduledAt ? when(scope.scheduledAt) ?? "—" : "Immediately when started"} />
                  {action.approvedBy ? (
                    <Detail label="Approved by" value={`${person(action.approvedBy)} · ${when(action.approvedAt)}`} />
                  ) : null}
                  {action.executedBy ? <Detail label="Started by" value={person(action.executedBy)} /> : null}
                  {action.status === "awaiting_approval" || action.status === "approved" ? (
                    <Detail label="Approval expires" value={when(action.expiresAt) ?? "—"} />
                  ) : null}
                  <Detail
                    label="Uses"
                    value={`${action.estimatedUnits.toLocaleString()} of this month's emails${remaining != null ? ` (${remaining.toLocaleString()} left)` : ""}`}
                  />
                </dl>

                {verification?.counts ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Delivery: {verification.counts.sent} accepted by the provider
                    {verification.counts.queued + verification.counts.sending > 0
                      ? `, ${verification.counts.queued + verification.counts.sending} still sending`
                      : ""}
                    {verification.counts.failed ? `, ${verification.counts.failed} failed` : ""}
                    {verification.counts.suppressed ? `, ${verification.counts.suppressed} skipped (unsubscribed or suppressed)` : ""}
                    {verification.counts.uncertain ? `, ${verification.counts.uncertain} unconfirmed` : ""}
                  </p>
                ) : null}
                {action.status === "requires_reconciliation" ? (
                  <p className="mt-2 rounded-md bg-destructive/10 p-2 text-xs text-destructive">
                    Some emails may or may not have been delivered. They will not be resent automatically.
                    Contact support before sending to these recipients again.
                  </p>
                ) : null}
                {action.failureReason && action.status !== "requires_reconciliation" ? (
                  <p className="mt-2 text-xs text-destructive">{action.failureReason}</p>
                ) : null}
                {action.scopeChanged ? (
                  <p className="mt-2 rounded-md bg-amber-500/10 p-2 text-xs text-amber-700 dark:text-amber-400">
                    The campaign changed after this request was made. It cannot be sent; request approval again.
                  </p>
                ) : null}
                {overAllowance && (action.status === "awaiting_approval" || action.status === "approved") ? (
                  <p className="mt-2 text-xs text-destructive">
                    This send needs more emails than remain in this month's allowance.
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                  {action.status === "awaiting_approval" ? (
                    <>
                      <Button size="sm" disabled={busy || action.scopeChanged} onClick={() => setConfirm({ kind: "approve", action })}>
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => setConfirm({ kind: "reject", action })}>
                        Reject
                      </Button>
                    </>
                  ) : null}
                  {action.status === "approved" ? (
                    <>
                      <Button size="sm" disabled={busy || action.scopeChanged} onClick={() => setConfirm({ kind: "send", action })}>
                        Send now
                      </Button>
                      {scheduledFuture ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy || action.scopeChanged}
                          onClick={() => setConfirm({ kind: "send_scheduled", action })}
                        >
                          Send at scheduled time
                        </Button>
                      ) : null}
                    </>
                  ) : null}
                  {["awaiting_approval", "approved", "queued"].includes(action.status) ? (
                    <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirm({ kind: "cancel", action })}>
                      Cancel request
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AlertDialog open={confirm != null} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          {confirm ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {confirm.kind === "approve" && "Approve this send?"}
                  {confirm.kind === "send" && "Send this campaign now?"}
                  {confirm.kind === "send_scheduled" && "Send at the scheduled time?"}
                  {confirm.kind === "cancel" && "Cancel this request?"}
                  {confirm.kind === "reject" && "Reject this request?"}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {confirm.kind === "approve" &&
                    "Approving does not send anything. After approval, someone with campaign access starts the send. If the campaign changes, the approval no longer applies."}
                  {confirm.kind === "send" &&
                    `This emails ${confirm.action.estimatedUnits.toLocaleString()} recipients now. Sent email cannot be recalled. Unsubscribed and suppressed addresses are skipped.`}
                  {confirm.kind === "send_scheduled" &&
                    `This emails ${confirm.action.estimatedUnits.toLocaleString()} recipients at the scheduled time. You can cancel until sending starts.`}
                  {confirm.kind === "cancel" &&
                    (confirm.action.status === "queued"
                      ? "The scheduled campaign is cancelled with the request. This only works before sending starts."
                      : "The request is closed and the campaign is not sent.")}
                  {confirm.kind === "reject" && "The requester will see your reason."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              {confirm.kind === "reject" ? (
                <Textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Reason (optional)"
                  maxLength={500}
                />
              ) : null}
              <AlertDialogFooter>
                <AlertDialogCancel>Back</AlertDialogCancel>
                <AlertDialogAction onClick={runConfirm}>
                  {confirm.kind === "approve" && "Approve"}
                  {confirm.kind === "send" && "Send now"}
                  {confirm.kind === "send_scheduled" && "Schedule send"}
                  {confirm.kind === "cancel" && "Cancel request"}
                  {confirm.kind === "reject" && "Reject"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          ) : null}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate">{value}</dd>
    </div>
  );
}

function PolicyCard(props: {
  teamSlug: string;
  policy: { mode: string; maxPerDay: number | null; maxRecipientsPerAction: number | null; approvalTtlHours: number | null };
  canEdit: boolean;
  allowance: { limit: number | null; used: number; inFlight: number } | null;
  remaining: number | null;
  onSaved: () => void;
}) {
  const { policy, allowance } = props;
  const [editing, setEditing] = React.useState(false);
  const [mode, setMode] = React.useState(policy.mode === "autopilot" ? "approval" : policy.mode);
  const [maxPerDay, setMaxPerDay] = React.useState(policy.maxPerDay?.toString() ?? "");
  const [maxRecipients, setMaxRecipients] = React.useState(policy.maxRecipientsPerAction?.toString() ?? "");
  const [ttl, setTtl] = React.useState(policy.approvalTtlHours?.toString() ?? "");
  const save = trpc.aiActions.setPolicy.useMutation({
    onSuccess: () => {
      toast.success("Approval policy saved");
      setEditing(false);
      props.onSaved();
    },
    onError: (error) => toast.error(error.message),
  });
  const copy = MODE_COPY[policy.mode] ?? MODE_COPY.suspended!;
  const num = (v: string) => (v.trim() === "" ? null : Math.max(1, Math.floor(Number(v))));

  return (
    <div className="mt-6 rounded-lg border bg-muted/30 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Sending policy: {copy.label}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{copy.description}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {policy.maxPerDay != null ? `${policy.maxPerDay} requests a day · ` : ""}
            {policy.maxRecipientsPerAction != null
              ? `up to ${policy.maxRecipientsPerAction.toLocaleString()} recipients per send · `
              : ""}
            Approvals expire after {policy.approvalTtlHours ?? 72} hours
            {allowance?.limit != null
              ? ` · ${allowance.used.toLocaleString()} of ${allowance.limit.toLocaleString()} emails used this month${allowance.inFlight ? `, ${allowance.inFlight.toLocaleString()} queued` : ""}`
              : ""}
          </p>
        </div>
        {props.canEdit && !editing ? (
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            Change
          </Button>
        ) : null}
      </div>
      {editing ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2">
            <Label>Policy</Label>
            <Select value={mode} onValueChange={setMode}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(["manual", "approval", "separation_of_duties", "suspended"] as const).map((m) => (
                  <SelectItem key={m} value={m}>
                    {MODE_COPY[m]!.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{MODE_COPY[mode]?.description}</p>
          </div>
          <div className="space-y-1">
            <Label>Requests per day</Label>
            <Input inputMode="numeric" value={maxPerDay} onChange={(e) => setMaxPerDay(e.target.value)} placeholder="No limit" />
          </div>
          <div className="space-y-1">
            <Label>Recipients per send</Label>
            <Input inputMode="numeric" value={maxRecipients} onChange={(e) => setMaxRecipients(e.target.value)} placeholder="No limit" />
          </div>
          <div className="space-y-1">
            <Label>Approval expires after (hours)</Label>
            <Input inputMode="numeric" value={ttl} onChange={(e) => setTtl(e.target.value)} placeholder="72" />
          </div>
          <div className="flex items-end gap-2">
            <Button
              size="sm"
              disabled={save.isPending}
              onClick={() =>
                save.mutate({
                  teamSlug: props.teamSlug,
                  mode,
                  maxPerDay: num(maxPerDay),
                  maxRecipientsPerAction: num(maxRecipients),
                  approvalTtlHours: num(ttl),
                })
              }
            >
              Save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
