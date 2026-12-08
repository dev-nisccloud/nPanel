/** Stores events for rules that newly match, and tells the team owners. Returns how many events were stored. */
export declare function evaluateProjectAlerts(projectId: string): Promise<{
    created: number;
}>;
