import { z } from "zod";
export type LeadAssistInput = {
    firstName: string;
    company: string | null;
    service: string;
    budget: string | null;
    plan: string | null;
    message: string | null;
    existingCustomer: boolean;
    activeServices: string[];
};
export declare const leadAssistSchema: z.ZodObject<{
    summary: z.ZodString;
    nextStep: z.ZodString;
    questions: z.ZodArray<z.ZodString>;
    replyDraft: z.ZodString;
}, z.core.$strip>;
export type LeadAssist = z.infer<typeof leadAssistSchema>;
/** Summary, questions and a reply draft for one lead. Returns null when AI is not configured. */
export declare function generateLeadAssist(input: LeadAssistInput): Promise<LeadAssist | null>;
