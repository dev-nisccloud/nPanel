import { checkRateLimit } from "../rate-limit";
import { getRedisClient } from "../redis";
import {
  RELEASE_CHECK_BURST,
  RELEASE_CHECK_HOURLY,
  RELEASE_DEPLOY_BURST,
  RELEASE_DEPLOY_FAIL_HOURLY,
  RELEASE_DOWNLOAD_HOURLY,
  ReleaseError,
  releaseClientKey,
} from "./rules";

function requireReadLimiter(): void {
  if (!getRedisClient()) {
    throw new ReleaseError("Update checks are paused. Try again shortly.", 503);
  }
}

/** Public version check. One call returns the latest build, so the cap stays low. */
export async function assertReleaseCheckAllowed(ip: string | null): Promise<void> {
  requireReadLimiter();
  const client = releaseClientKey(ip);
  const burst = await checkRateLimit({
    key: `releases:check:burst:${client}`,
    limit: RELEASE_CHECK_BURST.limit,
    windowSec: RELEASE_CHECK_BURST.windowSec,
    failClosed: true,
  });
  if (!burst.allowed) {
    throw new ReleaseError(
      "Too many update checks. One check is enough, so wait a minute and try again.",
      429,
      RELEASE_CHECK_BURST.windowSec,
    );
  }
  const hourly = await checkRateLimit({
    key: `releases:check:hour:${client}`,
    limit: RELEASE_CHECK_HOURLY.limit,
    windowSec: RELEASE_CHECK_HOURLY.windowSec,
    failClosed: true,
  });
  if (!hourly.allowed) {
    throw new ReleaseError(
      "Too many update checks. One check is enough, so wait and try again.",
      429,
      RELEASE_CHECK_HOURLY.windowSec,
    );
  }
}

/** Public file read. A client calls this only when the version check found a new build. */
export async function assertReleaseDownloadAllowed(ip: string | null): Promise<void> {
  requireReadLimiter();
  const client = releaseClientKey(ip);
  const hourly = await checkRateLimit({
    key: `releases:download:${client}`,
    limit: RELEASE_DOWNLOAD_HOURLY.limit,
    windowSec: RELEASE_DOWNLOAD_HOURLY.windowSec,
    failClosed: true,
  });
  if (!hourly.allowed) {
    throw new ReleaseError(
      "Too many downloads. Wait and try again.",
      429,
      RELEASE_DOWNLOAD_HOURLY.windowSec,
    );
  }
}

export async function assertDeployAllowed(): Promise<void> {
  const result = await checkRateLimit({
    key: "releases:deploy",
    limit: RELEASE_DEPLOY_BURST.limit,
    windowSec: RELEASE_DEPLOY_BURST.windowSec,
    failClosed: false,
  });
  if (!result.allowed) {
    throw new ReleaseError("Too many deploys. Wait a minute and try again.", 429, RELEASE_DEPLOY_BURST.windowSec);
  }
}

/** Counts a rejected key. A later call with the real key is not blocked by this counter. */
export async function noteDeployKeyRejected(ip: string | null): Promise<void> {
  const result = await checkRateLimit({
    key: `releases:deploy-fail:${releaseClientKey(ip)}`,
    limit: RELEASE_DEPLOY_FAIL_HOURLY.limit,
    windowSec: RELEASE_DEPLOY_FAIL_HOURLY.windowSec,
    failClosed: false,
  });
  if (!result.allowed) {
    throw new ReleaseError(
      "Too many deploy attempts. Wait and try again.",
      429,
      RELEASE_DEPLOY_FAIL_HOURLY.windowSec,
    );
  }
}
