"use client";

import * as React from "react";
import { Outlet, useParams } from "react-router";
import { CustomerSeoReportsRouteShell } from "@/components/seo-reports/customer-seo-reports-route-shell";
import { SeoSuiteScopeProvider, type SeoSuiteScope } from "./agency.seo-suite/_components/seo-suite-scope";

export default function TeamSeoSuiteLayout() {
	const { slug } = useParams();
	const teamSlug = typeof slug === "string" ? slug : "";
	const scope = React.useMemo<SeoSuiteScope>(
		() => ({ isCustomer: true, teamSlug, basePath: `/${teamSlug}/seo-suite` }),
		[teamSlug],
	);

	return (
		<CustomerSeoReportsRouteShell
			section="seo-suite"
			gateDescription="Research keywords, track rankings, audit your website and see how AI assistants describe your business. Choose an SEO & AI Search plan to open your workspace."
		>
			<SeoSuiteScopeProvider scope={scope}>
				<Outlet />
			</SeoSuiteScopeProvider>
		</CustomerSeoReportsRouteShell>
	);
}
