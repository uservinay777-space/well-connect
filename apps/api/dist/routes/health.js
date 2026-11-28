import { Router } from 'express';
import { sqlClient } from '@local-connect/database';
export const healthRouter = Router();
healthRouter.get('/', async (_req, res) => {
    try {
        const startTime = Date.now();
        const [dbResult] = await sqlClient `
      SELECT 
        current_database() AS database_name,
        PostGIS_Full_Version() AS postgis_version,
        NOW() AS server_time;
    `;
        const latency = Date.now() - startTime;
        res.json({
            status: 'healthy',
            service: 'Local Connect API',
            timestamp: new Date().toISOString(),
            database: {
                connected: true,
                latencyMs: latency,
                name: dbResult?.database_name,
                postgis: dbResult?.postgis_version,
            },
        });
    }
    catch (error) {
        res.status(503).json({
            status: 'unhealthy',
            service: 'Local Connect API',
            timestamp: new Date().toISOString(),
            database: {
                connected: false,
                error: error instanceof Error ? error.message : 'Database connection error',
            },
        });
    }
});
//# sourceMappingURL=health.js.map