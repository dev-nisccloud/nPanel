export declare const tagsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../../context").Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            page?: number;
            limit?: number;
            search?: string;
        };
        output: {
            data: {
                id: string;
                name: string;
                createdAt: Date;
                description: string;
                createdById: string;
                color: string;
            }[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
                hasMore: boolean;
                hasPrevious: boolean;
            };
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            description: string;
            createdById: string;
            color: string;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            color?: string;
            description?: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            description: string;
            createdById: string;
            color: string;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string;
            color?: string;
            description?: string;
        };
        output: {
            id: string;
            name: string;
            color: string;
            description: string;
            createdById: string;
            createdAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    assignToCompany: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            tagId: string;
            companyId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            tagId: string;
            companyId: string;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    removeFromCompany: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            tagId: string;
            companyId: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    assignToContact: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            tagId: string;
            contactId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            tagId: string;
            contactId: string;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    removeFromContact: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            tagId: string;
            contactId: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    assignToDeal: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            tagId: string;
            dealId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            tagId: string;
            dealId: string;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    removeFromDeal: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            tagId: string;
            dealId: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
}>>;
