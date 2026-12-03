export declare const customFieldsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../../context").Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            entityType?: "company" | "contact" | "deal" | "activity" | "task";
            isActive?: boolean;
        };
        output: {
            data: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                description: string;
                isSystem: boolean;
                isActive: boolean;
                createdById: string;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                fieldName: string;
                fieldLabel: string;
                fieldType: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
                isRequired: boolean;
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
                };
                aiConfig: {
                    [key: string]: any;
                    autoEnrich?: boolean;
                    enrichmentSource?: string[];
                    validation?: string;
                    suggestions?: boolean;
                };
            }[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            entityType: "company" | "contact" | "deal" | "activity" | "task";
            fieldName: string;
            fieldLabel: string;
            fieldType: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
            description?: string;
            isRequired?: boolean;
            displayOrder?: number;
            fieldConfig?: Record<string, any>;
            aiConfig?: Record<string, any>;
        };
        output: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            isSystem: boolean;
            isActive: boolean;
            createdById: string;
            entityType: "company" | "contact" | "deal" | "activity" | "task";
            fieldName: string;
            fieldLabel: string;
            fieldType: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
            isRequired: boolean;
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
            };
            aiConfig: {
                [key: string]: any;
                autoEnrich?: boolean;
                enrichmentSource?: string[];
                validation?: string;
                suggestions?: boolean;
            };
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            entityType?: "company" | "contact" | "deal" | "activity" | "task";
            fieldName?: string;
            fieldLabel?: string;
            fieldType?: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
            description?: string;
            isRequired?: boolean;
            displayOrder?: number;
            fieldConfig?: Record<string, any>;
            aiConfig?: Record<string, any>;
        };
        output: {
            id: string;
            entityType: "company" | "contact" | "deal" | "activity" | "task";
            fieldName: string;
            fieldLabel: string;
            fieldType: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
            description: string;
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
            };
            aiConfig: {
                [key: string]: any;
                autoEnrich?: boolean;
                enrichmentSource?: string[];
                validation?: string;
                suggestions?: boolean;
            };
            createdById: string;
            createdAt: Date;
            updatedAt: Date;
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
}>>;
