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
    ctx: import("../../context").Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    inbox: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            view?: "needs_reply" | "overdue" | "mine" | "open";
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
                contactName: string;
                companyName: string;
                pipelineName: string;
                stageName: string;
                ownerId: string;
                ownerName: string;
                isMine: boolean;
                service: string;
                budget: string;
                amount: string;
                currency: string;
                receivedAt: Date;
                needsReply: boolean;
                replyDueAt: Date;
                overdue: boolean;
                waitingBusinessMinutes: number;
                existingCustomer: boolean;
                channel: string;
            }[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    detail: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            name: string;
            description: string;
            amount: string;
            currency: string;
            isClosed: boolean;
            isWon: boolean;
            lostReason: string;
            createdAt: Date;
            service: string;
            budget: string;
            plan: string;
            message: string;
            form: string;
            attribution: DealAttribution;
            pipeline: {
                id: string;
                name: string;
                stages: {
                    id: string;
                    name: string;
                    color: string;
                }[];
            };
            stageId: string;
            owner: {
                id: string;
                name: string;
                email: string;
            };
            contact: {
                id: string;
                fullName: string;
                email: string;
                phone: string;
            };
            company: {
                id: string;
                name: string;
            };
            npanelTeam: {
                id: string;
                name: string;
                slug: string;
            };
            tasks: {
                id: string;
                title: string;
                status: "completed" | "todo" | "in_progress" | "cancelled";
                priority: "low" | "medium" | "high" | "urgent";
                dueDate: Date;
                completedAt: Date;
                assignedToId: string;
                assignedToName: string;
                kind: string;
            }[];
            notes: {
                id: string;
                content: string;
                createdAt: Date;
                authorName: string;
            }[];
            assist: {
                summary: string;
                nextStep: string;
                questions: string[];
                replyDraft: string;
                generatedAt: string;
            };
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    /** Live payment and delivery status from nPanel for the deal's customer. */
    npanelStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            linkedTeam: {
                id: string;
                name: string;
                slug: string;
            };
            suggestedTeam: any;
            subscriptions: {
                id: any;
                name: any;
                domain: any;
                status: any;
                progressStatus: any;
                progressPercent: any;
                nextRenewalDate: any;
            }[];
            invoices: any[];
            quotations: any[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    linkTeam: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            teamId?: string;
        };
        output: {
            ok: true;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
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
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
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
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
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
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    /** Zepo summary, qualifying questions and a reply draft. Saved on the deal. */
    summarize: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: any;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
}>>;
export {};
