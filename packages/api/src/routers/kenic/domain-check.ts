import type { TLSSocket } from "node:tls";
import { XMLParser } from "fast-xml-parser";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, router } from "../../trpc";
import { createConnection, readFrame, sendFrame } from "../../lib/epp/epp-client";
import {
	buildLoginXml,
	buildLogoutXml,
	buildDomainCheckXml,
	buildDomainCheckWithFeeXml,
} from "../../lib/epp/epp-xml";
import { getKenicEppConfig } from "../../lib/epp/kenic-config";
import {
	normalizeDomainCheckResponse,
	type DomainCheckNormalized,
} from "../../lib/epp/domain-check-types";
import { validateKenicDomains } from "../../lib/epp/kenic-tlds";
import { warmUpOpenProvider } from "../openprovider/domains";
import {
	KENIC_CHECK_UNAVAILABLE_MESSAGE,
	toPublicKenicCheckResult,
} from "../../lib/epp/public-check-result";

const parser = new XMLParser({ ignoreAttributes: false });
let kenicDomainCheckQueue: Promise<void> = Promise.resolve();

/** Max domains per EPP check (with or without fee). 2400 was caused by .go.ke in the request; .go.ke is no longer offered. */
const MAX_DOMAINS_PER_EPP_CHECK = 10;

/** Max retries for transient errors (timeout, connection refused, reset). Default 3. */
const DEFAULT_MAX_RETRIES = 3;

function isRetryableEppError(error: unknown): boolean {
	const message = error instanceof Error ? error.message : String(error);
	const lower = message.toLowerCase();
	return (
		lower.includes("timeout") ||
		message.includes("ECONNREFUSED") ||
		message.includes("ECONNRESET") ||
		message.includes("ETIMEDOUT") ||
		message.includes("EHOSTUNREACH") ||
		message.includes("ENETUNREACH") ||
		message.includes("ECONNABORTED") ||
		message.includes("connection refused")
	);
}

async function withKenicDomainCheckLock<T>(operation: () => Promise<T>): Promise<T> {
	const previous = kenicDomainCheckQueue;
	let release: () => void = () => {};
	kenicDomainCheckQueue = new Promise<void>((resolve) => {
		release = resolve;
	});
	await previous;
	try {
		return await operation();
	} finally {
		release();
	}
}

/** Merge multiple EPP domain check responses into one parsed structure (resData + extension). */
function mergeCheckResponses(parsedList: Record<string, unknown>[]): Record<string, unknown> {
	const domainCds: unknown[] = [];
	let feeCurrency: string | undefined;
	const feeCds: unknown[] = [];

	for (const parsed of parsedList) {
		const response = (parsed?.epp as Record<string, unknown>)?.response as Record<string, unknown> | undefined;
		const resData = response?.resData as Record<string, unknown> | undefined;
		const chkData = resData?.["domain:chkData"] as Record<string, unknown> | undefined;
		const cdList = chkData?.["domain:cd"];
		if (Array.isArray(cdList)) domainCds.push(...cdList);
		else if (cdList != null) domainCds.push(cdList);

		const ext = response?.extension as Record<string, unknown> | undefined;
		const feeChk = ext?.["fee:chkData"] as Record<string, unknown> | undefined;
		if (feeChk?.["fee:currency"]) feeCurrency = feeChk["fee:currency"] as string;
		const feeCdList = feeChk?.["fee:cd"];
		if (Array.isArray(feeCdList)) feeCds.push(...feeCdList);
		else if (feeCdList != null) feeCds.push(feeCdList);
	}

	const first = parsedList[0];
	const response = (first?.epp as Record<string, unknown>)?.response as Record<string, unknown> | undefined;
	const result = response?.result;
	const trID = response?.trID;

	const mergedResponse: Record<string, unknown> = {
		result,
		resData: {
			"domain:chkData": {
				"domain:cd": domainCds,
				"@_xmlns:domain": "urn:ietf:params:xml:ns:domain-1.0",
				"@_xsi:schemaLocation": "urn:ietf:params:xml:ns:domain-1.0 domain-1.0.xsd",
			},
		},
		trID,
	};
	if (feeCds.length > 0) {
		mergedResponse.extension = {
			"fee:chkData": {
				"fee:currency": feeCurrency ?? "",
				"fee:cd": feeCds,
				"@_xmlns:fee": "urn:ietf:params:xml:ns:epp:fee-1.0",
			},
		};
	}
	return {
		"?xml": first?.["?xml"],
		epp: {
			"@_xmlns": (first?.epp as Record<string, unknown>)?.["@_xmlns"],
			"@_xmlns:xsi": (first?.epp as Record<string, unknown>)?.["@_xmlns:xsi"],
			"@_xsi:schemaLocation": (first?.epp as Record<string, unknown>)?.["@_xsi:schemaLocation"],
			response: mergedResponse,
		},
	};
}

/** Optional extended error from EPP result (RFC 5730 extValue). */
export type EppResultExtValue = { value?: string; reason?: string };

/** Extract EPP result code, message, and optional extValue from parsed response. */
function getEppResult(
	parsed: Record<string, unknown>
): { code: string; msg: string; extValue?: EppResultExtValue } {
	const response = (parsed?.epp as Record<string, unknown>)?.response as Record<string, unknown> | undefined;
	const res = Array.isArray(response?.result) ? response?.result[0] : response?.result;
	if (!res || typeof res !== "object") {
		return { code: "0", msg: "Unknown response structure" };
	}
	const r = res as Record<string, unknown>;
	const code = String((r["@_code"] as string) ?? "0");
	const msgNode = r.msg;
	const msg =
		typeof msgNode === "string"
			? msgNode
			: Array.isArray(msgNode)
				? String(msgNode[0] ?? "")
				: typeof msgNode === "object" && msgNode !== null && "#text" in msgNode
					? String((msgNode as { "#text": string })["#text"])
					: "";
	let extValue: EppResultExtValue | undefined;
	const extNode = r.extValue;
	if (extNode && typeof extNode === "object" && !Array.isArray(extNode)) {
		const ext = extNode as Record<string, unknown>;
		const toStr = (v: unknown): string | undefined =>
			v === undefined || v === null
				? undefined
				: typeof v === "string"
					? v
					: typeof v === "object" && v !== null && "#text" in v
						? String((v as { "#text": string })["#text"])
						: String(v);
		const value = toStr(ext.value);
		const reason = toStr(ext.reason);
		if (value !== undefined || reason !== undefined) {
			extValue = { value, reason };
		}
	}
	return { code, msg, extValue };
}

type KenicCheckInput = {
	domains: string[];
	withFee: boolean;
	currency?: string;
	periodYears: number;
	phase?: string;
	subphase?: string;
	includeRestoreFee: boolean;
};

type KenicConfig = ReturnType<typeof getKenicEppConfig>;

// Availability barely changes within a minute; repeat searches (homepage, domains page, cart) reuse the answer.
const CHECK_CACHE_TTL_MS = 60_000;
const CHECK_CACHE_MAX_ENTRIES = 500;
const checkResultCache = new Map<string, { value: KenicCheckResult; expiresAt: number }>();
const inFlightChecks = new Map<string, Promise<KenicCheckResult>>();

function checkCacheKey(input: KenicCheckInput): string {
	return JSON.stringify([
		[...input.domains].map((d) => d.trim().toLowerCase()).sort(),
		input.withFee,
		input.currency ?? null,
		input.periodYears,
		input.phase ?? null,
		input.subphase ?? null,
		input.includeRestoreFee,
	]);
}

function rememberCheckResult(key: string, value: KenicCheckResult) {
	if (checkResultCache.size >= CHECK_CACHE_MAX_ENTRIES) {
		const now = Date.now();
		for (const [k, entry] of checkResultCache) {
			if (entry.expiresAt <= now) checkResultCache.delete(k);
		}
		if (checkResultCache.size >= CHECK_CACHE_MAX_ENTRIES) {
			const oldest = checkResultCache.keys().next().value;
			if (oldest !== undefined) checkResultCache.delete(oldest);
		}
	}
	checkResultCache.set(key, { value, expiresAt: Date.now() + CHECK_CACHE_TTL_MS });
}

/**
 * One logged-in EPP session kept open between searches so bursts skip the TLS handshake and login.
 * A <hello/> every few minutes stops the registry dropping it; it is logged out after 30 minutes
 * without a search. Any failure drops it and the next search opens a fresh connection.
 */
const KEEPALIVE_INTERVAL_MS = 4 * 60_000;
const WARM_SESSION_MAX_IDLE_MS = 30 * 60_000;
const EPP_HELLO_XML =
	'<?xml version="1.0" encoding="UTF-8" standalone="no"?><epp xmlns="urn:ietf:params:xml:ns:epp-1.0"><hello/></epp>';
let warmSession: {
	socket: TLSSocket;
	idleTimer: ReturnType<typeof setTimeout>;
	lastSearchAt: number;
} | null = null;

function ignoreParkedSocketError() {
	// Registry closed the idle connection; the close listener clears the session.
}

const socketsWithCloseListener = new WeakSet<TLSSocket>();

function parkWarmSession(socket: TLSSocket, lastSearchAt = Date.now()) {
	if (warmSession?.socket !== socket) closeWarmSession();
	else clearTimeout(warmSession.idleTimer);
	socket.setTimeout(0);
	socket.on("error", ignoreParkedSocketError);
	if (!socketsWithCloseListener.has(socket)) {
		socketsWithCloseListener.add(socket);
		socket.once("close", () => {
			if (warmSession?.socket === socket) {
				clearTimeout(warmSession.idleTimer);
				warmSession = null;
			}
		});
	}
	const idleTimer = setTimeout(() => {
		void withKenicDomainCheckLock(async () => {
			if (warmSession?.socket !== socket) return;
			if (Date.now() - lastSearchAt >= WARM_SESSION_MAX_IDLE_MS) {
				warmSession = null;
				try {
					sendFrame(socket, buildLogoutXml());
				} catch {
					// already closed
				}
				socket.destroy();
				return;
			}
			const live = takeWarmSession(15_000);
			if (!live) return;
			try {
				sendFrame(live, EPP_HELLO_XML);
				await readFrame(live);
				parkWarmSession(live, lastSearchAt);
			} catch {
				live.destroy();
			}
		});
	}, KEEPALIVE_INTERVAL_MS);
	idleTimer.unref?.();
	warmSession = { socket, idleTimer, lastSearchAt };
}

function takeWarmSession(timeoutMs: number): TLSSocket | null {
	const session = warmSession;
	warmSession = null;
	if (!session) return null;
	clearTimeout(session.idleTimer);
	const { socket } = session;
	if (socket.destroyed || !socket.writable) {
		socket.destroy();
		return null;
	}
	socket.removeListener("error", ignoreParkedSocketError);
	socket.setTimeout(timeoutMs);
	return socket;
}

function hasLiveWarmSession(): boolean {
	return warmSession !== null && !warmSession.socket.destroyed && warmSession.socket.writable;
}

function closeWarmSession() {
	const session = warmSession;
	warmSession = null;
	if (!session) return;
	clearTimeout(session.idleTimer);
	session.socket.destroy();
}

type KenicCheckResult = {
	loginSuccess: boolean;
	loginResultCode?: string;
	loginResultMsg?: string;
	loginResultExtValue?: EppResultExtValue;
	raw: string;
	parsed: Record<string, unknown> | null;
	normalized?: DomainCheckNormalized | null;
	parseError?: string;
	checkResultCode: string | null;
	checkResultMsg: string | null;
	checkResultExtValue?: EppResultExtValue;
	batched?: boolean;
	batchCount?: number;
};

/** Runs domain:check commands on a logged-in socket. `keepSession` is false when the session must be closed. */
async function checkOnSession(
	socket: TLSSocket,
	input: KenicCheckInput,
	config: KenicConfig,
): Promise<{ value: KenicCheckResult; keepSession: boolean }> {
	const feeOptions = {
		currency: input.currency,
		periodYears: input.periodYears,
		phase: input.phase,
		subphase: input.subphase,
		includeRestoreFee: input.includeRestoreFee,
	};

	const chunks: string[][] = [];
	for (let i = 0; i < input.domains.length; i += MAX_DOMAINS_PER_EPP_CHECK) {
		chunks.push(input.domains.slice(i, i + MAX_DOMAINS_PER_EPP_CHECK));
	}

	const allRaws: string[] = [];
	const allParsed: Record<string, unknown>[] = [];
	let lastCode = "1000";
	let lastMsg = "Command completed successfully";

	for (const chunk of chunks) {
		const checkXml = input.withFee
			? buildDomainCheckWithFeeXml(chunk, feeOptions)
			: buildDomainCheckXml(chunk);
		sendFrame(socket, checkXml);
		const checkResponseBuffer = await readFrame(socket);
		socket.setTimeout(config.timeoutMs ?? 30_000);
		const checkResponseXml = checkResponseBuffer.toString("utf8");
		allRaws.push(checkResponseXml);

		let chunkParsed: Record<string, unknown>;
		try {
			chunkParsed = parser.parse(checkResponseXml) as Record<string, unknown>;
		} catch (parseError) {
			return {
				keepSession: false,
				value: {
					loginSuccess: true,
					raw: checkResponseXml,
					parsed: null,
					parseError: parseError instanceof Error ? parseError.message : String(parseError),
					checkResultCode: null,
					checkResultMsg: null,
				},
			};
		}

		const chunkResult = getEppResult(chunkParsed);
		lastCode = chunkResult.code;
		lastMsg = chunkResult.msg;
		if (chunkResult.code !== "1000") {
			return {
				keepSession: false,
				value: {
					loginSuccess: true,
					raw: checkResponseXml,
					parsed: chunkParsed,
					normalized: null,
					checkResultCode: chunkResult.code,
					checkResultMsg: chunkResult.msg,
					...(chunkResult.extValue && { checkResultExtValue: chunkResult.extValue }),
				},
			};
		}
		allParsed.push(chunkParsed);
	}

	const parsed = (allParsed.length === 1 ? allParsed[0] : mergeCheckResponses(allParsed)) ?? null;
	const raw = allRaws.join("\n\n");

	let normalized: DomainCheckNormalized | null = null;
	if (input.withFee && parsed) {
		try {
			normalized = normalizeDomainCheckResponse(parsed);
		} catch {
			normalized = [];
		}
	}

	return {
		keepSession: true,
		value: {
			loginSuccess: true,
			raw,
			parsed,
			normalized,
			checkResultCode: lastCode,
			checkResultMsg: lastMsg,
			...(chunks.length > 1 && { batched: true, batchCount: chunks.length }),
		},
	};
}

async function logoutAndClose(socket: TLSSocket) {
	try {
		sendFrame(socket, buildLogoutXml());
		await readFrame(socket);
	} catch {
		// closing anyway
	} finally {
		socket.destroy();
	}
}

/** Opens a TLS connection and logs in. The caller owns the socket and must close or park it. */
async function openLoggedInSession(config: KenicConfig, timeoutMs: number) {
	const socket = await createConnection(config);
	try {
		await readFrame(socket);
		socket.setTimeout(timeoutMs);
		sendFrame(socket, buildLoginXml(config.username, config.password));
		const loginResponseBuffer = await readFrame(socket);
		socket.setTimeout(timeoutMs);
		const loginResponseXml = loginResponseBuffer.toString("utf8");
		const loginParsed = parser.parse(loginResponseXml) as Record<string, unknown>;
		return { socket, loginResult: getEppResult(loginParsed), loginResponseXml };
	} catch (error) {
		socket.destroy();
		throw error;
	}
}

const WARM_UP_MIN_INTERVAL_MS = 3 * 60_000;
let lastKenicWarmUp = 0;

/**
 * Logs in ahead of a search (called when a visitor opens the domain page or starts typing).
 * At most once every few minutes per process so bots cannot make us log in repeatedly; never throws.
 */
export async function warmUpKenic(): Promise<boolean> {
	if (hasLiveWarmSession()) return true;
	if (Date.now() - lastKenicWarmUp < WARM_UP_MIN_INTERVAL_MS) return false;
	lastKenicWarmUp = Date.now();
	return withKenicDomainCheckLock(async () => {
		if (hasLiveWarmSession()) return true;
		closeWarmSession();
		try {
			const config = getKenicEppConfig(true);
			const { socket, loginResult } = await openLoggedInSession(config, config.timeoutMs ?? 30_000);
			if (loginResult.code !== "1000") {
				socket.destroy();
				return false;
			}
			parkWarmSession(socket);
			return true;
		} catch (error) {
			console.warn("[KENIC EPP domainCheck] warm-up login failed", {
				error: error instanceof Error ? error.message : String(error),
			});
			return false;
		}
	});
}

async function runKenicDomainCheck(input: KenicCheckInput): Promise<KenicCheckResult> {
	const config = getKenicEppConfig(true);
	const timeoutMs = config.timeoutMs ?? 30_000;

	const warm = takeWarmSession(timeoutMs);
	if (warm) {
		try {
			const { value, keepSession } = await checkOnSession(warm, input, config);
			if (keepSession) parkWarmSession(warm);
			else await logoutAndClose(warm);
			return value;
		} catch (error) {
			warm.destroy();
			console.warn("[KENIC EPP domainCheck] warm session failed, reconnecting", {
				error: error instanceof Error ? error.message : String(error),
			});
		}
	}

	const requestedRetries = Number.isNaN(Number(process.env.KENIC_EPP_MAX_RETRIES))
		? DEFAULT_MAX_RETRIES
		: Number(process.env.KENIC_EPP_MAX_RETRIES ?? DEFAULT_MAX_RETRIES);
	// Gentler, fewer retries: clamp between 1 and 2 (default 2).
	const maxRetries = Math.min(Math.max(1, requestedRetries), 2);
	let lastError: unknown = null;

	for (let attempt = 0; attempt < maxRetries; attempt++) {
		let socket: TLSSocket | undefined;
		let parked = false;
		try {
			const session = await openLoggedInSession(config, timeoutMs);
			socket = session.socket;
			const { loginResult, loginResponseXml } = session;
			if (loginResult.code !== "1000") {
				return {
					loginSuccess: false,
					loginResultCode: loginResult.code,
					loginResultMsg: loginResult.msg,
					...(loginResult.extValue && { loginResultExtValue: loginResult.extValue }),
					raw: loginResponseXml,
					parsed: null,
					checkResultCode: null,
					checkResultMsg: null,
				};
			}

			const { value, keepSession } = await checkOnSession(socket, input, config);
			if (keepSession) {
				parkWarmSession(socket);
				parked = true;
			} else {
				sendFrame(socket, buildLogoutXml());
				await readFrame(socket);
			}
			return value;
		} catch (error) {
			lastError = error;
			console.error("[KENIC EPP domainCheck] attempt failed", {
				attempt: attempt + 1,
				maxRetries,
				domainCount: input.domains.length,
				withFee: input.withFee,
				error: error instanceof Error ? error.message : String(error),
			});
			if (error instanceof TRPCError) throw error;
			const message = error instanceof Error ? error.message : String(error);
			if (message.includes("KENIC_EPP_USERNAME") || message.includes("KENIC_EPP_PASSWORD")) {
				// Setup problem on our side (already logged above); the visitor gets a plain message.
				throw new TRPCError({
					code: "SERVICE_UNAVAILABLE",
					message: KENIC_CHECK_UNAVAILABLE_MESSAGE,
				});
			}
			const retryable = isRetryableEppError(error);
			const isLastAttempt = attempt === maxRetries - 1;
			if (!retryable || isLastAttempt) {
				const isTimeout = message.toLowerCase().includes("timeout");
				const isRefused =
					message.toLowerCase().includes("econnrefused") ||
					message.toLowerCase().includes("connection refused");
				const isTlsError =
					message.toLowerCase().includes("certificate") ||
					message.toLowerCase().includes("tls") ||
					message.toLowerCase().includes("ssl");
				throw new TRPCError({
					code:
						isTimeout
							? "TIMEOUT"
							: isRefused || isTlsError
								? "SERVICE_UNAVAILABLE"
								: "INTERNAL_SERVER_ERROR",
					// The technical reason was already logged above; the visitor only gets a plain message.
					message: KENIC_CHECK_UNAVAILABLE_MESSAGE,
					cause: error,
				});
			}
			// Gentler backoff: fixed small delay between retries (e.g. 700ms)
			await new Promise((r) => setTimeout(r, 700));
		} finally {
			if (!parked) socket?.destroy();
		}
	}

	throw new TRPCError({
		code: "INTERNAL_SERVER_ERROR",
		message: KENIC_CHECK_UNAVAILABLE_MESSAGE,
		cause: lastError,
	});
}

/**
 * KENIC EPP domain check router.
 * Connects, logs in, sends domain:check and returns only the cleaned-up availability rows.
 * The registry's raw reply never leaves the server (this check is public).
 */
export const kenicDomainCheckRouter = router({
	/**
	 * Gets both registries ready before the visitor presses Search. Takes no input, returns only
	 * whether each one is ready, and is throttled per process inside the warm-up helpers.
	 */
	warm: publicProcedure.mutation(async () => {
		const [kenic, openProvider] = await Promise.all([warmUpKenic(), warmUpOpenProvider()]);
		return { kenic, openProvider };
	}),
	/**
	 * Check availability of one or more .ke domains.
	 * Optionally request pricing via EPP fee extension (RFC 8748); server may return fee:chkData in response.extension.
	 * Input: { domains, withFee?, currency?, periodYears? }.
	 * Returns `{ normalized }`: one row per domain (and fee data when withFee and the server supports it).
	 */
	check: publicProcedure
		.input(
			z.object({
				domains: z.array(z.string().min(1)).min(1).max(100),
				/** Include fee extension in check to request create/renew/transfer pricing. */
				withFee: z.boolean().optional().default(false),
				/** Currency for fee query (e.g. "USD", "KES"). Omit for server default. */
				currency: z.string().length(3).optional(),
				/** Registration period in years for fee query. Default 1. */
				periodYears: z.number().int().min(1).max(10).optional().default(1),
				/** Launch phase (RFC 8334): e.g. "sunrise", "landrush", "open", "claims". Omit for current phase. */
				phase: z.string().min(1).optional(),
				/** Launch subphase (RFC 8334): e.g. "landrush", "open". Use with phase. */
				subphase: z.string().min(1).optional(),
				/** Request restore/redemption fee in fee response (RGP). */
				includeRestoreFee: z.boolean().optional().default(false),
			})
		)
		.mutation(async ({ input }) => {
			const validation = validateKenicDomains(input.domains);
			if (!validation.valid) {
				const invalidDomains = "invalidDomains" in validation ? validation.invalidDomains : [];
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: `Only KENIC TLDs are supported. Non-KENIC domains: ${invalidDomains.join(", ")}. Use kenic.tlds.list for supported TLDs.`,
					cause: { invalidDomains },
				});
			}

			const key = checkCacheKey(input);
			const cached = checkResultCache.get(key);
			if (cached && cached.expiresAt > Date.now()) return toPublicKenicCheckResult(cached.value);
			const pending = inFlightChecks.get(key);
			if (pending) return toPublicKenicCheckResult(await pending);

			const run = withKenicDomainCheckLock(() => runKenicDomainCheck(input)).then((value) => {
				if (value.loginSuccess && value.checkResultCode === "1000") {
					rememberCheckResult(key, value);
				}
				return value;
			});
			inFlightChecks.set(key, run);
			try {
				return toPublicKenicCheckResult(await run);
			} finally {
				inFlightChecks.delete(key);
			}
		}),
});
