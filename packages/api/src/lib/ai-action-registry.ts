/**
 * Declared action types. Only entries with `operational: true` have execution and verification
 * handlers (see ai-action-service). Planned entries document the contract they must meet and are
 * rejected by every propose and execute path until a handler that does real work exists.
 */
import { z } from "zod";
import type { TeamPermissionKey } from "./team-permissions/catalog";

export type AiActionRisk = "low" | "medium" | "high";

export type AiActionDefinition = {
  type: string;
  label: string;
  operational: boolean;
  risk: AiActionRisk;
  input: z.ZodTypeAny;
  /** Team permission the requester and approver both need. */
  permission: { key: TeamPermissionKey; access: "write" };
  /** Subscription that must be active for the organisation. */
  entitlement: string;
  /** Policy modes that need a person to approve before execution. */
  approval: "policy" | "always";
  /** What the estimate measures; shown to approvers. */
  costUnit: "emails" | "seo_credits" | "none";
  /** Whether a failed execution may be retried automatically. Uncertain outcomes never are. */
  retry: "never" | "when_provider_rejected";
  cancellation: string;
  rollback: string;
};

export const AI_ACTION_REGISTRY: Record<string, AiActionDefinition> = {
  "outreach.campaign.send": {
    type: "outreach.campaign.send",
    label: "Send email campaign",
    operational: true,
    risk: "high",
    input: z.object({ campaignId: z.string().min(1) }),
    permission: { key: "email_marketing.campaigns", access: "write" },
    entitlement: "nisc-email-marketing",
    approval: "policy",
    costUnit: "emails",
    retry: "when_provider_rejected",
    cancellation: "Before sending starts the request can be cancelled. A scheduled campaign is cancelled with it.",
    rollback: "Sent email cannot be recalled. Recipients who were not reached stay unsent.",
  },
  "seo.audit.run": {
    type: "seo.audit.run",
    label: "Run SEO audit",
    operational: false,
    risk: "low",
    input: z.object({ projectId: z.string().min(1) }),
    permission: { key: "seo.reports", access: "write" },
    entitlement: "nisc-seo-reports",
    approval: "policy",
    costUnit: "seo_credits",
    retry: "when_provider_rejected",
    cancellation: "Queued audits can be cancelled.",
    rollback: "Read-only; nothing to roll back.",
  },
  "seo.recommendations.generate": {
    type: "seo.recommendations.generate",
    label: "Generate SEO recommendations",
    operational: false,
    risk: "low",
    input: z.object({ projectId: z.string().min(1) }),
    permission: { key: "seo.reports", access: "write" },
    entitlement: "nisc-seo-reports",
    approval: "policy",
    costUnit: "seo_credits",
    retry: "when_provider_rejected",
    cancellation: "Can be cancelled before generation starts.",
    rollback: "Recommendations can be dismissed.",
  },
  "seo.metadata.propose": {
    type: "seo.metadata.propose",
    label: "Propose page title and description changes",
    operational: false,
    risk: "medium",
    input: z.object({ projectId: z.string().min(1), pageUrl: z.string().url() }),
    permission: { key: "seo.reports", access: "write" },
    entitlement: "nisc-seo-reports",
    approval: "always",
    costUnit: "seo_credits",
    retry: "never",
    cancellation: "Proposals can be discarded.",
    rollback: "Proposal only; nothing changes on the site.",
  },
  "wordpress.change.apply": {
    type: "wordpress.change.apply",
    label: "Apply an approved change to WordPress",
    operational: false,
    risk: "high",
    input: z.object({ connectionId: z.string().min(1), changeId: z.string().min(1) }),
    permission: { key: "seo.reports", access: "write" },
    entitlement: "nisc-seo-reports",
    approval: "always",
    costUnit: "none",
    retry: "never",
    cancellation: "Before the change is written.",
    rollback: "Restore the stored previous value through the same connector.",
  },
  "outreach.campaign.draft": {
    type: "outreach.campaign.draft",
    label: "Draft email campaign",
    operational: false,
    risk: "low",
    input: z.object({ teamId: z.string().min(1), brief: z.string().max(4000) }),
    permission: { key: "email_marketing.campaigns", access: "write" },
    entitlement: "nisc-email-marketing",
    approval: "policy",
    costUnit: "none",
    retry: "never",
    cancellation: "Drafts can be deleted.",
    rollback: "Delete the draft.",
  },
  "outreach.campaign.schedule": {
    type: "outreach.campaign.schedule",
    label: "Schedule email campaign",
    operational: false,
    risk: "high",
    input: z.object({ campaignId: z.string().min(1), scheduledAt: z.coerce.date() }),
    permission: { key: "email_marketing.campaigns", access: "write" },
    entitlement: "nisc-email-marketing",
    approval: "always",
    costUnit: "emails",
    retry: "never",
    cancellation: "Cancel before the scheduled time.",
    rollback: "Unschedule before the scheduled time.",
  },
  "social.post.prepare": {
    type: "social.post.prepare",
    label: "Prepare social post",
    operational: false,
    risk: "low",
    input: z.object({ teamId: z.string().min(1), brief: z.string().max(4000) }),
    permission: { key: "social_ads.facebook", access: "write" },
    entitlement: "social",
    approval: "policy",
    costUnit: "none",
    retry: "never",
    cancellation: "Drafts can be deleted.",
    rollback: "Delete the draft.",
  },
  "social.post.publish": {
    type: "social.post.publish",
    label: "Publish social post",
    operational: false,
    risk: "high",
    input: z.object({ postId: z.string().min(1) }),
    permission: { key: "social_ads.facebook", access: "write" },
    entitlement: "social",
    approval: "always",
    costUnit: "none",
    retry: "never",
    cancellation: "Before publishing.",
    rollback: "Delete the published post where the network allows it.",
  },
};

/** Categories that are out of scope for this phase and must never be registered. */
export const AI_ACTION_FORBIDDEN_PREFIXES = ["infra.", "dns.", "billing.", "payment.", "ads."] as const;

export function getOperationalAction(type: string): AiActionDefinition | null {
  const def = AI_ACTION_REGISTRY[type];
  if (!def || !def.operational) return null;
  if (AI_ACTION_FORBIDDEN_PREFIXES.some((p) => type.startsWith(p))) return null;
  return def;
}
