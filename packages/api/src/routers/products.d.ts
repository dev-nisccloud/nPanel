export declare const productsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /** List all products with optional filtering (cached via Upstash Redis). Public catalog read. */
    getAll: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            category?: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING" | undefined;
            serviceType?: string | undefined;
            isActive?: boolean | undefined;
        } | undefined;
        output: {
            id: string;
            name: string;
            description: string | null;
            category: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING";
            serviceType: string;
            isActive: boolean;
            sortOrder: number;
            features: unknown[];
            highlights: string[];
            metadata: unknown;
            etimsItemCd: string | null;
            etimsItemClsCd: string | null;
            etimsTaxTyCd: "A" | "B" | "C" | "D" | "E" | null;
            etimsDefaultPrice: string | null;
            etimsPkgUnitCd: string | null;
            etimsQtyUnitCd: string | null;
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
    /** Get a single product by ID, optionally including its plans (cached via Upstash Redis) */
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
            includePlans?: boolean | undefined;
        };
        output: {
            plans?: any;
            id: string;
            name: string;
            description: string | null;
            category: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING";
            serviceType: string;
            isActive: boolean;
            sortOrder: number;
            features: unknown[];
            highlights: string[];
            metadata: unknown;
            etimsItemCd: string | null;
            etimsItemClsCd: string | null;
            etimsTaxTyCd: "A" | "B" | "C" | "D" | "E" | null;
            etimsDefaultPrice: string | null;
            etimsPkgUnitCd: string | null;
            etimsQtyUnitCd: string | null;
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
    /** Get add-on products for a base product (cached via Upstash Redis) */
    getAddOnsForProduct: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            baseProductId: string;
        };
        output: {
            product: {
                id: string;
                name: string;
                description: string | null;
                category: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING";
                serviceType: string;
                isActive: boolean;
                sortOrder: number;
                features: unknown[];
                highlights: string[];
                metadata: unknown;
                etimsItemCd: string | null;
                etimsItemClsCd: string | null;
                etimsTaxTyCd: "A" | "B" | "C" | "D" | "E" | null;
                etimsDefaultPrice: string | null;
                etimsPkgUnitCd: string | null;
                etimsQtyUnitCd: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
            plans: unknown[];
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
    /** Get products whose name contains "hosting" (cached via Upstash Redis) */
    getHostingProductsForUpsell: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            product: {
                id: string;
                name: string;
                description: string | null;
                category: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING";
                serviceType: string;
                isActive: boolean;
                sortOrder: number;
                features: unknown[];
                highlights: string[];
                metadata: unknown;
                etimsItemCd: string | null;
                etimsItemClsCd: string | null;
                etimsTaxTyCd: "A" | "B" | "C" | "D" | "E" | null;
                etimsDefaultPrice: string | null;
                etimsPkgUnitCd: string | null;
                etimsQtyUnitCd: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
            plans: unknown[];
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
    /** Get plans for pricing table from products named "web hosting" or "website hosting" (case-insensitive). Returns product-level feature list (table rows) and plans with per-feature values (enabled + valueOverride exactly as stored, no number conversion). */
    getHostingPlansForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            description: string | null;
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            plans: {
                id: string;
                name: string;
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /** Get plans for pricing table from products named "email hosting" (case-insensitive). Same shape as getHostingPlansForPricing. */
    getEmailHostingPlansForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            description: string | null;
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            plans: {
                id: string;
                name: string;
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /** Get plans for pricing table from products named "wordpress hosting" or "wordpress managed" (case-insensitive). Same shape as getHostingPlansForPricing. */
    getWordPressPlansForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            description: string | null;
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            plans: {
                id: string;
                name: string;
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /**
     * Digital marketing upsell catalog (category MARKETING) for domain checkout.
     * Returns each active product with fixed-price plans; excludes add-ons.
     */
    getDigitalMarketingPlansForUpsell: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            products: {
                id: string;
                name: string;
                description: string | null;
                plans: {
                    id: string;
                    name: string;
                    niscPrice: string | null;
                    niscCurrency: string;
                    billingCycle: string;
                    isPopular: boolean;
                    isRecommended: boolean;
                    productId: string;
                    productName: string;
                    featureValues: {
                        available: boolean;
                        valueOverride: string | null;
                    }[];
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
    /** Plans for the SEO pricing table: active, listed FIXED plans on the SEO product. */
    getSeoPlansForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            plans: {
                id: string;
                name: string;
                description: string | null;
                highlights: string[];
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /** Plans for the social media pricing table: active, listed FIXED plans on the social media product. */
    getSocialMediaPlansForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            plans: {
                id: string;
                name: string;
                description: string | null;
                highlights: string[];
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /** Zepo AI token packs for the website: listed top-up plans with their token grant. */
    getZeepoAiTokenPacksForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            welcomeTokenGrant: number;
            packs: {
                id: string;
                name: string;
                description: string | null;
                tokens: number;
                price: string;
                currency: string;
                isPopular: boolean;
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
    /** Agency-only Enterprise plans, priced per client on the Create subscription screen. */
    getAgencyEnterprisePlans: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            serviceTypes: string[];
        };
        output: {
            billingCycle: string;
            currency: string;
            id: string;
            name: string;
            productId: string;
            productName: string;
            serviceType: string;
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
    /** Media buying customer pricing (Meta / Google / LinkedIn). COMMISSION plans only. */
    getMediaBuyingPlansForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            productName: string;
            plans: {
                id: string;
                name: string;
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                pricingModel: "FIXED" | "COMMISSION";
                commissionRate: number | null;
                commissionBase: string | null;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /**
     * Creative / design customer pricing (e.g. Creative Assets empty state). Matches products whose name
     * contains "creatives design", "creative_design", or "creatives_design" (case-insensitive).
     * Same output shape as getHostingPlansForPricing.
     */
    getCreativesDesignPlansForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            plans: {
                id: string;
                name: string;
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /**
     * Plans for the Nisc Email Marketing customer app pricing table. Matches products named
     * "Nisc Email Marketing" or "Email Marketing" (case-insensitive, substring). Same output shape
     * as getHostingPlansForPricing.
     */
    getNiscEmailMarketingPlansForPricing: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            productFeatures: {
                key: string;
                label: string;
                description?: string | undefined;
            }[];
            plans: {
                id: string;
                name: string;
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /** Get plans for pricing by marketplace slug. Searches products by name using slug-derived or predefined search terms (e.g. website-hosting → "website hosting", "web hosting"). Same output shape as getHostingPlansForPricing. */
    getPlansForPricingBySlug: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            slug: string;
        };
        output: {
            productFeatures: {
                key: string;
                label: string;
            }[];
            plans: {
                id: string;
                name: string;
                niscPrice: string | null;
                niscCurrency: string;
                billingCycle: string;
                isPopular: boolean;
                isRecommended: boolean;
                productId: string;
                productName: string;
                featureValues: {
                    available: boolean;
                    valueOverride: string | null;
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
    /** Create a new product */
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            category: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING";
            serviceType: string;
            description?: string | undefined;
            isActive?: boolean | undefined;
            sortOrder?: number | undefined;
            features?: {
                key: string;
                label: string;
                description?: string | undefined;
            }[] | undefined;
            highlights?: string[] | undefined;
            metadata?: Record<string, unknown> | undefined;
            etimsItemCd?: string | null | undefined;
            etimsItemClsCd?: string | null | undefined;
            etimsTaxTyCd?: "A" | "B" | "C" | "D" | "E" | null | undefined;
            etimsDefaultPrice?: string | null | undefined;
            etimsPkgUnitCd?: string | null | undefined;
            etimsQtyUnitCd?: string | null | undefined;
        };
        output: {
            id: string;
            name: string;
            description: string | null;
            category: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING";
            serviceType: string;
            isActive: boolean;
            sortOrder: number;
            features: unknown[];
            highlights: string[];
            metadata: unknown;
            etimsItemCd: string | null;
            etimsItemClsCd: string | null;
            etimsTaxTyCd: "A" | "B" | "C" | "D" | "E" | null;
            etimsDefaultPrice: string | null;
            etimsPkgUnitCd: string | null;
            etimsQtyUnitCd: string | null;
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
    /** Update an existing product */
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string | undefined;
            description?: string | undefined;
            category?: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING" | undefined;
            serviceType?: string | undefined;
            isActive?: boolean | undefined;
            sortOrder?: number | undefined;
            features?: {
                key: string;
                label: string;
                description?: string | undefined;
            }[] | undefined;
            highlights?: string[] | undefined;
            metadata?: Record<string, unknown> | undefined;
            etimsItemCd?: string | null | undefined;
            etimsItemClsCd?: string | null | undefined;
            etimsTaxTyCd?: "A" | "B" | "C" | "D" | "E" | null | undefined;
            etimsDefaultPrice?: string | null | undefined;
            etimsPkgUnitCd?: string | null | undefined;
            etimsQtyUnitCd?: string | null | undefined;
        };
        output: {
            id: string;
            name: string;
            description: string | null;
            category: "AI" | "CUSTOM" | "CLOUD" | "MARKETING" | "CONSULTING";
            serviceType: string;
            isActive: boolean;
            sortOrder: number;
            features: unknown[];
            highlights: string[];
            metadata: unknown;
            etimsItemCd: string | null;
            etimsItemClsCd: string | null;
            etimsTaxTyCd: "A" | "B" | "C" | "D" | "E" | null;
            etimsDefaultPrice: string | null;
            etimsPkgUnitCd: string | null;
            etimsQtyUnitCd: string | null;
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
    /**
     * Deactivate a Nisc product on KRA eTIMS (useYn=N) and clear local eTIMS fields.
     * Agency super admin only.
     */
    unregisterFromKra: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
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
    /** Permanently delete a product from the database. Only allowed when product is inactive and has no subscriptions. */
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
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
    /** Get default (or first) active plan ID for a product. Used when creating orders from payment (e.g. domain registration). */
    getDefaultPlanIdForProduct: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            productId: string;
        };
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
    /** Get a single plan by ID */
    getPlanById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            productId: string;
            name: string;
            description: string | null;
            pricingModel: "FIXED" | "COMMISSION";
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | null;
            price: string | null;
            currency: string | null;
            setupFee: string | null;
            commissionRate: unknown;
            commissionBase: string | null;
            commissionBaseDescription: string | null;
            planFeatures: unknown[];
            highlights: string[];
            isPopular: boolean;
            isRecommended: boolean;
            isActive: boolean;
            isDefault: boolean;
            sortOrder: number;
            pleskServicePlanId: string | null;
            pleskFilterId: string | null;
            pleskIpAddress: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            metadata: unknown;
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
    /** Create a new plan within a product */
    createPlan: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            productId: string;
            name: string;
            pricingModel: "FIXED" | "COMMISSION";
            description?: string | undefined;
            billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | undefined;
            price?: string | undefined;
            currency?: string | undefined;
            setupFee?: string | undefined;
            commissionRate?: number | undefined;
            commissionBase?: string | undefined;
            commissionBaseDescription?: string | undefined;
            planFeatures?: {
                key: string;
                available: boolean;
                valueOverride?: string | undefined;
            }[] | undefined;
            highlights?: string[] | undefined;
            isPopular?: boolean | undefined;
            isRecommended?: boolean | undefined;
            isActive?: boolean | undefined;
            isDefault?: boolean | undefined;
            sortOrder?: number | undefined;
            pleskServicePlanId?: string | undefined;
            pleskFilterId?: string | undefined;
            pleskIpAddress?: string | undefined;
            hostingType?: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | undefined;
            metadata?: Record<string, unknown> | undefined;
        };
        output: {
            id: string;
            productId: string;
            name: string;
            description: string | null;
            pricingModel: "FIXED" | "COMMISSION";
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | null;
            price: string | null;
            currency: string | null;
            setupFee: string | null;
            commissionRate: unknown;
            commissionBase: string | null;
            commissionBaseDescription: string | null;
            planFeatures: unknown[];
            highlights: string[];
            isPopular: boolean;
            isRecommended: boolean;
            isActive: boolean;
            isDefault: boolean;
            sortOrder: number;
            pleskServicePlanId: string | null;
            pleskFilterId: string | null;
            pleskIpAddress: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            metadata: unknown;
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
    /** Update an existing plan */
    updatePlan: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            productId?: string | undefined;
            name?: string | undefined;
            description?: string | undefined;
            pricingModel?: "FIXED" | "COMMISSION" | undefined;
            billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | undefined;
            price?: string | undefined;
            currency?: string | undefined;
            setupFee?: string | undefined;
            commissionRate?: number | undefined;
            commissionBase?: string | undefined;
            commissionBaseDescription?: string | undefined;
            planFeatures?: {
                key: string;
                available: boolean;
                valueOverride?: string | undefined;
            }[] | undefined;
            highlights?: string[] | undefined;
            isPopular?: boolean | undefined;
            isRecommended?: boolean | undefined;
            isActive?: boolean | undefined;
            isDefault?: boolean | undefined;
            sortOrder?: number | undefined;
            pleskServicePlanId?: string | undefined;
            pleskFilterId?: string | undefined;
            pleskIpAddress?: string | undefined;
            hostingType?: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | undefined;
            metadata?: Record<string, unknown> | undefined;
        };
        output: {
            id: string;
            productId: string;
            name: string;
            description: string | null;
            pricingModel: "FIXED" | "COMMISSION";
            billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | null;
            price: string | null;
            currency: string | null;
            setupFee: string | null;
            commissionRate: unknown;
            commissionBase: string | null;
            commissionBaseDescription: string | null;
            planFeatures: unknown[];
            highlights: string[];
            isPopular: boolean;
            isRecommended: boolean;
            isActive: boolean;
            isDefault: boolean;
            sortOrder: number;
            pleskServicePlanId: string | null;
            pleskFilterId: string | null;
            pleskIpAddress: string | null;
            hostingType: "WEB_HOSTING" | "EMAIL_HOSTING" | "RESELLER_HOSTING" | "VPS_HOSTING" | "DEDICATED_HOSTING" | null;
            metadata: unknown;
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
    /** Soft-delete a plan (set isActive = false) */
    deletePlan: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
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
    listPlanUsages: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            productId?: string | undefined;
            productPlanId?: string | undefined;
            usageKind?: string | undefined;
        } | undefined;
        output: {
            id: string;
            productId: string;
            productPlanId: string;
            userId: string | null;
            teamId: string | null;
            usageKind: string;
            limitValue: string;
            overuse: "HARD" | "SOFT";
            period: string | null;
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
    getPlanUsageById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            productId: string;
            productPlanId: string;
            userId: string | null;
            teamId: string | null;
            usageKind: string;
            limitValue: string;
            overuse: "HARD" | "SOFT";
            period: string | null;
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
    createPlanUsage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            productId: string;
            productPlanId: string;
            usageKind: string;
            limitValue: string;
            overuse: "HARD" | "SOFT";
            userId?: string | undefined;
            teamId?: string | undefined;
            period?: string | undefined;
        };
        output: {
            id: string;
            productId: string;
            productPlanId: string;
            userId: string | null;
            teamId: string | null;
            usageKind: string;
            limitValue: string;
            overuse: "HARD" | "SOFT";
            period: string | null;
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
    updatePlanUsage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            userId?: string | null | undefined;
            teamId?: string | null | undefined;
            usageKind?: string | undefined;
            limitValue?: string | undefined;
            overuse?: "HARD" | "SOFT" | undefined;
            period?: string | null | undefined;
        };
        output: {
            id: string;
            productId: string;
            productPlanId: string;
            userId: string | null;
            teamId: string | null;
            usageKind: string;
            limitValue: string;
            overuse: "HARD" | "SOFT";
            period: string | null;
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
    deletePlanUsage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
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
    /**
     * Get products summary with KRA sync status
     */
    getSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            total: number;
            kraSynced: number;
            noKraSync: number;
            active: number;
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
}>>;
