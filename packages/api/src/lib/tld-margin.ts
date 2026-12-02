/**
 * Shared TLD margin helpers: normalize extension names, extract from domains,
 * apply PERCENTAGE/FIXED + roundOff, and load default + per-extension overrides.
 */

import { and, eq, notExists, notInArray } from "@npanel/db";
import { db } from "@npanel/db";
import { user } from "@npanel/db/schema/auth";
import { tldSettings } from "@npanel/db/schema/nameservers";
import {
	applyMargin,
	extractExtensionFromDomain,
	normalizeTldExtension,
	resolveMarginForExtension,
	NEUTRAL_MARGIN_CONFIG,
	NEUTRAL_MARGIN_MAP,
	type MarginConfig,
	type MarginMap,
} from "./tld-margin-math";

export {
	applyMargin,
	extractExtensionFromDomain,
	normalizeTldExtension,
	resolveMarginForExtension,
	NEUTRAL_MARGIN_CONFIG,
	NEUTRAL_MARGIN_MAP,
};
export type { MarginConfig, MarginMap };

/** Roles that may own the platform's margin and default-nameserver rows. */
export const TLD_SETTING_STAFF_ROLES = ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"] as const;

/**
 * Rows that count for pricing and for default nameservers.
 *
 * Customers can own TLD setting rows of their own (for example a nameserver preference), but a
 * customer's row must never change prices or the nameservers given to other people's domains.
 * A row counts unless its owner exists and is not staff, so rows whose owner was deleted keep
 * working and no price changes silently.
 */
export function staffOwnedTldSetting() {
	return notExists(
		db
			.select({ one: user.id })
			.from(user)
			.where(
				and(
					eq(user.id, tldSettings.userId),
					notInArray(user.role, [...TLD_SETTING_STAFF_ROLES]),
				),
			),
	);
}


function toMarginConfig(row: {
	id: string;
	name: string;
	marginType: string | null;
	percentageMargin: string | null;
	fixedMargin: string | null;
	roundOff: string | null;
	isDefault: boolean;
}): MarginConfig {
	return {
		id: row.id,
		name: row.name,
		marginType: row.marginType,
		percentageMargin: row.percentageMargin,
		fixedMargin: row.fixedMargin,
		roundOff: row.roundOff,
		isDefault: row.isDefault,
	};
}

/** Load platform default + all non-default rows keyed by normalized name. */
export async function loadMarginMap(): Promise<MarginMap> {
	const rows = await db
		.select({
			id: tldSettings.id,
			name: tldSettings.name,
			marginType: tldSettings.marginType,
			percentageMargin: tldSettings.percentageMargin,
			fixedMargin: tldSettings.fixedMargin,
			roundOff: tldSettings.roundOff,
			isDefault: tldSettings.isDefault,
		})
		.from(tldSettings)
		.where(staffOwnedTldSetting());

	let defaultConfig: MarginConfig | null = null;
	const overrides: Record<string, MarginConfig> = {};

	for (const row of rows) {
		const config = toMarginConfig(row);
		if (row.isDefault) {
			if (!defaultConfig) defaultConfig = config;
			continue;
		}
		const key = normalizeTldExtension(row.name);
		if (!key) continue;
		// Prefer first seen; rows are unordered  last write wins via upsert updating in place
		overrides[key] = config;
	}

	return { default: defaultConfig, overrides };
}

export async function findOverrideByExtension(
	extension: string,
): Promise<MarginConfig | null> {
	const key = normalizeTldExtension(extension);
	if (!key) return null;

	const [row] = await db
		.select({
			id: tldSettings.id,
			name: tldSettings.name,
			marginType: tldSettings.marginType,
			percentageMargin: tldSettings.percentageMargin,
			fixedMargin: tldSettings.fixedMargin,
			roundOff: tldSettings.roundOff,
			isDefault: tldSettings.isDefault,
		})
		.from(tldSettings)
		.where(
			and(
				eq(tldSettings.isDefault, false),
				eq(tldSettings.name, key),
				staffOwnedTldSetting(),
			),
		)
		.limit(1);

	return row ? toMarginConfig(row) : null;
}

export async function findDefaultMargin(): Promise<MarginConfig | null> {
	const [row] = await db
		.select({
			id: tldSettings.id,
			name: tldSettings.name,
			marginType: tldSettings.marginType,
			percentageMargin: tldSettings.percentageMargin,
			fixedMargin: tldSettings.fixedMargin,
			roundOff: tldSettings.roundOff,
			isDefault: tldSettings.isDefault,
		})
		.from(tldSettings)
		.where(and(eq(tldSettings.isDefault, true), staffOwnedTldSetting()))
		.limit(1);

	return row ? toMarginConfig(row) : null;
}
