import * as dotenv from 'dotenv';
import { createApp } from './app.js';
dotenv.config({ path: '../../.env' });
dotenv.config();
const app = createApp();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
    console.log('===============================================================');
    console.log(`🚀 Local Connect API server listening on http://${HOST}:${PORT}`);
    console.log(`🗺️  Health check: http://${HOST}:${PORT}/health`);
    console.log(`📍 Geofence feed: http://${HOST}:${PORT}/api/v1/feed?lat=15.5921&lng=73.7745`);
    console.log('===============================================================');
});
//# sourceMappingURL=server.js.map