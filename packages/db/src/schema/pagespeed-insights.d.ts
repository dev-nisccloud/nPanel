export type PageSpeedMetricCell = {
    value: number | null;
    displayValue: string | null;
    score: number | null;
} | null;
export type PageSpeedFormattedResult = {
    performance: {
        score: number | null;
        accessibility: number | null;
        bestPractices: number | null;
        seo: number | null;
    };
    metrics: {
        lcp: PageSpeedMetricCell;
        fid: PageSpeedMetricCell;
        cls: PageSpeedMetricCell;
        fcp: PageSpeedMetricCell;
        tbt: PageSpeedMetricCell;
        si: PageSpeedMetricCell;
        tti: PageSpeedMetricCell;
    };
    fieldData: {
        overallCategory: string | null;
        metrics: Record<string, unknown> | null;
    } | null;
    timestamp: string;
    url: string | undefined;
};
/**
 * Latest PageSpeed Insights result per site (desktop + mobile).
 * Served from Postgres until the user manually runs the test again.
 */
export declare const pagespeedInsightCache: import("drizzle-orm/pg-core").PgTableWithColumns<{
    name: "pagespeed_insight_cache";
    schema: undefined;
    columns: {
        id: import("drizzle-orm/pg-core").PgColumn<{
            name: "id";
            tableName: "pagespeed_insight_cache";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        siteUrl: import("drizzle-orm/pg-core").PgColumn<{
            name: "site_url";
            tableName: "pagespeed_insight_cache";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        desktop: import("drizzle-orm/pg-core").PgColumn<{
            name: "desktop";
            tableName: "pagespeed_insight_cache";
            dataType: "json";
            columnType: "PgJsonb";
            data: PageSpeedFormattedResult | null;
            driverParam: unknown;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: PageSpeedFormattedResult | null;
        }>;
        mobile: import("drizzle-orm/pg-core").PgColumn<{
            name: "mobile";
            tableName: "pagespeed_insight_cache";
            dataType: "json";
            columnType: "PgJsonb";
            data: PageSpeedFormattedResult | null;
            driverParam: unknown;
            notNull: false;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            $type: PageSpeedFormattedResult | null;
        }>;
        capturedAt: import("drizzle-orm/pg-core").PgColumn<{
            name: "captured_at";
            tableName: "pagespeed_insight_cache";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: import("drizzle-orm/pg-core").PgColumn<{
            name: "created_at";
            tableName: "pagespeed_insight_cache";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        updatedAt: import("drizzle-orm/pg-core").PgColumn<{
            name: "updated_at";
            tableName: "pagespeed_insight_cache";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
