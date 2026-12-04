export declare const userProfileRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /**
     * Get current user's full profile information
     */
    getUserInfo: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            image: string | null;
            role: "CUSTOMER" | "AGENCY_USER" | "AGENCY_SUPER_ADMIN" | "AGENCY_ADMIN";
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            profile: {
                firstName: string | null;
                lastName: string | null;
                phone: string | null;
                address: string | null;
                city: string | null;
                state: string | null;
                country: string | null;
                postalCode: string | null;
                customerGuideCompletedAt: Date | null;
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
    /**
     * Remember that this user finished or dismissed the customer dashboard tour.
     * Stored on the user profile, not on a team.
     */
    setCustomerGuideCompleted: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            completed: boolean;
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
    /**
     * Update user profile information
     */
    updateProfile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name?: string | undefined;
            firstName?: string | undefined;
            lastName?: string | undefined;
            phone?: string | undefined;
            address?: string | undefined;
            city?: string | undefined;
            state?: string | undefined;
            country?: string | undefined;
            postalCode?: string | undefined;
        };
        output: {
            success: boolean;
            message?: string | undefined;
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
     * Get all active sessions for current user
     */
    getSessions: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            token: string;
            ipAddress: string | null;
            userAgent: string | null;
            createdAt: Date;
            updatedAt: Date;
            expiresAt: Date;
            isCurrent: boolean;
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
    /**
     * Revoke a specific session
     */
    revokeSession: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
        };
        output: {
            success: boolean;
            message?: string | undefined;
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
     * Revoke all sessions for the current user, including the current session.
     */
    revokeAllSessions: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
        output: {
            success: boolean;
            revokedCount: number;
            message?: string | undefined;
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
     * Get user information by ID with optional field selection
     * This is useful for cases where you only need specific user fields
     */
    getUserById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
            fields?: ("id" | "name" | "createdAt" | "updatedAt" | "email" | "emailVerified" | "role" | "status" | "lastLoginAt" | "image" | "profile")[] | undefined;
        };
        output: Record<string, unknown>;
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
     * Get multiple users by IDs in a single request (batched)
     * Returns a map of userId -> user data for efficient lookups
     */
    getUsersByIds: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userIds: string[];
            fields?: ("id" | "name" | "createdAt" | "updatedAt" | "email" | "emailVerified" | "role" | "status" | "lastLoginAt" | "image" | "profile")[] | undefined;
        };
        output: Record<string, any>;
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
     * Agency: list customer users with profile completeness for domain registrant selection.
     */
    listCustomersForRegistrant: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
            email: string;
            profileComplete: boolean;
            missingFields: string[];
            profile: {
                firstName: string | null;
                lastName: string | null;
                phone: string | null;
                address: string | null;
                city: string | null;
                state: string | null;
                country: string | null;
                postalCode: string | null;
            } | null;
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
    /**
     * Agency: organizations a customer belongs to, so checkout can link the order to that team.
     */
    listTeamsForCustomer: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            name: string;
            slug: string;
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
