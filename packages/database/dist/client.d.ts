import postgres from 'postgres';
import * as schema from './schema.js';
export declare const sqlClient: postgres.Sql<{}>;
export declare const db: import("drizzle-orm/postgres-js").PostgresJsDatabase<typeof schema> & {
    $client: postgres.Sql<{}>;
};
export declare function checkDbConnection(): Promise<boolean>;
export declare function isDbConnected(): boolean;
export declare function closeDb(): Promise<void>;
//# sourceMappingURL=client.d.ts.map