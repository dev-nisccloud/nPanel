export declare const clientsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getAll: import("@trpc/server").TRPCQueryProcedure<{
        input: Record<string, never> | undefined;
        output: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            role: "AGENCY_USER" | "AGENCY_ADMIN" | "AGENCY_SUPER_ADMIN" | "CUSTOMER";
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
            image: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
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
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            email: string;
            role?: "AGENCY_USER" | "AGENCY_ADMIN" | "AGENCY_SUPER_ADMIN" | "CUSTOMER" | undefined;
            profile?: {
                firstName?: string | undefined;
                lastName?: string | undefined;
                phone?: string | undefined;
                address?: string | undefined;
                city?: string | undefined;
                state?: string | undefined;
                country?: string | undefined;
                postalCode?: string | undefined;
            } | undefined;
            createOrganization?: {
                name: string;
                baseCurrency?: string | undefined;
            } | undefined;
            addToOrganizations?: {
                teamId: string;
                role?: "MEMBER" | "OWNER" | "ADMIN" | "VIEWER" | undefined;
            }[] | undefined;
            generalEmailsAccepted?: boolean | null | undefined;
            invoiceEmailsAccepted?: boolean | null | undefined;
            supportEmailsAccepted?: boolean | null | undefined;
            productEmailsAccepted?: boolean | null | undefined;
            domainEmailsAccepted?: boolean | null | undefined;
            affiliateEmailsAccepted?: boolean | null | undefined;
            marketingEmailsAccepted?: boolean | null | undefined;
            smsMarketingAccepted?: boolean | null | undefined;
            adminNotes?: string | null | undefined;
            howDidYouFindUs?: string | null | undefined;
            acceptedTermsAndConditions?: boolean | null | undefined;
        };
        output: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            role: "AGENCY_USER" | "AGENCY_ADMIN" | "AGENCY_SUPER_ADMIN" | "CUSTOMER";
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
            image: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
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
            createdOrganization: {
                id: string;
                name: string;
                slug: string;
            } | null;
            addedMemberships: {
                teamId: string;
                teamName: string;
                role: "MEMBER" | "OWNER" | "ADMIN" | "VIEWER";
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
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            name?: string | undefined;
            email?: string | undefined;
            role?: "AGENCY_USER" | "AGENCY_ADMIN" | "AGENCY_SUPER_ADMIN" | "CUSTOMER" | undefined;
            generalEmailsAccepted?: boolean | null | undefined;
            invoiceEmailsAccepted?: boolean | null | undefined;
            supportEmailsAccepted?: boolean | null | undefined;
            productEmailsAccepted?: boolean | null | undefined;
            domainEmailsAccepted?: boolean | null | undefined;
            affiliateEmailsAccepted?: boolean | null | undefined;
            marketingEmailsAccepted?: boolean | null | undefined;
            smsMarketingAccepted?: boolean | null | undefined;
            adminNotes?: string | null | undefined;
            howDidYouFindUs?: string | null | undefined;
            acceptedTermsAndConditions?: boolean | null | undefined;
        };
        output: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            role: "AGENCY_USER" | "AGENCY_ADMIN" | "AGENCY_SUPER_ADMIN" | "CUSTOMER";
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
            image: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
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
    changeStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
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
    requestPasswordReset: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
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
    resetPassword: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            newPassword: string;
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
    getSessions: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            token: string;
            expiresAt: Date;
            createdAt: Date;
            updatedAt: Date;
            ipAddress: string | null;
            userAgent: string | null;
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
    getProfile: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
            address: string | null;
            city: string | null;
            state: string | null;
            country: string | null;
            postalCode: string | null;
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
    updateProfile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            name?: string | undefined;
            firstName?: string | undefined;
            lastName?: string | undefined;
            phone?: string | undefined;
            address?: string | undefined;
            city?: string | undefined;
            state?: string | undefined;
            country?: string | undefined;
            postalCode?: string | undefined;
        };
        output: {
            success: boolean;
            message?: string | undefined;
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
    getIntegrations: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            userId: string;
            platform: "PLESK" | "OPENPROVIDER" | "KENIC";
            platformCustomerId: string | null;
            isActive: boolean;
            isCreated: boolean;
            createdBy: string | null;
            createdAt: Date;
            lastSyncedAt: Date | null;
            platformData: any;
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
    createIntegration: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            platform: "PLESK" | "OPENPROVIDER";
        };
        output: {
            id: string;
            userId: string;
            platform: "PLESK" | "OPENPROVIDER" | "KENIC";
            platformCustomerId: string | null;
            isActive: boolean;
            isCreated: boolean;
            createdBy: string | null;
            createdAt: Date;
            lastSyncedAt: Date | null;
            platformData: any;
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
    checkEmailVerification: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
            integrationId: string;
        };
        output: {
            isVerified: boolean;
            status: string | null;
            email: string | null;
            handle: string | null;
            domains?: {
                domain: string;
                status: string;
                expiration_date: string | null;
                is_suspended: boolean;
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
    sendEmailVerification: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            integrationId: string;
            language?: string | undefined;
        };
        output: {
            success: boolean;
            message: string;
            verificationId?: string | null | undefined;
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
    getTeams: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            name: string;
            slug: string;
            role: string;
            isActive: boolean;
            createdAt: Date;
            logoUrl: string | null;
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
    getInvoiceBillingSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            currency: string;
            totalInvoices: number;
            totalAmount: number;
            buckets: {
                key: "draft" | "cancelled" | "paid" | "unpaid" | "refunded";
                label: string;
                count: number;
                amount: number;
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
    getInvoices: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            invoiceNumber: string | null;
            customerName: string | null;
            customerEmail: string | null;
            status: string;
            amount: string | null;
            currency: string;
            dueDate: Date | null;
            issueDate: Date | null;
            createdAt: Date;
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
    getSubscriptions: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            teamId: string | null;
            status: string;
            billingCycle: string;
            subscriptionDate: Date | null;
            nextRenewalDate: Date | null;
            autoRenew: boolean;
            notes: string | null;
            createdAt: Date;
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
    getQuotations: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            quotationNumber: string | null;
            customerName: string | null;
            customerEmail: string | null;
            status: string;
            amount: string | null;
            currency: string;
            issueDate: Date | null;
            createdAt: Date;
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
    getTransactions: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            gateway: string;
            amount: string;
            currency: string;
            status: string;
            receiptNumber: string | null;
            accountReference: string | null;
            initiatedAt: Date;
            processedAt: Date | null;
            createdAt: Date;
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
}>>;
