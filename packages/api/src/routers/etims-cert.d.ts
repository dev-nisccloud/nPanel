export declare const etimsCertRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    auth: import("@trpc/server").TRPCBuiltRouter<{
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
        getConfiguration: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                isInitialized: boolean;
                hasReusableCmcKey: boolean;
                usesDatabase: boolean;
                usesRedis: boolean;
                source: string;
                config: {
                    kraPin: string;
                    integratorPin: string;
                    branchId: string;
                    deviceSerialNumber: string;
                    isSandbox: boolean;
                    tisName: string;
                    tisVersion: string;
                    apigeeAppIdPrefix: string;
                    kraBaseUrl: string;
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
    }>>;
    initialization: import("@trpc/server").TRPCBuiltRouter<{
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
        initializeDevice: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tin?: string | undefined;
                bhfId?: string | undefined;
                dvcSrlNo?: string | undefined;
                isSandbox?: boolean | undefined;
                cmcKey?: string | undefined;
            } | undefined;
            output: {
                errorMessage: string;
                tin: string;
                bhfId: string;
                dvcSrlNo: string;
                ignoredBodyIdentity: boolean;
                source: string;
                usesDatabase: false;
                kraHttpStatus: number;
                resultCd: string | null;
                success: false;
                data: unknown;
                cmcKey: null;
                kraInitUrl: string;
            } | {
                tin: string;
                bhfId: string;
                dvcSrlNo: string;
                ignoredBodyIdentity: boolean;
                source: string;
                usesDatabase: false;
                kraHttpStatus: number;
                resultCd: string | null;
                success: true;
                data: unknown;
                cmcKey: string;
                reusedExistingCmcKey: boolean;
                kraInitUrl: string;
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
    data: import("@trpc/server").TRPCBuiltRouter<{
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
        getCodeList: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        getItemClassList: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        getNotices: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        getNoticeList: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        getCustomerList: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        getTaxPayerInfo: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        lookupCustomer: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                custmTin: string;
                lastReqDt?: string | undefined;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
    branch: import("@trpc/server").TRPCBuiltRouter<{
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
        getBranchList: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        saveCustomer: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                customer: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        saveBranchUser: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                user: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        saveBranchInsurance: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                insurance: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
    items: import("@trpc/server").TRPCBuiltRouter<{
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
        getItemList: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        saveItem: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                item: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        saveItemComposition: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                composition: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
    imports: import("@trpc/server").TRPCBuiltRouter<{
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
        getImportedItems: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        confirmImportedItem: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                item: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
    sales: import("@trpc/server").TRPCBuiltRouter<{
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
        sendSalesTransaction: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                transaction: Record<string, unknown>;
            };
            output: {
                success: true;
                data: unknown;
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
        sendCreditNote: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                transaction: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        getSalesTransactions: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        getInvoiceDetails: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                invcNo: number;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
    purchases: import("@trpc/server").TRPCBuiltRouter<{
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
        getPurchaseTransactions: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        sendPurchaseTransaction: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                purchase: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
    stock: import("@trpc/server").TRPCBuiltRouter<{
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
        getStockMovements: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                lastReqDt: string;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        sendStockIO: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                stockData: Record<string, unknown>;
            };
            output: {
                success: false;
                data: null;
                errorMessage: string;
            } | {
                success: true;
                data: unknown;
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
        saveStockMaster: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                stockMaster: Record<string, unknown>;
            };
            output: {
                success: true;
                data: unknown;
            } | {
                success: false;
                data: null;
                errorMessage: string;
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
}>>;
