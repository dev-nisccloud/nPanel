"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { trpc } from "@/utils/trpc";

export const useGetProjects = ({ teamId }: { teamId?: string } = {}) => {
  const utils = trpc.useUtils();

  return useInfiniteQuery({
    queryKey: [["zeepoCanvas", "projects", "list"], { limit: 20, teamId }],
    queryFn: ({ pageParam }) =>
      utils.zeepoCanvas.projects.list.fetch({
        page: pageParam,
        limit: 20,
        teamId,
      }),
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
    initialPageParam: 1,
  });
};
