import type { Context } from "../context";
export declare const ticketsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getList: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId?: string | undefined;
            assignedToId?: string | undefined;
            status?: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING" | undefined;
            priority?: "NORMAL" | "LOW" | "HIGH" | "URGENT" | undefined;
            type?: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS" | undefined;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            id: string;
            ticketNumber: string;
            lastMessage: string | null;
            lastMessageAt: Date | null;
            unreadCount: number;
            visibility: "CUSTOMER" | "AGENCY";
            status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
            priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
            subject?: string | null | undefined;
            customerName?: string | undefined;
            assignedToName?: string | null | undefined;
            isGuest?: boolean | undefined;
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
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            ticketNumber: string;
            subject: string | null;
            description: string | null;
            type: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS";
            priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
            status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
            source: "WEB" | "EMAIL" | "API" | "CHAT" | "PHONE";
            createdById: string;
            teamId: string | null;
            assignedToId: string | null;
            customerUserId: string | null;
            visibility: "CUSTOMER" | "AGENCY";
            lastMessageId: string | null;
            lastMessageAt: Date | null;
            lastMessagePreview: string | null;
            unreadCount: number;
            customerUnreadCount: number;
            metadata: unknown;
            internalNotes: string | null;
            createdAt: Date;
            updatedAt: Date;
            resolvedAt: Date | null;
            closedAt: Date | null;
            firstResponseAt: Date | null;
            lastResponseAt: Date | null;
            lastCustomerResponseAt: Date | null;
            lastAgentResponseAt: Date | null;
            guestContact?: {
                name: string;
                email: string;
                phone: string | null;
            } | null | undefined;
            createdBy?: {
                id: string;
                name: string | null;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            assignedTo?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
            customerUser?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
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
            subject?: string | undefined;
            description?: string | undefined;
            type?: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS" | undefined;
            priority?: "NORMAL" | "LOW" | "HIGH" | "URGENT" | undefined;
            source?: "WEB" | "EMAIL" | "API" | "CHAT" | "PHONE" | undefined;
            teamId?: string | undefined;
            metadata?: unknown;
            visibility?: "CUSTOMER" | "AGENCY" | undefined;
            customerUserId?: string | undefined;
        };
        output: {
            id: string;
            ticketNumber: string;
            subject: string | null;
            description: string | null;
            type: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS";
            priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
            status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
            source: "WEB" | "EMAIL" | "API" | "CHAT" | "PHONE";
            createdById: string;
            teamId: string | null;
            assignedToId: string | null;
            customerUserId: string | null;
            visibility: "CUSTOMER" | "AGENCY";
            lastMessageId: string | null;
            lastMessageAt: Date | null;
            lastMessagePreview: string | null;
            unreadCount: number;
            customerUnreadCount: number;
            metadata: unknown;
            internalNotes: string | null;
            createdAt: Date;
            updatedAt: Date;
            resolvedAt: Date | null;
            closedAt: Date | null;
            firstResponseAt: Date | null;
            lastResponseAt: Date | null;
            lastCustomerResponseAt: Date | null;
            lastAgentResponseAt: Date | null;
            guestContact?: {
                name: string;
                email: string;
                phone: string | null;
            } | null | undefined;
            createdBy?: {
                id: string;
                name: string | null;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            assignedTo?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
            customerUser?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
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
            subject?: string | undefined;
            description?: string | undefined;
            type?: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS" | undefined;
            priority?: "NORMAL" | "LOW" | "HIGH" | "URGENT" | undefined;
            status?: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING" | undefined;
            assignedToId?: string | null | undefined;
            internalNotes?: string | undefined;
            metadata?: unknown;
        };
        output: {
            id: string;
            ticketNumber: string;
            subject: string | null;
            description: string | null;
            type: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS";
            priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
            status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
            source: "WEB" | "EMAIL" | "API" | "CHAT" | "PHONE";
            createdById: string;
            teamId: string | null;
            assignedToId: string | null;
            customerUserId: string | null;
            visibility: "CUSTOMER" | "AGENCY";
            lastMessageId: string | null;
            lastMessageAt: Date | null;
            lastMessagePreview: string | null;
            unreadCount: number;
            customerUnreadCount: number;
            metadata: unknown;
            internalNotes: string | null;
            createdAt: Date;
            updatedAt: Date;
            resolvedAt: Date | null;
            closedAt: Date | null;
            firstResponseAt: Date | null;
            lastResponseAt: Date | null;
            lastCustomerResponseAt: Date | null;
            lastAgentResponseAt: Date | null;
            guestContact?: {
                name: string;
                email: string;
                phone: string | null;
            } | null | undefined;
            createdBy?: {
                id: string;
                name: string | null;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            assignedTo?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
            customerUser?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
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
    getMessages: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            ticketId: string;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            messages: {
                id: string;
                ticketId: string;
                senderId: string;
                content: string;
                isInternal: boolean;
                isSystem: boolean;
                readStatus: "SENT" | "DELIVERED" | "READ";
                readAt: Date | null;
                metadata: unknown;
                createdAt: Date;
                updatedAt: Date;
                editedAt: Date | null;
                deletedAt: Date | null;
                senderIsAgency?: boolean | undefined;
                sender?: {
                    id: string;
                    name: string | null;
                    email: string;
                } | undefined;
                attachments?: {
                    id: string;
                    fileName: string;
                    fileSize: number;
                    mimeType: string;
                    fileUrl: string;
                }[] | undefined;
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
    createMessage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            ticketId: string;
            content: string;
            isInternal?: boolean | undefined;
            attachments?: {
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileUrl: string;
                storageKey?: string | undefined;
            }[] | undefined;
        };
        output: {
            id: string;
            ticketId: string;
            senderId: string;
            content: string;
            isInternal: boolean;
            isSystem: boolean;
            readStatus: "SENT" | "DELIVERED" | "READ";
            readAt: Date | null;
            metadata: unknown;
            createdAt: Date;
            updatedAt: Date;
            editedAt: Date | null;
            deletedAt: Date | null;
            senderIsAgency?: boolean | undefined;
            sender?: {
                id: string;
                name: string | null;
                email: string;
            } | undefined;
            attachments?: {
                id: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileUrl: string;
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
    markMessageRead: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            messageId: string;
            readStatus: "SENT" | "DELIVERED" | "READ";
        };
        output: {
            id: string;
            ticketId: string;
            senderId: string;
            content: string;
            isInternal: boolean;
            isSystem: boolean;
            readStatus: "SENT" | "DELIVERED" | "READ";
            readAt: Date | null;
            metadata: unknown;
            createdAt: Date;
            updatedAt: Date;
            editedAt: Date | null;
            deletedAt: Date | null;
            senderIsAgency?: boolean | undefined;
            sender?: {
                id: string;
                name: string | null;
                email: string;
            } | undefined;
            attachments?: {
                id: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileUrl: string;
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
    assign: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            ticketId: string;
            assignedToId: string | null;
        };
        output: {
            id: string;
            ticketNumber: string;
            subject: string | null;
            description: string | null;
            type: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS";
            priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
            status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
            source: "WEB" | "EMAIL" | "API" | "CHAT" | "PHONE";
            createdById: string;
            teamId: string | null;
            assignedToId: string | null;
            customerUserId: string | null;
            visibility: "CUSTOMER" | "AGENCY";
            lastMessageId: string | null;
            lastMessageAt: Date | null;
            lastMessagePreview: string | null;
            unreadCount: number;
            customerUnreadCount: number;
            metadata: unknown;
            internalNotes: string | null;
            createdAt: Date;
            updatedAt: Date;
            resolvedAt: Date | null;
            closedAt: Date | null;
            firstResponseAt: Date | null;
            lastResponseAt: Date | null;
            lastCustomerResponseAt: Date | null;
            lastAgentResponseAt: Date | null;
            guestContact?: {
                name: string;
                email: string;
                phone: string | null;
            } | null | undefined;
            createdBy?: {
                id: string;
                name: string | null;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            assignedTo?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
            customerUser?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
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
            ticketId: string;
            status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
        };
        output: {
            id: string;
            ticketNumber: string;
            subject: string | null;
            description: string | null;
            type: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS";
            priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
            status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
            source: "WEB" | "EMAIL" | "API" | "CHAT" | "PHONE";
            createdById: string;
            teamId: string | null;
            assignedToId: string | null;
            customerUserId: string | null;
            visibility: "CUSTOMER" | "AGENCY";
            lastMessageId: string | null;
            lastMessageAt: Date | null;
            lastMessagePreview: string | null;
            unreadCount: number;
            customerUnreadCount: number;
            metadata: unknown;
            internalNotes: string | null;
            createdAt: Date;
            updatedAt: Date;
            resolvedAt: Date | null;
            closedAt: Date | null;
            firstResponseAt: Date | null;
            lastResponseAt: Date | null;
            lastCustomerResponseAt: Date | null;
            lastAgentResponseAt: Date | null;
            guestContact?: {
                name: string;
                email: string;
                phone: string | null;
            } | null | undefined;
            createdBy?: {
                id: string;
                name: string | null;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            assignedTo?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
            customerUser?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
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
    archive: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            ticketId: string;
        };
        output: {
            id: string;
            ticketNumber: string;
            subject: string | null;
            description: string | null;
            type: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS";
            priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
            status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
            source: "WEB" | "EMAIL" | "API" | "CHAT" | "PHONE";
            createdById: string;
            teamId: string | null;
            assignedToId: string | null;
            customerUserId: string | null;
            visibility: "CUSTOMER" | "AGENCY";
            lastMessageId: string | null;
            lastMessageAt: Date | null;
            lastMessagePreview: string | null;
            unreadCount: number;
            customerUnreadCount: number;
            metadata: unknown;
            internalNotes: string | null;
            createdAt: Date;
            updatedAt: Date;
            resolvedAt: Date | null;
            closedAt: Date | null;
            firstResponseAt: Date | null;
            lastResponseAt: Date | null;
            lastCustomerResponseAt: Date | null;
            lastAgentResponseAt: Date | null;
            guestContact?: {
                name: string;
                email: string;
                phone: string | null;
            } | null | undefined;
            createdBy?: {
                id: string;
                name: string | null;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            assignedTo?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
            customerUser?: {
                id: string;
                name: string | null;
                email: string;
            } | null | undefined;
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
    markAllTicketMessagesAsRead: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            ticketId: string;
        };
        output: {
            markedCount: number;
            ticket: {
                id: string;
                ticketNumber: string;
                subject: string | null;
                description: string | null;
                type: "GENERAL" | "DOMAIN" | "HOSTING" | "ACCOUNT" | "TECHNICAL" | "BILLING" | "FEATURE" | "BUG" | "EMAIL" | "WORDPRESS";
                priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
                status: "OPEN" | "CLOSED" | "CANCELLED" | "IN_PROGRESS" | "RESOLVED" | "WAITING";
                source: "WEB" | "EMAIL" | "API" | "CHAT" | "PHONE";
                createdById: string;
                teamId: string | null;
                assignedToId: string | null;
                customerUserId: string | null;
                visibility: "CUSTOMER" | "AGENCY";
                lastMessageId: string | null;
                lastMessageAt: Date | null;
                lastMessagePreview: string | null;
                unreadCount: number;
                customerUnreadCount: number;
                metadata: unknown;
                internalNotes: string | null;
                createdAt: Date;
                updatedAt: Date;
                resolvedAt: Date | null;
                closedAt: Date | null;
                firstResponseAt: Date | null;
                lastResponseAt: Date | null;
                lastCustomerResponseAt: Date | null;
                lastAgentResponseAt: Date | null;
                guestContact?: {
                    name: string;
                    email: string;
                    phone: string | null;
                } | null | undefined;
                createdBy?: {
                    id: string;
                    name: string | null;
                    email: string;
                } | undefined;
                team?: {
                    id: string;
                    name: string;
                    slug: string;
                } | null | undefined;
                assignedTo?: {
                    id: string;
                    name: string | null;
                    email: string;
                } | null | undefined;
                customerUser?: {
                    id: string;
                    name: string | null;
                    email: string;
                } | null | undefined;
            };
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
     * Get ticket summary statistics
     */
    getSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            total: number;
            open: number;
            inProgress: number;
            waiting: number;
            closed: number;
            resolved: number;
            cancelled: number;
            openTotal: number;
            closedTotal: number;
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
