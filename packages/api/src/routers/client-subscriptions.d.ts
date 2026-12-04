export declare const clientSubscriptionsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /** List subscriptions with optional filters */
    getAll: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId?: string | undefined;
            teamId?: string | undefined;
            productId?: string | undefined;
            productPlanId?: string | undefined;
            pricingModel?: "FIXED" | "COMMISSION" | "USAGE" | undefined;
            status?: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED" | undefined;
            fromDate?: unknown;
            toDate?: unknown;
            limit?: number | undefined;
            offset?: number | undefined;
        } | undefined;
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** List subscriptions for agency UI with product/plan/team/user names. Optional productFilter: "hosting" restricts to products whose name contains "hosting". */
    listForAgency: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            limit?: number | undefined;
            offset?: number | undefined;
            search?: string | undefined;
            productFilter?: "hosting" | undefined;
            teamId?: string | undefined;
            unassignedOnly?: boolean | undefined;
        } | undefined;
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
            productName: string;
            productPlanName: string | null;
            subscriptionName: string | null;
            teamName: string | null;
            userName: string | null;
            remainingTokens: number | null;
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
    /** List hosting subscriptions for a team (customer view). teamSlug is the route slug; returns only subscriptions for products named "web hosting" or "website hosting" (case-insensitive). Caller must be a member of the team. */
    listForTeamHosting: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            id: string;
            pleskSubscriptionId: string | null;
            subscriptionName: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            productName: string;
            productPlanName: string | null;
            subscriptionDate: Date | null;
            expiryDate: Date | null;
            primaryDomain: string | null;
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
    /** List email hosting subscriptions for a team (customer view). Same as listForTeamHosting but for products named "email hosting" (case-insensitive). */
    listForTeamEmailHosting: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            id: string;
            pleskSubscriptionId: string | null;
            subscriptionName: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            productName: string;
            productPlanName: string | null;
            subscriptionDate: Date | null;
            expiryDate: Date | null;
            primaryDomain: string | null;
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
    /** List WordPress hosting subscriptions for a team (customer view). Same as listForTeamHosting but for products named "wordpress hosting" or "wordpress managed" (case-insensitive). */
    listForTeamWordPress: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            id: string;
            wordpressInstallationId: string | null;
            pleskSubscriptionId: string | null;
            subscriptionName: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            productName: string;
            productPlanName: string | null;
            subscriptionDate: Date | null;
            expiryDate: Date | null;
            primaryDomain: string | null;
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
     * List Nisc Email Marketing subscriptions for a team (customer view). Matches products whose name
     * contains "nisc email marketing" or "email marketing" (case-insensitive), same criteria as
     * products.getNiscEmailMarketingPlansForPricing. Caller must be a member of the team.
     */
    listForTeamNiscEmailMarketing: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            id: string;
            pleskSubscriptionId: string | null;
            subscriptionName: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            productName: string;
            productPlanName: string | null;
            subscriptionDate: Date | null;
            expiryDate: Date | null;
            primaryDomain: string | null;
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
    /** List Creatives & Design subscriptions for a team (customer view). Same auth as listForTeamNiscEmailMarketing. */
    listForTeamCreativesDesign: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            id: string;
            pleskSubscriptionId: string | null;
            subscriptionName: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            productName: string;
            productPlanName: string | null;
            subscriptionDate: Date | null;
            expiryDate: Date | null;
            primaryDomain: string | null;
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
    /** List SEO Reports subscriptions for a team (customer view). Same auth as listForTeamNiscEmailMarketing. */
    listForTeamSeoReports: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            id: string;
            pleskSubscriptionId: string | null;
            subscriptionName: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            productName: string;
            productPlanName: string | null;
            subscriptionDate: Date | null;
            expiryDate: Date | null;
            primaryDomain: string | null;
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
    /** List domain subscriptions for a team (customer view). Returns subscriptions for products whose name contains "domains" (case-insensitive). Caller must be a member of the team. */
    listForTeamDomains: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            id: string;
            pleskSubscriptionId: string | null;
            subscriptionName: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            productName: string;
            productPlanName: string | null;
            subscriptionDate: Date | null;
            expiryDate: Date | null;
            primaryDomain: string | null;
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
    /** List all NiscClientSubscription for a team (customer dashboard). Same auth as listForTeamDomains; returns all products. */
    listForTeam: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            id: string;
            productId: string;
            productName: string;
            productPlanName: string | null;
            subscriptionName: string | null;
            subscriptionDate: Date | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            remainingTokens: number | null;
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
    /** Live domain metrics for a team (OpenProvider + KENIC), scoped to accessible domain subscriptions. */
    getTeamLiveDomainsSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            total: number;
            active: number;
            expired: number;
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
    /** Subscription status counts for a team from NiscClientSubscription. */
    getTeamSubscriptionSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            total: number;
            active: number;
            other: number;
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
    /** Web hosting subscription counts for a team from NiscClientSubscription. */
    getTeamHostingSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            total: number;
            active: number;
            other: number;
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
    /** Get a single subscription by ID */
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
            teamSlug?: string | undefined;
            includeRenewals?: boolean | undefined;
            includeCommissions?: boolean | undefined;
        };
        output: {
            commissionEntries?: {
                id: string;
                subscriptionId: string;
                productPlanId: string;
                teamId: string | null;
                period: string;
                baseAmount: unknown;
                baseAmountDescription: string | null;
                commissionRate: unknown;
                commissionAmount: unknown;
                currency: string;
                status: "DRAFT" | "PAID" | "INVOICED" | "WAIVED";
                invoiceId: string | null;
                notes: string | null;
                createdBy: string;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
            renewals?: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                notes: string | null;
                billingCycle: string | null;
                orderId: string | null;
                subscriptionId: string;
                renewalType: string;
                renewedBy: string | null;
                renewalDate: Date;
                newExpiryDate: Date | null;
                newNextRenewalDate: Date | null;
                renewalPrice: string | null;
                renewalCurrency: string | null;
                providerRenewalPrice: string | null;
                providerRenewalCurrency: string | null;
            }[] | undefined;
            product: {
                id: string;
                name: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                metadata: unknown;
                category: string;
                serviceType: string;
                hidden: boolean;
                sortOrder: number;
                features: unknown;
                highlights: unknown;
                isAddOn: boolean;
                etimsItemCd: string | null;
                etimsItemClsCd: string | null;
                etimsTaxTyCd: string | null;
                etimsDefaultPrice: string | null;
                etimsPkgUnitCd: string | null;
                etimsQtyUnitCd: string | null;
            };
            productPlan: {
                id: string;
                name: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                metadata: unknown;
                currency: string | null;
                price: string | null;
                hidden: boolean;
                sortOrder: number;
                highlights: unknown;
                productId: string;
                pricingModel: string;
                billingCycle: string | null;
                setupFee: string | null;
                cost: string | null;
                costCurrency: string | null;
                commissionRate: string | null;
                commissionBase: string | null;
                commissionBaseDescription: string | null;
                planFeatures: unknown;
                isPopular: boolean;
                isRecommended: boolean;
                isDefault: boolean;
                pleskServicePlanId: string | null;
                pleskFilterId: string | null;
                pleskIpAddress: string | null;
                hostingType: string | null;
            } | null;
            team: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                slug: string;
                baseCurrency: string;
                logoUrl: string | null;
                isActive: boolean;
                createdById: string;
            } | null;
            userName: string | null;
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** Resolve product ID for Domains checkout (matches seed-planless-services). */
    getDomainsProductId: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: string | null;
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
    /** Resolve (and create if missing) the catch-all one-time services product. */
    getOneTimeServicesProductId: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: string;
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
    /** Resolve product ID for domain transfer (serviceType domain_transfer). Used for transfer checkout → createFromPayment. */
    getTransferProductId: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
        } | null;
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
    /** Get subscription by OpenProvider domain ID (for checking if domain already has a connected subscription). */
    getByOpenProviderId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            openProviderId: number;
        };
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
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
    /** Return OpenProvider domain IDs that already have a subscription (for batch check on list). */
    getOpenProviderIdsWithSubscriptions: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            openProviderIds: number[];
        };
        output: number[];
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
    /** Check if a Plesk subscription id already has a linked NiscClientSubscription (serviceRefs.pleskSubscriptionId). */
    getHasLinkedSubscriptionByPleskId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pleskSubscriptionId: string | number;
        };
        output: {
            hasLinked: boolean;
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
    /** Resolve the nisc client subscription id linked to a Plesk webspace (hosting / email detail pages). */
    getLinkedIdByPleskId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pleskSubscriptionId: string | number;
            teamSlug?: string | undefined;
            domain?: string | undefined;
        };
        output: {
            subscriptionId: string | null;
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
     * Plan and linked billing subscription for a hosting detail overview.
     * Plan falls back to the live Plesk service plan when no catalog plan is linked.
     */
    getHostingOverviewBilling: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pleskSubscriptionId: string | number;
            teamSlug?: string | undefined;
            domain?: string | undefined;
        };
        output: {
            planName: string | null;
            subscription: {
                id: string;
                status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
                billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
                expiryDate: Date | null;
                nextRenewalDate: Date | null;
                autoRenew: boolean;
                productName: string | null;
                planName: string | null;
                agreedPrice: string | null;
                agreedCurrency: string | null;
            } | null;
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
     * Live Plesk plan for a webspace, matched to catalog plans.
     * When productId is omitted, all hosting catalog products/plans/features are returned.
     */
    matchCatalogPlanForPleskWebspace: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pleskSubscriptionId?: string | number | undefined;
            domain?: string | undefined;
            productId?: string | undefined;
        };
        output: {
            plesk: {
                planId: string | null;
                planGuid: string | null;
                planName: string | null;
            } | null;
            matchedProductId: string | null;
            matchedPlanId: string | null;
            products: {
                id: string;
                name: string;
                serviceType: string;
                features: {
                    key: string;
                    label: string;
                    description?: string | undefined;
                }[];
                plans: {
                    id: string;
                    name: string;
                    price: string | null;
                    currency: string | null;
                    billingCycle: string | null;
                    sortOrder: number;
                    features: {
                        key: string;
                        label: string;
                        available: boolean;
                        value: string | null;
                        description?: string | undefined;
                    }[];
                }[];
            }[];
            plans: {
                id: string;
                name: string;
                price: string | null;
                currency: string | null;
                billingCycle: string | null;
                sortOrder: number;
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
    /** Resolve the nisc client subscription id linked to a WordPress Toolkit installation. */
    getLinkedIdByWpInstallationId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: {
            subscriptionId: string | null;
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
    /** Return Plesk subscription ids that already have a linked NiscClientSubscription (for batch check on hosting list). */
    getPleskSubscriptionIdsWithLinkedSubscription: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pleskSubscriptionIds: (string | number)[];
        };
        output: string[];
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
    /** Linked Nisc customers for Plesk hosting ids (agency hosting list: team, user, expiry). */
    getLinkedHostingCustomersByPleskIds: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pleskSubscriptionIds: (string | number)[];
        };
        output: {
            pleskSubscriptionId: string;
            teamName: string | null;
            userName: string | null;
            expiryDate: Date | null;
            planName: string | null;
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
    /** Check if a Hivelocity device id already has a linked NiscClientSubscription (serviceRefs.hivelocityDeviceId). */
    getHasLinkedSubscriptionByHivelocityDeviceId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            hivelocityDeviceId: string | number;
        };
        output: {
            hasLinked: boolean;
            subscriptionId: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED" | null;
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
    /** Return Hivelocity device ids that already have a linked NiscClientSubscription (for batch check on list views). */
    getHivelocityDeviceIdsWithLinkedSubscription: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            hivelocityDeviceIds: (string | number)[];
        };
        output: string[];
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
    /** Get active media buying product and its active plans for subscription creation. */
    getMediaBuyingProductForSubscription: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
            plans: {
                id: string;
                name: string;
                pricingModel: "FIXED" | "COMMISSION" | "USAGE";
                billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
                price: string | null;
                currency: string | null;
                agreedCommissionRate: number | null;
                agreedCommissionBase: string | null;
            }[];
        } | null;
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
    /** Check whether an ad account already has a linked media buying subscription. */
    getLinkedMediaBuyingSubscriptionByAdAccount: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            platform: "META_ADS" | "GOOGLE_ADS" | "LINKEDIN_ADS" | "INSTAGRAM_ADS";
            accountId: string;
        };
        output: {
            hasLinkedSubscription: boolean;
            subscriptionId: string | null;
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
    /** Create a team-linked media buying subscription for a specific ad account. */
    createMediaBuyingSubscription: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            teamId: string;
            productPlanId: string;
            platform: "META_ADS" | "GOOGLE_ADS" | "LINKEDIN_ADS" | "INSTAGRAM_ADS";
            accountId: string;
            adServingFee: string;
            adServingFeeCurrency: "KES" | "USD" | "EUR";
            accountName?: string | undefined;
        };
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** Active SEO product + plans (Search Console / GA4 subscriptions share this product; scope is stored in serviceRefs). */
    getSeoProductForSubscription: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
            plans: {
                id: string;
                name: string;
                pricingModel: "FIXED" | "COMMISSION" | "USAGE";
                billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
                price: string | null;
                currency: string | null;
                agreedCommissionRate: number | null;
                agreedCommissionBase: string | null;
            }[];
        } | null;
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
    /** Whether this Search Console site or GA4 property already has an SEO subscription row. */
    getLinkedSeoSubscriptionByResource: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            scope: "SEARCH_CONSOLE";
            searchConsoleSiteUrl: string;
        } | {
            scope: "GA4";
            ga4PropertyId: string;
        };
        output: {
            hasLinkedSubscription: boolean;
            subscriptionId: string | null;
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
    /** Create a team SEO subscription for Search Console (site URL) or GA4 (property id) - one subscription per tab integration. */
    createSeoSubscription: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            scope: "SEARCH_CONSOLE";
            teamId: string;
            productPlanId: string;
            searchConsoleSiteUrl: string;
            managementFee: string;
            managementFeeCurrency: "KES" | "USD" | "EUR";
        } | {
            scope: "GA4";
            teamId: string;
            productPlanId: string;
            ga4PropertyId: string;
            managementFee: string;
            managementFeeCurrency: "KES" | "USD" | "EUR";
            ga4DisplayName?: string | undefined;
        };
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** Return ad account IDs linked to media buying subscriptions for a team/platform. */
    listLinkedAdAccountsForTeam: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
            platform: "META_ADS" | "GOOGLE_ADS" | "LINKEDIN_ADS" | "INSTAGRAM_ADS";
        };
        output: string[];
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
    /** Return linked ad accounts (id + name) from media buying subscriptions for a team/platform. */
    listLinkedAdAccountsForTeamDetailed: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
            platform: "META_ADS" | "GOOGLE_ADS" | "LINKEDIN_ADS" | "INSTAGRAM_ADS";
        };
        output: {
            accountId: string;
            accountName: string | null;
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
    /** Create a new subscription */
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            productId: string;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            name?: string | undefined;
            userId?: string | undefined;
            teamId?: string | undefined;
            productPlanId?: string | undefined;
            orderId?: string | undefined;
            subscribedBy?: string | undefined;
            recordedBy?: string | undefined;
            status?: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED" | undefined;
            subscriptionDate?: unknown;
            billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | undefined;
            nextRenewalDate?: unknown;
            expiryDate?: unknown;
            autoRenew?: boolean | undefined;
            agreedPrice?: string | undefined;
            agreedCurrency?: string | undefined;
            agreedCost?: string | undefined;
            agreedCostCurrency?: string | undefined;
            providerCost?: string | undefined;
            providerCostCurrency?: string | undefined;
            agreedCommissionRate?: number | undefined;
            agreedCommissionBase?: string | undefined;
            primaryDomain?: string | undefined;
            pleskFilterId?: string | undefined;
            pleskOwnerId?: string | undefined;
            pleskFtpLogin?: string | undefined;
            pleskFtpPassword?: string | undefined;
            hostingType?: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | undefined;
            openProviderId?: number | undefined;
            domainAuthCode?: string | undefined;
            nameserverGroupId?: string | undefined;
            wpInstallationId?: number | undefined;
            serviceRefs?: Record<string, string | string[]> | undefined;
            hostingSubscriptionId?: string | undefined;
            notes?: string | undefined;
            metadata?: Record<string, unknown> | undefined;
            progressPercent?: number | null | undefined;
            progressStatus?: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null | undefined;
        };
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** Create a non-renewable custom service with a free-text name, optional dates, and progress tracking. */
    createOneTimeService: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            teamId: string;
            status?: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED" | undefined;
            subscriptionDate?: unknown;
            expiryDate?: unknown;
            nextRenewalDate?: unknown;
            agreedPrice?: string | undefined;
            agreedCurrency?: string | undefined;
            progressPercent?: number | undefined;
            progressStatus?: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | undefined;
            initialNote?: string | undefined;
        };
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** Update delivery progress for a one-time (or progress-tracked) service. Agency only. */
    updateProgress: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            progressPercent?: number | undefined;
            progressStatus?: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | undefined;
        };
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** List delivery notes for a subscription (newest first). */
    listNotes: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            subscriptionId: string;
        };
        output: {
            id: string;
            subscriptionId: string;
            userId: string;
            userName: string | null;
            content: string;
            createdAt: Date;
            updatedAt: Date;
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
    /** Add a delivery note. Agency only. */
    addNote: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            subscriptionId: string;
            content: string;
        };
        output: {
            id: string;
            subscriptionId: string;
            userId: string;
            userName: string | null;
            content: string;
            createdAt: Date;
            updatedAt: Date;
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
    /** Edit a delivery note. Agency only. */
    updateNote: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            content: string;
        };
        output: {
            id: string;
            subscriptionId: string;
            userId: string;
            userName: string | null;
            content: string;
            createdAt: Date;
            updatedAt: Date;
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
    /** Delete a delivery note. Agency only. */
    deleteNote: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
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
    /** Update a subscription */
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string | null | undefined;
            userId?: string | null | undefined;
            teamId?: string | null | undefined;
            productPlanId?: string | null | undefined;
            status?: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED" | undefined;
            subscriptionDate?: unknown;
            billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | undefined;
            nextRenewalDate?: unknown;
            expiryDate?: unknown;
            autoRenew?: boolean | undefined;
            agreedPrice?: string | null | undefined;
            agreedCurrency?: string | undefined;
            agreedCommissionRate?: number | null | undefined;
            agreedCommissionBase?: string | null | undefined;
            primaryDomain?: string | null | undefined;
            pleskFilterId?: string | undefined;
            pleskOwnerId?: string | undefined;
            pleskFtpLogin?: string | undefined;
            pleskFtpPassword?: string | undefined;
            hostingType?: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null | undefined;
            openProviderId?: number | undefined;
            domainAuthCode?: string | undefined;
            nameserverGroupId?: string | undefined;
            wpInstallationId?: number | undefined;
            serviceRefs?: Record<string, string | string[]> | undefined;
            notes?: string | null | undefined;
            metadata?: Record<string, unknown> | undefined;
            progressPercent?: number | null | undefined;
            progressStatus?: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null | undefined;
        };
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** Higher catalog plans for the same product, ranked by sortOrder. Downgrades are never returned. */
    listUpgradePlans: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            subscriptionId: string;
            teamSlug?: string | undefined;
        };
        output: {
            upgradeable: boolean;
            reason: string | null;
            currentPlan: {
                id: string;
                name: string;
                price: string | null;
                currency: string | null;
                billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            } | null;
            currentPrice: string | null;
            currentCurrency: string | null;
            currentPlanId: string | null;
            minSortOrder: number;
            productId: string;
            productName: string;
            teamId: string | null;
            primaryDomain: string | null;
            requiresPleskSwitch: boolean;
            plans: {
                id: string;
                name: string;
                description: string | null;
                price: string | null;
                currency: string | null;
                billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
                pricingModel: "FIXED" | "COMMISSION" | "USAGE";
                isPopular: boolean;
                isRecommended: boolean;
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
    /** Hosting details: resolve the linked subscription and its upgrade options in one DB round-trip. */
    listUpgradePlansByPleskId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pleskSubscriptionId: string | number;
            teamSlug?: string | undefined;
            domain?: string | undefined;
        };
        output: {
            upgradeable: boolean;
            reason: string | null;
            currentPlan: {
                id: string;
                name: string;
                price: string | null;
                currency: string | null;
                billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            } | null;
            currentPrice: string | null;
            currentCurrency: string | null;
            currentPlanId: string | null;
            minSortOrder: number;
            productId: string;
            productName: string;
            teamId: string | null;
            primaryDomain: string | null;
            requiresPleskSwitch: boolean;
            plans: {
                id: string;
                name: string;
                description: string | null;
                price: string | null;
                currency: string | null;
                billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
                pricingModel: "FIXED" | "COMMISSION" | "USAGE";
                isPopular: boolean;
                isRecommended: boolean;
            }[];
            subscriptionId: string | null;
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
    /** Cancel a subscription */
    cancel: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            reason?: string | undefined;
        };
        output: {
            id: string;
            name: string | null;
            userId: string | null;
            teamId: string | null;
            productId: string;
            productPlanId: string | null;
            orderId: string | null;
            subscribedBy: string | null;
            recordedBy: string | null;
            status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
            subscriptionDate: Date | null;
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
            nextRenewalDate: Date | null;
            expiryDate: Date | null;
            autoRenew: boolean;
            pricingModel: "FIXED" | "COMMISSION" | "USAGE";
            agreedPrice: string | null;
            agreedCurrency: string | null;
            agreedCommissionRate: unknown;
            agreedCommissionBase: string | null;
            primaryDomain: string | null;
            pleskFilterId: string | null;
            pleskOwnerId: string | null;
            pleskFtpLogin: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            openProviderId: number | null;
            domainAuthCode: string | null;
            nameserverGroupId: string | null;
            wpInstallationId: number | null;
            serviceRefs: unknown;
            hostingSubscriptionId: string | null;
            notes: string | null;
            metadata: unknown;
            progressPercent: number | null;
            progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** Permanently delete a subscription (agency super admin only). */
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            success: true;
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
    /** Send a service renewal reminder email. Grace period: 7 days before suspension for most services; for domains, suspension is immediate. */
    sendRenewalEmail: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            subscriptionId: string;
            to: string;
            ccOrBcc?: {
                type: "cc" | "bcc";
                email: string;
            } | undefined;
        };
        output: {
            sent: boolean;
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
    /** Record a renewal for a subscription */
    renew: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            subscriptionId: string;
            renewalType: "DOMAIN" | "HOSTING" | "FIXED_BILLING";
            renewalDate: unknown;
            renewedBy?: string | undefined;
            newExpiryDate?: unknown;
            newNextRenewalDate?: unknown;
            billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | undefined;
            status?: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED" | undefined;
            renewalPrice?: string | undefined;
            renewalCurrency?: string | undefined;
            externalRenewalId?: string | undefined;
            orderId?: string | undefined;
            invoiceId?: string | undefined;
            notes?: string | undefined;
        };
        output: {
            renewalId: string;
            subscription: {
                id: string;
                name: string | null;
                userId: string | null;
                teamId: string | null;
                productId: string;
                productPlanId: string | null;
                orderId: string | null;
                subscribedBy: string | null;
                recordedBy: string | null;
                status: "ACTIVE" | "PENDING" | "PROCESSING" | "FAILED" | "SUSPENDED" | "CANCELLED" | "EXPIRED" | "UPGRADED" | "DOWNGRADED";
                subscriptionDate: Date | null;
                billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "ONE_TIME" | null;
                nextRenewalDate: Date | null;
                expiryDate: Date | null;
                autoRenew: boolean;
                pricingModel: "FIXED" | "COMMISSION" | "USAGE";
                agreedPrice: string | null;
                agreedCurrency: string | null;
                agreedCommissionRate: unknown;
                agreedCommissionBase: string | null;
                primaryDomain: string | null;
                pleskFilterId: string | null;
                pleskOwnerId: string | null;
                pleskFtpLogin: string | null;
                hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
                openProviderId: number | null;
                domainAuthCode: string | null;
                nameserverGroupId: string | null;
                wpInstallationId: number | null;
                serviceRefs: unknown;
                hostingSubscriptionId: string | null;
                notes: string | null;
                metadata: unknown;
                progressPercent: number | null;
                progressStatus: "COMPLETED" | "IN_PROGRESS" | "NOT_STARTED" | "ON_HOLD" | "BLOCKED" | null;
                createdAt: Date;
                updatedAt: Date;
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
    /** Record a new commission entry for a COMMISSION subscription */
    recordCommission: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            subscriptionId: string;
            period: string;
            baseAmount: number;
            baseAmountDescription?: string | undefined;
            currency?: string | undefined;
            notes?: string | undefined;
        };
        output: {
            id: string;
            subscriptionId: string;
            productPlanId: string;
            teamId: string | null;
            period: string;
            baseAmount: unknown;
            baseAmountDescription: string | null;
            commissionRate: unknown;
            commissionAmount: unknown;
            currency: string;
            status: "DRAFT" | "PAID" | "INVOICED" | "WAIVED";
            invoiceId: string | null;
            notes: string | null;
            createdBy: string;
            createdAt: Date;
            updatedAt: Date;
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
    /** List commission entries with optional filters */
    getCommissionEntries: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            subscriptionId?: string | undefined;
            teamId?: string | undefined;
            status?: "DRAFT" | "PAID" | "INVOICED" | "WAIVED" | undefined;
            periodFrom?: string | undefined;
            periodTo?: string | undefined;
        } | undefined;
        output: {
            id: string;
            subscriptionId: string;
            productPlanId: string;
            teamId: string | null;
            period: string;
            baseAmount: unknown;
            baseAmountDescription: string | null;
            commissionRate: unknown;
            commissionAmount: unknown;
            currency: string;
            status: "DRAFT" | "PAID" | "INVOICED" | "WAIVED";
            invoiceId: string | null;
            notes: string | null;
            createdBy: string;
            createdAt: Date;
            updatedAt: Date;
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
    /** Update a commission entry status (DRAFT → INVOICED → PAID / WAIVED) */
    updateCommissionEntry: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            status: "DRAFT" | "PAID" | "INVOICED" | "WAIVED";
            invoiceId?: string | undefined;
            notes?: string | undefined;
        };
        output: {
            id: string;
            subscriptionId: string;
            productPlanId: string;
            teamId: string | null;
            period: string;
            baseAmount: unknown;
            baseAmountDescription: string | null;
            commissionRate: unknown;
            commissionAmount: unknown;
            currency: string;
            status: "DRAFT" | "PAID" | "INVOICED" | "WAIVED";
            invoiceId: string | null;
            notes: string | null;
            createdBy: string;
            createdAt: Date;
            updatedAt: Date;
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
    /** List domain subscriptions for a user/team (product.serviceType === "domain_registration"). Used for domain dropdown in Nisc orders. */
    getDomainSubscriptions: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId?: string | undefined;
            teamId?: string | undefined;
        };
        output: {
            id: string;
            name: string | null;
            primaryDomain: string | null;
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
     * Agency-only: enqueue (or run inline) the subscription renewal reminder job.
     * Same work as the daily 00:00 UTC QStash schedule.
     */
    runRenewalReminderCron: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            allowInline?: boolean | undefined;
            force?: boolean | undefined;
        } | undefined;
        output: {
            queued: boolean;
            runId: string;
            messageId?: string | undefined;
            scheduleId?: string | undefined;
            inline?: {
                scanned: number;
                sent: number;
                skipped: number;
                failed: number;
                hasMore: boolean;
                status: string;
            } | undefined;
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
    /** Agency-only: live status of the renewal reminder cron + latest run. */
    getRenewalReminderCronStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            enabled: boolean;
            isRunning: boolean;
            isStale: boolean;
            activeRunId: string | null;
            schedule: {
                configured: boolean;
                scheduleId: string;
                cron: string;
                destination: string | null;
                isPaused: boolean | null;
                scheduleExists: boolean;
                error: string | null;
            };
            latestRun: {
                id: string;
                source: string;
                status: string;
                scanned: number;
                sent: number;
                skipped: number;
                failed: number;
                summary: string | null;
                lastError: string | null;
                startedAt: Date | null;
                finishedAt: Date | null;
                heartbeatAt: Date | null;
                createdAt: Date;
                triggeredByUserId: string | null;
            } | null;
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
    /** Agency-only: paginated history of renewal reminder cron runs. */
    listRenewalReminderCronRuns: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            limit?: number | undefined;
            cursor?: string | undefined;
        } | undefined;
        output: {
            runs: {
                id: string;
                source: string;
                status: string;
                scanned: number;
                sent: number;
                skipped: number;
                failed: number;
                batchCount: number;
                summary: string | null;
                lastError: string | null;
                startedAt: Date | null;
                finishedAt: Date | null;
                heartbeatAt: Date | null;
                createdAt: Date;
                triggeredByUserId: string | null;
                qstashMessageId: string | null;
            }[];
            nextCursor: string | null;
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
    /** Agency-only: one cron run with per-subscription item logs. */
    getRenewalReminderCronRun: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            runId: string;
        };
        output: {
            run: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                metadata: Record<string, unknown> | null;
                source: string;
                summary: string | null;
                qstashMessageId: string | null;
                startedAt: Date | null;
                lastError: string | null;
                heartbeatAt: Date | null;
                jobKey: string;
                triggeredByUserId: string | null;
                scanned: number;
                sent: number;
                skipped: number;
                failed: number;
                currentOffset: number;
                batchCount: number;
                finishedAt: Date | null;
            };
            items: {
                id: string;
                runId: string;
                subscriptionId: string | null;
                outcome: string;
                skipReason: string | null;
                emailTo: string | null;
                subject: string | null;
                error: string | null;
                subscriptionName: string | null;
                productName: string | null;
                expiryDate: Date | null;
                metadata: Record<string, unknown> | null;
                createdAt: Date;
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
    setRenewalReminderCronEnabled: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            enabled: boolean;
        };
        output: {
            enabled: boolean;
            changed: boolean;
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
    listRenewalReminderCronActivity: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            limit?: number | undefined;
        } | undefined;
        output: {
            items: {
                id: string;
                action: string;
                createdAt: Date;
                userId: string | null;
                userName: string | null;
                userEmail: string | null;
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
    /** Agency super admin: current Zeepo AI token balance for a subscription. */
    getZeepoAiWallet: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            subscriptionId: string;
        };
        output: {
            tokensLabel: string;
            subscriptionId: string;
            subscriptionUsageId: string;
            teamId: string;
            tokens: number;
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
    /** Agency super admin: add or remove tokens on a Zeepo AI subscription. */
    adjustZeepoAiWallet: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            subscriptionId: string;
            tokens: number;
            direction: "add" | "remove";
            reason?: string | undefined;
        };
        output: {
            tokens: number;
            balanceBefore: number;
            balanceAfter: number;
            direction: "CREDIT" | "DEBIT";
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
    /** Agency super admin: token add/remove history for a Zeepo AI subscription. */
    listZeepoAiWalletLogs: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            subscriptionId: string;
            limit?: number | undefined;
        };
        output: import("../lib/zeepo-ai-tokens").ZeepoAiWalletLogEntry[];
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
