import { randomUUID } from "node:crypto";

import { deleteObject, ObjectStorageLimitError, openObjectStream, putHashedObjectStream } from "@npanel/api/lib/object-storage/client";
import { isObjectStorageConfigured, ObjectStorageNotConfiguredError } from "@npanel/api/lib/object-storage/config";
import {
  assertDeployAllowed,
  assertReleaseCheckAllowed,
  assertReleaseDownloadAllowed,
  noteDeployKeyRejected,
} from "@npanel/api/lib/releases/access";
import {
  RELEASE_MAX_BYTES,
  ReleaseError,
  buildReleaseObjectKey,
  deployKeyMatches,
  etagMatches,
  parseArtifactFileName,
  parseChannelName,
  parseChannelSlug,
  parseContentType,
  parsePlatform,
  parseReleaseNotes,
  parseSemver,
  parseSha256,
  readDeployKey,
  releaseEtag,
  sha256Matches,
} from "@npanel/api/lib/releases/rules";
import {
  assertVersionAcceptsUpload,
  getPublishedDownload,
  getPublishedManifest,
  publishRelease,
  recordDraftArtifact,
  yankRelease,
} from "@npanel/api/lib/releases/store";
import { env } from "@npanel/env/server";
import type { Context } from "hono";

import { readClientIpFromHeaders } from "../request-client-ip";

function sendReleaseError(c: Context, error: unknown): Response {
  if (error instanceof ReleaseError) {
    if (error.retryAfterSec) c.header("Retry-After", String(error.retryAfterSec));
    c.header("Cache-Control", "no-store");
    return c.json({ message: error.message }, error.status);
  }
  if (error instanceof ObjectStorageLimitError) {
    c.header("Cache-Control", "no-store");
    return c.json({ message: error.message }, /too large/i.test(error.message) ? 413 : 400);
  }
  if (error instanceof ObjectStorageNotConfiguredError) {
    return c.json({ message: "File storage is not configured." }, 503);
  }
  console.error("[releases]", error instanceof Error ? error.message : "release failed");
  return c.json({ message: "The release could not be saved." }, 502);
}

async function authorizeDeploy(c: Context): Promise<Response | null> {
  const expected = env.ARTIFACT_DEPLOY_KEY;
  if (!expected) return c.json({ message: "Artifact deploys are not configured." }, 503);
  const provided = readDeployKey(c.req.header("authorization"));
  if (!provided || !deployKeyMatches(provided, expected)) {
    try {
      await noteDeployKeyRejected(readClientIpFromHeaders(c.req.raw.headers));
    } catch (error) {
      return sendReleaseError(c, error);
    }
    c.header("Cache-Control", "no-store");
    return c.json({ message: "This deploy key was not accepted." }, 401);
  }
  return null;
}

function readChannelVersion(c: Context): { channel: string; version: string } | Response {
  const channel = parseChannelSlug(c.req.param("channel"));
  const version = parseSemver(c.req.param("version"));
  if (!channel) return c.json({ message: "That app name is not valid." }, 400);
  if (!version) return c.json({ message: "That version is not valid. Use a number like 1.0.0." }, 400);
  return { channel, version };
}

/** One public call. Send the previous ETag to get 304 when the version has not changed. */
export async function handleReleaseLatest(c: Context) {
  try {
    await assertReleaseCheckAllowed(readClientIpFromHeaders(c.req.raw.headers));
    const channel = parseChannelSlug(c.req.param("channel"));
    if (!channel) return c.json({ message: "That app name is not valid." }, 400);
    const platformQuery = c.req.query("platform")?.trim();
    const platform = platformQuery ? parsePlatform(platformQuery) : null;
    if (platformQuery && !platform) return c.json({ message: "Use win, mac, linux, or any." }, 400);

    const manifest = await getPublishedManifest(channel, platformQuery ? platform : null);
    if (!manifest) {
      c.header("Cache-Control", "no-store");
      return c.json({ message: "No release is published for this app." }, 404);
    }

    const etag = releaseEtag(channel, manifest.version, platformQuery ? platform : null, manifest.fingerprint);
    c.header("ETag", etag);
    c.header("Cache-Control", "public, max-age=60");
    if (etagMatches(c.req.header("if-none-match"), etag)) return c.body(null, 304);
    if (c.req.method === "HEAD") return c.body(null, 200);
    return c.json({
      channel: manifest.channel,
      version: manifest.version,
      publishedAt: manifest.publishedAt,
      notes: manifest.notes,
      artifacts: manifest.artifacts,
    });
  } catch (error) {
    return sendReleaseError(c, error);
  }
}

export async function handleReleaseDownload(c: Context) {
  try {
    await assertReleaseDownloadAllowed(readClientIpFromHeaders(c.req.raw.headers));
    const channel = parseChannelSlug(c.req.param("channel"));
    const version = parseSemver(c.req.param("version"));
    const fileName = parseArtifactFileName(c.req.param("fileName"));
    if (!channel || !version || !fileName) {
      return c.json({ message: "That file was not found." }, 404);
    }
    const row = await getPublishedDownload(channel, version, fileName);
    if (!row) return c.json({ message: "That file was not found." }, 404);
    if (!isObjectStorageConfigured()) return c.json({ message: "File storage is not configured." }, 503);

    const etag = `"${row.sha256}"`;
    const headers = new Headers({
      "Content-Type": row.contentType,
      "Content-Length": String(row.sizeBytes),
      "Content-Disposition": `attachment; filename="${row.fileName}"`,
      "Cache-Control": "public, max-age=86400, immutable",
      ETag: etag,
      "X-Artifact-Sha256": row.sha256,
    });
    if (etagMatches(c.req.header("if-none-match"), etag)) {
      return new Response(null, { status: 304, headers });
    }
    const opened = await openObjectStream(row.objectKey);
    if (!opened) return c.json({ message: "That file was not found." }, 404);
    return new Response(opened.stream, { status: 200, headers });
  } catch (error) {
    return sendReleaseError(c, error);
  }
}

/** Stores a draft file. It stays hidden until publish. */
export async function handleReleaseUpload(c: Context) {
  const denied = await authorizeDeploy(c);
  if (denied) return denied;

  let objectKey: string | null = null;
  try {
    await assertDeployAllowed();
    if (!isObjectStorageConfigured()) return c.json({ message: "File storage is not configured." }, 503);

    const target = readChannelVersion(c);
    if (target instanceof Response) return target;
    const fileName = parseArtifactFileName(c.req.header("x-artifact-name") ?? undefined);
    if (!fileName) return c.json({ message: "Name the file in X-Artifact-Name." }, 400);
    const platformHeader = c.req.header("x-artifact-platform");
    const platform = parsePlatform(platformHeader);
    if (!platform) return c.json({ message: "Use win, mac, linux, or any for the platform." }, 400);
    const notes = parseReleaseNotes(c.req.header("x-release-notes"), 500);
    if (!notes.ok) return c.json({ message: "Release notes are too long." }, 400);
    const channelName = parseChannelName(c.req.header("x-channel-name"), target.channel);
    if (!channelName) return c.json({ message: "That app name is too long." }, 400);
    const expectedHeader = c.req.header("x-artifact-sha256");
    const expectedSha = expectedHeader ? parseSha256(expectedHeader) : null;
    if (expectedHeader && !expectedSha) {
      return c.json({ message: "X-Artifact-Sha256 must be 64 hex characters." }, 400);
    }

    const contentLength = Number(c.req.header("content-length"));
    if (!Number.isSafeInteger(contentLength) || contentLength <= 0) {
      return c.json({ message: "Send the file with a Content-Length." }, 400);
    }
    if (contentLength > RELEASE_MAX_BYTES) return c.json({ message: "This file is too large." }, 413);
    const body = c.req.raw.body;
    if (!body) return c.json({ message: "This file could not be read." }, 400);

    await assertVersionAcceptsUpload(target.channel, target.version);
    objectKey = buildReleaseObjectKey(target.channel, target.version, fileName, randomUUID());
    const stored = await putHashedObjectStream({
      key: objectKey,
      body,
      contentType: parseContentType(c.req.header("content-type")),
      contentLength,
      maxBytes: RELEASE_MAX_BYTES,
    });
    if (expectedSha && !sha256Matches(expectedSha, stored.sha256)) {
      await deleteObject(objectKey).catch(() => undefined);
      objectKey = null;
      return c.json({ message: "The file hash does not match." }, 400);
    }

    const saved = await recordDraftArtifact({
      channel: target.channel,
      channelName,
      version: target.version,
      notes: notes.notes,
      fileName,
      platform,
      contentType: parseContentType(c.req.header("content-type")),
      sizeBytes: stored.size,
      sha256: stored.sha256,
      objectKey,
    });
    const uploadedKey = objectKey;
    objectKey = null;
    if (saved.replacedObjectKey && saved.replacedObjectKey !== uploadedKey) {
      await deleteObject(saved.replacedObjectKey).catch((error) => {
        console.error("[releases] previous file was not removed", error instanceof Error ? error.message : "delete failed");
      });
    }

    return c.json({
      channel: target.channel,
      version: target.version,
      status: "draft",
      artifact: {
        name: fileName,
        platform,
        size: stored.size,
        sha256: stored.sha256,
      },
    });
  } catch (error) {
    if (objectKey) await deleteObject(objectKey).catch(() => undefined);
    return sendReleaseError(c, error);
  }
}

export async function handleReleasePublish(c: Context) {
  const denied = await authorizeDeploy(c);
  if (denied) return denied;
  try {
    await assertDeployAllowed();
    const target = readChannelVersion(c);
    if (target instanceof Response) return target;

    let notes: string | null | undefined;
    const raw = await c.req.text();
    if (raw.trim()) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return c.json({ message: "The publish body must be JSON." }, 400);
      }
      if (parsed && typeof parsed === "object" && "notes" in parsed) {
        const value = (parsed as { notes: unknown }).notes;
        if (value != null && typeof value !== "string") {
          return c.json({ message: "Release notes must be text." }, 400);
        }
        const parsedNotes = parseReleaseNotes(value ?? "", 4000);
        if (!parsedNotes.ok) return c.json({ message: "Release notes are too long." }, 400);
        notes = parsedNotes.notes;
      }
    }

    const published = await publishRelease(target.channel, target.version, notes);
    return c.json({ channel: target.channel, ...published });
  } catch (error) {
    return sendReleaseError(c, error);
  }
}

export async function handleReleaseYank(c: Context) {
  const denied = await authorizeDeploy(c);
  if (denied) return denied;
  try {
    await assertDeployAllowed();
    const target = readChannelVersion(c);
    if (target instanceof Response) return target;
    const yanked = await yankRelease(target.channel, target.version);
    return c.json({ channel: target.channel, ...yanked });
  } catch (error) {
    return sendReleaseError(c, error);
  }
}
