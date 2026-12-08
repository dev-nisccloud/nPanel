"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { toast } from "@/components/ui/sonner";
import { trpc } from "@/utils/trpc";
import { SEO_TOUCH_TARGETS } from "./seo-suite-utils";
import { TeamLinkField } from "./team-link-field";
import { cn } from "@/lib/utils";

/** Links a staff project to a team, or moves it to a different one. Checks must already be off. */
export function LinkProjectTeamDialog({
  projectId,
  open,
  onOpenChange,
  changing = false,
}: {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  changing?: boolean;
}) {
  const utils = trpc.useUtils();
  const [team, setTeam] = React.useState<{ id: string; name: string } | null>(null);
  React.useEffect(() => {
    if (open) setTeam(null);
  }, [open]);

  const link = trpc.seoSuite.updateProject.useMutation({
    onSuccess: (project) => {
      utils.seoSuite.getProject.setData({ id: project.id }, project);
      utils.seoSuite.seoWorkspaceOverview.invalidate({ projectId: project.id });
      toast.success(changing ? "Team changed" : "Team linked", { description: "Checks can now be scheduled." });
      onOpenChange(false);
    },
      onError: (error) => toast.error(changing ? "Could not change the team" : "Could not link the team", { description: error.message }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("sm:max-w-md", SEO_TOUCH_TARGETS)}>
        <DialogHeader>
          <DialogTitle>{changing ? "Change team" : "Link a team"}</DialogTitle>
          <DialogDescription>
            {changing
              ? "Checks run on the new team's Ovnia Discover plan. This website no longer counts toward the previous team."
              : "Checks run on that team's Ovnia Discover plan. A team without a plan, or one that has used its websites, cannot be linked."}
          </DialogDescription>
        </DialogHeader>
        <TeamLinkField teamId={team?.id ?? null} teamName={team?.name ?? null} onChange={setTeam} disabled={link.isPending} />
        <DialogFooter>
          <Button variant="outline" className="h-11" onClick={() => onOpenChange(false)} disabled={link.isPending}>
            Cancel
          </Button>
          <Button className="h-11" disabled={!team || link.isPending} onClick={() => team && link.mutate({ id: projectId, teamId: team.id })}>
            {link.isPending && <Spinner className="h-4 w-4" />}
            {changing ? "Save team" : "Link team"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Clears the team on a staff project. Checks must already be off; stored results stay. */
export function RemoveProjectTeamDialog({
  projectId,
  open,
  onOpenChange,
}: {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const utils = trpc.useUtils();
  const remove = trpc.seoSuite.updateProject.useMutation({
    onSuccess: (project) => {
      utils.seoSuite.getProject.setData({ id: project.id }, project);
      void utils.seoSuite.seoWorkspaceOverview.invalidate({ projectId: project.id });
      toast.success("Team removed", { description: "Checks cannot be scheduled until a team is linked." });
      onOpenChange(false);
    },
    onError: (error) => toast.error("Could not remove the team", { description: error.message }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("sm:max-w-md", SEO_TOUCH_TARGETS)}>
        <DialogHeader>
          <DialogTitle>Remove the team</DialogTitle>
          <DialogDescription>Checks cannot be scheduled until a team is linked again. Rankings, audits and other stored results stay.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" className="h-11" onClick={() => onOpenChange(false)} disabled={remove.isPending}>
            Cancel
          </Button>
          <Button className="h-11" disabled={remove.isPending} onClick={() => remove.mutate({ id: projectId, teamId: null })}>
            {remove.isPending && <Spinner className="h-4 w-4" />}
            Remove team
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
