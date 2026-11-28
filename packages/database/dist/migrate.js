import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sqlClient } from './client.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export async function runMigrations() {
    console.log('🚀 Running PostGIS database migrations for Local Connect...');
    try {
        const migrationsDir = path.resolve(__dirname, '../migrations');
        if (!fs.existsSync(migrationsDir)) {
            throw new Error(`Migrations directory not found at ${migrationsDir}`);
        }
        const migrationFiles = fs
            .readdirSync(migrationsDir)
            .filter((file) => file.endsWith('.sql'))
            .sort();
        console.log(`📁 Found ${migrationFiles.length} migration files to apply.`);
        for (const file of migrationFiles) {
            console.log(`  ▶ Applying ${file}...`);
            const filePath = path.join(migrationsDir, file);
            const sqlContent = fs.readFileSync(filePath, 'utf8');
            await sqlClient.unsafe(sqlContent);
            console.log(`  ✓ ${file} applied successfully.`);
        }
        console.log('✅ All migrations applied successfully!');
        // Verify PostGIS extension
        const [extensionRow] = await sqlClient `
      SELECT default_version, installed_version 
      FROM pg_available_extensions 
      WHERE name = 'postgis';
    `;
        console.log(`📍 PostGIS status: Installed version = ${extensionRow?.installed_version || 'N/A'}`);
    }
    catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
    finally {
        await sqlClient.end();
    }
}
// Allow direct CLI execution via `tsx src/migrate.ts`
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runMigrations();
}
//# sourceMappingURL=migrate.js.map