import { type PleskServerStatSnapshot } from "../lib/plesk/server-stats";
type ServerMetricsHistoryPoint = {
    capturedAt: Date;
    load1: number | null;
    load5: number | null;
    load15: number | null;
    memUsed: number | null;
    memTotal: number | null;
    swapUsed: number | null;
    swapTotal: number | null;
};
export declare const agencyDashboardRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("..").Context;
    meta: object;
    errorShape: {
        message: string;
        data: {
            stack: string | undefined;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
        };
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    /**
     * Count customer vs agency user accounts for the agency dashboard card,
     * including active / inactive status breakdowns.
     */
    getAccountCounts: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            customers: {
                total: number;
                active: number;
                inactive: number;
            };
            agency: {
                total: number;
                active: number;
                inactive: number;
            };
            total: number;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get media buying platforms connection status
     */
    getMediaBuyingPlatforms: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            platforms: {
                name: string;
                key: string;
                connected: boolean;
                accountCount: number;
            }[];
            totalConnected: number;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Get hosting subscriptions summary from Plesk
     */
    getHostingSubscriptions: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            total: number;
            active: number;
            suspended: number;
            cancelled: number;
            expired: number;
            pending: number;
            inactive: number;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Live Plesk server snapshot plus stored history for dashboard charts.
     * Persists a row at most every 5 minutes and drops readings older than 14 days.
     */
    getServerMetrics: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            persist?: boolean | undefined;
        } | undefined;
        output: {
            latest: PleskServerStatSnapshot | null;
            history: ServerMetricsHistoryPoint[];
            unavailable: boolean;
            reason: "unreachable" | "auth" | "empty" | "parse" | null;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /** Pull a fresh Plesk reading, always persist it, and return the updated series. */
    refreshServerMetrics: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
        output: {
            latest: PleskServerStatSnapshot | null;
            history: ServerMetricsHistoryPoint[];
            unavailable: boolean;
            reason: "unreachable" | "auth" | "empty" | "parse" | null;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
}>>;
export {};
