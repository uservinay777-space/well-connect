import { type SQL, type AnyColumn } from 'drizzle-orm';
/**
 * Creates a PostGIS ST_Point geometry with SRID 4326
 */
export declare function stPoint(longitude: number, latitude: number): SQL;
/**
 * Spatial containment check: returns true if the coordinate is strictly inside the polygon boundary
 */
export declare function isPointInsideBoundary(boundaryColumn: AnyColumn, longitude: number, latitude: number): SQL<boolean>;
/**
 * Calculates geodesic distance in meters between a table geometry column and user coordinates
 */
export declare function distanceInMeters(pointColumn: AnyColumn, longitude: number, latitude: number): SQL<number>;
/**
 * Spatial radius check: returns true if the point column is within radiusMeters of (longitude, latitude)
 */
export declare function isWithinRadius(pointColumn: AnyColumn, longitude: number, latitude: number, radiusMeters: number): SQL<boolean>;
/**
 * Converts a geometry column to GeoJSON JSONB
 */
export declare function toGeoJson(geomColumn: AnyColumn): SQL<string>;
//# sourceMappingURL=geo-helpers.d.ts.map