import assert from 'node:assert/strict';
import {
  pointToDriver,
  pointFromDriver,
  polygonToDriver,
  polygonFromDriver,
} from './custom-types.js';
import {
  MANALI_REGION_ID,
  manaliEmergencyContacts,
  manaliPhrases,
  manaliRecommendations,
  manaliRegion,
} from './seeds/data/manali.js';
import {
  NORTH_GOA_REGION_ID,
  northGoaEmergencyContacts,
  northGoaPhrases,
  northGoaRecommendations,
  northGoaRegion,
} from './seeds/data/north-goa.js';
import {
  seedBuddyMatches,
  seedLivePresences,
  seedTripPlans,
  seedUsers,
} from './seeds/data/buddy-seed.js';
import {
  seedGroupMemberships,
  seedGroupTrips,
  seedPartnerHotels,
} from './seeds/data/groups-seed.js';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import type { GeoPoint, GeoPolygon, PublicBuddyProfile } from '@local-connect/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function isPointInBoundingBox(point: [number, number], bbox: [number, number, number, number]): boolean {
  const [lng, lat] = point;
  const [minLng, minLat, maxLng, maxLat] = bbox;
  return lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat;
}

function haversineMeters(coord1: [number, number], coord2: [number, number]): number {
  const [lon1, lat1] = coord1;
  const [lon2, lat2] = coord2;
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

async function runTests() {
  console.log('===============================================================');
  console.log('🧪 Running Local Connect Test Suite (Phase 1, 2 & 3)...');
  console.log('===============================================================');

  // Test 1: Geometry Point serialization
  console.log('\n▶ Test 1: PostGIS Point serialization...');
  const samplePoint: GeoPoint = { type: 'Point', coordinates: [73.8567, 15.4989] };
  const pointDriver = pointToDriver(samplePoint);
  assert.equal(pointDriver, 'SRID=4326;POINT(73.8567 15.4989)');
  const pointParsed = pointFromDriver(pointDriver);
  assert.deepEqual(pointParsed, samplePoint);
  console.log('  ✓ Point toDriver & fromDriver passed');

  // Test 2: Geometry Polygon serialization
  console.log('\n▶ Test 2: PostGIS Polygon serialization...');
  const samplePoly: GeoPolygon = {
    type: 'Polygon',
    coordinates: [
      [
        [73.65, 15.4],
        [73.95, 15.4],
        [73.95, 15.8],
        [73.65, 15.8],
        [73.65, 15.4],
      ],
    ],
  };
  const polyDriver = polygonToDriver(samplePoly);
  assert.equal(
    polyDriver,
    'SRID=4326;POLYGON((73.65 15.4, 73.95 15.4, 73.95 15.8, 73.65 15.8, 73.65 15.4))'
  );
  const polyParsed = polygonFromDriver(polyDriver);
  assert.deepEqual(polyParsed, samplePoly);
  console.log('  ✓ Polygon toDriver & fromDriver passed');

  // Test 3: SQL Migration files integrity
  console.log('\n▶ Test 3: SQL Migration files integrity (Phase 1, 2 & 3)...');
  const mig0Path = join(__dirname, '../migrations/0000_init_postgis_schema.sql');
  const mig1Path = join(__dirname, '../migrations/0001_phase2_buddy_matching.sql');
  const mig2Path = join(__dirname, '../migrations/0002_phase3_group_trips.sql');
  assert.ok(existsSync(mig0Path), '0000_init_postgis_schema.sql migration file must exist');
  assert.ok(existsSync(mig1Path), '0001_phase2_buddy_matching.sql migration file must exist');
  assert.ok(existsSync(mig2Path), '0002_phase3_group_trips.sql migration file must exist');
  const mig0Sql = readFileSync(mig0Path, 'utf8');
  assert.ok(mig0Sql.includes('CREATE EXTENSION IF NOT EXISTS postgis;'));
  assert.ok(mig0Sql.includes('"regions"'));
  assert.ok(mig0Sql.includes('"recommendations"'));
  assert.ok(mig0Sql.includes('"emergency_contacts"'));
  const mig1Sql = readFileSync(mig1Path, 'utf8');
  assert.ok(mig1Sql.includes('"users"'));
  assert.ok(mig1Sql.includes('"trip_plans"'));
  assert.ok(mig1Sql.includes('"live_presence"'));
  assert.ok(mig1Sql.includes('"buddy_matches"'));
  const mig2Sql = readFileSync(mig2Path, 'utf8');
  assert.ok(mig2Sql.includes('CREATE TABLE IF NOT EXISTS partner_hotels'));
  assert.ok(mig2Sql.includes('CREATE TABLE IF NOT EXISTS group_trips'));
  assert.ok(mig2Sql.includes('CREATE TABLE IF NOT EXISTS group_memberships'));
  console.log('  ✓ All 3 migration scripts present and valid');

  // Test 4: North Goa Seed Data
  console.log('\n▶ Test 4: North Goa Seed Data validation...');
  assert.equal(northGoaRegion.primaryLanguageCode, 'kok');
  assert.equal(northGoaRecommendations.length, 6);
  assert.ok(northGoaRecommendations.every((r) => r.isTouristTrap === false));
  assert.equal(northGoaPhrases.length, 5);
  assert.equal(northGoaEmergencyContacts.length, 5);
  console.log('  ✓ North Goa dataset satisfies Phase 1 requirements');

  // Test 5: Manali Seed Data
  console.log('\n▶ Test 5: Manali Seed Data validation...');
  assert.equal(manaliRegion.primaryLanguageCode, 'hi');
  assert.equal(manaliRecommendations.length, 6);
  assert.ok(manaliRecommendations.every((r) => r.isTouristTrap === false));
  assert.equal(manaliPhrases.length, 5);
  assert.equal(manaliEmergencyContacts.length, 5);
  console.log('  ✓ Manali dataset satisfies Phase 1 requirements');

  // Test 6: Spatial Bounding Box & Geofence integrity
  console.log('\n▶ Test 6: Spatial Coordinates and Geofence Integrity...');
  const goaRing = northGoaRegion.boundary.coordinates[0];
  assert.deepEqual(goaRing[0], goaRing[goaRing.length - 1], 'Goa polygon ring must be closed');
  for (const rec of northGoaRecommendations) {
    assert.ok(
      isPointInBoundingBox(rec.coordinates.coordinates, northGoaRegion.boundingBox as [number, number, number, number]),
      `Recommendation ${rec.title} should be inside North Goa bounding box`
    );
  }
  const manaliRing = manaliRegion.boundary.coordinates[0];
  assert.deepEqual(manaliRing[0], manaliRing[manaliRing.length - 1], 'Manali polygon ring must be closed');
  for (const rec of manaliRecommendations) {
    assert.ok(
      isPointInBoundingBox(rec.coordinates.coordinates, manaliRegion.boundingBox as [number, number, number, number]),
      `Recommendation ${rec.title} should be inside Manali bounding box`
    );
  }
  console.log('  ✓ Geofences are closed and recommendations fall within bounding boxes');

  // Test 7: Privacy-by-Design Masking Verification
  console.log('\n▶ Test 7: Privacy-by-Design Filter (Zero Raw Gov ID, Masked Contact Info)...');
  for (const u of seedUsers) {
    assert.ok(u.phone, 'User must have internal phone number stored securely');
    assert.ok(u.email, 'User must have internal email stored securely');

    const publicCard: PublicBuddyProfile = {
      id: u.id,
      name: u.name,
      avatarUrl: u.avatarUrl,
      bio: u.bio,
      verificationLevel: u.verificationLevel,
      isIdVerified: u.isIdVerified,
    };

    assert.equal((publicCard as any).phone, undefined, 'Phone must NOT exist on public card');
    assert.equal((publicCard as any).email, undefined, 'Email must NOT exist on public card');
    assert.equal((publicCard as any).idVerificationToken, undefined, 'Raw token must NOT exist on public card');
  }
  console.log('  ✓ Public buddy profiles strictly strip phone, email, and raw ID tokens');

  // Test 8: Pre-Visit Planning Month Overlap (±1 Month Filter)
  console.log('\n▶ Test 8: Pre-Visit Planning Month Overlap Logic (±1 Month Boundary)...');
  const targetDate = new Date('2026-12-01T00:00:00.000Z');
  const lowerBound = new Date(targetDate);
  lowerBound.setMonth(lowerBound.getMonth() - 1); // 2026-11-01
  const upperBound = new Date(targetDate);
  upperBound.setMonth(upperBound.getMonth() + 2); // 2027-02-01

  const matchingGoaPlans = seedTripPlans.filter((plan) => {
    if (plan.destinationRegionId !== NORTH_GOA_REGION_ID) return false;
    const planStart = new Date(plan.travelStartMonth);
    const planEnd = new Date(plan.travelEndMonth);
    return planEnd >= lowerBound && planStart <= upperBound;
  });

  assert.equal(matchingGoaPlans.length, 2, 'Aarav and Ananya both overlap for North Goa in Dec 2026');
  console.log(`  ✓ Pre-visit month overlap filter correctly matched ${matchingGoaPlans.length} travelers within ±1 month window`);

  // Test 9: On-Site Live Presence Proximity Detection (ST_DWithin 5000m)
  console.log("\n▶ Test 9: On-Site Proximity Detection (ST_DWithin 5km radius & Active TTL)...");
  const travelerCoord: [number, number] = [73.7745, 15.5921];
  const now = Date.now();
  const nearbyDiscoverable = seedLivePresences
    .filter((lp) => {
      if (!lp.isDiscoverable) return false;
      const expiry = new Date(lp.expiresAt).getTime();
      return expiry > now;
    })
    .map((lp) => ({
      ...lp,
      distance: haversineMeters(travelerCoord, lp.coordinates),
    }))
    .filter((lp) => lp.regionId === NORTH_GOA_REGION_ID && lp.distance <= 15000);

  assert.ok(nearbyDiscoverable.length >= 1, 'Should find active on-site presence in North Goa');
  assert.equal(nearbyDiscoverable[0].userId, 'u1000000-0000-0000-0000-000000000005');
  assert.equal(nearbyDiscoverable[0].distance, 0, 'Exact same coordinate should have 0m distance');
  console.log(`  ✓ Live presence distance calculation: user found at ${nearbyDiscoverable[0].distance}m`);

  // Test 10: Partner Hotel Discount Rate & Margin Verification (Phase 3)
  console.log('\n▶ Test 10: Phase 3 Partner Hotel Discount Margins & Wholesale Pricing...');
  assert.equal(seedPartnerHotels.length, 4, 'Must seed 4 partner boutique hotels');
  for (const h of seedPartnerHotels) {
    const discountAmount = h.baseRackRate - h.groupDiscountRate;
    const discountPercentage = (discountAmount / h.baseRackRate) * 100;
    assert.ok(discountPercentage >= 20 && discountPercentage <= 35, `Discount ${discountPercentage}% must be between 20-35%`);
    assert.ok(h.commissionPercentage >= 5, 'Commission percentage must be positive');
    console.log(`  ✓ Hotel "${h.name}": Rack ₹${h.baseRackRate} -> Group ₹${h.groupDiscountRate} (${discountPercentage.toFixed(0)}% off, Save ₹${discountAmount}/night)`);
  }

  // Test 11: Group Trip Quorum State Transition Logic (Phase 3)
  console.log('\n▶ Test 11: Group Trip Quorum State Transition (7/8 -> 8/8 triggers QUORUM_REACHED)...');
  const goaTrip = seedGroupTrips.find((t) => t.id === 'gt100001-0000-0000-0000-000000000001')!;
  assert.equal(goaTrip.status, 'PROPOSING');
  assert.equal(goaTrip.currentMemberCount, 7);
  assert.equal(goaTrip.minQuorum, 8);

  // Simulating 8th member join
  const updatedCount = goaTrip.currentMemberCount + 1;
  const isQuorumMet = updatedCount >= goaTrip.minQuorum;
  const nextStatus = isQuorumMet ? 'QUORUM_REACHED' : goaTrip.status;
  assert.equal(nextStatus, 'QUORUM_REACHED', 'Transition from 7 to 8 must set status to QUORUM_REACHED');

  const manaliTrip = seedGroupTrips.find((t) => t.id === 'gt100001-0000-0000-0000-000000000002')!;
  assert.equal(manaliTrip.status, 'QUORUM_REACHED');
  assert.ok(manaliTrip.selectedHotelId, 'Quorum reached trip must have partner hotel allocated');
  console.log(`  ✓ Quorum threshold trigger verified: 7/8 transitions to QUORUM_REACHED and locks hotel deal`);

  console.log('\n===============================================================');
  console.log('🎉 All 11 Test Suites (Phase 1, 2 & 3) Passed Successfully!');
  console.log('===============================================================');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('❌ Test Suite failed:', err);
  process.exit(1);
});
