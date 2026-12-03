export declare const aiActionsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
        input: {
            teamSlug: string;
        };
        output: {
            actions: {
                requestedBy: {
                    name: string;
                    email: string;
                } | null;
                approvedBy: {
                    name: string;
                    email: string;
                } | null;
                executedBy: {
                    name: string;
                    email: string;
                } | null;
                cancelledBy: {
                    name: string;
                    email: string;
                } | null;
                campaign: {
                    id: string;
                    name: string;
                    status: string;
                    scheduledAt: Date | null;
                    fromEmail: string;
                } | null;
                scopeChanged: boolean;
                id: string;
                title: string;
                summary: string | null;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                teamId: string;
                completedAt: Date | null;
                expiresAt: Date | null;
                actionType: string;
                subjectType: string | null;
                subjectId: string | null;
                payload: unknown;
                requestedById: string | null;
                requestedVia: string;
                approvedById: string | null;
                executedById: string | null;
                cancelledById: string | null;
                idempotencyKey: string | null;
                scopeHash: string | null;
                scopeSnapshot: unknown;
                estimatedUnits: number;
                costUnit: string;
                creditCost: number;
                result: unknown;
                failureReason: string | null;
                verification: unknown;
                providerRefs: unknown;
                approvedAt: Date | null;
                queuedAt: Date | null;
                executedAt: Date | null;
                cancelledAt: Date | null;
                lastVerifiedAt: Date | null;
            }[];
            policy: import("../lib/outreach-send-guard").ActionPolicy;
            allowance: import("../lib/outreach-send-guard").SendingAllowance;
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
    events: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            actionId: string;
            teamId: string;
            actorId: string | null;
            actorKind: string;
            fromStatus: string | null;
            toStatus: string;
            note: string | null;
            data: unknown;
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
    registry: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            type: string;
            label: string;
            operational: boolean;
            risk: import("../lib/ai-action-registry").AiActionRisk;
            approval: "always" | "policy";
            costUnit: "emails" | "none" | "seo_credits";
            cancellation: string;
            rollback: string;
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
    proposeCampaignSend: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            teamSlug: string;
            campaignId: string;
            idempotencyKey?: string | undefined;
        };
        output: {
            id: string;
            status: string;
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
    approve: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            status: string;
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
    reject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            reason?: string | undefined;
        };
        output: {
            id: string;
            status: string;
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
    cancel: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            reason?: string | undefined;
        };
        output: {
            id: string;
            status: string;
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
    execute: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            sendNow?: boolean | undefined;
        };
        output: {
            id: string;
            status: string;
            failureReason: string | null;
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
    getPolicy: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            canEdit: boolean;
            selectableModes: readonly ("manual" | "approval" | "separation_of_duties" | "autopilot" | "suspended")[];
            mode: import("../lib/ai-action-rules").AiPolicyMode;
            maxPerDay: number | null;
            maxRecipientsPerAction: number | null;
            approvalTtlHours: number | null;
            stored: boolean;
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
    setPolicy: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            teamSlug: string;
            mode: string;
            maxPerDay: number | null;
            maxRecipientsPerAction: number | null;
            approvalTtlHours: number | null;
        };
        output: import("../lib/outreach-send-guard").ActionPolicy;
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
