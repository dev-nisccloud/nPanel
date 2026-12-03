/**
 * CRM Activity Logging Utilities
 *
 * Provides helpers for tracking all CRM changes in the activity log
 */
import type { Context } from "../../../trpc";
export type EntityType = "contact" | "company" | "deal" | "activity" | "task";
export interface ActivityLogChange {
    field: string;
    oldValue: any;
    newValue: any;
}
export interface LogActivityParams {
    db: any;
    entityType: EntityType;
    entityId: string;
    action: string;
    description?: string;
    changes?: ActivityLogChange[];
    metadata?: Record<string, any>;
    userId: string;
    ipAddress?: string | null;
    userAgent?: string;
}
/**
 * Log an activity to the CRM activity log
 */
export declare function logActivity(params: LogActivityParams): Promise<void>;
/**
 * Compare two objects and generate change list
 */
export declare function generateChanges<T extends Record<string, any>>(oldObj: T, newObj: Partial<T>, fieldsToTrack?: (keyof T)[]): ActivityLogChange[];
/**
 * Helper to log a creation event
 */
export declare function logCreation(params: {
    db: any;
    entityType: EntityType;
    entityId: string;
    entityName: string;
    userId: string;
    ctx?: Context;
}): Promise<void>;
/**
 * Helper to log an update event
 */
export declare function logUpdate(params: {
    db: any;
    entityType: EntityType;
    entityId: string;
    entityName: string;
    changes: ActivityLogChange[];
    userId: string;
    ctx?: Context;
}): Promise<void>;
/**
 * Helper to log a deletion event
 */
export declare function logDeletion(params: {
    db: any;
    entityType: EntityType;
    entityId: string;
    entityName: string;
    userId: string;
    ctx?: Context;
}): Promise<void>;
/**
 * Helper to log a stage change event (for deals)
 */
export declare function logStageChange(params: {
    db: any;
    dealId: string;
    dealName: string;
    oldStage: string;
    newStage: string;
    reason?: string;
    userId: string;
    ctx?: Context;
}): Promise<void>;
/**
 * Helper to log a deal close event
 */
export declare function logDealClose(params: {
    db: any;
    dealId: string;
    dealName: string;
    isWon: boolean;
    lostReason?: string;
    userId: string;
    ctx?: Context;
}): Promise<void>;
/**
 * Helper to log an owner change event
 */
export declare function logOwnerChange(params: {
    db: any;
    entityType: EntityType;
    entityId: string;
    entityName: string;
    oldOwnerId: string;
    newOwnerId: string;
    userId: string;
    ctx?: Context;
}): Promise<void>;
