import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as dotenv from 'dotenv';
import * as schema from './schema.js';

// Load root and local .env files
dotenv.config({ path: '../../.env' });
dotenv.config();

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/local_connect';

// Client & Pool for queries with non-blocking 1000ms connection and idle timeouts
export const sqlClient = postgres(connectionString, {
  max: process.env.DB_MAX_CONNECTIONS ? parseInt(process.env.DB_MAX_CONNECTIONS, 10) : 5,
  idle_timeout: 1, // 1000ms idle timeout
  connect_timeout: 1, // 1000ms connection timeout (does not block when Docker/Postgres is offline)
});

export const pool = sqlClient;

export const db = drizzle(sqlClient, { schema });

let cachedDbStatus: boolean | null = null;
let lastCheckTimestamp = 0;

export async function checkDbConnection(): Promise<boolean> {
  const now = Date.now();
  if (cachedDbStatus !== null && now - lastCheckTimestamp < 5000) {
    return cachedDbStatus;
  }
  try {
    await sqlClient`SELECT 1`;
    cachedDbStatus = true;
  } catch {
    cachedDbStatus = false;
  }
  lastCheckTimestamp = now;
  return cachedDbStatus;
}

export function isDbConnected(): boolean {
  return cachedDbStatus === true;
}

export async function closeDb(): Promise<void> {
  try {
    await sqlClient.end({ timeout: 1 });
  } catch {
    // Ignore close errors if socket is not open
  }
}

