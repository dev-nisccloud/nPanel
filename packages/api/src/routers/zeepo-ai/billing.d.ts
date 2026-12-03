export declare const zeepoAiBillingRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getTokenBalance: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId?: string | undefined;
        };
        output: {
            unlimited: boolean;
            tokens: number | null;
            hasSubscription: boolean;
            isAgency: boolean;
            walletInitialized: boolean;
            hasQualifyingService: boolean;
            welcomeEligible: boolean;
            welcomeTokenGrant: number;
            minTokensToStart: number;
            subscriptionId?: undefined;
        } | {
            unlimited: boolean;
            /** Always a number for customers  0 when wallet not initialized. */
            tokens: number;
            hasSubscription: boolean;
            subscriptionId: string | null;
            isAgency: boolean;
            walletInitialized: boolean;
            hasQualifyingService: boolean;
            welcomeEligible: boolean;
            welcomeTokenGrant: number;
            minTokensToStart: number;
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
    listTokenActivity: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId: string;
            limit?: number | undefined;
        };
        output: {
            id: string;
            description: string | null;
            createdAt: Date;
            balanceAfter: string;
            operationType: string;
            modelId: string | null;
            direction: string;
            tokens: string;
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
     * Agency ops: Claude + Google usage rolled up by user (agency) or team (customers).
     * Sourced from zeepo_ai_usage_event (product truth), not provider Admin APIs.
     */
    listUsageActivity: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            from: unknown;
            to: unknown;
            page?: number | undefined;
            limit?: number | undefined;
            provider?: "google" | "all" | "anthropic" | undefined;
            eventType?: "generation" | "all" | "other" | "chat_turn" | "image_edit" | undefined;
            status?: "cancelled" | "failed" | "succeeded" | "partial" | "all" | undefined;
            teamId?: string | undefined;
            groupBy?: "user" | "team" | undefined;
            surface?: "all" | "zeepo_ai" | "support_fab" | undefined;
        };
        output: {
            groupBy: "user" | "team";
            items: {
                groupBy: "user";
                userId: string;
                userName: string | null;
                userEmail: string | null;
                teamId: string | null;
                teamName: string | null;
                teamSlug: string | null;
                events: number;
                inputTokens: number;
                outputTokens: number;
                providerCostUsd: number;
                tokensDebited: number;
                failed: number;
                teamsTouched: number;
                usersTouched: number;
                lastAt: Date;
            }[] | {
                groupBy: "team";
                userId: string | null;
                userName: string | null;
                userEmail: string | null;
                teamId: string | null;
                teamName: string;
                teamSlug: string | null;
                events: number;
                inputTokens: number;
                outputTokens: number;
                providerCostUsd: number;
                tokensDebited: number;
                failed: number;
                teamsTouched: number;
                usersTouched: number;
                lastAt: Date;
            }[];
            page: number;
            limit: number;
            total: number;
            summary: {
                events: number;
                inputTokens: number;
                outputTokens: number;
                providerCostUsd: number;
                tokensDebited: number;
                failed: number;
                avgLatencyMs: number;
                liveAiSupport: {
                    events: number;
                    providerCostUsd: number;
                    inputTokens: number;
                    outputTokens: number;
                };
                zeepoAi: {
                    events: number;
                    providerCostUsd: number;
                    inputTokens: number;
                    outputTokens: number;
                };
            };
            byProvider: {
                provider: string;
                events: number;
                providerCostUsd: number;
                inputTokens: number;
                outputTokens: number;
            }[];
            byEventType: {
                eventType: string;
                events: number;
                providerCostUsd: number;
            }[];
            byModel: {
                modelId: string;
                provider: string;
                events: number;
                providerCostUsd: number;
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
    listPaygPacks: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            description: string | null;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            currency: string | null;
            metadata: unknown;
            billingCycle: string | null;
            price: string | null;
            isActive: boolean;
            isDefault: boolean;
            hidden: boolean;
            sortOrder: number;
            highlights: unknown;
            productId: string;
            pricingModel: string;
            setupFee: string | null;
            cost: string | null;
            costCurrency: string | null;
            commissionRate: string | null;
            commissionBase: string | null;
            commissionBaseDescription: string | null;
            planFeatures: unknown;
            isPopular: boolean;
            isRecommended: boolean;
            pleskServicePlanId: string | null;
            pleskFilterId: string | null;
            pleskIpAddress: string | null;
            hostingType: string | null;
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
     * Top-up packs for purchase UI (invoice via BuyNowDialog → nisc order).
     * PAYG plan is hidden  wallet is bootstrapped by welcome grant / first top-up.
     */
    listPurchasePlans: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            displayCurrency?: string | undefined;
        };
        output: {
            data: Array<Record<string, unknown>>;
            productId?: undefined;
            productName?: undefined;
        } | {
            data: {
                id: string;
                name: string;
                description: string | null;
                zeepoPlanType: string;
                tokenGrant: number;
                billingCycle: string | null;
                isPopular: boolean;
                isRecommended: boolean;
                isDefault: boolean;
                highlights: unknown;
                displayPrice: number;
                displayCurrency: string;
                priceUsd: number;
                currencyUsd: string;
            }[];
            productId: string;
            productName: string;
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
