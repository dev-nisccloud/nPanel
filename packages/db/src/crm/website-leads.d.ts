import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import type { PgTransaction } from "drizzle-orm/pg-core";
import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres";
import * as schema from "../schema";
import { type CrmPipelineSettings } from "../schema/crm";
/** Former name of the general pipeline. Existing databases still use it until first run. */
export declare const WEBSITE_LEADS_PIPELINE_NAME = "Website Leads";
type StageDefinition = {
    name: string;
    probability: number;
    color: string;
};
export declare const SERVICE_PIPELINE_KEYS: readonly ["general", "websites", "software", "managed", "hosting", "email", "enterprise"];
export type ServicePipelineKey = (typeof SERVICE_PIPELINE_KEYS)[number];
export declare const SERVICE_PIPELINES: Record<ServicePipelineKey, {
    name: string;
    description: string;
    stages: StageDefinition[];
}>;
type Schema = typeof schema;
type Database = NodePgDatabase<Schema>;
type Transaction = PgTransaction<NodePgQueryResultHKT, Schema, ExtractTablesWithRelations<Schema>>;
export type ServicePipeline = {
    pipelineId: string;
    stageId: string;
    probability: number;
    settings: CrmPipelineSettings;
    created: boolean;
};
/** Kept for the existing script; the general pipeline is the old "Website Leads". */
export type WebsiteLeadsPipeline = ServicePipeline;
/**
 * Find or create the pipeline for one Nisc service, with its stages, and return its first stage.
 * Stages are seeded only when the pipeline has none, so stages staff rename or remove stay that way.
 */
export declare function ensureServicePipeline(database: Database | Transaction, key: ServicePipelineKey, createdById: string): Promise<ServicePipeline>;
export declare function ensureWebsiteLeadsPipeline(database: Database | Transaction, createdById: string): Promise<WebsiteLeadsPipeline>;
export {};
