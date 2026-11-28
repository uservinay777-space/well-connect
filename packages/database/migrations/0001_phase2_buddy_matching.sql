-- ==============================================================================
-- Local Connect: Phase 2 Travel Buddy Matching Migration
-- ==============================================================================

-- 1. Create Enums
DO $$ BEGIN
    CREATE TYPE "verification_level" AS ENUM ('UNVERIFIED', 'SELFIE_VERIFIED', 'GOVT_ID_VERIFIED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "selfie_verification_status" AS ENUM ('NONE', 'PENDING', 'APPROVED', 'REJECTED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "travel_style" AS ENUM ('BACKPACKER', 'BUDGET', 'LEISURE', 'WORKATION');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "trip_plan_status" AS ENUM ('PLANNING', 'CONFIRMED', 'CANCELLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "match_type" AS ENUM ('PRE_VISIT', 'ON_SITE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "match_status" AS ENUM ('INITIATED_BY_A', 'INITIATED_BY_B', 'MUTUAL_OPT_IN', 'DECLINED', 'BLOCKED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Create Users Table
CREATE TABLE IF NOT EXISTS "users" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,
    "phone" TEXT NOT NULL,
    "bio" VARCHAR(250),
    "avatar_url" TEXT,
    "verification_level" "verification_level" NOT NULL DEFAULT 'UNVERIFIED',
    "selfie_verification_status" "selfie_verification_status" NOT NULL DEFAULT 'NONE',
    "is_id_verified" BOOLEAN NOT NULL DEFAULT FALSE,
    "id_verification_token" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Create Trip Plans Table (Pre-Visit Planning)
CREATE TABLE IF NOT EXISTS "trip_plans" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "destination_region_id" UUID NOT NULL REFERENCES "regions"("id") ON DELETE CASCADE,
    "travel_start_month" TIMESTAMPTZ NOT NULL,
    "travel_end_month" TIMESTAMPTZ NOT NULL,
    "travel_style" "travel_style" NOT NULL,
    "status" "trip_plan_status" NOT NULL DEFAULT 'PLANNING',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Create Live Presence Table (On-Site Mode / "Let's Connect")
CREATE TABLE IF NOT EXISTS "live_presence" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "user_id" UUID NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
    "region_id" UUID NOT NULL REFERENCES "regions"("id") ON DELETE CASCADE,
    "coordinates" GEOMETRY(Point, 4326) NOT NULL,
    "is_discoverable" BOOLEAN NOT NULL DEFAULT FALSE,
    "last_ping_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "expires_at" TIMESTAMPTZ NOT NULL
);

-- 5. Create Buddy Matches Table (Mutual Opt-in)
CREATE TABLE IF NOT EXISTS "buddy_matches" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "user_a_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "user_b_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "match_type" "match_type" NOT NULL,
    "status" "match_status" NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Spatial & Relational Indices
CREATE INDEX IF NOT EXISTS "idx_users_email" ON "users"("email");
CREATE INDEX IF NOT EXISTS "idx_users_verification_level" ON "users"("verification_level");

CREATE INDEX IF NOT EXISTS "idx_trip_plans_user_id" ON "trip_plans"("user_id");
CREATE INDEX IF NOT EXISTS "idx_trip_plans_destination_region_id" ON "trip_plans"("destination_region_id");
CREATE INDEX IF NOT EXISTS "idx_trip_plans_start_month" ON "trip_plans"("travel_start_month");

CREATE INDEX IF NOT EXISTS "idx_live_presence_coordinates_gist" ON "live_presence" USING GIST ("coordinates");
CREATE INDEX IF NOT EXISTS "idx_live_presence_user_id" ON "live_presence"("user_id");
CREATE INDEX IF NOT EXISTS "idx_live_presence_region_id" ON "live_presence"("region_id");
CREATE INDEX IF NOT EXISTS "idx_live_presence_discoverable" ON "live_presence"("is_discoverable");

CREATE INDEX IF NOT EXISTS "idx_buddy_matches_user_a_id" ON "buddy_matches"("user_a_id");
CREATE INDEX IF NOT EXISTS "idx_buddy_matches_user_b_id" ON "buddy_matches"("user_b_id");
CREATE INDEX IF NOT EXISTS "idx_buddy_matches_status" ON "buddy_matches"("status");

