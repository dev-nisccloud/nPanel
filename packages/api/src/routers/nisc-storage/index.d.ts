export declare const niscStorageRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    plans: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
            description: string | null;
            price: string | null;
            currency: string | null;
            billingCycle: string | null;
            quotaBytes: string;
            maxObjectBytes: string;
            highlights: unknown;
            isPopular: boolean;
            isRecommended: boolean;
        }[];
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
    capacity: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            quotaBytes?: string | undefined;
            productPlanId?: string | undefined;
            resourceId?: string | undefined;
        };
        output: import("../../lib/nisc-storage/lifecycle").StorageCapacity;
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId?: string | undefined;
            kind?: "CUSTOMER" | "INTERNAL" | undefined;
            search?: string | undefined;
            liveOnly?: boolean | undefined;
            cursor?: string | undefined;
        };
        output: {
            items: {
                teamName: string | null;
                teamSlug: string | null;
                planName: string | null;
                id: string;
                kind: string;
                label: string | null;
                teamId: string | null;
                subscriptionId: string | null;
                productPlanId: string | null;
                status: string;
                quotaBytes: string;
                maxObjectBytes: string;
                usedBytes: string;
                encryptionStatus: string;
                quotaSyncStatus: string;
                bucketName: string | null;
                bucketNameSource: string | null;
                accessKeyId: string | null;
                suspendedAt: Date | null;
                deletionScheduledAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            }[];
            nextCursor: string | null;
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
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            planName: string | null;
            teamName: string | null;
            teamSlug: string | null;
            id: string;
            kind: string;
            label: string | null;
            teamId: string | null;
            subscriptionId: string | null;
            productPlanId: string | null;
            status: string;
            quotaBytes: string;
            maxObjectBytes: string;
            usedBytes: string;
            encryptionStatus: string;
            quotaSyncStatus: string;
            bucketName: string | null;
            bucketNameSource: string | null;
            accessKeyId: string | null;
            suspendedAt: Date | null;
            deletionScheduledAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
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
    createInternal: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            bucketName: string;
            quotaBytes: string;
            label?: string | undefined;
            maxObjectBytes?: string | undefined;
        };
        output: {
            planName: null;
            credentials: {
                accessKeyId: string;
                secretAccessKey: string;
            } | null;
            id: string;
            kind: string;
            label: string | null;
            teamId: string | null;
            subscriptionId: string | null;
            productPlanId: string | null;
            status: string;
            quotaBytes: string;
            maxObjectBytes: string;
            usedBytes: string;
            encryptionStatus: string;
            quotaSyncStatus: string;
            bucketName: string | null;
            bucketNameSource: string | null;
            accessKeyId: string | null;
            suspendedAt: Date | null;
            deletionScheduledAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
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
    updateInternal: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            label?: string | undefined;
            quotaBytes?: string | undefined;
            maxObjectBytes?: string | undefined;
        };
        output: {
            ok: true;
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
    provision: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            teamId: string;
            productPlanId: string;
        };
        output: {
            credentials: {
                accessKeyId: string;
                secretAccessKey: string;
            } | null;
            id: string;
            kind: string;
            label: string | null;
            teamId: string | null;
            subscriptionId: string | null;
            productPlanId: string | null;
            status: string;
            quotaBytes: string;
            maxObjectBytes: string;
            usedBytes: string;
            encryptionStatus: string;
            quotaSyncStatus: string;
            bucketName: string | null;
            bucketNameSource: string | null;
            accessKeyId: string | null;
            suspendedAt: Date | null;
            deletionScheduledAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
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
    changePlan: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            productPlanId: string;
        };
        output: {
            ok: true;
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
    suspend: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            ok: true;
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
    resume: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            ok: true;
            credentials: {
                accessKeyId: string;
                secretAccessKey: string;
            };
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
    revealCredentials: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            accessKeyId: string;
            secretAccessKey: string;
            bucketName: string;
            endpoint: string;
            region: string;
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
    rotateCredentials: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            accessKeyId: string;
            secretAccessKey: string;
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
    beginDeletion: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            ok: true;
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
    cancelDeletion: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            ok: true;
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
    deleteNow: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            complete: boolean;
            deleted: number;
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
    continueDeletion: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            complete: boolean;
            deleted: number;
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
    syncUsage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            usedBytes: string;
            partial: boolean;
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
    health: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            ok: boolean;
            encryption: string | null;
            quotaBytes: string | null;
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
    listGrants: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            resourceId: string;
        };
        output: {
            scope: "full";
            grants: {
                id: string;
                teamMemberId: string;
                prefix: string;
                canList: boolean;
                canGet: boolean;
                canPut: boolean;
                canDelete: boolean;
                memberRole: string;
                userId: string;
            }[];
        } | {
            scope: "own";
            grants: {
                id: string;
                teamMemberId: string;
                prefix: string;
                canList: boolean;
                canGet: boolean;
                canPut: boolean;
                canDelete: boolean;
                memberRole: string;
                userId: string;
            }[];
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
    setFolderGrant: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            teamMemberId: string;
            prefix: string;
            canList: boolean;
            canGet: boolean;
            canPut: boolean;
            canDelete: boolean;
        };
        output: {
            ok: true;
            removed: true;
        } | {
            ok: true;
            removed: false;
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
    removeFolderGrant: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            grantId: string;
        };
        output: {
            ok: true;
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
    listObjects: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            resourceId: string;
            prefix?: string | undefined;
            maxKeys?: number | undefined;
            cursor?: string | undefined;
        };
        output: {
            folders: {
                prefix: string;
            }[];
            files: {
                key: string;
                size: number;
                lastModified: string | null;
            }[];
            nextToken: string | null;
            prefix: string;
            canPut: boolean;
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
    createFolder: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            prefix: string;
        };
        output: {
            prefix: string;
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
    createUploadUrl: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            fileName: string;
            contentType: string;
            fileSize: number;
            prefix?: string | undefined;
        };
        output: {
            key: string;
            uploadUrl: string;
            expiresInSeconds: number;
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
    cancelUpload: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            key: string;
        };
        output: {
            key: string;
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
    completeUpload: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            key: string;
        };
        output: {
            key: string;
            size: number;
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
    createDownloadUrl: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            key: string;
        };
        output: {
            key: string;
            downloadUrl: string;
            size: number;
            expiresInSeconds: number;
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
    deleteObject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            key: string;
        };
        output: {
            key: string;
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
    deletePrefix: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            prefix: string;
        };
        output: {
            prefix: string;
            deleted: number;
            complete: boolean;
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
    moveObject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            sourceKey: string;
            destinationName: string;
            destinationPrefix?: string | undefined;
        };
        output: {
            key: string;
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
    renamePrefix: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            prefix: string;
            name: string;
            continueToken?: string | undefined;
        };
        output: {
            prefix: string;
            complete: boolean;
            continueToken: null;
        } | {
            prefix: string;
            complete: boolean;
            continueToken: string;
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
    extractZip: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            key: string;
            destinationPrefix?: string | undefined;
        };
        output: {
            extracted: number;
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
    downloadZip: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            resourceId: string;
            keys: string[];
        };
        output: {
            downloadUrl: string;
            size: number;
            expiresInSeconds: number;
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
