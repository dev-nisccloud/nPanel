/** The file manager may only open our shared hosting FTP service, never an address from the browser. */
export declare function sharedHostingFtpAllowed(host: string, port: number): boolean;
export declare class FtpTargetRejectedError extends Error {
    constructor();
}
export declare function assertSharedHostingFtpTarget(host: string, port: number): void;
