import { z } from "zod";
export declare const ZEEPO_HOME_SUGGESTION_ICON_IDS: readonly ["globe", "server", "calendar", "image", "document", "search", "mail", "invoice", "support", "marketing"];
export declare const zeepoHomeSuggestionSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    starter: z.ZodString;
    icon: z.ZodEnum<{
        server: "server";
        search: "search";
        image: "image";
        invoice: "invoice";
        mail: "mail";
        support: "support";
        document: "document";
        globe: "globe";
        calendar: "calendar";
        marketing: "marketing";
    }>;
    enableSearch: z.ZodBoolean;
}, z.core.$strip>;
export type ZeepoHomeSuggestion = z.infer<typeof zeepoHomeSuggestionSchema>;
export declare const zeepoHomeSuggestionsResultSchema: z.ZodObject<{
    source: z.ZodEnum<{
        generated: "generated";
        cache: "cache";
        fallback: "fallback";
    }>;
    suggestions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        starter: z.ZodString;
        icon: z.ZodEnum<{
            server: "server";
            search: "search";
            image: "image";
            invoice: "invoice";
            mail: "mail";
            support: "support";
            document: "document";
            globe: "globe";
            calendar: "calendar";
            marketing: "marketing";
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
