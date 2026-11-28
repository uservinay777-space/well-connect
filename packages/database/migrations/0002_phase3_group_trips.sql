-- Phase 3: Group Trip Formation & Negotiated Hotel Discounts DDL
-- Local Connect - Group Pooling & Quorum Threshold Triggers

DO $$ BEGIN
  CREATE TYPE hotel_tier AS ENUM ('BOUTIQUE', 'HERITAGE', 'HOMESTAY', 'RESORT');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE group_trip_status AS ENUM ('PROPOSING', 'QUORUM_REACHED', 'NEGOTIATION_LOCKED', 'CONFIRMED', 'CANCELLED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE commitment_status AS ENUM ('JOINED', 'DEPOSIT_COMMITTED', 'DROPPED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS partner_hotels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  tier hotel_tier NOT NULL,
  base_rack_rate INTEGER NOT NULL,
  group_discount_rate INTEGER NOT NULL,
  commission_percentage NUMERIC(5, 2) NOT NULL DEFAULT 10.00,
  contact_email TEXT,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  coordinates geometry(Point, 4326) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_partner_hotels_coordinates_gist ON partner_hotels USING gist (coordinates);
CREATE INDEX IF NOT EXISTS idx_partner_hotels_region_id ON partner_hotels(region_id);
CREATE INDEX IF NOT EXISTS idx_partner_hotels_tier ON partner_hotels(tier);

CREATE TABLE IF NOT EXISTS group_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  destination_region_id UUID REFERENCES regions(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  target_month TIMESTAMPTZ NOT NULL,
  target_group_size INTEGER NOT NULL DEFAULT 10,
  min_quorum INTEGER NOT NULL DEFAULT 8,
  current_member_count INTEGER NOT NULL DEFAULT 1,
  status group_trip_status NOT NULL DEFAULT 'PROPOSING',
  selected_hotel_id UUID REFERENCES partner_hotels(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_group_trips_creator_id ON group_trips(creator_id);
CREATE INDEX IF NOT EXISTS idx_group_trips_destination_region ON group_trips(destination_region_id);
CREATE INDEX IF NOT EXISTS idx_group_trips_status ON group_trips(status);
CREATE INDEX IF NOT EXISTS idx_group_trips_target_month ON group_trips(target_month);

CREATE TABLE IF NOT EXISTS group_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_trip_id UUID NOT NULL REFERENCES group_trips(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  commitment_status commitment_status NOT NULL DEFAULT 'JOINED',
  deposit_amount_inr INTEGER NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_group_trip_user UNIQUE (group_trip_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_group_memberships_trip_id ON group_memberships(group_trip_id);
CREATE INDEX IF NOT EXISTS idx_group_memberships_user_id ON group_memberships(user_id);

CREATE TABLE IF NOT EXISTS group_destination_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_trip_id UUID NOT NULL REFERENCES group_trips(id) ON DELETE CASCADE,
  suggested_region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  vote_count INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_group_votes_trip_id ON group_destination_votes(group_trip_id);
CREATE INDEX IF NOT EXISTS idx_group_votes_region_id ON group_destination_votes(suggested_region_id);

