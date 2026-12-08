/**
 * Service layer for SEO Suite functionality.
 * 
 * This service encapsulates all business logic for SEO features,
 * including DataForSEO API calls, data transformation, and caching.
 * 
 * Based on OpenSEO's architecture patterns.
 */

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@npanel/db";
import {
	seoSuiteBacklinkSnapshot,
	seoSuiteDomainSnapshot,
	seoSuiteRankKeyword,
	seoSuiteRankResult,
	seoSuiteRankTracker,
	seoSuiteSavedKeyword,
} from "@npanel/db/schema";
import { TRPCError } from "@trpc/server";
import { dataForSeoRequest, isDataForSeoConfigured } from "../lib/dataforseo-client";

type LabsEnvelope = {
	tasks?: Array<{ result?: any[] }>;
};

/** POST a DataForSEO live task. Paths are the v3 routes the rest of SEO Suite uses. */
async function dataForSeoLive(path: string, body: unknown[]): Promise<LabsEnvelope> {
	return dataForSeoRequest<LabsEnvelope>(path, { method: "POST", body });
}
import {
  mapDomainOverviewMetrics,
  mapRankedKeywords,
  mapPages,
  mapKeywordMetrics,
  mapBacklinksSummary,
  mapBacklinkItems,
  mapReferringDomains,
  mapBacklinksHistory,
  normalizeDomainInput,
  type DomainOverviewMetrics,
  type RankedKeywordResult,
  type PageResult,
  type KeywordMetric,
  type BacklinksSummary,
  type BacklinkItem,
  type ReferringDomainItem,
  type BacklinksHistoryPoint,
} from "../lib/dataforseo/mappers";

/* ------------------------------------------------------------------ */
/*  Cache Configuration                                                */
/* ------------------------------------------------------------------ */

const CACHE_TTL = {
  domainOverview: 12 * 60 * 60, // 12 hours
  keywords: 24 * 60 * 60, // 24 hours
  backlinks: 24 * 60 * 60, // 24 hours
  rankSnapshot: 60 * 60, // 1 hour
} as const;

/* ------------------------------------------------------------------ */
/*  Domain Overview Service                                            */
/* ------------------------------------------------------------------ */

export async function getDomainOverview(input: {
  projectId: string;
  domain: string;
  includeSubdomains: boolean;
  locationCode?: number;
  languageCode?: string;
}): Promise<{
  metrics: DomainOverviewMetrics;
  rankedKeywords: RankedKeywordResult[];
  pages: PageResult[];
}> {
  const locationCode = input.locationCode ?? 2840; // Default to US
  const languageCode = input.languageCode ?? "en";
  
  // Check for cached data first
  const cached = await db.query.seoSuiteDomainSnapshot.findFirst({
    where: and(
      eq(seoSuiteDomainSnapshot.projectId, input.projectId),
      eq(seoSuiteDomainSnapshot.target, input.domain),
    ),
    orderBy: [desc(seoSuiteDomainSnapshot.capturedAt)],
  });

  // Return cached if less than 12 hours old
  if (cached && cached.capturedAt) {
    const age = Date.now() - new Date(cached.capturedAt).getTime();
    if (age < CACHE_TTL.domainOverview * 1000) {
      return {
        metrics: {
          domain: cached.target,
          organicTraffic: cached.organicTraffic,
          organicKeywords: cached.organicKeywords,
          backlinks: null,
          referringDomains: null,
          paidTraffic: null,
          paidKeywords: null,
          pos1Keywords: cached.pos1Count,
          pos2_3Keywords: cached.pos2_3Count,
          pos4_10Keywords: cached.pos4_10Count,
          pos11_20Keywords: cached.pos11_20Count,
          pos21_50Keywords: null,
          pos51_100Keywords: null,
          hasData: cached.hasData === 1,
          fetchedAt: cached.capturedAt.toISOString(),
        },
        rankedKeywords: (cached.rankedKeywords ?? []).map((row) => ({
          ...row,
          relativeUrl: null,
        })),
        pages: (cached.pages ?? []).map((row) => ({
          page: row.pageAddress,
          relativePath: null,
          organicTraffic: row.traffic,
          keywords: row.keywordCount,
        })),
      };
    }
  }

  // Fetch fresh data from DataForSEO
  if (!isDataForSeoConfigured()) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "DataForSEO API credentials not configured",
    });
  }

  const target = normalizeDomainInput(input.domain, input.includeSubdomains);

  // Fetch domain rank overview
  const overviewResponse = await dataForSeoLive("/v3/dataforseo_labs/google/ranked_keywords/live", [
      {
        target,
        location_code: locationCode,
        language_code: languageCode,
        limit: 1,
      },
    ]);

  const result = overviewResponse?.tasks?.[0]?.result?.[0];
  const metrics = mapDomainOverviewMetrics(result);

  // Fetch top ranked keywords
  const keywordsResponse = await dataForSeoLive("/v3/dataforseo_labs/google/ranked_keywords/live", [
      {
        target,
        location_code: locationCode,
        language_code: languageCode,
        limit: 100,
        order_by: ["ranked_serp_element.serp_item.etv,desc"],
      },
    ]);

  const rankedKeywords = mapRankedKeywords(
    keywordsResponse?.tasks?.[0]?.result?.[0]?.items ?? [],
  );

  // Fetch top pages
  const pagesResponse = await dataForSeoLive("/v3/dataforseo_labs/google/relevant_pages/live", [
      {
        target,
        location_code: locationCode,
        language_code: languageCode,
        limit: 50,
        order_by: ["metrics.organic.etv,desc"],
      },
    ]);

  const pages = mapPages(pagesResponse?.tasks?.[0]?.result?.[0]?.items ?? []);

  // Cache the result
  await db.insert(seoSuiteDomainSnapshot).values({
    id: crypto.randomUUID(),
    projectId: input.projectId,
    target: input.domain,
    organicTraffic: metrics.organicTraffic,
    organicKeywords: metrics.organicKeywords,
    pos1Count: metrics.pos1Keywords,
    pos2_3Count: metrics.pos2_3Keywords,
    pos4_10Count: metrics.pos4_10Keywords,
    pos11_20Count: metrics.pos11_20Keywords,
    hasData: metrics.hasData ? 1 : 0,
    rankedKeywords: rankedKeywords.map((row) => ({
      keyword: row.keyword,
      position: row.position,
      searchVolume: row.searchVolume,
      traffic: row.traffic,
      cpc: row.cpc,
      keywordDifficulty: row.keywordDifficulty,
      url: row.url,
    })),
    pages: pages.map((row) => ({
      pageAddress: row.page,
      keywordCount: row.keywords,
      traffic: row.organicTraffic,
    })),
    capturedAt: new Date(),
  });

  return {
    metrics,
    rankedKeywords,
    pages,
  };
}

/* ------------------------------------------------------------------ */
/*  Keyword Research Service                                           */
/* ------------------------------------------------------------------ */

export async function searchKeywords(input: {
  keyword: string;
  locationCode?: number;
  languageCode?: string;
  limit?: number;
}): Promise<KeywordMetric[]> {
  if (!isDataForSeoConfigured()) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "DataForSEO API credentials not configured",
    });
  }

  const locationCode = input.locationCode ?? 2840;
  const languageCode = input.languageCode ?? "en";
  const limit = input.limit ?? 100;

  const response = await dataForSeoLive("/v3/keywords_data/google_ads/keywords_for_keywords/live", [
      {
        keywords: [input.keyword],
        location_code: locationCode,
        language_code: languageCode,
        limit,
        sort_by: "search_volume",
      },
    ]);

  const items = response?.tasks?.[0]?.result?.[0]?.items ?? [];
  return mapKeywordMetrics(items);
}

export async function getRelatedKeywords(input: {
  keyword: string;
  locationCode?: number;
  languageCode?: string;
  limit?: number;
}): Promise<KeywordMetric[]> {
  if (!isDataForSeoConfigured()) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "DataForSEO API credentials not configured",
    });
  }

  const locationCode = input.locationCode ?? 2840;
  const languageCode = input.languageCode ?? "en";
  const limit = input.limit ?? 100;

  const response = await dataForSeoLive("/v3/keywords_data/google_ads/keywords_for_keywords/live", [
      {
        keywords: [input.keyword],
        location_code: locationCode,
        language_code: languageCode,
        limit,
        sort_by: "search_volume",
      },
    ]);

  const items = response?.tasks?.[0]?.result?.[0]?.items ?? [];
  return mapKeywordMetrics(items);
}

/* ------------------------------------------------------------------ */
/*  Backlinks Service                                                  */
/* ------------------------------------------------------------------ */

export async function getBacklinksSummary(input: {
  projectId: string;
  target: string;
}): Promise<BacklinksSummary> {
  // Check cache first
  const cached = await db.query.seoSuiteBacklinkSnapshot.findFirst({
    where: and(
      eq(seoSuiteBacklinkSnapshot.projectId, input.projectId),
      eq(seoSuiteBacklinkSnapshot.target, input.target),
    ),
    orderBy: [desc(seoSuiteBacklinkSnapshot.capturedAt)],
  });

  if (cached && cached.capturedAt) {
    const age = Date.now() - new Date(cached.capturedAt).getTime();
    if (age < CACHE_TTL.backlinks * 1000) {
      return cached.summary as BacklinksSummary;
    }
  }

  if (!isDataForSeoConfigured()) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "DataForSEO API credentials not configured",
    });
  }

  const response = await dataForSeoLive("/v3/backlinks/summary/live", [{ target: input.target }]);

  const result = response?.tasks?.[0]?.result?.[0];
  const summary = mapBacklinksSummary(result);

  // Cache the result
  await db.insert(seoSuiteBacklinkSnapshot).values({
    id: crypto.randomUUID(),
    projectId: input.projectId,
    target: input.target,
    summary: summary as any,
    capturedAt: new Date(),
  });

  return summary;
}

export async function getBacklinks(input: {
  target: string;
  limit?: number;
  offset?: number;
}): Promise<BacklinkItem[]> {
  if (!isDataForSeoConfigured()) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "DataForSEO API credentials not configured",
    });
  }

  const response = await dataForSeoLive("/v3/backlinks/backlinks/live", [
      {
        target: input.target,
        limit: input.limit ?? 100,
        offset: input.offset ?? 0,
        order_by: ["rank,desc"],
      },
    ]);

  const items = response?.tasks?.[0]?.result?.[0]?.items ?? [];
  return mapBacklinkItems(items);
}

export async function getReferringDomains(input: {
  target: string;
  limit?: number;
  offset?: number;
}): Promise<ReferringDomainItem[]> {
  if (!isDataForSeoConfigured()) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "DataForSEO API credentials not configured",
    });
  }

  const response = await dataForSeoLive("/v3/backlinks/referring_domains/live", [
      {
        target: input.target,
        limit: input.limit ?? 100,
        offset: input.offset ?? 0,
        order_by: ["backlinks,desc"],
      },
    ]);

  const items = response?.tasks?.[0]?.result?.[0]?.items ?? [];
  return mapReferringDomains(items);
}

export async function getBacklinksHistory(input: {
  target: string;
}): Promise<BacklinksHistoryPoint[]> {
  if (!isDataForSeoConfigured()) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "DataForSEO API credentials not configured",
    });
  }

  const response = await dataForSeoLive("/v3/backlinks/history/live", [{ target: input.target }]);

  const items = response?.tasks?.[0]?.result?.[0]?.items ?? [];
  return mapBacklinksHistory(items);
}

/* ------------------------------------------------------------------ */
/*  Saved Keywords Service                                             */
/* ------------------------------------------------------------------ */

export async function getSavedKeywords(projectId: string) {
  return await db.query.seoSuiteSavedKeyword.findMany({
    where: eq(seoSuiteSavedKeyword.projectId, projectId),
    orderBy: [desc(seoSuiteSavedKeyword.createdAt)],
  });
}

export async function saveKeyword(input: {
  projectId: string;
  keyword: string;
  listId?: string;
  searchVolume?: number;
  cpc?: number;
  competition?: number;
  keywordDifficulty?: number;
  locationCode?: number;
  languageCode?: string;
  tags?: string[];
  notes?: string;
}) {
  const existing = await db.query.seoSuiteSavedKeyword.findFirst({
    where: and(
      eq(seoSuiteSavedKeyword.projectId, input.projectId),
      eq(seoSuiteSavedKeyword.keyword, input.keyword),
    ),
  });

  if (existing) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "Keyword already saved",
    });
  }

  // Store metrics in metricsCache as JSON
  const metricsCache = {
    searchVolume: input.searchVolume ?? null,
    cpc: input.cpc ?? null,
    competition: input.competition ?? null,
    keywordDifficulty: input.keywordDifficulty ?? null,
  };

  const [keyword] = await db
    .insert(seoSuiteSavedKeyword)
    .values({
      id: crypto.randomUUID(),
      projectId: input.projectId,
      listId: input.listId ?? null,
      keyword: input.keyword,
      locationCode: input.locationCode ?? null,
      languageCode: input.languageCode ?? null,
      tags: input.tags ?? [],
      notes: input.notes ?? null,
      source: "manual",
      status: "idea",
      metricsCache: metricsCache as any,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();

  return keyword;
}

export async function deleteKeyword(id: string) {
  await db.delete(seoSuiteSavedKeyword).where(eq(seoSuiteSavedKeyword.id, id));
}

/* ------------------------------------------------------------------ */
/*  Rank Tracking Service                                              */
/* ------------------------------------------------------------------ */

export async function getRankTrackers(projectId: string) {
  return await db.query.seoSuiteRankTracker.findMany({
    where: eq(seoSuiteRankTracker.projectId, projectId),
    orderBy: [desc(seoSuiteRankTracker.createdAt)],
  });
}

export async function createRankTracker(input: {
  projectId: string;
  keyword: string;
  targetUrl: string;
  locationCode?: number;
  languageCode?: string;
}) {
  const trackerId = crypto.randomUUID();
  const [tracker] = await db
    .insert(seoSuiteRankTracker)
    .values({
      id: trackerId,
      projectId: input.projectId,
      locationCode: input.locationCode ?? 2840,
      languageCode: input.languageCode ?? "en",
    })
    .returning();

  await db.insert(seoSuiteRankKeyword).values({
    id: crypto.randomUUID(),
    trackerId,
    projectId: input.projectId,
    keyword: input.keyword,
  });

  return tracker;
}

export async function getRankHistory(trackerId: string, days: number = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const keywords = await db
    .select({ id: seoSuiteRankKeyword.id })
    .from(seoSuiteRankKeyword)
    .where(eq(seoSuiteRankKeyword.trackerId, trackerId));
  const keywordIds = keywords.map((row) => row.id);
  if (keywordIds.length === 0) return [];

  return await db.query.seoSuiteRankResult.findMany({
    where: and(
      inArray(seoSuiteRankResult.rankKeywordId, keywordIds),
      sql`${seoSuiteRankResult.checkedAt} >= ${since}`,
    ),
    orderBy: [desc(seoSuiteRankResult.checkedAt)],
  });
}

export const SeoSuiteService = {
  getDomainOverview,
  searchKeywords,
  getRelatedKeywords,
  getBacklinksSummary,
  getBacklinks,
  getReferringDomains,
  getBacklinksHistory,
  getSavedKeywords,
  saveKeyword,
  deleteKeyword,
  getRankTrackers,
  createRankTracker,
  getRankHistory,
} as const;
