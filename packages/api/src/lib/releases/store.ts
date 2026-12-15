import { and, eq } from "@npanel/db";
import { db } from "@npanel/db";
import { releaseArtifact, releaseChannel, releaseVersion } from "@npanel/db/schema/releases";
import { nanoid } from "nanoid";

import {
  ReleaseError,
  type ReleasePlatform,
  compareSemver,
  publicReleaseFilePath,
  releaseFingerprint,
} from "./rules";

export type PublishedManifest = {
  channel: string;
  version: string;
  publishedAt: string;
  notes: string | null;
  fingerprint: string;
  artifacts: Array<{
    name: string;
    platform: ReleasePlatform;
    size: number;
    sha256: string;
    path: string;
  }>;
};

function isUniqueViolation(error: unknown): boolean {
  const seen = new Set<unknown>();
  let current: unknown = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    if ("code" in current && (current as { code?: unknown }).code === "23505") return true;
    current = "cause" in current ? (current as { cause?: unknown }).cause : undefined;
  }
  return false;
}

export async function assertVersionAcceptsUpload(channel: string, version: string): Promise<void> {
  const [row] = await db
    .select({ status: releaseVersion.status })
    .from(releaseVersion)
    .innerJoin(releaseChannel, eq(releaseVersion.channelId, releaseChannel.id))
    .where(and(eq(releaseChannel.slug, channel), eq(releaseVersion.version, version)))
    .limit(1);
  if (!row || row.status === "draft") return;
  throw new ReleaseError(
    row.status === "published"
      ? "This version is already published. Ship the next version instead."
      : "This version was withdrawn. Ship the next version instead.",
    409,
  );
}

export async function recordDraftArtifact(input: {
  channel: string;
  channelName: string;
  version: string;
  notes: string | null | undefined;
  fileName: string;
  platform: ReleasePlatform;
  contentType: string;
  sizeBytes: number;
  sha256: string;
  objectKey: string;
}): Promise<{ replacedObjectKey: string | null }> {
  return db.transaction(async (tx) => {
    await tx
      .insert(releaseChannel)
      .values({ id: nanoid(), slug: input.channel, name: input.channelName })
      .onConflictDoNothing({ target: releaseChannel.slug });

    const [channel] = await tx
      .select()
      .from(releaseChannel)
      .where(eq(releaseChannel.slug, input.channel))
      .for("update")
      .limit(1);
    if (!channel) throw new ReleaseError("This app could not be saved.", 503);

    let [version] = await tx
      .select()
      .from(releaseVersion)
      .where(and(eq(releaseVersion.channelId, channel.id), eq(releaseVersion.version, input.version)))
      .for("update")
      .limit(1);

    if (!version) {
      try {
        await tx.insert(releaseVersion).values({
          id: nanoid(),
          channelId: channel.id,
          version: input.version,
          notes: input.notes ?? null,
          status: "draft",
        });
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
      }
      const [created] = await tx
        .select()
        .from(releaseVersion)
        .where(and(eq(releaseVersion.channelId, channel.id), eq(releaseVersion.version, input.version)))
        .for("update")
        .limit(1);
      version = created;
    }

    if (!version) throw new ReleaseError("This version could not be saved.", 503);
    if (version.status !== "draft") {
      throw new ReleaseError(
        version.status === "published"
          ? "This version is already published. Ship the next version instead."
          : "This version was withdrawn. Ship the next version instead.",
        409,
      );
    }

    if (input.notes !== undefined && input.notes !== version.notes) {
      await tx
        .update(releaseVersion)
        .set({ notes: input.notes, updatedAt: new Date() })
        .where(eq(releaseVersion.id, version.id));
    }

    const [existingFile] = await tx
      .select()
      .from(releaseArtifact)
      .where(and(eq(releaseArtifact.versionId, version.id), eq(releaseArtifact.fileName, input.fileName)))
      .for("update")
      .limit(1);

    if (existingFile) {
      await tx
        .update(releaseArtifact)
        .set({
          platform: input.platform,
          contentType: input.contentType,
          sizeBytes: String(input.sizeBytes),
          sha256: input.sha256,
          objectKey: input.objectKey,
          updatedAt: new Date(),
        })
        .where(eq(releaseArtifact.id, existingFile.id));
      return { replacedObjectKey: existingFile.objectKey };
    }

    await tx.insert(releaseArtifact).values({
      id: nanoid(),
      versionId: version.id,
      fileName: input.fileName,
      platform: input.platform,
      contentType: input.contentType,
      sizeBytes: String(input.sizeBytes),
      sha256: input.sha256,
      objectKey: input.objectKey,
    });
    return { replacedObjectKey: null };
  });
}

export async function publishRelease(
  channel: string,
  version: string,
  notes: string | null | undefined,
): Promise<{ version: string; status: "published"; publishedAt: string }> {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({
        id: releaseVersion.id,
        status: releaseVersion.status,
        notes: releaseVersion.notes,
        publishedAt: releaseVersion.publishedAt,
      })
      .from(releaseVersion)
      .innerJoin(releaseChannel, eq(releaseVersion.channelId, releaseChannel.id))
      .where(and(eq(releaseChannel.slug, channel), eq(releaseVersion.version, version)))
      .for("update")
      .limit(1);
    if (!row) throw new ReleaseError("Upload a file before publishing this version.", 404);
    if (row.status === "yanked") {
      throw new ReleaseError("This version was withdrawn. Ship the next version instead.", 409);
    }

    const files = await tx
      .select({ id: releaseArtifact.id })
      .from(releaseArtifact)
      .where(eq(releaseArtifact.versionId, row.id))
      .limit(1);
    if (files.length === 0) throw new ReleaseError("Upload a file before publishing this version.", 400);

    const publishedAt = row.status === "published" && row.publishedAt ? row.publishedAt : new Date();
    const nextNotes = notes === undefined ? row.notes : notes;
    if (row.status !== "published" || nextNotes !== row.notes) {
      await tx
        .update(releaseVersion)
        .set({ status: "published", publishedAt, notes: nextNotes, updatedAt: new Date() })
        .where(eq(releaseVersion.id, row.id));
    }
    return { version, status: "published", publishedAt: publishedAt.toISOString() };
  });
}

export async function yankRelease(channel: string, version: string): Promise<{ version: string; status: "yanked" }> {
  const [row] = await db
    .select({ id: releaseVersion.id, status: releaseVersion.status })
    .from(releaseVersion)
    .innerJoin(releaseChannel, eq(releaseVersion.channelId, releaseChannel.id))
    .where(and(eq(releaseChannel.slug, channel), eq(releaseVersion.version, version)))
    .limit(1);
  if (!row) throw new ReleaseError("That version was not found.", 404);
  if (row.status === "draft") {
    throw new ReleaseError("Publish this version before withdrawing it.", 409);
  }
  if (row.status !== "yanked") {
    await db
      .update(releaseVersion)
      .set({ status: "yanked", updatedAt: new Date() })
      .where(eq(releaseVersion.id, row.id));
  }
  return { version, status: "yanked" };
}

export async function getPublishedManifest(
  channel: string,
  platform: ReleasePlatform | null,
): Promise<PublishedManifest | null> {
  const versions = await db
    .select({
      id: releaseVersion.id,
      version: releaseVersion.version,
      notes: releaseVersion.notes,
      publishedAt: releaseVersion.publishedAt,
    })
    .from(releaseVersion)
    .innerJoin(releaseChannel, eq(releaseVersion.channelId, releaseChannel.id))
    .where(and(eq(releaseChannel.slug, channel), eq(releaseVersion.status, "published")));
  const latest = versions
    .filter((row) => row.publishedAt)
    .sort((left, right) => compareSemver(right.version, left.version))[0];
  if (!latest?.publishedAt) return null;

  const files = await db
    .select()
    .from(releaseArtifact)
    .where(eq(releaseArtifact.versionId, latest.id));
  const matched = platform
    ? files.filter((file) => file.platform === platform || file.platform === "any")
    : files;
  if (platform && matched.length === 0) {
    throw new ReleaseError("No release is published for that platform.", 404);
  }

  const artifacts = matched
    .map((file) => ({
      name: file.fileName,
      platform: file.platform as ReleasePlatform,
      size: Number(file.sizeBytes),
      sha256: file.sha256,
      path: publicReleaseFilePath(channel, latest.version, file.fileName),
    }))
    .sort((left, right) => left.name.localeCompare(right.name));

  return {
    channel,
    version: latest.version,
    publishedAt: latest.publishedAt.toISOString(),
    notes: latest.notes,
    fingerprint: releaseFingerprint(latest.notes, artifacts.map((file) => file.sha256)),
    artifacts,
  };
}

export async function getPublishedDownload(
  channel: string,
  version: string,
  fileName: string,
): Promise<{ objectKey: string; contentType: string; sizeBytes: number; sha256: string; fileName: string } | null> {
  const [row] = await db
    .select({
      objectKey: releaseArtifact.objectKey,
      contentType: releaseArtifact.contentType,
      sizeBytes: releaseArtifact.sizeBytes,
      sha256: releaseArtifact.sha256,
      fileName: releaseArtifact.fileName,
    })
    .from(releaseArtifact)
    .innerJoin(releaseVersion, eq(releaseArtifact.versionId, releaseVersion.id))
    .innerJoin(releaseChannel, eq(releaseVersion.channelId, releaseChannel.id))
    .where(
      and(
        eq(releaseChannel.slug, channel),
        eq(releaseVersion.version, version),
        eq(releaseVersion.status, "published"),
        eq(releaseArtifact.fileName, fileName),
      ),
    )
    .limit(1);
  if (!row) return null;
  return {
    objectKey: row.objectKey,
    contentType: row.contentType,
    sizeBytes: Number(row.sizeBytes),
    sha256: row.sha256,
    fileName: row.fileName,
  };
}
