"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { trpc } from "@/utils/trpc";
import { CrmTabs } from "./agency.crm/_components/crm-tabs";
import { channelTagClass } from "./agency.crm/_components/crm-tags";
import type { RouterOutputs } from "@/utils/trpc";

type Queue = "Needs review" | "Spam";
type HeldLead = RouterOutputs["crm"]["leadReview"]["list"][number];

function formatWhen(value: Date | string) {
  return new Date(value).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" });
}

function LeadCard({
  lead,
  queue,
  busy,
  onApprove,
  onSpam,
}: {
  lead: HeldLead;
  queue: Queue;
  busy: boolean;
  onApprove: () => void;
  onSpam: () => void;
}) {
  return (
    <article className="rounded-md border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-medium break-words">{lead.fullName}</h2>
          <p className="text-xs text-muted-foreground break-all">
            {lead.email}
            {lead.phone ? ` · ${lead.phone}` : ""}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatWhen(lead.receivedAt)}
            {lead.repeatSubmissions > 0 ? ` · sent ${lead.repeatSubmissions + 1} times` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {lead.channel ? <Badge className={channelTagClass(lead.channel)}>{lead.channel}</Badge> : null}
          <Badge variant={lead.score >= 80 ? "destructive" : "secondary"}>Risk score {lead.score}</Badge>
        </div>
      </div>

      {lead.reasons.length > 0 ? (
        <ul className="mt-3 list-disc space-y-0.5 pl-5 text-xs">
          {lead.reasons.map((reason) => (
            <li key={reason.code}>{reason.label}</li>
          ))}
        </ul>
      ) : null}

      <dl className="mt-3 grid gap-x-6 gap-y-1 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Company</dt>
          <dd className="break-words">{lead.company || "Not given"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Service</dt>
          <dd className="break-words">{lead.service || "Not given"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Budget</dt>
          <dd className="break-words">{lead.budget || "Not given"}</dd>
        </div>
      </dl>

      {/* Plain text on purpose: a link in a held message is never clickable. */}
      {lead.message ? (
        <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded bg-muted/50 p-3 font-sans text-xs">
          {lead.message}
        </pre>
      ) : null}

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {queue === "Needs review" ? (
          <Button size="sm" variant="outline" disabled={busy} onClick={onSpam}>
            Mark as spam
          </Button>
        ) : null}
        <Button size="sm" disabled={busy || !lead.canApprove} onClick={onApprove}>
          {queue === "Spam" ? "Not spam, add to pipeline" : "Approve and add to pipeline"}
        </Button>
      </div>
    </article>
  );
}

export default function LeadReviewPage() {
  const utils = trpc.useUtils();
  const [queue, setQueue] = React.useState<Queue>("Needs review");
  const counts = trpc.crm.leadReview.counts.useQuery();
  const list = trpc.crm.leadReview.list.useQuery({ status: queue });

  const refresh = async () => {
    await Promise.all([utils.crm.leadReview.list.invalidate(), utils.crm.leadReview.counts.invalidate()]);
  };
  const approve = trpc.crm.leadReview.approve.useMutation({
    onSuccess: async () => {
      toast.success("Lead added to its service pipeline and the inbox.");
      await refresh();
    },
    onError: (err) => toast.error(err.message || "Could not approve this lead."),
  });
  const markSpam = trpc.crm.leadReview.markSpam.useMutation({
    onSuccess: async () => {
      toast.success("Marked as spam. Later leads from this sender and domain will score higher.");
      await refresh();
    },
    onError: (err) => toast.error(err.message || "Could not update this lead."),
  });
  const busy = approve.isPending || markSpam.isPending;
  const rows = list.data ?? [];

  const tabs: Array<{ id: Queue; label: string; total: number }> = [
    { id: "Needs review", label: "Needs review", total: counts.data?.review ?? 0 },
    { id: "Spam", label: "Spam", total: counts.data?.spam ?? 0 },
  ];

  return (
    <div className="@container/main flex flex-col gap-4 px-4 py-4 md:gap-6 md:px-6 md:py-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <CrmTabs />
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-base font-semibold tracking-tight">Lead review</h1>
            <p className="max-w-2xl text-xs text-muted-foreground">
              Website enquiries that look unusual are held here instead of the sales pipeline. Nothing is
              deleted, and nobody is emailed. Approve a genuine lead to add it to its service pipeline and
              the lead inbox, or mark it as spam. Do not click links or open attachments in held messages.
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            title="Refresh"
            disabled={list.isFetching}
            onClick={() => void refresh()}
          >
            <RefreshCw className={`h-4 w-4 ${list.isFetching ? "animate-spin" : ""}`} />
          </Button>
        </div>

        <div className="mt-6 flex gap-2" role="tablist" aria-label="Lead review queues">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              role="tab"
              aria-selected={queue === tab.id}
              size="sm"
              variant={queue === tab.id ? "default" : "outline"}
              onClick={() => setQueue(tab.id)}
            >
              {tab.label} ({tab.total})
            </Button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {list.isLoading ? (
            <p className="text-xs text-muted-foreground">Loading…</p>
          ) : list.isError ? (
            <p className="text-xs text-destructive">
              {list.error.message || "Could not load the review queue."}
            </p>
          ) : rows.length === 0 ? (
            <p className="rounded-md border border-dashed p-6 text-center text-xs text-muted-foreground">
              {queue === "Needs review" ? "Nothing waiting for review." : "No leads marked as spam."}
            </p>
          ) : (
            rows.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                queue={queue}
                busy={busy}
                onApprove={() => approve.mutate({ contactId: lead.id })}
                onSpam={() => markSpam.mutate({ contactId: lead.id })}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
