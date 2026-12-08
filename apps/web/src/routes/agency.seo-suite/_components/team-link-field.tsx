"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { trpc } from "@/utils/trpc";

type LinkableTeam = {
  id: string;
  name: string;
  slug: string;
  hasSeoPlan: boolean;
  websitesUsed: number;
  websitesLimit: number | null;
};

export function teamLinkBlock(team: LinkableTeam): string | null {
  if (!team.hasSeoPlan) return "No Ovnia Discover plan";
  if (team.websitesLimit === 0) return "No websites on this plan";
  if (team.websitesLimit != null && team.websitesUsed >= team.websitesLimit) return `Website limit reached (${team.websitesUsed} of ${team.websitesLimit})`;
  return null;
}

function teamRoom(team: LinkableTeam): string {
  if (team.websitesLimit == null) return "Ovnia Discover plan";
  return `${team.websitesUsed} of ${team.websitesLimit} websites`;
}

/** Staff picker. A team that cannot run checks is shown with the reason and cannot be chosen. */
export function TeamLinkField({
  teamId,
  teamName,
  onChange,
  disabled,
}: {
  teamId: string | null;
  teamName: string | null;
  onChange: (team: { id: string; name: string } | null) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const teams = trpc.seoSuite.searchTeamsForLink.useQuery({ search: debounced }, { enabled: open && debounced.length >= 2, staleTime: 30_000 });
  const ready = debounced.length >= 2;

  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" aria-expanded={open} aria-label="Customer team" className="h-11 w-full justify-between" disabled={disabled}>
          <span className="truncate">{teamName ?? "No team linked"}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput placeholder="Search teams" value={search} onValueChange={setSearch} aria-label="Search teams" />
          <CommandList className="max-h-64">
            {!ready && <CommandEmpty>Type at least 2 letters.</CommandEmpty>}
            {ready && teams.isLoading && <CommandEmpty>Searching…</CommandEmpty>}
            {ready && teams.isError && <CommandEmpty>{teams.error.message || "Could not search teams."}</CommandEmpty>}
            {ready && teams.data && teams.data.length === 0 && <CommandEmpty>No teams match.</CommandEmpty>}
            <CommandGroup>
              {(teams.data ?? []).map((team) => {
                const block = teamLinkBlock(team);
                return (
                  <CommandItem
                    key={team.id}
                    value={team.id}
                    disabled={Boolean(block)}
                    onSelect={() => {
                      if (block) return;
                      onChange(teamId === team.id ? null : { id: team.id, name: team.name });
                      setOpen(false);
                    }}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{team.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{block ?? teamRoom(team)}</span>
                    </span>
                    <Check className={team.id === teamId ? "h-4 w-4" : "h-4 w-4 opacity-0"} />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
