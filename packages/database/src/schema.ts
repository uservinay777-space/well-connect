import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { relations, sql, type InferInsertModel, type InferSelectModel } from 'drizzle-orm';
import type {
  GeoBoundingBox,
  GeoPolygon,
  RecommendationMetadata,
} from '@local-connect/types';
import { geometryPoint, geometryPolygon } from './custom-types.js';

// ==============================================================================
// PHASE 1 PostgreSQL ENUMS
// ==============================================================================

export const recommendationCategoryEnum = pgEnum('recommendation_category', [
  'FOOD',
  'CRAFT',
  'HISTORY',
  'DISCOUNT',
  'NGO',
]);

export const verificationStatusEnum = pgEnum('verification_status', [
  'VERIFIED',
  'COMMUNITY',
]);

export const phraseCategoryEnum = pgEnum('phrase_category', [
  'GREETING',
  'GRATITUDE',
  'COMMERCE',
  'ASSISTANCE',
]);

export const emergencyCategoryEnum = pgEnum('emergency_category', [
  'POLICE',
  'HOSPITAL',
  'AMBULANCE',
  'TOURIST_HELPLINE',
  'WOMEN_SAFETY',
]);

// ==============================================================================
// PHASE 2 TRAVEL BUDDY ENUMS
// ==============================================================================

export const verificationLevelEnum = pgEnum('verification_level', [
  'UNVERIFIED',
  'SELFIE_VERIFIED',
  'GOVT_ID_VERIFIED',
]);

export const selfieVerificationStatusEnum = pgEnum('selfie_verification_status', [
  'NONE',
  'PENDING',
  'APPROVED',
  'REJECTED',
]);

export const travelStyleEnum = pgEnum('travel_style', [
  'BACKPACKER',
  'BUDGET',
  'LEISURE',
  'WORKATION',
]);

export const tripPlanStatusEnum = pgEnum('trip_plan_status', [
  'PLANNING',
  'CONFIRMED',
  'CANCELLED',
]);

export const matchTypeEnum = pgEnum('match_type', [
  'PRE_VISIT',
  'ON_SITE',
]);

export const matchStatusEnum = pgEnum('match_status', [
  'INITIATED_BY_A',
  'INITIATED_BY_B',
  'MUTUAL_OPT_IN',
  'DECLINED',
  'BLOCKED',
]);

// ==============================================================================
// PHASE 3 GROUP TRIP & HOTEL DISCOUNT ENUMS
// ==============================================================================

export const hotelTierEnum = pgEnum('hotel_tier', [
  'BOUTIQUE',
  'HERITAGE',
  'HOMESTAY',
  'RESORT',
]);

export const groupTripStatusEnum = pgEnum('group_trip_status', [
  'PROPOSING',
  'QUORUM_REACHED',
  'NEGOTIATION_LOCKED',
  'CONFIRMED',
  'CANCELLED',
]);

export const commitmentStatusEnum = pgEnum('commitment_status', [
  'JOINED',
  'DEPOSIT_COMMITTED',
  'DROPPED',
]);

// ==============================================================================
// TABLES
// ==============================================================================

/**
 * Region model with PostGIS geofence polygon boundary and bounding box
 */
export const regions = pgTable(
  'regions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    state: varchar('state', { length: 255 }).notNull(),
    primaryLanguageCode: varchar('primary_language_code', { length: 10 }).notNull(),
    boundary: geometryPolygon('boundary').notNull(),
    boundingBox: jsonb('bounding_box')
      .$type<GeoPolygon | GeoBoundingBox>()
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_regions_boundary_gist').using('gist', table.boundary),
  ]
);

/**
 * Authentic recommendations belonging to a Region with PostGIS Point coordinates
 */
export const recommendations = pgTable(
  'recommendations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    regionId: uuid('region_id')
      .references(() => regions.id, { onDelete: 'cascade' })
      .notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    category: recommendationCategoryEnum('category').notNull(),
    description: text('description').notNull(),
    coordinates: geometryPoint('coordinates').notNull(),
    isTouristTrap: boolean('is_tourist_trap').default(false).notNull(),
    verificationStatus: verificationStatusEnum('verification_status')
      .default('VERIFIED')
      .notNull(),
    address: text('address').notNull(),
    metadata: jsonb('metadata')
      .$type<RecommendationMetadata>()
      .default({})
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_recommendations_coordinates_gist').using('gist', table.coordinates),
    index('idx_recommendations_region_id').on(table.regionId),
    index('idx_recommendations_category').on(table.category),
  ]
);

/**
 * Contextual micro-language phrases for daily pop-ups and text-to-speech
 */
export const languagePhrases = pgTable(
  'language_phrases',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    regionId: uuid('region_id')
      .references(() => regions.id, { onDelete: 'cascade' })
      .notNull(),
    languageName: varchar('language_name', { length: 100 }).notNull(),
    phraseEnglish: text('phrase_english').notNull(),
    phraseLocalScript: text('phrase_local_script').notNull(),
    phoneticTranscription: text('phonetic_transcription').notNull(),
    category: phraseCategoryEnum('category').notNull(),
    audioUrl: text('audio_url'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_language_phrases_region_id').on(table.regionId),
    index('idx_language_phrases_category').on(table.category),
  ]
);

/**
 * Critical emergency contacts cached on device for zero-connectivity access
 */
export const emergencyContacts = pgTable(
  'emergency_contacts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    regionId: uuid('region_id')
      .references(() => regions.id, { onDelete: 'cascade' })
      .notNull(),
    entityName: varchar('entity_name', { length: 255 }).notNull(),
    category: emergencyCategoryEnum('category').notNull(),
    phoneNumber: varchar('phone_number', { length: 50 }).notNull(),
    alternateNumber: varchar('alternate_number', { length: 50 }),
    address: text('address'),
    coordinates: geometryPoint('coordinates'),
    isTollFree: boolean('is_toll_free').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_emergency_contacts_region_id').on(table.regionId),
    index('idx_emergency_contacts_category').on(table.category),
  ]
);

/**
 * Phase 2 User Profiles (with privacy-by-design guarantees)
 */
export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).unique().notNull(),
    phone: varchar('phone', { length: 30 }).notNull(), // Strictly internal PII
    bio: varchar('bio', { length: 250 }),
    avatarUrl: text('avatar_url'),
    verificationLevel: verificationLevelEnum('verification_level')
      .default('UNVERIFIED')
      .notNull(),
    selfieVerificationStatus: selfieVerificationStatusEnum('selfie_verification_status')
      .default('NONE')
      .notNull(),
    isIdVerified: boolean('is_id_verified').default(false).notNull(),
    idVerificationToken: text('id_verification_token'), // Cryptographic token, NO raw Gov ID numbers stored
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_users_email').on(table.email),
    index('idx_users_verification_level').on(table.verificationLevel),
  ]
);

/**
 * Pre-Visit Trip Plans for temporal buddy matching
 */
export const tripPlans = pgTable(
  'trip_plans',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    destinationRegionId: uuid('destination_region_id')
      .references(() => regions.id, { onDelete: 'cascade' })
      .notNull(),
    travelStartMonth: timestamp('travel_start_month', { withTimezone: true }).notNull(),
    travelEndMonth: timestamp('travel_end_month', { withTimezone: true }).notNull(),
    travelStyle: travelStyleEnum('travel_style').notNull(),
    status: tripPlanStatusEnum('status').default('PLANNING').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_trip_plans_user_id').on(table.userId),
    index('idx_trip_plans_destination_region').on(table.destinationRegionId),
    index('idx_trip_plans_start_month').on(table.travelStartMonth),
    index('idx_trip_plans_travel_style').on(table.travelStyle),
  ]
);

/**
 * On-Site "Let's Connect" live presence (ephemeral 4-8 hr TTL with PostGIS Point coordinates)
 */
export const livePresence = pgTable(
  'live_presence',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    regionId: uuid('region_id')
      .references(() => regions.id, { onDelete: 'cascade' })
      .notNull(),
    coordinates: geometryPoint('coordinates').notNull(),
    isDiscoverable: boolean('is_discoverable').default(false).notNull(),
    lastPingAt: timestamp('last_ping_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    index('idx_live_presence_coordinates_gist').using('gist', table.coordinates),
    index('idx_live_presence_user_id').on(table.userId),
    index('idx_live_presence_region_id').on(table.regionId),
    index('idx_live_presence_discoverable').on(table.isDiscoverable),
  ]
);

/**
 * Mutual opt-in buddy connection states
 */
export const buddyMatches = pgTable(
  'buddy_matches',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userAId: uuid('user_a_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    userBId: uuid('user_b_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    matchType: matchTypeEnum('match_type').notNull(),
    status: matchStatusEnum('status').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_buddy_matches_user_a_id').on(table.userAId),
    index('idx_buddy_matches_user_b_id').on(table.userBId),
    index('idx_buddy_matches_status').on(table.status),
  ]
);

// ==============================================================================
// PHASE 3 TABLES: PARTNER HOTELS & GROUP TRIPS
// ==============================================================================

/**
 * Partner Hotels offering negotiated group discounts for 8-10+ travelers
 */
export const partnerHotels = pgTable(
  'partner_hotels',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    regionId: uuid('region_id')
      .references(() => regions.id, { onDelete: 'cascade' })
      .notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    address: text('address').notNull(),
    tier: hotelTierEnum('tier').notNull(),
    baseRackRate: integer('base_rack_rate').notNull(), // Rack rate per room per night in INR
    groupDiscountRate: integer('group_discount_rate').notNull(), // Negotiated group rate in INR
    commissionPercentage: numeric('commission_percentage', { precision: 5, scale: 2 })
      .default('10.00')
      .notNull(),
    contactEmail: text('contact_email'),
    images: jsonb('images').$type<string[]>().default([]).notNull(),
    coordinates: geometryPoint('coordinates').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_partner_hotels_coordinates_gist').using('gist', table.coordinates),
    index('idx_partner_hotels_region_id').on(table.regionId),
    index('idx_partner_hotels_tier').on(table.tier),
  ]
);

/**
 * Group Trips: Organic group formation, pooling, and quorum threshold tracking
 */
export const groupTrips = pgTable(
  'group_trips',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    creatorId: uuid('creator_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    destinationRegionId: uuid('destination_region_id')
      .references(() => regions.id, { onDelete: 'set null' }),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'),
    targetMonth: timestamp('target_month', { withTimezone: true }).notNull(),
    targetGroupSize: integer('target_group_size').default(10).notNull(),
    minQuorum: integer('min_quorum').default(8).notNull(),
    currentMemberCount: integer('current_member_count').default(1).notNull(),
    status: groupTripStatusEnum('status').default('PROPOSING').notNull(),
    selectedHotelId: uuid('selected_hotel_id')
      .references(() => partnerHotels.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_group_trips_creator_id').on(table.creatorId),
    index('idx_group_trips_destination_region').on(table.destinationRegionId),
    index('idx_group_trips_status').on(table.status),
    index('idx_group_trips_target_month').on(table.targetMonth),
  ]
);

/**
 * Group Memberships: Track traveler commitment and deposits
 */
export const groupMemberships = pgTable(
  'group_memberships',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    groupTripId: uuid('group_trip_id')
      .references(() => groupTrips.id, { onDelete: 'cascade' })
      .notNull(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    commitmentStatus: commitmentStatusEnum('commitment_status')
      .default('JOINED')
      .notNull(),
    depositAmountInr: integer('deposit_amount_inr').default(0).notNull(),
    joinedAt: timestamp('joined_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_group_memberships_trip_id').on(table.groupTripId),
    index('idx_group_memberships_user_id').on(table.userId),
    uniqueIndex('idx_group_memberships_trip_user').on(table.groupTripId, table.userId),
  ]
);

/**
 * Group Destination Votes: For undecided destination pooling
 */
export const groupDestinationVotes = pgTable(
  'group_destination_votes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    groupTripId: uuid('group_trip_id')
      .references(() => groupTrips.id, { onDelete: 'cascade' })
      .notNull(),
    suggestedRegionId: uuid('suggested_region_id')
      .references(() => regions.id, { onDelete: 'cascade' })
      .notNull(),
    voteCount: integer('vote_count').default(0).notNull(),
  },
  (table) => [
    index('idx_group_votes_trip_id').on(table.groupTripId),
    index('idx_group_votes_region_id').on(table.suggestedRegionId),
  ]
);

// ==============================================================================
// DRIZZLE RELATIONS
// ==============================================================================

export const regionsRelations = relations(regions, ({ many }) => ({
  recommendations: many(recommendations),
  languagePhrases: many(languagePhrases),
  emergencyContacts: many(emergencyContacts),
  tripPlans: many(tripPlans),
  livePresences: many(livePresence),
  partnerHotels: many(partnerHotels),
  groupTrips: many(groupTrips),
  destinationVotes: many(groupDestinationVotes),
}));

export const recommendationsRelations = relations(recommendations, ({ one }) => ({
  region: one(regions, {
    fields: [recommendations.regionId],
    references: [regions.id],
  }),
}));

export const languagePhrasesRelations = relations(languagePhrases, ({ one }) => ({
  region: one(regions, {
    fields: [languagePhrases.regionId],
    references: [regions.id],
  }),
}));

export const emergencyContactsRelations = relations(emergencyContacts, ({ one }) => ({
  region: one(regions, {
    fields: [emergencyContacts.regionId],
    references: [regions.id],
  }),
}));

export const usersRelations = relations(users, ({ many, one }) => ({
  tripPlans: many(tripPlans),
  livePresence: one(livePresence, {
    fields: [users.id],
    references: [livePresence.userId],
  }),
  matchesInitiated: many(buddyMatches, { relationName: 'matches_user_a' }),
  matchesReceived: many(buddyMatches, { relationName: 'matches_user_b' }),
  createdGroupTrips: many(groupTrips),
  groupMemberships: many(groupMemberships),
}));

export const tripPlansRelations = relations(tripPlans, ({ one }) => ({
  user: one(users, {
    fields: [tripPlans.userId],
    references: [users.id],
  }),
  destinationRegion: one(regions, {
    fields: [tripPlans.destinationRegionId],
    references: [regions.id],
  }),
}));

export const livePresenceRelations = relations(livePresence, ({ one }) => ({
  user: one(users, {
    fields: [livePresence.userId],
    references: [users.id],
  }),
  region: one(regions, {
    fields: [livePresence.regionId],
    references: [regions.id],
  }),
}));

export const buddyMatchesRelations = relations(buddyMatches, ({ one }) => ({
  userA: one(users, {
    fields: [buddyMatches.userAId],
    references: [users.id],
    relationName: 'matches_user_a',
  }),
  userB: one(users, {
    fields: [buddyMatches.userBId],
    references: [users.id],
    relationName: 'matches_user_b',
  }),
}));

export const partnerHotelsRelations = relations(partnerHotels, ({ one, many }) => ({
  region: one(regions, {
    fields: [partnerHotels.regionId],
    references: [regions.id],
  }),
  groupTrips: many(groupTrips),
}));

export const groupTripsRelations = relations(groupTrips, ({ one, many }) => ({
  creator: one(users, {
    fields: [groupTrips.creatorId],
    references: [users.id],
  }),
  destinationRegion: one(regions, {
    fields: [groupTrips.destinationRegionId],
    references: [regions.id],
  }),
  selectedHotel: one(partnerHotels, {
    fields: [groupTrips.selectedHotelId],
    references: [partnerHotels.id],
  }),
  memberships: many(groupMemberships),
  destinationVotes: many(groupDestinationVotes),
}));

export const groupMembershipsRelations = relations(groupMemberships, ({ one }) => ({
  groupTrip: one(groupTrips, {
    fields: [groupMemberships.groupTripId],
    references: [groupTrips.id],
  }),
  user: one(users, {
    fields: [groupMemberships.userId],
    references: [users.id],
  }),
}));

export const groupDestinationVotesRelations = relations(groupDestinationVotes, ({ one }) => ({
  groupTrip: one(groupTrips, {
    fields: [groupDestinationVotes.groupTripId],
    references: [groupTrips.id],
  }),
  suggestedRegion: one(regions, {
    fields: [groupDestinationVotes.suggestedRegionId],
    references: [regions.id],
  }),
}));

// ==============================================================================
// INFERRED TYPES
// ==============================================================================

export type RegionRow = InferSelectModel<typeof regions>;
export type NewRegionRow = InferInsertModel<typeof regions>;

export type RecommendationRow = InferSelectModel<typeof recommendations>;
export type NewRecommendationRow = InferInsertModel<typeof recommendations>;

export type LanguagePhraseRow = InferSelectModel<typeof languagePhrases>;
export type NewLanguagePhraseRow = InferInsertModel<typeof languagePhrases>;

export type EmergencyContactRow = InferSelectModel<typeof emergencyContacts>;
export type NewEmergencyContactRow = InferInsertModel<typeof emergencyContacts>;

export type UserRow = InferSelectModel<typeof users>;
export type NewUserRow = InferInsertModel<typeof users>;

export type TripPlanRow = InferSelectModel<typeof tripPlans>;
export type NewTripPlanRow = InferInsertModel<typeof tripPlans>;

export type LivePresenceRow = InferSelectModel<typeof livePresence>;
export type NewLivePresenceRow = InferInsertModel<typeof livePresence>;

export type BuddyMatchRow = InferSelectModel<typeof buddyMatches>;
export type NewBuddyMatchRow = InferInsertModel<typeof buddyMatches>;

export type PartnerHotelRow = InferSelectModel<typeof partnerHotels>;
export type NewPartnerHotelRow = InferInsertModel<typeof partnerHotels>;

export type GroupTripRow = InferSelectModel<typeof groupTrips>;
export type NewGroupTripRow = InferInsertModel<typeof groupTrips>;

export type GroupMembershipRow = InferSelectModel<typeof groupMemberships>;
export type NewGroupMembershipRow = InferInsertModel<typeof groupMemberships>;

export type GroupDestinationVoteRow = InferSelectModel<typeof groupDestinationVotes>;
export type NewGroupDestinationVoteRow = InferInsertModel<typeof groupDestinationVotes>;
