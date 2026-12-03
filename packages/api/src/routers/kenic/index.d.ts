/**
 * KENIC EPP integration (.ke and other KENIC TLDs).
 * Supported TLDs: .ke, .co.ke, .or.ke, .ne.ke, .me.ke, .mobi.ke, .info.ke, .sc.ke, .ac.ke (.go.ke excluded)
 * Contact create → domain create → domain transfer (RFC 3733, 5731).
 */
export declare const kenicRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    greeting: import("@trpc/server").TRPCBuiltRouter<{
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
        getGreeting: import("@trpc/server").TRPCQueryProcedure<{
            input: Record<string, never> | undefined;
            output: {
                raw: string;
                parsed: null;
                parseError: string;
                configUsed: {
                    host: string;
                    port: number;
                    timeoutMs: number;
                    tlsServername: string | null;
                };
            } | {
                raw: string;
                parsed: unknown;
                configUsed: {
                    host: string;
                    port: number;
                    timeoutMs: number;
                    tlsServername: string | null;
                };
                parseError?: undefined;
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
    login: import("@trpc/server").TRPCBuiltRouter<{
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
        login: import("@trpc/server").TRPCMutationProcedure<{
            input: Record<string, never> | undefined;
            output: {
                raw: string;
                parsed: null;
                parseError: string;
                resultCode: null;
                resultMsg: null;
                success: boolean;
            } | {
                raw: string;
                parsed: Record<string, unknown>;
                resultCode: string;
                resultMsg: string;
                success: boolean;
                parseError?: undefined;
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
    domainCheck: import("@trpc/server").TRPCBuiltRouter<{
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
        check: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                domains: string[];
                withFee?: boolean | undefined;
                currency?: string | undefined;
                periodYears?: number | undefined;
                phase?: string | undefined;
                subphase?: string | undefined;
                includeRestoreFee?: boolean | undefined;
            };
            output: {
                loginSuccess: boolean;
                loginResultCode?: string;
                loginResultMsg?: string;
                loginResultExtValue?: import("./domain-check").EppResultExtValue;
                raw: string;
                parsed: Record<string, unknown> | null;
                normalized?: import("../../lib/epp/domain-check-types").DomainCheckNormalized | null;
                parseError?: string;
                checkResultCode: string | null;
                checkResultMsg: string | null;
                checkResultExtValue?: import("./domain-check").EppResultExtValue;
                batched?: boolean;
                batchCount?: number;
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
    tlds: import("@trpc/server").TRPCBuiltRouter<{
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: Record<string, never> | undefined;
            output: {
                tlds: string[];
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
    contactCreate: import("@trpc/server").TRPCBuiltRouter<{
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
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                postalInfo: {
                    name: string;
                    street: string | string[];
                    city: string;
                    pc: string;
                    cc: string;
                    org?: string | undefined;
                    sp?: string | undefined;
                } | [{
                    name: string;
                    street: string | string[];
                    city: string;
                    pc: string;
                    cc: string;
                    org?: string | undefined;
                    sp?: string | undefined;
                }, {
                    name: string;
                    street: string | string[];
                    city: string;
                    pc: string;
                    cc: string;
                    org?: string | undefined;
                    sp?: string | undefined;
                }];
                voice: string;
                email: string;
                fax?: string | undefined;
                authInfo?: string | undefined;
                disclose?: {
                    flag: 0 | 1;
                    elements?: ("name" | "email" | "voice" | "fax" | "org" | "addr")[] | undefined;
                } | undefined;
            };
            output: {
                success: boolean;
                contactId: string;
                crDate: string | null;
                raw: string;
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
    domainCreate: import("@trpc/server").TRPCBuiltRouter<{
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
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
                registrant: string;
                period?: number | undefined;
                ns?: {
                    type: "hostObj";
                    hosts: string[];
                } | {
                    type: "hostAttr";
                    hosts: {
                        name: string;
                        addrs?: string[] | undefined;
                    }[];
                } | undefined;
                adminContacts?: string[] | undefined;
                techContacts?: string[] | undefined;
                authInfo?: string | undefined;
            };
            output: {
                success: boolean;
                domain: string;
                crDate: string | null;
                exDate: string | null;
                raw: string;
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
    domainTransfer: import("@trpc/server").TRPCBuiltRouter<{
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
        request: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
                authCode: string;
                roid?: string | undefined;
                period?: number | undefined;
            };
            output: import("../../lib/kenic-transfer-request").ExecuteKenicTransferResult;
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
    configStatus: import("@trpc/server").TRPCBuiltRouter<{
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
        get: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                host: string;
                hostIsIp: boolean;
                port: number;
                timeoutMs: number;
                tlsServernameResolved: string;
                hasExplicitTlsServername: boolean;
                allowLegacyCommonNameFallback: boolean;
                hasCredentialsConfigured: boolean;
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
        inspectTls: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                sniServername?: string | undefined;
            } | undefined;
            output: import("../../lib/epp/epp-client").EppTlsPeerInspectResult;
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
    /** Agency domains portfolio: list all .ke domains registered through this agency. */
    domainList: import("@trpc/server").TRPCBuiltRouter<{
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: Record<string, never> | undefined;
            output: {
                success: boolean;
                data: {
                    id: string;
                    domain: string;
                    status: any;
                    registrationDate: string;
                    expiryDate: string;
                    clientName: string;
                    clientEmail: string;
                    tld: string;
                    autoRenewal: boolean;
                    nameservers: string[];
                    source: "kenic";
                    teamId: string | null;
                    userId: string | null;
                    teamName: string | null;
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
        info: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                domain: string;
            };
            output: {
                success: boolean;
                data: {
                    domain: any;
                    roid: any;
                    status: import("../../lib/epp/kenic-domain-status").KenicPortfolioStatus;
                    isTransferLocked: boolean;
                    isServerTransferLocked: boolean;
                    allStatuses: {
                        status: any;
                        label: any;
                    }[];
                    registrant: any;
                    registrantInfo: {
                        handle: any;
                        roid: any;
                        name: any;
                        organization: any;
                        address: {
                            street: any;
                            city: any;
                            state: any;
                            postcode: any;
                            country: any;
                        };
                        voice: any;
                        fax: any;
                        email: any;
                        clID: any;
                        crID: any;
                        crDate: any;
                        upDate: any;
                        status: any;
                    } | null;
                    handlers: {
                        owner: {
                            handle: any;
                            roid: any;
                            name: any;
                            organization: any;
                            address: {
                                street: any;
                                city: any;
                                state: any;
                                postcode: any;
                                country: any;
                            };
                            voice: any;
                            fax: any;
                            email: any;
                            clID: any;
                            crID: any;
                            crDate: any;
                            upDate: any;
                            status: any;
                        } | null;
                        admin: {
                            handle: any;
                            roid: any;
                            name: any;
                            organization: any;
                            address: {
                                street: any;
                                city: any;
                                state: any;
                                postcode: any;
                                country: any;
                            };
                            voice: any;
                            fax: any;
                            email: any;
                            clID: any;
                            crID: any;
                            crDate: any;
                            upDate: any;
                            status: any;
                        } | null;
                        tech: {
                            handle: any;
                            roid: any;
                            name: any;
                            organization: any;
                            address: {
                                street: any;
                                city: any;
                                state: any;
                                postcode: any;
                                country: any;
                            };
                            voice: any;
                            fax: any;
                            email: any;
                            clID: any;
                            crID: any;
                            crDate: any;
                            upDate: any;
                            status: any;
                        } | null;
                        billing: {
                            handle: any;
                            roid: any;
                            name: any;
                            organization: any;
                            address: {
                                street: any;
                                city: any;
                                state: any;
                                postcode: any;
                                country: any;
                            };
                            voice: any;
                            fax: any;
                            email: any;
                            clID: any;
                            crID: any;
                            crDate: any;
                            upDate: any;
                            status: any;
                        } | null;
                    };
                    contacts: {
                        type: any;
                        handle: any;
                    }[];
                    nameservers: any[];
                    clID: any;
                    crID: any;
                    crDate: any;
                    exDate: string | undefined;
                    upID: any;
                    upDate: any;
                    trDate: any;
                    rgpStatuses: any[];
                    authInfoSet: boolean;
                    raw: string;
                    parsed: any;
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
        updateNameservers: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                domain: string;
                nameservers: string[];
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
        setTransferLock: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                domain: string;
                locked: boolean;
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
        getAuthCode: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                domain: string;
            };
            output: {
                success: boolean;
                data: {
                    auth_code: string | null;
                    needsRegenerate: true;
                    message: string;
                };
            } | {
                success: boolean;
                data: {
                    auth_code: string;
                    needsRegenerate: false;
                    message: string | null;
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
        regenerateAuthCode: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                domain: string;
            };
            output: {
                success: boolean;
                data: {
                    auth_code: string;
                };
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
        updateAuthCode: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                domain: string;
                authCode: string;
            };
            output: {
                success: boolean;
                message: string;
                data: {
                    auth_code: string;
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
    /** Agency: update or replace KENIC registrant contact. */
    contactUpdate: import("@trpc/server").TRPCBuiltRouter<{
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
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                domain: string;
                intent: "replace" | "update";
                contact: {
                    name: string;
                    street: string;
                    city: string;
                    pc: string;
                    country: string;
                    voice: string;
                    email: string;
                    org?: string | undefined;
                    sp?: string | undefined;
                    fax?: string | undefined;
                };
                applyToAll?: boolean | undefined;
                role?: "owner" | "admin" | "tech" | "billing" | undefined;
                teamSlug?: string | undefined;
            };
            output: {
                success: boolean;
                method: "replace";
                contactId: string;
                split: boolean;
            } | {
                success: boolean;
                method: "update";
                contactId: string;
                split: boolean;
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
    /** Registrar account credit balance (CoCCA finance:info). */
    balance: import("@trpc/server").TRPCBuiltRouter<{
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
        getBalance: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                success: boolean;
                balance: number;
                currency: string;
                balances: {
                    tld: string;
                    currency: string;
                    balance: number;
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
    }>>;
}>>;
