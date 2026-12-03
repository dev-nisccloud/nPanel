/**
 * Meta (Facebook/Instagram) OAuth Provider Client
 * Handles Graph API v26.0 interactions for customer OAuth
 *
 * Supports:
 * - Facebook Pages
 * - Instagram Business Accounts
 * - Ad Accounts
 * - Business Manager
 * - Pixels
 * - Catalogs
 */
import { type OAuthErrorDetails } from "./oauth-error-handler";
/**
 * Scopes this Meta app can grant today.
 * Facebook rejects the login dialog when a requested permission is not added
 * to the app and marked ready for testing. Page publishing, Instagram, email,
 * and the retired read_insights permission are left off until those use cases
 * are enabled. ads_read already covers campaign insights.
 */
export declare const META_OAUTH_SCOPES: {
    readonly pages: readonly ["pages_show_list", "pages_read_engagement"];
    readonly instagram: readonly ["instagram_basic"];
    readonly ads: readonly ["ads_read", "ads_management", "business_management", "catalog_management"];
    readonly basic: readonly ["public_profile"];
};
/**
 * Get all required scopes as flat array
 */
export declare function getAllMetaScopes(): string[];
/** Page list and Page insights. Kept off the ad-account login. */
export declare function getFacebookPageScopes(): string[];
/**
 * Platform asset returned from Meta API
 */
export interface MetaPlatformAsset {
    platformAssetId: string;
    assetType: "facebook_page" | "instagram_business_account" | "meta_ad_account" | "meta_business_manager" | "meta_pixel" | "meta_catalog";
    name: string;
    username?: string;
    profilePictureUrl?: string;
    description?: string;
    permissions?: string[];
    capabilities?: Record<string, boolean>;
    businessId?: string;
    businessName?: string;
    parentAssetId?: string;
    accountAccessToken?: string;
    accountTokenExpiresAt?: number;
    metadata?: Record<string, unknown>;
}
/**
 * User profile from Meta
 */
export interface MetaUserProfile {
    platformUserId: string;
    displayName: string;
    email?: string;
    profilePictureUrl?: string;
}
/**
 * Token response from Meta OAuth
 */
export interface MetaTokenResponse {
    accessToken: string;
    expiresIn: number;
    tokenType: string;
}
export type FacebookPageProfile = {
    name: string | null;
    username: string | null;
    about: string | null;
    description: string | null;
    category: string | null;
    categories: string[];
    link: string | null;
    website: string | null;
    phone: string | null;
    emails: string[];
    whatsapp: string | null;
    address: string | null;
    hours: string[];
    isPublished: boolean | null;
    verificationStatus: string | null;
    likes: number | null;
    followers: number | null;
    rating: number | null;
    ratingCount: number | null;
    founded: string | null;
    companyOverview: string | null;
    mission: string | null;
    products: string | null;
    generalInfo: string | null;
    instagramUsername: string | null;
    coverUrl: string | null;
    pictureUrl: string | null;
};
export type FacebookPagePost = {
    id: string;
    message: string | null;
    createdTime: string | null;
    permalink: string | null;
    pictureUrl: string | null;
    reactions: number | null;
    comments: number | null;
    shares: number | null;
};
export type FacebookPageInsights = {
    followers: number | null;
    views: number;
    viewers: number;
    engagements: number;
    pageVisits: number;
    buttonClicks: number;
    newFollows: number;
    unfollows: number;
    viewsFromAds: number | null;
    viewsOrganic: number | null;
    viewsFromFollowers: number | null;
    viewsFromNonFollowers: number | null;
    reactions: {
        like: number;
        love: number;
        haha: number;
        wow: number;
        sad: number;
        angry: number;
    };
    series: Array<{
        date: string;
        views: number;
        viewers: number;
        engagements: number;
        visits: number;
        newFollows: number;
        unfollows: number;
    }>;
    unavailable: string[];
};
/**
 * Meta provider client for OAuth and API operations
 */
export declare class MetaOAuthProvider {
    private readonly apiVersion;
    private readonly graphBaseUrl;
    constructor();
    /**
     * Generate OAuth authorization URL
     */
    generateAuthUrl(params: {
        redirectUri: string;
        state: string;
        scopes?: string[];
    }): string;
    /**
     * Exchange authorization code for access token
     */
    exchangeCodeForToken(params: {
        code: string;
        redirectUri: string;
    }): Promise<MetaTokenResponse>;
    /**
     * Fetch user profile information
     */
    fetchUserProfile(accessToken: string): Promise<MetaUserProfile>;
    /**
     * Verify granted scopes match required scopes
     */
    verifyScopes(accessToken: string, requiredScopes: string[]): Promise<boolean>;
    /**
     * Facebook pages and Marketing API ad accounts.
     * Instagram uses fetchInstagramAdAccounts instead.
     */
    fetchFacebookAssets(accessToken: string): Promise<MetaPlatformAsset[]>;
    fetchAllAssets(accessToken: string): Promise<MetaPlatformAsset[]>;
    /**
     * Pages the user can manage. Uses /me/accounts so a pages-only token
     * does not need Business Manager access.
     */
    fetchFacebookPages(accessToken: string): Promise<MetaPlatformAsset[]>;
    /**
     * Ad accounts an Instagram professional account is allowed to advertise with.
     * GET /{ig-user-id}/authorized_adaccounts?business={business-id}
     */
    fetchInstagramAdAccounts(accessToken: string): Promise<MetaPlatformAsset[]>;
    /**
     * Fetch Facebook Pages
     */
    private fetchPages;
    /**
     * Every ad account the token can see.
     * /me/adaccounts is only the user's personal roles. A Business Manager portfolio
     * also includes owned accounts, client accounts, asset-group accounts, and
     * accounts on child businesses.
     */
    private fetchAdAccounts;
    private fetchEdge;
    private collectAdAccount;
    /**
     * Ad accounts a business has authorized for an Instagram professional account.
     * GET /{ig-user-id}/authorized_adaccounts?business={business-id}
     */
    private fetchInstagramAuthorizedAdAccounts;
    /**
     * Fetch Business Managers
     */
    private fetchBusinesses;
    /**
     * Internal: Fetch businesses as raw data
     */
    private fetchBusinessesInternal;
    /**
     * Fetch Instagram accounts linked to pages
     */
    private fetchInstagramAccounts;
    /**
     * Generic paginated fetch helper
     */
    private fetchPaginated;
    /**
     * Fetch with error handling
     */
    private fetchWithErrorHandling;
    /**
     * Handle error response from Graph API
     */
    private handleErrorResponse;
    /**
     * Get Meta App ID from environment
     */
    private getAppId;
    /**
     * Page profile fields.
     * https://developers.facebook.com/docs/graph-api/reference/page/
     * Each group is requested on its own so one rejected field does not blank the Page.
     */
    fetchPageProfile(pageId: string, pageAccessToken: string): Promise<FacebookPageProfile>;
    /**
     * Recent published posts, with reaction, comment, and share counts.
     * https://developers.facebook.com/docs/graph-api/reference/page/feed/
     */
    fetchRecentPagePosts(pageId: string, pageAccessToken: string): Promise<FacebookPagePost[]>;
    /**
     * Page insights for a date window.
     * https://developers.facebook.com/docs/graph-api/reference/page/insights/
     * Views use page_media_view. Older impression metrics are deprecated.
     */
    fetchPageInsights(pageId: string, pageAccessToken: string, since: number, until: number): Promise<FacebookPageInsights>;
    private insightGroup;
    private pageFieldGroup;
    private graphGet;
    /**
     * Get Meta App Secret from environment
     */
    private getAppSecret;
}
/**
 * Custom error class for Meta provider
 */
export declare class MetaProviderError extends Error {
    readonly details: OAuthErrorDetails;
    constructor(details: OAuthErrorDetails);
}
