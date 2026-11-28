import * as dotenv from 'dotenv';
import { createApp } from './app.js';

dotenv.config({ path: '../../.env' });
dotenv.config();

const app = createApp();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.listen(PORT, () => {
  console.log('===============================================================');
  console.log(`🚀 Local Connect API server listening on http://localhost:${PORT}`);
  console.log(`🗺️  Health check: http://localhost:${PORT}/health`);
  console.log(`📍 Geofence feed: http://localhost:${PORT}/api/v1/feed?lat=15.5921&lng=73.7745`);
  console.log('===============================================================');
});

