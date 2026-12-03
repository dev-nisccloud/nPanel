import { type BetterAuthOptions } from "better-auth";
export declare const auth: import("better-auth").Auth<BetterAuthOptions>;
/** Single-use "set your password" link for accounts created by Nisc HQ staff. */
export declare function createSetPasswordLink(userId: string): Promise<string>;
