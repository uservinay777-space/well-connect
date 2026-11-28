import type { GeoPoint, GeoPolygon } from '@local-connect/types';
/**
 * Serializes a GeoPoint to PostGIS EWKT
 */
export declare function pointToDriver(val: GeoPoint): string;
/**
 * Deserializes PostGIS Point return (WKT, EWKT, or GeoJSON) to GeoPoint
 */
export declare function pointFromDriver(val: unknown): GeoPoint;
/**
 * Serializes a GeoPolygon to PostGIS EWKT
 */
export declare function polygonToDriver(val: GeoPolygon): string;
/**
 * Deserializes PostGIS Polygon return (WKT, EWKT, or GeoJSON) to GeoPolygon
 */
export declare function polygonFromDriver(val: unknown): GeoPolygon;
/**
 * Custom PostGIS Point geometry type (SRID 4326) for Drizzle ORM.
 */
export declare const geometryPoint: {
    (): import("drizzle-orm/pg-core").PgCustomColumnBuilder<{
        name: "";
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPoint;
        driverParam: string;
        enumValues: undefined;
    }>;
    <TConfig extends Record<string, any>>(fieldConfig?: TConfig | undefined): import("drizzle-orm/pg-core").PgCustomColumnBuilder<{
        name: "";
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPoint;
        driverParam: string;
        enumValues: undefined;
    }>;
    <TName extends string>(dbName: TName, fieldConfig?: unknown): import("drizzle-orm/pg-core").PgCustomColumnBuilder<{
        name: TName;
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPoint;
        driverParam: string;
        enumValues: undefined;
    }>;
};
/**
 * Custom PostGIS Polygon geometry type (SRID 4326) for Drizzle ORM.
 */
export declare const geometryPolygon: {
    (): import("drizzle-orm/pg-core").PgCustomColumnBuilder<{
        name: "";
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPolygon;
        driverParam: string;
        enumValues: undefined;
    }>;
    <TConfig extends Record<string, any>>(fieldConfig?: TConfig | undefined): import("drizzle-orm/pg-core").PgCustomColumnBuilder<{
        name: "";
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPolygon;
        driverParam: string;
        enumValues: undefined;
    }>;
    <TName extends string>(dbName: TName, fieldConfig?: unknown): import("drizzle-orm/pg-core").PgCustomColumnBuilder<{
        name: TName;
        dataType: "custom";
        columnType: "PgCustomColumn";
        data: GeoPolygon;
        driverParam: string;
        enumValues: undefined;
    }>;
};
//# sourceMappingURL=custom-types.d.ts.map