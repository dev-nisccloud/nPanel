"use client";

import * as React from "react";
import { Cpu, Check, X } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WpFeatureCard } from "@/components/wordpress/wp-feature-card";
import { WpPanel } from "@/components/wordpress/wp-detail-primitives";
import { Badge } from "@/components/ui/badge";
import { WpTaskProgress, extractTaskUrl } from "@/components/wordpress/wp-task-progress";
import { useConfirm } from "@/hooks/use-confirm";
import { trpc } from "@/utils/trpc";

function parsePhpChoices(stub: unknown): Array<{ value: string; title: string }> {
  const root = stub as Record<string, unknown> | null;
  const value = (root?.value ?? root) as Record<string, unknown>;
  const php = value?.php as Record<string, unknown> | undefined;
  const meta = php?.meta as { versions?: Array<{ value: string; title: string }> } | undefined;
  if (Array.isArray(meta?.versions)) {
    return meta.versions.map((v) => ({ value: v.value, title: v.title }));
  }
  if (typeof php?.value === "string") {
    return [{ value: php.value, title: php.value }];
  }
  return [];
}

export function SmartPhpUpdateCard({
  installationId,
  available,
  shell = "card",
}: {
  installationId: number;
  available?: boolean;
  shell?: "card" | "panel" | "none";
}) {
  const [taskUrl, setTaskUrl] = React.useState<string | null>(null);
  const [phpHandler, setPhpHandler] = React.useState<string>("");

  const { data: stub } = trpc.plesk.wpFeatures.getSmartPhpUpdateStub.useQuery(
    { installationId },
    { enabled: available !== false },
  );

  const { data: result, refetch } = trpc.plesk.wpFeatures.getSmartPhpUpdateResult.useQuery(
    { installationId },
    { enabled: available !== false, retry: false },
  );

  const phpChoices = parsePhpChoices(stub?.data ?? stub);
  const resultBody = result?.data ?? result;
  const phpStatus = resultBody?.phpUpdateStatus as string | undefined;

  React.useEffect(() => {
    if (phpChoices.length && !phpHandler) setPhpHandler(phpChoices[0].value);
  }, [phpChoices, phpHandler]);

  const runMutation = trpc.plesk.wpFeatures.runSmartPhpUpdate.useMutation({
    onSuccess: (res) => {
      const url = extractTaskUrl(res);
      if (url) setTaskUrl(url);
      toast.success("Smart PHP Update started");
    },
    onError: (e) => toast.error(e.message),
  });

  const acceptMutation = trpc.plesk.wpFeatures.acceptSmartPhpUpdate.useMutation({
    onSuccess: () => {
      toast.success("PHP update applied");
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const discardMutation = trpc.plesk.wpFeatures.discardSmartPhpUpdate.useMutation({
    onSuccess: () => {
      toast.success("Smart PHP Update discarded");
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const [RunTestDialog, confirmRunTest] = useConfirm(
    "Start Smart PHP Update test?",
    "This creates a clone of your site and tests the selected PHP version. The test may take several minutes.",
  );
  const [ApplyPhpDialog, confirmApplyPhp] = useConfirm(
    "Apply PHP update to live site?",
    "This switches your production site to the tested PHP version. Incompatible plugins or themes may break your site.",
  );
  const [DiscardPhpDialog, confirmDiscardPhp] = useConfirm(
    "Discard Smart PHP Update test?",
    "The test results will be removed without changing the PHP version on your live site.",
  );

  const content = (
    <div className="space-y-3">
        <RunTestDialog />
        <ApplyPhpDialog />
        <DiscardPhpDialog />
        {taskUrl ? (
          <WpTaskProgress
            taskUrl={taskUrl}
            installationId={installationId}
            onComplete={() => {
              setTaskUrl(null);
              refetch();
            }}
            onDismiss={() => setTaskUrl(null)}
          />
        ) : null}

        {phpChoices.length > 0 ? (
          <div className="space-y-2 max-w-xs">
            <Label>Target PHP handler</Label>
            <Select value={phpHandler} onValueChange={setPhpHandler}>
              <SelectTrigger>
                <SelectValue placeholder="Select PHP version" />
              </SelectTrigger>
              <SelectContent>
                {phpChoices.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={runMutation.isPending || available === false}
          onClick={async () => {
            const ok = await confirmRunTest();
            if (!ok) return;
            runMutation.mutate({
              installationId,
              php: phpHandler || undefined,
            });
          }}
        >
          Start test run
        </Button>

        {phpStatus && phpStatus !== "none" ? (
          <div className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
            <Button
              type="button"
              size="sm"
              disabled={acceptMutation.isPending}
              onClick={async () => {
                const ok = await confirmApplyPhp();
                if (!ok) return;
                acceptMutation.mutate({ installationId });
              }}
            >
              <Check className="mr-2 h-4 w-4" />
              Apply PHP update
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={discardMutation.isPending}
              onClick={async () => {
                const ok = await confirmDiscardPhp();
                if (!ok) return;
                discardMutation.mutate({ installationId });
              }}
            >
              <X className="mr-2 h-4 w-4" />
              Discard
            </Button>
          </div>
        ) : null}
      </div>
  );

  const badge = phpStatus ? (
    <Badge variant="outline" className="text-xs capitalize">
      {phpStatus}
    </Badge>
  ) : undefined;

  if (shell === "none") return content;
  if (shell === "panel") {
    return (
      <WpPanel title="Smart PHP Update" description="Test PHP on a clone first" badge={badge}>
        {content}
      </WpPanel>
    );
  }

  return (
    <WpFeatureCard
      title="Smart PHP Update"
      description="Test a PHP version on a clone before switching production."
      icon={Cpu}
      unavailable={available === false}
      badge={phpStatus ? { label: phpStatus, variant: "outline" } : undefined}
    >
      {content}
    </WpFeatureCard>
  );
}
