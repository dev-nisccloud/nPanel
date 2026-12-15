import { createHash, randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import {
	DeleteObjectCommand,
	GetObjectCommand,
	ListObjectsV2Command,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import {
	getObjectStorageConfig,
	getPublicObjectUrl,
	type ObjectStorageConfig,
} from "./config";

let cachedClient: S3Client | null = null;
let cachedConfig: ObjectStorageConfig | null = null;

function getClient(): { client: S3Client; config: ObjectStorageConfig } {
	const config = getObjectStorageConfig();
	if (!cachedClient || cachedConfig !== config) {
		cachedClient = new S3Client({
			endpoint: config.endpoint,
			region: config.region,
			credentials: {
				accessKeyId: config.accessKey,
				secretAccessKey: config.secretKey,
			},
			forcePathStyle: true,
		});
		cachedConfig = config;
	}
	return { client: cachedClient, config };
}

export function sanitizeFileName(fileName: string): string {
	const base = fileName.split(/[/\\]/).pop() ?? "file";
	const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");
	return cleaned.slice(0, 180) || "file";
}

export function buildObjectKey(params: {
	prefix: string;
	fileName: string;
	userId?: string;
}): string {
	const safePrefix = params.prefix.replace(/^\/+|\/+$/g, "") || "uploads";
	const userSegment = params.userId?.trim() ? `${params.userId}/` : "";
	const safeName = sanitizeFileName(params.fileName);
	return `${safePrefix}/${userSegment}${randomUUID()}-${safeName}`;
}

export async function putObjectBuffer(params: {
	key: string;
	body: Buffer | Uint8Array;
	contentType: string;
}): Promise<{ key: string; publicUrl: string }> {
	const { client, config } = getClient();
	await client.send(
		new PutObjectCommand({
			Bucket: config.bucket,
			Key: params.key,
			Body: params.body,
			ContentType: params.contentType,
		}),
	);
	return { key: params.key, publicUrl: getPublicObjectUrl(params.key) };
}

export class ObjectStorageLimitError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ObjectStorageLimitError";
	}
}

function isMissingObject(error: unknown): boolean {
	if (!error || typeof error !== "object") return false;
	const name = "name" in error ? String(error.name) : "";
	const status =
		"$metadata" in error && error.$metadata && typeof error.$metadata === "object"
			? Number((error.$metadata as { httpStatusCode?: number }).httpStatusCode)
			: 0;
	return name === "NoSuchKey" || name === "NotFound" || status === 404;
}

/** Streams a release file to object storage and returns its sha256. The body is not buffered. */
export async function putHashedObjectStream(params: {
	key: string;
	body: ReadableStream<Uint8Array>;
	contentType: string;
	contentLength: number;
	maxBytes: number;
}): Promise<{ sha256: string; size: number }> {
	if (!Number.isSafeInteger(params.contentLength) || params.contentLength <= 0) {
		throw new ObjectStorageLimitError("This file is empty.");
	}
	if (params.contentLength > params.maxBytes) {
		throw new ObjectStorageLimitError("This file is too large.");
	}

	const { client, config } = getClient();
	const hash = createHash("sha256");
	const state = { size: 0 };
	const body = Readable.from(
		(async function* () {
			const reader = params.body.getReader();
			try {
				while (true) {
					const { done, value } = await reader.read();
					if (done) return;
					state.size += value.byteLength;
					if (state.size > params.maxBytes) {
						throw new ObjectStorageLimitError("This file is too large.");
					}
					hash.update(value);
					yield value;
				}
			} finally {
				reader.releaseLock();
			}
		})(),
	);

	try {
		await client.send(
			new PutObjectCommand({
				Bucket: config.bucket,
				Key: params.key,
				Body: body,
				ContentType: params.contentType,
				ContentLength: params.contentLength,
			}),
			{ abortSignal: AbortSignal.timeout(15 * 60 * 1000) },
		);
	} catch (error) {
		await client
			.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: params.key }))
			.catch(() => undefined);
		if (error instanceof ObjectStorageLimitError) throw error;
		throw error;
	}

	if (state.size !== params.contentLength) {
		await client
			.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: params.key }))
			.catch(() => undefined);
		throw new ObjectStorageLimitError("The upload size did not match.");
	}

	return { sha256: hash.digest("hex"), size: state.size };
}

export async function openObjectStream(key: string): Promise<{
	stream: ReadableStream<Uint8Array>;
	contentType: string;
	contentLength: number | null;
} | null> {
	const { client, config } = getClient();
	try {
		const response = await client.send(
			new GetObjectCommand({
				Bucket: config.bucket,
				Key: key,
			}),
		);
		if (!response.Body) return null;
		return {
			stream: response.Body.transformToWebStream(),
			contentType: response.ContentType || "application/octet-stream",
			contentLength: typeof response.ContentLength === "number" ? response.ContentLength : null,
		};
	} catch (error) {
		if (isMissingObject(error)) return null;
		throw error;
	}
}

export async function getObjectBuffer(key: string): Promise<Buffer> {
	const { client, config } = getClient();
	const response = await client.send(
		new GetObjectCommand({
			Bucket: config.bucket,
			Key: key,
		}),
	);
	const bytes = await response.Body?.transformToByteArray();
	if (!bytes) throw new Error("Stored file was empty");
	return Buffer.from(bytes);
}

export async function createPresignedUploadUrl(params: {
	key: string;
	contentType: string;
	expiresInSeconds?: number;
}): Promise<{ uploadUrl: string; key: string; publicUrl: string }> {
	const { client, config } = getClient();
	const command = new PutObjectCommand({
		Bucket: config.bucket,
		Key: params.key,
		ContentType: params.contentType,
	});

	const uploadUrl = await getSignedUrl(client, command, {
		expiresIn: params.expiresInSeconds ?? 3600,
	});

	return {
		uploadUrl,
		key: params.key,
		publicUrl: getPublicObjectUrl(params.key),
	};
}

export async function deleteObject(key: string): Promise<void> {
	const { client, config } = getClient();
	await client.send(
		new DeleteObjectCommand({
			Bucket: config.bucket,
			Key: key,
		}),
	);
}

export type ListedObject = {
	key: string;
	size: number;
	lastModified: string | null;
	publicUrl: string;
};

export async function listObjects(params: {
	prefix: string;
	maxKeys?: number;
}): Promise<ListedObject[]> {
	const { client, config } = getClient();
	const prefix = params.prefix.replace(/^\/+/, "");
	const response = await client.send(
		new ListObjectsV2Command({
			Bucket: config.bucket,
			Prefix: prefix,
			MaxKeys: params.maxKeys ?? 50,
		}),
	);

	return (response.Contents ?? [])
		.filter((item): item is NonNullable<typeof item> & { Key: string } => Boolean(item.Key))
		.map((item) => ({
			key: item.Key,
			size: item.Size ?? 0,
			lastModified: item.LastModified?.toISOString() ?? null,
			publicUrl: getPublicObjectUrl(item.Key),
		}))
		.sort((a, b) => (b.lastModified ?? "").localeCompare(a.lastModified ?? ""));
}
