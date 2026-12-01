import { copyFileSync, readFileSync } from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, loadEnv, type Plugin, type ProxyOptions } from "vite";
import { BRAND, LEGAL_ENTITY, organizationJsonLd, websiteJsonLd } from "./src/lib/brand.ts";
import { PUBLIC_ROUTES, routeHtmlFile } from "./src/lib/public-routes.ts";

const escapeAttr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Fills the %BRAND_*% placeholders and the brand JSON-LD in index.html from src/lib/brand.ts. */
function brandHtml(): Plugin {
  const values: Record<string, string> = {
    BRAND_NAME: BRAND.name,
    BRAND_LEGAL_NAME: LEGAL_ENTITY.name,
    BRAND_META_TITLE: BRAND.metaTitle,
    BRAND_META_DESCRIPTION: BRAND.metaDescription,
    BRAND_AUDIENCE: BRAND.audience,
    BRAND_ORIGIN: BRAND.origin,
    BRAND_LOGO: BRAND.logo,
    BRAND_THEME_COLOR: BRAND.themeColor,
    BRAND_X_HANDLE: BRAND.social.xHandle,
    BRAND_SALES_EMAIL: BRAND.contact.salesEmail,
    BRAND_PHONE_DISPLAY: BRAND.contact.phoneDisplay,
  };
  const jsonLd = [organizationJsonLd(), websiteJsonLd()]
    .map((item) => `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, "\\u003c")}</script>`)
    .join("\n    ");
  return {
    name: "nisc-brand-html",
    transformIndexHtml: {
      order: "pre",
      handler: (html) =>
        html
          .replace(/%(BRAND_[A-Z_]+)%/g, (match, key: string) => (key in values ? escapeAttr(values[key]) : match))
          .replace("<!--brand:jsonld-->", jsonLd),
    },
  };
}

/**
 * Production 404s on Vercel: vercel.json rewrites only the public routes (each to its
 * prerendered file, see scripts/prerender.ts), and Vercel serves
 * dist/404.html with status 404 for everything else. Fails the build if vercel.json has
 * drifted from src/lib/public-routes.ts (fix with `bun scripts/vercel-routes.ts`).
 */
function notFoundPage(): Plugin {
  return {
    name: "nisc-404-page",
    apply: (_config, env) => env.command === "build" && !env.isSsrBuild,
    buildStart() {
      const vercel = JSON.parse(readFileSync(path.resolve(__dirname, "vercel.json"), "utf8")) as {
        rewrites?: { source: string; destination: string }[];
      };
      const rewritten = new Set(
        (vercel.rewrites ?? []).filter((r) => r.destination === routeHtmlFile(r.source)).map((r) => r.source),
      );
      const missing = PUBLIC_ROUTES.filter((r) => !rewritten.has(r));
      const extra = [...rewritten].filter((r) => !PUBLIC_ROUTES.includes(r));
      if (missing.length || extra.length) {
        this.error(
          `vercel.json is out of date (missing: ${missing.join(", ") || "none"}; extra: ${extra.join(", ") || "none"}). Run: bun scripts/vercel-routes.ts`,
        );
      }
    },
    closeBundle() {
      const dist = path.resolve(__dirname, "dist");
      copyFileSync(path.join(dist, "index.html"), path.join(dist, "404.html"));
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = (env.VITE_NPANEL_SERVER_URL ?? "https://npanel-server.nisccloud.com").replace(
    /\/+$/,
    "",
  );
  // Dev-only: send storefront location/FX/USD-availability calls to a local API, optionally as a given country.
  const localLocationApi = env.DEV_LOCATION_API_URL?.replace(/\/+$/, "");
  const simulatedCountry = env.DEV_SIMULATE_COUNTRY?.trim().toUpperCase();
  const locationProxy: Record<string, ProxyOptions> = localLocationApi
    ? {
        "^/api/trpc/storefront\\.(location\\.|payment\\.getPaystackAvailability)": {
          target: localLocationApi,
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              if (simulatedCountry) proxyReq.setHeader("cf-ipcountry", simulatedCountry);
            });
          },
        },
      }
    : {};

  return {
    server: {
      host: "0.0.0.0",
      // The dashboard owns 5175. Do not move this server onto the next port.
      port: 5174,
      strictPort: true,
      allowedHosts: true,
      hmr: {
        overlay: false,
      },
      // Production builds rewrite these folders; watching them crashes the dev server on Windows (EBUSY).
      watch: {
        ignored: ["**/dist/**", "**/dist-ssr/**"],
      },
      proxy: {
        ...locationProxy,
        // Address the upstream virtual host; preserve the browser origin below.
        // x-forwarded-host retains the local origin for backend session handling.
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          timeout: 1_800_000,
          proxyTimeout: 1_800_000,
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq, req) => {
              const host = req.headers.host;
              if (host) proxyReq.setHeader("x-forwarded-host", host);
              // Browser-facing scheme (local Vite is HTTP). Do not inherit
              // upstream HTTPS or Secure cookies get dropped on localhost.
              const local =
                typeof host === "string" &&
                (host.startsWith("localhost") ||
                  host.startsWith("127.0.0.1") ||
                  host.startsWith("[::1]"));
              proxyReq.setHeader("x-forwarded-proto", local ? "http" : "https");
            });
          },
        },
      },
    },
    plugins: [brandHtml(), react(), tailwindcss(), notFoundPage()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
      ],
    },
    build: {
      chunkSizeWarningLimit: 1000,
    },
  };
});
