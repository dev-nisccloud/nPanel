import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, publicProcedure, protectedProcedure, agencyStaffProcedure } from '../../trpc';
import { createOpenProviderClient, OpenProviderApiError } from '../../lib/openprovider-client';
import { submitTransferFoaConfirmation } from '../../lib/openprovider-transfer-foa';
import { getRedisClient } from '../../lib/redis';
import { updateContactProcedure } from './update-contact';
import { assertAgencySuperAdmin } from '../../lib/domain-transfer-access';
import { domainProviderAudienceFromContext } from "../../lib/domain-provider-copy";
import { loadMarginMapCached, retailAmount, withRetailPrices } from "../../lib/domain-retail-pricing";
import { probeDnsTaken } from "../../lib/domain-dns-taken";
import { assertCanManageRegistrarDomain, assertCanTransferRegistrarDomain, loadOwnedRegistrarDomains, loadTransferableRegistrarDomains, ownsDomain, } from "../../lib/registrar-access";
import { userIsAgencyStaff } from "../../lib/domain-transfer-access";
/** Whether an OpenProvider error indicates expired/invalid auth (retry with re-auth). */
function isOpenProviderAuthError(error) {
    return error instanceof OpenProviderApiError && (error.code === 401 || error.code === 403);
}
/** Whether an OpenProvider error is transient (timeout or server error); can retry once. */
function isOpenProviderTransientError(error) {
    if (!(error instanceof OpenProviderApiError))
        return false;
    return error.code === 504 || (error.code >= 500 && error.code < 600);
}
/** Redis key and TTL for OpenProvider auth token (long-lived, like exchange rates). Token lasts 48h; we store 47h. */
const OPENPROVIDER_TOKEN_KEY = 'openprovider:auth-token';
const OPENPROVIDER_TOKEN_TTL_SEC = 47 * 60 * 60; // 47 hours
const OPENPROVIDER_TRANSIENT_RETRY_DELAY_MS = 400;
const DOMAIN_CHECK_CACHE_TTL_SEC = 600; // 10 min for domain availability
/** Per-process copy of the token so searches skip the sign-in round trip even when Redis is not configured. */
let memoryToken = null;
async function signInOpenProvider(client) {
    const redis = getRedisClient();
    const authResponse = await client.authenticate({
        username: process.env.OPENPROVIDER_USERNAME,
        password: process.env.OPENPROVIDER_PASSWORD,
        ip: process.env.OPENPROVIDER_IP,
    });
    const token = authResponse?.data?.token;
    if (!token)
        return;
    const expiresAt = Date.now() + OPENPROVIDER_TOKEN_TTL_SEC * 1000;
    memoryToken = { token, expiresAt };
    if (redis) {
        await redis.setex(OPENPROVIDER_TOKEN_KEY, OPENPROVIDER_TOKEN_TTL_SEC, JSON.stringify({ token, expiresAt })).catch(() => { });
    }
}
/** Gives the client a token from memory, then Redis, then a fresh sign-in. */
async function ensureOpenProviderToken(client) {
    if (client.isAuthenticated())
        return;
    if (memoryToken && memoryToken.expiresAt > Date.now()) {
        client.setToken(memoryToken.token);
        return;
    }
    const redis = getRedisClient();
    if (redis) {
        try {
            const cachedToken = await redis.get(OPENPROVIDER_TOKEN_KEY);
            if (cachedToken) {
                const parsed = typeof cachedToken === 'string' ? JSON.parse(cachedToken) : cachedToken;
                if (parsed?.token && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
                    memoryToken = { token: parsed.token, expiresAt: parsed.expiresAt };
                    client.setToken(parsed.token);
                    return;
                }
            }
        }
        catch {
            // Ignore Redis parse/read errors; fall back to sign-in
        }
    }
    await signInOpenProvider(client);
}
/** Drops every cached token after OpenProvider rejects it. */
async function forgetOpenProviderToken() {
    memoryToken = null;
    const redis = getRedisClient();
    if (redis)
        await redis.del(OPENPROVIDER_TOKEN_KEY).catch(() => { });
}
const WARM_UP_MIN_INTERVAL_MS = 3 * 60_000;
let lastOpenProviderWarmUp = 0;
/** Signs in ahead of a search; at most once every few minutes per process, never throws. */
export async function warmUpOpenProvider() {
    if (memoryToken && memoryToken.expiresAt > Date.now())
        return true;
    if (Date.now() - lastOpenProviderWarmUp < WARM_UP_MIN_INTERVAL_MS)
        return false;
    lastOpenProviderWarmUp = Date.now();
    try {
        await ensureOpenProviderToken(createOpenProviderClient());
        return memoryToken !== null;
    }
    catch (error) {
        console.warn('[OpenProvider] warm-up sign-in failed', {
            error: error instanceof Error ? error.message : String(error),
        });
        return false;
    }
}
const TransferFoaConfirmationSchema = z.object({
    domainId: z.string().min(1, 'Domain ID is required').max(32),
    authCode: z.string().min(1, 'Authorization code is required').max(128),
    approve: z.enum(['yes', 'no']),
});
// Validation schemas
const DomainCheckRequestSchema = z.object({
    domains: z.array(z.object({
        name: z.string().min(1, 'Domain name is required'),
        extension: z.string().min(1, 'Domain extension is required'),
    })).optional(),
    name: z.string().min(1, 'Domain name is required').optional(),
    extensions: z.array(z.string().min(1, 'Extension cannot be empty')).optional(),
    with_price: z.boolean().optional().default(true),
    // WHOIS is slow and unused by the public search UI. Opt in only when a staff tool needs it.
    with_whois: z.boolean().optional().default(false),
    additional_data: z.object({
        idn_script: z.string().optional(),
    }).optional(),
}).refine((data) => data.domains || data.name, {
    message: "Either 'domains' array or 'name' must be provided"
}).refine((data) => {
    // When checking by name (no domains array), extensions are required (UI always passes them).
    if (data.name && !data.domains)
        return (data.extensions?.length ?? 0) > 0;
    return true;
}, {
    message: "extensions are required when checking by name (e.g. ['.com', '.net']). Pass the TLDs to check.",
    path: ['extensions'],
});
const DomainRegistrationRequestSchema = z.object({
    name: z.string().min(1, 'Domain name is required'),
    extension: z.string().min(1, 'Domain extension is required'),
    period: z.number().min(1).max(10).optional().default(1),
    owner_handle: z.string().min(1, 'Owner handle is required'),
    admin_handle: z.string().min(1, 'Admin handle is required'),
    tech_handle: z.string().min(1, 'Tech handle is required'),
    billing_handle: z.string().optional(),
    reseller_handle: z.string().optional(),
    name_servers: z.array(z.object({
        name: z.string().min(1, 'Nameserver name is required'),
        ip: z.string().optional(),
    })).optional(),
    ns_group: z.string().optional(),
    autorenew: z.enum(['on', 'off', 'default']).optional().default('default'),
    is_private_whois_enabled: z.boolean().optional().default(false),
    promo_code: z.string().optional(),
    dnssec_keys: z.array(z.object({
        flags: z.number(),
        protocol: z.number(),
        algorithm: z.number(),
        public_key: z.string(),
    })).optional(),
    additional_data: z.record(z.string(), z.any()).optional(),
});
const DomainTransferRequestSchema = z.object({
    domain: z.object({
        name: z.string().min(1, 'Domain name is required'),
        extension: z.string().min(1, 'Domain extension is required'),
    }),
    auth_code: z.string().min(1, 'Auth code is required'),
    owner_handle: z.string().min(1, 'Owner handle is required'),
    admin_handle: z.string().min(1, 'Admin handle is required'),
    tech_handle: z.string().min(1, 'Tech handle is required'),
    billing_handle: z.string().optional(),
    autorenew: z.enum(['on', 'off', 'default']).optional().default('default'),
    name_servers: z.array(z.object({
        name: z.string().min(1, 'Nameserver name is required'),
        ip: z.string().optional(),
    })).optional(),
    ns_group: z.string().optional(),
});
const DomainSearchRequestSchema = z.object({
    domain_name_pattern: z.string().optional(),
    limit: z.number().min(1).max(1000).optional().default(100),
    offset: z.number().min(0).optional().default(0),
    status: z.enum(['ACT', 'REQ', 'DEL', 'FAIL']).optional(),
});
const DomainListRequestSchema = z.object({
    domain_name_pattern: z.string().optional(),
    limit: z.number().min(1).max(1000).optional().default(100),
    offset: z.number().min(0).optional().default(0),
    status: z.enum(['ACT', 'REQ', 'DEL', 'FAIL']).optional(),
    with_customer_info: z.boolean().optional().default(false),
});
const DomainUpdateRequestSchema = z.object({
    domainId: z.number().min(1, 'Domain ID is required'),
    owner_handle: z.string().optional(),
    admin_handle: z.string().optional(),
    tech_handle: z.string().optional(),
    billing_handle: z.string().optional(),
    ns_group: z.string().optional(),
    name_servers: z.array(z.object({
        name: z.string().min(1, 'Nameserver name is required'),
        ip: z.string().optional(),
    })).optional(),
    autorenew: z.enum(['on', 'off', 'default']).optional(),
    is_locked: z.boolean().optional(),
    is_private_whois_enabled: z.boolean().optional(),
    is_dnssec_enabled: z.boolean().optional(),
    dnssec_keys: z.array(z.object({
        flags: z.number(),
        protocol: z.number(),
        algorithm: z.number(),
        public_key: z.string(),
    })).optional(),
});
const DomainRenewalRequestSchema = z.object({
    domainId: z.number().min(1, 'Domain ID is required'),
    period: z.number().min(1).max(10).optional().default(1),
});
const DomainPricingRequestSchema = z.object({
    domain: z.object({
        name: z.string().min(1, 'Domain name is required'),
        extension: z.string().min(1, 'Domain extension is required'),
    }),
    operation: z.enum(['create', 'transfer', 'renew', 'restore']),
    period: z.number().min(1).max(10).optional().default(1),
    additional_data: z.object({
        idn_script: z.string().optional(),
    }).optional(),
});
const AdditionalDataRequestSchema = z.object({
    extension: z.string().min(1, 'Extension is required'),
});
const CustomerAdditionalDataRequestSchema = z.object({
    extension: z.string().min(1, 'Extension is required'),
    name: z.string().optional(),
});
/** The availability check as OpenProvider returns it, with the registrar's own prices. */
async function runDomainAvailabilityCheck(input) {
    try {
        // P1-6: Check Redis cache before making API call
        const redis = getRedisClient();
        let cacheKey = null;
        if (redis && input.name) {
            // Create cache key from input parameters
            // Sort a copy only for the cache key  never mutate request extension order.
            const extensionsKey = input.extensions
                ? [...input.extensions].sort().join(',')
                : 'all';
            cacheKey = `domain-check:${input.name}:${extensionsKey}:${input.with_price}:${input.with_whois}`;
            try {
                const cached = await redis.get(cacheKey);
                if (cached) {
                    // Return cached response
                    const cachedResponse = typeof cached === 'string' ? JSON.parse(cached) : cached;
                    return {
                        ...cachedResponse,
                        meta: {
                            ...cachedResponse.meta,
                            cached: true,
                        },
                    };
                }
            }
            catch (cacheError) {
                console.error('Failed to read from cache:', cacheError);
                // Continue with API call if cache read fails
            }
        }
        let checkRequest;
        if (input.name && !input.domains) {
            // Extensions are required when checking by name (validated by schema)
            const extensionsToUse = (input.extensions ?? []).map(ext => ext.startsWith('.') ? ext : `.${ext}`);
            checkRequest = {
                domains: extensionsToUse.map(extension => ({
                    name: input.name,
                    extension: extension.startsWith('.') ? extension.substring(1) : extension,
                })),
                with_price: input.with_price,
                with_whois: input.with_whois,
                additional_data: input.additional_data,
            };
        }
        else {
            checkRequest = {
                domains: input.domains.map(domain => ({
                    name: domain.name,
                    extension: domain.extension.startsWith('.') ? domain.extension.substring(1) : domain.extension,
                })),
                with_price: input.with_price,
                with_whois: input.with_whois,
                additional_data: input.additional_data,
            };
        }
        // Instant Hostinger-style filter: live DNS => taken. Empty DNS still goes to OpenProvider.
        const dnsProvenTaken = [];
        if (checkRequest.domains && checkRequest.domains.length > 0) {
            const fqdns = checkRequest.domains.map((d) => `${d.name}.${d.extension}`.toLowerCase());
            const probes = await probeDnsTaken(fqdns);
            const dnsTaken = new Map(probes);
            for (const [domain, taken] of dnsTaken) {
                if (taken) {
                    dnsProvenTaken.push({
                        domain,
                        status: "active",
                        reason: "Domain already has public DNS",
                    });
                }
            }
            checkRequest = {
                ...checkRequest,
                domains: checkRequest.domains.filter((d) => !dnsTaken.get(`${d.name}.${d.extension}`.toLowerCase())),
            };
        }
        const client = createOpenProviderClient();
        const needsRegistrar = (checkRequest.domains?.length ?? 0) > 0;
        // Use token from Redis when available to skip auth round-trip (resilient + performant across cold starts)
        if (needsRegistrar) {
            try {
                await ensureOpenProviderToken(client);
            }
            catch {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'OpenProvider service unavailable. Please check your environment credentials.',
                });
            }
        }
        const doCheck = async () => {
            if (!checkRequest.domains || checkRequest.domains.length === 0) {
                return { code: 0, desc: "OK", data: { results: [] } };
            }
            if (checkRequest.domains && checkRequest.domains.length > 15) {
                const batchSize = 15;
                const batches = [];
                for (let i = 0; i < checkRequest.domains.length; i += batchSize) {
                    batches.push({
                        domains: checkRequest.domains.slice(i, i + batchSize),
                        with_price: checkRequest.with_price,
                        with_whois: checkRequest.with_whois,
                        additional_data: checkRequest.additional_data,
                    });
                }
                const batchResults = [];
                const CONCURRENCY_LIMIT = 5;
                let currentBatchIndex = 0;
                // Worker function to process batches from the queue
                const worker = async () => {
                    while (currentBatchIndex < batches.length) {
                        const batchIndex = currentBatchIndex++;
                        const batch = batches[batchIndex];
                        if (!batch)
                            continue;
                        try {
                            const batchResponse = await client.checkDomains(batch);
                            if (batchResponse.code !== 0) {
                                throw new TRPCError({ code: 'BAD_REQUEST', message: batchResponse.desc });
                            }
                            batchResults.push(...(batchResponse.data.results || []));
                        }
                        catch (error) {
                            console.error(`Batch ${batchIndex + 1} failed:`, error);
                            // We continue processing even if one batch fails, to return partial results
                        }
                    }
                };
                // Start up to CONCURRENCY_LIMIT workers
                const workers = Array.from({ length: Math.min(CONCURRENCY_LIMIT, batches.length) }, () => worker());
                await Promise.all(workers);
                return { code: 0, desc: "OK", data: { results: batchResults } };
            }
            const checkResponse = await client.checkDomains(checkRequest);
            if (checkResponse.code !== 0) {
                throw new TRPCError({ code: 'BAD_REQUEST', message: checkResponse.desc });
            }
            return checkResponse;
        };
        let checkResponse;
        try {
            checkResponse = await doCheck();
        }
        catch (firstError) {
            if (isOpenProviderAuthError(firstError)) {
                await forgetOpenProviderToken();
                await signInOpenProvider(client);
                checkResponse = await doCheck();
            }
            else if (isOpenProviderTransientError(firstError)) {
                await new Promise(resolve => setTimeout(resolve, OPENPROVIDER_TRANSIENT_RETRY_DELAY_MS));
                checkResponse = await doCheck();
            }
            else {
                throw firstError;
            }
        }
        const registrarResults = Array.isArray(checkResponse.data?.results)
            ? checkResponse.data.results
            : [];
        const mergedResults = [...dnsProvenTaken, ...registrarResults];
        const response = {
            success: true,
            data: { ...checkResponse.data, results: mergedResults },
            meta: {
                checked_at: new Date().toISOString(),
                total_domains_checked: dnsProvenTaken.length + (checkRequest.domains?.length ?? 0),
                request_type: input.name ? 'name_with_specific_extensions' : 'specific_domains',
                cached: false,
                dnsTakenCount: dnsProvenTaken.length,
                registrarCheckedCount: checkRequest.domains?.length ?? 0,
            },
        };
        // Cache the response (10 min) to reduce OpenProvider load and improve repeat-search latency
        if (redis && cacheKey) {
            try {
                await redis.setex(cacheKey, DOMAIN_CHECK_CACHE_TTL_SEC, JSON.stringify(response));
            }
            catch (cacheError) {
                console.error('Failed to cache response:', cacheError);
                // Don't throw error - caching failure shouldn't break the API
            }
        }
        return response;
    }
    catch (error) {
        console.error('OpenProvider domain check error:', error);
        if (error instanceof z.ZodError) {
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Invalid request data',
                cause: error.issues.map((err) => ({
                    field: err.path.join('.'),
                    message: err.message,
                })),
            });
        }
        if (error instanceof OpenProviderApiError) {
            throw new TRPCError({
                code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                message: error.description,
            });
        }
        if (error instanceof TRPCError) {
            throw error;
        }
        throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error',
        });
    }
}
export const openProviderDomainsRouter = router({
    /**
     * Check domain availability and pricing
     */
    checkAvailability: publicProcedure
        .input(DomainCheckRequestSchema)
        .query(async ({ ctx, input }) => {
        const raw = await runDomainAvailabilityCheck(input);
        // Nisc HQ staff see the registrar's price and the real margin. Everyone else gets the retail
        // price with the margin already applied, and never the registrar's price.
        if (domainProviderAudienceFromContext(ctx) === "agency")
            return raw;
        const map = await loadMarginMapCached();
        return {
            ...raw,
            data: { ...raw.data, results: withRetailPrices(raw.data?.results ?? [], map) },
            meta: { ...raw.meta, pricesIncludeMargin: true },
        };
    }),
    /**
     * Register a new domain
     */
    register: agencyStaffProcedure
        .input(DomainRegistrationRequestSchema)
        .mutation(async ({ input }) => {
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const registrationRequest = {
                domain: {
                    name: input.name,
                    extension: input.extension,
                },
                period: input.period,
                owner_handle: input.owner_handle,
                admin_handle: input.admin_handle,
                tech_handle: input.tech_handle,
                billing_handle: input.billing_handle,
                reseller_handle: input.reseller_handle,
                name_servers: input.name_servers,
                ns_group: input.ns_group,
                autorenew: input.autorenew,
                is_private_whois_enabled: input.is_private_whois_enabled,
                promo_code: input.promo_code,
                dnssec_keys: input.dnssec_keys,
                additional_data: input.additional_data,
            };
            const response = await client.registerDomain(registrationRequest);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    registered_at: new Date().toISOString(),
                    domain: `${input.name}${input.extension}`,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain registration error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Transfer a domain from another registrar
     */
    transfer: agencyStaffProcedure
        .input(DomainTransferRequestSchema)
        .mutation(async ({ input }) => {
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const transferRequest = {
                domain: input.domain,
                auth_code: input.auth_code,
                owner_handle: input.owner_handle,
                admin_handle: input.admin_handle,
                tech_handle: input.tech_handle,
                billing_handle: input.billing_handle,
                autorenew: input.autorenew,
                name_servers: input.name_servers,
                ns_group: input.ns_group,
            };
            const response = await client.transferDomain(transferRequest);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    transfer_initiated_at: new Date().toISOString(),
                    domain: `${input.domain.name}${input.domain.extension}`,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain transfer error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Search domains in your account
     */
    search: agencyStaffProcedure
        .input(DomainSearchRequestSchema)
        .query(async ({ input }) => {
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const searchRequest = {
                domain_name_pattern: input.domain_name_pattern,
                limit: input.limit,
                offset: input.offset,
                status: input.status,
            };
            const response = await client.searchDomains(searchRequest);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    searched_at: new Date().toISOString(),
                    total: response.data.total,
                    limit: input.limit,
                    offset: input.offset,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain search error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * List all domains (Domains Portfolio)
     * This is a user-friendly endpoint for the domains portfolio page
     */
    list: protectedProcedure
        .input(DomainListRequestSchema)
        .query(async ({ ctx, input }) => {
        // The registrar account holds every customer's domains. Staff see all of them; anyone else
        // sees only the domains their own account or teams hold.
        const callerIsStaff = await userIsAgencyStaff(ctx.session.user.id);
        const callerOwned = callerIsStaff ? null : await loadOwnedRegistrarDomains(ctx.session.user.id);
        const callerCanTransfer = callerIsStaff ? null : await loadTransferableRegistrarDomains(ctx.session.user.id);
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const searchRequest = {
                domain_name_pattern: input.domain_name_pattern,
                limit: input.limit,
                offset: input.offset,
                status: input.status,
            };
            const response = await client.searchDomains(searchRequest);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            // Map OpenProvider response to our domain portfolio format
            const mappedDomains = response.data.results.map((domain) => {
                // Handle domain field - it might be a string or an object
                let domainString;
                let extension;
                if (typeof domain.domain === 'string') {
                    // Domain is a string like "example.com"
                    domainString = domain.domain;
                    const domainParts = domain.domain.split('.');
                    extension = `.${domainParts.slice(1).join('.')}`;
                }
                else if (domain.domain && typeof domain.domain === 'object') {
                    // Domain is an object with name and extension properties
                    const domainObj = domain.domain;
                    const domainName = domainObj.name || '';
                    const ext = domainObj.extension || '';
                    extension = ext.startsWith('.') ? ext : `.${ext}`;
                    domainString = `${domainName}${extension}`;
                }
                else {
                    // Fallback - log error and skip this domain
                    console.error('Invalid domain format:', domain.domain);
                    throw new TRPCError({
                        code: 'INTERNAL_SERVER_ERROR',
                        message: `Invalid domain format received from OpenProvider: ${JSON.stringify(domain.domain)}`,
                    });
                }
                // Map status from OpenProvider to our format
                const statusMap = {
                    'ACT': 'ACTIVE',
                    'REQ': 'PENDING',
                    'DEL': 'EXPIRED',
                    'FAIL': 'SUSPENDED',
                };
                // Check if domain is expired
                const expiryDate = new Date(domain.expiration_date);
                const isExpired = expiryDate < new Date();
                const mappedStatus = isExpired ? 'EXPIRED' : (statusMap[domain.status] || 'PENDING');
                // Extract owner information if available
                const owner = domain.owner;
                const ownerName = owner?.full_name || owner?.company_name || domain.owner_handle || '';
                const ownerCompany = owner?.company_name || '';
                return {
                    id: domain.id.toString(),
                    domain: domainString,
                    status: mappedStatus,
                    registrationDate: domain.creation_date,
                    expiryDate: domain.expiration_date,
                    clientName: ownerName,
                    clientEmail: '', // Will be populated if with_customer_info is true
                    tld: extension,
                    autoRenewal: domain.autorenew === 'on',
                    nameservers: domain.name_servers.map((ns) => ns.name),
                    // Additional OpenProvider fields
                    ownerHandle: domain.owner_handle,
                    adminHandle: domain.admin_handle,
                    techHandle: domain.tech_handle,
                    billingHandle: domain.billing_handle,
                    isLocked: domain.is_locked,
                    isPrivateWhois: domain.is_private_whois_enabled,
                    isDnssecEnabled: domain.is_dnssec_enabled,
                    authCode: callerCanTransfer === null ||
                        ownsDomain(callerCanTransfer, { openProviderId: domain.id, domainName: domainString })
                        ? domain.auth_code
                        : undefined,
                    renewalDate: domain.renewal_date,
                    // Extended fields from OpenProvider
                    resellerId: domain.reseller_id,
                    nsgroupId: domain.nsgroup_id,
                    nsGroup: domain.ns_group,
                    type: domain.type,
                    canRenew: domain.can_renew,
                    isLockable: domain.is_lockable,
                    isDeleted: domain.is_deleted,
                    isPremium: domain.is_premium,
                    isAbusive: domain.is_abusive,
                    isParked: domain.is_parked,
                    orderDate: domain.order_date,
                    activeDate: domain.active_date,
                    registryExpirationDate: domain.registry_expiration_date,
                    lastChanged: domain.last_changed,
                    ownerCompanyName: ownerCompany,
                    ownerFullName: owner?.full_name || '',
                    comments: domain.comments || '',
                    unit: domain.unit,
                    dnssec: domain.dnssec,
                    nameServersFull: domain.name_servers.map((ns) => ({
                        name: ns.name,
                        ip: ns.ip,
                        ip6: ns.ip6,
                        seqNr: ns.seq_nr,
                    })),
                };
            });
            // If with_customer_info is true, fetch customer details for each unique handle
            if (input.with_customer_info) {
                // TODO: Implement customer info fetching
                // For now, we'll use the handle as the client name
                // This would require calling the customer search endpoint for each unique handle
            }
            const visibleDomains = callerOwned
                ? mappedDomains.filter((d) => ownsDomain(callerOwned, { openProviderId: Number(d.id) }))
                : mappedDomains;
            return {
                success: true,
                data: visibleDomains,
                meta: {
                    total: callerOwned ? visibleDomains.length : response.data.total,
                    limit: input.limit,
                    offset: input.offset,
                    retrieved_at: new Date().toISOString(),
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain list error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Update domain attributes
     */
    update: protectedProcedure
        .input(DomainUpdateRequestSchema)
        .mutation(async ({ ctx, input }) => {
        await assertCanManageRegistrarDomain(ctx.session.user.id, { openProviderId: input.domainId });
        if (input.is_locked !== undefined) {
            await assertCanTransferRegistrarDomain(ctx.session.user.id, { openProviderId: input.domainId }, "lock");
        }
        const wantsContactChange = Boolean(input.owner_handle || input.admin_handle || input.tech_handle || input.billing_handle);
        if (wantsContactChange) {
            await assertAgencySuperAdmin(ctx.session.user.id);
        }
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const updateRequest = {
                owner_handle: input.owner_handle,
                admin_handle: input.admin_handle,
                tech_handle: input.tech_handle,
                billing_handle: input.billing_handle,
                ns_group: input.ns_group,
                name_servers: input.name_servers,
                autorenew: input.autorenew,
                is_locked: input.is_locked,
                is_private_whois_enabled: input.is_private_whois_enabled,
                is_dnssec_enabled: input.is_dnssec_enabled,
                dnssec_keys: input.dnssec_keys,
            };
            const response = await client.updateDomain(input.domainId, updateRequest);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    updated_at: new Date().toISOString(),
                    domain_id: input.domainId,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain update error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                const supportUrl = 'https://support.openprovider.eu/hc/en-us/articles/7265441900946';
                const alreadyHasSupportLink = error.code === 399 &&
                    (error.description.includes('support.openprovider.eu') ||
                        error.description.includes('7265441900946'));
                const hint399 = error.code === 399
                    ? alreadyHasSupportLink
                        ? ' Nameserver/registry updates can fail due to propagation, format, or TLD restrictions.'
                        : ` Nameserver/registry updates can fail due to propagation, format, or TLD restrictions. For more details see: ${supportUrl}`
                    : '';
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description + hint399,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Renew a domain
     */
    renew: agencyStaffProcedure
        .input(DomainRenewalRequestSchema)
        .mutation(async ({ input }) => {
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const renewalRequest = {
                period: input.period,
            };
            const response = await client.renewDomain(input.domainId, renewalRequest);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    renewed_at: new Date().toISOString(),
                    domain_id: input.domainId,
                    renewal_period: input.period,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain renewal error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Get domain auth code
     */
    getAuthCode: protectedProcedure
        .input(z.object({
        domainId: z.number().min(1, 'Domain ID is required'),
    }))
        .query(async ({ ctx, input }) => {
        await assertCanTransferRegistrarDomain(ctx.session.user.id, { openProviderId: input.domainId }, "view");
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const response = await client.getDomainAuthCode(input.domainId);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    retrieved_at: new Date().toISOString(),
                    domain_id: input.domainId,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain auth code retrieval error:', error);
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Reset domain auth code
     */
    resetAuthCode: protectedProcedure
        .input(z.object({
        domainId: z.number().min(1, 'Domain ID is required'),
        auth_code_type: z.enum(['external', 'internal']).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        await assertCanTransferRegistrarDomain(ctx.session.user.id, { openProviderId: input.domainId }, "change");
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const response = await client.resetDomainAuthCode(input.domainId, {
                auth_code_type: input.auth_code_type,
            });
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    reset_at: new Date().toISOString(),
                    domain_id: input.domainId,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain auth code reset error:', error);
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Delete a domain
     */
    delete: agencyStaffProcedure
        .input(z.object({
        domainId: z.number().min(1, 'Domain ID is required'),
        domainName: z.string().min(1, 'Domain name is required'),
        domainExtension: z.string().min(1, 'Domain extension is required'),
    }))
        .mutation(async ({ input }) => {
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const response = await client.deleteDomain(input.domainId, {
                domain: {
                    name: input.domainName,
                    extension: input.domainExtension,
                },
            });
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response,
                meta: {
                    deleted_at: new Date().toISOString(),
                    domain_id: input.domainId,
                    domain: `${input.domainName}${input.domainExtension}`,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain deletion error:', error);
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Restore a domain
     */
    restore: agencyStaffProcedure
        .input(z.object({
        domainId: z.number().min(1, 'Domain ID is required'),
    }))
        .mutation(async ({ input }) => {
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const response = await client.restoreDomain(input.domainId);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response,
                meta: {
                    restored_at: new Date().toISOString(),
                    domain_id: input.domainId,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain restoration error:', error);
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Get domain pricing
     */
    getPricing: protectedProcedure
        .input(DomainPricingRequestSchema)
        .query(async ({ ctx, input }) => {
        const callerIsStaff = await userIsAgencyStaff(ctx.session.user.id);
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const pricingRequest = {
                domain: input.domain,
                operation: input.operation,
                period: input.period,
                additional_data: input.additional_data,
            };
            const response = await client.getDomainPricing(pricingRequest);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            // Staff see the registrar's price. Everyone else gets the retail price with Nisc's margin
            // already applied, so the registrar's price never leaves the server for a customer.
            let pricingData = response.data;
            if (!callerIsStaff && pricingData?.price) {
                const map = await loadMarginMapCached();
                const fullDomain = `${input.domain.name}.${input.domain.extension.replace(/^\./, '')}`;
                const price = { ...pricingData.price };
                for (const key of ['reseller', 'product']) {
                    const block = price[key];
                    if (block && typeof block.price === 'number' && Number.isFinite(block.price)) {
                        price[key] = { ...block, price: retailAmount(map, fullDomain, block.price) };
                    }
                }
                pricingData = { ...pricingData, price };
            }
            return {
                success: true,
                data: pricingData,
                meta: {
                    priced_at: new Date().toISOString(),
                    domain: `${input.domain.name}${input.domain.extension}`,
                    operation: input.operation,
                    period: input.period,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider domain pricing error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Get additional data requirements for a TLD
     */
    getAdditionalData: protectedProcedure
        .input(AdditionalDataRequestSchema)
        .query(async ({ input }) => {
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const request = {
                domain: {
                    extension: input.extension,
                },
            };
            const response = await client.getAdditionalData(request);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    retrieved_at: new Date().toISOString(),
                    extension: input.extension,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider additional data retrieval error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Get additional customer data requirements for a TLD
     */
    getCustomerAdditionalData: protectedProcedure
        .input(CustomerAdditionalDataRequestSchema)
        .query(async ({ input }) => {
        try {
            const client = createOpenProviderClient();
            // Try to authenticate with environment credentials
            try {
                await client.authenticate({
                    username: process.env.OPENPROVIDER_USERNAME,
                    password: process.env.OPENPROVIDER_PASSWORD,
                    ip: process.env.OPENPROVIDER_IP,
                });
            }
            catch (authError) {
                const errMsg = authError instanceof Error ? authError.message : String(authError);
                console.error('[OpenProvider] Authentication failed:', errMsg, authError);
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: `OpenProvider authentication failed: ${errMsg}`,
                    cause: authError,
                });
            }
            const request = {
                domain: {
                    extension: input.extension,
                    name: input.name,
                },
            };
            const response = await client.getCustomerAdditionalData(request);
            if (response.code !== 0) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: response.desc,
                });
            }
            return {
                success: true,
                data: response.data,
                meta: {
                    retrieved_at: new Date().toISOString(),
                    extension: input.extension,
                    domain_name: input.name,
                },
            };
        }
        catch (error) {
            console.error('OpenProvider customer additional data retrieval error:', error);
            if (error instanceof z.ZodError) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Invalid request data',
                    cause: error.issues.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                });
            }
            if (error instanceof OpenProviderApiError) {
                throw new TRPCError({
                    code: error.code >= 400 && error.code < 500 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
                    message: error.description,
                });
            }
            if (error instanceof TRPCError) {
                throw error;
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
            });
        }
    }),
    /**
     * Public ICANN FOA transfer confirmation callback (branded confirmation page).
     * Relays approve/decline to OpenProvider using domainId + authCode from the FOA email link.
     */
    completeTransferFoaConfirmation: publicProcedure
        .input(TransferFoaConfirmationSchema)
        .mutation(async ({ input }) => {
        try {
            const result = await submitTransferFoaConfirmation({
                domainId: input.domainId,
                authCode: input.authCode,
                approve: input.approve,
            });
            return {
                success: result.status === 'Ok' || result.status === 'Rejected',
                status: result.status,
                message: result.message,
            };
        }
        catch (error) {
            console.error('OpenProvider transfer FOA callback error:', error);
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: error instanceof Error
                    ? error.message
                    : 'Failed to process transfer confirmation',
            });
        }
    }),
    /**
     * Live owner, admin, technical, and billing handles for a domain.
     */
    getHandles: agencyStaffProcedure
        .input(z.object({ domainId: z.number().min(1) }))
        .query(async ({ input }) => {
        const client = createOpenProviderClient();
        try {
            await client.authenticate({
                username: process.env.OPENPROVIDER_USERNAME,
                password: process.env.OPENPROVIDER_PASSWORD,
                ip: process.env.OPENPROVIDER_IP,
            });
        }
        catch (authError) {
            const errMsg = authError instanceof Error ? authError.message : String(authError);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: `OpenProvider authentication failed: ${errMsg}`,
                cause: authError,
            });
        }
        const response = await client.getDomain(input.domainId);
        if (response.code !== 0 || !response.data) {
            throw new TRPCError({
                code: "NOT_FOUND",
                message: response.desc || "Domain not found",
            });
        }
        const data = response.data;
        const rawDomain = data.domain;
        let extension = "";
        if (rawDomain && typeof rawDomain === "object") {
            extension = String(rawDomain.extension ?? "")
                .replace(/^\./, "")
                .toLowerCase();
        }
        const support = {
            owner: true,
            admin: true,
            tech: true,
            billing: true,
        };
        let tradeAvailable = null;
        if (extension) {
            try {
                const tldResponse = await client.getTlds({
                    extensions: [extension],
                    status: "ACT",
                    with_price: false,
                    with_restrictions: true,
                });
                const tld = tldResponse.data?.results?.find((item) => (item?.name ?? "").replace(/^\./, "").toLowerCase() === extension);
                const flag = (value, fallback) => typeof value === "boolean" ? value : fallback;
                support.owner = flag(tld?.owner_handle_supported, true);
                support.admin = flag(tld?.admin_handle_supported, true);
                support.tech = flag(tld?.tech_handle_supported, true);
                support.billing = flag(tld?.billing_handle_supported, true);
                tradeAvailable = typeof tld?.trade_available === "boolean" ? tld.trade_available : null;
            }
            catch {
                tradeAvailable = null;
            }
        }
        return {
            owner: String(data.owner_handle ?? ""),
            admin: String(data.admin_handle ?? ""),
            tech: String(data.tech_handle ?? ""),
            billing: String(data.billing_handle ?? ""),
            support,
            tradeAvailable,
        };
    }),
    /**
     * Agency: update a contact handle, or replace the owner (create handle + update/trade).
     */
    updateContact: updateContactProcedure,
});
