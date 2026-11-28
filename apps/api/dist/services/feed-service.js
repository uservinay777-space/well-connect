import { db, regions, recommendations, languagePhrases, emergencyContacts, isPointInsideBoundary, distanceInMeters, northGoaRegion, northGoaRecommendations, northGoaPhrases, northGoaEmergencyContacts, manaliRegion, manaliRecommendations, manaliPhrases, manaliEmergencyContacts, } from '@local-connect/database';
import { and, desc, eq, sql } from 'drizzle-orm';
/**
 * Fallback Ray-casting algorithm to test if a point [lng, lat] is inside a polygon ring
 */
function isPointInPolygon(point, ring) {
    const [x, y] = point;
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
        if (intersect)
            inside = !inside;
    }
    return inside;
}
/**
 * Calculates Great-circle distance between two [lng, lat] coordinates in meters
 */
function haversineDistanceMeters(coord1, coord2) {
    const [lon1, lat1] = coord1;
    const [lon2, lat2] = coord2;
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}
export class FeedService {
    /**
     * Fetches the location-triggered feed using PostGIS when DB is connected,
     * with automatic seamless fallback to in-memory spatial datasets.
     */
    static async getFeedForCoordinates(coords) {
        const { latitude, longitude } = coords;
        try {
            // 1. Attempt PostGIS Database Query
            const [matchedRegion] = await db
                .select()
                .from(regions)
                .where(isPointInsideBoundary(regions.boundary, longitude, latitude))
                .limit(1);
            let activeRegion = matchedRegion;
            if (!activeRegion) {
                const [nearest] = await db
                    .select({
                    region: regions,
                    distance: sql `ST_Distance(${regions.boundary}::geography, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography)`,
                })
                    .from(regions)
                    .orderBy(sql `ST_Distance(${regions.boundary}::geography, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography) ASC`)
                    .limit(1);
                activeRegion = nearest?.region;
            }
            if (activeRegion) {
                const recs = await db
                    .select({
                    id: recommendations.id,
                    regionId: recommendations.regionId,
                    title: recommendations.title,
                    category: recommendations.category,
                    description: recommendations.description,
                    coordinates: recommendations.coordinates,
                    isTouristTrap: recommendations.isTouristTrap,
                    verificationStatus: recommendations.verificationStatus,
                    address: recommendations.address,
                    metadata: recommendations.metadata,
                    createdAt: recommendations.createdAt,
                    updatedAt: recommendations.updatedAt,
                    distanceMeters: distanceInMeters(recommendations.coordinates, longitude, latitude),
                })
                    .from(recommendations)
                    .where(and(eq(recommendations.regionId, activeRegion.id), eq(recommendations.isTouristTrap, false)))
                    .orderBy(desc(recommendations.verificationStatus), distanceInMeters(recommendations.coordinates, longitude, latitude))
                    .limit(8);
                const phrases = await db
                    .select()
                    .from(languagePhrases)
                    .where(eq(languagePhrases.regionId, activeRegion.id))
                    .limit(5);
                const emergency = await db
                    .select()
                    .from(emergencyContacts)
                    .where(eq(emergencyContacts.regionId, activeRegion.id));
                return {
                    region: activeRegion,
                    recommendations: recs,
                    microPhrases: phrases,
                    emergencyContacts: emergency,
                    matchedLocation: coords,
                };
            }
        }
        catch {
            // Fall through to in-memory spatial engine
            console.warn('⚠️ PostGIS DB unreachable, serving via deterministic in-memory spatial engine.');
        }
        // 2. In-Memory Spatial Fallback Engine
        return FeedService.getInMemoryFeed(coords);
    }
    /**
     * Deterministic in-memory spatial resolution (Ray-casting + Haversine distance)
     */
    static getInMemoryFeed(coords) {
        const { latitude, longitude } = coords;
        const userPoint = [longitude, latitude];
        const staticRegions = [
            {
                region: northGoaRegion,
                recs: northGoaRecommendations,
                phrases: northGoaPhrases,
                contacts: northGoaEmergencyContacts,
            },
            {
                region: manaliRegion,
                recs: manaliRecommendations,
                phrases: manaliPhrases,
                contacts: manaliEmergencyContacts,
            },
        ];
        // Check containment via ray casting
        let selected = staticRegions.find((entry) => {
            const boundaryCoords = entry.region.boundary.coordinates;
            const ring = boundaryCoords[0];
            return isPointInPolygon(userPoint, ring);
        });
        // If outside both, find nearest region by centroid
        if (!selected) {
            let minDistance = Infinity;
            for (const entry of staticRegions) {
                const bbox = entry.region.boundingBox;
                const center = [
                    (bbox[0] + bbox[2]) / 2,
                    (bbox[1] + bbox[3]) / 2,
                ];
                const dist = haversineDistanceMeters(userPoint, center);
                if (dist < minDistance) {
                    minDistance = dist;
                    selected = entry;
                }
            }
        }
        const entry = selected || staticRegions[0];
        // Rank recommendations by distance to user, filter out tourist traps
        const rankedRecs = entry.recs
            .filter((r) => !r.isTouristTrap)
            .map((r) => ({
            ...r,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }))
            .sort((a, b) => {
            const distA = haversineDistanceMeters(userPoint, a.coordinates.coordinates);
            const distB = haversineDistanceMeters(userPoint, b.coordinates.coordinates);
            return distA - distB;
        })
            .slice(0, 8);
        return {
            region: {
                ...entry.region,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            },
            recommendations: rankedRecs,
            microPhrases: entry.phrases.map((p) => ({
                ...p,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            })),
            emergencyContacts: entry.contacts.map((c) => ({
                ...c,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            })),
            matchedLocation: coords,
        };
    }
}
//# sourceMappingURL=feed-service.js.map