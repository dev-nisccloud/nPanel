"use client";

import { ArchiveRestore, Lock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/utils/trpc";
import { NiscBackupErrorState } from "./primitives";

function formatBytes(bytes: number | null): string {
  if (bytes == null || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function formatCreated(created: number | string | null): string {
  if (created == null) return "Unknown date";
  const ms = typeof created === "number" ? (created > 1e12 ? created : created * 1000) : Date.parse(created);
  if (!Number.isFinite(ms)) return "Unknown date";
  return new Date(ms).toLocaleString();
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-xl border border-dashed bg-card px-4 py-10 text-center">
      <ArchiveRestore className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

/** Backups for one hosting subscription. To restore, customers contact support. */
export function CustomerBackupsTab({ siteId }: { siteId: number }) {
  const query = trpc.customerBackups.listForSubscription.useQuery(
    { siteId },
    { retry: false, refetchOnWindowFocus: false },
  );

  if (query.isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (query.isError) {
    if (query.error.data?.code === "SERVICE_UNAVAILABLE") {
      return (
        <EmptyState
          title="Backups are temporarily unavailable"
          message="Your backups are still being taken. To restore a backup, contact support."
        />
      );
    }
    return (
      <NiscBackupErrorState
        title="Failed to load backups"
        message={query.error.message}
        onRetry={() => query.refetch()}
      />
    );
  }

  const data = query.data;
  if (!data?.found) {
    return (
      <EmptyState
        title="No backups found"
        message="Backups may not be set up for this hosting subscription yet."
      />
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Backups of {data.domain}. To restore one, contact support with its date.
      </p>
      {data.backups.length === 0 ? (
        <EmptyState title="No backups yet" message="The first backup will appear here once it has run." />
      ) : (
        <div className="divide-y overflow-hidden rounded-xl border bg-card">
          {data.backups.map((backup) => (
            <div key={backup.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-2 text-sm">
                {backup.locked ? <Lock className="h-3.5 w-3.5 text-muted-foreground" /> : null}
                {formatCreated(backup.created)}
              </div>
              <div className="text-xs text-muted-foreground">{formatBytes(backup.sizeBytes)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
