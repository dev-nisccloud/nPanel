export declare const careersRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            slug: string;
            title: string;
            location: string;
            employmentType: string;
            summary: string;
            description: string;
            responsibilities: string | null;
            requirements: string | null;
            niceToHave: string | null;
            salaryRange: string | null;
            applyEmail: string;
            opensOn: string | null;
            closesOn: string | null;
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
    bySlug: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            slug: string;
        };
        output: {
            id: string;
            slug: string;
            title: string;
            location: string;
            employmentType: string;
            summary: string;
            description: string;
            responsibilities: string | null;
            requirements: string | null;
            niceToHave: string | null;
            salaryRange: string | null;
            applyEmail: string;
            opensOn: string | null;
            closesOn: string | null;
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
    countries: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            code: string;
            name: string;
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
    cities: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            countryCode: string;
            query?: string | undefined;
        };
        output: {
            freeText: boolean;
            cities: string[];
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
    heardAboutOptions: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: ("LinkedIn" | "Nisc Cloud website" | "Referral" | "Social media" | "Job board" | "Other")[];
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
    applications: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            openingTitle: string;
            fullName: string;
            email: string;
            phone: string | null;
            availableFrom: string | null;
            countryName: string;
            city: string;
            heardFrom: string;
            linkedinUrl: string | null;
            salaryRange: string;
            notes: string | null;
            cvFileName: string;
            createdOn: string;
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
    adminList: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            onWebsite: boolean;
            status: string;
            createdOn: string | null;
            id: string;
            slug: string;
            title: string;
            location: string;
            employmentType: string;
            summary: string;
            description: string;
            responsibilities: string | null;
            requirements: string | null;
            niceToHave: string | null;
            salaryRange: string | null;
            applyEmail: string;
            opensOn: string | null;
            closesOn: string | null;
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
            title: string;
            location: string;
            employmentType: string;
            summary: string;
            description: string;
            applyEmail: string;
            status: "published" | "draft" | "closed" | "scheduled";
            opensOn: string | null;
            closesOn: string | null;
            responsibilities?: string | null | undefined;
            requirements?: string | null | undefined;
            niceToHave?: string | null | undefined;
            salaryRange?: string | null | undefined;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            slug: string;
            status: "published" | "draft" | "closed" | "scheduled";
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
            title: string;
            location: string;
            employmentType: string;
            summary: string;
            description: string;
            applyEmail: string;
            status: "published" | "draft" | "closed" | "scheduled";
            opensOn: string | null;
            closesOn: string | null;
            id: string;
            responsibilities?: string | null | undefined;
            requirements?: string | null | undefined;
            niceToHave?: string | null | undefined;
            salaryRange?: string | null | undefined;
        };
        output: {
            id: string;
            status: "published" | "draft" | "closed" | "scheduled";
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
    remove: import("@trpc/server").TRPCMutationProcedure<{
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
}>>;
