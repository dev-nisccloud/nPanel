"use client";

import * as React from "react";

export type SeoSuiteScope = {
  /** Customer workspace under /$slug/seo-suite; staff otherwise. */
  isCustomer: boolean;
  teamSlug: string | null;
  basePath: string;
};

const STAFF_SCOPE: SeoSuiteScope = { isCustomer: false, teamSlug: null, basePath: "/hq/seo-suite" };

const SeoSuiteScopeContext = React.createContext<SeoSuiteScope>(STAFF_SCOPE);

export function SeoSuiteScopeProvider({
  scope,
  children,
}: {
  scope: SeoSuiteScope;
  children: React.ReactNode;
}) {
  return <SeoSuiteScopeContext.Provider value={scope}>{children}</SeoSuiteScopeContext.Provider>;
}

export function useSeoSuiteScope(): SeoSuiteScope {
  return React.useContext(SeoSuiteScopeContext);
}

/** Tabs backed by procedures customers may call (see SEO_SUITE_CUSTOMER_PROCEDURES on the server). */
export const CUSTOMER_SEO_SUITE_TABS: ReadonlySet<string> = new Set([
  "overview",
  "automation",
  "research",
  "domain",
  "competitors",
  "backlinks",
  "ranks",
  "audit",
  "serp",
  "saved",
  "ai",
  "prompts",
  "reports",
  "insights",
]);
