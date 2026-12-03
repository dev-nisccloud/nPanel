/**
 * Minimal port-43 WHOIS lookup, used only to find a domain's registration date for registries
 * that have no RDAP server (for example .us). The registry's WHOIS server is found through IANA.
 */
import { createConnection } from "node:net";
const IANA_WHOIS_HOST = "whois.iana.org";
const QUERY_TIMEOUT_MS = 2500;
const MAX_RESPONSE_BYTES = 64 * 1024;
function whoisQuery(host, query) {
    return new Promise((resolve, reject) => {
        const socket = createConnection({ host, port: 43 });
        let data = "";
        const done = (err) => {
            socket.destroy();
            if (err)
                reject(err);
            else
                resolve(data);
        };
        socket.setTimeout(QUERY_TIMEOUT_MS, () => done(new Error("whois timeout")));
        socket.on("connect", () => socket.write(`${query}\r\n`));
        socket.on("data", (chunk) => {
            data += chunk.toString("utf8");
            if (data.length > MAX_RESPONSE_BYTES)
                done();
        });
        socket.on("end", () => done());
        socket.on("error", (err) => done(err));
    });
}
const CREATED_LINE = /^\s*(?:creation date|domain registration date|registered on|created on|created|registration time)\s*:\s*(.+)$/im;
/** The ISO registration date for a domain, or null when it cannot be read. */
export async function whoisRegistrationDate(domain) {
    const labels = domain.toLowerCase().split(".");
    const tld = labels[labels.length - 1];
    if (!tld)
        return null;
    const iana = await whoisQuery(IANA_WHOIS_HOST, tld);
    const server = /^\s*(?:refer|whois):\s*(\S+)/im.exec(iana)?.[1];
    if (!server || !/^[a-z0-9.-]+$/i.test(server))
        return null;
    const reply = await whoisQuery(server, domain);
    const raw = CREATED_LINE.exec(reply)?.[1]?.trim();
    if (!raw)
        return null;
    const parsed = Date.parse(raw);
    return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}
