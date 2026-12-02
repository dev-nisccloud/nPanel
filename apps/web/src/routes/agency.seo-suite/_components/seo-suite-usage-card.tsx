"use client";

import { format } from "date-fns";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/utils/trpc";
import { useSeoSuiteScope } from "./seo-suite-scope";

function UsageMeter({ label, used, limit, hint }: { label: string; used: number; limit: number | null; hint?: string }) {
  const percent = limit === null ? 0 : limit === 0 ? 100 : Math.min(100, (used / limit) * 100);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {limit === null ? `${used.toLocaleString()} · unlimited` : `${used.toLocaleString()} of ${limit.toLocaleString()}`}
        </span>
      </div>
      <Progress value={percent} className="h-1.5" />
      {hint ? <p className="text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** Plan limits and usage for the customer's team. Credits are only charged for completed lookups. */
export function SeoSuiteUsageCard() {
  const { teamSlug } = useSeoSuiteScope();
  const { data, isLoading } = trpc.seoSuite.teamUsage.useQuery(
    { teamSlug: teamSlug ?? "" },
    { enabled: Boolean(teamSlug), staleTime: 30 * 1000, refetchOnWindowFocus: false },
  );

  if (!teamSlug) return null;
  if (isLoading) return <Skeleton className="h-24 w-full rounded-lg" />;
  if (!data) return null;

  return (
    <div className="grid gap-4 rounded-lg border bg-card p-4 shadow-sm sm:grid-cols-3">
      <UsageMeter label="Websites" used={data.websites.used} limit={data.websites.limit} />
      <UsageMeter label="Tracked keywords" used={data.trackedKeywords.used} limit={data.trackedKeywords.limit} />
      <UsageMeter
        label="SEO data credits"
        used={data.dataCredits.used}
        limit={data.dataCredits.limit}
        hint={`This period started ${format(new Date(data.dataCredits.periodStart), "d MMM")}. Failed lookups are not charged.`}
      />
    </div>
  );
}
