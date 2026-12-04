export declare function signedFetch(options: {
    method: string;
    url: URL;
    service: "s3" | "iam";
    region: string;
    accessKey: string;
    secretKey: string;
    body?: string;
    headers?: Record<string, string>;
    timeoutMs?: number;
}): Promise<Response>;
