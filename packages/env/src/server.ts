import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  clientPrefix: "PUBLIC_",
  client: {},
  server: {
    DATABASE_URL: z.string().min(1),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    CORS_ORIGIN: z.url(),
    /**
     * Comma-separated marketing / storefront origins (www, Vercel, etc.).
     * Distinct from CORS_ORIGIN (nPanel web app).
     */
    LANDING_PAGE_ORIGINS: z.string().min(1).optional(),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    GOOGLE_CLIENT_ID: z.string().min(1),
    GOOGLE_CLIENT_SECRET: z.string().min(1),
    DIGITAX_API_URL: z.string().url().default("https://api.digitax.tech/ke/v2"),
    /** Required only when DigiTax / eTIMS routes are used */
    DIGITAX_API_KEY: z.string().min(1).optional(),
    /**
     * BioTime Cloud attendance. Optional at boot.
     * Base URL is the company host, e.g. https://company.biotimecloud.com
     */
    BIOTIME_BASE_URL: z.string().url().optional(),
    BIOTIME_EMAIL: z.string().min(1).optional(),
    BIOTIME_PASSWORD: z.string().min(1).optional(),
    BIOTIME_COMPANY: z.string().min(1).optional(),
    QSTASH_ZEEPO_CANVAS_WORKER_ENDPOINT: z.string().url(),
    /** Optional until Replicate webhooks are configured for this environment */
    REPLICATE_ZEEPO_CANVAS_WEBHOOK_URL: z.string().url().optional(),
    /** Zeepo AI Agent (chat) - optional until configured */
    QSTASH_ZEEPO_AGENT_WORKER_ENDPOINT: z.string().url().optional(),
    REPLICATE_ZEEPO_AGENT_WEBHOOK_URL: z.string().url().optional(),
    /** Zeepo AI Agent: optional Replicate text model id from `MODELS` (category text) for chat orchestration */
    ZEEPO_AGENT_CHAT_MODEL_ID: z.string().min(1).optional(),
    /** Brave Search LLM Context API key - enables web_search tool in Zeepo Agent */
    BRAVE_SEARCH_API_KEY: z.string().min(1).optional(),
    /**
     * DataForSEO API Access credentials (Dashboard → API Access).
     * Basic Auth: API login (email) + auto-generated API password  not a single API key.
     * Optional at boot so containers build/start without SEO Suite configured.
     */
    DATAFORSEO_LOGIN: z.string().min(1).optional(),
    DATAFORSEO_PASSWORD: z.string().min(1).optional(),
    /** Public worker URLs for SEO Suite QStash jobs (optional; inline fallback when unset) */
    QSTASH_SEO_SUITE_RANK_WORKER_ENDPOINT: z.string().url().optional(),
    QSTASH_SEO_SUITE_AUDIT_WORKER_ENDPOINT: z.string().url().optional(),
    /** Nisc Email Builder (neb) - standalone AI HTML builder */
    QSTASH_NISC_EMAIL_BUILDER_WORKER_ENDPOINT: z.string().url().optional(),
    /** Email Builder AI generation worker. Optional until that queue is configured. */
    QSTASH_EMAIL_BUILDER_AI_WORKER_ENDPOINT: z.string().url().optional(),
    QSTASH_META_ADS_ANALYSIS_WORKER_ENDPOINT: z.string().url().optional(),
    REPLICATE_META_ADS_ANALYSIS_WEBHOOK_URL: z.string().url().optional(),
    /** Email Builder AI image webhook. Optional until that worker is configured. */
    REPLICATE_EMAIL_BUILDER_AI_WEBHOOK_URL: z.string().url().optional(),
    REPLICATE_API_TOKEN: z.string().min(1),
    /** MinIO / S3-compatible object storage (optional until UploadThing migration) */
    S3_ENDPOINT: z.string().url().optional(),
    S3_ACCESS_KEY: z.string().min(1).optional(),
    S3_SECRET_KEY: z.string().min(1).optional(),
    S3_BUCKET: z.string().min(1).optional(),
    S3_REGION: z.string().min(1).default("us-east-1"),
    /** Public base URL for object reads, e.g. https://storage.nisccloud.com/npanel-uploads */
    S3_PUBLIC_BASE_URL: z.string().url().optional(),
    /** Customer object storage on objects.nisccloud.com. Separate from S3_* application media. */
    NISC_STORAGE_ENDPOINT: z.string().url().optional(),
    NISC_STORAGE_REGION: z.string().min(1).optional(),
    NISC_STORAGE_ACCESS_KEY: z.string().min(1).optional(),
    NISC_STORAGE_SECRET_KEY: z.string().min(1).optional(),
    NISC_STORAGE_CLUSTER_ID: z.string().min(1).optional(),
    NISC_STORAGE_COMMERCIAL_CAPACITY_BYTES: z.string().regex(/^\d+$/).optional(),
    /**
     * Deploy key for app release files, such as an email client build.
     * Upload and publish send Authorization: Bearer this value.
     * Reading a published version does not use the key. Optional until a release is deployed.
     */
    ARTIFACT_DEPLOY_KEY: z.string().min(32).optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
