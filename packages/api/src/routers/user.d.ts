export declare const userRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("..").Context;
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
    getDisplayCurrencyPreference: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            currency: "KES" | "USD" | null;
            updatedAt: Date | null;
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
    updateDisplayCurrencyPreference: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            currency: "KES" | "USD";
        };
        output: {
            currency: "KES" | "USD" | null;
            updatedAt: Date | null;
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
    getNotificationPreferences: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            notificationSoundEnabled: boolean;
            browserNotificationsEnabled: boolean;
            notificationSoundVolume: number;
            browserNotificationPermission: "default" | "granted" | "denied" | null;
            notificationPreferencesUpdatedAt: Date | null;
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
    updateNotificationPreferences: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            notificationSoundEnabled?: boolean | undefined;
            browserNotificationsEnabled?: boolean | undefined;
            notificationSoundVolume?: number | undefined;
            browserNotificationPermission?: "default" | "granted" | "denied" | undefined;
        };
        output: {
            notificationSoundEnabled: boolean;
            browserNotificationsEnabled: boolean;
            notificationSoundVolume: number;
            browserNotificationPermission: "default" | "granted" | "denied" | null;
            notificationPreferencesUpdatedAt: Date | null;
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
    getEmailPreferences: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            generalEmailsAccepted: boolean | null;
            invoiceEmailsAccepted: boolean | null;
            supportEmailsAccepted: boolean | null;
            productEmailsAccepted: boolean | null;
            domainEmailsAccepted: boolean | null;
            affiliateEmailsAccepted: boolean | null;
            marketingEmailsAccepted: boolean | null;
            smsMarketingAccepted: boolean | null;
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
    updateEmailPreferences: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            generalEmailsAccepted?: boolean | null | undefined;
            invoiceEmailsAccepted?: boolean | null | undefined;
            supportEmailsAccepted?: boolean | null | undefined;
            productEmailsAccepted?: boolean | null | undefined;
            domainEmailsAccepted?: boolean | null | undefined;
            affiliateEmailsAccepted?: boolean | null | undefined;
            marketingEmailsAccepted?: boolean | null | undefined;
            smsMarketingAccepted?: boolean | null | undefined;
        };
        output: {
            generalEmailsAccepted: boolean | null;
            invoiceEmailsAccepted: boolean | null;
            supportEmailsAccepted: boolean | null;
            productEmailsAccepted: boolean | null;
            domainEmailsAccepted: boolean | null;
            affiliateEmailsAccepted: boolean | null;
            marketingEmailsAccepted: boolean | null;
            smsMarketingAccepted: boolean | null;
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
