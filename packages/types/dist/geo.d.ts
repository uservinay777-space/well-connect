/**
 * GeoJSON-compliant PostGIS spatial types used throughout Local Connect
 */
export interface GeoPoint {
    type: 'Point';
    /**
     * [longitude, latitude] coordinates in WGS 84 (EPSG:4326)
     */
    coordinates: [longitude: number, latitude: number];
}
export interface GeoPolygon {
    type: 'Polygon';
    /**
     * Array of linear rings, where each ring is an array of [longitude, latitude] points.
     * The first ring is the exterior boundary; subsequent rings are interior holes.
     */
    coordinates: [longitude: number, latitude: number][][];
}
export interface GeoMultiPolygon {
    type: 'MultiPolygon';
    coordinates: [longitude: number, latitude: number][][][];
}
/**
 * Standard bounding box [minLng, minLat, maxLng, maxLat]
 */
export type GeoBoundingBox = [
    minLongitude: number,
    minLatitude: number,
    maxLongitude: number,
    maxLatitude: number
];
export interface CoordinatesInput {
    latitude: number;
    longitude: number;
}
//# sourceMappingURL=geo.d.ts.map