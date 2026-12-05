function asList(value) {
    if (value == null)
        return [];
    return Array.isArray(value) ? value : [value];
}
export function hostingHostname(value) {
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
export function hostingDomainCovers(ownedDomain, candidate) {
    const owned = hostingHostname(ownedDomain);
    const host = hostingHostname(candidate);
    if (!owned || !host || owned.includes(" ") || host.includes(" "))
        return false;
    return host === owned || host.endsWith(`.${owned}`);
}
export function dnsRecordIdsFromParsed(parsed) {
    const packet = parsed?.packet;
    const ids = [];
    for (const row of asList(packet?.dns?.get_rec?.result)) {
        const id = Number(row?.id);
        if (Number.isInteger(id) && id > 0)
            ids.push(id);
    }
    return ids;
}
function readGenInfoName(result) {
    if (!result || typeof result !== "object")
        return null;
    const row = result;
    const name = row.data?.gen_info?.name ?? row.gen_info?.name;
    if (typeof name === "string")
        return name;
    if (name && typeof name === "object" && "#text" in name) {
        const text = name["#text"];
        return typeof text === "string" ? text : null;
    }
    return null;
}
export function domainNamesFromPleskGet(parsed) {
    const packet = parsed?.packet;
    const names = new Set();
    for (const result of [
        ...asList(packet?.webspace?.get?.result),
        ...asList(packet?.site?.get?.result),
    ]) {
        const name = readGenInfoName(result);
        const host = name ? hostingHostname(name) : "";
        if (host)
            names.add(host);
    }
    return [...names];
}
export function subdomainIdsFromParsed(parsed) {
    const packet = parsed?.packet;
    const found = [];
    for (const row of asList(packet?.subdomain?.get?.result)) {
        if (!row || typeof row !== "object")
            continue;
        const record = row;
        const id = Number(record.id);
        const name = typeof record.data?.name === "string" ? record.data.name : "";
        if (Number.isInteger(id) && id > 0)
            found.push({ id, name });
    }
    return found;
}
