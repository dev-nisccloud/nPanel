import { randomUUID } from "node:crypto";
import { and, db, eq, inArray, or, isNull } from "@npanel/db";
import { notification, user } from "@npanel/db/schema";

import { loadAgencyAccess } from "./agency-permissions/assert";
import { agencyAccessSatisfies } from "./agency-permissions/catalog";
import { sendEmail } from "./email";
import { renderNewLeadEmail } from "./email-templates";
import { AGENCY_USER_ROLES } from "./team-permissions/assert";

export type LeadNotice = {
  kind: "new" | "held";
  leadName: string;
  company?: string | null;
  service: string;
  budget?: string | null;
  form: "contact" | "chat";
  existingCustomer?: boolean;
  /** Path inside nPanel, e.g. /hq/crm/inbox?lead=... */
  link: string;
};

async function crmStaff() {
  const staff = await db
    .select({ id: user.id, email: user.email, emailVerified: user.emailVerified })
    .from(user)
    .where(
      and(
        inArray(user.role, [...AGENCY_USER_ROLES]),
        or(isNull(user.banned), eq(user.banned, false)),
      ),
    );

  const allowed: typeof staff = [];
  for (const member of staff) {
    const access = await loadAgencyAccess(member.id).catch(() => null);
    if (access && agencyAccessSatisfies(access.permissions["crm.contacts"], "read")) {
      allowed.push(member);
    }
  }
  return allowed;
}

function appUrl(path: string) {
  const base = (process.env.VITE_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  return `${base}${path}`;
}

/**
 * Tell CRM staff about a website lead: a bell notification for everyone with CRM contacts access,
 * plus an email for leads that went straight into the pipeline. Held leads only get the bell.
 * Never throws; a failed notification must not fail the visitor's submission.
 */
export async function notifyStaffOfLead(notice: LeadNotice): Promise<void> {
  try {
    const staff = await crmStaff();
    if (staff.length === 0) return;

    const formLabel = notice.form === "chat" ? "Website chat" : "Website contact form";
    const title =
      notice.kind === "held" ? "Lead held for review" : `New lead: ${notice.leadName}`;
    const message =
      notice.kind === "held"
        ? `${notice.leadName} (${notice.service}) looked suspicious and is waiting in Lead review.`
        : [
            notice.service,
            notice.company ? `for ${notice.company}` : null,
            notice.budget ? `· ${notice.budget}` : null,
            notice.existingCustomer ? "· existing customer" : null,
          ]
            .filter(Boolean)
            .join(" ");

    const now = new Date();
    await db.insert(notification).values(
      staff.map((member) => ({
        createdAt: now,
        updatedAt: now,
        id: randomUUID(),
        userId: member.id,
        teamId: null,
        type: "CRM",
        priority: notice.kind === "held" ? "LOW" : "HIGH",
        title,
        message,
        link: notice.link,
        metadata: { source: "website_lead", kind: notice.kind, form: notice.form },
      })),
    );

    if (notice.kind !== "new") return;

    const html = await renderNewLeadEmail({
      leadName: notice.leadName,
      company: notice.company ?? undefined,
      service: notice.service,
      budget: notice.budget ?? undefined,
      form: formLabel,
      existingCustomer: Boolean(notice.existingCustomer),
      leadLink: appUrl(notice.link),
    });
    const subject = `New lead: ${notice.leadName} (${notice.service})`;
    await Promise.allSettled(
      staff
        .filter((member) => member.email && member.emailVerified)
        .map((member) => sendEmail({ to: member.email, subject, html, maxRetries: 2 })),
    );
  } catch (error) {
    console.error("[lead-notifications] failed", error);
  }
}
