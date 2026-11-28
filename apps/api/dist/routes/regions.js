import { Router } from 'express';
import { db, regions, recommendations, languagePhrases, emergencyContacts, } from '@local-connect/database';
import { eq } from 'drizzle-orm';
export const regionsRouter = Router();
// GET /api/v1/regions - List all supported regions
regionsRouter.get('/', async (_req, res) => {
    try {
        const allRegions = await db.select().from(regions);
        res.json({
            success: true,
            data: allRegions,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: {
                code: 'REGIONS_FETCH_ERROR',
                message: error instanceof Error ? error.message : 'Failed to fetch regions',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
// GET /api/v1/regions/:id - Get single region details
regionsRouter.get('/:id', async (req, res) => {
    try {
        const id = String(req.params.id);
        const [region] = await db
            .select()
            .from(regions)
            .where(eq(regions.id, id))
            .limit(1);
        if (!region) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'REGION_NOT_FOUND',
                    message: `Region with id ${id} does not exist`,
                },
                timestamp: new Date().toISOString(),
            });
        }
        res.json({
            success: true,
            data: region,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: {
                code: 'REGION_FETCH_ERROR',
                message: error instanceof Error ? error.message : 'Failed to fetch region',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
// GET /api/v1/regions/:id/recommendations
regionsRouter.get('/:id/recommendations', async (req, res) => {
    try {
        const id = String(req.params.id);
        const list = await db
            .select()
            .from(recommendations)
            .where(eq(recommendations.regionId, id));
        res.json({
            success: true,
            data: list,
            count: list.length,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: {
                code: 'RECOMMENDATIONS_FETCH_ERROR',
                message: error instanceof Error ? error.message : 'Failed to fetch recommendations',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
// GET /api/v1/regions/:id/phrases
regionsRouter.get('/:id/phrases', async (req, res) => {
    try {
        const id = String(req.params.id);
        const phrases = await db
            .select()
            .from(languagePhrases)
            .where(eq(languagePhrases.regionId, id));
        res.json({
            success: true,
            data: phrases,
            count: phrases.length,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: {
                code: 'PHRASES_FETCH_ERROR',
                message: error instanceof Error ? error.message : 'Failed to fetch phrases',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
// GET /api/v1/regions/:id/emergency
regionsRouter.get('/:id/emergency', async (req, res) => {
    try {
        const id = String(req.params.id);
        const contacts = await db
            .select()
            .from(emergencyContacts)
            .where(eq(emergencyContacts.regionId, id));
        res.json({
            success: true,
            data: contacts,
            count: contacts.length,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: {
                code: 'EMERGENCY_CONTACTS_FETCH_ERROR',
                message: error instanceof Error ? error.message : 'Failed to fetch emergency contacts',
            },
            timestamp: new Date().toISOString(),
        });
    }
});
//# sourceMappingURL=regions.js.map