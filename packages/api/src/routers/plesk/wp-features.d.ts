export declare const wpFeaturesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getIntegrityInfo: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/wp-meta-parser").ParsedIntegrityInfo;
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
    updateDebugStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getDebugSettings: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    updateDebugSettings: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            wpDebug?: boolean | undefined;
            wpDebugLog?: boolean | undefined;
            wpDebugDisplay?: boolean | undefined;
            scriptDebug?: boolean | undefined;
            saveQueries?: boolean | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    updateHotlinkProtectionStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getHotlinkProtectionSettings: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: {
            data: {
                domains: string[];
                fileExtensions: string[];
                defaultDomains: string[];
                defaultFileExtensions: string[];
            };
            source: "meta";
        } | {
            data: {
                defaultDomains: never[];
                defaultFileExtensions: never[];
                domains: string[];
                fileExtensions: string[];
            };
            source: "settings";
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
    updateHotlinkProtectionSettings: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            domains: string[];
            fileExtensions: string[];
        };
        output: {
            data: {
                domains: string[];
                fileExtensions: string[];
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
    resetHotlinkProtectionSettings: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: {
            data: {
                domains: string[];
                fileExtensions: string[];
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
    toggleIndexing: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getMaintenanceSettings: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    updateMaintenanceSettings: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            fullMode?: boolean | undefined;
            texts?: {
                title?: string | undefined;
                header?: string | undefined;
                subheader?: string | undefined;
            } | undefined;
            timer?: {
                enabled: boolean;
                days?: number | undefined;
                hours?: number | undefined;
                minutes?: number | undefined;
            } | undefined;
            socialNetworks?: Record<string, string> | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    toggleMaintenanceMode: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getMaintenanceTemplateUrl: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: {
            url: string | null;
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
    restoreMaintenanceTemplate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getBackupsMeta: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
            showAllBackups?: boolean | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getSmartUpdateResult: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getSmartPhpUpdateStub: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getSmartPhpUpdateResult: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    acceptSmartPhpUpdate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    discardSmartPhpUpdate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    runSmartPhpUpdate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            newSubDomain?: {
                parentDomain: string;
                name?: string | undefined;
            } | undefined;
            php?: string | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    toggleNginxCaching: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getPasswordProtection: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    updatePasswordProtection: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
            credentials?: {
                username: string;
                password: string;
            } | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    toggleSmartUpdate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    applySmartUpdate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    discardSmartUpdate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getSecurityMeasures: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getSecurityStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationsIds?: number[] | undefined;
            installationIds?: number[] | undefined;
        };
        output: any;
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
    resolveSecurityMeasure: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationsIds: number[];
            securityMeasures: string[];
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    revertSecurityMeasure: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationsIds: number[];
            securityMeasures: string[];
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    createBackup: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            description?: string | undefined;
            backupSettings?: boolean | undefined;
        };
        output: {
            taskUrl: string | null;
            task: import("../../lib/plesk/wp-meta-parser").WpTaskPayload | null;
            started: boolean;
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
    restoreBackup: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            fileName: string;
            clobber?: boolean | undefined;
            dropAllDatabaseTables?: boolean | undefined;
            restoreSettings?: boolean | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getBackups: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    deleteBackup: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            fileName: string;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getBackupsList: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
            showAllBackups?: boolean | undefined;
        };
        output: {
            items: import("../../lib/plesk/wp-meta-parser").ParsedBackupItem[];
            fileManagerUrl: string | undefined;
            limit: number | undefined;
            dirName: string | undefined;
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
    getUpdatesChecker: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    startUpdatesCheck: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getVulnerabilities: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    startVulnerabilityCheck: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    startSecurityCheck: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getSecurityPolicies: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    updateSecurityPolicies: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            core?: {
                updateVulnerable?: boolean | undefined;
                applyVirtualPatches?: boolean | undefined;
            } | undefined;
            plugins?: {
                updateVulnerable?: boolean | undefined;
                deactivateVulnerable?: boolean | undefined;
                applyVirtualPatches?: boolean | undefined;
            } | undefined;
            themes?: {
                updateVulnerable?: boolean | undefined;
                applyVirtualPatches?: boolean | undefined;
            } | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    updateVulnerabilityFiltering: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    applyVirtualPatches: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status: boolean;
            dryRun?: boolean | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getWpCronTakeoverMeta: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: {
            data: {
                available: boolean;
                status: boolean;
                taskReplacementStatus: boolean;
                managementUri?: string;
            };
        } | {
            data: null;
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
    updateWpCronTakeover: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            installationId: number;
            status?: boolean | undefined;
            taskReplacementStatus?: boolean | undefined;
        };
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    getLicenseInfo: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
    refreshLicenseInfo: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
        output: import("../../lib/plesk/rest-client").PleskRestResult;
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
