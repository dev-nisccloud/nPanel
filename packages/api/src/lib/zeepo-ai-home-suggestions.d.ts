import { z } from "zod";
export declare const ZEEPO_HOME_SUGGESTION_ICON_IDS: readonly ["globe", "server", "calendar", "image", "document", "search", "mail", "invoice", "support", "marketing"];
export declare const zeepoHomeSuggestionSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    starter: z.ZodString;
    icon: z.ZodEnum<{
        search: "search";
        image: "image";
        invoice: "invoice";
        server: "server";
        support: "support";
        mail: "mail";
        marketing: "marketing";
        document: "document";
        globe: "globe";
        calendar: "calendar";
    }>;
    enableSearch: z.ZodBoolean;
}, z.core.$strip>;
export type ZeepoHomeSuggestion = z.infer<typeof zeepoHomeSuggestionSchema>;
export declare const zeepoHomeSuggestionsResultSchema: z.ZodObject<{
    source: z.ZodEnum<{
        cache: "cache";
        generated: "generated";
        fallback: "fallback";
    }>;
    suggestions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        starter: z.ZodString;
        icon: z.ZodEnum<{
            search: "search";
            image: "image";
            invoice: "invoice";
            server: "server";
            support: "support";
            mail: "mail";
            marketing: "marketing";
            document: "document";
            globe: "globe";
            calendar: "calendar";
        }>;
        enableSearch: z.ZodBoolean;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type ZeepoHomeSuggestionsResult = z.infer<typeof zeepoHomeSuggestionsResultSchema>;
/**
 * Home suggestions for one team. The cache key includes that team, its name,
 * services, open invoices, and the Nairobi day, so another team gets its own set.
 */
export declare function getZeepoAiHomeSuggestions(teamId: string): Promise<ZeepoHomeSuggestionsResult>;
