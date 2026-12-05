"use client";

import * as React from "react";
import { Link, useNavigate } from "react-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/sonner";
import { trpc } from "@/utils/trpc";
import { CreateClientSheet } from "@/routes/agency.clients/_components/create-client-sheet";
import { formatCrmDate, formatCrmMoney } from "../crm-detail";

function humanize(value: string | null | undefined) {
  if (!value) return null;
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function invoiceLabel(row: {
  status: string;
  amountPaid: string | null;
  amount: string | null;
  currency: string;
}) {
  if (row.status === "PAID") return { text: "Paid", tone: "success" as const };
  if (row.status === "PARTIALLY_PAID") {
    return {
      text: `Part paid: ${formatCrmMoney(row.amountPaid, row.currency)} of ${formatCrmMoney(row.amount, row.currency)}`,
      tone: "warning" as const,
    };
  }
  if (row.status === "OVERDUE") return { text: "Overdue", tone: "danger" as const };
  if (row.status === "DRAFT") return { text: "Draft, not sent", tone: "muted" as const };
  if (row.status === "VOID" || row.status === "CANCELLED") return { text: humanize(row.status)!, tone: "muted" as const };
  return { text: "Unpaid", tone: "warning" as const };
}

const TONE: Record<"success" | "warning" | "danger" | "muted", string> = {
  success: "text-emerald-700 dark:text-emerald-400",
  warning: "text-amber-700 dark:text-amber-400",
  danger: "text-destructive",
  muted: "text-muted-foreground",
};

function serviceState(sub: { status: string; progressStatus: string | null; progressPercent: number | null }) {
  const status = humanize(sub.status) ?? "Unknown";
  const delivery =
    sub.progressStatus && sub.progressStatus !== "NOT_STARTED"
      ? `${humanize(sub.progressStatus)}${typeof sub.progressPercent === "number" ? ` (${sub.progressPercent}%)` : ""}`
      : sub.progressStatus === "NOT_STARTED"
        ? "Delivery not started"
        : null;
  return delivery ? `${status} · ${delivery}` : status;
}

export function DealNpanelCard({
  dealId,
  isWon,
  contact,
  companyName,
  dealName,
}: {
  dealId: string;
  isWon: boolean;
  contact: { fullName: string; email: string | null; phone: string | null } | null;
  companyName: string | null;
  dealName: string;
}) {
  const navigate = useNavigate();
  const utils = trpc.useUtils();
  const [setupOpen, setSetupOpen] = React.useState(false);
  const status = trpc.crm.dealWorkflow.npanelStatus.useQuery({ id: dealId });

  const linkTeam = trpc.crm.dealWorkflow.linkTeam.useMutation({
    onSuccess: async () => {
      await Promise.all([
        utils.crm.dealWorkflow.npanelStatus.invalidate({ id: dealId }),
        utils.crm.dealWorkflow.detail.invalidate({ id: dealId }),
        utils.crm.dealWorkflow.inbox.invalidate(),
      ]);
    },
    onError: (error) => toast.error(error.message || "Could not link the organisation."),
  });

  const initialValues = React.useMemo(() => {
    const [firstName, ...rest] = (contact?.fullName ?? "").split(/\s+/).filter(Boolean);
    return {
      name: contact?.fullName ?? "",
      email: contact?.email ?? "",
      firstName: firstName ?? "",
      lastName: rest.join(" "),
      phone: contact?.phone ?? "",
      howDidYouFindUs: "Website",
      adminNotes: `Created from CRM deal: ${dealName}`,
      createOrganizationEnabled: true,
      createOrganizationName: companyName || contact?.fullName || "",
    };
  }, [contact, companyName, dealName]);

  const data = status.data;
  const team = data?.linkedTeam ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">In nPanel</CardTitle>
        <CardDescription className="text-xs">
          Live payment and delivery status for this customer's organisation.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-xs">
        {status.isLoading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : status.isError ? (
          <p className="text-destructive">{status.error.message || "Could not load nPanel status."}</p>
        ) : !team || !data ? (
          <div className="flex flex-col gap-3">
            {data?.suggestedTeam ? (
              <>
                <p>
                  This email belongs to an nPanel customer in <strong>{data.suggestedTeam.name}</strong>.
                </p>
                <Button
                  size="sm"
                  disabled={linkTeam.isPending}
                  onClick={() => linkTeam.mutate({ id: dealId, teamId: data.suggestedTeam!.id })}
                >
                  Link to {data.suggestedTeam.name}
                </Button>
              </>
            ) : (
              <>
                <p className="text-muted-foreground">
                  {isWon
                    ? "This deal is won. Create the customer's nPanel account and organisation, then add their subscription."
                    : "Not an nPanel customer yet. Set them up once the deal is won."}
                </p>
                <Button
                  size="sm"
                  variant={isWon ? "default" : "outline"}
                  disabled={!contact?.email}
                  onClick={() => setSetupOpen(true)}
                >
                  Set up in nPanel
                </Button>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link to={`/hq/subscriptions/organizations/${team.id}`} className="font-medium underline-offset-2 hover:underline">
                {team.name}
              </Link>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={isWon && data.subscriptions.length === 0 ? "default" : "outline"}
                  onClick={() => navigate(`/hq/subscriptions/organizations/${team.id}?create=1`)}
                >
                  Create subscription
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={linkTeam.isPending}
                  onClick={() => linkTeam.mutate({ id: dealId, teamId: null })}
                >
                  Unlink
                </Button>
              </div>
            </div>

            <section>
              <h3 className="mb-1 font-medium">Services</h3>
              {data.subscriptions.length === 0 ? (
                <p className="text-muted-foreground">No subscriptions yet.</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {data.subscriptions.map((sub) => (
                    <li key={sub.id} className="flex flex-wrap justify-between gap-x-3">
                      <Link
                        to={`/hq/subscriptions/organizations/${team.id}?subscriptionId=${sub.id}`}
                        className="min-w-0 break-words underline-offset-2 hover:underline"
                      >
                        {sub.name}
                        {sub.domain ? ` · ${sub.domain}` : ""}
                      </Link>
                      <span className="text-muted-foreground">{serviceState(sub)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h3 className="mb-1 font-medium">Invoices</h3>
              {data.invoices.length === 0 ? (
                <p className="text-muted-foreground">No invoices yet.</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {data.invoices.map((row) => {
                    const label = invoiceLabel(row);
                    return (
                      <li key={row.id} className="flex flex-wrap justify-between gap-x-3">
                        <span>
                          {row.invoiceNumber || "Invoice"} · {formatCrmMoney(row.amount, row.currency)}
                        </span>
                        <span className={TONE[label.tone]}>
                          {label.text}
                          {row.paidAt ? ` · ${formatCrmDate(row.paidAt)}` : ""}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </>
        )}

        {data && data.quotations.length > 0 ? (
          <section>
            <h3 className="mb-1 font-medium">Quotations</h3>
            <ul className="flex flex-col gap-1.5">
              {data.quotations.map((row) => (
                <li key={row.id} className="flex flex-wrap justify-between gap-x-3">
                  <span>
                    {row.quotationNumber || "Quotation"} · {formatCrmMoney(row.amount, row.currency)}
                  </span>
                  <Badge variant="outline">{humanize(row.status)}</Badge>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </CardContent>

      <CreateClientSheet
        open={setupOpen}
        onOpenChange={setSetupOpen}
        initialValues={initialValues}
        onSuccess={({ createdOrganization }) => {
          if (createdOrganization) {
            linkTeam.mutate({ id: dealId, teamId: createdOrganization.id });
            toast.success(`Linked this deal to ${createdOrganization.name}.`);
          } else {
            void status.refetch();
          }
        }}
      />
    </Card>
  );
}
