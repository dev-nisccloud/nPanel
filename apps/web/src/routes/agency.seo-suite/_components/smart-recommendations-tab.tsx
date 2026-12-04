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
    <p className="mt-2 text-[11px] text-muted-foreground">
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
    onSuccess: () => {
      utils.seoSuite.listRecommendations.invalidate({ projectId });
    },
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
          size="sm"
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
              Generating...
            </>
          ) : (
            "Generate Recommendations"
          )}
        </Button>
        )}
      </div>

      {activeRecs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            {isCustomer
              ? "No recommendations yet. They appear here after your site has been analysed."
              : 'No recommendations yet. Click "Generate Recommendations" to get started.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeRecs.map((rec) => (
            <div
              key={rec.id}
              className="rounded-lg border bg-card p-6 shadow-sm hover:bg-accent/50 transition-colors"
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
                      className="h-6 w-6 shrink-0"
                      onClick={() => dismissRec.mutate({ id: rec.id })}
                    >
                      <XIcon className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={getImpactColor(rec.impact)}>
                      Impact: {rec.impact || "unknown"}
                    </Badge>
                    <Badge variant="outline">Effort: {rec.effort || "unknown"}</Badge>
                    <Badge variant="secondary">{rec.category}</Badge>
                    {rec.automationEligibility && rec.automationEligibility !== "manual" && (
                      <Badge variant="outline">{rec.automationEligibility === "fix_object" ? "Fix proposal in Automation" : rec.automationEligibility.replace(/_/g, " ")}</Badge>
                    )}
                    {rec.priority != null && (
                      <Badge>Priority: {rec.priority}</Badge>
                    )}
                  </div>
                  {rec.actionUrl && (
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto p-0"
                      onClick={() => {
                        // Navigate to action URL
                        window.location.hash = rec.actionUrl || "";
                      }}
                    >
                      Take Action →
                    </Button>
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
