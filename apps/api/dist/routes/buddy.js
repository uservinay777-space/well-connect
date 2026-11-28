import { Router } from 'express';
import { BuddyService } from '../services/buddy-service.js';
export const buddyRouter = Router();
/**
 * POST /api/v1/buddy/plans
 * Register or update a user's pre-visit trip plan
 */
buddyRouter.post('/plans', async (req, res) => {
    try {
        const { userId, destinationRegionId, travelStartMonth, travelEndMonth, travelStyle, status, } = req.body;
        if (!userId ||
            !destinationRegionId ||
            !travelStartMonth ||
            !travelEndMonth ||
            !travelStyle) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_FIELDS',
                    message: 'userId, destinationRegionId, travelStartMonth, travelEndMonth, and travelStyle are required.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const plan = await BuddyService.registerTripPlan({
            userId,
            destinationRegionId,
            travelStartMonth,
            travelEndMonth,
            travelStyle,
            status,
        });
        return res.status(201).json({
            success: true,
            data: plan,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'TRIP_PLAN_ERROR',
                message: error instanceof Error ? error.message : 'Failed to register trip plan',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
/**
 * GET /api/v1/buddy/pre-visit-matches?region_id={id}&month={YYYY-MM}
 * Query travelers with overlapping travel windows (±1 month boundary check)
 * Strictly masks contact information (zero PII exposure)
 */
buddyRouter.get('/pre-visit-matches', async (req, res) => {
    try {
        const regionId = req.query.region_id;
        const month = req.query.month;
        const userId = req.query.user_id;
        if (!regionId || !month) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_QUERY_PARAMS',
                    message: '"region_id" and "month" (YYYY-MM) query parameters are required.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const matches = await BuddyService.getPreVisitMatches(regionId, month, userId);
        return res.json({
            success: true,
            data: matches,
            count: matches.length,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'PRE_VISIT_MATCHES_ERROR',
                message: error instanceof Error
                    ? error.message
                    : 'Failed to query pre-visit matches',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
/**
 * POST /api/v1/buddy/lets-connect
 * Toggle discoverability on-site with automatic 4-hour TTL expiry
 */
buddyRouter.post('/lets-connect', async (req, res) => {
    try {
        const { userId, regionId, coordinates, isDiscoverable, ttlHours } = req.body;
        if (!userId ||
            !regionId ||
            !coordinates ||
            !Array.isArray(coordinates) ||
            coordinates.length !== 2) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_INPUT',
                    message: '"userId", "regionId", and "coordinates" ([lng, lat]) are required.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const presence = await BuddyService.toggleLetsConnect({
            userId,
            regionId,
            coordinates: coordinates,
            isDiscoverable: Boolean(isDiscoverable),
            ttlHours: typeof ttlHours === 'number' ? ttlHours : 4,
        });
        return res.json({
            success: true,
            data: presence,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'LETS_CONNECT_ERROR',
                message: error instanceof Error
                    ? error.message
                    : "Failed to toggle Let's Connect discoverability",
            },
            timestamp: new Date().toISOString(),
        });
    }
});
/**
 * GET /api/v1/buddy/nearby?region_id={id}&lat={lat}&lng={lng}
 * PostGIS proximity query for discoverable travelers within 5000 meters
 */
buddyRouter.get('/nearby', async (req, res) => {
    try {
        const regionId = req.query.region_id;
        const latStr = req.query.lat;
        const lngStr = req.query.lng;
        const excludeUserId = req.query.user_id;
        if (!regionId || !latStr || !lngStr) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_COORDINATES',
                    message: '"region_id", "lat", and "lng" query parameters are required.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const latitude = parseFloat(latStr);
        const longitude = parseFloat(lngStr);
        if (isNaN(latitude) || isNaN(longitude)) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_COORDINATES',
                    message: 'Coordinates must be valid numbers.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const nearbyBuddies = await BuddyService.getNearbyBuddies(regionId, latitude, longitude, excludeUserId, 5000 // 5km PostGIS search boundary
        );
        return res.json({
            success: true,
            data: nearbyBuddies,
            count: nearbyBuddies.length,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'NEARBY_BUDDIES_ERROR',
                message: error instanceof Error
                    ? error.message
                    : 'Failed to query nearby buddies',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
/**
 * POST /api/v1/buddy/request
 * Mutual opt-in connection flow (A requests B -> INITIATED_BY_A; reciprocal request -> MUTUAL_OPT_IN)
 */
buddyRouter.post('/request', async (req, res) => {
    try {
        const { fromUserId, toUserId, matchType, action } = req.body;
        if (!fromUserId || !toUserId || !matchType || !action) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_FIELDS',
                    message: '"fromUserId", "toUserId", "matchType", and "action" are required.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        if (fromUserId === toUserId) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'SELF_MATCH_INVALID',
                    message: 'Users cannot initiate buddy connection requests to themselves.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const match = await BuddyService.handleMatchAction({
            fromUserId,
            toUserId,
            matchType,
            action,
        });
        return res.json({
            success: true,
            data: match,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'MATCH_ACTION_ERROR',
                message: error instanceof Error
                    ? error.message
                    : 'Failed to process buddy match action',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
//# sourceMappingURL=buddy.js.map