export declare const niscServiceOrdersRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            total: number;
            completed: number;
            failed: number;
            pending: number;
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
    getAll: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId?: string | undefined;
            teamId?: string | undefined;
            status?: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "PARTIAL" | undefined;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            orders: {
                id: string;
                orderNumber: string;
                userId: string | null;
                teamId: string | null;
                status: string;
                subtotal: string;
                total: string;
                currency: string;
                notes: string | null;
                failureReason: string | null;
                invoiceId: string | null;
                invoiceNumber: string | null;
                metadata: unknown;
                createdAt: Date;
                completedAt: Date | null;
                user: {
                    id: string;
                    name: string;
                    email: string;
                } | null;
                team: {
                    id: string;
                    name: string;
                } | null;
                orderItems: {
                    id: string;
                    productId: string;
                    productPlanId: string | null;
                    productName: string;
                    planName: string | null;
                    serviceType: string;
                    description: string | null;
                    itemPrice: string;
                    itemSubtotal: string;
                    status: string;
                    provisioningError: string | null;
                    niscClientSubscriptionId: string | null;
                }[];
            }[];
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
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            failureReason: string | null;
            orderItems: {
                provisioningError: string | null;
                id: string;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                metadata: unknown;
                productId: string;
                billingCycle: string | null;
                productPlanId: string | null;
                niscOrderId: string;
                primaryDomain: string | null;
                itemPrice: string;
                itemSubtotal: string;
                itemCurrency: string;
                provisioningErrorDetails: unknown;
                niscClientSubscriptionId: string | null;
                domainSubscriptionId: string | null;
                niscClientSubscription: {
                    id: string;
                    name: string | null;
                    status: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string | null;
                    description: string | null;
                    teamId: string | null;
                    metadata: unknown;
                    invoiceId: string | null;
                    notes: string | null;
                    recordedBy: string | null;
                    productId: string;
                    pricingModel: string;
                    billingCycle: string | null;
                    pleskFilterId: string | null;
                    hostingType: string | null;
                    productPlanId: string | null;
                    orderId: string | null;
                    niscOrderId: string | null;
                    subscribedBy: string | null;
                    subscriptionDate: Date | null;
                    nextRenewalDate: Date | null;
                    expiryDate: Date | null;
                    autoRenew: boolean;
                    upgradedToSubscriptionId: string | null;
                    upgradedAt: Date | null;
                    downgradedToSubscriptionId: string | null;
                    downgradedAt: Date | null;
                    agreedPrice: string | null;
                    agreedCurrency: string | null;
                    agreedCost: string | null;
                    agreedCostCurrency: string | null;
                    providerCost: string | null;
                    providerCostCurrency: string | null;
                    agreedCommissionRate: string | null;
                    agreedCommissionBase: string | null;
                    primaryDomain: string | null;
                    pleskOwnerId: string | null;
                    pleskFtpLogin: string | null;
                    pleskFtpPassword: string | null;
                    openProviderId: number | null;
                    domainAuthCode: string | null;
                    nameserverGroupId: string | null;
                    wpInstallationId: number | null;
                    serviceRefs: unknown;
                    hostingSubscriptionId: string | null;
                    progressPercent: number | null;
                    progressStatus: string | null;
                } | null;
                product: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string | null;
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
                    createdAt: Date;
                    updatedAt: Date;
                    description: string | null;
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
                domainSubscription: {
                    id: string;
                    name: string | null;
                    status: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string | null;
                    description: string | null;
                    teamId: string | null;
                    metadata: unknown;
                    invoiceId: string | null;
                    notes: string | null;
                    recordedBy: string | null;
                    productId: string;
                    pricingModel: string;
                    billingCycle: string | null;
                    pleskFilterId: string | null;
                    hostingType: string | null;
                    productPlanId: string | null;
                    orderId: string | null;
                    niscOrderId: string | null;
                    subscribedBy: string | null;
                    subscriptionDate: Date | null;
                    nextRenewalDate: Date | null;
                    expiryDate: Date | null;
                    autoRenew: boolean;
                    upgradedToSubscriptionId: string | null;
                    upgradedAt: Date | null;
                    downgradedToSubscriptionId: string | null;
                    downgradedAt: Date | null;
                    agreedPrice: string | null;
                    agreedCurrency: string | null;
                    agreedCost: string | null;
                    agreedCostCurrency: string | null;
                    providerCost: string | null;
                    providerCostCurrency: string | null;
                    agreedCommissionRate: string | null;
                    agreedCommissionBase: string | null;
                    primaryDomain: string | null;
                    pleskOwnerId: string | null;
                    pleskFtpLogin: string | null;
                    pleskFtpPassword: string | null;
                    openProviderId: number | null;
                    domainAuthCode: string | null;
                    nameserverGroupId: string | null;
                    wpInstallationId: number | null;
                    serviceRefs: unknown;
                    hostingSubscriptionId: string | null;
                    progressPercent: number | null;
                    progressStatus: string | null;
                } | null;
            }[];
            processingLogs: {
                id: string;
                createdAt: Date;
                niscOrderId: string;
                step: string;
                payload: unknown;
            }[];
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string | null;
            teamId: string | null;
            metadata: unknown;
            invoiceNumber: string | null;
            subtotal: string;
            currency: string;
            sourceSubtotal: string | null;
            sourceCurrency: string | null;
            fxRate: string | null;
            fxProvider: string | null;
            fxTimestamp: Date | null;
            billingCountry: string | null;
            ipCountry: string | null;
            paymentCountry: string | null;
            taxPolicyId: string | null;
            taxEvidence: unknown;
            createdBy: string | null;
            invoiceId: string | null;
            total: string;
            notes: string | null;
            completedAt: Date | null;
            orderNumber: string;
            sourceTotal: string | null;
            fxExpiresAt: Date | null;
            taxRate: string | null;
            niscProductPromoId: string | null;
            processedAt: Date | null;
            qstashMessageId: string | null;
            paymentTransactionId: string | null;
            user: {
                id: string;
                name: string;
                email: string;
                emailVerified: boolean;
                role: string;
                agencyRoleId: string | null;
                status: string;
                lastAccessedTeamId: string | null;
                lastLoginAt: Date | null;
                image: string | null;
                displayCurrency: string | null;
                displayCurrencyUpdatedAt: Date | null;
                notificationSoundEnabled: boolean | null;
                browserNotificationsEnabled: boolean | null;
                notificationSoundVolume: number | null;
                browserNotificationPermission: string | null;
                notificationPreferencesUpdatedAt: Date | null;
                generalEmailsAccepted: boolean | null;
                invoiceEmailsAccepted: boolean | null;
                supportEmailsAccepted: boolean | null;
                productEmailsAccepted: boolean | null;
                domainEmailsAccepted: boolean | null;
                affiliateEmailsAccepted: boolean | null;
                marketingEmailsAccepted: boolean | null;
                smsMarketingAccepted: boolean | null;
                adminNotes: string | null;
                howDidYouFindUs: string | null;
                acceptedTermsAndConditions: boolean | null;
                banned: boolean | null;
                banReason: string | null;
                banExpires: Date | null;
                createdAt: Date;
                updatedAt: Date;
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
            niscProductPromo: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                isActive: boolean;
                code: string;
                productId: string | null;
                productPlanId: string | null;
                discountType: string;
                discountValue: string | null;
                discountCurrency: string | null;
                startDate: Date;
                endDate: Date | null;
                usageLimit: number | null;
                usageCount: number;
                minOrderValue: string | null;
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
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            items: {
                productId: string;
                productPlanId: string;
                billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | "CUSTOM" | "ONE_TIME" | undefined;
                primaryDomain?: string | undefined;
                domainSubscriptionId?: string | undefined;
                metadata?: unknown;
            }[];
            userId?: string | undefined;
            teamId?: string | undefined;
            promoCode?: string | undefined;
            notes?: string | undefined;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string | null;
            teamId: string | null;
            metadata: unknown;
            invoiceNumber: string | null;
            subtotal: string;
            currency: string;
            sourceSubtotal: string | null;
            sourceCurrency: string | null;
            fxRate: string | null;
            fxProvider: string | null;
            fxTimestamp: Date | null;
            billingCountry: string | null;
            ipCountry: string | null;
            paymentCountry: string | null;
            taxPolicyId: string | null;
            taxEvidence: unknown;
            createdBy: string | null;
            invoiceId: string | null;
            total: string;
            notes: string | null;
            completedAt: Date | null;
            orderNumber: string;
            sourceTotal: string | null;
            fxExpiresAt: Date | null;
            taxRate: string | null;
            niscProductPromoId: string | null;
            processedAt: Date | null;
            failureReason: string | null;
            qstashMessageId: string | null;
            paymentTransactionId: string | null;
            user: {
                id: string;
                name: string;
                email: string;
            } | null;
            team: {
                id: string;
                name: string;
            } | null;
            orderItems: {
                id: string;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                metadata: unknown;
                productId: string;
                billingCycle: string | null;
                productPlanId: string | null;
                niscOrderId: string;
                primaryDomain: string | null;
                itemPrice: string;
                itemSubtotal: string;
                itemCurrency: string;
                provisioningError: string | null;
                provisioningErrorDetails: unknown;
                niscClientSubscriptionId: string | null;
                domainSubscriptionId: string | null;
                product: {
                    id: string;
                    name: string;
                    serviceType: string;
                };
                productPlan: {
                    id: string;
                    name: string;
                } | null;
            }[];
        } | undefined;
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
     * Create a Nisc order from a successful M-Pesa payment (agency: logged-in user only).
     * Verifies payment by checkoutRequestId, creates order with paymentTransactionId, enqueues processing, sends "order received" email.
     */
    createFromPayment: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            checkoutRequestId: string;
            items: {
                productId: string;
                itemPrice: string;
                itemSubtotal: string;
                productPlanId?: string | null | undefined;
                billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | "CUSTOM" | "ONE_TIME" | undefined;
                primaryDomain?: string | undefined;
                description?: string | undefined;
                domainSubscriptionId?: string | undefined;
                metadata?: Record<string, unknown> | null | undefined;
            }[];
            currency?: string | undefined;
            teamId?: string | undefined;
            billedForUserId?: string | undefined;
            skipInvoice?: boolean | undefined;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string | null;
            teamId: string | null;
            metadata: unknown;
            invoiceNumber: string | null;
            subtotal: string;
            currency: string;
            sourceSubtotal: string | null;
            sourceCurrency: string | null;
            fxRate: string | null;
            fxProvider: string | null;
            fxTimestamp: Date | null;
            billingCountry: string | null;
            ipCountry: string | null;
            paymentCountry: string | null;
            taxPolicyId: string | null;
            taxEvidence: unknown;
            createdBy: string | null;
            invoiceId: string | null;
            total: string;
            notes: string | null;
            completedAt: Date | null;
            orderNumber: string;
            sourceTotal: string | null;
            fxExpiresAt: Date | null;
            taxRate: string | null;
            niscProductPromoId: string | null;
            processedAt: Date | null;
            failureReason: string | null;
            qstashMessageId: string | null;
            paymentTransactionId: string | null;
            user: {
                id: string;
                name: string;
                email: string;
            } | null;
            team: {
                id: string;
                name: string;
            } | null;
            orderItems: {
                id: string;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                metadata: unknown;
                productId: string;
                billingCycle: string | null;
                productPlanId: string | null;
                niscOrderId: string;
                primaryDomain: string | null;
                itemPrice: string;
                itemSubtotal: string;
                itemCurrency: string;
                provisioningError: string | null;
                provisioningErrorDetails: unknown;
                niscClientSubscriptionId: string | null;
                domainSubscriptionId: string | null;
                product: {
                    id: string;
                    name: string;
                    serviceType: string;
                };
                productPlan: {
                    id: string;
                    name: string;
                } | null;
            }[];
        } | undefined;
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
     * Move this order and every subscription it created onto another organization.
     * The order user becomes that organization's owner (or its creator).
     */
    reassignSubscriptions: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            niscOrderId: string;
            teamId: string;
        };
        output: {
            updated: number;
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
    getNotificationDraft: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            to: string;
            name: string;
            hasPayment: boolean;
            invoiceNumber: string | null;
            kraStatus: string | null;
            kraSynced: boolean;
            kraBlocksSend: boolean;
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
    resendNotifications: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            niscOrderId: string;
            kinds: ("invoice" | "payment_receipt" | "order_received" | "order_confirmation")[];
            to: string;
            cc?: string | undefined;
            bcc?: string | undefined;
            sendInvoiceAnyway?: boolean | undefined;
        };
        output: {
            results: import("../lib/nisc-order-resend-notifications").NiscResendResult[];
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
    retry: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            niscOrderId: string;
            transferAuthCodes?: {
                orderItemId: string;
                authCode: string;
            }[] | undefined;
        };
        output: {
            success: boolean;
            niscOrderId: string;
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
     * Create order from a SUCCESS Jenga card payment using metadata stored at initiate time.
     * Used by the post-redirect return page so the closed dialog payload is not required.
     */
    createFromJengaPayment: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            orderReference: string;
        };
        output: unknown;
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
