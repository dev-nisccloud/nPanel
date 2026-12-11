import * as crypto from "crypto";
import { TRPCError } from "@trpc/server";
import { and, count, desc, eq, ilike, or } from "@npanel/db";
import { z } from "zod";
import { db } from "@npanel/db";
import { user as userTable } from "@npanel/db/schema/auth";
import { niscClientSubscription, niscProduct } from "@npanel/db/schema/products";
import { NISC_SEO_REPORTS_PRODUCT_ID } from "../../lib/seo-reports-billing";
import { seoReport, seoReportActivityLog } from "@npanel/db/schema/seo-reports";
import { team, teamMember } from "@npanel/db/schema/teams";
import { protectedProcedure, router } from "../../trpc";
import { GoogleSearchConsoleClient, gscPropertySummaryFromDailyRows, gscPropertySummaryFromRow, } from "../../lib/google-search-console-client";
import { GoogleAnalyticsClient, ga4OrganicSummaryFromRunReportResponse, } from "../../lib/google-analytics-client";
import { countries } from "@npanel/location";
import { seoReportCreateInputSchema, seoReportDetailSchema, seoReportListFiltersSchema, seoReportListResponseSchema, seoReportSummarySchema, seoAutomatedReportInputSchema, seoAutomatedReportResponseSchema, seoGa4ReportInputSchema, seoGa4PropertySchema, seoManageableSiteSchema, seoTeamScopeInputSchema, } from "./schemas";
import { TtlCache } from "../../lib/ttl-cache";
/** Google SEO data is reused for 10 minutes. Search Console and Analytics lag by hours, so this does not hide fresh data. */
const SEO_GOOGLE_CACHE_TTL_MS = 10 * 60 * 1000;
const googleSiteDirectoryCache = new TtlCache(SEO_GOOGLE_CACHE_TTL_MS);
const googleGa4DirectoryCache = new TtlCache(SEO_GOOGLE_CACHE_TTL_MS);
const automatedReportCache = new TtlCache(SEO_GOOGLE_CACHE_TTL_MS);
async function getAuthenticatedUser(ctx) {
    const user = ctx.session?.user;
    if (!user?.id) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in." });
    }
    const sessionRole = user?.role;
    if (sessionRole)
        return { id: user.id, role: sessionRole };
    const dbUser = await db.query.user.findFirst({
        where: eq(userTable.id, user.id),
        columns: { id: true, role: true },
    });
    if (!dbUser) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "User not found." });
    }
    return { id: dbUser.id, role: dbUser.role };
}
const isAgencyUser = (role) => ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"].includes(role);
function str(val) {
    if (val == null || val === "")
        return null;
    return typeof val === "string" ? val : String(val);
}
async function ensureAccess(userId, role, report) {
    if (isAgencyUser(role))
        return;
    if (report.userId === userId)
        return;
    if (report.teamId) {
        const [m, ownedTeam] = await Promise.all([
            db.query.teamMember.findFirst({
                where: and(eq(teamMember.teamId, report.teamId), eq(teamMember.userId, userId)),
                columns: { id: true },
            }),
            db.query.team.findFirst({
                where: and(eq(team.id, report.teamId), eq(team.createdById, userId)),
                columns: { id: true },
            }),
        ]);
        if (m || ownedTeam)
            return;
    }
    throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this report." });
}
function mapToDetail(r) {
    return seoReportDetailSchema.parse(r);
}
function getPreviousPeriod(from, to) {
    const startDate = new Date(from);
    const endDate = new Date(to);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const prevEndDate = new Date(startDate);
    prevEndDate.setDate(prevEndDate.getDate() - 1);
    const prevStartDate = new Date(prevEndDate);
    prevStartDate.setDate(prevStartDate.getDate() - diffDays + 1);
    const fromVal = prevStartDate.toISOString().split('T')[0];
    const toVal = prevEndDate.toISOString().split('T')[0];
    if (!fromVal || !toVal) {
        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to calculate previous period dates",
        });
    }
    return {
        from: fromVal,
        to: toVal,
    };
}
/** Normalize GSC site URLs / web origins for subscription matching (protocol, www, sc-domain:, trailing slash). */
function normalizeUrl(url) {
    if (!url)
        return "";
    const s = url.trim().toLowerCase();
    if (s.startsWith("sc-domain:")) {
        return s.replace(/^sc-domain:/, "").replace(/\/$/, "");
    }
    return s.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}
async function teamIdFromSlug(slug) {
    const [row] = await db.select({ id: team.id }).from(team).where(eq(team.slug, slug)).limit(1);
    return row?.id ?? null;
}
async function userMayAccessTeamForSeoReports(userId, role, teamId) {
    if (isAgencyUser(role))
        return true;
    const [m] = await db
        .select({ id: teamMember.id })
        .from(teamMember)
        .where(and(eq(teamMember.teamId, teamId), eq(teamMember.userId, userId)))
        .limit(1);
    if (!m) {
        const owned = await db.query.team.findFirst({
            where: and(eq(team.id, teamId), eq(team.createdById, userId)),
            columns: { id: true },
        });
        if (!owned)
            return false;
    }
    try {
        const { assertTeamPermission } = await import("../../lib/team-permissions/assert");
        await assertTeamPermission({
            teamId,
            userId,
            userRole: role,
            key: "seo.reports",
            access: "read",
        });
        return true;
    }
    catch {
        return false;
    }
}
async function loadActiveTeamSeoSubscriptionResources(teamId) {
    const rows = await db
        .select({ serviceRefs: niscClientSubscription.serviceRefs })
        .from(niscClientSubscription)
        .innerJoin(niscProduct, eq(niscProduct.id, niscClientSubscription.productId))
        .where(and(eq(niscClientSubscription.teamId, teamId), eq(niscClientSubscription.status, "ACTIVE"), or(eq(niscProduct.id, NISC_SEO_REPORTS_PRODUCT_ID), ilike(niscProduct.name, "%seo report%"), ilike(niscProduct.name, "%seo%"))));
    const gscKeys = new Set();
    const ga4PropertyIds = new Set();
    for (const row of rows) {
        const refs = row.serviceRefs;
        if (!refs?.seoScope)
            continue;
        if (refs.seoScope === "SEARCH_CONSOLE") {
            const url = typeof refs.searchConsoleSiteUrl === "string" ? refs.searchConsoleSiteUrl.trim() : "";
            if (url)
                gscKeys.add(normalizeUrl(url));
        }
        if (refs.seoScope === "GA4") {
            const pid = typeof refs.ga4PropertyId === "string" ? refs.ga4PropertyId.trim() : "";
            if (pid)
                ga4PropertyIds.add(pid);
        }
    }
    return { gscKeys, ga4PropertyIds };
}
async function resolveSeoTeamScopeAccess(opts) {
    const { user, teamSlug } = opts;
    if (!teamSlug) {
        if (!isAgencyUser(user.role)) {
            throw new TRPCError({
                code: "FORBIDDEN",
                message: "Team context is required to access SEO report data.",
            });
        }
        return { mode: "open" };
    }
    const teamId = await teamIdFromSlug(teamSlug);
    if (!teamId) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found." });
    }
    if (!(await userMayAccessTeamForSeoReports(user.id, user.role, teamId))) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this team." });
    }
    const resources = await loadActiveTeamSeoSubscriptionResources(teamId);
    return { mode: "team", teamId, resources };
}
function assertTeamHasGscSubscription(scope, siteId) {
    if (scope.mode === "open")
        return;
    const key = normalizeUrl(siteId);
    if (!scope.resources.gscKeys.has(key)) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "This Search Console property is not covered by an active SEO subscription for your team.",
        });
    }
}
function assertTeamHasGa4Subscription(scope, ga4PropertyId) {
    if (scope.mode === "open")
        return;
    const pid = ga4PropertyId.trim();
    if (!scope.resources.ga4PropertyIds.has(pid)) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "This GA4 property is not covered by an active SEO subscription for your team.",
        });
    }
}
function filterManageableSitesForTeam(mapped, resources) {
    const { gscKeys, ga4PropertyIds } = resources;
    return mapped
        .filter((row) => gscKeys.has(normalizeUrl(row.siteUrl)))
        .map((row) => {
        const pid = row.ga4PropertyId;
        if (pid && !ga4PropertyIds.has(pid)) {
            return { ...row, ga4PropertyId: null, ga4DisplayName: null };
        }
        return row;
    });
}
export const seoReportsRouter = router({
    getAutomatedReport: protectedProcedure
        .input(seoAutomatedReportInputSchema)
        .output(seoAutomatedReportResponseSchema)
        .query(async ({ ctx, input }) => {
        const user = await getAuthenticatedUser(ctx);
        const scope = await resolveSeoTeamScopeAccess({ user, teamSlug: input.teamSlug });
        assertTeamHasGscSubscription(scope, input.siteId);
        if (input.ga4PropertyId?.trim()) {
            assertTeamHasGa4Subscription(scope, input.ga4PropertyId);
        }
        const reportCacheKey = [input.siteId, input.from, input.to, input.ga4PropertyId ?? ""].join("|");
        const cachedReport = automatedReportCache.get(reportCacheKey);
        if (cachedReport)
            return cachedReport;
        try {
            const gsc = new GoogleSearchConsoleClient();
            const ga4 = new GoogleAnalyticsClient();
            const prevPeriod = getPreviousPeriod(input.from, input.to);
            // Fetch GSC Data
            const gscPromise = Promise.all([
                gsc.getSearchAnalytics(input.siteId, input.from, input.to),
                gsc.getSearchAnalytics(input.siteId, prevPeriod.from, prevPeriod.to),
                gsc.getSiteSummaryTotals(input.siteId, input.from, input.to),
                gsc.getSiteSummaryTotals(input.siteId, prevPeriod.from, prevPeriod.to),
                gsc.getTopKeywords(input.siteId, input.from, input.to, 50),
                gsc.getTopPages(input.siteId, input.from, input.to, 100),
                gsc.getTopPages(input.siteId, prevPeriod.from, prevPeriod.to, 100),
                gsc.getTopCountries(input.siteId, input.from, input.to, 20),
                gsc.getTopDevices(input.siteId, input.from, input.to),
                gsc.getSearchAppearance(input.siteId, input.from, input.to),
                gsc.getSitemaps(input.siteId),
            ]);
            // Fetch GA4 Data (if property ID provided) - Allow failure
            const ga4Promise = input.ga4PropertyId ? Promise.allSettled([
                ga4.getOrganicPerformance(input.ga4PropertyId, input.from, input.to),
                ga4.getOrganicPerformance(input.ga4PropertyId, prevPeriod.from, prevPeriod.to),
                ga4.getOrganicPeriodTotals(input.ga4PropertyId, input.from, input.to),
                ga4.getOrganicPeriodTotals(input.ga4PropertyId, prevPeriod.from, prevPeriod.to),
                ga4.getTopLandingPages(input.ga4PropertyId, input.from, input.to, 100),
            ]) : Promise.resolve(null);
            const [gscResults, ga4Results] = await Promise.all([gscPromise, ga4Promise]);
            const [currentStats, prevStats, currentTotalsRow, prevTotalsRow, currentKeywords, currentPages, prevPages, currentCountries, currentDevices, currentAppearance, sitemaps] = gscResults;
            // Process GA4 Results if successful
            let ga4Current = [];
            let ga4Pages = [];
            let ga4CurrentTotalsResponse;
            let ga4PrevTotalsResponse;
            if (ga4Results) {
                if (ga4Results[0].status === 'fulfilled')
                    ga4Current = ga4Results[0].value?.rows || [];
                if (ga4Results[2].status === 'fulfilled') {
                    ga4CurrentTotalsResponse = ga4Results[2].value;
                }
                if (ga4Results[3].status === 'fulfilled') {
                    ga4PrevTotalsResponse = ga4Results[3].value;
                }
                if (ga4Results[4].status === 'fulfilled')
                    ga4Pages = ga4Results[4].value?.rows || [];
            }
            // Summary Statistics (GSC) - property totals from API; fallback to weighted daily aggregate
            const currentGscSummary = currentTotalsRow
                ? gscPropertySummaryFromRow(currentTotalsRow)
                : gscPropertySummaryFromDailyRows(currentStats);
            const prevGscSummary = prevTotalsRow
                ? gscPropertySummaryFromRow(prevTotalsRow)
                : gscPropertySummaryFromDailyRows(prevStats);
            // Summary Statistics (GA4) - response.totals (TOTAL aggregation), then fallback
            const currentGa4Summary = ga4OrganicSummaryFromRunReportResponse(ga4CurrentTotalsResponse);
            const prevGa4Summary = ga4OrganicSummaryFromRunReportResponse(ga4PrevTotalsResponse);
            // Time Series (Merged GSC + GA4)
            const timeSeriesMap = new Map();
            // Init with GSC
            currentStats.forEach((row) => {
                const date = row.keys[0];
                timeSeriesMap.set(date, {
                    date,
                    clicks: row.clicks || 0,
                    impressions: row.impressions || 0,
                    sessions: 0,
                    conversions: 0,
                    engagementRate: 0,
                    bounceRate: 0,
                    averageSessionDuration: 0,
                    totalUsers: 0
                });
            });
            // Merge GA4
            ga4Current.forEach((row) => {
                const date = row.dimensionValues?.[0]?.value;
                if (date) {
                    // GA4 date format is YYYYMMDD, need to convert to YYYY-MM-DD to match GSC
                    const formattedDate = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
                    const existing = timeSeriesMap.get(formattedDate) || {
                        date: formattedDate,
                        clicks: 0,
                        impressions: 0,
                        sessions: 0,
                        conversions: 0,
                        engagementRate: 0,
                        bounceRate: 0,
                        averageSessionDuration: 0,
                        totalUsers: 0
                    };
                    const metrics = row.metricValues || [];
                    existing.sessions = parseInt(metrics[0]?.value || '0');
                    existing.totalUsers = parseInt(metrics[1]?.value || '0');
                    existing.conversions = parseInt(metrics[2]?.value || '0');
                    existing.bounceRate = parseFloat(metrics[3]?.value || '0') * 100;
                    existing.engagementRate = parseFloat(metrics[4]?.value || '0') * 100;
                    existing.averageSessionDuration = parseFloat(metrics[5]?.value || '0');
                    timeSeriesMap.set(formattedDate, existing);
                }
            });
            const timeSeries = Array.from(timeSeriesMap.values()).sort((a, b) => a.date.localeCompare(b.date));
            // Top Keywords
            const allKeywords = currentKeywords.map((k) => ({
                query: k.keys[0],
                clicks: k.clicks || 0,
                impressions: k.impressions || 0,
                ctr: (k.ctr || 0) * 100,
                position: k.position || 0,
            }));
            const topKeywords = allKeywords.slice(0, 20);
            // Opportunity Analysis
            const opportunities = {
                pageTwo: allKeywords
                    .filter(k => k.position > 10 && k.position <= 20)
                    .map(k => ({ ...k, type: "PAGE_TWO" }))
                    .sort((a, b) => b.impressions - a.impressions)
                    .slice(0, 5),
                highPotential: allKeywords
                    .filter(k => k.position <= 10 && k.ctr < 1.0 && k.impressions > 50)
                    .map(k => ({ ...k, type: "CTR_BOOST" }))
                    .sort((a, b) => b.impressions - a.impressions)
                    .slice(0, 5)
            };
            // Top Devices
            const topDevices = currentDevices.map((d) => ({
                device: d.keys[0],
                clicks: d.clicks || 0,
                impressions: d.impressions || 0,
                ctr: (d.ctr || 0) * 100,
                position: d.position || 0,
            }));
            // Search Appearance
            const searchAppearance = currentAppearance.map((a) => ({
                appearance: a.keys[0],
                clicks: a.clicks || 0,
                impressions: a.impressions || 0,
                ctr: (a.ctr || 0) * 100,
                position: a.position || 0,
            }));
            // Top Countries
            const topCountries = currentCountries.map((c) => {
                const code = c.keys[0]?.toUpperCase();
                const countryMatch = countries.find((co) => co.alpha3 === code || co.alpha2 === code);
                return {
                    country: countryMatch ? countryMatch.name : (c.keys[0] || "Unknown"),
                    clicks: c.clicks || 0,
                    impressions: c.impressions || 0,
                    ctr: (c.ctr || 0) * 100,
                    position: c.position || 0,
                };
            });
            // Sitemaps
            const mappedSitemaps = sitemaps.map((s) => {
                const errors = parseInt(s.errors || "0");
                const warnings = parseInt(s.warnings || "0");
                let statusStr = "Success";
                if (s.isPending)
                    statusStr = "Pending";
                else if (errors > 0)
                    statusStr = "Has errors";
                else if (warnings > 0)
                    statusStr = "Has warnings";
                const sitemapContents = Array.isArray(s.contents) ? s.contents : [];
                const submittedUrls = sitemapContents.reduce((sum, content) => {
                    const value = parseInt(content?.submitted || "0");
                    return sum + (Number.isNaN(value) ? 0 : value);
                }, 0);
                const indexedUrls = sitemapContents.reduce((sum, content) => {
                    const value = parseInt(content?.indexed || "0");
                    return sum + (Number.isNaN(value) ? 0 : value);
                }, 0);
                const issues = [];
                if (errors > 0) {
                    issues.push(`${errors} error${errors !== 1 ? "s" : ""} reported by Search Console`);
                }
                if (warnings > 0) {
                    issues.push(`${warnings} warning${warnings !== 1 ? "s" : ""} reported by Search Console`);
                }
                if (submittedUrls > 0 && indexedUrls >= 0 && indexedUrls < submittedUrls) {
                    const notIndexed = submittedUrls - indexedUrls;
                    issues.push(`${notIndexed.toLocaleString()} submitted URL${notIndexed !== 1 ? "s are" : " is"} not indexed yet`);
                }
                if (s.isPending) {
                    issues.push("Sitemap is pending processing by Google");
                }
                return {
                    path: s.path,
                    lastDownloaded: s.lastDownloaded,
                    lastSubmitted: s.lastSubmitted,
                    errors,
                    warnings,
                    status: statusStr,
                    type: s.type,
                    issues,
                    indexedUrls,
                    submittedUrls,
                };
            });
            // Pages and Trends (Merged)
            const prevPagesMap = new Map(prevPages.map((p) => [p.keys[0], p.clicks || 0]));
            // Map GA4 Pages for easy lookup by path
            const ga4PagesMap = new Map();
            ga4Pages.forEach((row) => {
                const pagePath = row.dimensionValues?.[0]?.value; // e.g. /blog/post-1
                if (pagePath)
                    ga4PagesMap.set(pagePath, row.metricValues);
            });
            const pagesWithChange = currentPages.map((p) => {
                const url = p.keys[0]; // e.g. https://example.com/blog/post-1
                const currClicks = p.clicks || 0;
                const prevClicks = prevPagesMap.get(url) || 0;
                // Try to match with GA4
                let sessions = 0;
                let conversions = 0;
                let engagementRate = 0;
                let bounceRate = 0;
                let averageSessionDuration = 0;
                try {
                    const urlObj = new URL(url);
                    const path = urlObj.pathname;
                    const ga4Metrics = ga4PagesMap.get(path);
                    if (ga4Metrics) {
                        sessions = parseInt(ga4Metrics[0]?.value || '0');
                        // totalUsers = metrics[1]
                        conversions = parseInt(ga4Metrics[2]?.value || '0');
                        engagementRate = parseFloat(ga4Metrics[3]?.value || '0');
                        bounceRate = parseFloat(ga4Metrics[4]?.value || '0');
                        averageSessionDuration = parseFloat(ga4Metrics[5]?.value || '0');
                    }
                }
                catch (e) {
                    // invalid url, skip
                }
                return {
                    url,
                    clicks: currClicks,
                    impressions: p.impressions || 0,
                    ctr: (p.ctr || 0) * 100,
                    position: p.position || 0,
                    clicksChange: currClicks - prevClicks,
                    sessions,
                    conversions,
                    engagementRate: engagementRate * 100,
                    bounceRate: bounceRate * 100,
                    averageSessionDuration
                };
            });
            const sortedPages = [...pagesWithChange].sort((a, b) => b.clicks - a.clicks);
            const trendingUp = [...pagesWithChange]
                .filter(p => p.clicksChange > 0)
                .sort((a, b) => b.clicksChange - a.clicksChange);
            const trendingDown = [...pagesWithChange]
                .filter(p => p.clicksChange < 0)
                .sort((a, b) => a.clicksChange - b.clicksChange);
            const report = {
                summary: {
                    totalImpressions: currentGscSummary.impressions,
                    totalImpressionsPrev: prevGscSummary.impressions,
                    totalClicks: currentGscSummary.clicks,
                    totalClicksPrev: prevGscSummary.clicks,
                    averageCtr: currentGscSummary.ctr,
                    averageCtrPrev: prevGscSummary.ctr,
                    averagePosition: currentGscSummary.position,
                    averagePositionPrev: prevGscSummary.position,
                    // GA4
                    totalSessions: currentGa4Summary.sessions,
                    totalSessionsPrev: prevGa4Summary.sessions,
                    totalUsers: currentGa4Summary.users,
                    totalUsersPrev: prevGa4Summary.users,
                    averageEngagementRate: currentGa4Summary.engagementRate,
                    averageEngagementRatePrev: prevGa4Summary.engagementRate,
                    totalConversions: currentGa4Summary.conversions,
                    totalConversionsPrev: prevGa4Summary.conversions,
                    averageBounceRate: currentGa4Summary.bounceRate,
                    averageBounceRatePrev: prevGa4Summary.bounceRate,
                    averageSessionDuration: currentGa4Summary.averageSessionDuration,
                    averageSessionDurationPrev: prevGa4Summary.averageSessionDuration,
                },
                timeSeries,
                topKeywords,
                topPages: {
                    top: sortedPages.slice(0, 10),
                    trendingUp: trendingUp.slice(0, 5),
                    trendingDown: trendingDown.slice(0, 5),
                },
                topCountries,
                topDevices,
                searchAppearance,
                opportunities,
                sitemaps: mappedSitemaps,
            };
            automatedReportCache.set(reportCacheKey, report);
            return report;
        }
        catch (error) {
            if (error instanceof TRPCError)
                throw error;
            console.error('Failed to fetch automated SEO report:', error);
            // Help debug Google Auth issues in production
            if (error instanceof Error && (error.message.includes('auth') || error.message.includes('credential') || error.message.includes('Service Account'))) {
                console.error('CRITICAL: Google Auth failed. Check GOOGLE_SA_* environment variables.');
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: error instanceof Error ? `Automated SEO Report Error: ${error.message}` : 'Failed to fetch automated SEO report',
            });
        }
    }),
    listManageableSites: protectedProcedure
        .input(seoTeamScopeInputSchema.optional())
        .output(z.array(seoManageableSiteSchema))
        .query(async ({ ctx, input }) => {
        const user = await getAuthenticatedUser(ctx);
        const scope = await resolveSeoTeamScopeAccess({ user, teamSlug: input?.teamSlug });
        const applyTeamFilter = (mapped) => (scope.mode === "open" ? mapped : filterManageableSitesForTeam(mapped, scope.resources));
        const cachedDirectory = googleSiteDirectoryCache.get("directory");
        if (cachedDirectory) {
            return applyTeamFilter(cachedDirectory.map((site) => ({
                siteUrl: site.siteUrl,
                permissionLevel: site.permissionLevel ?? null,
                ga4PropertyId: site.ga4PropertyId ?? null,
                ga4DisplayName: site.ga4DisplayName ?? null,
            })));
        }
        try {
            const gsc = new GoogleSearchConsoleClient();
            const ga4 = new GoogleAnalyticsClient();
            // Fetch sites and properties in parallel
            const [gscSites, ga4Properties] = await Promise.all([
                gsc.listSites(),
                ga4.listAccessibleProperties()
            ]);
            // Match GA4 properties to GSC sites via URL
            const mapped = gscSites.map(s => {
                const normalizedSiteUrl = normalizeUrl(s.siteUrl || "");
                // Find a matching GA4 property where the default stream URL matches the GSC site URL
                const matchedGa4 = ga4Properties.find(p => {
                    if (!p.defaultUrl)
                        return false;
                    return normalizeUrl(p.defaultUrl) === normalizedSiteUrl;
                });
                const site = {
                    siteUrl: s.siteUrl || "",
                    permissionLevel: s.permissionLevel || null,
                    ga4PropertyId: matchedGa4?.propertyId || null,
                    ga4DisplayName: matchedGa4?.displayName || null,
                };
                return site;
            });
            googleSiteDirectoryCache.set("directory", mapped);
            return applyTeamFilter(mapped);
        }
        catch (error) {
            console.error('Failed to list manageable sites:', error);
            // Even if GA4 fails, try to return GSC sites
            try {
                // Fallback to just GSC if complete failure
                if (error instanceof Error && error.message.includes('GA4')) {
                    const gsc = new GoogleSearchConsoleClient();
                    const sites = await gsc.listSites();
                    const mapped = sites.map(s => ({
                        siteUrl: s.siteUrl || "",
                        permissionLevel: s.permissionLevel || null,
                        ga4PropertyId: null,
                        ga4DisplayName: null
                    }));
                    return applyTeamFilter(mapped);
                }
            }
            catch (e) {
                // ignore
            }
            if (error instanceof Error && (error.message.includes('auth') || error.message.includes('credential') || error.message.includes('Service Account'))) {
                console.error('CRITICAL: Google Auth failed. Check GOOGLE_SA_* environment variables.');
            }
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: error instanceof Error ? `List Sites Error: ${error.message}` : 'Failed to list manageable sites',
            });
        }
    }),
    /** List GA4 properties independently (no GSC domain matching). User selects which property to view. */
    listGa4Properties: protectedProcedure
        .input(seoTeamScopeInputSchema.optional())
        .output(z.array(seoGa4PropertySchema))
        .query(async ({ ctx, input }) => {
        const user = await getAuthenticatedUser(ctx);
        const scope = await resolveSeoTeamScopeAccess({ user, teamSlug: input?.teamSlug });
        try {
            const cachedProperties = googleGa4DirectoryCache.get("directory");
            if (cachedProperties) {
                if (scope.mode === "open")
                    return cachedProperties;
                const allowed = scope.resources.ga4PropertyIds;
                return cachedProperties.filter((p) => allowed.has(p.propertyId.trim()));
            }
            const ga4 = new GoogleAnalyticsClient();
            const properties = await ga4.listAccessibleProperties();
            const mapped = properties.map((p) => ({
                propertyId: p.propertyId,
                displayName: p.displayName,
                defaultUrl: p.defaultUrl ?? null,
            }));
            googleGa4DirectoryCache.set("directory", mapped);
            if (scope.mode === "open") {
                return mapped;
            }
            const allowed = scope.resources.ga4PropertyIds;
            return mapped.filter((p) => allowed.has(p.propertyId.trim()));
        }
        catch (error) {
            if (error instanceof TRPCError)
                throw error;
            console.error("Failed to list GA4 properties:", error);
            if (error instanceof Error &&
                (error.message.includes("auth") ||
                    error.message.includes("credential") ||
                    error.message.includes("Service Account"))) {
                console.error("CRITICAL: Google Auth failed. Check GOOGLE_SA_* environment variables.");
            }
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: error instanceof Error ? `List GA4 Properties Error: ${error.message}` : "Failed to list GA4 properties",
            });
        }
    }),
    /** GA4-only report: no GSC linking. Use when user selects a GA4 property directly. */
    getGa4Report: protectedProcedure
        .input(seoGa4ReportInputSchema)
        .output(seoAutomatedReportResponseSchema)
        .query(async ({ ctx, input }) => {
        const user = await getAuthenticatedUser(ctx);
        const scope = await resolveSeoTeamScopeAccess({ user, teamSlug: input.teamSlug });
        assertTeamHasGa4Subscription(scope, input.ga4PropertyId);
        try {
            const ga4 = new GoogleAnalyticsClient();
            const prevPeriod = getPreviousPeriod(input.from, input.to);
            const [ga4Current, , ga4CurrentTotals, ga4PrevTotals, ga4Pages, ga4Countries, ga4Devices] = await Promise.all([
                ga4.getOrganicPerformance(input.ga4PropertyId, input.from, input.to),
                ga4.getOrganicPerformance(input.ga4PropertyId, prevPeriod.from, prevPeriod.to),
                ga4.getOrganicPeriodTotals(input.ga4PropertyId, input.from, input.to),
                ga4.getOrganicPeriodTotals(input.ga4PropertyId, prevPeriod.from, prevPeriod.to),
                ga4.getTopLandingPages(input.ga4PropertyId, input.from, input.to, 100),
                ga4.getTopCountries(input.ga4PropertyId, input.from, input.to, 20),
                ga4.getTopDevices(input.ga4PropertyId, input.from, input.to),
            ]);
            const ga4CurrentRows = ga4Current?.rows ?? [];
            const currentGa4Summary = ga4OrganicSummaryFromRunReportResponse(ga4CurrentTotals);
            const prevGa4Summary = ga4OrganicSummaryFromRunReportResponse(ga4PrevTotals);
            const timeSeries = ga4CurrentRows.map((row) => {
                const dateVal = row.dimensionValues?.[0]?.value;
                const formattedDate = dateVal
                    ? `${dateVal.slice(0, 4)}-${dateVal.slice(4, 6)}-${dateVal.slice(6, 8)}`
                    : "";
                const metrics = row.metricValues ?? [];
                return {
                    date: formattedDate,
                    clicks: 0,
                    impressions: 0,
                    sessions: Number.parseInt(metrics[0]?.value ?? "0", 10),
                    totalUsers: Number.parseInt(metrics[1]?.value ?? "0", 10),
                    conversions: Number.parseInt(metrics[2]?.value ?? "0", 10),
                    bounceRate: Number.parseFloat(metrics[3]?.value ?? "0") * 100,
                    engagementRate: Number.parseFloat(metrics[4]?.value ?? "0") * 100,
                    averageSessionDuration: Number.parseFloat(metrics[5]?.value ?? "0"),
                };
            });
            const topPagesFromGa4 = (ga4Pages?.rows ?? []).map((row) => {
                const path = row.dimensionValues?.[0]?.value ?? "";
                const metrics = row.metricValues ?? [];
                const sessions = Number.parseInt(metrics[0]?.value ?? "0", 10);
                const totalUsers = Number.parseInt(metrics[1]?.value ?? "0", 10);
                const conversions = Number.parseInt(metrics[2]?.value ?? "0", 10);
                const engagementRate = Number.parseFloat(metrics[3]?.value ?? "0");
                const bounceRate = Number.parseFloat(metrics[4]?.value ?? "0");
                const averageSessionDuration = Number.parseFloat(metrics[5]?.value ?? "0");
                return {
                    url: path || "/",
                    clicks: 0,
                    impressions: 0,
                    ctr: 0,
                    position: 0,
                    clicksChange: 0,
                    sessions,
                    totalUsers,
                    conversions,
                    engagementRate: engagementRate * 100,
                    bounceRate: bounceRate * 100,
                    averageSessionDuration,
                };
            });
            const sortedTop = [...topPagesFromGa4].sort((a, b) => (b.sessions ?? 0) - (a.sessions ?? 0));
            const topCountries = (ga4Countries?.rows ?? []).map((row) => {
                const code = row.dimensionValues?.[0]?.value?.toUpperCase();
                const countryMatch = countries.find((co) => co.alpha3 === code || co.alpha2 === code);
                const metrics = row.metricValues ?? [];
                return {
                    country: countryMatch ? countryMatch.name : (row.dimensionValues?.[0]?.value || "Unknown"),
                    clicks: parseInt(metrics[0]?.value || '0'), // Mapping sessions to clicks for consistency in schema
                    impressions: parseInt(metrics[1]?.value || '0'), // Mapping users to impressions
                    ctr: 0,
                    position: 0,
                };
            });
            const topDevices = (ga4Devices?.rows ?? []).map((row) => {
                const device = row.dimensionValues?.[0]?.value ?? "Unknown";
                const metrics = row.metricValues ?? [];
                return {
                    device,
                    clicks: parseInt(metrics[0]?.value || '0'),
                    impressions: parseInt(metrics[1]?.value || '0'),
                    ctr: 0,
                    position: 0,
                };
            });
            return {
                summary: {
                    totalImpressions: 0,
                    totalImpressionsPrev: 0,
                    totalClicks: 0,
                    totalClicksPrev: 0,
                    averageCtr: 0,
                    averageCtrPrev: 0,
                    averagePosition: 0,
                    averagePositionPrev: 0,
                    totalSessions: currentGa4Summary.sessions,
                    totalSessionsPrev: prevGa4Summary.sessions,
                    totalUsers: currentGa4Summary.users,
                    totalUsersPrev: prevGa4Summary.users,
                    averageEngagementRate: currentGa4Summary.engagementRate,
                    averageEngagementRatePrev: prevGa4Summary.engagementRate,
                    totalConversions: currentGa4Summary.conversions,
                    totalConversionsPrev: prevGa4Summary.conversions,
                    averageBounceRate: currentGa4Summary.bounceRate,
                    averageBounceRatePrev: prevGa4Summary.bounceRate,
                    averageSessionDuration: currentGa4Summary.averageSessionDuration,
                    averageSessionDurationPrev: prevGa4Summary.averageSessionDuration,
                },
                timeSeries: timeSeries.sort((a, b) => a.date.localeCompare(b.date)),
                topKeywords: [],
                topPages: {
                    top: sortedTop.slice(0, 10),
                    trendingUp: [],
                    trendingDown: [],
                },
                topCountries,
                topDevices,
                searchAppearance: [],
                opportunities: { pageTwo: [], highPotential: [] },
                sitemaps: [],
            };
        }
        catch (error) {
            if (error instanceof TRPCError)
                throw error;
            console.error("Failed to fetch GA4 report:", error);
            if (error instanceof Error &&
                (error.message.includes("auth") ||
                    error.message.includes("credential") ||
                    error.message.includes("Service Account"))) {
                console.error("CRITICAL: Google Auth failed. Check GOOGLE_SA_* environment variables.");
            }
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: error instanceof Error ? `GA4 Report Error: ${error.message}` : "Failed to fetch GA4 report",
            });
        }
    }),
    list: protectedProcedure
        .input(seoReportListFiltersSchema)
        .output(seoReportListResponseSchema)
        .query(async ({ ctx, input }) => {
        const user = await getAuthenticatedUser(ctx);
        const filters = [];
        if (!isAgencyUser(user.role)) {
            const memberships = await db.query.teamMember.findMany({
                where: eq(teamMember.userId, user.id),
                columns: { teamId: true },
            });
            const teamIds = memberships.map((m) => m.teamId);
            filters.push(teamIds.length
                ? or(eq(seoReport.userId, user.id), or(...teamIds.map((teamId) => eq(seoReport.teamId, teamId))))
                : eq(seoReport.userId, user.id));
        }
        if (input.teamId)
            filters.push(eq(seoReport.teamId, input.teamId));
        if (input.status)
            filters.push(eq(seoReport.status, input.status));
        if (input.reportName)
            filters.push(ilike(seoReport.reportName, `%${input.reportName}%`));
        if (input.reportYear)
            filters.push(eq(seoReport.reportYear, input.reportYear));
        if (input.reportMonth)
            filters.push(eq(seoReport.reportMonth, input.reportMonth));
        if (input.search?.trim()) {
            const q = input.search.trim();
            filters.push(or(ilike(seoReport.reportName, `%${q}%`), ilike(seoReport.reportYear, `%${q}%`), ilike(seoReport.reportMonth, `%${q}%`), ilike(seoReport.websiteUrl, `%${q}%`)));
        }
        const whereClause = filters.length === 0 ? undefined : filters.length === 1 ? filters[0] : and(...filters);
        const [reports, total] = await Promise.all([
            db.query.seoReport.findMany({
                where: whereClause,
                orderBy: [desc(seoReport.reportYear), desc(seoReport.reportMonth), desc(seoReport.createdAt)],
                offset: input.offset,
                limit: input.limit,
                columns: {
                    id: true,
                    reportName: true,
                    reportMonth: true,
                    reportYear: true,
                    websiteUrl: true,
                    status: true,
                    teamId: true,
                    createdAt: true,
                    updatedAt: true,
                    sessions: true,
                    totalWebTraffic: true,
                    bounceRate: true,
                    impressions: true,
                    clicks: true,
                    conversions: true,
                },
            }),
            whereClause
                ? db.select({ total: count() }).from(seoReport).where(whereClause)
                : db.select({ total: count() }).from(seoReport),
        ]);
        return {
            reports: reports.map((r) => seoReportSummarySchema.parse(r)),
            total: Number(total[0]?.total ?? 0),
        };
    }),
    getById: protectedProcedure
        .input(z.object({ id: z.string().min(1) }))
        .output(seoReportDetailSchema)
        .query(async ({ ctx, input }) => {
        const user = await getAuthenticatedUser(ctx);
        const r = await db.query.seoReport.findFirst({
            where: eq(seoReport.id, input.id),
        });
        if (!r)
            throw new TRPCError({ code: "NOT_FOUND", message: "Report not found." });
        await ensureAccess(user.id, user.role, r);
        return mapToDetail(r);
    }),
    create: protectedProcedure
        .input(seoReportCreateInputSchema)
        .output(seoReportDetailSchema)
        .mutation(async ({ ctx, input }) => {
        const user = await getAuthenticatedUser(ctx);
        if (!isAgencyUser(user.role) && input.teamId) {
            const [membership, ownedTeam] = await Promise.all([
                db.query.teamMember.findFirst({
                    where: and(eq(teamMember.teamId, input.teamId), eq(teamMember.userId, user.id)),
                    columns: { id: true },
                }),
                db.query.team.findFirst({
                    where: and(eq(team.id, input.teamId), eq(team.createdById, user.id)),
                    columns: { id: true },
                }),
            ]);
            if (!membership && !ownedTeam) {
                throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this team." });
            }
        }
        const id = crypto.randomUUID();
        await db.transaction(async (tx) => {
            await tx.insert(seoReport).values({
                id,
                userId: user.id,
                teamId: input.teamId ?? null,
                reportName: input.reportName,
                reportMonth: input.reportMonth,
                reportYear: input.reportYear,
                websiteUrl: str(input.websiteUrl),
                status: input.status ?? "DRAFT",
                recommendations: str(input.recommendations),
                sessions: str(input.sessions),
                totalWebTraffic: str(input.totalWebTraffic),
                totalViews: str(input.totalViews),
                bounceRate: str(input.bounceRate),
                users: str(input.users),
                returningUsers: str(input.returningUsers),
                eventCount: str(input.eventCount),
                conversions: str(input.conversions),
                sessionDuration: str(input.sessionDuration),
                engagedSessions: str(input.engagedSessions),
                sessionsDesktop: str(input.sessionsDesktop),
                sessionsMobile: str(input.sessionsMobile),
                sessionsTablet: str(input.sessionsTablet),
                formSubmissions: str(input.formSubmissions),
                impressions: str(input.impressions),
                clicks: str(input.clicks),
            });
            await tx.insert(seoReportActivityLog).values({
                id: crypto.randomUUID(),
                seoReportId: id,
                userId: user.id,
                action: "CREATE",
                description: "Created SEO report",
                createdAt: new Date(),
            });
        });
        const created = await db.query.seoReport.findFirst({
            where: eq(seoReport.id, id),
        });
        if (!created)
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Report not found after create." });
        return mapToDetail(created);
    }),
});
