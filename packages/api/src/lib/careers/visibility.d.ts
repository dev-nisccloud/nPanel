export declare const CAREER_STATUSES: readonly ["draft", "scheduled", "published", "closed"];
export type CareerStatus = (typeof CAREER_STATUSES)[number];
/** Live on the public careers page. Scheduled roles wait for the exact time. */
export declare const careerOpeningIsPublic: import("drizzle-orm").SQL<unknown> | undefined;
export declare function careerStatusOnWebsite(input: {
    status: string;
    opensOn: string | null;
    closesOn: string | null;
    now?: number;
}): boolean;
