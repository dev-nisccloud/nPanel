import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import type { PgTransaction } from "drizzle-orm/pg-core";
import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres";

import * as schema from "../schema";
import { crmPipeline, crmPipelineStage, type CrmPipelineSettings } from "../schema/crm";

/** Former name of the general pipeline. Existing databases still use it until first run. */
export const WEBSITE_LEADS_PIPELINE_NAME = "Website Leads";

type StageDefinition = { name: string; probability: number; color: string };

const NEW: StageDefinition = { name: "New", probability: 10, color: "#6B7280" };
const CONTACTED: StageDefinition = { name: "Contacted", probability: 20, color: "#3B82F6" };
const DISCOVERY: StageDefinition = { name: "Discovery call", probability: 35, color: "#0EA5E9" };
const QUOTATION: StageDefinition = { name: "Quotation sent", probability: 55, color: "#8B5CF6" };
const INVOICE: StageDefinition = { name: "Invoice sent", probability: 70, color: "#F59E0B" };
const DEPOSIT: StageDefinition = { name: "Deposit paid", probability: 90, color: "#14B8A6" };
const NEGOTIATION: StageDefinition = { name: "Negotiation", probability: 70, color: "#F59E0B" };
const WON: StageDefinition = { name: "Won", probability: 100, color: "#10B981" };
const LOST: StageDefinition = { name: "Lost", probability: 0, color: "#EF4444" };

export const SERVICE_PIPELINE_KEYS = [
  "general",
  "websites",
  "software",
  "managed",
  "hosting",
  "email",
  "enterprise",
] as const;
export type ServicePipelineKey = (typeof SERVICE_PIPELINE_KEYS)[number];

export const SERVICE_PIPELINES: Record<
  ServicePipelineKey,
  { name: string; description: string; stages: StageDefinition[] }
> = {
  general: {
    name: "General enquiries",
    description: "Website enquiries that do not name one service. Sort them into a service pipeline.",
    stages: [
      NEW,
      CONTACTED,
      { name: "Qualified", probability: 50, color: "#F59E0B" },
      { name: "Proposal", probability: 75, color: "#8B5CF6" },
      { name: "Closed Won", probability: 100, color: "#10B981" },
      { name: "Closed Lost", probability: 0, color: "#EF4444" },
    ],
  },
  websites: {
    name: "Websites and branding",
    description: "Websites, online stores and brand design projects.",
    stages: [NEW, CONTACTED, DISCOVERY, QUOTATION, INVOICE, DEPOSIT, WON, LOST],
  },
  software: {
    name: "Custom software",
    description: "Custom software, apps and systems.",
    stages: [NEW, CONTACTED, DISCOVERY, QUOTATION, INVOICE, DEPOSIT, WON, LOST],
  },
  managed: {
    name: "Managed services",
    description: "SEO, social media, Outreach and marketing automation.",
    stages: [NEW, CONTACTED, DISCOVERY, QUOTATION, WON, LOST],
  },
  hosting: {
    name: "Hosting and domains",
    description: "Web hosting, servers, domains and licences.",
    stages: [NEW, CONTACTED, WON, LOST],
  },
  email: {
    name: "Business email",
    description: "Business email plans and migrations.",
    stages: [NEW, CONTACTED, WON, LOST],
  },
  enterprise: {
    name: "Enterprise",
    description: "Enterprise and quoted multi-service work.",
    stages: [NEW, CONTACTED, DISCOVERY, QUOTATION, NEGOTIATION, WON, LOST],
  },
};

type Schema = typeof schema;
type Database = NodePgDatabase<Schema>;
type Transaction = PgTransaction<
  NodePgQueryResultHKT,
  Schema,
  ExtractTablesWithRelations<Schema>
>;

export type ServicePipeline = {
  pipelineId: string;
  stageId: string;
  probability: number;
  settings: CrmPipelineSettings;
  created: boolean;
};

/** Kept for the existing script; the general pipeline is the old "Website Leads". */
export type WebsiteLeadsPipeline = ServicePipeline;

async function findPipeline(database: Database | Transaction, key: ServicePipelineKey) {
  const [byKey] = await database
    .select({ id: crmPipeline.id, settings: crmPipeline.settings })
    .from(crmPipeline)
    .where(sql`${crmPipeline.settings}->>'key' = ${key}`)
    .limit(1);
  if (byKey) return byKey;

  const names = [SERVICE_PIPELINES[key].name.toLowerCase()];
  if (key === "general") names.push(WEBSITE_LEADS_PIPELINE_NAME.toLowerCase());
  const [byName] = await database
    .select({ id: crmPipeline.id, settings: crmPipeline.settings })
    .from(crmPipeline)
    .where(sql`lower(${crmPipeline.name}) in (${sql.join(names.map((n) => sql`${n}`), sql`, `)})`)
    .limit(1);
  return byName ?? null;
}

/**
 * Find or create the pipeline for one Nisc service, with its stages, and return its first stage.
 * Stages are seeded only when the pipeline has none, so stages staff rename or remove stay that way.
 */
export async function ensureServicePipeline(
  database: Database | Transaction,
  key: ServicePipelineKey,
  createdById: string,
): Promise<ServicePipeline> {
  const definition = SERVICE_PIPELINES[key];
  const existing = await findPipeline(database, key);

  let pipelineId = existing?.id;
  let settings: CrmPipelineSettings = existing?.settings ?? {};
  let created = false;

  if (!pipelineId) {
    pipelineId = randomUUID();
    created = true;
    settings = { key };
    if (key === "general") {
      await database
        .update(crmPipeline)
        .set({ isDefault: false, updatedAt: new Date() })
        .where(eq(crmPipeline.isDefault, true));
    }
    await database.insert(crmPipeline).values({
      id: pipelineId,
      name: definition.name,
      description: definition.description,
      isDefault: key === "general",
      isActive: true,
      displayOrder: SERVICE_PIPELINE_KEYS.indexOf(key),
      settings,
      createdById,
    });
  } else if (settings.key !== key) {
    settings = { ...settings, key };
    await database
      .update(crmPipeline)
      .set({
        settings,
        ...(key === "general" ? { name: definition.name, description: definition.description } : {}),
        updatedAt: new Date(),
      })
      .where(eq(crmPipeline.id, pipelineId));
  }

  const stages = await database
    .select({
      id: crmPipelineStage.id,
      name: crmPipelineStage.name,
      probability: crmPipelineStage.probability,
      displayOrder: crmPipelineStage.displayOrder,
    })
    .from(crmPipelineStage)
    .where(eq(crmPipelineStage.pipelineId, pipelineId));

  if (created || stages.length === 0) {
    for (let index = 0; index < definition.stages.length; index++) {
      const stage = definition.stages[index];
      if (!stage) continue;
      const id = randomUUID();
      stages.push({ id, name: stage.name, probability: stage.probability, displayOrder: index });
      await database.insert(crmPipelineStage).values({
        id,
        pipelineId,
        name: stage.name,
        description: stage.name,
        probability: stage.probability,
        displayOrder: index,
        color: stage.color,
        isActive: true,
      });
    }
  }

  const entry =
    stages.find((stage) => stage.name.toLowerCase() === "new") ??
    [...stages].sort((a, b) => a.displayOrder - b.displayOrder)[0];

  if (!entry) {
    throw new Error(`${definition.name} pipeline has no stages.`);
  }

  return {
    pipelineId,
    stageId: entry.id,
    probability: entry.probability,
    settings,
    created,
  };
}

export async function ensureWebsiteLeadsPipeline(
  database: Database | Transaction,
  createdById: string,
): Promise<WebsiteLeadsPipeline> {
  return ensureServicePipeline(database, "general", createdById);
}
