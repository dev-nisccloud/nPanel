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
                    id: any;
                    name: any;
                    email: any;
                } | {
                    id: any;
                    name: any;
                    email: any;
                }[] | null;
                team: {
                    id: any;
                    name: any;
                } | {
                    id: any;
                    name: any;
                }[] | null;
                orderItems: {
                    id: any;
                    productId: any;
                    productPlanId: any;
                    productName: any;
                    planName: any;
                    serviceType: any;
                    description: any;
                    itemPrice: any;
                    itemSubtotal: any;
                    status: any;
                    provisioningError: any;
                    niscClientSubscriptionId: any;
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
                provisioningError: any;
            }[];
            processingLogs: {
                [x: string]: any;
            }[];
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            notes: string | null;
            orderNumber: string;
            subtotal: string;
            currency: string;
            metadata: unknown;
            createdBy: string | null;
            total: string;
            userId: string | null;
            teamId: string | null;
            completedAt: Date | null;
            qstashMessageId: string | null;
            invoiceNumber: string | null;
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
            invoiceId: string | null;
            sourceTotal: string | null;
            fxExpiresAt: Date | null;
            taxRate: string | null;
            niscProductPromoId: string | null;
            processedAt: Date | null;
            paymentTransactionId: string | null;
            user: {
                [x: string]: any;
            } | {
                [x: string]: any;
            }[] | null;
            team: {
                [x: string]: any;
            } | {
                [x: string]: any;
            }[] | null;
            niscProductPromo: {
                [x: string]: any;
            } | {
                [x: string]: any;
            }[] | null;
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
                billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "TRIENNIALLY" | "QUADRENNIALLY" | "ONE_TIME" | undefined;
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
            notes: string | null;
            orderNumber: string;
            subtotal: string;
            currency: string;
            metadata: unknown;
            createdBy: string | null;
            total: string;
            userId: string | null;
            teamId: string | null;
            completedAt: Date | null;
            qstashMessageId: string | null;
            failureReason: string | null;
            invoiceNumber: string | null;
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
            invoiceId: string | null;
            sourceTotal: string | null;
            fxExpiresAt: Date | null;
            taxRate: string | null;
            niscProductPromoId: string | null;
            processedAt: Date | null;
            paymentTransactionId: string | null;
            user: {
                id: any;
                name: any;
                email: any;
            } | {
                id: any;
                name: any;
                email: any;
            }[] | null;
            team: {
                id: any;
                name: any;
            } | {
                id: any;
                name: any;
            }[] | null;
            orderItems: {
                [x: string]: any;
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
                billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "TRIENNIALLY" | "QUADRENNIALLY" | "ONE_TIME" | undefined;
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
            notes: string | null;
            orderNumber: string;
            subtotal: string;
            currency: string;
            metadata: unknown;
            createdBy: string | null;
            total: string;
            userId: string | null;
            teamId: string | null;
            completedAt: Date | null;
            qstashMessageId: string | null;
            failureReason: string | null;
            invoiceNumber: string | null;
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
            invoiceId: string | null;
            sourceTotal: string | null;
            fxExpiresAt: Date | null;
            taxRate: string | null;
            niscProductPromoId: string | null;
            processedAt: Date | null;
            paymentTransactionId: string | null;
            user: {
                id: any;
                name: any;
                email: any;
            } | {
                id: any;
                name: any;
                email: any;
            }[] | null;
            team: {
                id: any;
                name: any;
            } | {
                id: any;
                name: any;
            }[] | null;
            orderItems: {
                [x: string]: any;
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
