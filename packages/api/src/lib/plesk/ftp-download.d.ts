import { Client } from "basic-ftp";
export declare const FTP_PUBLIC_ERROR_MESSAGE = "An error occurred. Please try again later or contact support.";
export type FtpDownloadCredentials = {
    host: string;
    port: number;
    user: string;
    password: string;
    secure: boolean;
    timeout: number;
};
export type FtpDownloadTicket = {
    uid: string;
    exp: number;
    kind: "file" | "folder" | "text" | "preview";
    filename: string;
    remotePath: string;
    folderName?: string;
    maxBytes?: number;
    credentials: FtpDownloadCredentials;
};
export declare function sealFtpTicket(purpose: string, payload: Record<string, unknown>, ttlMs: number): string;
export declare function openFtpTicket<T>(purpose: string, token: string): T | null;
export declare function createFtpDownloadUrl(ticket: Omit<FtpDownloadTicket, "exp">): string;
export declare function openFtpDownloadTicket(token: string): FtpDownloadTicket | null;
export declare function safeFtpDownloadName(name: string | undefined, fallback: string): string;
export declare function isOptionalFtpSizeError(error: unknown): boolean;
export declare function connectFtp(credentials: FtpDownloadCredentials): Promise<Client>;
export declare function respondToFtpDownload(ticket: FtpDownloadTicket, revealDetails: boolean): Promise<Response>;
