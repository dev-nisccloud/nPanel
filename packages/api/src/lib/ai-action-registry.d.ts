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
    permission: {
        key: TeamPermissionKey;
        access: "write";
    };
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
export declare const AI_ACTION_REGISTRY: Record<string, AiActionDefinition>;
/** Categories that are out of scope for this phase and must never be registered. */
export declare const AI_ACTION_FORBIDDEN_PREFIXES: readonly ["infra.", "dns.", "billing.", "payment.", "ads."];
export declare function getOperationalAction(type: string): AiActionDefinition | null;
