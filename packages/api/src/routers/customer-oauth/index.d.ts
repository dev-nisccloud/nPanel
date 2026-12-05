/**
 * Customer OAuth Main Router
 * Aggregates all OAuth-related routers
 */
export declare const customerOAuthRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    auth: import("@trpc/server").TRPCBuiltRouter<{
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
        initiateOAuth: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                platform: "meta_facebook" | "google_ads" | "linkedin_ads" | "meta_facebook_pages";
                flowType?: "connect" | "reconnect" | "add_assets" | undefined;
                reconnectConnectionId?: string | undefined;
                returnUrl?: string | undefined;
            };
            output: {
                authUrl: string;
                stateToken: string;
                expiresAt: Date;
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
        handleCallback: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                platform: "meta_facebook" | "google_ads" | "linkedin_ads";
                code: string;
                state: string;
            };
            output: {
                success: boolean;
                connectionId: string;
                requiresAccountSelection: boolean;
                profile: import("../../lib/meta-oauth-provider").MetaUserProfile;
                returnUrl: string | null;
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
        fetchAvailableAssets: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                connectionId: string;
                assetPlatform?: "meta_facebook" | "meta_instagram" | undefined;
            };
            output: {
                assets: {
                    platformAssetId: string;
                    assetType: string;
                    name: string;
                    username: string | null;
                    profilePictureUrl: string | null;
                    description: string | null;
                    businessId: string | null;
                    businessName: string | null;
                    metadata: {
                        currency?: unknown;
                    } | null;
                }[];
                expiresAt: Date | null;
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
        completeAccountSelection: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                connectionId: string;
                selectedAssetIds: string[];
                assetPlatform?: "meta_facebook" | "meta_instagram" | undefined;
            };
            output: {
                success: boolean;
                importedAssets: any[];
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
        disconnect: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                connectionId: string;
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
    connections: import("@trpc/server").TRPCBuiltRouter<{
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
    assets: import("@trpc/server").TRPCBuiltRouter<{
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                connectionId?: string | undefined;
                platform?: "meta_facebook" | "meta_instagram" | "google_ads" | "linkedin_ads" | undefined;
                assetType?: string | undefined;
                isActive?: boolean | undefined;
                teamId?: string | undefined;
            } | undefined;
            output: {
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
                connection: {
                    id: string;
                    status: string;
                    platform: string;
                    displayName: string | null;
                };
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
        get: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
            };
            output: {
                assetAccessToken: undefined;
                connection: {
                    accessToken: undefined;
                    refreshToken: undefined;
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
                    selectionData: unknown;
                };
                usageCount: number;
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
                mappings: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    lastSyncedAt: Date | null;
                    assetId: string;
                    metaAdsAccountId: string | null;
                    targetTable: string | null;
                    targetId: string | null;
                    syncStatus: string;
                    syncError: string | null;
                }[];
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
        refresh: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                assetId: string;
            };
            output: {
                success: boolean;
                asset: import("../../lib/meta-oauth-provider").MetaPlatformAsset;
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
        setActive: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                assetId: string;
                isActive: boolean;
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
        bulkSetActive: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                assetIds: string[];
                isActive: boolean;
            };
            output: {
                success: boolean;
                updatedCount: number;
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
        delete: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                assetId: string;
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
        getByType: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: Record<string, (Omit<{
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
                assetAccessToken: string | null;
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
                connection: {
                    id: string;
                    status: string;
                    platform: string;
                    displayName: string | null;
                };
            }, "assetAccessToken"> & {
                assetAccessToken: undefined;
            })[]>;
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
        organizationLink: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
            };
            output: {
                assetId: string;
                assetName: string;
                teamId: string | null;
                teamName: string | null;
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
        linkOrganization: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                assetId: string;
                teamId: string;
            };
            output: {
                success: true;
                teamId: string;
                teamName: string;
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
    campaigns: import("@trpc/server").TRPCBuiltRouter<{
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
        getDetails: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                campaignId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                publisherPlatform?: "instagram" | undefined;
                teamId?: string | undefined;
            };
            output: {
                success: true;
                timeRange: {
                    since: string;
                    until: string;
                };
                campaign: {
                    success: true;
                    data: any;
                };
                account: {
                    success: true;
                    data: {
                        id: any;
                        account_id: any;
                        name: any;
                        currency: any;
                        timezone_name: any;
                        business_name: any;
                        account_status: any;
                    };
                };
                adSets: {
                    success: boolean;
                    error: string | undefined;
                    data: {
                        id: any;
                        name: any;
                        ad_set_name: any;
                        status: string;
                        daily_budget: string | null;
                        lifetime_budget: string | null;
                        budget_remaining: string | null;
                        bid_amount: any;
                        targeting: any;
                        publisher_platforms: any;
                        instagram_positions: any;
                        start_time: any;
                        stop_time: any;
                        created_time: any;
                        updated_time: any;
                        insights: {
                            reach: string | null;
                            impressions: string | null;
                            clicks: string | null;
                            link_clicks: string | null;
                            cpc: string | null;
                            ctr: string | null;
                            spend: string | null;
                            cpm: string | null;
                            cpp: string | null;
                            frequency: string | null;
                            unique_clicks: string | null;
                            unique_ctr: string | null;
                            purchase_roas: any;
                            quality_ranking: any;
                            engagement_rate_ranking: any;
                            conversion_rate_ranking: any;
                            cost_per_result: string | null;
                            leads: string | null;
                            cost_per_lead: string | null;
                            actions: any;
                        } | null;
                    }[];
                };
                ads: {
                    success: boolean;
                    error: string | undefined;
                    data: {
                        id: any;
                        adset_id: any;
                        name: any;
                        ad_name: any;
                        status: string;
                        creative: any;
                        created_time: any;
                        updated_time: any;
                        insights: {
                            reach: string | null;
                            impressions: string | null;
                            clicks: string | null;
                            link_clicks: string | null;
                            cpc: string | null;
                            ctr: string | null;
                            spend: string | null;
                            cpm: string | null;
                            cpp: string | null;
                            frequency: string | null;
                            unique_clicks: string | null;
                            unique_ctr: string | null;
                            purchase_roas: any;
                            quality_ranking: any;
                            engagement_rate_ranking: any;
                            conversion_rate_ranking: any;
                            cost_per_result: string | null;
                            leads: string | null;
                            cost_per_lead: string | null;
                            actions: any;
                        } | null;
                    }[];
                };
                targeting: {
                    data: Record<string, {
                        content?: string;
                        children?: string[];
                    }[]>;
                };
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
        getCharts: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                campaignId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                publisherPlatform?: "instagram" | undefined;
                teamId?: string | undefined;
            };
            output: {
                success: true;
                timeRange: {
                    since: string;
                    until: string;
                };
                dailyPerformance: {
                    data: any[];
                    success: boolean;
                    error: string;
                } | {
                    data: any[];
                    success: boolean;
                    error?: undefined;
                };
                gender: {
                    data: any[];
                    success: boolean;
                    error: string;
                } | {
                    data: any[];
                    success: boolean;
                    error?: undefined;
                };
                platform: {
                    data: any[];
                    success: boolean;
                    error: string;
                } | {
                    data: any[];
                    success: boolean;
                    error?: undefined;
                };
                device: {
                    data: any[];
                    success: boolean;
                    error: string;
                } | {
                    data: any[];
                    success: boolean;
                    error?: undefined;
                };
                region: {
                    data: any[];
                    success: boolean;
                    error: string;
                } | {
                    data: any[];
                    success: boolean;
                    error?: undefined;
                };
                placement: {
                    data: any[];
                    success: boolean;
                    error: string;
                } | {
                    data: any[];
                    success: boolean;
                    error?: undefined;
                };
                age: {
                    data: any[];
                    success: boolean;
                    error: string;
                } | {
                    data: any[];
                    success: boolean;
                    error?: undefined;
                };
                hourly: {
                    data: any[];
                    success: boolean;
                    error: string;
                } | {
                    data: any[];
                    success: boolean;
                    error?: undefined;
                };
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                publisherPlatform?: "instagram" | undefined;
                teamId?: string | undefined;
            };
            output: {
                campaigns: {
                    id: string;
                    name: string;
                    objective: any;
                    status: any;
                    startTime: any;
                    stopTime: any;
                    budget: number | null;
                    insights: {
                        reach: number;
                        impressions: number;
                        clicks: number;
                        ctr: string;
                        spend: number;
                        results: number | null;
                        costPerResult: number | null;
                    } | null;
                }[];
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
    facebookPages: import("@trpc/server").TRPCBuiltRouter<{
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                teamId?: string | undefined;
            } | undefined;
            output: {
                id: string;
                connectionId: string;
                pageId: string;
                name: string;
                username: string | null;
                category: string | null;
                pictureUrl: string | null;
                teamId: string | null;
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
        importPages: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                connectionId: string;
                selectedPageIds: string[];
            };
            output: {
                imported: number;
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
        details: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                pageId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                teamId?: string | undefined;
            };
            output: {
                profile: import("../../lib/meta-oauth-provider").FacebookPageProfile;
                insights: import("../../lib/meta-oauth-provider").FacebookPageInsights;
                posts: import("../../lib/meta-oauth-provider").FacebookPagePost[];
                timeRange: {
                    since: string;
                    until: string;
                };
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
        organizationLink: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                pageId: string;
            };
            output: {
                pageId: string;
                pageName: string;
                teamId: string | null;
                teamName: string | null;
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
        linkOrganization: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                pageId: string;
                teamId: string;
            };
            output: {
                success: true;
                teamId: string;
                teamName: string;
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
    linkedin: import("@trpc/server").TRPCBuiltRouter<{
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                teamId?: string | undefined;
            };
            output: {
                campaigns: {
                    id: string;
                    name: string;
                    objective: string;
                    status: string;
                    startTime: string | null;
                    stopTime: string | null;
                    createdAt: string | null;
                    budget: number | null;
                    insights: {
                        impressions: number;
                        clicks: number;
                        spend: number;
                        ctr: string;
                        cpc: number | null;
                        conversions: number;
                        leads: number;
                        results: number;
                        costPerResult: number | null;
                        landingPageClicks: number;
                        engagements: number;
                        videoViews: number;
                        videoCompletions: number;
                        reach: number;
                    } | null;
                }[];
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
        getDetails: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                campaignId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                teamId?: string | undefined;
            };
            output: {
                success: true;
                currency: string;
                accountName: string;
                timeRange: {
                    since: string;
                    until: string;
                };
                campaign: {
                    id: string;
                    name: string;
                    status: string;
                    objective: string;
                    startTime: string | null;
                    stopTime: string | null;
                    dailyBudget: number | null;
                    totalBudget: number | null;
                    insights: {
                        impressions: number;
                        clicks: number;
                        spend: number;
                        ctr: string;
                        cpc: number | null;
                        conversions: number;
                        leads: number;
                        results: number;
                        costPerResult: number | null;
                        landingPageClicks: number;
                        engagements: number;
                        videoViews: number;
                        videoCompletions: number;
                        reach: number;
                    } | null;
                };
                adSets: {
                    id: string;
                    name: string;
                    status: string;
                    objective: string;
                    costType: string | null;
                    dailyBudget: number | null;
                    totalBudget: number | null;
                    unitCost: number | null;
                    startTime: string | null;
                    stopTime: string | null;
                    targeting: {
                        label: string;
                        values: string;
                    }[];
                    insights: {
                        impressions: number;
                        clicks: number;
                        spend: number;
                        ctr: string;
                        cpc: number | null;
                        conversions: number;
                        leads: number;
                        results: number;
                        costPerResult: number | null;
                        landingPageClicks: number;
                        engagements: number;
                        videoViews: number;
                        videoCompletions: number;
                        reach: number;
                    } | null;
                    ads: {
                        id: string;
                        name: string;
                        status: string;
                        reviewStatus: string | null;
                        type: string | null;
                        insights: {
                            impressions: number;
                            clicks: number;
                            spend: number;
                            ctr: string;
                            cpc: number | null;
                            conversions: number;
                            leads: number;
                            results: number;
                            costPerResult: number | null;
                            landingPageClicks: number;
                            engagements: number;
                            videoViews: number;
                            videoCompletions: number;
                            reach: number;
                        } | null;
                    }[];
                }[];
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
        getAdPreview: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                creativeId: string;
                teamId?: string | undefined;
            };
            output: {
                unsupported: boolean;
                html: string[];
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
        getCharts: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                campaignId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                teamId?: string | undefined;
            };
            output: {
                success: true;
                timeRange: {
                    since: string;
                    until: string;
                };
                daily: ({
                    impressions: number;
                    clicks: number;
                    spend: number;
                    conversions: number;
                    leads: number;
                    landingPageClicks: number;
                    engagements: number;
                    videoViews: number;
                    videoCompletions: number;
                } & {
                    date: string;
                })[];
                device: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[] | undefined;
                placement: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[] | undefined;
                servingLocation: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[] | undefined;
                companySize: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[] | undefined;
                seniority: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[] | undefined;
                jobFunction: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[] | undefined;
                industry: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[] | undefined;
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
    google: import("@trpc/server").TRPCBuiltRouter<{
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                teamId?: string | undefined;
            };
            output: {
                campaigns: {
                    id: string;
                    name: any;
                    status: string;
                    objective: string;
                    startTime: string | null;
                    stopTime: string | null;
                    createdAt: string | null;
                    budget: number | null;
                    insights: {
                        impressions: number;
                        clicks: number;
                        spend: number;
                        ctr: string;
                        cpc: number | null;
                        conversions: number;
                        results: number;
                        costPerResult: number | null;
                    } | null;
                }[];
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
        getDetails: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                campaignId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                teamId?: string | undefined;
            };
            output: {
                success: true;
                currency: string;
                accountName: string;
                timeRange: {
                    since: string;
                    until: string;
                };
                campaign: {
                    id: string;
                    name: any;
                    status: string;
                    objective: string;
                    startTime: string | null;
                    stopTime: string | null;
                    dailyBudget: number | null;
                    budgetPeriod: string | null;
                    insights: {
                        impressions: number;
                        clicks: number;
                        spend: number;
                        ctr: string;
                        cpc: number | null;
                        conversions: number;
                        results: number;
                        costPerResult: number | null;
                    } | null;
                    targeting: {
                        label: string;
                        values: string;
                    }[];
                };
                structure: "ad_groups" | "asset_groups";
                adSets: {
                    id: string;
                    name: any;
                    status: string;
                    unitCost: null;
                    finalUrl: string | null;
                    insights: {
                        impressions: number;
                        clicks: number;
                        spend: number;
                        ctr: string;
                        cpc: number | null;
                        conversions: number;
                        results: number;
                        costPerResult: number | null;
                    } | null;
                    ads: {
                        id: string;
                        name: string;
                        status: string;
                        type: string | null;
                        finalUrl: string | null;
                        media: {
                            kind: "image" | "video";
                            url: string;
                            previewUrl: string;
                        } | null;
                        insights: {
                            impressions: number;
                            clicks: number;
                            spend: number;
                            ctr: string;
                            cpc: number | null;
                            conversions: number;
                            results: number;
                            costPerResult: number | null;
                        };
                    }[];
                }[] | {
                    id: string;
                    name: any;
                    status: string;
                    unitCost: number | null;
                    finalUrl: null;
                    insights: {
                        impressions: number;
                        clicks: number;
                        spend: number;
                        ctr: string;
                        cpc: number | null;
                        conversions: number;
                        results: number;
                        costPerResult: number | null;
                    } | null;
                    ads: {
                        id: string;
                        name: string;
                        status: string;
                        type: string | null;
                        finalUrl: string | null;
                        media: {
                            kind: "image" | "video";
                            url: string;
                            previewUrl: string;
                        } | null;
                        insights: {
                            impressions: number;
                            clicks: number;
                            spend: number;
                            ctr: string;
                            cpc: number | null;
                            conversions: number;
                            results: number;
                            costPerResult: number | null;
                        };
                    }[];
                }[];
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
        getCharts: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                assetId: string;
                campaignId: string;
                timeRange?: {
                    since: string;
                    until: string;
                } | undefined;
                teamId?: string | undefined;
            };
            output: {
                success: true;
                timeRange: {
                    since: string;
                    until: string;
                };
                daily: {
                    date: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[];
                device: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[];
                network: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[];
                age: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[];
                gender: {
                    label: string;
                    impressions: number;
                    clicks: number;
                    spend: number;
                }[];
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
}>>;
