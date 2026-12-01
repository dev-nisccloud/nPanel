import { useEffect } from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "@/components/ui/sonner";
import { useSeoSuiteScope } from "./seo-suite-scope";

export function useSeoProjects(search?: string) {
  const { teamSlug } = useSeoSuiteScope();
  const trimmed = search?.trim();
  const input =
    trimmed || teamSlug
      ? { ...(trimmed ? { search: trimmed } : {}), ...(teamSlug ? { teamSlug } : {}) }
      : undefined;
  const query = trpc.seoSuite.listProjects.useQuery(input, {
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (query.error) {
      toast.error(query.error.message || "Failed to load SEO projects.");
    }
  }, [query.error]);

  return {
    data: query.data ?? [],
    isLoading: query.isLoading || query.isRefetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
