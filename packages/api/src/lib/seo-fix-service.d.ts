import { type AutomationActor } from "./automation-events";
import type { BusinessProfileData } from "./business-profile-rules";
import type { SearchConsolePage } from "./seo-recommendations";
export declare const SEO_FIX_OPEN_STATUSES: readonly ["needs_input", "proposed", "accepted"];
export declare class SeoFixError extends Error {
    readonly code: "NOT_FOUND" | "BAD_REQUEST" | "CONFLICT";
    constructor(code: "NOT_FOUND" | "BAD_REQUEST" | "CONFLICT", message: string);
}
export declare function syncSeoFixesForAudit(input: {
    teamId: string;
    projectId: string;
    auditRunId: string;
    profile: BusinessProfileData | null;
    searchConsolePages?: SearchConsolePage[];
    actor: AutomationActor;
}): Promise<{
    created: number;
    resolved: number;
    superseded: number;
}>;
export declare function getFixProject(fixId: string): Promise<string>;
/** Accept records agreement to the exact proposed text. It does not change the website. */
export declare function decideSeoFix(input: {
    fixId: string;
    decision: "accept" | "reject";
    note?: string | null;
    actor: AutomationActor & {
        userId: string;
    };
}): Promise<{
    id: string;
    teamId: string;
    projectId: string;
    fixType: string;
    targetUrl: string;
    targetRef: string;
    sourceAuditRunId: string | null;
    recommendationId: string | null;
    finding: string;
    currentValue: string | null;
    proposedValue: string | null;
    proposalSource: string;
    evidence: unknown;
    risk: string;
    requiresApproval: boolean;
    executionEligibility: string;
    verificationRequirement: string;
    status: string;
    businessProfileVersion: number | null;
    decidedById: string | null;
    decidedAt: Date | null;
    decisionNote: string | null;
    aiActionId: string | null;
    verification: unknown;
    resolvedByAuditRunId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
/** Customer or staff wording replaces the rule's proposal; it must fit the limits and the profile. */
export declare function editSeoFixProposal(input: {
    fixId: string;
    proposedValue: string;
    bannedClaims: readonly string[];
    actor: AutomationActor & {
        userId: string;
    };
}): Promise<{
    id: string;
    teamId: string;
    projectId: string;
    fixType: string;
    targetUrl: string;
    targetRef: string;
    sourceAuditRunId: string | null;
    recommendationId: string | null;
    finding: string;
    currentValue: string | null;
    proposedValue: string | null;
    proposalSource: string;
    evidence: unknown;
    risk: string;
    requiresApproval: boolean;
    executionEligibility: string;
    verificationRequirement: string;
    status: string;
    businessProfileVersion: number | null;
    decidedById: string | null;
    decidedAt: Date | null;
    decisionNote: string | null;
    aiActionId: string | null;
    verification: unknown;
    resolvedByAuditRunId: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
