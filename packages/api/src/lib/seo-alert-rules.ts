/**
 * Decides which stored alert rules should fire, from data already collected. It does not call a
 * vendor. A rule fires on a change (a drop, a fall under the line, a first empty result), so a
 * later check with the same numbers produces nothing.
 *
 * Defaults, used when a rule has no config: a keyword falls 5 or more places, referring domains
 * fall at all, an audit score falls by 10 or more or goes under 50, AI mentions fall at all.
 */

export type AlertRuleInput = {
  id: string;
  name: string;
  ruleType: string;
  enabled: boolean;
  config: unknown;
};

export type RankPoint = {
  keywordId: string;
  keyword: string;
  /** Latest position. Null means the keyword was checked and was not in the results. */
  latest: number | null;
  previous: number | null;
};

export type CountPoint = { latest: number | null; previous: number | null };

export type AlertFacts = {
  ranks: RankPoint[];
  audit: CountPoint | null;
  /** Referring domains from the two latest backlink summaries. */
  backlinks: CountPoint | null;
  /** Mention counts from the two latest AI visibility snapshots. Null latest means the payload was not readable. */
  mentions: CountPoint | null;
};

export type AlertDraft = {
  ruleId: string;
  /** Stable per subject, so a repeat of the same change is not stored again. */
  subject: string;
  /** The change itself. A recovery followed by the same fall has a different signature. */
  signature: string;
  title: string;
  message: string;
  severity: "warning" | "critical";
};

const DEFAULTS = { rankPositions: 5, backlinkDomains: 1, auditBelow: 50, auditDrop: 10, mentionDrop: 1 };

function configOf(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function positiveInt(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
}

/** Referring domains in a stored backlink summary. Null when the summary has no such number. */
export function referringDomainCount(summary: unknown): number | null {
  const root = summary && typeof summary === "object" ? (summary as Record<string, unknown>) : null;
  if (!root) return null;
  const items = Array.isArray(root.items) ? root.items : null;
  const item = items?.[0] && typeof items[0] === "object" ? (items[0] as Record<string, unknown>) : root;
  const n = item.referring_domains;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

function rankDraft(rule: AlertRuleInput, point: RankPoint): AlertDraft | null {
  if (point.previous == null) return null;
  const positions = positiveInt(configOf(rule.config).positions, DEFAULTS.rankPositions);
  const gone = point.latest == null;
  const fell = point.latest != null && point.latest - point.previous >= positions;
  if (!gone && !fell) return null;
  const name = point.keyword.trim() || "A tracked keyword";
  return {
    ruleId: rule.id,
    subject: `rank:${point.keywordId}`,
    signature: `${point.previous}->${point.latest ?? "out"}`,
    title: gone ? `No longer ranking: ${name}` : `Rank dropped: ${name}`,
    message: gone
      ? `${name} was position ${point.previous} and is no longer in the results.`
      : `${name} moved from position ${point.previous} to ${point.latest}.`,
    severity: gone || (point.latest != null && point.latest - point.previous >= 10) ? "critical" : "warning",
  };
}

function auditDraft(rule: AlertRuleInput, point: CountPoint | null): AlertDraft | null {
  if (point?.latest == null) return null;
  const config = configOf(rule.config);
  const below = positiveInt(config.below, DEFAULTS.auditBelow);
  const drop = positiveInt(config.drop, DEFAULTS.auditDrop);
  const latest = point.latest;
  const previous = point.previous;
  const fell = previous != null && previous - latest >= drop;
  const crossed = previous != null && previous >= below && latest < below;
  const firstLow = previous == null && latest < below;
  if (!fell && !crossed && !firstLow) return null;
  const reason = fell
    ? `The audit score went from ${previous} to ${latest}.`
    : `The audit score is ${latest}, below ${below}.`;
  return {
    ruleId: rule.id,
    subject: "audit",
    signature: `${previous ?? "none"}->${latest}`,
    title: "Audit score fell",
    message: reason,
    severity: latest < below ? "critical" : "warning",
  };
}

function backlinkDraft(rule: AlertRuleInput, point: CountPoint | null): AlertDraft | null {
  if (point?.latest == null || point.previous == null) return null;
  const domains = positiveInt(configOf(rule.config).domains, DEFAULTS.backlinkDomains);
  const lost = point.previous - point.latest;
  if (lost < domains) return null;
  return {
    ruleId: rule.id,
    subject: "backlinks",
    signature: `${point.previous}->${point.latest}`,
    title: "Referring domains fell",
    message: `Referring domains went from ${point.previous} to ${point.latest}.`,
    severity: lost >= 10 ? "critical" : "warning",
  };
}

function mentionDraft(rule: AlertRuleInput, point: CountPoint | null): AlertDraft | null {
  if (point?.latest == null) return null;
  const drop = positiveInt(configOf(rule.config).drop, DEFAULTS.mentionDrop);
  const latest = point.latest;
  const previous = point.previous;
  const fell = previous != null && previous - latest >= drop;
  const firstNone = previous == null && latest === 0;
  if (!fell && !firstNone) return null;
  return {
    ruleId: rule.id,
    subject: "mentions",
    signature: `${previous ?? "none"}->${latest}`,
    title: latest === 0 ? "Not found in AI answers" : "Fewer AI mentions",
    message: previous == null ? "The first AI visibility check found no mentions of the tracked names." : `AI mentions went from ${previous} to ${latest}.`,
    severity: latest === 0 ? "critical" : "warning",
  };
}

/** One draft per rule per subject. Disabled rules and unknown types produce nothing. */
export function evaluateAlertRules(rules: AlertRuleInput[], facts: AlertFacts): AlertDraft[] {
  const drafts: AlertDraft[] = [];
  for (const rule of rules) {
    if (!rule.enabled) continue;
    if (rule.ruleType === "rank_drop") {
      for (const point of facts.ranks) {
        const draft = rankDraft(rule, point);
        if (draft) drafts.push(draft);
      }
    } else if (rule.ruleType === "audit_score") {
      const draft = auditDraft(rule, facts.audit);
      if (draft) drafts.push(draft);
    } else if (rule.ruleType === "backlink_loss") {
      const draft = backlinkDraft(rule, facts.backlinks);
      if (draft) drafts.push(draft);
    } else if (rule.ruleType === "ai_mention") {
      const draft = mentionDraft(rule, facts.mentions);
      if (draft) drafts.push(draft);
    }
  }
  return drafts;
}
