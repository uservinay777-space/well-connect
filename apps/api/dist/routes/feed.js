import { Router } from 'express';
import { FeedService } from '../services/feed-service.js';
export const feedRouter = Router();
/**
 * GET /api/v1/feed?lat=...&lng=...
 * Location-triggered Phase 1 MVP feed:
 * 1. PostGIS Geofence detection for active Region (with in-memory spatial fallback)
 * 2. 5-8 Authentic Recommendations (ranked by proximity, tourist traps excluded)
 * 3. 3-5 Contextual Micro-Language Pop-up Phrases with TTS audio
 * 4. Auto-Saved Emergency Contacts (Tourist Police, Hospital, 112, 1091)
 */
feedRouter.get('/', async (req, res) => {
    try {
        const latStr = req.query.lat;
        const lngStr = req.query.lng;
        if (!latStr || !lngStr) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_COORDINATES',
                    message: 'Both "lat" (latitude) and "lng" (longitude) query parameters are required.',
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
                    message: 'Coordinates must be valid floating point numbers.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const feedData = await FeedService.getFeedForCoordinates({
            latitude,
            longitude,
        });
        return res.json({
            success: true,
            data: feedData,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'FEED_FETCH_ERROR',
                message: error instanceof Error ? error.message : 'Failed to generate location feed',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
//# sourceMappingURL=feed.js.map