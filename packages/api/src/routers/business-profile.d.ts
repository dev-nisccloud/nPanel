export declare const businessProfileRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            profile: import("../lib/business-profile-rules").BusinessProfileData & {
                updatedAt: Date | null;
                updatedById: string | null;
            };
            updatedBy: {
                name: string;
                email: string;
            } | null;
            missing: string[];
            canEdit: boolean;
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
            teamSlug: string;
            expectedVersion: number;
            profile: {
                businessName?: string | null | undefined;
                legalName?: string | null | undefined;
                summary?: string | null | undefined;
                websiteUrl?: string | null | undefined;
                industry?: string | null | undefined;
                serviceAreas?: string[] | undefined;
                services?: {
                    name: string;
                    description?: string | undefined;
                    url?: string | undefined;
                }[] | undefined;
                audiences?: string[] | undefined;
                voice?: string | null | undefined;
                offers?: {
                    title: string;
                    details?: string | undefined;
                    validUntil?: string | undefined;
                }[] | undefined;
                approvedClaims?: string[] | undefined;
                bannedClaims?: string[] | undefined;
                competitors?: string[] | undefined;
                contactEmail?: string | null | undefined;
                contactPhone?: string | null | undefined;
            };
        };
        output: import("../lib/business-profile-rules").BusinessProfileData;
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
    history: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            actor: {
                name: string;
                email: string;
            } | null;
            id: string;
            actorId: string | null;
            version: number;
            before: unknown;
            after: unknown;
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
