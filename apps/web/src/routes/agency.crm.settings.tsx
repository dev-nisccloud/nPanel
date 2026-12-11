"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { trpc } from "@/utils/trpc";
import { CrmTabs } from "./agency.crm/_components/crm-tabs";

const SERVICE_ORDER = ["general", "websites", "software", "managed", "hosting", "email", "enterprise"];

const REPLY_OPTIONS = [
  { minutes: 60, label: "1 business hour" },
  { minutes: 120, label: "2 business hours" },
  { minutes: 240, label: "4 business hours" },
  { minutes: 540, label: "1 business day" },
];

type PipelineSettings = { key?: string; ownerIds?: string[]; replyWithinMinutes?: number };

function PipelineSettingsCard({
  pipeline,
  staff,
}: {
  pipeline: { id: string; name: string; description: string | null; settings: PipelineSettings };
  staff: Array<{ id: string; name: string | null; email: string }>;
}) {
  const utils = trpc.useUtils();
  const [ownerIds, setOwnerIds] = React.useState<string[]>(pipeline.settings.ownerIds ?? []);
  const [reply, setReply] = React.useState(String(pipeline.settings.replyWithinMinutes ?? 120));
  const save = trpc.crm.pipelines.updateSettings.useMutation({
    onSuccess: async () => {
      toast.success(`${pipeline.name} saved.`);
      await utils.crm.pipelines.list.invalidate();
    },
    onError: (error) => toast.error(error.message || "Could not save these settings."),
  });

  const dirty =
    reply !== String(pipeline.settings.replyWithinMinutes ?? 120) ||
    [...ownerIds].sort().join() !== [...(pipeline.settings.ownerIds ?? [])].sort().join();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{pipeline.name}</CardTitle>
        {pipeline.description ? (
          <CardDescription className="text-xs">{pipeline.description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-xs">
        <fieldset>
          <legend className="font-medium">Owners</legend>
          <p className="mt-0.5 text-muted-foreground">
            New leads go to these people in turn. With nobody ticked, leads go to the default owner.
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {staff.map((member) => {
              const id = `${pipeline.id}-${member.id}`;
              const checked = ownerIds.includes(member.id);
              return (
                <label key={member.id} htmlFor={id} className="flex items-center gap-2">
                  <Checkbox
                    id={id}
                    checked={checked}
                    onCheckedChange={(value) =>
                      setOwnerIds((current) =>
                        value ? [...current, member.id] : current.filter((ownerId) => ownerId !== member.id),
                      )
                    }
                  />
                  <span className="break-all">{member.name || member.email}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <label className="flex flex-col gap-1">
          <span className="font-medium">First reply within</span>
          <Select value={reply} onValueChange={setReply}>
            <SelectTrigger className="w-full sm:w-56" aria-label="First reply within">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REPLY_OPTIONS.map((option) => (
                <SelectItem key={option.minutes} value={String(option.minutes)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>

        <Button
          size="sm"
          className="self-end"
          disabled={!dirty || save.isPending}
          onClick={() =>
            save.mutate({ id: pipeline.id, ownerIds, replyWithinMinutes: Number(reply) })
          }
        >
          Save
        </Button>
      </CardContent>
    </Card>
  );
}

export default function CrmSettingsPage() {
  const utils = trpc.useUtils();
  const pipelines = trpc.crm.pipelines.list.useQuery({ page: 1, limit: 100 });
  const staff = trpc.crm.dealWorkflow.staff.useQuery();
  const setup = trpc.crm.pipelines.setupServicePipelines.useMutation({
    onSuccess: async (result) => {
      toast.success(
        result.created.length ? `Created ${result.created.length} service pipelines.` : "All service pipelines exist.",
      );
      await utils.crm.pipelines.list.invalidate();
    },
    onError: (error) => toast.error(error.message || "Could not set up the pipelines."),
  });

  const servicePipelines = (pipelines.data?.data ?? [])
    .map((pipeline) => ({ ...pipeline, settings: (pipeline.settings ?? {}) as PipelineSettings }))
    .filter((pipeline) => pipeline.settings.key && SERVICE_ORDER.includes(pipeline.settings.key))
    .sort((a, b) => SERVICE_ORDER.indexOf(a.settings.key!) - SERVICE_ORDER.indexOf(b.settings.key!));
  const missing = SERVICE_ORDER.length - servicePipelines.length;

  return (
    <div className="@container/main flex flex-col gap-4 px-4 py-4 md:gap-6 md:px-6 md:py-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <CrmTabs />
        <div className="flex flex-col gap-2">
          <h1 className="text-base font-semibold tracking-tight">CRM settings</h1>
          <p className="max-w-2xl text-xs text-muted-foreground">
            Website leads go to the pipeline for the service they asked about. Choose who owns each pipeline
            and how quickly the first reply is due. Business hours are Monday to Friday 8:00–17:00 and
            Saturday 9:00–13:30, Nairobi time. Only Nisc HQ admins can change these settings.
          </p>
        </div>

        {missing > 0 && !pipelines.isLoading ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border p-4 text-xs">
            <p>
              {missing === SERVICE_ORDER.length
                ? "The service pipelines have not been created yet."
                : `${missing} service pipeline${missing === 1 ? " is" : "s are"} missing.`}{" "}
              They are also created automatically when the first lead for that service arrives.
            </p>
            <Button size="sm" disabled={setup.isPending} onClick={() => setup.mutate()}>
              Create service pipelines
            </Button>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-4">
          {pipelines.isLoading || staff.isLoading ? (
            <p className="text-xs text-muted-foreground">Loading…</p>
          ) : pipelines.isError ? (
            <p className="text-xs text-destructive">{pipelines.error.message || "Could not load pipelines."}</p>
          ) : (
            servicePipelines.map((pipeline) => (
              <PipelineSettingsCard
                key={pipeline.id}
                pipeline={pipeline}
                staff={staff.data ?? []}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
