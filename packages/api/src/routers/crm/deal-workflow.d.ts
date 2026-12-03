/**
 * Sales workflow on top of CRM deals: the lead inbox, one deal with everything staff need to
 * act on it, the link to the customer's nPanel organisation, and Zepo assistance.
 */
type DealAttribution = {
    channel?: string;
    source?: string;
    medium?: string;
    campaign?: string;
    term?: string;
    landing?: string;
    referrer?: string;
    firstChannel?: string;
    firstSource?: string;
};
export declare const dealWorkflowRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    inbox: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            view?: "open" | "needs_reply" | "overdue" | "mine" | undefined;
        };
        output: {
            counts: {
                needsReply: number;
                overdue: number;
                mine: number;
                open: number;
            };
            rows: {
                id: string;
                name: string;
                contactName: string | null;
                companyName: string | null;
                pipelineName: string;
                stageName: string;
                ownerId: string;
                ownerName: string | null;
                isMine: boolean;
                service: string | null;
                budget: string | null;
                amount: string | null;
                currency: string;
                receivedAt: Date;
                needsReply: boolean;
                replyDueAt: Date | null;
                overdue: boolean;
                waitingBusinessMinutes: number | null;
                existingCustomer: boolean;
                channel: string | null;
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
    detail: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            name: string;
            description: string | null;
            amount: string | null;
            currency: string;
            isClosed: boolean;
            isWon: boolean;
            lostReason: string | null;
            createdAt: Date;
            service: string | null;
            budget: string | null;
            plan: string | null;
            message: string | null;
            form: string | null;
            attribution: DealAttribution | null;
            pipeline: {
                id: any;
                name: any;
                stages: any;
            };
            stageId: string;
            owner: {
                id: any;
                name: any;
                email: any;
            } | {
                id: any;
                name: any;
                email: any;
            }[];
            contact: {
                id: any;
                fullName: any;
                email: any;
                phone: any;
            } | null;
            company: {
                id: any;
                name: any;
            } | null;
            npanelTeam: {
                id: any;
                slug: any;
                name: any;
            } | {
                id: any;
                slug: any;
                name: any;
            }[] | null;
            tasks: {
                id: string;
                title: string;
                status: "todo" | "in_progress" | "completed" | "cancelled";
                priority: "low" | "medium" | "high" | "urgent";
                dueDate: Date | null;
                completedAt: Date | null;
                assignedToId: string;
                assignedToName: string | null;
                kind: string | null;
            }[];
            notes: {
                id: string;
                content: string;
                createdAt: Date;
                authorName: string | null;
            }[];
            assist: {
                summary: string;
                nextStep: string;
                questions: string[];
                replyDraft: string;
                generatedAt: string;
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
    /** Live payment and delivery status from nPanel for the deal's customer. */
    npanelStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            linkedTeam: {
                id: any;
                slug: any;
                name: any;
            } | {
                id: any;
                slug: any;
                name: any;
            }[] | null;
            suggestedTeam: {
                id: string;
                name: string;
            } | null;
            subscriptions: {
                id: string;
                name: string;
                domain: string | null;
                status: string;
                progressStatus: string | null;
                progressPercent: number | null;
                nextRenewalDate: Date | null;
            }[];
            invoices: never[] | {
                id: string;
                invoiceNumber: string | null;
                status: string;
                amount: string | null;
                amountPaid: string | null;
                amountRemaining: string | null;
                currency: string;
                dueDate: Date | null;
                paidAt: Date | null;
            }[];
            quotations: never[] | {
                id: string;
                quotationNumber: string | null;
                status: string;
                amount: string | null;
                currency: string;
                createdAt: Date;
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
    linkTeam: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            teamId: string | null;
        };
        output: {
            ok: true;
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
    /** Hand the deal and its open tasks to another staff member. */
    reassign: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            ownerId: string;
        };
        output: {
            ok: true;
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
    /** Record that the first reply went out without moving the stage. */
    markReplied: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            ok: true;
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
    /** Staff who can own leads, for owner pickers. */
    staff: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
            email: string;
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
    /** Zepo summary, qualifying questions and a reply draft. Saved on the deal. */
    summarize: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            generatedAt: string;
            summary: string;
            nextStep: string;
            questions: string[];
            replyDraft: string;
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
export {};
