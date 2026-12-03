export declare const ftpRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    testConnection: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            host: string;
            user: string;
            password: string;
            port?: number | undefined;
            secure?: boolean | undefined;
            timeout?: number | undefined;
        };
        output: {
            success: boolean;
            currentPath: string;
            message: string;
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            path?: string | undefined;
        };
        output: {
            success: boolean;
            data: {
                name: string;
                type: "file" | "directory";
                size?: number | undefined;
                date?: string | undefined;
                permissions?: any;
                owner?: string | undefined;
                group?: string | undefined;
            }[];
            path: string;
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
    pwd: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
        };
        output: {
            success: boolean;
            data: string;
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
    cd: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            path: string;
        };
        output: {
            success: boolean;
            data: string;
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
    getFileInfo: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            path: string;
        };
        output: {
            success: boolean;
            data: {
                path: string;
                size: number;
                lastModified: Date;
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
    upload: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            localPath: string;
            remotePath: string;
        };
        output: {
            success: boolean;
            message: string;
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
    uploadFile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            fileName: string;
            remotePath: string;
            size: number;
        };
        output: {
            success: true;
            url: string;
            remotePath: string;
            filename: string;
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
    download: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            remotePath: string;
            localPath: string;
        };
        output: {
            success: boolean;
            message: string;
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
    rename: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            oldPath: string;
            newPath: string;
        };
        output: {
            success: boolean;
            message: string;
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
    chmod: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            paths: {
                path: string;
                type: "file" | "folder";
            }[];
            mode: string;
            recursive?: boolean | undefined;
        };
        output: {
            success: true;
            mode: string;
            updated: number;
            message: string;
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
    copy: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            sources: {
                path: string;
                type: "file" | "folder";
            }[];
            destinationPath: string;
        };
        output: {
            success: boolean;
            copied: string[];
            message: string;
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
    archive: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            sources: {
                path: string;
                type: "file" | "folder";
            }[];
            destinationPath: string;
            archiveName: string;
        };
        output: {
            success: true;
            path: string;
            message: string;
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
    deleteFile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            path: string;
        };
        output: {
            success: boolean;
            message: string;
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
    deleteDirectory: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            path: string;
        };
        output: {
            success: boolean;
            message: string;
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
    createDirectory: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            path: string;
        };
        output: {
            success: boolean;
            message: string;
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
    getFeatures: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
        };
        output: {
            success: boolean;
            data: {
                [k: string]: string;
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
    downloadFile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            remotePath: string;
        };
        output: {
            success: true;
            url: string;
            filename: string;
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
    downloadFolder: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            remotePath: string;
            folderName: string;
        };
        output: {
            success: true;
            url: string;
            filename: string;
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
    readFile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            remotePath: string;
            maxSize?: number | undefined;
        };
        output: {
            success: true;
            url: string;
            filename: string;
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
    previewFile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            remotePath: string;
        };
        output: {
            success: true;
            url: string;
            filename: string;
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
            credentials: {
                host: string;
                user: string;
                password: string;
                port?: number | undefined;
                secure?: boolean | undefined;
                timeout?: number | undefined;
            };
            zipPath: string;
            extractTo?: string | undefined;
            overwrite?: boolean | undefined;
            maxSize?: number | undefined;
        };
        output: {
            success: true;
            url: string;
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
