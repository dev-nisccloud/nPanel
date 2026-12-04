/**
 * Fast "already in use" signal from public DNS.
 *
 * A name with nameservers or an address record is treated as taken for search UI.
 * An empty DNS answer does NOT mean the name is free — the registrar still has to confirm.
 * That is the Hostinger-style split: DNS rules out the obvious taken names in milliseconds;
 * only the rest wait on OpenProvider or KeNIC.
 */

import { Resolver } from "node:dns/promises";

const LOOKUP_TIMEOUT_MS = 400;

export type DnsTakenProbe = {
	domain: string;
	taken: boolean;
};

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
	return new Promise((resolve) => {
		const timer = setTimeout(() => resolve(null), ms);
		promise
			.then((value) => {
				clearTimeout(timer);
				resolve(value);
			})
			.catch(() => {
				clearTimeout(timer);
				resolve(null);
			});
	});
}

async function hasLiveDns(domain: string): Promise<boolean> {
	const resolver = new Resolver();
	resolver.setServers(["1.1.1.1", "8.8.8.8"]);

	const [ns, a, aaaa] = await Promise.all([
		withTimeout(resolver.resolveNs(domain), LOOKUP_TIMEOUT_MS),
		withTimeout(resolver.resolve4(domain), LOOKUP_TIMEOUT_MS),
		withTimeout(resolver.resolve6(domain), LOOKUP_TIMEOUT_MS),
	]);

	return (
		(Array.isArray(ns) && ns.length > 0) ||
		(Array.isArray(a) && a.length > 0) ||
		(Array.isArray(aaaa) && aaaa.length > 0)
	);
}

/** Probe many FQDNs in parallel. Failures and timeouts count as "not proven taken". */
export async function probeDnsTaken(
	domains: readonly string[],
): Promise<Map<string, boolean>> {
	const unique = [
		...new Set(
			domains
				.map((d) => d.trim().toLowerCase().replace(/\.$/, ""))
				.filter((d) => d.includes(".")),
		),
	];
	const out = new Map<string, boolean>();
	await Promise.all(
		unique.map(async (domain) => {
			try {
				out.set(domain, await hasLiveDns(domain));
			} catch {
				out.set(domain, false);
			}
		}),
	);
	return out;
}
