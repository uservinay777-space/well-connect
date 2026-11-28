import { customType } from 'drizzle-orm/pg-core';
import type { GeoPoint, GeoPolygon } from '@local-connect/types';

/**
 * Serializes a GeoPoint to PostGIS EWKT
 */
export function pointToDriver(val: GeoPoint): string {
  if (!val || !val.coordinates || val.coordinates.length !== 2) {
    throw new Error(
      `Invalid GeoPoint coordinates. Expected [longitude, latitude], received ${JSON.stringify(val)}`
    );
  }
  const [lng, lat] = val.coordinates;
  return `SRID=4326;POINT(${lng} ${lat})`;
}

/**
 * Deserializes PostGIS Point return (WKT, EWKT, or GeoJSON) to GeoPoint
 */
export function pointFromDriver(val: unknown): GeoPoint {
  if (!val) {
    return { type: 'Point', coordinates: [0, 0] };
  }
  if (
    typeof val === 'object' &&
    val !== null &&
    'type' in (val as Record<string, unknown>) &&
    (val as Record<string, unknown>).type === 'Point'
  ) {
    return val as GeoPoint;
  }
  if (typeof val === 'string') {
    const match = val.match(/POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i);
    if (match) {
      return {
        type: 'Point',
        coordinates: [parseFloat(match[1]), parseFloat(match[2])],
      };
    }
    try {
      const parsed = JSON.parse(val);
      if (parsed.coordinates) {
        return parsed as GeoPoint;
      }
    } catch {
      // Fall through
    }
  }
  return { type: 'Point', coordinates: [0, 0] };
}

/**
 * Serializes a GeoPolygon to PostGIS EWKT
 */
export function polygonToDriver(val: GeoPolygon): string {
  if (!val || !val.coordinates || !val.coordinates.length) {
    throw new Error(
      `Invalid GeoPolygon coordinates. Expected array of rings, received ${JSON.stringify(val)}`
    );
  }
  const rings = val.coordinates
    .map(
      (ring) => `(${ring.map(([lng, lat]) => `${lng} ${lat}`).join(', ')})`
    )
    .join(', ');
  return `SRID=4326;POLYGON(${rings})`;
}

/**
 * Deserializes PostGIS Polygon return (WKT, EWKT, or GeoJSON) to GeoPolygon
 */
export function polygonFromDriver(val: unknown): GeoPolygon {
  if (!val) {
    return { type: 'Polygon', coordinates: [] };
  }
  if (
    typeof val === 'object' &&
    val !== null &&
    'type' in (val as Record<string, unknown>) &&
    (val as Record<string, unknown>).type === 'Polygon'
  ) {
    return val as GeoPolygon;
  }
  if (typeof val === 'string') {
    try {
      const cleaned = val.replace(/SRID=\d+;/, '').trim();
      if (cleaned.startsWith('{')) {
        return JSON.parse(cleaned) as GeoPolygon;
      }
      const ringsMatch = cleaned.match(/POLYGON\s*\(\((.*?)\)\)/i);
      if (ringsMatch) {
        const ringStr = ringsMatch[1];
        const coords = ringStr.split(',').map((pair) => {
          const [lng, lat] = pair.trim().split(/\s+/).map(Number);
          return [lng, lat] as [number, number];
        });
        return {
          type: 'Polygon',
          coordinates: [coords],
        };
      }
    } catch {
      // Fall through
    }
  }
  return { type: 'Polygon', coordinates: [] };
}

/**
 * Custom PostGIS Point geometry type (SRID 4326) for Drizzle ORM.
 */
export const geometryPoint = customType<{
  data: GeoPoint;
  driverData: string;
}>({
  dataType() {
    return 'geometry(Point, 4326)';
  },
  toDriver: pointToDriver,
  fromDriver: pointFromDriver,
});

/**
 * Custom PostGIS Polygon geometry type (SRID 4326) for Drizzle ORM.
 */
export const geometryPolygon = customType<{
  data: GeoPolygon;
  driverData: string;
}>({
  dataType() {
    return 'geometry(Polygon, 4326)';
  },
  toDriver: polygonToDriver,
  fromDriver: polygonFromDriver,
});
