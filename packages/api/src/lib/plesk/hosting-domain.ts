function asList(value: unknown): unknown[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

export function hostingHostname(value: string): string {
  const host = value
    .trim()
    .toLowerCase()
    .replace(/\.$/, "")
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    ?.split(":")[0]
    ?? "";
  return host;
}

/** True when the candidate is the owned domain or a host under it. */
export function hostingDomainCovers(ownedDomain: string, candidate: string): boolean {
  const owned = hostingHostname(ownedDomain);
  const host = hostingHostname(candidate);
  if (!owned || !host || owned.includes(" ") || host.includes(" ")) return false;
  return host === owned || host.endsWith(`.${owned}`);
}

export function dnsRecordIdsFromParsed(parsed: unknown): number[] {
  const packet = (parsed as { packet?: { dns?: { get_rec?: { result?: unknown } } } } | null)?.packet;
  const ids: number[] = [];
  for (const row of asList(packet?.dns?.get_rec?.result)) {
    const id = Number((row as { id?: unknown } | null)?.id);
    if (Number.isInteger(id) && id > 0) ids.push(id);
  }
  return ids;
}

function readGenInfoName(result: unknown): string | null {
  if (!result || typeof result !== "object") return null;
  const row = result as { data?: { gen_info?: { name?: unknown } }; gen_info?: { name?: unknown } };
  const name = row.data?.gen_info?.name ?? row.gen_info?.name;
  if (typeof name === "string") return name;
  if (name && typeof name === "object" && "#text" in name) {
    const text = (name as { "#text"?: unknown })["#text"];
    return typeof text === "string" ? text : null;
  }
  return null;
}

export function domainNamesFromPleskGet(parsed: unknown): string[] {
  const packet = (parsed as { packet?: { webspace?: { get?: { result?: unknown } }; site?: { get?: { result?: unknown } } } } | null)?.packet;
  const names = new Set<string>();
  for (const result of [
    ...asList(packet?.webspace?.get?.result),
    ...asList(packet?.site?.get?.result),
  ]) {
    const name = readGenInfoName(result);
    const host = name ? hostingHostname(name) : "";
    if (host) names.add(host);
  }
  return [...names];
}

export function subdomainIdsFromParsed(parsed: unknown): Array<{ id: number; name: string }> {
  const packet = (parsed as { packet?: { subdomain?: { get?: { result?: unknown } } } } | null)?.packet;
  const found: Array<{ id: number; name: string }> = [];
  for (const row of asList(packet?.subdomain?.get?.result)) {
    if (!row || typeof row !== "object") continue;
    const record = row as { id?: unknown; data?: { name?: unknown } };
    const id = Number(record.id);
    const name = typeof record.data?.name === "string" ? record.data.name : "";
    if (Number.isInteger(id) && id > 0) found.push({ id, name });
  }
  return found;
}
