export declare class BioTimeConfigError extends Error {
    constructor(message: string);
}
export declare class BioTimeApiError extends Error {
    readonly statusCode: number;
    readonly body?: unknown | undefined;
    constructor(message: string, statusCode: number, body?: unknown | undefined);
}
export type BioTimeConfig = {
    baseUrl: string;
    email: string;
    password: string;
    company: string;
};
export type BioTimePage<T> = {
    count: number;
    next: string | null;
    previous: string | null;
    msg: string;
    code: number;
    data: T[];
};
export type BioTimeCompanyRef = {
    id: string;
    name: string;
} | string | null;
export type BioTimeAreaRef = {
    id: number;
    area_code: string;
    area_name: string;
} | null;
export type BioTimeDevice = {
    id: number;
    sn: string;
    ip_address: string | null;
    alias: string | null;
    terminal_name: string | null;
    fw_ver: string | null;
    push_ver: string | null;
    state: number | null;
    terminal_tz: number | null;
    area: BioTimeAreaRef;
    last_activity: string | null;
    user_count: number | null;
    fp_count: number | null;
    face_count: number | null;
    palm_count: number | null;
    transaction_count: number | null;
    push_time: string | null;
    transfer_time: string | null;
    transfer_interval: number | null;
    is_attendance: number | null;
    area_name: string | null;
    company: BioTimeCompanyRef;
};
export type BioTimeEmployee = {
    id: string | number;
    emp_code: string;
    first_name: string | null;
    last_name: string | null;
    nickname?: string | null;
    department: number | null;
    dept_name?: string | null;
    position: number | null;
    position_name?: string | null;
    hire_date: string | null;
    gender?: string | null;
    birthday?: string | null;
    mobile?: string | null;
    email?: string | null;
    enable_att?: boolean | null;
    enable_overtime?: boolean | null;
    enable_holiday?: boolean | null;
    area?: number[];
    app_status?: number | null;
    app_role?: number | null;
};
export type BioTimeTransaction = {
    id: number;
    emp_code: string;
    emp: string | number | null;
    punch_time: string;
    punch_state: string | null;
    verify_type: number | null;
    work_code: string | null;
    terminal_sn: string | null;
    terminal_alias: string | null;
    terminal: number | null;
    area_alias: string | null;
    longitude: string | number | null;
    latitude: string | number | null;
    gps_location: string | null;
    mobile: string | null;
    source: number | null;
    purpose: number | null;
    crc: string | null;
    is_attendance: number | boolean | null;
    reserved: string | null;
    upload_time: string | null;
    sync_status: string | null;
    sync_time: string | null;
    temperature: string | number | null;
    mask_flag: string | number | null;
    company: BioTimeCompanyRef;
};
export type BioTimeDeviceListQuery = {
    page?: number;
    pageSize?: number;
    sn?: string;
    alias?: string;
    area?: string | number;
};
export type BioTimeEmployeeListQuery = {
    page?: number;
    pageSize?: number;
    empCode?: string;
    firstName?: string;
    lastName?: string;
    department?: number;
    appStatus?: number;
};
export type BioTimeTransactionListQuery = {
    page?: number;
    pageSize?: number;
    empCode?: string;
    terminalSn?: string;
    startTime?: string;
    endTime?: string;
};
export type BioTimeSession = {
    expiresAt: string | null;
};
export declare function isBioTimeConfigured(): boolean;
export declare function readBioTimeConfig(): BioTimeConfig;
export declare function bioTimeHost(): string | null;
export declare class BioTimeClient {
    private readonly config;
    private token;
    private tokenExpiresAt;
    constructor(config: BioTimeConfig);
    private static cached;
    static fromEnv(): BioTimeClient;
    authenticate(options?: {
        force?: boolean;
    }): Promise<BioTimeSession>;
    listDevices(query?: BioTimeDeviceListQuery): Promise<BioTimePage<BioTimeDevice>>;
    getDevice(id: number | string): Promise<BioTimeDevice>;
    listEmployees(query?: BioTimeEmployeeListQuery): Promise<BioTimePage<BioTimeEmployee>>;
    getEmployee(id: string): Promise<BioTimeEmployee>;
    listTransactions(query?: BioTimeTransactionListQuery): Promise<BioTimePage<BioTimeTransaction>>;
    listAllDevices(): Promise<BioTimeDevice[]>;
    listAllEmployees(): Promise<BioTimeEmployee[]>;
    private collectPages;
    private authorized;
    private raw;
}
