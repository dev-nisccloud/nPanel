import { type FtpDownloadCredentials } from "./ftp-download";
export declare const FTP_UPLOAD_MAX_BYTES: number;
export declare const FTP_EXTRACT_MAX_BYTES: number;
export type FtpUploadTicket = {
    uid: string;
    exp: number;
    remotePath: string;
    maxBytes: number;
    credentials: FtpDownloadCredentials;
};
export type FtpExtractTicket = {
    uid: string;
    exp: number;
    zipPath: string;
    extractTo: string;
    overwrite: boolean;
    maxBytes: number;
    credentials: FtpDownloadCredentials;
};
export type FtpExtractResult = {
    success: true;
    extractedCount: number;
    failedCount: number;
    failedFiles: string[];
    message: string;
};
export declare function createFtpUploadUrl(ticket: Omit<FtpUploadTicket, "exp">): string;
export declare function openFtpUploadTicket(token: string): FtpUploadTicket | null;
export declare function createFtpExtractUrl(ticket: Omit<FtpExtractTicket, "exp">): string;
export declare function openFtpExtractTicket(token: string): FtpExtractTicket | null;
export declare function safeRemotePath(path: string): string | null;
export declare function receiveFtpUpload(ticket: FtpUploadTicket, body: ReadableStream<Uint8Array> | null, contentLength: number | null, revealDetails: boolean): Promise<Response>;
export declare function runFtpExtract(ticket: FtpExtractTicket, revealDetails: boolean): Promise<Response>;
