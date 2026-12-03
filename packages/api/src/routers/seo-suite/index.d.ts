import { type Context } from "../../trpc";
export declare const seoSuiteRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    credentialsStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            configured: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listProjects: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            search?: string;
            teamSlug?: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            teamId: string;
            primaryDomain: string;
            locationCode: number;
            locationName: string;
            languageCode: string;
            brandEntities: string[];
            competitorDomains: string[];
            gscSiteId: string;
            ga4PropertyId: string;
            archivedAt: Date;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    /** Plan limits and current usage for a team: websites, tracked keywords and SEO data credits. */
    teamUsage: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            websites: {
                used: number;
                limit: number;
            };
            trackedKeywords: {
                used: number;
                limit: number;
            };
            dataCredits: {
                used: number;
                limit: number;
                periodStart: Date;
            };
            creditCosts: Readonly<Record<string, number>>;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    getProject: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            teamId: string;
            primaryDomain: string;
            locationCode: number;
            locationName: string;
            languageCode: string;
            brandEntities: string[];
            competitorDomains: string[];
            gscSiteId: string;
            ga4PropertyId: string;
            archivedAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    createProject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            primaryDomain?: string;
            locationCode?: number;
            locationName?: string;
            languageCode?: string;
            brandEntities?: string[];
            competitorDomains?: string[];
            teamId?: string;
            teamSlug?: string;
            gscSiteId?: string;
            ga4PropertyId?: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            teamId: string;
            primaryDomain: string;
            locationCode: number;
            locationName: string;
            languageCode: string;
            brandEntities: string[];
            competitorDomains: string[];
            gscSiteId: string;
            ga4PropertyId: string;
            archivedAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    updateProject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string;
            primaryDomain?: string;
            locationCode?: number;
            locationName?: string;
            languageCode?: string;
            brandEntities?: string[];
            competitorDomains?: string[];
            teamId?: string;
            teamSlug?: string;
            gscSiteId?: string;
            ga4PropertyId?: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            teamId: string;
            primaryDomain: string;
            locationCode: number;
            locationName: string;
            languageCode: string;
            brandEntities: string[];
            competitorDomains: string[];
            gscSiteId: string;
            ga4PropertyId: string;
            archivedAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    archiveProject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            ok: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    keywordResearch: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            mode: "ideas" | "suggestions" | "related" | "for_site";
            seeds: string[];
            limit?: number;
        };
        output: {
            items: unknown[];
            mode: "ideas" | "suggestions" | "related" | "for_site";
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    keywordOverview: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
        };
        output: unknown;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    domainOverview: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string;
            includeSubdomains?: boolean;
        };
        output: {
            metrics: import("../../lib/dataforseo/mappers").DomainOverviewMetrics;
            rankedKeywords: import("../../lib/dataforseo/mappers").RankedKeywordResult[];
            pages: import("../../lib/dataforseo/mappers").PageResult[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    latestDomainSnapshot: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            metrics: {
                domain: string;
                organicTraffic: number;
                organicKeywords: number;
                pos1Keywords: number;
                pos2_3Keywords: number;
                pos4_10Keywords: number;
                pos11_20Keywords: number;
                hasData: boolean;
                fetchedAt: string;
            };
            rankedKeywords: {
                keyword: string;
                position: number | null;
                searchVolume: number | null;
                traffic: number | null;
                cpc: number | null;
                keywordDifficulty: number | null;
                url: string | null;
            }[];
            pages: {
                pageAddress: string;
                keywordCount: number | null;
                traffic: number | null;
            }[];
            id: string;
            target: string;
            payload: unknown;
            projectId: string;
            capturedAt: Date;
            organicTraffic: number;
            organicKeywords: number;
            pos1Count: number;
            pos2_3Count: number;
            pos4_10Count: number;
            pos11_20Count: number;
            hasData: number;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    competitorsDomain: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            limit?: number;
        };
        output: {
            items: unknown;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    keywordGap: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            competitor: string;
            intersections?: boolean;
            limit?: number;
        };
        output: {
            items: unknown;
            competitor: string;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    linkGap: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            competitors: string[];
        };
        output: {
            items: unknown;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    backlinksSummary: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string;
        };
        output: unknown;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    backlinksList: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            mode: "referring_domains" | "backlinks" | "anchors";
            target?: string;
            limit?: number;
        };
        output: {
            items: unknown;
            mode: "referring_domains" | "backlinks" | "anchors";
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    latestBacklinkSnapshot: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            summary: unknown;
            target: string;
            projectId: string;
            capturedAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    serpLive: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
            device?: "desktop" | "mobile";
        };
        output: unknown;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listKeywordLists: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            projectId: string;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    createKeywordList: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            name: string;
            description?: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            projectId: string;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listSavedKeywords: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            listId?: string;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            notes: string;
            source: string;
            tags: string[];
            locationCode: number;
            languageCode: string;
            projectId: string;
            listId: string;
            keyword: string;
            metricsCache: unknown;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    saveKeywords: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
            listId?: string;
            source?: string;
            status?: string;
        };
        output: {
            count: number;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    deleteSavedKeyword: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            projectId: string;
        };
        output: {
            ok: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    getRankTracker: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            tracker: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                locationCode: number;
                languageCode: string;
                projectId: string;
                schedule: string;
                device: string;
                engine: string;
                enabled: boolean;
                lastRunAt: Date;
                nextRunAt: Date;
            };
            keywords: {
                id: string;
                createdAt: Date;
                tags: string[];
                projectId: string;
                keyword: string;
                trackerId: string;
            }[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    addRankKeywords: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
        };
        output: {
            ok: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    updateRankTracker: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            schedule?: "weekly" | "daily" | "every_3_days";
            device?: "desktop" | "mobile";
            enabled?: boolean;
        };
        output: {
            ok: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    runRankCheck: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
        };
        output: {
            ok: boolean;
            queued: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listRankResults: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            rankKeywordId?: string;
            limit?: number;
        };
        output: {
            id: string;
            projectId: string;
            rankKeywordId: string;
            checkedAt: Date;
            rankAbsolute: number;
            rankGroup: number;
            url: string;
            serpFeatures: string[];
            aiOverview: boolean;
            serpSnapshot: unknown;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listAuditRuns: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            summary: unknown;
            errorMessage: string;
            completedAt: Date;
            projectId: string;
            targetUrl: string;
            maxPages: number;
            vendorTaskId: string;
            score: number;
            startedAt: Date;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    startAudit: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            targetUrl?: string;
            maxPages?: number;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            queued: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    getAuditRun: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            auditRunId: string;
        };
        output: {
            run: {
                id: string;
                status: string;
                createdAt: Date;
                summary: unknown;
                errorMessage: string;
                completedAt: Date;
                projectId: string;
                targetUrl: string;
                maxPages: number;
                vendorTaskId: string;
                score: number;
                startedAt: Date;
            };
            issues: {
                id: string;
                description: string;
                title: string;
                category: string;
                projectId: string;
                url: string;
                auditRunId: string;
                severity: string;
                evidence: unknown;
            }[];
            pages: {
                id: string;
                projectId: string;
                url: string;
                score: number;
                auditRunId: string;
                statusCode: number;
                metrics: unknown;
            }[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    instantPageAudit: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            url: string;
        };
        output: unknown;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listAiEntities: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            value: string;
            projectId: string;
            entityType: string;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    upsertAiEntities: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            entities: {
                entityType: string;
                value: string;
            }[];
        };
        output: {
            ok: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    refreshAiVisibility: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            platform?: "google" | "chat_gpt";
        };
        output: {
            items: unknown[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    latestAiMentionSnapshot: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            platform: string;
            payload: unknown;
            projectId: string;
            capturedAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    runPromptExplorer: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            prompt: string;
            models: ("chatgpt" | "claude" | "gemini" | "perplexity")[];
            confirmCost: true;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            results: Record<string, unknown>;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listPromptRuns: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            projectId: string;
            prompt: string;
            models: string[];
            results: unknown;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listTrackedPrompts: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            tags: string[];
            projectId: string;
            prompt: string;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    saveTrackedPrompt: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            prompt: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    contentMentions: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
            limit?: number;
        };
        output: {
            search: unknown[];
            summary: unknown[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    businessListings: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            query: string;
        };
        output: {
            items: unknown[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    googleReviews: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            placeId: string;
            depth?: number;
        };
        output: {
            taskId: string;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    domainTechnologies: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string;
        };
        output: unknown;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    domainWhois: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string;
        };
        output: unknown;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listAlertRules: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            projectId: string;
            enabled: boolean;
            ruleType: string;
            config: unknown;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    createAlertRule: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            name: string;
            ruleType: string;
            config?: Record<string, unknown>;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listAlertEvents: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            title: string;
            message: string;
            payload: unknown;
            projectId: string;
            severity: string;
            ruleId: string;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    createReportRun: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            reportType: string;
            title: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            payload: {
                project: {
                    name: string;
                    domain: string;
                    location: string;
                };
                domain: unknown;
                backlinks: unknown;
                audit: {
                    score: number;
                    status: string;
                    summary: unknown;
                };
                ai: unknown;
                generatedAt: string;
            };
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listReportRuns: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            title: string;
            payload: unknown;
            projectId: string;
            reportType: string;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    usageSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId?: string;
        };
        output: {
            id: string;
            createdAt: Date;
            userId: string;
            teamId: string;
            projectId: string;
            endpoint: string;
            api: string;
            units: number;
            costEstimate: number;
            meta: unknown;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    historicalRankOverview: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            target?: string;
            days?: number;
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    historicalTraffic: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            target: string;
            projectId: string;
            capturedAt: Date;
            organicTraffic: number;
            organicKeywords: number;
            paidTraffic: number;
            paidKeywords: number;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    historicalBacklinks: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            target: string;
            projectId: string;
            capturedAt: Date;
            totalBacklinks: number;
            referringDomains: number;
            newBacklinks: number;
            lostBacklinks: number;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    bulkKeywordIntent: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    bulkKeywordDifficulty: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    topSearches: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            limit?: number;
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    createKeywordCluster: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            name: string;
            primaryKeyword: string;
            keywords: string[];
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listKeywordClusters: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            projectId: string;
            primaryKeyword: string;
            keywords: string[];
            searchVolumeTotal: number;
            avgDifficulty: number;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    trafficEstimation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            targets: string[];
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    competitorSnapshot: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            competitor: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            overview: unknown[];
            ranked: unknown[];
            pages: unknown[];
            categories: unknown[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    domainSubdomains: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string;
            limit?: number;
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    analyzeContentGaps: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            competitors: string[];
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    generateContentBrief: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            serpData: unknown[];
            relatedKeywords: unknown[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listContentBriefs: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            payload: unknown;
            projectId: string;
            keyword: string;
            targetUrl: string;
            wordCount: number;
            headings: string[];
            relatedKeywords: string[];
            topCompetitors: {
                url: string;
                wordCount: number | null;
                headingCount: number | null;
            }[];
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    trackPage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            url: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listTrackedPages: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            projectId: string;
            url: string;
            traffic: number;
            keywords: {
                keyword: string;
                position: number | null;
                volume: number | null;
            }[];
            lastCrawled: Date;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    linkVelocity: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string;
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    anchorDistribution: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string;
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    referringNetworks: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string;
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    generateRecommendations: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
        };
        output: {
            type: "quick_win" | "opportunity" | "anomaly" | "task";
            category: "keyword" | "content" | "technical" | "link" | "local";
            title: string;
            description: string;
            impact: "high" | "medium" | "low";
            effort: "high" | "medium" | "low";
            priority: number;
            metadata: Record<string, unknown>;
            id: `${string}-${string}-${string}-${string}-${string}`;
            projectId: string;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    listRecommendations: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            description: string;
            metadata: unknown;
            title: string;
            type: string;
            priority: number;
            category: string;
            projectId: string;
            impact: string;
            effort: string;
            actionUrl: string;
            dismissed: number;
            completed: number;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    dismissRecommendation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    appStoreData: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            appId: string;
            platform: "ios" | "android";
        };
        output: unknown;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    mobileVsDesktopRanks: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
        };
        output: {
            desktop: unknown[];
            mobile: unknown[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    googleShoppingData: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
        };
        output: unknown[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    updateBudgetAlert: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            monthlyBudget: number;
            alertThreshold?: number;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    getBudgetAlert: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            projectId: string;
            enabled: number;
            monthlyBudget: number;
            currentSpend: number;
            alertThreshold: number;
            alertSent: number;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
}>>;
