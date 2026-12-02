"use client";

import * as React from "react";
import { Link } from "react-router";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CrmTabs } from "./agency.crm/_components/crm-tabs";
import { channelTagClass } from "./agency.crm/_components/crm-tags";
import { trpc } from "@/utils/trpc";
import type { RouterOutputs } from "@/utils/trpc";

type View = "needs_reply" | "overdue" | "mine" | "open";
type InboxRow = RouterOutputs["crm"]["dealWorkflow"]["inbox"]["rows"][number];

function formatWaiting(minutes: number | null) {
  if (minutes == null) return null;
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

function formatDue(value: Date | string) {
  return new Date(value).toLocaleString("en-KE", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Nairobi",
  });
}

function formatReceived(value: Date | string) {
  return new Date(value).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  });
}

function ReplyStatus({ row }: { row: InboxRow }) {
  if (!row.needsReply) {
    return <span className="text-xs text-muted-foreground">Replied · {row.stageName}</span>;
  }
  if (row.overdue) {
    return <Badge variant="destructive">Reply overdue</Badge>;
  }
  return (
    <span className="text-xs">
      Reply by <span className="font-medium">{row.replyDueAt ? formatDue(row.replyDueAt) : "soon"}</span>
    </span>
  );
}

function InboxItem({ row }: { row: InboxRow }) {
  const waiting = formatWaiting(row.waitingBusinessMinutes);
  return (
    <li>
      <Link
        to={`/hq/crm/deals/${row.id}`}
        className="flex flex-col gap-2 rounded-md border p-4 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium break-words">{row.contactName || row.name}</span>
            {row.existingCustomer ? (
              <Badge className="border-sky-300 bg-sky-100 text-sky-900 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-200">
                nPanel customer
              </Badge>
            ) : null}
            {row.channel ? <Badge className={channelTagClass(row.channel)}>{row.channel}</Badge> : null}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground break-words">
            {[row.companyName, row.service || row.pipelineName, row.budget].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {row.pipelineName} · {row.stageName} · {row.isMine ? "You" : row.ownerName || "Unassigned"}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-1 sm:items-end">
          <ReplyStatus row={row} />
          <span className="text-xs text-muted-foreground">
            {waiting ? `Waiting ${waiting} of business time` : formatReceived(row.receivedAt)}
          </span>
        </div>
      </Link>
    </li>
  );
}

const EMPTY: Record<View, string> = {
  needs_reply: "Every lead has had a first reply.",
  overdue: "No overdue replies.",
  mine: "No open leads are assigned to you.",
  open: "No open leads.",
};

export default function CrmInboxPage() {
  const [view, setView] = React.useState<View>("needs_reply");
  const inbox = trpc.crm.dealWorkflow.inbox.useQuery({ view }, { refetchOnWindowFocus: true });
  const counts = inbox.data?.counts;
  const rows = inbox.data?.rows ?? [];

  const tabs: Array<{ id: View; label: string; total: number | undefined }> = [
    { id: "needs_reply", label: "Needs reply", total: counts?.needsReply },
    { id: "overdue", label: "Overdue", total: counts?.overdue },
    { id: "mine", label: "Mine", total: counts?.mine },
    { id: "open", label: "All open", total: counts?.open },
  ];

  return (
    <div className="@container/main flex flex-col gap-4 px-4 py-4 md:gap-6 md:px-6 md:py-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <CrmTabs />
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-base font-semibold tracking-tight">Lead inbox</h1>
            <p className="max-w-2xl text-xs text-muted-foreground">
              Website enquiries across every service pipeline. A first reply is due within the pipeline's
              reply time, counted in business hours (Monday to Friday 8:00–17:00, Saturday 9:00–13:30,
              Nairobi time). Moving a lead past its first stage, or marking it replied, clears it from Needs
              reply.
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            title="Refresh"
            aria-label="Refresh"
            disabled={inbox.isFetching}
            onClick={() => void inbox.refetch()}
          >
            <RefreshCw className={`h-4 w-4 ${inbox.isFetching ? "motion-safe:animate-spin" : ""}`} />
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Inbox views">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              role="tab"
              aria-selected={view === tab.id}
              size="sm"
              variant={view === tab.id ? "default" : "outline"}
              onClick={() => setView(tab.id)}
            >
              {tab.label}
              {tab.total !== undefined ? ` (${tab.total})` : ""}
            </Button>
          ))}
        </div>

        <div className="mt-4">
          {inbox.isLoading ? (
            <p className="text-xs text-muted-foreground">Loading…</p>
          ) : inbox.isError ? (
            <p className="text-xs text-destructive">{inbox.error.message || "Could not load the inbox."}</p>
          ) : rows.length === 0 ? (
            <p className="rounded-md border border-dashed p-6 text-center text-xs text-muted-foreground">
              {EMPTY[view]}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {rows.map((row) => (
                <InboxItem key={row.id} row={row} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
