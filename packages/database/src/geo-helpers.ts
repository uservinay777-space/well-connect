import { sql, type SQL, type AnyColumn } from 'drizzle-orm';

/**
 * Creates a PostGIS ST_Point geometry with SRID 4326
 */
export function stPoint(longitude: number, latitude: number): SQL {
  return sql`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)`;
}

/**
 * Spatial containment check: returns true if the coordinate is strictly inside the polygon boundary
 */
export function isPointInsideBoundary(
  boundaryColumn: AnyColumn,
  longitude: number,
  latitude: number
): SQL<boolean> {
  return sql`ST_Contains(${boundaryColumn}, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326))`;
}

/**
 * Calculates geodesic distance in meters between a table geometry column and user coordinates
 */
export function distanceInMeters(
  pointColumn: AnyColumn,
  longitude: number,
  latitude: number
): SQL<number> {
  return sql`ST_Distance(${pointColumn}::geography, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography)`;
}

/**
 * Spatial radius check: returns true if the point column is within radiusMeters of (longitude, latitude)
 */
export function isWithinRadius(
  pointColumn: AnyColumn,
  longitude: number,
  latitude: number,
  radiusMeters: number
): SQL<boolean> {
  return sql`ST_DWithin(${pointColumn}::geography, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography, ${radiusMeters})`;
}

/**
 * Converts a geometry column to GeoJSON JSONB
 */
export function toGeoJson(geomColumn: AnyColumn): SQL<string> {
  return sql`ST_AsGeoJSON(${geomColumn})::jsonb`;
}

