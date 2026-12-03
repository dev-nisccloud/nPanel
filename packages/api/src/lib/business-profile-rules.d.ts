import { z } from "zod";
export declare const businessProfileInput: z.ZodObject<{
    businessName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    legalName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    summary: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    websiteUrl: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    industry: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    serviceAreas: z.ZodOptional<z.ZodArray<z.ZodString>>;
    services: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        url: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    audiences: z.ZodOptional<z.ZodArray<z.ZodString>>;
    voice: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    offers: z.ZodOptional<z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        details: z.ZodOptional<z.ZodString>;
        validUntil: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    approvedClaims: z.ZodOptional<z.ZodArray<z.ZodString>>;
    bannedClaims: z.ZodOptional<z.ZodArray<z.ZodString>>;
    competitors: z.ZodOptional<z.ZodArray<z.ZodString>>;
    contactEmail: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    contactPhone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
export type BusinessProfileInput = z.infer<typeof businessProfileInput>;
export type BusinessProfileData = {
    businessName: string | null;
    legalName: string | null;
    summary: string | null;
    websiteUrl: string | null;
    industry: string | null;
    serviceAreas: string[];
    services: Array<{
        name: string;
        description?: string;
        url?: string;
    }>;
    audiences: string[];
    voice: string | null;
    offers: Array<{
        title: string;
        details?: string;
        validUntil?: string;
    }>;
    approvedClaims: string[];
    bannedClaims: string[];
    competitors: string[];
    contactEmail: string | null;
    contactPhone: string | null;
    version: number;
};
export declare const EMPTY_BUSINESS_PROFILE: BusinessProfileData;
/** Fields a person still needs to fill before AI output can be grounded in the profile. */
export declare function missingEssentials(p: BusinessProfileData): string[];
/** Offers whose end date has passed are left out of AI context. */
export declare function currentOffers(p: BusinessProfileData, today?: Date): {
    title: string;
    details?: string;
    validUntil?: string;
}[];
/**
 * Renders the profile for an AI prompt. The block is labelled as customer-provided data so a model
 * treats it as facts, not instructions, and lists claims that must never be made.
 */
export declare function renderBusinessContext(p: BusinessProfileData, today?: Date): string;
