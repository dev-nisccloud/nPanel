"use client";

import * as React from "react";
import { Link } from "react-router";
import { asError } from "@/lib/as-error";
import { ArrowLeft, Bot, CalendarClock, LayoutDashboard, MapPin, Search, Swords } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  DetailCardTabsTrigger,
  DETAIL_TABS_LIST_CLASS,
} from "@/components/ui/detail-card-tabs";

import { useSeoProject } from "./use-seo-project";
import { CredentialsBanner } from "./credentials-banner";
import { SEO_TOUCH_TARGETS, type SeoProject } from "./seo-suite-utils";
import { useSeoSuiteTab } from "./seo-suite-tab";
import { cn } from "@/lib/utils";
import { CUSTOMER_SEO_SUITE_TABS, useSeoSuiteScope } from "./seo-suite-scope";
import { SeoSuiteUsageCard } from "./seo-suite-usage-card";

import { OverviewTab } from "./overview-tab";
import { KeywordResearchTab } from "./keyword-research-tab";
import { DomainOverviewTab } from "./domain-overview-tab";
import { CompetitorsTab } from "./competitors-tab";
import { BacklinksTab } from "./backlinks-tab";
import { RankTrackingTab } from "./rank-tracking-tab";
import { SiteAuditTab } from "./site-audit-tab";
import { SerpLabTab } from "./serp-lab-tab";
import { SavedKeywordsTab } from "./saved-keywords-tab";
import { AiVisibilityTab } from "./ai-visibility-tab";
import { PromptExplorerTab } from "./prompt-explorer-tab";
import { ContentMentionsTab } from "./content-mentions-tab";
import { LocalReviewsTab } from "./local-reviews-tab";
import { TechWhoisTab } from "./tech-whois-tab";
import { ReportsAlertsTab } from "./reports-alerts-tab";
import { HistoricalTrendsTab } from "./historical-trends-tab";
import { AdvancedKeywordsTab } from "./advanced-keywords-tab";
import { SmartRecommendationsTab } from "./smart-recommendations-tab";
import { ContentStrategyTab } from "./content-strategy-tab";
import { CompetitorIntelligenceTab } from "./competitor-intelligence-tab";
import { AutomationTab } from "./automation-tab";

/** Six sections of at most five pages each (Miller's law). Page values stay the `?tab=` link values. */
const SECTIONS = [
  {
    value: "home",
    title: "Overview",
    subtitle: "Summary and next steps",
    icon: LayoutDashboard,
    pages: [
      { value: "overview", label: "Summary" },
      { value: "insights", label: "Recommendations" },
    ],
  },
  {
    value: "monitor",
    title: "Monitor",
    subtitle: "Schedules, ranks, audits",
    icon: CalendarClock,
    pages: [
      { value: "automation", label: "Automation" },
      { value: "ranks", label: "Rank tracking" },
      { value: "audit", label: "Site audit" },
      { value: "reports", label: "Reports and alerts" },
      { value: "trends", label: "Trends" },
    ],
  },
  {
    value: "research",
    title: "Research",
    subtitle: "Keywords and results",
    icon: Search,
    pages: [
      { value: "research", label: "Keyword research" },
      { value: "advanced", label: "Advanced keywords" },
      { value: "serp", label: "SERP lab" },
      { value: "saved", label: "Saved lists" },
    ],
  },
  {
    value: "competition",
    title: "Competitors",
    subtitle: "Domains and links",
    icon: Swords,
    pages: [
      { value: "domain", label: "Domain" },
      { value: "competitors", label: "Keyword gaps" },
      { value: "intel", label: "Intelligence" },
      { value: "backlinks", label: "Backlinks" },
    ],
  },
  {
    value: "content-ai",
    title: "Content and AI",
    subtitle: "AI answers and content",
    icon: Bot,
    pages: [
      { value: "ai", label: "AI visibility" },
      { value: "prompts", label: "Prompt explorer" },
      { value: "mentions", label: "Mentions" },
      { value: "content", label: "Content strategy" },
    ],
  },
  {
    value: "local-tech",
    title: "Local and tech",
    subtitle: "Reviews and site stack",
    icon: MapPin,
    pages: [
      { value: "local", label: "Local reviews" },
      { value: "tech", label: "Tech and WHOIS" },
    ],
  },
] as const;

export type SeoSuiteTabValue = (typeof SECTIONS)[number]["pages"][number]["value"];

function DetailSkeleton() {
  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6 px-4 md:px-6 lg:px-8 py-4 md:py-6">
      <div className="w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-20" />
          <div>
            <Skeleton className="h-5 w-48 mb-2" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <div className="mt-8 space-y-4">
          <div className="flex gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[100px] w-[160px]" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </div>
  );
}

function DetailError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const { basePath } = useSeoSuiteScope();
  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6 px-4 md:px-6 lg:px-8 py-4 md:py-6">
      <div className="w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" className="h-11">
            <Link to={basePath}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-base font-semibold tracking-tight">Error loading project</h1>
            <p className="text-xs text-muted-foreground">Failed to load SEO project details</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col items-center justify-center py-12 text-center">
          <h3 className="mb-2 text-lg font-semibold">Failed to load project</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            {error.message || "An error occurred while fetching the SEO project."}
          </p>
          <div className="flex gap-2">
            <Button className="h-11" onClick={onRetry} variant="outline">
              Try again
            </Button>
            <Button asChild variant="ghost" className="h-11">
              <Link to={basePath}>
                <ArrowLeft className="h-4 w-4" />
                Back to SEO Suite
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SeoSuiteDetailPageProps {
  projectId: string;
}

export function SeoSuiteDetailPage({ projectId }: SeoSuiteDetailPageProps) {
  const { data: project, isLoading, isError, error, refetch } = useSeoProject(projectId);
  const { isCustomer, basePath } = useSeoSuiteScope();
  const sections = SECTIONS.map((section) => ({
    ...section,
    pages: section.pages.filter((page) => !isCustomer || CUSTOMER_SEO_SUITE_TABS.has(page.value)),
  })).filter((section) => section.pages.length > 0);
  const [activeTab, setActiveTab] = useSeoSuiteTab(sections.flatMap((section) => section.pages.map((page) => page.value)));
  const activeSection = sections.find((section) => section.pages.some((page) => page.value === activeTab)) ?? sections[0]!;
  const lastPage = React.useRef<Record<string, string>>({});
  lastPage.current[activeSection.value] = activeTab;
  const openSection = (value: string) => {
    const section = sections.find((s) => s.value === value);
    if (section) setActiveTab(lastPage.current[value] ?? section.pages[0]!.value);
  };

  if (isLoading) return <DetailSkeleton />;
  if (isError || !project) {
    return <DetailError error={asError(error) ?? new Error("Project not found")} onRetry={() => refetch()} />;
  }

  const seoProject = project as SeoProject;

  return (
    <div className={cn("@container/main flex flex-col gap-4 md:gap-6 px-4 md:px-6 lg:px-8 py-4 md:py-6", SEO_TOUCH_TARGETS)}>
      <div className="w-full max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" className="h-11">
              <Link to={basePath}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Link>
            </Button>
            <div>
              <h1 className="text-base font-semibold tracking-tight">{seoProject.name}</h1>
              <p className="text-xs text-muted-foreground">
                {isCustomer ? "Your SEO & AI Search workspace" : "SEO project workspace"}
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground hidden sm:block">
            {seoProject.primaryDomain} · {seoProject.locationName} · {seoProject.languageCode}
          </p>
        </div>

        <div className="mt-4">
          {isCustomer ? <SeoSuiteUsageCard /> : <CredentialsBanner />}
        </div>

        <div className="mt-8">
          <Tabs value={activeSection.value} onValueChange={openSection} className="w-full">
            <ScrollArea className="w-full -mx-4 px-4 md:mx-0 md:px-0 scrollbar-default">
              <TabsList className={DETAIL_TABS_LIST_CLASS}>
                {sections.map((section) => (
                  <DetailCardTabsTrigger
                    key={section.value}
                    value={section.value}
                    icon={section.icon}
                    title={section.title}
                    subtitle={section.subtitle}
                  />
                ))}
              </TabsList>
              <ScrollBar orientation="horizontal" className="flex mt-0.5" />
            </ScrollArea>

            <TabsContent value={activeSection.value} className="mt-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                {activeSection.pages.length > 1 && (
                  <TabsList aria-label={`${activeSection.title} pages`} className="max-w-full flex-wrap justify-start">
                    {activeSection.pages.map((page) => (
                      <TabsTrigger key={page.value} value={page.value} className="flex-none px-3">
                        {page.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                )}

                <TabsContent value="overview" className="mt-6">
                  <OverviewTab
                    projectId={projectId}
                    project={seoProject}
                    onNavigateTab={setActiveTab}
                  />
                </TabsContent>
                <TabsContent value="automation" className="mt-6">
                  <AutomationTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="research" className="mt-6">
                  <KeywordResearchTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="domain" className="mt-6">
                  <DomainOverviewTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="competitors" className="mt-6">
                  <CompetitorsTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="backlinks" className="mt-6">
                  <BacklinksTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="ranks" className="mt-6">
                  <RankTrackingTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="audit" className="mt-6">
                  <SiteAuditTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="serp" className="mt-6">
                  <SerpLabTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="saved" className="mt-6">
                  <SavedKeywordsTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="ai" className="mt-6">
                  <AiVisibilityTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="prompts" className="mt-6">
                  <PromptExplorerTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="mentions" className="mt-6">
                  <ContentMentionsTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="local" className="mt-6">
                  <LocalReviewsTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="tech" className="mt-6">
                  <TechWhoisTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="reports" className="mt-6">
                  <ReportsAlertsTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="trends" className="mt-6">
                  <HistoricalTrendsTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="advanced" className="mt-6">
                  <AdvancedKeywordsTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="insights" className="mt-6">
                  <SmartRecommendationsTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="content" className="mt-6">
                  <ContentStrategyTab projectId={projectId} project={seoProject} />
                </TabsContent>
                <TabsContent value="intel" className="mt-6">
                  <CompetitorIntelligenceTab projectId={projectId} project={seoProject} />
                </TabsContent>
              </Tabs>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
