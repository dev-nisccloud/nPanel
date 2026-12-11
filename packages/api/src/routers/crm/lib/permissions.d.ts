/**
 * CRM Permission & Authorization Utilities
 *
 * Provides:
 * - Agency-only access controls
 * - Permission checking
 * - Error handling helpers
 */
import type { Context } from "../../../trpc";
export declare const CRM_PERMISSIONS: {
    readonly VIEW: "/hq/crm";
    readonly COMPANIES: "/hq/crm/companies";
    readonly CONTACTS: "/hq/crm/contacts";
    readonly DEALS: "/hq/crm/deals";
    readonly ACTIVITIES: "/hq/crm/activities";
    readonly TASKS: "/hq/crm/tasks";
    readonly NOTES: "/hq/crm/notes";
    readonly TAGS: "/hq/crm/tags";
    readonly CUSTOM_FIELDS: "/hq/crm/custom-fields";
    readonly PIPELINES: "/hq/crm/pipelines";
    readonly ANALYTICS: "/hq/crm/analytics";
    readonly SETTINGS: "/hq/crm/settings";
    readonly SYNC: "/hq/crm/sync";
    readonly AI: "/hq/crm/ai";
};
/**
 * Check if user has an agency role
 */
export declare function isAgencyUser(role: string | null | undefined): boolean;
/**
 * Assert user has agency role or throw
 */
export declare function assertAgencyUser(role: string | null | undefined): asserts role is string;
/**
 * Assert user is authenticated
 */
export declare function assertAuthenticated(ctx: Context): asserts ctx is Context & {
    session: NonNullable<Context["session"]>;
};
/**
 * Get authenticated user from context or throw
 */
export declare function getAuthenticatedUser(ctx: Context): {
    id: string;
    email: string | null | undefined;
    name: string | null | undefined;
    role: string;
};
/**
 * Check if user has admin role
 */
export declare function isAgencyAdmin(role: string | null | undefined): boolean;
/**
 * Assert user has admin role
 */
export declare function assertAgencyAdmin(role: string | null | undefined): asserts role is "AGENCY_ADMIN" | "AGENCY_SUPER_ADMIN";
/**
 * Check if user owns a resource or is admin
 */
export declare function canAccessResource(params: {
    userId: string;
    ownerId: string;
    role: string;
}): boolean;
/**
 * Assert user can access a resource
 */
export declare function assertCanAccessResource(params: {
    userId: string;
    ownerId: string;
    role: string;
    resourceType: string;
}): void;
/**
 * Error messages for common scenarios
 */
export declare const CRM_ERRORS: {
    readonly NOT_FOUND: (entityType: string) => {
        code: "NOT_FOUND";
        message: string;
    };
    readonly ALREADY_EXISTS: (entityType: string) => {
        code: "CONFLICT";
        message: string;
    };
    readonly INVALID_INPUT: (message: string) => {
        code: "BAD_REQUEST";
        message: string;
    };
    readonly OPERATION_FAILED: (operation: string) => {
        code: "INTERNAL_SERVER_ERROR";
        message: string;
    };
    readonly DEPENDENCY_EXISTS: (entityType: string, dependency: string) => {
        code: "CONFLICT";
        message: string;
    };
};
/**
 * Throw a standardized not found error
 */
export declare function throwNotFound(entityType: string): never;
/**
 * Throw a standardized already exists error
 */
export declare function throwAlreadyExists(entityType: string): never;
/**
 * Throw a standardized invalid input error
 */
export declare function throwInvalidInput(message: string): never;
/**
 * Throw a standardized operation failed error
 */
export declare function throwOperationFailed(operation: string): never;
/**
 * Throw a dependency exists error
 */
export declare function throwDependencyExists(entityType: string, dependency: string): never;
/**
 * Safely handle database operations with proper error mapping
 */
export declare function handleDatabaseOperation<T>(operation: () => Promise<T>, errorContext: string): Promise<T>;
/**
 * Validate pagination parameters
 */
export declare function validatePagination(params: {
    page?: number;
    limit?: number;
}): {
    page: number;
    limit: number;
};
/**
 * Build pagination metadata
 */
export declare function readCount(row: {
    count: number;
} | undefined): number;
export declare function buildPaginationMetadata(params: {
    page: number;
    limit: number;
    total: number;
}): {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
    hasPrevious: boolean;
};
