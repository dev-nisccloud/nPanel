/**
 * Stores fix proposals from an audit and records decisions on them. No function here writes to a
 * website; an accepted fix waits for a connector. A fix is marked resolved only when a later audit
 * of the same page no longer reports the finding.
 */
import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "@npanel/db";
import { db } from "@npanel/db";
import { seoFix, seoSuiteRecommendation } from "@npanel/db/schema";
import { recordAutomationEvent, type AutomationActor } from "./automation-events";
import type { BusinessProfileData } from "./business-profile-rules";
import { loadAuditPages } from "./seo-recommendation-refresh";
import {
  buildFixDrafts,
  containsBannedClaim,
  absoluteHttpUrl,
  findingResolved,
  proposalEdit,
  sameSite,
  type SeoFixType,
} from "./seo-fix-rules";
import type { SearchConsolePage } from "./seo-recommendations";

export const SEO_FIX_OPEN_STATUSES = ["needs_input", "proposed", "accepted"] as const;

export class SeoFixError extends Error {
  constructor(
    readonly code: "NOT_FOUND" | "BAD_REQUEST" | "CONFLICT",
    message: string,
  ) {
    super(message);
  }
}

export async function syncSeoFixesForAudit(input: {
  teamId: string;
  projectId: string;
  auditRunId: string;
  profile: BusinessProfileData | null;
  searchConsolePages?: SearchConsolePage[];
  actor: AutomationActor;
}): Promise<{ created: number; resolved: number; superseded: number }> {
  const pages = await loadAuditPages(input.auditRunId);
  const gsc = new Map((input.searchConsolePages ?? []).map((p) => [p.page.replace(/\/$/, ""), p]));
  const drafts = pages.flatMap((page) =>
    buildFixDrafts({ auditRunId: input.auditRunId, page, profile: input.profile, searchConsole: gsc.get(page.url.replace(/\/$/, "")) ?? null, peerPages: pages }),
  );
  const pageByUrl = new Map(pages.map((p) => [p.url, p]));
  const recs = await db
    .select({ id: seoSuiteRecommendation.id, pageUrl: seoSuiteRecommendation.pageUrl })
    .from(seoSuiteRecommendation)
    .where(and(eq(seoSuiteRecommendation.projectId, input.projectId), eq(seoSuiteRecommendation.automationEligibility, "fix_object")));
  const recByPage = new Map(recs.filter((r) => r.pageUrl).map((r) => [r.pageUrl!, r.id]));

  const open = await db
    .select()
    .from(seoFix)
    .where(and(eq(seoFix.projectId, input.projectId), inArray(seoFix.status, [...SEO_FIX_OPEN_STATUSES])));

  let resolved = 0;
  let superseded = 0;
  const now = new Date();
  for (const fix of open) {
    const page = pageByUrl.get(fix.targetUrl);
    if (!page) continue;
    if (findingResolved(fix.fixType as SeoFixType, fix.finding, page, pages)) {
      await db
        .update(seoFix)
        .set({
          status: "resolved",
          resolvedByAuditRunId: input.auditRunId,
          verification: {
            kind: "audit_recheck",
            auditRunId: input.auditRunId,
            observedValue:
              fix.fixType === "page_title" || fix.fixType === "duplicate_title"
                ? page.title
                : fix.fixType === "meta_description" || fix.fixType === "duplicate_description"
                  ? page.description
                  : fix.fixType === "page_h1"
                    ? page.h1
                    : null,
            note: `The audit of ${page.url} no longer reports ${fix.finding}.`,
          },
          updatedAt: now,
        })
        .where(and(eq(seoFix.id, fix.id), inArray(seoFix.status, [...SEO_FIX_OPEN_STATUSES])));
      await recordAutomationEvent({ teamId: fix.teamId, subjectType: "seo_fix", subjectId: fix.id, actor: input.actor, event: "fix_resolved", message: `No longer reported on ${page.url}.`, data: { auditRunId: input.auditRunId } });
      resolved += 1;
      continue;
    }
    const replacement = drafts.find((d) => d.fixType === fix.fixType && d.targetUrl === fix.targetUrl && d.targetRef === fix.targetRef);
    const pageChanged =
      replacement &&
      fix.status !== "accepted" &&
      (replacement.finding !== fix.finding || replacement.currentValue !== fix.currentValue);
    if (pageChanged) {
      await db.update(seoFix).set({ status: "superseded", updatedAt: now }).where(and(eq(seoFix.id, fix.id), inArray(seoFix.status, ["needs_input", "proposed"])));
      await recordAutomationEvent({ teamId: fix.teamId, subjectType: "seo_fix", subjectId: fix.id, actor: input.actor, event: "fix_superseded", message: "The page changed; a new proposal replaces this one.", data: { auditRunId: input.auditRunId } });
      superseded += 1;
    }
  }

  let created = 0;
  for (const d of drafts) {
    const inserted = await db
      .insert(seoFix)
      .values({
        id: randomUUID(),
        teamId: input.teamId,
        projectId: input.projectId,
        fixType: d.fixType,
        targetUrl: d.targetUrl,
        targetRef: d.targetRef,
        sourceAuditRunId: input.auditRunId,
        recommendationId: recByPage.get(d.targetUrl) ?? null,
        finding: d.finding,
        currentValue: d.currentValue,
        proposedValue: d.proposedValue,
        proposalSource: "rule",
        evidence: d.evidence,
        risk: d.risk,
        requiresApproval: true,
        executionEligibility: "no_connector",
        verificationRequirement: d.verificationRequirement,
        status: d.status,
        businessProfileVersion: input.profile?.version ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: seoFix.id });
    created += inserted.length;
  }
  if (created || resolved || superseded) {
    await recordAutomationEvent({
      teamId: input.teamId,
      subjectType: "seo_project",
      subjectId: input.projectId,
      actor: input.actor,
      event: "fixes_prepared",
      message: `${created} new proposed fix${created === 1 ? "" : "es"}, ${resolved} resolved, ${superseded} replaced.`,
      data: { auditRunId: input.auditRunId, created, resolved, superseded },
    });
  }
  return { created, resolved, superseded };
}

async function loadFix(fixId: string) {
  const [fix] = await db.select().from(seoFix).where(eq(seoFix.id, fixId)).limit(1);
  if (!fix) throw new SeoFixError("NOT_FOUND", "Fix not found.");
  return fix;
}

export async function getFixProject(fixId: string): Promise<string> {
  return (await loadFix(fixId)).projectId;
}

/** Accept records agreement to the exact proposed text. It does not change the website. */
export async function decideSeoFix(input: {
  fixId: string;
  decision: "accept" | "reject";
  note?: string | null;
  actor: AutomationActor & { userId: string };
}) {
  const fix = await loadFix(input.fixId);
  if (input.decision === "accept") {
    if (fix.status !== "proposed" || !fix.proposedValue) {
      throw new SeoFixError("BAD_REQUEST", "Only a fix with proposed text can be accepted.");
    }
  } else if (fix.status !== "proposed" && fix.status !== "needs_input" && fix.status !== "accepted") {
    throw new SeoFixError("BAD_REQUEST", "This fix is no longer open.");
  }
  const to = input.decision === "accept" ? "accepted" : "rejected";
  const now = new Date();
  const [row] = await db
    .update(seoFix)
    .set({ status: to, decidedById: input.actor.userId, decidedAt: now, decisionNote: input.note ?? null, updatedAt: now })
    .where(and(eq(seoFix.id, fix.id), eq(seoFix.status, fix.status)))
    .returning();
  if (!row) throw new SeoFixError("CONFLICT", "This fix was changed by someone else. Reload and try again.");
  await recordAutomationEvent({
    teamId: fix.teamId,
    subjectType: "seo_fix",
    subjectId: fix.id,
    actor: input.actor,
    event: input.decision === "accept" ? "fix_accepted" : "fix_rejected",
    message:
      input.decision === "accept"
        ? "Accepted. Nothing was changed on the website: update the page, and the next audit will confirm it."
        : (input.note ?? "Rejected."),
    data: { proposedValue: fix.proposedValue, currentValue: fix.currentValue },
  });
  return row;
}

/** Customer or staff wording replaces the rule's proposal; it must fit the limits and the profile. */
export async function editSeoFixProposal(input: {
  fixId: string;
  proposedValue: string;
  bannedClaims: readonly string[];
  actor: AutomationActor & { userId: string };
}) {
  const fix = await loadFix(input.fixId);
  if (fix.status !== "proposed" && fix.status !== "needs_input") {
    throw new SeoFixError("BAD_REQUEST", "Only an open proposal can be edited.");
  }
  let text = input.proposedValue.replace(/\s+/g, " ").trim();
  const rule = proposalEdit(fix.fixType);
  const max = rule.max;
  if (!text) throw new SeoFixError("BAD_REQUEST", "Enter the text to propose.");
  if (text.length > max) throw new SeoFixError("BAD_REQUEST", `Keep it to ${max} characters or fewer.`);
  if (rule.address) {
    const url = absoluteHttpUrl(text);
    if (!url) throw new SeoFixError("BAD_REQUEST", "Enter a full http or https address.");
    if (rule.sameSite && !sameSite(fix.targetUrl, url)) {
      throw new SeoFixError("BAD_REQUEST", "Use an address on the same site.");
    }
    if (rule.https && !url.startsWith("https:")) {
      throw new SeoFixError("BAD_REQUEST", "Use an https address.");
    }
    text = url;
  }
  const banned = containsBannedClaim(text, input.bannedClaims);
  if (banned) throw new SeoFixError("BAD_REQUEST", `The business profile says never to claim "${banned}".`);
  const now = new Date();
  const [row] = await db
    .update(seoFix)
    .set({ proposedValue: text, proposalSource: input.actor.kind === "staff" ? "staff" : "customer", status: "proposed", updatedAt: now })
    .where(and(eq(seoFix.id, fix.id), eq(seoFix.status, fix.status)))
    .returning();
  if (!row) throw new SeoFixError("CONFLICT", "This fix was changed by someone else. Reload and try again.");
  await recordAutomationEvent({
    teamId: fix.teamId,
    subjectType: "seo_fix",
    subjectId: fix.id,
    actor: input.actor,
    event: "fix_edited",
    message: "Proposed text edited.",
    data: { before: fix.proposedValue, after: text },
  });
  return row;
}
