import { db } from "@npanel/db";
import type { CrmPipelineSettings } from "@npanel/db/schema";
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Database = typeof db | Tx;
export declare const FIRST_REPLY_TASK_KIND = "first_reply";
/** Two business hours. */
export declare const DEFAULT_REPLY_MINUTES = 120;
export declare function replyMinutesFor(settings: CrmPipelineSettings | null | undefined): number;
/**
 * Next owner for a new lead in this pipeline, taking turns through the pipeline's owners.
 * Owners who left (no longer staff, or banned) are skipped. Falls back to `fallbackOwnerId`.
 */
export declare function pickPipelineOwner(database: Database, pipelineId: string, settings: CrmPipelineSettings, fallbackOwnerId: string): Promise<string>;
/**
 * The nPanel organisation of a verified customer with this email, if any. Staff accounts are
 * ignored. When the customer belongs to several organisations, the one they own wins.
 */
export declare function findNpanelTeamForEmail(database: Database, email: string): Promise<{
    userId: string;
    teamId: string;
} | null>;
/** Won or Lost for a stage name; null for open stages. */
export declare function closeStateForStage(name: string | null | undefined): {
    isWon: boolean;
} | null;
/**
 * Mark the first reply as done once a lead leaves its first stage. Also moves a contact that is
 * still "New" to "Contacted".
 */
export declare function completeFirstReply(database: Database, dealId: string, contactId: string | null): Promise<void>;
export {};
