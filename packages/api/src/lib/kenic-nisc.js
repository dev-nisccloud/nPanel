/**
 * KENIC EPP integration for Nisc domain orders (.ke, .co.ke, etc.).
 * Ensures KENIC contact (registrant) exists, then registers the domain via EPP.
 */
import * as crypto from "crypto";
import { XMLParser } from "fast-xml-parser";
import { and, eq } from "@npanel/db";
import { db } from "@npanel/db";
import { user } from "@npanel/db/schema/auth";
import { customerIntegration, userProfile } from "@npanel/db/schema/auth-extras";
import { createConnection, readFrame, sendFrame } from "./epp/epp-client";
import { buildLoginXml, buildLogoutXml, buildContactCreateXml, buildDomainCreateXml, buildDomainInfoXml, buildDomainUpdateXml, buildDomainRenewXml, } from "./epp/epp-xml";
import { getKenicEppConfig } from "./epp/kenic-config";
import { isKenicDomain } from "./epp/kenic-tlds";
import { niscLog } from "./nisc-order-logger";
const parser = new XMLParser({ ignoreAttributes: false });
const PROFILE_REQUIRED = [
    "firstName",
    "lastName",
    "address",
    "city",
    "country",
    "postalCode",
    "phone",
];
/** EPP result code 2302 = object already exists (idempotent success for ensure). */
const EPP_CODE_OBJECT_EXISTS = "2302";
const EPP_CODE_SUCCESS = "1000";
function getEppResult(parsed) {
    const response = parsed?.epp?.response;
    const res = Array.isArray(response?.result) ? response?.result[0] : response?.result;
    if (!res || typeof res !== "object")
        return { code: "0", msg: "Unknown response structure" };
    const r = res;
    const code = String(r["@_code"] ?? "0");
    const msgNode = r.msg;
    const msg = typeof msgNode === "string"
        ? msgNode
        : Array.isArray(msgNode)
            ? String(msgNode[0] ?? "")
            : typeof msgNode === "object" && msgNode !== null && "#text" in msgNode
                ? String(msgNode["#text"])
                : "";
    return { code, msg };
}
function getResData(parsed) {
    const response = parsed?.epp?.response;
    return response?.resData;
}
/** Normalize Kenyan phone to E.164 for EPP voice (e.g. 0712345678 -> +254712345678). */
function normalizePhoneToE164(phone, countryCode) {
    const digits = phone.replace(/\D/g, "");
    if (countryCode === "KE" || countryCode === "Kenya") {
        if (digits.startsWith("254"))
            return `+${digits}`;
        if (digits.startsWith("0") && digits.length >= 9)
            return `+254${digits.slice(1)}`;
        if (digits.length >= 9)
            return `+254${digits}`;
    }
    return phone.startsWith("+") ? phone : `+${digits || phone}`;
}
/** Build EPP contact id from userId (alphanumeric only; max 16 chars for EPP compliance). */
function buildKenicContactId(userId) {
    const safe = userId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 11);
    return `nisc-${safe}`;
}
/** Build EPP contact create params from user profile (same shape as OpenProvider flow). */
function buildKenicContactParams(profile, email, userId) {
    const name = `${(profile.firstName ?? "").trim()} ${(profile.lastName ?? "").trim()}`.trim() || "Registrant";
    const cc = profile.country === "Kenya" ? "KE" : (profile.country?.trim().slice(0, 2).toUpperCase() ?? "KE");
    const voice = normalizePhoneToE164(profile.phone ?? "", profile.country ?? "");
    const postalInfo = {
        name,
        street: (profile.address ?? "").trim() || "N/A",
        city: (profile.city ?? "").trim() || "N/A",
        sp: profile.state?.trim(),
        pc: (profile.postalCode ?? "").trim() || "00000",
        cc,
    };
    return {
        id: buildKenicContactId(userId),
        postalInfo,
        voice,
        email: email.trim(),
    };
}
export async function ensureKenicIntegration(ownerId, createdBy, options) {
    void niscLog("ensure_kenic_integration_start", {
        ownerId,
        createdBy,
        hasManualDetails: !!options?.manualDetails,
        manualDetails: options?.manualDetails,
        ...options?.logContext,
    });
    let profile;
    let email;
    let contactLookupId;
    if (options?.manualDetails) {
        profile = options.manualDetails;
        email = options.manualDetails.email;
        // Use a stable but unique identifier for manual registrations based on email
        const hash = crypto.createHash("md5").update(email.toLowerCase()).digest("hex").slice(0, 8);
        contactLookupId = `nisc-man-${hash}`;
        // For manual registrations, we skip the customerIntegration lookup and proceed to EPP
    }
    else {
        if (!ownerId) {
            throw new Error("Owner ID is required for KENIC domain registration.");
        }
        const [userRow] = await db
            .select({
            id: user.id,
            email: user.email,
            profileUserId: userProfile.userId,
            firstName: userProfile.firstName,
            lastName: userProfile.lastName,
            phone: userProfile.phone,
            address: userProfile.address,
            city: userProfile.city,
            state: userProfile.state,
            country: userProfile.country,
            postalCode: userProfile.postalCode,
        })
            .from(user)
            .leftJoin(userProfile, eq(userProfile.userId, user.id))
            .where(eq(user.id, ownerId))
            .limit(1);
        if (!userRow?.profileUserId) {
            throw new Error("User or profile not found. Complete your profile information and retry.");
        }
        profile = {
            email: userRow.email,
            firstName: userRow.firstName,
            lastName: userRow.lastName,
            address: userRow.address,
            city: userRow.city,
            state: userRow.state,
            country: userRow.country,
            postalCode: userRow.postalCode,
            phone: userRow.phone,
        };
        email = userRow.email;
        contactLookupId = ownerId;
        const [integrationRow] = await db
            .select({
            id: customerIntegration.id,
            platformCustomerId: customerIntegration.platformCustomerId,
        })
            .from(customerIntegration)
            .where(and(eq(customerIntegration.userId, ownerId), eq(customerIntegration.platform, "KENIC")))
            .limit(1);
        if (integrationRow?.platformCustomerId) {
            const expectedId = buildKenicContactId(contactLookupId);
            if (integrationRow.platformCustomerId === expectedId) {
                return { contactId: integrationRow.platformCustomerId };
            }
            // If the stored ID doesn't match our current naming/length convention,
            // we proceed to EPP to ensure the correct one is created/synced.
        }
    }
    const missing = PROFILE_REQUIRED.filter((k) => !profile[k] ||
        String(profile[k]).trim() === "");
    if (missing.length > 0) {
        throw new Error(`Complete registrant information (${missing.join(", ")}) and retry domain registration.`);
    }
    const contactId = buildKenicContactId(contactLookupId);
    const contactParams = buildKenicContactParams(profile, email, contactLookupId);
    let socket;
    try {
        const config = getKenicEppConfig(true);
        socket = await createConnection(config);
        await readFrame(socket);
        sendFrame(socket, buildLoginXml(config.username, config.password));
        const loginBuf = await readFrame(socket);
        const loginParsed = parser.parse(loginBuf.toString("utf8"));
        const loginResult = getEppResult(loginParsed);
        if (loginResult.code !== EPP_CODE_SUCCESS) {
            sendFrame(socket, buildLogoutXml());
            await readFrame(socket);
            throw new Error(`KENIC EPP login failed: ${loginResult.msg}`);
        }
        sendFrame(socket, buildContactCreateXml(contactParams));
        const contactBuf = await readFrame(socket);
        const contactXml = contactBuf.toString("utf8");
        const contactParsed = parser.parse(contactXml);
        const contactResult = getEppResult(contactParsed);
        sendFrame(socket, buildLogoutXml());
        await readFrame(socket);
        if (options?.logContext) {
            void niscLog("processor_api_raw_response", {
                niscOrderId: options.logContext.niscOrderId,
                orderItemId: options.logContext.orderItemId,
                provider: "kenic",
                call: "contactCreate",
                rawResponse: {
                    code: contactResult.code,
                    msg: contactResult.msg,
                    raw: contactXml,
                },
            });
        }
        // 1000 = created; 2303 = contact already exists (e.g. from a previous run)
        if (contactResult.code !== EPP_CODE_SUCCESS && contactResult.code !== EPP_CODE_OBJECT_EXISTS) {
            throw new Error(`KENIC contact create failed: ${contactResult.msg}`);
        }
        const resolvedId = contactResult.code === EPP_CODE_SUCCESS
            ? getResData(contactParsed)?.["contact:creData"]?.["contact:id"] ?? contactId
            : contactId;
        const finalContactId = String(resolvedId ?? contactId);
        if (!options?.manualDetails) {
            const now = new Date();
            const [existingIntegration] = await db
                .select()
                .from(customerIntegration)
                .where(and(eq(customerIntegration.userId, ownerId), eq(customerIntegration.platform, "KENIC")))
                .limit(1);
            if (!existingIntegration) {
                await db.insert(customerIntegration).values({
                    id: crypto.randomUUID(),
                    userId: ownerId,
                    platform: "KENIC",
                    platformCustomerId: finalContactId,
                    isCreated: true,
                    isActive: true,
                    createdBy,
                    createdAt: now,
                    lastSyncedAt: now,
                    updatedAt: now,
                    platformData: { contactId: finalContactId },
                });
            }
            else {
                await db
                    .update(customerIntegration)
                    .set({
                    platformCustomerId: finalContactId,
                    lastSyncedAt: now,
                    updatedAt: now,
                    platformData: { contactId: finalContactId },
                })
                    .where(eq(customerIntegration.id, existingIntegration.id));
            }
        }
        void niscLog("ensure_kenic_integration_success", {
            contactId: finalContactId,
            ...options?.logContext,
        });
        return { contactId: finalContactId };
    }
    finally {
        socket?.destroy();
    }
}
/**
 * Register a domain with KENIC via EPP. Contact must already exist (call ensureKenicIntegration first).
 */
export async function registerKenicDomain(params) {
    if (!isKenicDomain(params.domainName)) {
        throw new Error(`Domain ${params.domainName} is not a KENIC TLD. Use OpenProvider for other TLDs.`);
    }
    const period = params.period ?? 1;
    const authInfo = crypto.randomBytes(12).toString("base64url");
    const createParams = {
        name: params.domainName,
        period,
        registrant: params.registrantContactId,
        adminContacts: [params.registrantContactId],
        techContacts: [params.registrantContactId],
        authInfo,
        ...(params.nameServers &&
            params.nameServers.length > 0 && {
            ns: {
                type: "hostObj",
                hosts: params.nameServers.map((ns) => ns.name),
            },
        }),
    };
    if (params.orderId && params.orderItemId) {
        void niscLog("processor_register_domain_request", {
            niscOrderId: params.orderId,
            orderItemId: params.orderItemId,
            provider: "kenic",
            call: "domainCreate",
            request: createParams,
        });
    }
    let socket;
    try {
        const config = getKenicEppConfig(true);
        socket = await createConnection(config);
        await readFrame(socket);
        sendFrame(socket, buildLoginXml(config.username, config.password));
        const loginBuf = await readFrame(socket);
        const loginParsed = parser.parse(loginBuf.toString("utf8"));
        const loginResult = getEppResult(loginParsed);
        if (loginResult.code !== EPP_CODE_SUCCESS) {
            sendFrame(socket, buildLogoutXml());
            await readFrame(socket);
            throw new Error(`KENIC EPP login failed: ${loginResult.msg}`);
        }
        const createXml = buildDomainCreateXml(createParams);
        sendFrame(socket, createXml);
        const createBuf = await readFrame(socket);
        const createXmlStr = createBuf.toString("utf8");
        const createParsed = parser.parse(createXmlStr);
        const createResult = getEppResult(createParsed);
        if (params.orderId && params.orderItemId) {
            void niscLog("processor_api_raw_response", {
                niscOrderId: params.orderId,
                orderItemId: params.orderItemId,
                provider: "kenic",
                call: "domainCreate",
                rawResponse: { code: createResult.code, msg: createResult.msg, raw: createXmlStr },
            });
        }
        // Idempotent: domain already registered at KENIC (e.g. retry after crash).
        // Fetch domain:info for registry expiry so subscription dates stay accurate.
        if (createResult.code === EPP_CODE_OBJECT_EXISTS) {
            let exDate = null;
            try {
                sendFrame(socket, buildDomainInfoXml(params.domainName));
                const infoBuf = await readFrame(socket);
                const infoParsed = parser.parse(infoBuf.toString("utf8"));
                const infoResult = getEppResult(infoParsed);
                if (infoResult.code === EPP_CODE_SUCCESS) {
                    const infData = getResData(infoParsed)?.["domain:infData"];
                    const rawEx = infData?.["domain:exDate"];
                    exDate = typeof rawEx === "string" && rawEx.trim() ? rawEx.trim() : null;
                }
            }
            catch {
                // Best-effort; still treat 2302 as success even if info fails.
            }
            sendFrame(socket, buildLogoutXml());
            await readFrame(socket);
            return { success: true, domain: params.domainName, exDate, authInfo };
        }
        if (createResult.code !== EPP_CODE_SUCCESS) {
            sendFrame(socket, buildLogoutXml());
            await readFrame(socket);
            throw new Error(`KENIC domain create failed: ${createResult.msg}`);
        }
        const resData = getResData(createParsed);
        const creData = resData?.["domain:creData"];
        const name = creData?.["domain:name"] ?? params.domainName;
        const exDate = creData?.["domain:exDate"];
        sendFrame(socket, buildLogoutXml());
        await readFrame(socket);
        return { success: true, domain: name, exDate: exDate ?? null, authInfo };
    }
    finally {
        socket?.destroy();
    }
}
/** CoCCA returns a one-way hash from domain:info  never treat those as displayable codes. */
export function isCoccaAuthInfoHash(value) {
    if (!value)
        return false;
    return /^[0-9a-f]{64,}$/i.test(value.trim());
}
/**
 * Generate a plaintext EPP auth code, push it to KENIC via domain:update, and return it.
 * Callers must persist the returned value (CoCCA will not give it back later).
 */
export async function setKenicDomainAuthCode(domainName, authCode) {
    const code = authCode?.trim() ||
        crypto.randomBytes(12).toString("base64url");
    let socket;
    try {
        const config = getKenicEppConfig(true);
        socket = await createConnection(config);
        await readFrame(socket);
        sendFrame(socket, buildLoginXml(config.username, config.password));
        const loginBuf = await readFrame(socket);
        const loginParsed = parser.parse(loginBuf.toString("utf8"));
        const loginResult = getEppResult(loginParsed);
        if (loginResult.code !== EPP_CODE_SUCCESS) {
            throw new Error(`KENIC EPP login failed: ${loginResult.msg}`);
        }
        sendFrame(socket, buildDomainUpdateXml({
            domain: domainName,
            authInfo: code,
        }));
        const updateBuf = await readFrame(socket);
        const updateParsed = parser.parse(updateBuf.toString("utf8"));
        const updateResult = getEppResult(updateParsed);
        sendFrame(socket, buildLogoutXml());
        await readFrame(socket);
        if (updateResult.code !== EPP_CODE_SUCCESS && updateResult.code !== "1001") {
            throw new Error(`KENIC auth code update failed: ${updateResult.msg}`);
        }
        return code;
    }
    finally {
        socket?.destroy();
    }
}
/**
 * Enable or disable KENIC transfer lock (clientTransferProhibited).
 * Best-effort after successful registration/transfer  callers should not fail provision on lock errors.
 */
export async function setKenicTransferLock(domainName, locked = true) {
    const domain = domainName.trim();
    if (!domain)
        throw new Error("Domain is required to set transfer lock");
    let socket;
    try {
        const config = getKenicEppConfig(true);
        socket = await createConnection(config);
        await readFrame(socket);
        sendFrame(socket, buildLoginXml(config.username, config.password));
        const loginBuf = await readFrame(socket);
        const loginParsed = parser.parse(loginBuf.toString("utf8"));
        const loginResult = getEppResult(loginParsed);
        if (loginResult.code !== EPP_CODE_SUCCESS) {
            throw new Error(`KENIC EPP login failed: ${loginResult.msg}`);
        }
        sendFrame(socket, buildDomainUpdateXml({
            domain,
            ...(locked
                ? { addStatus: ["clientTransferProhibited"] }
                : { remStatus: ["clientTransferProhibited"] }),
        }));
        const updateBuf = await readFrame(socket);
        const updateParsed = parser.parse(updateBuf.toString("utf8"));
        const updateResult = getEppResult(updateParsed);
        sendFrame(socket, buildLogoutXml());
        await readFrame(socket);
        if (updateResult.code !== EPP_CODE_SUCCESS && updateResult.code !== "1001") {
            throw new Error(`KENIC transfer lock update failed: ${updateResult.msg}`);
        }
    }
    finally {
        socket?.destroy();
    }
}
function eppDateOnly(value) {
    return value.trim().slice(0, 10);
}
/**
 * Renew a .ke domain at KENIC via EPP domain:renew (RFC 5731 §3.2.3).
 * Reads current expiry with domain:info, then renews with that curExpDate.
 */
export async function renewKenicDomain(params) {
    let socket;
    try {
        const config = getKenicEppConfig(true);
        socket = await createConnection(config);
        await readFrame(socket);
        sendFrame(socket, buildLoginXml(config.username, config.password));
        const loginBuf = await readFrame(socket);
        const loginParsed = parser.parse(loginBuf.toString("utf8"));
        const loginResult = getEppResult(loginParsed);
        if (loginResult.code !== EPP_CODE_SUCCESS) {
            sendFrame(socket, buildLogoutXml());
            await readFrame(socket);
            throw new Error(`KENIC EPP login failed: ${loginResult.msg}`);
        }
        sendFrame(socket, buildDomainInfoXml(params.domainName));
        const infoBuf = await readFrame(socket);
        const infoXmlStr = infoBuf.toString("utf8");
        const infoParsed = parser.parse(infoXmlStr);
        const infoResult = getEppResult(infoParsed);
        if (infoResult.code !== EPP_CODE_SUCCESS) {
            sendFrame(socket, buildLogoutXml());
            await readFrame(socket);
            throw new Error(`KENIC domain info failed: ${infoResult.msg}`);
        }
        const infData = getResData(infoParsed)?.["domain:infData"];
        const rawEx = infData?.["domain:exDate"];
        const curExpDate = typeof rawEx === "string" && rawEx.trim() ? eppDateOnly(rawEx) : null;
        if (!curExpDate) {
            sendFrame(socket, buildLogoutXml());
            await readFrame(socket);
            throw new Error("KENIC domain info did not return an expiry date (required for renew).");
        }
        const renewXml = buildDomainRenewXml({
            domain: params.domainName,
            curExpDate,
            periodYears: params.periodYears,
        });
        sendFrame(socket, renewXml);
        const renewBuf = await readFrame(socket);
        const renewXmlStr = renewBuf.toString("utf8");
        const renewParsed = parser.parse(renewXmlStr);
        const renewResult = getEppResult(renewParsed);
        if (params.orderId && params.orderItemId) {
            void niscLog("processor_api_raw_response", {
                niscOrderId: params.orderId,
                orderItemId: params.orderItemId,
                provider: "kenic",
                call: "domainRenew",
                rawResponse: {
                    info: { code: infoResult.code, msg: infoResult.msg, raw: infoXmlStr },
                    renew: { code: renewResult.code, msg: renewResult.msg, raw: renewXmlStr },
                },
            });
        }
        if (renewResult.code !== EPP_CODE_SUCCESS && renewResult.code !== "1001") {
            sendFrame(socket, buildLogoutXml());
            await readFrame(socket);
            throw new Error(`KENIC domain renew failed: ${renewResult.msg}`);
        }
        const renData = getResData(renewParsed)?.["domain:renData"];
        const name = renData?.["domain:name"] ?? params.domainName;
        const exDateRaw = renData?.["domain:exDate"];
        const exDate = typeof exDateRaw === "string" && exDateRaw.trim() ? exDateRaw.trim() : null;
        sendFrame(socket, buildLogoutXml());
        await readFrame(socket);
        return {
            success: true,
            domain: name,
            exDate,
            rawResponse: { code: renewResult.code, msg: renewResult.msg, raw: renewXmlStr },
        };
    }
    finally {
        socket?.destroy();
    }
}
