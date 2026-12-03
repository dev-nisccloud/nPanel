/**
 * Customer OAuth Connections Router
 * Manages OAuth connection lifecycle and monitoring
 */
export declare const customerOAuthConnectionsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../..").Context;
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
     * List all OAuth connections for current user
     */
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            platform?: "meta_facebook" | "google_ads" | "linkedin_ads" | "meta_facebook_pages" | undefined;
            status?: "ACTIVE" | "EXPIRED" | "REVOKED" | "ERROR" | "PENDING_SELECTION" | undefined;
            includeInactive?: boolean | undefined;
        } | undefined;
        output: {
            accessToken: undefined;
            refreshToken: undefined;
            selectionData: undefined;
            assetCount: number;
            activeAssetCount: number;
            needsAction: boolean;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            email: string | null;
            createdBy: string | null;
            userId: string;
            teamId: string | null;
            lastVerifiedAt: Date | null;
            platform: string;
            tokenType: string | null;
            lastError: string | null;
            platformUserId: string;
            platformBusinessId: string | null;
            tokenExpiresAt: Date | null;
            scopes: string[] | null;
            displayName: string | null;
            profilePictureUrl: string | null;
            requiresReconnect: boolean;
            lastRefreshAt: Date | null;
            errorCount: number;
            awaitingAccountSelection: boolean;
            selectionExpiresAt: Date | null;
        }[];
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
     * Get single connection details
     */
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            connectionId: string;
        };
        output: {
            accessToken: undefined;
            refreshToken: undefined;
            selectionData: undefined;
            assets: {
                assetAccessToken: undefined;
            }[];
            recentActivity: {
                errorMessage: string | null | undefined;
                id: string;
                description: string | null;
                status: string;
                createdAt: Date;
                metadata: unknown;
                userId: string;
                action: string;
                ipAddress: string | null;
                userAgent: string | null;
                connectionId: string | null;
                assetId: string | null;
            }[];
            needsAction: boolean;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            email: string | null;
            createdBy: string | null;
            userId: string;
            teamId: string | null;
            lastVerifiedAt: Date | null;
            platform: string;
            tokenType: string | null;
            lastError: string | null;
            platformUserId: string;
            platformBusinessId: string | null;
            tokenExpiresAt: Date | null;
            scopes: string[] | null;
            displayName: string | null;
            profilePictureUrl: string | null;
            requiresReconnect: boolean;
            lastRefreshAt: Date | null;
            errorCount: number;
            awaitingAccountSelection: boolean;
            selectionExpiresAt: Date | null;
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
     * Get connection health status
     */
    getHealth: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            connectionId: string;
        };
        output: {
            status: "error" | "warning" | "healthy";
            connectionStatus: string;
            isExpired: boolean;
            isExpiringSoon: boolean;
            tokenExpiresAt: Date | null;
            daysUntilExpiry: number | null;
            daysSinceVerification: number | null;
            needsVerification: boolean | 0 | null;
            errorCount: number;
            lastError: string | null | undefined;
            requiresReconnect: boolean;
            awaitingAccountSelection: boolean;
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
     * Get connection activity log
     */
    getActivity: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            connectionId: string;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            items: {
                errorMessage: string | null | undefined;
                id: string;
                description: string | null;
                status: string;
                createdAt: Date;
                metadata: unknown;
                userId: string;
                action: string;
                ipAddress: string | null;
                userAgent: string | null;
                connectionId: string | null;
                assetId: string | null;
            }[];
            total: number;
            hasMore: boolean;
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
     * Get aggregated OAuth statistics
     */
    getStats: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            statusCounts: Record<string, number>;
            assetTypeCounts: Record<string, number>;
            connectionsNeedingAction: {
                id: string;
                platform: string;
                displayName: string | null;
                requiresReconnect: boolean;
                awaitingAccountSelection: boolean;
            }[];
            totalConnections: number;
            totalAssets: number;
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
     * Delete connection and all related assets
     * (Soft delete - marks as REVOKED)
     */
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            connectionId: string;
            hardDelete?: boolean | undefined;
        };
        output: {
            success: boolean;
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
