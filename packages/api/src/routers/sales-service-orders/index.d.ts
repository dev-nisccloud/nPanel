import { type Context } from "../../trpc";
export declare const salesServiceOrdersRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            status?: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED" | undefined;
            search?: string | undefined;
            customerGroupKey?: string | undefined;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            orders: {
                id: string;
                status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
                currency: string;
                createdAt: Date;
                updatedAt: Date;
                orderNumber?: string | null | undefined;
                customerName?: string | null | undefined;
                customerEmail?: string | null | undefined;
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
                orderCount: number;
                openCount: number;
                lastOrderAt: Date | null;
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
            status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            issueDate: Date | null;
            validUntil: Date | null;
            token: string;
            publicShare: {
                enabled: boolean;
                fields: ("email" | "phone" | "billingEmail" | "contactPerson" | "taxPercentage" | "discount" | "currency" | "issueDate" | "validUntil" | "paymentTerms" | "preparedBy" | "note" | "companyName" | "items" | "yourEmail" | "yourName" | "yourAddress" | "yourCity" | "yourState" | "yourZip" | "yourCountry" | "yourTaxId" | "companyAddress" | "companyCity" | "companyState" | "companyZip" | "companyCountry" | "companyTaxId" | "clientSignatoryName" | "clientSignatoryTitle" | "clientSignatoryDate" | "clientSignature" | "niscSignatoryName" | "niscSignatoryTitle" | "niscSignatoryDate" | "niscSignature")[];
            };
            lineItems: {
                position: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                category?: string | null | undefined;
                name?: string | null | undefined;
                primaryDomain?: string | null | undefined;
                quantity?: number | null | undefined;
                billingCycle?: string | null | undefined;
                price?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            orderNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            billingEmail?: string | null | undefined;
            phone?: string | null | undefined;
            contactPerson?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            paymentTerms?: string | null | undefined;
            preparedBy?: string | null | undefined;
            note?: string | null | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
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
    getNextOrderNumber: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            orderNumber: string;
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
            orderNumber?: unknown;
            customerName?: unknown;
            customerEmail?: unknown;
            billingEmail?: unknown;
            phone?: unknown;
            contactPerson?: unknown;
            linkedUserId?: string | null | undefined;
            token?: string | undefined;
            status?: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED" | undefined;
            amount?: unknown;
            subtotal?: unknown;
            tax?: unknown;
            taxPercentage?: number | null | undefined;
            vat?: unknown;
            discount?: unknown;
            currency?: string | undefined;
            issueDate?: unknown;
            validUntil?: unknown;
            paymentTerms?: unknown;
            preparedBy?: unknown;
            note?: unknown;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            lineItems?: {
                id?: string | undefined;
                position?: number | undefined;
                category?: unknown;
                name?: unknown;
                primaryDomain?: unknown;
                quantity?: number | null | undefined;
                billingCycle?: unknown;
                price?: unknown;
                total?: unknown;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[] | undefined;
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            issueDate: Date | null;
            validUntil: Date | null;
            token: string;
            publicShare: {
                enabled: boolean;
                fields: ("email" | "phone" | "billingEmail" | "contactPerson" | "taxPercentage" | "discount" | "currency" | "issueDate" | "validUntil" | "paymentTerms" | "preparedBy" | "note" | "companyName" | "items" | "yourEmail" | "yourName" | "yourAddress" | "yourCity" | "yourState" | "yourZip" | "yourCountry" | "yourTaxId" | "companyAddress" | "companyCity" | "companyState" | "companyZip" | "companyCountry" | "companyTaxId" | "clientSignatoryName" | "clientSignatoryTitle" | "clientSignatoryDate" | "clientSignature" | "niscSignatoryName" | "niscSignatoryTitle" | "niscSignatoryDate" | "niscSignature")[];
            };
            lineItems: {
                position: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                category?: string | null | undefined;
                name?: string | null | undefined;
                primaryDomain?: string | null | undefined;
                quantity?: number | null | undefined;
                billingCycle?: string | null | undefined;
                price?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            orderNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            billingEmail?: string | null | undefined;
            phone?: string | null | undefined;
            contactPerson?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            paymentTerms?: string | null | undefined;
            preparedBy?: string | null | undefined;
            note?: string | null | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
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
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            orderNumber?: unknown;
            customerName?: unknown;
            customerEmail?: unknown;
            billingEmail?: unknown;
            phone?: unknown;
            contactPerson?: unknown;
            linkedUserId?: string | null | undefined;
            token?: string | undefined;
            status?: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED" | undefined;
            amount?: unknown;
            subtotal?: unknown;
            tax?: unknown;
            taxPercentage?: number | null | undefined;
            vat?: unknown;
            discount?: unknown;
            currency?: string | undefined;
            issueDate?: unknown;
            validUntil?: unknown;
            paymentTerms?: unknown;
            preparedBy?: unknown;
            note?: unknown;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            lineItems?: {
                id?: string | undefined;
                position?: number | undefined;
                category?: unknown;
                name?: unknown;
                primaryDomain?: unknown;
                quantity?: number | null | undefined;
                billingCycle?: unknown;
                price?: unknown;
                total?: unknown;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[] | undefined;
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            issueDate: Date | null;
            validUntil: Date | null;
            token: string;
            publicShare: {
                enabled: boolean;
                fields: ("email" | "phone" | "billingEmail" | "contactPerson" | "taxPercentage" | "discount" | "currency" | "issueDate" | "validUntil" | "paymentTerms" | "preparedBy" | "note" | "companyName" | "items" | "yourEmail" | "yourName" | "yourAddress" | "yourCity" | "yourState" | "yourZip" | "yourCountry" | "yourTaxId" | "companyAddress" | "companyCity" | "companyState" | "companyZip" | "companyCountry" | "companyTaxId" | "clientSignatoryName" | "clientSignatoryTitle" | "clientSignatoryDate" | "clientSignature" | "niscSignatoryName" | "niscSignatoryTitle" | "niscSignatoryDate" | "niscSignature")[];
            };
            lineItems: {
                position: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                category?: string | null | undefined;
                name?: string | null | undefined;
                primaryDomain?: string | null | undefined;
                quantity?: number | null | undefined;
                billingCycle?: string | null | undefined;
                price?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            orderNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            billingEmail?: string | null | undefined;
            phone?: string | null | undefined;
            contactPerson?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            paymentTerms?: string | null | undefined;
            preparedBy?: string | null | undefined;
            note?: string | null | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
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
    updateStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            issueDate: Date | null;
            validUntil: Date | null;
            token: string;
            publicShare: {
                enabled: boolean;
                fields: ("email" | "phone" | "billingEmail" | "contactPerson" | "taxPercentage" | "discount" | "currency" | "issueDate" | "validUntil" | "paymentTerms" | "preparedBy" | "note" | "companyName" | "items" | "yourEmail" | "yourName" | "yourAddress" | "yourCity" | "yourState" | "yourZip" | "yourCountry" | "yourTaxId" | "companyAddress" | "companyCity" | "companyState" | "companyZip" | "companyCountry" | "companyTaxId" | "clientSignatoryName" | "clientSignatoryTitle" | "clientSignatoryDate" | "clientSignature" | "niscSignatoryName" | "niscSignatoryTitle" | "niscSignatoryDate" | "niscSignature")[];
            };
            lineItems: {
                position: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                category?: string | null | undefined;
                name?: string | null | undefined;
                primaryDomain?: string | null | undefined;
                quantity?: number | null | undefined;
                billingCycle?: string | null | undefined;
                price?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            orderNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            billingEmail?: string | null | undefined;
            phone?: string | null | undefined;
            contactPerson?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            paymentTerms?: string | null | undefined;
            preparedBy?: string | null | undefined;
            note?: string | null | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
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
    deleteOrder: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            serviceOrderId: string;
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
    sendEmail: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            serviceOrderId: string;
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
    updatePublicShare: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            enabled: boolean;
            fields: string[];
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
            currency: string;
            createdAt: Date;
            updatedAt: Date;
            issueDate: Date | null;
            validUntil: Date | null;
            token: string;
            publicShare: {
                enabled: boolean;
                fields: ("email" | "phone" | "billingEmail" | "contactPerson" | "taxPercentage" | "discount" | "currency" | "issueDate" | "validUntil" | "paymentTerms" | "preparedBy" | "note" | "companyName" | "items" | "yourEmail" | "yourName" | "yourAddress" | "yourCity" | "yourState" | "yourZip" | "yourCountry" | "yourTaxId" | "companyAddress" | "companyCity" | "companyState" | "companyZip" | "companyCountry" | "companyTaxId" | "clientSignatoryName" | "clientSignatoryTitle" | "clientSignatoryDate" | "clientSignature" | "niscSignatoryName" | "niscSignatoryTitle" | "niscSignatoryDate" | "niscSignature")[];
            };
            lineItems: {
                position: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                category?: string | null | undefined;
                name?: string | null | undefined;
                primaryDomain?: string | null | undefined;
                quantity?: number | null | undefined;
                billingCycle?: string | null | undefined;
                price?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            orderNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            billingEmail?: string | null | undefined;
            phone?: string | null | undefined;
            contactPerson?: string | null | undefined;
            linkedUserId?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            paymentTerms?: string | null | undefined;
            preparedBy?: string | null | undefined;
            note?: string | null | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            activityLogs?: {
                id: string;
                userId: string;
                action: string;
                createdAt: Date;
                description?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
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
    getByToken: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            token: string;
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
            createdAt: Date;
            updatedAt: Date;
            token: string;
            currency: string;
            issueDate: Date | null;
            validUntil: Date | null;
            publicShare: {
                enabled: boolean;
                fields: ("email" | "phone" | "billingEmail" | "contactPerson" | "taxPercentage" | "discount" | "currency" | "issueDate" | "validUntil" | "paymentTerms" | "preparedBy" | "note" | "companyName" | "items" | "yourEmail" | "yourName" | "yourAddress" | "yourCity" | "yourState" | "yourZip" | "yourCountry" | "yourTaxId" | "companyAddress" | "companyCity" | "companyState" | "companyZip" | "companyCountry" | "companyTaxId" | "clientSignatoryName" | "clientSignatoryTitle" | "clientSignatoryDate" | "clientSignature" | "niscSignatoryName" | "niscSignatoryTitle" | "niscSignatoryDate" | "niscSignature")[];
            };
            lineItems: {
                position: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                category?: string | null | undefined;
                name?: string | null | undefined;
                primaryDomain?: string | null | undefined;
                quantity?: number | null | undefined;
                billingCycle?: string | null | undefined;
                price?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            editableFields: string[];
            phone?: string | null | undefined;
            orderNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            billingEmail?: string | null | undefined;
            contactPerson?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            paymentTerms?: string | null | undefined;
            preparedBy?: string | null | undefined;
            note?: string | null | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            linkedUserId?: string | null | undefined;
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
    updateByToken: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            token: string;
            status?: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED" | undefined;
            phone?: unknown;
            orderNumber?: unknown;
            customerName?: unknown;
            customerEmail?: unknown;
            billingEmail?: unknown;
            contactPerson?: unknown;
            amount?: unknown;
            subtotal?: unknown;
            tax?: unknown;
            taxPercentage?: number | null | undefined;
            vat?: unknown;
            discount?: unknown;
            currency?: string | undefined;
            issueDate?: unknown;
            validUntil?: unknown;
            paymentTerms?: unknown;
            preparedBy?: unknown;
            note?: unknown;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            linkedUserId?: string | null | undefined;
            lineItems?: {
                id?: string | undefined;
                position?: number | undefined;
                category?: unknown;
                name?: unknown;
                primaryDomain?: unknown;
                quantity?: number | null | undefined;
                billingCycle?: unknown;
                price?: unknown;
                total?: unknown;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[] | undefined;
        };
        output: {
            id: string;
            status: "DRAFT" | "SENT" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CANCELLED";
            createdAt: Date;
            updatedAt: Date;
            token: string;
            currency: string;
            issueDate: Date | null;
            validUntil: Date | null;
            publicShare: {
                enabled: boolean;
                fields: ("email" | "phone" | "billingEmail" | "contactPerson" | "taxPercentage" | "discount" | "currency" | "issueDate" | "validUntil" | "paymentTerms" | "preparedBy" | "note" | "companyName" | "items" | "yourEmail" | "yourName" | "yourAddress" | "yourCity" | "yourState" | "yourZip" | "yourCountry" | "yourTaxId" | "companyAddress" | "companyCity" | "companyState" | "companyZip" | "companyCountry" | "companyTaxId" | "clientSignatoryName" | "clientSignatoryTitle" | "clientSignatoryDate" | "clientSignature" | "niscSignatoryName" | "niscSignatoryTitle" | "niscSignatoryDate" | "niscSignature")[];
            };
            lineItems: {
                position: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                category?: string | null | undefined;
                name?: string | null | undefined;
                primaryDomain?: string | null | undefined;
                quantity?: number | null | undefined;
                billingCycle?: string | null | undefined;
                price?: string | null | undefined;
                total?: string | null | undefined;
                metadata?: Record<string, unknown> | unknown[] | null | undefined;
            }[];
            editableFields: string[];
            phone?: string | null | undefined;
            orderNumber?: string | null | undefined;
            customerName?: string | null | undefined;
            customerEmail?: string | null | undefined;
            billingEmail?: string | null | undefined;
            contactPerson?: string | null | undefined;
            amount?: string | null | undefined;
            subtotal?: string | null | undefined;
            tax?: string | null | undefined;
            taxPercentage?: number | null | undefined;
            vat?: string | null | undefined;
            discount?: string | null | undefined;
            paymentTerms?: string | null | undefined;
            preparedBy?: string | null | undefined;
            note?: string | null | undefined;
            fromDetails?: Record<string, unknown> | unknown[] | null | undefined;
            customerDetails?: Record<string, unknown> | unknown[] | null | undefined;
            authorization?: Record<string, unknown> | unknown[] | null | undefined;
            metadata?: Record<string, unknown> | unknown[] | null | undefined;
            linkedUserId?: string | null | undefined;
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
    uploadSignature: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            token: string;
            party: "client" | "nisc";
            imageBase64: string;
        };
        output: {
            publicUrl: string;
            key: string;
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
