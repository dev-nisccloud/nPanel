import { db } from "@npanel/db";
export type AutomationActor = {
    kind: "user";
    userId: string;
} | {
    kind: "staff";
    userId: string;
} | {
    kind: "system";
} | {
    kind: "worker";
};
type Executor = Pick<typeof db, "insert">;
/** Appends one activity entry. The table rejects updates, so history cannot be rewritten. */
export declare function recordAutomationEvent(params: {
    teamId: string;
    subjectType: "workflow_schedule" | "workflow_run" | "seo_fix" | "seo_project";
    subjectId: string;
    actor: AutomationActor;
    event: string;
    message?: string | null;
    data?: unknown;
}, executor?: Executor): Promise<void>;
export declare function actorFor(user: {
    id: string;
    role: string;
}, isStaff: boolean): AutomationActor;
export {};
