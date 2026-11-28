-- ==============================================================================
-- Local Connect: Phase 1 PostGIS Schema Migration
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Create Enums
DO $$ BEGIN
    CREATE TYPE "recommendation_category" AS ENUM ('FOOD', 'CRAFT', 'HISTORY', 'DISCOUNT', 'NGO');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "verification_status" AS ENUM ('VERIFIED', 'COMMUNITY');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "phrase_category" AS ENUM ('GREETING', 'GRATITUDE', 'COMMERCE', 'ASSISTANCE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "emergency_category" AS ENUM ('POLICE', 'HOSPITAL', 'AMBULANCE', 'TOURIST_HELPLINE', 'WOMEN_SAFETY');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Create Regions Table
CREATE TABLE IF NOT EXISTS "regions" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "name" VARCHAR(255) NOT NULL,
    "state" VARCHAR(255) NOT NULL,
    "primary_language_code" VARCHAR(10) NOT NULL,
    "boundary" GEOMETRY(Polygon, 4326) NOT NULL,
    "bounding_box" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Create Recommendations Table
CREATE TABLE IF NOT EXISTS "recommendations" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "region_id" UUID NOT NULL REFERENCES "regions"("id") ON DELETE CASCADE,
    "title" VARCHAR(255) NOT NULL,
    "category" "recommendation_category" NOT NULL,
    "description" TEXT NOT NULL,
    "coordinates" GEOMETRY(Point, 4326) NOT NULL,
    "is_tourist_trap" BOOLEAN NOT NULL DEFAULT FALSE,
    "verification_status" "verification_status" NOT NULL DEFAULT 'VERIFIED',
    "address" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Create Language Phrases Table
CREATE TABLE IF NOT EXISTS "language_phrases" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "region_id" UUID NOT NULL REFERENCES "regions"("id") ON DELETE CASCADE,
    "language_name" VARCHAR(100) NOT NULL,
    "phrase_english" TEXT NOT NULL,
    "phrase_local_script" TEXT NOT NULL,
    "phonetic_transcription" TEXT NOT NULL,
    "category" "phrase_category" NOT NULL,
    "audio_url" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Create Emergency Contacts Table
CREATE TABLE IF NOT EXISTS "emergency_contacts" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "region_id" UUID NOT NULL REFERENCES "regions"("id") ON DELETE CASCADE,
    "entity_name" VARCHAR(255) NOT NULL,
    "category" "emergency_category" NOT NULL,
    "phone_number" VARCHAR(50) NOT NULL,
    "alternate_number" VARCHAR(50),
    "address" TEXT NOT NULL,
    "coordinates" GEOMETRY(Point, 4326) NOT NULL,
    "is_toll_free" BOOLEAN NOT NULL DEFAULT FALSE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. High-Performance Spatial GiST Indices
CREATE INDEX IF NOT EXISTS "idx_regions_boundary_gist" ON "regions" USING GIST ("boundary");
CREATE INDEX IF NOT EXISTS "idx_recommendations_coordinates_gist" ON "recommendations" USING GIST ("coordinates");
CREATE INDEX IF NOT EXISTS "idx_emergency_contacts_coordinates_gist" ON "emergency_contacts" USING GIST ("coordinates");

-- 8. Relational Lookup Indices
CREATE INDEX IF NOT EXISTS "idx_recommendations_region_id" ON "recommendations" ("region_id");
CREATE INDEX IF NOT EXISTS "idx_recommendations_category" ON "recommendations" ("category");
CREATE INDEX IF NOT EXISTS "idx_language_phrases_region_id" ON "language_phrases" ("region_id");
CREATE INDEX IF NOT EXISTS "idx_emergency_contacts_region_id" ON "emergency_contacts" ("region_id");

