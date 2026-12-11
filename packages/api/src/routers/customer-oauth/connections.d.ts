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
            email: string | null;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            teamId: string | null;
            createdBy: string | null;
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
            lastVerifiedAt: Date | null;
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
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                description: string | null;
                isActive: boolean;
                teamId: string | null;
                metadata: unknown;
                permissions: unknown;
                currency: string | null;
                usageCount: number;
                lastUsedAt: Date | null;
                platform: string;
                businessName: string | null;
                profilePictureUrl: string | null;
                lastVerifiedAt: Date | null;
                connectionId: string;
                username: string | null;
                verificationError: string | null;
                assetType: string;
                platformAssetId: string;
                platformParentId: string | null;
                assetTokenExpiresAt: Date | null;
                parentAssetId: string | null;
                businessId: string | null;
                capabilities: unknown;
                limits: unknown;
                timezone: string | null;
                spendLimit: string | null;
                amountSpent: string | null;
                balance: string | null;
                accountStatus: string | null;
                isVerified: boolean;
                healthScore: number | null;
                lastPostAt: Date | null;
                lastCampaignAt: Date | null;
            }[];
            recentActivity: {
                errorMessage: string | null | undefined;
                id: string;
                status: string;
                createdAt: Date;
                ipAddress: string | null;
                userAgent: string | null;
                userId: string;
                description: string | null;
                action: string;
                metadata: unknown;
                connectionId: string | null;
                assetId: string | null;
            }[];
            needsAction: boolean;
            id: string;
            email: string | null;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            teamId: string | null;
            createdBy: string | null;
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
            lastVerifiedAt: Date | null;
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
                status: string;
                createdAt: Date;
                ipAddress: string | null;
                userAgent: string | null;
                userId: string;
                description: string | null;
                action: string;
                metadata: unknown;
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
