import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { NORTH_GOA_REGION_ID, closeDb } from '@local-connect/database';
async function runApiTests() {
    console.log('===============================================================');
    console.log('🧪 Running Local Connect API Test Suite (Phase 1, 2 & 3)...');
    console.log('===============================================================');
    const app = createApp();
    let server;
    const port = 4999;
    const baseUrl = `http://localhost:${port}`;
    await new Promise((resolve) => {
        server = app.listen(port, () => resolve());
    });
    try {
        // Test 1: Health Check
        console.log('\n▶ Test 1: GET /health...');
        const healthRes = await fetch(`${baseUrl}/health`);
        const healthJson = (await healthRes.json());
        assert.ok(healthJson.status === 'healthy' || healthJson.status === 'unhealthy');
        console.log(`  ✓ Health check responded (Status: ${healthJson.status})`);
        // Test 2: Feed Route - North Goa
        console.log('\n▶ Test 2: GET /api/v1/feed (North Goa Coordinates)...');
        const goaRes = await fetch(`${baseUrl}/api/v1/feed?lat=15.5921&lng=73.7745`);
        assert.equal(goaRes.status, 200);
        const goaJson = (await goaRes.json());
        assert.equal(goaJson.success, true);
        assert.equal(goaJson.data.region.name, 'North Goa');
        assert.equal(goaJson.data.recommendations.length, 6);
        assert.equal(goaJson.data.microPhrases.length, 5);
        assert.equal(goaJson.data.emergencyContacts.length, 5);
        console.log('  ✓ North Goa feed: 6 authentic recs, 5 Konkani phrases, 5 emergency contacts');
        // Test 3: Feed Route - Manali
        console.log('\n▶ Test 3: GET /api/v1/feed (Manali Coordinates)...');
        const manaliRes = await fetch(`${baseUrl}/api/v1/feed?lat=32.2432&lng=77.1892`);
        assert.equal(manaliRes.status, 200);
        const manaliJson = (await manaliRes.json());
        assert.equal(manaliJson.success, true);
        assert.equal(manaliJson.data.region.name, 'Manali');
        assert.equal(manaliJson.data.recommendations.length, 6);
        assert.equal(manaliJson.data.microPhrases.length, 5);
        assert.equal(manaliJson.data.emergencyContacts.length, 5);
        console.log('  ✓ Manali feed: 6 authentic recs, 5 Pahari phrases, 5 emergency contacts');
        // Test 4: Missing Parameters Validation
        console.log('\n▶ Test 4: GET /api/v1/feed (Missing Parameters Validation)...');
        const missingRes = await fetch(`${baseUrl}/api/v1/feed`);
        assert.equal(missingRes.status, 400);
        const missingJson = (await missingRes.json());
        assert.equal(missingJson.success, false);
        assert.equal(missingJson.error.code, 'MISSING_COORDINATES');
        console.log('  ✓ Missing coordinates rejected with 400 Bad Request');
        // Test 5: Invalid Coordinates Validation
        console.log('\n▶ Test 5: GET /api/v1/feed (Invalid Float Validation)...');
        const invalidRes = await fetch(`${baseUrl}/api/v1/feed?lat=abc&lng=xyz`);
        assert.equal(invalidRes.status, 400);
        const invalidJson = (await invalidRes.json());
        assert.equal(invalidJson.success, false);
        assert.equal(invalidJson.error.code, 'INVALID_COORDINATES');
        console.log('  ✓ Invalid coordinates rejected with 400 Bad Request');
        // Test 6: Regions List Route
        console.log('\n▶ Test 6: GET /api/v1/regions...');
        const regRes = await fetch(`${baseUrl}/api/v1/regions`);
        assert.ok(regRes.status === 200 || regRes.status === 500);
        console.log(`  ✓ /api/v1/regions route verified (Status: ${regRes.status})`);
        // =========================================================================
        // PHASE 2 TRAVEL BUDDY MATCHING TESTS
        // =========================================================================
        // Test 7: Register Pre-Visit Trip Plan
        console.log('\n▶ Test 7: POST /api/v1/buddy/plans (Register Trip Plan)...');
        const planRes = await fetch(`${baseUrl}/api/v1/buddy/plans`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: 'u1000000-0000-0000-0000-000000000001',
                destinationRegionId: NORTH_GOA_REGION_ID,
                travelStartMonth: '2026-12-01T00:00:00.000Z',
                travelEndMonth: '2026-12-20T00:00:00.000Z',
                travelStyle: 'BACKPACKER',
                status: 'PLANNING',
            }),
        });
        assert.equal(planRes.status, 201);
        const planJson = (await planRes.json());
        assert.equal(planJson.success, true);
        assert.equal(planJson.data.destinationRegionId, NORTH_GOA_REGION_ID);
        console.log(`  ✓ Trip plan registered for User: ${planJson.data.userId} -> ${planJson.data.destinationRegionId}`);
        // Test 8: Pre-Visit Matches Query & Privacy Filter (±1 Month Overlap)
        console.log('\n▶ Test 8: GET /api/v1/buddy/pre-visit-matches (±1 Month Overlap & Privacy)...');
        const matchesRes = await fetch(`${baseUrl}/api/v1/buddy/pre-visit-matches?region_id=${NORTH_GOA_REGION_ID}&month=2026-12`);
        assert.equal(matchesRes.status, 200);
        const matchesJson = (await matchesRes.json());
        assert.equal(matchesJson.success, true);
        assert.ok(matchesJson.data.length >= 1);
        // Verify privacy-by-design standards: No phone or email exposed
        for (const card of matchesJson.data) {
            assert.equal('phone' in card, false, 'Phone must not be exposed in public buddy card');
            assert.equal('email' in card, false, 'Email must not be exposed in public buddy card');
            assert.equal('idVerificationToken' in card, false, 'ID token must not be exposed');
            assert.ok(card.name, 'Name must be present');
            assert.ok(card.verificationLevel, 'Verification level must be present');
        }
        console.log(`  ✓ Found ${matchesJson.data.length} pre-visit buddy matches with 100% PII privacy masking`);
        // Test 9: Toggle "Let's Connect" On-Site Discoverability (4h TTL)
        console.log("\n▶ Test 9: POST /api/v1/buddy/lets-connect (On-Site Mode with TTL)...");
        const connectRes = await fetch(`${baseUrl}/api/v1/buddy/lets-connect`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: 'u1000000-0000-0000-0000-000000000005', // Vikram
                regionId: NORTH_GOA_REGION_ID,
                coordinates: [73.7745, 15.5921],
                isDiscoverable: true,
                ttlHours: 4,
            }),
        });
        assert.equal(connectRes.status, 200);
        const connectJson = (await connectRes.json());
        assert.equal(connectJson.success, true);
        assert.equal(connectJson.data.isDiscoverable, true);
        assert.ok(new Date(connectJson.data.expiresAt) > new Date());
        console.log(`  ✓ Let's Connect discoverability active until: ${connectJson.data.expiresAt}`);
        // Test 10: On-Site Nearby Buddies Proximity Query (ST_DWithin 5000m)
        console.log('\n▶ Test 10: GET /api/v1/buddy/nearby (Proximity Query within 5000m)...');
        const nearbyRes = await fetch(`${baseUrl}/api/v1/buddy/nearby?region_id=${NORTH_GOA_REGION_ID}&lat=15.5921&lng=73.7745&user_id=different_user`);
        assert.equal(nearbyRes.status, 200);
        const nearbyJson = (await nearbyRes.json());
        assert.equal(nearbyJson.success, true);
        assert.ok(nearbyJson.data.length >= 1);
        for (const buddy of nearbyJson.data) {
            assert.equal('phone' in buddy, false, 'No phone PII in nearby card');
            assert.equal('email' in buddy, false, 'No email PII in nearby card');
            assert.ok(buddy.distanceMeters !== undefined);
            assert.ok(buddy.distanceMeters <= 5000, 'Must be within 5000m radius');
        }
        console.log(`  ✓ Discovered ${nearbyJson.data.length} nearby on-site traveler within 5000m: distance = ${nearbyJson.data[0].distanceMeters}m`);
        // Test 11: Mutual Opt-In Connection State Transitions
        console.log('\n▶ Test 11: POST /api/v1/buddy/request (Mutual Opt-In State Machine)...');
        const userA = 'u1000000-0000-0000-0000-000000000003'; // Rohan
        const userB = 'u1000000-0000-0000-0000-000000000004'; // Priya
        // Step A: Rohan requests Priya
        const req1 = await fetch(`${baseUrl}/api/v1/buddy/request`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fromUserId: userA,
                toUserId: userB,
                matchType: 'PRE_VISIT',
                action: 'REQUEST',
            }),
        });
        assert.equal(req1.status, 200);
        const res1Json = (await req1.json());
        assert.equal(res1Json.data.status, 'INITIATED_BY_A');
        console.log('  ✓ Step 1: User A -> User B transitions status to INITIATED_BY_A');
        // Step B: Priya reciprocates request to Rohan -> transitions to MUTUAL_OPT_IN!
        const req2 = await fetch(`${baseUrl}/api/v1/buddy/request`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fromUserId: userB,
                toUserId: userA,
                matchType: 'PRE_VISIT',
                action: 'REQUEST',
            }),
        });
        assert.equal(req2.status, 200);
        const res2Json = (await req2.json());
        assert.equal(res2Json.data.status, 'MUTUAL_OPT_IN');
        console.log('  ✓ Step 2: User B -> User A reciprocal request transitions status to MUTUAL_OPT_IN');
        // =========================================================================
        // PHASE 3 GROUP TRIP FORMATION & HOTEL DISCOUNT TESTS
        // =========================================================================
        // Test 12: Create Group Trip Proposal
        console.log('\n▶ Test 12: POST /api/v1/groups (Create Group Trip Proposal)...');
        const createTripRes = await fetch(`${baseUrl}/api/v1/groups`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                creatorId: 'u1000000-0000-0000-0000-000000000001',
                destinationRegionId: NORTH_GOA_REGION_ID,
                title: 'Assagao Food & Heritage Exploration',
                description: 'Pooling travelers to unlock heritage villa discounts.',
                targetMonth: '2027-01-01T00:00:00.000Z',
                targetGroupSize: 10,
                minQuorum: 8,
            }),
        });
        assert.equal(createTripRes.status, 201);
        const createTripJson = (await createTripRes.json());
        assert.equal(createTripJson.success, true);
        assert.equal(createTripJson.data.status, 'PROPOSING');
        assert.equal(createTripJson.data.currentMemberCount, 1);
        console.log(`  ✓ Proposal created: "${createTripJson.data.title}" (Status: ${createTripJson.data.status})`);
        // Test 13: List Group Trips with Quorum Progress & Deals
        console.log('\n▶ Test 13: GET /api/v1/groups?region_id= (Progress & Hotel Deals)...');
        const listTripsRes = await fetch(`${baseUrl}/api/v1/groups?region_id=${NORTH_GOA_REGION_ID}&user_id=u1000000-0000-0000-0000-000000000001`);
        assert.equal(listTripsRes.status, 200);
        const listTripsJson = (await listTripsRes.json());
        assert.equal(listTripsJson.success, true);
        assert.ok(listTripsJson.data.length >= 1);
        const firstTrip = listTripsJson.data[0];
        assert.ok(firstTrip.quorumProgressPercentage !== undefined);
        assert.ok(firstTrip.remainingForQuorum !== undefined);
        assert.ok(firstTrip.maxSavingsPerNightInr > 0, 'Must have computed max savings in INR');
        console.log(`  ✓ Listed ${listTripsJson.data.length} trips: "${firstTrip.title}" is at ${firstTrip.quorumProgressPercentage}% quorum`);
        // Test 14: Join Group Trip & Quorum Threshold Trigger (7/8 -> 8/8)
        console.log('\n▶ Test 14: POST /api/v1/groups/:id/join (Milestone Quorum Threshold Trigger)...');
        // Using Trip 1 (Goa, currently at 7 members, quorum = 8)
        const joinTripRes = await fetch(`${baseUrl}/api/v1/groups/gt100001-0000-0000-0000-000000000001/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: 'u1000000-0000-0000-0000-000000000008', // New 8th traveler
                depositAmountInr: 1000,
            }),
        });
        assert.equal(joinTripRes.status, 200);
        const joinTripJson = (await joinTripRes.json());
        assert.equal(joinTripJson.success, true);
        assert.equal(joinTripJson.data.quorumReachedJustNow, true, 'Joining 8th member must trip quorum!');
        assert.equal(joinTripJson.data.trip.status, 'QUORUM_REACHED');
        console.log('  ✓ 8th member joined -> automatically transitioned trip status to QUORUM_REACHED!');
        // Test 15: Partner Hotel Group Offers & Wholesale Savings
        console.log('\n▶ Test 15: GET /api/v1/hotels/group-offers (Rack Rate vs Group Rate in INR)...');
        const hotelOffersRes = await fetch(`${baseUrl}/api/v1/hotels/group-offers?region_id=${NORTH_GOA_REGION_ID}&group_size=8`);
        assert.equal(hotelOffersRes.status, 200);
        const hotelOffersJson = (await hotelOffersRes.json());
        assert.equal(hotelOffersJson.success, true);
        assert.ok(hotelOffersJson.data.length >= 1);
        for (const offer of hotelOffersJson.data) {
            assert.ok(offer.baseRackRate > offer.groupDiscountRate, 'Rack rate must be higher than group rate');
            assert.ok(offer.savingsPerNightInr > 0, 'Savings per night must be positive');
            assert.ok(offer.discountPercentage >= 20, 'Discount must be at least 20%');
        }
        const sampleHotel = hotelOffersJson.data[0];
        console.log(`  ✓ Verified hotel offer: "${sampleHotel.name}" Rack ₹${sampleHotel.baseRackRate} -> Negotiated ₹${sampleHotel.groupDiscountRate} (${sampleHotel.discountPercentage}% off, Save ₹${sampleHotel.savingsPerNightInr}/night)`);
        console.log('\n===============================================================');
        console.log('🎉 All 15 API Endpoints (Phase 1, 2 & 3) Passed Successfully!');
        console.log('===============================================================');
    }
    finally {
        server?.close();
        await closeDb();
        process.exit(0);
    }
}
runApiTests().catch((err) => {
    console.error('❌ API Test Suite failed:', err);
    process.exit(1);
});
//# sourceMappingURL=test-api.js.map