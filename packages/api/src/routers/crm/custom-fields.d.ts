export declare const customFieldsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../..").Context;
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
            entityType?: "company" | "contact" | "deal" | "activity" | "task" | undefined;
            isActive?: boolean | undefined;
        };
        output: {
            data: {
                id: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                createdById: string;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                fieldName: string;
                fieldLabel: string;
                fieldType: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation";
                isRequired: boolean;
                isSystem: boolean;
                displayOrder: number;
                fieldConfig: {
                    [key: string]: any;
                    min?: number;
                    max?: number;
                    pattern?: string;
                    options?: Array<{
                        value: string;
                        label: string;
                        color?: string;
                    }>;
                    allowMultiple?: boolean;
                    defaultValue?: any;
                    placeholder?: string;
                    helpText?: string;
                } | null;
                aiConfig: {
                    [key: string]: any;
                    autoEnrich?: boolean;
                    enrichmentSource?: string[];
                    validation?: string;
                    suggestions?: boolean;
                } | null;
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
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            entityType: "company" | "contact" | "deal" | "activity" | "task";
            fieldName: string;
            fieldLabel: string;
            fieldType: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation";
            description?: string | null | undefined;
            isRequired?: boolean | undefined;
            displayOrder?: number | undefined;
            fieldConfig?: Record<string, any> | undefined;
            aiConfig?: Record<string, any> | undefined;
        };
        output: {
            id: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            createdById: string;
            entityType: "company" | "contact" | "deal" | "activity" | "task";
            fieldName: string;
            fieldLabel: string;
            fieldType: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation";
            isRequired: boolean;
            isSystem: boolean;
            displayOrder: number;
            fieldConfig: {
                [key: string]: any;
                min?: number;
                max?: number;
                pattern?: string;
                options?: Array<{
                    value: string;
                    label: string;
                    color?: string;
                }>;
                allowMultiple?: boolean;
                defaultValue?: any;
                placeholder?: string;
                helpText?: string;
            } | null;
            aiConfig: {
                [key: string]: any;
                autoEnrich?: boolean;
                enrichmentSource?: string[];
                validation?: string;
                suggestions?: boolean;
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
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            entityType?: "company" | "contact" | "deal" | "activity" | "task" | undefined;
            fieldName?: string | undefined;
            fieldLabel?: string | undefined;
            fieldType?: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation" | undefined;
            description?: string | null | undefined;
            isRequired?: boolean | undefined;
            displayOrder?: number | undefined;
            fieldConfig?: Record<string, any> | undefined;
            aiConfig?: Record<string, any> | undefined;
        };
        output: {
            id: string;
            entityType: "company" | "contact" | "deal" | "activity" | "task";
            fieldName: string;
            fieldLabel: string;
            fieldType: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation";
            description: string | null;
            isRequired: boolean;
            isActive: boolean;
            isSystem: boolean;
            displayOrder: number;
            fieldConfig: {
                [key: string]: any;
                min?: number;
                max?: number;
                pattern?: string;
                options?: Array<{
                    value: string;
                    label: string;
                    color?: string;
                }>;
                allowMultiple?: boolean;
                defaultValue?: any;
                placeholder?: string;
                helpText?: string;
            } | null;
            aiConfig: {
                [key: string]: any;
                autoEnrich?: boolean;
                enrichmentSource?: string[];
                validation?: string;
                suggestions?: boolean;
            } | null;
            createdById: string;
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
}>>;
