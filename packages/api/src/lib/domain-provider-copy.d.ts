/**
 * Hide registry/reseller vendor names from user-facing domain copy.
 * Agency UI/API may use OP / KC; customers never see provider names.
 */
export declare const CUSTOMER_DOMAIN_ERROR_MESSAGE = "An error occurred. Please try again or contact support about your issue.";
export type DomainProviderAudience = "agency" | "customer";
export declare function isAgencyDomainAudienceRole(role?: string | null): boolean;
export declare function domainProviderAudienceFromContext(ctx?: {
    session?: {
        user?: {
            role?: string | null;
        } | null;
    } | null;
    apiKey?: unknown;
} | null): DomainProviderAudience;
export declare function mentionsDomainProvider(text: string | null | undefined): boolean;
export declare function abbreviateDomainProviderNames(text: string): string;
export declare function sanitizeDomainProviderMessage(message: string | null | undefined, audience: DomainProviderAudience): string | null | undefined;
