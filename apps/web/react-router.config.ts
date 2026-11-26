import type { Config } from "@react-router/dev/config";
import { join } from "node:path";
import { sentryOnBuildEnd } from "@sentry/react-router";
import { removeSourceMaps } from "./scripts/remove-source-maps";

export default {
  ssr: false,
  appDirectory: "src",
  future: {
    v8_middleware: true,
  },
  buildEnd: async ({ viteConfig, reactRouterConfig, buildManifest }) => {
    await sentryOnBuildEnd({ viteConfig, reactRouterConfig, buildManifest });
    // Sentry has uploaded the maps by now (when a token is set). Whatever is left must not be
    // published: the web server and the CDN serve every file in this folder.
    const removed = removeSourceMaps(join(reactRouterConfig.buildDirectory, "client"));
    if (removed > 0) console.log(`[build] removed ${removed} source map file(s) from the published output`);
  },
} satisfies Config;
