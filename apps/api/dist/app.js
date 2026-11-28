import express from 'express';
import cors from 'cors';
import { healthRouter } from './routes/health.js';
import { regionsRouter } from './routes/regions.js';
import { feedRouter } from './routes/feed.js';
import { buddyRouter } from './routes/buddy.js';
import { groupsRouter } from './routes/groups.js';
import { hotelsRouter } from './routes/hotels.js';
export function createApp() {
    const app = express();
    app.use(cors());
    app.use(express.json());
    // API Routes
    app.use('/health', healthRouter);
    app.use('/api/v1/feed', feedRouter);
    app.use('/api/v1/regions', regionsRouter);
    app.use('/api/v1/buddy', buddyRouter);
    app.use('/api/v1/groups', groupsRouter);
    app.use('/api/v1/hotels', hotelsRouter);
    // Fallback 404
    app.use((_req, res) => {
        res.status(404).json({
            success: false,
            error: {
                code: 'ROUTE_NOT_FOUND',
                message: 'The requested resource was not found on Local Connect API.',
            },
            timestamp: new Date().toISOString(),
        });
    });
    return app;
}
//# sourceMappingURL=app.js.map