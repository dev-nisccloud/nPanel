/**
 * Shared error handling utilities for OAuth system
 * Provides consistent error messages and proper error classification
 */
import { TRPCError } from "@trpc/server";
import type { Context } from "../context";
/**
 * Error severity levels
 */
export type ErrorSeverity = "low" | "medium" | "high" | "critical";
/**
 * OAuth error types
 */
export type OAuthErrorType = "token_expired" | "token_revoked" | "invalid_scope" | "rate_limit" | "platform_error" | "network_error" | "validation_error" | "permission_denied" | "resource_not_found" | "unknown";
/**
 * OAuth error details for logging and debugging
 */
export interface OAuthErrorDetails {
    type: OAuthErrorType;
    severity: ErrorSeverity;
    platform?: string;
    platformErrorCode?: string | number;
    platformErrorMessage?: string;
    requiresReconnect?: boolean;
    retryable?: boolean;
    metadata?: Record<string, unknown>;
}
/**
 * Check if user is a super admin who can see detailed errors
 */
export declare function isSuperAdmin(ctx?: Context): boolean;
/**
 * Check if user is any admin role
 */
export declare function isAdmin(ctx?: Context): boolean;
/**
 * Get user-facing error message based on role
 * Super admins get detailed errors, regular users get generic messages
 */
export declare function getUserFacingMessage(details: OAuthErrorDetails, ctx?: Context): string;
/**
 * Create a TRPC error with appropriate message for user's role
 */
export declare function createOAuthError(details: OAuthErrorDetails, ctx?: Context): TRPCError;
/**
 * Classify Meta/Facebook Graph API errors
 */
export declare function classifyMetaError(error: {
    code?: number;
    error_subcode?: number;
    type?: string;
    message?: string;
    error_user_title?: string;
    error_user_msg?: string;
}): OAuthErrorDetails;
/**
 * Handle network/fetch errors
 */
export declare function classifyNetworkError(error: Error): OAuthErrorDetails;
/**
 * Log OAuth error for debugging (to be consumed by logging middleware)
 */
export declare function logOAuthError(details: OAuthErrorDetails, context: {
    userId?: string;
    connectionId?: string;
    assetId?: string;
    action?: string;
}): void;
/**
 * Determine if error should trigger a reconnect requirement
 */
export declare function shouldRequireReconnect(details: OAuthErrorDetails): boolean;
/**
 * Determine if operation should be retried
 */
export declare function shouldRetry(details: OAuthErrorDetails, retryCount: number): boolean;
/**
 * Calculate retry delay with exponential backoff
 */
export declare function getRetryDelay(retryCount: number, errorType: OAuthErrorType): number;
