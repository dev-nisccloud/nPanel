import * as React from "react";
import { useSearchParams } from "react-router";

/** The open SEO Suite tab lives in `?tab=` so reloads, links and the back button keep it. */
export function useSeoSuiteTab(allowed: readonly string[], fallback = "overview") {
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab = requested && allowed.includes(requested) ? requested : fallback;
  const setTab = React.useCallback(
    (next: string) => {
      setParams(
        (prev) => {
          const out = new URLSearchParams(prev);
          if (next === fallback) out.delete("tab");
          else out.set("tab", next);
          return out;
        },
        { preventScrollReset: true },
      );
    },
    [setParams, fallback],
  );
  return [tab, setTab] as const;
}

/** Search string that opens another tab of the same project, for links between tabs. */
export function seoSuiteTabHref(tab: string): string {
  return `?tab=${encodeURIComponent(tab)}`;
}
