"use client";

import * as React from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Check, Mail, Phone } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { formatCrmMoney } from "./agency.crm/_components/crm-detail";
import { DealAssistCard } from "./agency.crm/_components/deals/deal-assist-card";
import { DealNpanelCard } from "./agency.crm/_components/deals/deal-npanel-card";
import { CrmTabs } from "./agency.crm/_components/crm-tabs";
import { channelTagClass } from "./agency.crm/_components/crm-tags";

function formatWhen(value: Date | string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  });
}

export default function DealWorkspacePage() {
  const { id = "" } = useParams<{ id: string }>();
  const utils = trpc.useUtils();
  const detail = trpc.crm.dealWorkflow.detail.useQuery({ id }, { enabled: Boolean(id) });
  const staff = trpc.crm.dealWorkflow.staff.useQuery();
  const [note, setNote] = React.useState("");

  const refresh = async () => {
    await Promise.all([
      utils.crm.dealWorkflow.detail.invalidate({ id }),
      utils.crm.dealWorkflow.npanelStatus.invalidate({ id }),
      utils.crm.dealWorkflow.inbox.invalidate(),
    ]);
  };

  const moveStage = trpc.crm.deals.update.useMutation({
    onSuccess: () => void refresh(),
    onError: (error) => toast.error(error.message || "Could not move this deal."),
  });
  const reassign = trpc.crm.dealWorkflow.reassign.useMutation({
    onSuccess: () => {
      toast.success("Owner changed. Open tasks moved with the deal.");
      void refresh();
    },
    onError: (error) => toast.error(error.message || "Could not change the owner."),
  });
  const markReplied = trpc.crm.dealWorkflow.markReplied.useMutation({
    onSuccess: () => void refresh(),
    onError: (error) => toast.error(error.message || "Could not update the reply task."),
  });
  const addNote = trpc.crm.notes.create.useMutation({
    onSuccess: () => {
      setNote("");
      void refresh();
    },
    onError: (error) => toast.error(error.message || "Could not save the note."),
  });

  if (detail.isLoading) {
    return <p className="px-4 py-6 text-xs text-muted-foreground md:px-6 lg:px-8">Loading…</p>;
  }
  if (detail.isError || !detail.data) {
    return (
      <div className="px-4 py-6 md:px-6 lg:px-8">
        <p className="text-xs text-destructive">{detail.error?.message || "This deal could not be found."}</p>
        <Button asChild variant="outline" size="sm" className="mt-3">
          <Link to="/hq/crm/inbox">Back to the inbox</Link>
        </Button>
      </div>
    );
  }

  const deal = detail.data;
  const openReply = deal.tasks.find(
    (task) => task.kind === "first_reply" && (task.status === "todo" || task.status === "in_progress"),
  );
  const replyOverdue = Boolean(openReply?.dueDate && new Date(openReply.dueDate) < new Date());

  return (
    <div className="@container/main flex flex-col gap-4 px-4 py-4 md:gap-6 md:px-6 md:py-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <CrmTabs />
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit text-muted-foreground">
          <Link to="/hq/crm/inbox">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Lead inbox
          </Link>
        </Button>

        <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-base font-semibold tracking-tight break-words">{deal.name}</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              {deal.pipeline.name} · received {formatWhen(deal.createdAt)}
              {deal.amount ? ` · ${formatCrmMoney(deal.amount, deal.currency)} estimated` : ""}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {deal.isClosed ? (
                <Badge variant={deal.isWon ? "default" : "secondary"}>{deal.isWon ? "Won" : "Lost"}</Badge>
              ) : null}
              {openReply ? (
                <Badge variant={replyOverdue ? "destructive" : "outline"}>
                  {replyOverdue ? "Reply overdue" : `Reply by ${formatWhen(openReply.dueDate)}`}
                </Badge>
              ) : null}
              {deal.npanelTeam ? <Badge variant="secondary">nPanel customer</Badge> : null}
              {deal.attribution?.channel ? <Badge className={channelTagClass(deal.attribution.channel)}>{deal.attribution.channel}</Badge> : null}
            </div>
            {deal.attribution && (deal.attribution.campaign || deal.attribution.source || deal.attribution.term) ? (
              <p className="mt-2 text-xs text-muted-foreground">
                {[
                  deal.attribution.campaign ? `Campaign: ${deal.attribution.campaign}` : null,
                  deal.attribution.source ? `Source: ${deal.attribution.source}` : null,
                  deal.attribution.term ? `Keyword: ${deal.attribution.term}` : null,
                  deal.attribution.firstChannel && deal.attribution.firstChannel !== deal.attribution.channel
                    ? `First visit: ${deal.attribution.firstChannel}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">Stage</span>
              <Select
                value={deal.stageId}
                disabled={moveStage.isPending}
                onValueChange={(stageId) => moveStage.mutate({ id: deal.id, stageId })}
              >
                <SelectTrigger className="w-full sm:w-48" aria-label="Stage">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {deal.pipeline.stages.map((stage) => (
                    <SelectItem key={stage.id} value={stage.id}>
                      {stage.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">Owner</span>
              <Select
                value={deal.owner?.id}
                disabled={reassign.isPending || !staff.data}
                onValueChange={(ownerId) => reassign.mutate({ id: deal.id, ownerId })}
              >
                <SelectTrigger className="w-full sm:w-48" aria-label="Owner">
                  <SelectValue placeholder={deal.owner?.name ?? "Unassigned"} />
                </SelectTrigger>
                <SelectContent>
                  {(staff.data ?? []).map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name || member.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            {openReply ? (
              <Button
                size="sm"
                variant="outline"
                disabled={markReplied.isPending}
                onClick={() => markReplied.mutate({ id: deal.id })}
              >
                <Check className="mr-2 h-4 w-4" />
                Mark replied
              </Button>
            ) : null}
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Enquiry</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-xs">
                <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Service</dt>
                    <dd className="break-words">{deal.service || deal.pipeline.name}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Budget</dt>
                    <dd className="break-words">{deal.budget || "Not given"}</dd>
                  </div>
                  {deal.plan ? (
                    <div>
                      <dt className="text-muted-foreground">Plan</dt>
                      <dd className="break-words">{deal.plan}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-muted-foreground">Source</dt>
                    <dd>{deal.form === "chat" ? "Website chat" : deal.form ? "Website form" : "Added in nPanel"}</dd>
                  </div>
                </dl>
                {/* Plain text: website messages are untrusted, so links in them are not clickable. */}
                {deal.message || deal.description ? (
                  <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded bg-muted/50 p-3 font-sans">
                    {deal.message || deal.description}
                  </pre>
                ) : null}
              </CardContent>
            </Card>

            <DealAssistCard dealId={deal.id} assist={deal.assist} />

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Tasks</CardTitle>
              </CardHeader>
              <CardContent className="text-xs">
                {deal.tasks.length === 0 ? (
                  <p className="text-muted-foreground">No tasks.</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {deal.tasks.map((task) => {
                      const done = task.status === "completed" || task.status === "cancelled";
                      const late = !done && task.dueDate && new Date(task.dueDate) < new Date();
                      return (
                        <li key={task.id} className="flex flex-wrap justify-between gap-x-3">
                          <span className={done ? "text-muted-foreground line-through" : ""}>{task.title}</span>
                          <span className={late ? "text-destructive" : "text-muted-foreground"}>
                            {done
                              ? `Done ${formatWhen(task.completedAt)}`
                              : `${task.assignedToName ?? "Unassigned"} · due ${formatWhen(task.dueDate)}`}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Notes</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-xs">
                <form
                  className="flex flex-col gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const content = note.trim();
                    if (!content) return;
                    addNote.mutate({
                      content,
                      dealId: deal.id,
                      contactId: deal.contact?.id ?? null,
                      companyId: deal.company?.id ?? null,
                      isPinned: false,
                    });
                  }}
                >
                  <Textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Call notes, what was agreed, next step…"
                    aria-label="New note"
                    rows={3}
                  />
                  <Button type="submit" size="sm" className="self-end" disabled={addNote.isPending || !note.trim()}>
                    Add note
                  </Button>
                </form>
                {deal.notes.map((item) => (
                  <article key={item.id} className="rounded border p-3">
                    <p className="text-muted-foreground">
                      {item.authorName ?? "Staff"} · {formatWhen(item.createdAt)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words">{item.content}</p>
                  </article>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Contact</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs">
                {deal.contact ? (
                  <>
                    <Link
                      to={`/hq/crm/contacts/${deal.contact.id}`}
                      className="font-medium underline-offset-2 hover:underline"
                    >
                      {deal.contact.fullName}
                    </Link>
                    {deal.company ? <span className="text-muted-foreground">{deal.company.name}</span> : null}
                    {deal.contact.email ? (
                      <a href={`mailto:${deal.contact.email}`} className="flex items-center gap-2 break-all hover:underline">
                        <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        {deal.contact.email}
                      </a>
                    ) : null}
                    {deal.contact.phone ? (
                      <a href={`tel:${deal.contact.phone}`} className="flex items-center gap-2 hover:underline">
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        {deal.contact.phone}
                      </a>
                    ) : null}
                  </>
                ) : (
                  <p className="text-muted-foreground">No contact on this deal.</p>
                )}
              </CardContent>
            </Card>

            <DealNpanelCard
              dealId={deal.id}
              isWon={deal.isClosed && deal.isWon}
              contact={deal.contact}
              companyName={deal.company?.name ?? null}
              dealName={deal.name}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
