import { Router } from 'express';
import { GroupTripService } from '../services/group-service.js';
export const hotelsRouter = Router();
/**
 * GET /api/v1/hotels/group-offers?region_id={id}&group_size={size}
 * Return partner boutique hotels with negotiated group discount rates
 */
hotelsRouter.get('/group-offers', async (req, res) => {
    try {
        const regionId = req.query.region_id;
        const groupSizeStr = req.query.group_size;
        if (!regionId) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_REGION_ID',
                    message: '"region_id" query parameter is required.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const groupSize = groupSizeStr ? parseInt(groupSizeStr, 10) : 8;
        const offers = await GroupTripService.getGroupHotelOffers(regionId, isNaN(groupSize) ? 8 : groupSize);
        return res.json({
            success: true,
            data: offers,
            count: offers.length,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'HOTEL_OFFERS_ERROR',
                message: error instanceof Error
                    ? error.message
                    : 'Failed to query group hotel offers',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
//# sourceMappingURL=hotels.js.map