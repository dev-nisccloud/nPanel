"use client";

import * as React from "react";
import { useParams } from "react-router";
import { trpc } from "@/utils/trpc";
import { Skeleton } from "@/components/ui/skeleton";
import {
	SeoReportsRouteProvider,
	type SeoReportsRouteConfig,
} from "./seo-reports-route-context";
import { SeoReportsSubscriptionGate } from "./seo-reports-subscription-gate";

export function CustomerSeoReportsRouteShell({
	children,
	section = "seo-reports",
	gateDescription,
}: {
	children: React.ReactNode;
	/** Team route segment the shell serves, e.g. `seo-reports` or `seo-suite`. */
	section?: string;
	/** Copy shown above the plans when the team has no SEO subscription. */
	gateDescription?: string;
}) {
	const params = useParams();
	const teamSlug = typeof params?.slug === "string" ? params.slug : "";

	const { data: teamData, isLoading, isError } = trpc.teams.getTeamIdBySlug.useQuery(
		{ slug: teamSlug },
		{ enabled: !!teamSlug },
	);

	const config = React.useMemo<SeoReportsRouteConfig>(
		() => ({
			basePath: `/${teamSlug}/${section}`,
			teamId: teamData?.id ?? null,
			teamSlug,
			isCustomer: true,
		}),
		[teamSlug, teamData?.id, section],
	);

	if (!teamSlug) {
		return (
			<div className="flex flex-1 items-center justify-center p-6">
				<p className="text-sm text-muted-foreground">Invalid or missing organization context.</p>
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="flex flex-1 flex-col gap-3 p-6">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-[min(60vh,32rem)] w-full rounded-lg" />
			</div>
		);
	}

	if (isError || !teamData?.id) {
		return (
			<div className="flex flex-1 items-center justify-center p-6">
				<p className="text-sm text-muted-foreground">
					We could not resolve this organization. Check the URL or switch organization from the sidebar.
				</p>
			</div>
		);
	}

	return (
		<SeoReportsRouteProvider config={config}>
			<SeoReportsSubscriptionGate description={gateDescription}>{children}</SeoReportsSubscriptionGate>
		</SeoReportsRouteProvider>
	);
}
