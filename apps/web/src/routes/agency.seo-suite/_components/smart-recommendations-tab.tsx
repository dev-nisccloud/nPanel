"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { toast } from "@/components/ui/sonner";
import { trpc } from "@/utils/trpc";
import { useSeoSuiteScope } from "./seo-suite-scope";
import { CheckCircle2Icon, XIcon, AlertTriangleIcon, TrendingUpIcon } from "lucide-react";
import { useCredentialsConfigured } from "./credentials-banner";
import { CREDENTIALS_TOAST, type SeoProject } from "./seo-suite-utils";
import { seoSuiteTabHref } from "./seo-suite-tab";
import { Link } from "react-router";

const SOURCE_LABEL: Record<string, string> = {
  audit: "Audit",
  searchConsole: "Search Console",
  rankTracking: "Rank tracking",
  aiVisibility: "AI visibility",
  businessProfile: "Business profile",
};

const STATE_TEXT: Record<string, string> = {
  present: "used",
  empty: "no data yet",
  missing: "not run",
  not_connected: "not connected",
  error: "couldn't load",
};

/** Which data the recommendation was built from; missing data is shown as missing, not as a bad result. */
function EvidenceSources({ evidence }: { evidence: unknown }) {
  const sources = (evidence as { sources?: Record<string, { state?: string }> } | null)?.sources;
  if (!sources) return null;
  return (
    <p className="mt-2 text-xs text-muted-foreground">
      {Object.entries(SOURCE_LABEL)
        .filter(([key]) => sources[key]?.state)
        .map(([key, label]) => `${label}: ${STATE_TEXT[sources[key]!.state!] ?? sources[key]!.state}`)
        .join(" · ")}
    </p>
  );
}

interface SmartRecommendationsTabProps {
  projectId: string;
  project: SeoProject;
}

export function SmartRecommendationsTab({ projectId }: SmartRecommendationsTabProps) {
  const { configured } = useCredentialsConfigured();
  const { isCustomer } = useSeoSuiteScope();
  const utils = trpc.useUtils();

  const recommendations = trpc.seoSuite.listRecommendations.useQuery(
    { projectId },
    { enabled: configured, staleTime: 60_000 },
  );

  const generateRecs = trpc.seoSuite.generateRecommendations.useMutation({
    onSuccess: () => {
      toast.success("Recommendations generated");
      utils.seoSuite.listRecommendations.invalidate({ projectId });
    },
    onError: (e) => toast.error(e.message || "Failed to generate recommendations"),
  });

  const dismissRec = trpc.seoSuite.dismissRecommendation.useMutation({
    onMutate: async ({ id }) => {
      await utils.seoSuite.listRecommendations.cancel({ projectId });
      const previous = utils.seoSuite.listRecommendations.getData({ projectId });
      utils.seoSuite.listRecommendations.setData({ projectId }, (rows) => rows?.map((r) => (r.id === id ? { ...r, dismissed: 1 } : r)));
      return { previous };
    },
    onError: (e, _vars, context) => {
      utils.seoSuite.listRecommendations.setData({ projectId }, context?.previous);
      toast.error("Could not dismiss the recommendation", { description: e.message });
    },
    onSuccess: () => toast.success("Recommendation dismissed"),
    onSettled: () => utils.seoSuite.listRecommendations.invalidate({ projectId }),
  });

  if (!configured) {
    return (
      <div className="flex items-center justify-center py-12 text-center">
        <p className="text-sm text-muted-foreground">
          Configure DataForSEO credentials to view recommendations
        </p>
      </div>
    );
  }

  if (recommendations.isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  const activeRecs = (recommendations.data || []).filter((r) => !r.dismissed);

  const getImpactColor = (impact: string | null) => {
    switch (impact) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "quick_win":
        return <TrendingUpIcon className="h-5 w-5 text-green-500" />;
      case "anomaly":
        return <AlertTriangleIcon className="h-5 w-5 text-orange-500" />;
      default:
        return <CheckCircle2Icon className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Smart Recommendations</h2>
          <p className="text-xs text-muted-foreground">
            From the latest audit, Search Console, rank tracking, AI visibility and your business profile
          </p>
        </div>
        {!isCustomer && (
        <Button
          variant="outline"
          onClick={() => {
            if (!configured) {
              toast.error(CREDENTIALS_TOAST);
              return;
            }
            generateRecs.mutate({ projectId });
          }}
          disabled={generateRecs.isPending}
        >
          {generateRecs.isPending ? (
            <>
              <Spinner className="mr-2 h-4 w-4" />
              Generating…
            </>
          ) : (
            "Generate recommendations"
          )}
        </Button>
        )}
      </div>

      {activeRecs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            {isCustomer
              ? "No recommendations yet. They appear here after your site has been analysed."
              : 'No recommendations yet. Click "Generate recommendations" to get started.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeRecs.map((rec) => (
            <div
              key={rec.id}
              className="rounded-lg border bg-card p-6 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <div className="mt-0.5">{getTypeIcon(rec.type)}</div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold">{rec.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {rec.description}
                      </p>
                      {rec.pageUrl && (
                        <a href={rec.pageUrl} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-muted-foreground hover:underline">
                          {rec.pageUrl}
                        </a>
                      )}
                      {rec.proposedImprovement && (
                        <p className="mt-2 text-sm">
                          <span className="font-medium">Suggested: </span>
                          {rec.proposedImprovement}
                        </p>
                      )}
                      {rec.businessRelevance && (
                        <p className="mt-1 text-xs text-muted-foreground">Why it matters for you: {rec.businessRelevance}</p>
                      )}
                      <EvidenceSources evidence={rec.evidence} />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-11 shrink-0"
                      aria-label={`Dismiss: ${rec.title}`}
                      title="Dismiss"
                      onClick={() => dismissRec.mutate({ id: rec.id })}
                    >
                      <XIcon className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={getImpactColor(rec.impact)}>
                      {rec.impact ? `${rec.impact[0]!.toUpperCase()}${rec.impact.slice(1)} impact` : "Impact unknown"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Effort: {rec.effort || "unknown"} · {rec.category}
                      {rec.priority != null ? ` · Priority ${rec.priority}` : ""}
                    </span>
                  </div>
                  {rec.automationEligibility === "fix_object" && (
                    <Link
                      to={seoSuiteTabHref("automation")}
                      className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Review the fix proposal in Automation
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
