/**
 * Runs a project's enabled alert rules against stored checks and stores the new events.
 * Called after a rank check, an audit, an AI visibility check or a backlink summary. A second run
 * on the same numbers stores nothing.
 */
import { randomUUID } from "node:crypto";
import { and, desc, eq, sql } from "@npanel/db";
import { db } from "@npanel/db";
import {
  notification,
  seoSuiteAiMentionSnapshot,
  seoSuiteAlertEvent,
  seoSuiteAlertRule,
  seoSuiteAuditRun,
  seoSuiteBacklinkSnapshot,
  seoSuiteProject,
  team,
  teamMember,
} from "@npanel/db/schema";
import { evaluateAlertRules, referringDomainCount, type AlertDraft, type AlertFacts, type RankPoint } from "./seo-alert-rules";
import { countMentions } from "./seo-suite-jobs";

type Seen = { ruleId: string; subject: string; signature: string };

async function rankPoints(projectId: string): Promise<RankPoint[]> {
  const res = await db.execute<{ keywordId: string; keyword: string; rank: number | null; n: number }>(sql`
    select keyword_id as "keywordId", keyword, rank_absolute as rank, n
    from (
      select r.rank_keyword_id as keyword_id, k.keyword, r.rank_absolute,
             row_number() over (partition by r.rank_keyword_id order by r.checked_at desc) as n
      from seo_suite_rank_result r
      join seo_suite_rank_keyword k on k._id = r.rank_keyword_id
      where r.project_id = ${projectId}
    ) s
    where n <= 2
  `);
  const rows = (res as unknown as { rows: Array<{ keywordId: string; keyword: string; rank: number | null; n: number }> }).rows;
  const byKeyword = new Map<string, RankPoint>();
  for (const row of rows) {
    const point = byKeyword.get(row.keywordId) ?? { keywordId: row.keywordId, keyword: row.keyword, latest: null, previous: null };
    const rank = asNumber(row.rank);
    if (Number(row.n) === 1) point.latest = rank;
    else point.previous = rank;
    byKeyword.set(row.keywordId, point);
  }
  return [...byKeyword.values()];
}

function asNumber(value: number | string | null): number | null {
  if (value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

async function loadFacts(projectId: string): Promise<AlertFacts> {
  const [ranks, audits, backlinks, mentions] = await Promise.all([
    rankPoints(projectId),
    db
      .select({ score: seoSuiteAuditRun.score })
      .from(seoSuiteAuditRun)
      .where(and(eq(seoSuiteAuditRun.projectId, projectId), eq(seoSuiteAuditRun.status, "completed")))
      .orderBy(desc(seoSuiteAuditRun.completedAt))
      .limit(2),
    db
      .select({ summary: seoSuiteBacklinkSnapshot.summary })
      .from(seoSuiteBacklinkSnapshot)
      .where(eq(seoSuiteBacklinkSnapshot.projectId, projectId))
      .orderBy(desc(seoSuiteBacklinkSnapshot.capturedAt))
      .limit(2),
    db
      .select({ payload: seoSuiteAiMentionSnapshot.payload })
      .from(seoSuiteAiMentionSnapshot)
      .where(eq(seoSuiteAiMentionSnapshot.projectId, projectId))
      .orderBy(desc(seoSuiteAiMentionSnapshot.capturedAt))
      .limit(2),
  ]);
  return {
    ranks,
    audit: audits.length ? { latest: audits[0]?.score ?? null, previous: audits[1]?.score ?? null } : null,
    backlinks: backlinks.length
      ? { latest: referringDomainCount(backlinks[0]?.summary), previous: backlinks[1] ? referringDomainCount(backlinks[1].summary) : null }
      : null,
    mentions: mentions.length
      ? { latest: countMentions(mentions[0]?.payload), previous: mentions[1] ? countMentions(mentions[1].payload) : null }
      : null,
  };
}

async function alreadySeen(projectId: string): Promise<Map<string, string>> {
  const res = await db.execute<Seen>(sql`
    select distinct on (rule_id, payload->>'subject')
      rule_id as "ruleId",
      payload->>'subject' as subject,
      payload->>'signature' as signature
    from seo_suite_alert_event
    where project_id = ${projectId}
      and rule_id is not null
      and payload->>'subject' is not null
    order by rule_id, payload->>'subject', created_at desc
  `);
  const rows = (res as unknown as { rows: Seen[] }).rows;
  return new Map(rows.map((row) => [`${row.ruleId}:${row.subject}`, row.signature]));
}

async function notifyOwners(teamId: string, slug: string | null, projectId: string, drafts: AlertDraft[]) {
  const owners = await db
    .select({ userId: teamMember.userId })
    .from(teamMember)
    .where(and(eq(teamMember.teamId, teamId), eq(teamMember.role, "OWNER")));
  const now = new Date();
  const title = drafts.length === 1 ? drafts[0]!.title : `${drafts.length} SEO alerts`;
  const message = drafts.length === 1 ? drafts[0]!.message : `${drafts.slice(0, 5).map((d) => d.title).join(". ")}.`;
  const link = `${slug ? `/${slug}/seo-suite/${projectId}` : `/seo-suite/${projectId}`}?tab=reports`;
  for (const owner of owners) {
    await db.insert(notification).values({
      id: randomUUID(),
      userId: owner.userId,
      teamId,
      type: "SEO",
      priority: drafts.some((d) => d.severity === "critical") ? "HIGH" : "NORMAL",
      title,
      message,
      link,
      metadata: { projectId, alerts: drafts.length },
      seen: false,
      createdAt: now,
      updatedAt: now,
    });
  }
}

/** Stores events for rules that newly match, and tells the team owners. Returns how many events were stored. */
export async function evaluateProjectAlerts(projectId: string): Promise<{ created: number }> {
  const [project] = await db
    .select({ id: seoSuiteProject.id, teamId: seoSuiteProject.teamId, slug: team.slug })
    .from(seoSuiteProject)
    .leftJoin(team, eq(team.id, seoSuiteProject.teamId))
    .where(eq(seoSuiteProject.id, projectId))
    .limit(1);
  if (!project) return { created: 0 };

  const rules = await db.query.seoSuiteAlertRule.findMany({
    where: and(eq(seoSuiteAlertRule.projectId, projectId), eq(seoSuiteAlertRule.enabled, true)),
  });
  if (!rules.length) return { created: 0 };

  const [facts, seen] = await Promise.all([loadFacts(projectId), alreadySeen(projectId)]);
  const fresh = evaluateAlertRules(rules, facts).filter((draft) => seen.get(`${draft.ruleId}:${draft.subject}`) !== draft.signature);
  if (!fresh.length) return { created: 0 };

  const now = new Date();
  await db.insert(seoSuiteAlertEvent).values(
    fresh.map((draft) => ({
      id: randomUUID(),
      projectId,
      ruleId: draft.ruleId,
      title: draft.title,
      message: draft.message,
      severity: draft.severity,
      payload: { subject: draft.subject, signature: draft.signature },
      createdAt: now,
    })),
  );
  if (project.teamId) {
    await notifyOwners(project.teamId, project.slug, projectId, fresh).catch((err) => console.error("[seo-alert] notification failed", err));
  }
  return { created: fresh.length };
}
