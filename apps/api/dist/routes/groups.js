import { Router } from 'express';
import { GroupTripService } from '../services/group-service.js';
export const groupsRouter = Router();
/**
 * POST /api/v1/groups
 * Create a new open group trip proposal
 */
groupsRouter.post('/', async (req, res) => {
    try {
        const { creatorId, destinationRegionId, title, description, targetMonth, targetGroupSize, minQuorum, } = req.body;
        if (!creatorId || !title || !targetMonth) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_FIELDS',
                    message: '"creatorId", "title", and "targetMonth" are required.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const trip = await GroupTripService.createGroupTrip({
            creatorId,
            destinationRegionId: destinationRegionId || null,
            title,
            description: description || null,
            targetMonth,
            targetGroupSize: targetGroupSize || 10,
            minQuorum: minQuorum || 8,
        });
        return res.status(201).json({
            success: true,
            data: trip,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'GROUP_CREATE_ERROR',
                message: error instanceof Error
                    ? error.message
                    : 'Failed to create group trip proposal',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
/**
 * GET /api/v1/groups?region_id={id}&user_id={userId}
 * List active group trips with progress bars and unlocked partner hotel deals
 */
groupsRouter.get('/', async (req, res) => {
    try {
        const regionId = req.query.region_id;
        const userId = req.query.user_id;
        const trips = await GroupTripService.listGroupTrips(regionId, userId);
        return res.json({
            success: true,
            data: trips,
            count: trips.length,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            error: {
                code: 'GROUP_LIST_ERROR',
                message: error instanceof Error ? error.message : 'Failed to list group trips',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
/**
 * POST /api/v1/groups/:id/join
 * Join an open group trip. When currentMemberCount >= minQuorum,
 * automatically transitions status to QUORUM_REACHED.
 */
groupsRouter.post('/:id/join', async (req, res) => {
    try {
        const tripId = String(req.params.id);
        const { userId, depositAmountInr } = req.body;
        if (!userId) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_USER_ID',
                    message: '"userId" is required to join a group trip.',
                },
                timestamp: new Date().toISOString(),
            });
        }
        const result = await GroupTripService.joinGroupTrip(tripId, {
            userId,
            depositAmountInr: typeof depositAmountInr === 'number' ? depositAmountInr : 0,
        });
        return res.json({
            success: true,
            data: result,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        const isConflict = error instanceof Error && error.message.includes('already a member');
        return res.status(isConflict ? 409 : 500).json({
            success: false,
            error: {
                code: isConflict ? 'ALREADY_JOINED' : 'JOIN_GROUP_ERROR',
                message: error instanceof Error ? error.message : 'Failed to join group trip',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
//# sourceMappingURL=groups.js.map