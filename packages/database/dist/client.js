import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as dotenv from 'dotenv';
import * as schema from './schema.js';
// Load root and local .env files
dotenv.config({ path: '../../.env' });
dotenv.config();
const connectionString = process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/local_connect';
const connectTimeout = process.env.DB_CONNECT_TIMEOUT
    ? parseInt(process.env.DB_CONNECT_TIMEOUT, 10)
    : 1;
// Client for queries
export const sqlClient = postgres(connectionString, {
    max: process.env.DB_MAX_CONNECTIONS ? parseInt(process.env.DB_MAX_CONNECTIONS, 10) : 10,
    idle_timeout: 20,
    connect_timeout: connectTimeout,
});
export const pool = sqlClient;
export const db = drizzle(sqlClient, { schema });
let cachedDbStatus = null;
let lastCheckTimestamp = 0;
export async function checkDbConnection() {
    const now = Date.now();
    if (cachedDbStatus !== null && now - lastCheckTimestamp < 5000) {
        return cachedDbStatus;
    }
    try {
        await sqlClient `SELECT 1`;
        cachedDbStatus = true;
    }
    catch {
        cachedDbStatus = false;
    }
    lastCheckTimestamp = now;
    return cachedDbStatus;
}
export function isDbConnected() {
    return cachedDbStatus === true;
}
export async function closeDb() {
    try {
        await sqlClient.end({ timeout: 1 });
    }
    catch {
        // Ignore close errors if socket is not open
    }
}
//# sourceMappingURL=client.js.map