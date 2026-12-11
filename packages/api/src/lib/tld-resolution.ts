import { and, eq } from "@npanel/db";
import { db } from "@npanel/db";
import { tldSettings } from "@npanel/db/schema/nameservers";
import { staffOwnedTldSetting } from "./tld-margin";

import { oneRelation } from "@npanel/db/one-relation";
export type ResolvedNameserver = {
  name: string;
  ip?: string;
};

/**
 * Resolves nameservers for any domain by strictly using the global default TLD setting.
 * Per requirements: we only use the one which has the state of default only.
 */
export async function resolveNameserversForDomain(_domain: string): Promise<ResolvedNameserver[]> {
  // Find strictly the default TLD setting, and only one owned by Nisc HQ staff. A customer's own
  // row must never decide the nameservers given to other people's new domains.
  const [defaultRow] = await db
    .select({ id: tldSettings.id })
    .from(tldSettings)
    .where(and(eq(tldSettings.isDefault, true), staffOwnedTldSetting()))
    .limit(1);
  if (!defaultRow) {
    throw new Error(`No active default TLD setting found with nameservers configured.`);
  }

  const setting = await db.query.tldSettings.findFirst({
    where: eq(tldSettings.id, defaultRow.id),
    with: {
      nameserverGroup: {
        with: {
          nameservers: true,
        },
      },
    },
  });

  const nameservers = oneRelation(setting?.nameserverGroup)?.nameservers;

  if (!nameservers || nameservers.length === 0) {
    throw new Error(`No active default TLD setting found with nameservers configured.`);
  }

  return nameservers.map((ns) => ({
    name: ns.name,
    ip: ns.ipv4 ?? undefined,
  }));
}
