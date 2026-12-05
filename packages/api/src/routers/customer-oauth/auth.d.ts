/**
 * Customer OAuth Authentication Router
 * Handles OAuth flow initiation, callback, and reconnection
 */
import { type MetaUserProfile } from "../../lib/meta-oauth-provider";
/** What the account picker may see. The page token stays on the server. */
type PublicSelectableAsset = {
    platformAssetId: string;
    assetType: string;
    name: string;
    username: string | null;
    profilePictureUrl: string | null;
    description: string | null;
    businessId: string | null;
    businessName: string | null;
    metadata: {
        currency?: unknown;
    } | null;
};
export declare const customerOAuthAuthRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../..").Context;
    meta: object;
    errorShape: {
        message: string;
        data: {
            stack: string | undefined;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
        };
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    /**
     * Initiate OAuth flow for a platform
     * Step 1: Generate state token and redirect URL
     */
    initiateOAuth: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            platform: "meta_facebook" | "google_ads" | "linkedin_ads" | "meta_facebook_pages";
            flowType?: "connect" | "reconnect" | "add_assets" | undefined;
            reconnectConnectionId?: string | undefined;
            returnUrl?: string | undefined;
        };
        output: {
            authUrl: string;
            stateToken: string;
            expiresAt: Date;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Handle OAuth callback
     * Step 2: Verify state, exchange code for token, fetch user profile and assets
     */
    handleCallback: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            platform: "meta_facebook" | "google_ads" | "linkedin_ads";
            code: string;
            state: string;
        };
        output: {
            success: boolean;
            connectionId: string;
            requiresAccountSelection: boolean;
            profile: MetaUserProfile;
            returnUrl: string | null;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Fetch available assets from platform (for account selection)
     * Step 3: Show user what assets they can import
     */
    fetchAvailableAssets: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            connectionId: string;
            assetPlatform?: "meta_facebook" | "meta_instagram" | undefined;
        };
        output: {
            assets: PublicSelectableAsset[];
            expiresAt: Date | null;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Complete account selection
     * Step 4: User selects which assets to import
     */
    completeAccountSelection: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            connectionId: string;
            selectedAssetIds: string[];
            assetPlatform?: "meta_facebook" | "meta_instagram" | undefined;
        };
        output: {
            success: boolean;
            importedAssets: any[];
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Disconnect OAuth connection
     * Marks connection as revoked and deactivates assets
     */
    disconnect: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            connectionId: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
}>>;
export {};
