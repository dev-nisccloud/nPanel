import { type Context } from "../../trpc";
export declare const quotationsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: Context;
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
            status?: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED" | undefined;
            search?: string | undefined;
            customerGroupKey?: string | undefined;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            quotations: {
                id: string;
                status: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED";
                currency: string;
                createdAt: string | Date;
                updatedAt: string | Date;
                quotationNumber?: string | null | undefined;
                customerName?: string | null | undefined;
                customerEmail?: string | null | undefined;
                linkedUserId?: string | null | undefined;
                amount?: string | null | undefined;
                subtotal?: string | null | undefined;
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
    /** Quotations issued to members of an organization (linked user or customer email). */
    listByTeam: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId: string;
            limit?: number | undefined;
        };
        output: {
            quotations: {
                id: string;
                status: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED";
                currency: string;
                createdAt: string | Date;
                updatedAt: string | Date;
                quotationNumber?: string | null | undefined;
                customerName?: string | null | undefined;
                customerEmail?: string | null | undefined;
                linkedUserId?: string | null | undefined;
                amount?: string | null | undefined;
                subtotal?: string | null | undefined;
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
    listCustomersSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            search?: string | undefined;
        };
        output: {
            customers: {
                customerGroupKey: string;
                quotationCount: number;
                openCount: number;
                lastQuotationAt: string | Date | null;
                customerName?: string | null | undefined;
                customerEmail?: string | null | undefined;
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
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED";
            currency: string;
            createdAt: string | Date;
            updatedAt: string | Date;
            issueDate: string | Date | null;
            lineItems: {
                position: number;
                id: string;
                createdAt: string | Date;
                updatedAt: string | Date;
                name?: string | null | undefined;
                description?: string | null | undefined;
                quantity?: number | null | undefined;
                unit?: string | null | undefined;
                price?: string | null | undefined;
                discount?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            quotationNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            note?: string | null | undefined;
            internalNote?: string | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: string | Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
                ipAddress?: string | null | undefined;
                userAgent?: string | null | undefined;
            }[] | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            noteDetails?: Record<string, unknown> | unknown[] | null | undefined;
            template?: Record<string, unknown> | unknown[] | null | undefined;
            topBlock?: Record<string, unknown> | unknown[] | null | undefined;
            bottomBlock?: Record<string, unknown> | unknown[] | null | undefined;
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
    getNextQuotationNumber: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            quotationNumber: string;
            nextNumber: number;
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
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            noteDetails?: Record<string, unknown> | unknown[] | null | undefined;
            template?: Record<string, unknown> | unknown[] | null | undefined;
            topBlock?: Record<string, unknown> | unknown[] | null | undefined;
            bottomBlock?: Record<string, unknown> | unknown[] | null | undefined;
            status?: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED" | undefined;
            token?: string | undefined;
            lineItems?: {
                id?: string | undefined;
                position?: number | undefined;
                name?: string | null | undefined;
                description?: string | null | undefined;
                quantity?: number | null | undefined;
                unit?: string | null | undefined;
                price?: string | null | undefined;
                discount?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[] | undefined;
            id?: string | undefined;
            quotationNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: unknown;
            currency?: string | undefined;
            issueDate?: unknown;
            note?: unknown;
            internalNote?: unknown;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            createdBy?: string | undefined;
            updatedBy?: string | null | undefined;
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED";
            currency: string;
            createdAt: string | Date;
            updatedAt: string | Date;
            issueDate: string | Date | null;
            lineItems: {
                position: number;
                id: string;
                createdAt: string | Date;
                updatedAt: string | Date;
                name?: string | null | undefined;
                description?: string | null | undefined;
                quantity?: number | null | undefined;
                unit?: string | null | undefined;
                price?: string | null | undefined;
                discount?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            quotationNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            note?: string | null | undefined;
            internalNote?: string | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: string | Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
                ipAddress?: string | null | undefined;
                userAgent?: string | null | undefined;
            }[] | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            noteDetails?: Record<string, unknown> | unknown[] | null | undefined;
            template?: Record<string, unknown> | unknown[] | null | undefined;
            topBlock?: Record<string, unknown> | unknown[] | null | undefined;
            bottomBlock?: Record<string, unknown> | unknown[] | null | undefined;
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
            id: string;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            noteDetails?: Record<string, unknown> | unknown[] | null | undefined;
            template?: Record<string, unknown> | unknown[] | null | undefined;
            topBlock?: Record<string, unknown> | unknown[] | null | undefined;
            bottomBlock?: Record<string, unknown> | unknown[] | null | undefined;
            lineItems?: {
                id?: string | undefined;
                position?: number | undefined;
                name?: string | null | undefined;
                description?: string | null | undefined;
                quantity?: number | null | undefined;
                unit?: string | null | undefined;
                price?: string | null | undefined;
                discount?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[] | undefined;
            quotationNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            token?: string | null | undefined;
            status?: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED" | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: unknown;
            currency?: string | undefined;
            issueDate?: unknown;
            note?: unknown;
            internalNote?: unknown;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            createdBy?: string | undefined;
            updatedBy?: string | null | undefined;
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED";
            currency: string;
            createdAt: string | Date;
            updatedAt: string | Date;
            issueDate: string | Date | null;
            lineItems: {
                position: number;
                id: string;
                createdAt: string | Date;
                updatedAt: string | Date;
                name?: string | null | undefined;
                description?: string | null | undefined;
                quantity?: number | null | undefined;
                unit?: string | null | undefined;
                price?: string | null | undefined;
                discount?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            quotationNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            note?: string | null | undefined;
            internalNote?: string | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: string | Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
                ipAddress?: string | null | undefined;
                userAgent?: string | null | undefined;
            }[] | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            noteDetails?: Record<string, unknown> | unknown[] | null | undefined;
            template?: Record<string, unknown> | unknown[] | null | undefined;
            topBlock?: Record<string, unknown> | unknown[] | null | undefined;
            bottomBlock?: Record<string, unknown> | unknown[] | null | undefined;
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
    updateStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED";
            note?: string | undefined;
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "CANCELLED" | "EXPIRED" | "DECLINED";
            currency: string;
            createdAt: string | Date;
            updatedAt: string | Date;
            issueDate: string | Date | null;
            lineItems: {
                position: number;
                id: string;
                createdAt: string | Date;
                updatedAt: string | Date;
                name?: string | null | undefined;
                description?: string | null | undefined;
                quantity?: number | null | undefined;
                unit?: string | null | undefined;
                price?: string | null | undefined;
                discount?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            quotationNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            note?: string | null | undefined;
            internalNote?: string | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: string | Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
                ipAddress?: string | null | undefined;
                userAgent?: string | null | undefined;
            }[] | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            noteDetails?: Record<string, unknown> | unknown[] | null | undefined;
            template?: Record<string, unknown> | unknown[] | null | undefined;
            topBlock?: Record<string, unknown> | unknown[] | null | undefined;
            bottomBlock?: Record<string, unknown> | unknown[] | null | undefined;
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
    deleteQuotation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            quotationId: string;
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
    sendQuotationEmail: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            quotationId: string;
            toEmail: string;
            pdfBase64: string;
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
     * Get quotations summary statistics
     */
    getSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            total: number;
            draft: number;
            sent: number;
            accepted: number;
            rejected: number;
            expired: number;
            pending: number;
            closed: number;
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
