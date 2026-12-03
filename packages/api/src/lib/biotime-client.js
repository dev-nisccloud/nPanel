import { request } from "undici";
import { env } from "@npanel/env/server";
const REQUEST_TIMEOUT_MS = 30_000;
const FALLBACK_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const TOKEN_REFRESH_SKEW_MS = 60_000;
export class BioTimeConfigError extends Error {
    constructor(message) {
        super(message);
        this.name = "BioTimeConfigError";
    }
}
export class BioTimeApiError extends Error {
    statusCode;
    body;
    constructor(message, statusCode, body) {
        super(message);
        this.statusCode = statusCode;
        this.body = body;
        this.name = "BioTimeApiError";
    }
}
function trimSlash(url) {
    return url.replace(/\/+$/, "");
}
export function isBioTimeConfigured() {
    return Boolean(env.BIOTIME_BASE_URL && env.BIOTIME_EMAIL && env.BIOTIME_PASSWORD && env.BIOTIME_COMPANY);
}
export function readBioTimeConfig() {
    const baseUrl = env.BIOTIME_BASE_URL;
    const email = env.BIOTIME_EMAIL;
    const password = env.BIOTIME_PASSWORD;
    const company = env.BIOTIME_COMPANY;
    if (!baseUrl || !email || !password || !company) {
        throw new BioTimeConfigError("BioTime Cloud is not configured. Set BIOTIME_BASE_URL, BIOTIME_EMAIL, BIOTIME_PASSWORD, and BIOTIME_COMPANY.");
    }
    return { baseUrl: trimSlash(baseUrl), email, password, company };
}
export function bioTimeHost() {
    if (!env.BIOTIME_BASE_URL)
        return null;
    try {
        return new URL(env.BIOTIME_BASE_URL).host;
    }
    catch {
        return null;
    }
}
function jwtExpiryMs(token) {
    const part = token.split(".")[1];
    if (!part)
        return null;
    try {
        const padded = part.replace(/-/g, "+").replace(/_/g, "/");
        const json = JSON.parse(Buffer.from(padded, "base64").toString("utf8"));
        return typeof json.exp === "number" ? json.exp * 1000 : null;
    }
    catch {
        return null;
    }
}
function pickToken(body) {
    if (!body || typeof body !== "object")
        return null;
    const row = body;
    for (const key of ["token", "access", "jwt"]) {
        const value = row[key];
        if (typeof value === "string" && value.length > 0)
            return value;
    }
    return null;
}
function messageFromBody(body, fallback) {
    if (!body || typeof body !== "object")
        return fallback;
    const row = body;
    if (typeof row.detail === "string" && row.detail.trim())
        return row.detail.trim();
    if (typeof row.msg === "string" && row.msg.trim())
        return row.msg.trim();
    if (typeof row.message === "string" && row.message.trim())
        return row.message.trim();
    if (Array.isArray(row.non_field_errors) && row.non_field_errors.length > 0) {
        return row.non_field_errors.map((item) => String(item)).join(" ");
    }
    const fields = Object.entries(row)
        .filter(([, value]) => Array.isArray(value) && value.length > 0)
        .map(([key, value]) => `${key}: ${value.map((item) => String(item)).join(", ")}`);
    return fields.length > 0 ? fields.join("; ") : fallback;
}
function isFailureCode(code) {
    if (code === undefined || code === null || code === "")
        return false;
    return code !== 0 && code !== "0";
}
function asObject(body) {
    if (body && typeof body === "object" && "data" in body) {
        const data = body.data;
        if (data && typeof data === "object" && !Array.isArray(data))
            return data;
    }
    return body;
}
function asPage(body) {
    const row = body && typeof body === "object" ? body : {};
    const data = Array.isArray(row.data) ? row.data : Array.isArray(row.results) ? row.results : [];
    const code = typeof row.code === "number" ? row.code : 0;
    return {
        count: typeof row.count === "number" ? row.count : data.length,
        next: typeof row.next === "string" ? row.next : null,
        previous: typeof row.previous === "string" ? row.previous : null,
        msg: typeof row.msg === "string" ? row.msg : "",
        code,
        data: data,
    };
}
function queryString(params) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === "")
            continue;
        search.append(key, String(value));
    }
    const qs = search.toString();
    return qs ? `?${qs}` : "";
}
export class BioTimeClient {
    config;
    token = null;
    tokenExpiresAt = 0;
    constructor(config) {
        this.config = config;
    }
    static cached = null;
    static fromEnv() {
        const config = readBioTimeConfig();
        const signature = [config.baseUrl, config.email, config.password, config.company].join("\0");
        if (!BioTimeClient.cached || BioTimeClient.cached.signature !== signature) {
            BioTimeClient.cached = { signature, client: new BioTimeClient(config) };
        }
        return BioTimeClient.cached.client;
    }
    async authenticate(options) {
        if (!options?.force && this.token && Date.now() < this.tokenExpiresAt - TOKEN_REFRESH_SKEW_MS) {
            const exp = jwtExpiryMs(this.token);
            return { expiresAt: exp ? new Date(exp).toISOString() : null };
        }
        const body = await this.raw("POST", "/jwt-api-token-auth/", {
            email: this.config.email,
            password: this.config.password,
            company: this.config.company,
        });
        const token = pickToken(body);
        if (!token) {
            throw new BioTimeApiError(messageFromBody(body, "BioTime Cloud did not return an auth token."), 502, body);
        }
        const exp = jwtExpiryMs(token);
        this.token = token;
        this.tokenExpiresAt = exp ?? Date.now() + FALLBACK_TOKEN_TTL_MS;
        return { expiresAt: exp ? new Date(exp).toISOString() : null };
    }
    async listDevices(query = {}) {
        const body = await this.authorized("GET", "/iclock/api/terminals/", {
            page: query.page,
            page_size: query.pageSize,
            sn: query.sn,
            alias: query.alias,
            area: query.area,
        });
        return asPage(body);
    }
    async getDevice(id) {
        const body = await this.authorized("GET", `/iclock/api/terminals/${encodeURIComponent(String(id))}/`);
        return asObject(body);
    }
    async listEmployees(query = {}) {
        const body = await this.authorized("GET", "/personnel/api/employees/", {
            page: query.page,
            limit: query.pageSize,
            page_size: query.pageSize,
            emp_code: query.empCode,
            first_name: query.firstName,
            last_name: query.lastName,
            department: query.department,
            app_status: query.appStatus,
        });
        return asPage(body);
    }
    async getEmployee(id) {
        const body = await this.authorized("GET", `/personnel/api/employees/${encodeURIComponent(id)}/`);
        return asObject(body);
    }
    async listTransactions(query = {}) {
        const body = await this.authorized("GET", "/iclock/api/transactions/", {
            page: query.page,
            page_size: query.pageSize,
            emp_code: query.empCode,
            terminal_sn: query.terminalSn,
            start_time: query.startTime,
            end_time: query.endTime,
        });
        return asPage(body);
    }
    async listAllDevices() {
        return this.collectPages((page, pageSize) => this.listDevices({ page, pageSize }), 100, 20);
    }
    async listAllEmployees() {
        return this.collectPages((page, pageSize) => this.listEmployees({ page, pageSize }), 200, 40);
    }
    async collectPages(load, pageSize, maxPages) {
        const rows = [];
        let total = Number.POSITIVE_INFINITY;
        for (let page = 1; page <= maxPages && rows.length < total; page += 1) {
            const result = await load(page, pageSize);
            total = result.count;
            rows.push(...result.data);
            if (result.data.length === 0 || result.data.length < pageSize || !result.next)
                break;
        }
        return rows;
    }
    async authorized(method, path, query) {
        await this.authenticate();
        try {
            return await this.raw(method, `${path}${queryString(query ?? {})}`, undefined, this.token);
        }
        catch (error) {
            if (!(error instanceof BioTimeApiError) || error.statusCode !== 401)
                throw error;
            this.token = null;
            this.tokenExpiresAt = 0;
            await this.authenticate({ force: true });
            return this.raw(method, `${path}${queryString(query ?? {})}`, undefined, this.token);
        }
    }
    async raw(method, path, body, token) {
        const headers = { Accept: "application/json" };
        if (body !== undefined)
            headers["Content-Type"] = "application/json";
        if (token)
            headers.Authorization = `JWT ${token}`;
        let res;
        try {
            res = await request(`${this.config.baseUrl}${path}`, {
                method,
                headers,
                body: body !== undefined ? JSON.stringify(body) : undefined,
                signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            });
        }
        catch (error) {
            const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
            throw new BioTimeApiError(timedOut ? "BioTime Cloud did not respond in time." : "BioTime Cloud could not be reached.", timedOut ? 504 : 502);
        }
        const text = await res.body.text();
        let parsed = null;
        if (text) {
            try {
                parsed = JSON.parse(text);
            }
            catch {
                throw new BioTimeApiError(`BioTime Cloud returned a non-JSON response (${res.statusCode}).`, res.statusCode || 502);
            }
        }
        if (res.statusCode >= 400) {
            throw new BioTimeApiError(messageFromBody(parsed, `BioTime Cloud request failed (${res.statusCode}).`), res.statusCode, parsed);
        }
        if (isFailureCode(parsed && typeof parsed === "object" ? parsed.code : undefined)) {
            throw new BioTimeApiError(messageFromBody(parsed, "BioTime Cloud rejected the request."), res.statusCode || 502, parsed);
        }
        return parsed;
    }
}
