import { type Context } from "../../trpc";
export declare const seoSuiteRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: Context;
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
    credentialsStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            configured: boolean;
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
    listProjects: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            search?: string | undefined;
            teamSlug?: string | undefined;
        } | undefined;
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            teamId: string | null;
            primaryDomain: string;
            locationCode: number;
            locationName: string;
            languageCode: string;
            brandEntities: string[];
            competitorDomains: string[];
            gscSiteId: string | null;
            ga4PropertyId: string | null;
            archivedAt: Date | null;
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
    /** Plan limits and current usage for a team: websites, tracked keywords and SEO data credits. */
    teamUsage: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamSlug: string;
        };
        output: {
            websites: {
                used: number;
                limit: number | null;
            };
            trackedKeywords: {
                used: number;
                limit: number | null;
            };
            dataCredits: {
                used: number;
                limit: number | null;
                periodStart: Date;
            };
            creditCosts: Readonly<Record<string, number>>;
        } | null;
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
            teamId: string | null;
            primaryDomain: string;
            locationCode: number;
            locationName: string;
            languageCode: string;
            brandEntities: string[];
            competitorDomains: string[];
            gscSiteId: string | null;
            ga4PropertyId: string | null;
            archivedAt: Date | null;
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
    /** Staff search for a team to link. Teams without a plan or room are returned so the reason can be shown. */
    searchTeamsForLink: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            search: string;
        };
        output: {
            id: string;
            name: string;
            slug: string;
            hasSeoPlan: boolean;
            websitesUsed: number;
            websitesLimit: number | null;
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
    createProject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            primaryDomain: string;
            locationCode?: number | undefined;
            locationName?: string | undefined;
            languageCode?: string | undefined;
            brandEntities?: string[] | undefined;
            competitorDomains?: string[] | undefined;
            teamId?: string | null | undefined;
            teamSlug?: string | undefined;
            gscSiteId?: string | null | undefined;
            ga4PropertyId?: string | null | undefined;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            teamId: string | null;
            primaryDomain: string;
            locationCode: number;
            locationName: string;
            languageCode: string;
            brandEntities: string[];
            competitorDomains: string[];
            gscSiteId: string | null;
            ga4PropertyId: string | null;
            archivedAt: Date | null;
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
    updateProject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string | undefined;
            primaryDomain?: string | undefined;
            locationCode?: number | undefined;
            locationName?: string | undefined;
            languageCode?: string | undefined;
            brandEntities?: string[] | undefined;
            competitorDomains?: string[] | undefined;
            teamId?: string | null | undefined;
            teamSlug?: string | undefined;
            gscSiteId?: string | null | undefined;
            ga4PropertyId?: string | null | undefined;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            teamId: string | null;
            primaryDomain: string;
            locationCode: number;
            locationName: string;
            languageCode: string;
            brandEntities: string[];
            competitorDomains: string[];
            gscSiteId: string | null;
            ga4PropertyId: string | null;
            archivedAt: Date | null;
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
    archiveProject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            ok: boolean;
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
    keywordResearch: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            mode: "suggestions" | "ideas" | "related" | "for_site";
            seeds: string[];
            limit?: number | undefined;
        };
        output: {
            items: unknown[];
            mode: "suggestions" | "ideas" | "related" | "for_site";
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
    keywordOverview: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
        };
        output: {} | null;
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
    domainOverview: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
            includeSubdomains?: boolean | undefined;
        };
        output: {
            metrics: import("../../lib/dataforseo/mappers").DomainOverviewMetrics;
            rankedKeywords: import("../../lib/dataforseo/mappers").RankedKeywordResult[];
            pages: import("../../lib/dataforseo/mappers").PageResult[];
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
    latestDomainSnapshot: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            metrics: {
                domain: string;
                organicTraffic: number | null;
                organicKeywords: number | null;
                pos1Keywords: number | null;
                pos2_3Keywords: number | null;
                pos4_10Keywords: number | null;
                pos11_20Keywords: number | null;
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
            organicTraffic: number | null;
            organicKeywords: number | null;
            pos1Count: number | null;
            pos2_3Count: number | null;
            pos4_10Count: number | null;
            pos11_20Count: number | null;
            hasData: number;
        } | null;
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
    competitorsDomain: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            limit?: number | undefined;
        };
        output: {
            items: {} | null;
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
    keywordGap: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            competitor: string;
            intersections?: boolean | undefined;
            limit?: number | undefined;
        };
        output: {
            items: {} | null;
            competitor: string;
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
    linkGap: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            competitors: string[];
        };
        output: {
            items: {} | null;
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
    backlinksSummary: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
        };
        output: {} | null;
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
    backlinksList: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            mode: "referring_domains" | "backlinks" | "anchors";
            target?: string | undefined;
            limit?: number | undefined;
        };
        output: {
            items: {} | null;
            mode: "referring_domains" | "backlinks" | "anchors";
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
        } | null;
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
    serpLive: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
            device?: "desktop" | "mobile" | undefined;
        };
        output: {} | null;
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
    listKeywordLists: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            projectId: string;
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
    createKeywordList: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            name: string;
            description?: string | undefined;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            projectId: string;
        } | undefined;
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
    listSavedKeywords: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            listId?: string | undefined;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            notes: string | null;
            source: string;
            tags: string[];
            locationCode: number | null;
            languageCode: string | null;
            projectId: string;
            listId: string | null;
            keyword: string;
            metricsCache: unknown;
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
    saveKeywords: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
            listId?: string | null | undefined;
            source?: string | undefined;
            status?: string | undefined;
        };
        output: {
            count: number;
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
    deleteSavedKeyword: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            projectId: string;
        };
        output: {
            ok: boolean;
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
                lastRunAt: Date | null;
                nextRunAt: Date | null;
            };
            keywords: {
                id: string;
                createdAt: Date;
                tags: string[];
                projectId: string;
                keyword: string;
                trackerId: string;
            }[];
        } | null;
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
    addRankKeywords: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
        };
        output: {
            ok: boolean;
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
    updateRankTracker: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            schedule?: "weekly" | "daily" | "every_3_days" | undefined;
            device?: "desktop" | "mobile" | undefined;
            enabled?: boolean | undefined;
        };
        output: {
            ok: boolean;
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
    runRankCheck: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
        };
        output: {
            ok: boolean;
            queued: boolean;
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
    listRankResults: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            rankKeywordId?: string | undefined;
            limit?: number | undefined;
        };
        output: {
            id: string;
            projectId: string;
            rankKeywordId: string;
            checkedAt: Date;
            rankAbsolute: number | null;
            rankGroup: number | null;
            url: string | null;
            serpFeatures: string[];
            aiOverview: boolean;
            serpSnapshot: unknown;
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
    listAuditRuns: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            summary: unknown;
            errorMessage: string | null;
            completedAt: Date | null;
            projectId: string;
            targetUrl: string;
            maxPages: number;
            vendorTaskId: string | null;
            score: number | null;
            startedAt: Date | null;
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
    startAudit: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            targetUrl?: string | undefined;
            maxPages?: number | undefined;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            queued: boolean;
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
                errorMessage: string | null;
                completedAt: Date | null;
                projectId: string;
                targetUrl: string;
                maxPages: number;
                vendorTaskId: string | null;
                score: number | null;
                startedAt: Date | null;
            };
            issues: {
                title: string;
                category: "link" | "content" | "technical";
                id: string;
                description: string | null;
                projectId: string;
                url: string | null;
                auditRunId: string;
                severity: string;
                evidence: unknown;
            }[];
            pages: {
                id: string;
                projectId: string;
                url: string;
                score: number | null;
                auditRunId: string;
                statusCode: number | null;
                metrics: unknown;
            }[];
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
    instantPageAudit: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            url: string;
        };
        output: {} | null;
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
    refreshAiVisibility: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            platform?: "google" | "chat_gpt" | undefined;
        };
        output: {
            items: unknown;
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
    latestAiMentionSnapshot: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            platform: string | null;
            payload: unknown;
            projectId: string;
            capturedAt: Date;
        } | null;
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
    saveTrackedPrompt: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            prompt: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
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
    contentMentions: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
            limit?: number | undefined;
        };
        output: {
            search: unknown[] | null;
            summary: unknown[] | null;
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
    businessListings: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            query: string;
        };
        output: {
            items: unknown[] | null;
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
    googleReviews: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            placeId: string;
            depth?: number | undefined;
        };
        output: {
            taskId: string | null;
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
    domainTechnologies: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
        };
        output: {} | null;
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
    domainWhois: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
        };
        output: {} | null;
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
    listAlertRules: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            config: unknown;
            projectId: string;
            enabled: boolean;
            ruleType: string;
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
    createAlertRule: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            name: string;
            ruleType: string;
            config?: Record<string, unknown> | undefined;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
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
    setAlertRuleEnabled: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            ruleId: string;
            enabled: boolean;
        };
        output: {
            id: string;
            enabled: boolean;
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
    listAlertEvents: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            title: string;
            message: string | null;
            payload: unknown;
            projectId: string;
            severity: string;
            ruleId: string | null;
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
    createReportRun: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            reportType: string;
            title: string;
        };
        output: {
            id: string;
            payload: Record<string, unknown>;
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
    usageSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId?: string | undefined;
        };
        output: {
            id: string;
            createdAt: Date;
            userId: string | null;
            teamId: string | null;
            projectId: string | null;
            endpoint: string;
            api: string;
            units: number;
            costEstimate: number | null;
            meta: unknown;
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
    historicalRankOverview: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
            days?: number | undefined;
        };
        output: unknown[] | null;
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
    historicalTraffic: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            target: string;
            projectId: string;
            capturedAt: Date;
            organicTraffic: number | null;
            organicKeywords: number | null;
            paidTraffic: number | null;
            paidKeywords: number | null;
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
    historicalBacklinks: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            target: string;
            projectId: string;
            capturedAt: Date;
            totalBacklinks: number | null;
            referringDomains: number | null;
            newBacklinks: number | null;
            lostBacklinks: number | null;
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
    bulkKeywordIntent: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
        };
        output: unknown[] | null;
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
    bulkKeywordDifficulty: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
        };
        output: unknown[] | null;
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
    topSearches: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            limit?: number | undefined;
        };
        output: unknown[] | null;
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
            searchVolumeTotal: number | null;
            avgDifficulty: number | null;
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
    trafficEstimation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            targets: string[];
        };
        output: unknown[] | null;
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
    competitorSnapshot: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            competitor: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            overview: unknown[] | null;
            ranked: unknown[] | null;
            pages: unknown[] | null;
            categories: unknown[] | null;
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
    domainSubdomains: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
            limit?: number | undefined;
        };
        output: unknown[] | null;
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
    analyzeContentGaps: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            competitors: string[];
        };
        output: unknown[] | null;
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
    generateContentBrief: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            serpData: unknown[] | null;
            relatedKeywords: unknown[] | null;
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
            targetUrl: string | null;
            wordCount: number | null;
            headings: string[];
            relatedKeywords: string[];
            topCompetitors: {
                url: string;
                wordCount: number | null;
                headingCount: number | null;
            }[];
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
    trackPage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            url: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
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
    listTrackedPages: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            createdAt: Date;
            projectId: string;
            url: string;
            traffic: number | null;
            keywords: {
                keyword: string;
                position: number | null;
                volume: number | null;
            }[];
            lastCrawled: Date | null;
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
    linkVelocity: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
        };
        output: unknown[] | null;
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
    anchorDistribution: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
        };
        output: unknown[] | null;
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
    referringNetworks: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            target?: string | undefined;
        };
        output: unknown[] | null;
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
    generateRecommendations: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            projectId: string;
            type: "opportunity" | "task" | "quick_win" | "anomaly";
            category: "link" | "content" | "keyword" | "technical" | "local";
            title: string;
            description: string;
            impact: "low" | "medium" | "high";
            effort: "low" | "medium" | "high";
            priority: number;
            metadata: Record<string, unknown>;
            pageUrl: string | null;
            evidence: Record<string, unknown> | null;
            businessRelevance: string | null;
            proposedImprovement: string | null;
            automationEligibility: "manual" | "fix_object" | "not_applicable";
            status: string;
            sourceAuditRunId: string | null;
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
    listRecommendations: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            description: string;
            metadata: unknown;
            title: string;
            type: string;
            priority: number | null;
            category: string;
            projectId: string;
            evidence: unknown;
            impact: string | null;
            effort: string | null;
            actionUrl: string | null;
            dismissed: number;
            completed: number;
            pageUrl: string | null;
            businessRelevance: string | null;
            proposedImprovement: string | null;
            automationEligibility: string;
            sourceAuditRunId: string | null;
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
    dismissRecommendation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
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
    appStoreData: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            appId: string;
            platform: "ios" | "android";
        };
        output: unknown;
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
    mobileVsDesktopRanks: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keywords: string[];
        };
        output: {
            desktop: unknown[] | null;
            mobile: unknown[] | null;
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
    googleShoppingData: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            keyword: string;
        };
        output: unknown[] | null;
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
    updateBudgetAlert: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            monthlyBudget: number;
            alertThreshold?: number | undefined;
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
        } | undefined;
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
    seoWorkspaceOverview: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
        };
        output: {
            health: {
                auditRunId: string;
                score: number | null;
                completedAt: Date | null;
                summary: unknown;
            } | null;
            schedules: {
                label: string;
                id: string;
                teamId: string;
                workflowType: string;
                subjectType: string;
                subjectId: string;
                cadence: string;
                timezone: string;
                runHour: number;
                status: string;
                config: unknown;
                nextRunAt: Date | null;
                lastRunAt: Date | null;
                lastRunStatus: string | null;
                consecutiveFailures: number;
                maxAttempts: number;
                timeoutSeconds: number;
                createdById: string | null;
                pausedAt: Date | null;
                pausedById: string | null;
                pauseReason: string | null;
                cancelledAt: Date | null;
                cancelledById: string | null;
                createdAt: Date;
                updatedAt: Date;
            }[];
            nextRun: {
                workflowType: string;
                at: Date | null;
            } | null;
            findings: number;
            fixes: Record<string, number>;
            thisMonth: {
                succeeded: number;
                failed: number;
                skipped: number;
                credits: number;
                providerUnits: number;
            };
            workflowTypes: {
                type: string;
                label: string;
                credits: number;
                cadences: readonly ("weekly" | "monthly" | "daily" | "every_3_days")[];
                defaultCadence: "weekly" | "monthly" | "daily" | "every_3_days";
            }[];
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
    listWorkflowRuns: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            limit?: number | undefined;
        };
        output: {
            id: string;
            scheduleId: string | null;
            teamId: string;
            workflowType: string;
            subjectType: string;
            subjectId: string;
            scheduledFor: Date;
            trigger: string;
            status: string;
            attempt: number;
            maxAttempts: number;
            leaseExpiresAt: Date | null;
            nextAttemptAt: Date | null;
            deadlineAt: Date | null;
            skipReason: string | null;
            error: string | null;
            result: unknown;
            estimatedUnits: number;
            reservedUnits: number;
            providerUnits: number;
            providerCostEstimate: number | null;
            creditReservation: unknown;
            queueMessageId: string | null;
            requestedById: string | null;
            startedAt: Date | null;
            finishedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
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
    upsertWorkflowSchedule: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            workflowType: string;
            cadence: string;
            timezone?: string | undefined;
            runHour?: number | undefined;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            config: unknown;
            createdById: string | null;
            teamId: string;
            lastRunAt: Date | null;
            nextRunAt: Date | null;
            subjectType: string;
            subjectId: string;
            cancelledById: string | null;
            cancelledAt: Date | null;
            workflowType: string;
            cadence: string;
            timezone: string;
            runHour: number;
            lastRunStatus: string | null;
            consecutiveFailures: number;
            maxAttempts: number;
            timeoutSeconds: number;
            pausedAt: Date | null;
            pausedById: string | null;
            pauseReason: string | null;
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
    setWorkflowScheduleState: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            scheduleId: string;
            action: "cancel" | "resume" | "pause";
            reason?: string | undefined;
        };
        output: {
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            config: unknown;
            createdById: string | null;
            teamId: string;
            lastRunAt: Date | null;
            nextRunAt: Date | null;
            subjectType: string;
            subjectId: string;
            cancelledById: string | null;
            cancelledAt: Date | null;
            workflowType: string;
            cadence: string;
            timezone: string;
            runHour: number;
            lastRunStatus: string | null;
            consecutiveFailures: number;
            maxAttempts: number;
            timeoutSeconds: number;
            pausedAt: Date | null;
            pausedById: string | null;
            pauseReason: string | null;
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
    /** Queues one run now through the same checks, credits and worker as a scheduled run. */
    runWorkflowNow: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            projectId: string;
            workflowType: string;
        };
        output: {
            error: string | null;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            teamId: string;
            result: unknown;
            startedAt: Date | null;
            scheduledFor: Date;
            finishedAt: Date | null;
            skipReason: string | null;
            subjectType: string;
            subjectId: string;
            requestedById: string | null;
            estimatedUnits: number;
            workflowType: string;
            maxAttempts: number;
            scheduleId: string | null;
            trigger: string;
            attempt: number;
            leaseExpiresAt: Date | null;
            nextAttemptAt: Date | null;
            deadlineAt: Date | null;
            reservedUnits: number;
            providerUnits: number;
            providerCostEstimate: number | null;
            creditReservation: unknown;
            queueMessageId: string | null;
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
    listSeoFixes: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            status?: "open" | "all" | undefined;
        };
        output: {
            id: string;
            teamId: string;
            projectId: string;
            fixType: string;
            targetUrl: string;
            targetRef: string;
            sourceAuditRunId: string | null;
            recommendationId: string | null;
            finding: string;
            currentValue: string | null;
            proposedValue: string | null;
            proposalSource: string;
            evidence: unknown;
            risk: string;
            requiresApproval: boolean;
            executionEligibility: string;
            verificationRequirement: string;
            status: string;
            businessProfileVersion: number | null;
            decidedById: string | null;
            decidedAt: Date | null;
            decisionNote: string | null;
            aiActionId: string | null;
            verification: unknown;
            resolvedByAuditRunId: string | null;
            createdAt: Date;
            updatedAt: Date;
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
    decideSeoFix: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            fixId: string;
            decision: "reject" | "accept";
            note?: string | undefined;
        };
        output: {
            id: string;
            teamId: string;
            projectId: string;
            fixType: string;
            targetUrl: string;
            targetRef: string;
            sourceAuditRunId: string | null;
            recommendationId: string | null;
            finding: string;
            currentValue: string | null;
            proposedValue: string | null;
            proposalSource: string;
            evidence: unknown;
            risk: string;
            requiresApproval: boolean;
            executionEligibility: string;
            verificationRequirement: string;
            status: string;
            businessProfileVersion: number | null;
            decidedById: string | null;
            decidedAt: Date | null;
            decisionNote: string | null;
            aiActionId: string | null;
            verification: unknown;
            resolvedByAuditRunId: string | null;
            createdAt: Date;
            updatedAt: Date;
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
    editSeoFixProposal: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            fixId: string;
            proposedValue: string;
        };
        output: {
            id: string;
            teamId: string;
            projectId: string;
            fixType: string;
            targetUrl: string;
            targetRef: string;
            sourceAuditRunId: string | null;
            recommendationId: string | null;
            finding: string;
            currentValue: string | null;
            proposedValue: string | null;
            proposalSource: string;
            evidence: unknown;
            risk: string;
            requiresApproval: boolean;
            executionEligibility: string;
            verificationRequirement: string;
            status: string;
            businessProfileVersion: number | null;
            decidedById: string | null;
            decidedAt: Date | null;
            decisionNote: string | null;
            aiActionId: string | null;
            verification: unknown;
            resolvedByAuditRunId: string | null;
            createdAt: Date;
            updatedAt: Date;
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
    /** Who did what on this project's automation: schedules, runs and fix decisions. */
    listAutomationActivity: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            projectId: string;
            limit?: number | undefined;
        };
        output: {
            id: string;
            subjectType: string;
            subjectId: string;
            actorKind: string;
            actorName: string | null;
            event: string;
            message: string | null;
            data: unknown;
            createdAt: Date;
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
