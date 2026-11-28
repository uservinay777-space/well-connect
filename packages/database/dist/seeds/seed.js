import { db, sqlClient } from '../client.js';
import { buddyMatches, emergencyContacts, groupMemberships, groupTrips, languagePhrases, livePresence, partnerHotels, recommendations, regions, tripPlans, users, } from '../schema.js';
import { sql } from 'drizzle-orm';
import { northGoaEmergencyContacts, northGoaPhrases, northGoaRecommendations, northGoaRegion, } from './data/north-goa.js';
import { manaliEmergencyContacts, manaliPhrases, manaliRecommendations, manaliRegion, } from './data/manali.js';
import { seedBuddyMatches, seedLivePresences, seedTripPlans, seedUsers, } from './data/buddy-seed.js';
import { seedGroupMemberships, seedGroupTrips, seedPartnerHotels, } from './data/groups-seed.js';
export async function seedDatabase() {
    console.log('===============================================================');
    console.log('🌱 Starting Local Connect Database Seeding (Phase 1, 2 & 3)...');
    console.log('===============================================================');
    try {
        // 1. Seed Regions (Geofenced boundaries)
        console.log('\n📍 Step 1: Seeding Geofenced Regions...');
        const allRegions = [northGoaRegion, manaliRegion];
        for (const reg of allRegions) {
            await db
                .insert(regions)
                .values({
                id: reg.id,
                name: reg.name,
                state: reg.state,
                primaryLanguageCode: reg.primaryLanguageCode,
                boundary: reg.boundary,
                boundingBox: reg.boundingBox,
            })
                .onConflictDoUpdate({
                target: regions.id,
                set: {
                    name: reg.name,
                    state: reg.state,
                    primaryLanguageCode: reg.primaryLanguageCode,
                    boundary: reg.boundary,
                    boundingBox: reg.boundingBox,
                    updatedAt: sql `NOW()`,
                },
            });
            console.log(`  ✓ Region: "${reg.name}" (${reg.state}) seeded.`);
        }
        // 2. Seed Authentic Recommendations
        console.log('\n🍽️  Step 2: Seeding Authentic Recommendations...');
        const allRecommendations = [
            ...northGoaRecommendations,
            ...manaliRecommendations,
        ];
        for (const rec of allRecommendations) {
            await db
                .insert(recommendations)
                .values({
                id: rec.id,
                regionId: rec.regionId,
                title: rec.title,
                category: rec.category,
                description: rec.description,
                coordinates: rec.coordinates,
                isTouristTrap: rec.isTouristTrap,
                verificationStatus: rec.verificationStatus,
                address: rec.address,
                metadata: rec.metadata,
            })
                .onConflictDoUpdate({
                target: recommendations.id,
                set: {
                    regionId: rec.regionId,
                    title: rec.title,
                    category: rec.category,
                    description: rec.description,
                    coordinates: rec.coordinates,
                    isTouristTrap: rec.isTouristTrap,
                    verificationStatus: rec.verificationStatus,
                    address: rec.address,
                    metadata: rec.metadata,
                    updatedAt: sql `NOW()`,
                },
            });
            console.log(`  ✓ [${rec.category}] "${rec.title}" (Tourist Trap: ${rec.isTouristTrap}, Status: ${rec.verificationStatus})`);
        }
        // 3. Seed Micro-Language Phrases (Daily pop-ups & TTS)
        console.log('\n🗣️  Step 3: Seeding Micro-Language Cultural Phrases...');
        const allPhrases = [...northGoaPhrases, ...manaliPhrases];
        for (const p of allPhrases) {
            await db
                .insert(languagePhrases)
                .values({
                id: p.id,
                regionId: p.regionId,
                languageName: p.languageName,
                phraseEnglish: p.phraseEnglish,
                phraseLocalScript: p.phraseLocalScript,
                phoneticTranscription: p.phoneticTranscription,
                category: p.category,
                audioUrl: p.audioUrl,
            })
                .onConflictDoUpdate({
                target: languagePhrases.id,
                set: {
                    regionId: p.regionId,
                    languageName: p.languageName,
                    phraseEnglish: p.phraseEnglish,
                    phraseLocalScript: p.phraseLocalScript,
                    phoneticTranscription: p.phoneticTranscription,
                    category: p.category,
                    audioUrl: p.audioUrl,
                },
            });
            console.log(`  ✓ [${p.languageName} - ${p.category}] "${p.phraseEnglish}" -> "${p.phraseLocalScript}"`);
        }
        // 4. Seed Auto-Saved Emergency Contacts
        console.log('\n🚨 Step 4: Seeding Regional Emergency Support Services...');
        const allEmergencyContacts = [
            ...northGoaEmergencyContacts,
            ...manaliEmergencyContacts,
        ];
        for (const c of allEmergencyContacts) {
            await db
                .insert(emergencyContacts)
                .values({
                id: c.id,
                regionId: c.regionId,
                entityName: c.entityName,
                category: c.category,
                phoneNumber: c.phoneNumber,
                alternateNumber: c.alternateNumber,
                address: c.address,
                coordinates: c.coordinates,
                isTollFree: c.isTollFree,
            })
                .onConflictDoUpdate({
                target: emergencyContacts.id,
                set: {
                    regionId: c.regionId,
                    entityName: c.entityName,
                    category: c.category,
                    phoneNumber: c.phoneNumber,
                    alternateNumber: c.alternateNumber,
                    address: c.address,
                    coordinates: c.coordinates,
                    isTollFree: c.isTollFree,
                },
            });
            console.log(`  ✓ [${c.category}] "${c.entityName}" -> ${c.phoneNumber} (Toll-Free: ${c.isTollFree})`);
        }
        // 5. Seed Phase 2 Users
        console.log('\n👤 Step 5: Seeding Phase 2 Travelers & Trust Verifications...');
        for (const u of seedUsers) {
            await db
                .insert(users)
                .values({
                id: u.id,
                name: u.name,
                email: u.email,
                phone: u.phone,
                bio: u.bio,
                avatarUrl: u.avatarUrl,
                verificationLevel: u.verificationLevel,
                selfieVerificationStatus: u.selfieVerificationStatus,
                isIdVerified: u.isIdVerified,
                idVerificationToken: u.idVerificationToken,
            })
                .onConflictDoUpdate({
                target: users.id,
                set: {
                    name: u.name,
                    email: u.email,
                    phone: u.phone,
                    bio: u.bio,
                    avatarUrl: u.avatarUrl,
                    verificationLevel: u.verificationLevel,
                    selfieVerificationStatus: u.selfieVerificationStatus,
                    isIdVerified: u.isIdVerified,
                    idVerificationToken: u.idVerificationToken,
                    updatedAt: sql `NOW()`,
                },
            });
            console.log(`  ✓ User: ${u.name} [${u.verificationLevel}]`);
        }
        // 6. Seed Pre-Visit Trip Plans
        console.log('\n📅 Step 6: Seeding Pre-Visit Trip Plans...');
        for (const tp of seedTripPlans) {
            await db
                .insert(tripPlans)
                .values({
                id: tp.id,
                userId: tp.userId,
                destinationRegionId: tp.destinationRegionId,
                travelStartMonth: new Date(tp.travelStartMonth),
                travelEndMonth: new Date(tp.travelEndMonth),
                travelStyle: tp.travelStyle,
                status: tp.status,
            })
                .onConflictDoUpdate({
                target: tripPlans.id,
                set: {
                    destinationRegionId: tp.destinationRegionId,
                    travelStartMonth: new Date(tp.travelStartMonth),
                    travelEndMonth: new Date(tp.travelEndMonth),
                    travelStyle: tp.travelStyle,
                    status: tp.status,
                    updatedAt: sql `NOW()`,
                },
            });
            console.log(`  ✓ Trip Plan: User ${tp.userId} -> Region ${tp.destinationRegionId} [${tp.travelStyle}]`);
        }
        // 7. Seed Live Presence (On-Site Mode / "Let's Connect")
        console.log("\n📡 Step 7: Seeding Live Presence ('Let's Connect' Mode)...");
        for (const lp of seedLivePresences) {
            await db
                .insert(livePresence)
                .values({
                id: lp.id,
                userId: lp.userId,
                regionId: lp.regionId,
                coordinates: { type: 'Point', coordinates: lp.coordinates },
                isDiscoverable: lp.isDiscoverable,
                lastPingAt: new Date(lp.lastPingAt),
                expiresAt: new Date(lp.expiresAt),
            })
                .onConflictDoUpdate({
                target: livePresence.userId,
                set: {
                    regionId: lp.regionId,
                    coordinates: { type: 'Point', coordinates: lp.coordinates },
                    isDiscoverable: lp.isDiscoverable,
                    lastPingAt: new Date(lp.lastPingAt),
                    expiresAt: new Date(lp.expiresAt),
                },
            });
            console.log(`  ✓ Live Presence: User ${lp.userId} @ [${lp.coordinates.join(', ')}] (Discoverable: ${lp.isDiscoverable})`);
        }
        // 8. Seed Mutual Buddy Matches
        console.log('\n🤝 Step 8: Seeding Mutual Buddy Matches...');
        for (const bm of seedBuddyMatches) {
            await db
                .insert(buddyMatches)
                .values({
                id: bm.id,
                userAId: bm.userAId,
                userBId: bm.userBId,
                matchType: bm.matchType,
                status: bm.status,
            })
                .onConflictDoUpdate({
                target: buddyMatches.id,
                set: {
                    matchType: bm.matchType,
                    status: bm.status,
                    updatedAt: sql `NOW()`,
                },
            });
            console.log(`  ✓ Buddy Match: ${bm.userAId} <-> ${bm.userBId} [${bm.status}]`);
        }
        // 9. Seed Phase 3 Partner Hotels
        console.log('\n🏨 Step 9: Seeding Partner Hotels & Negotiated Group Rates...');
        for (const h of seedPartnerHotels) {
            await db
                .insert(partnerHotels)
                .values({
                id: h.id,
                regionId: h.regionId,
                name: h.name,
                description: h.description,
                address: h.address,
                tier: h.tier,
                baseRackRate: h.baseRackRate,
                groupDiscountRate: h.groupDiscountRate,
                commissionPercentage: String(h.commissionPercentage),
                contactEmail: h.contactEmail,
                images: h.images,
                coordinates: { type: 'Point', coordinates: h.coordinates },
            })
                .onConflictDoUpdate({
                target: partnerHotels.id,
                set: {
                    regionId: h.regionId,
                    name: h.name,
                    description: h.description,
                    address: h.address,
                    tier: h.tier,
                    baseRackRate: h.baseRackRate,
                    groupDiscountRate: h.groupDiscountRate,
                    commissionPercentage: String(h.commissionPercentage),
                    contactEmail: h.contactEmail,
                    images: h.images,
                    coordinates: { type: 'Point', coordinates: h.coordinates },
                    updatedAt: sql `NOW()`,
                },
            });
            console.log(`  ✓ Hotel: "${h.name}" [${h.tier}] Rack: ₹${h.baseRackRate} -> Group: ₹${h.groupDiscountRate} (Save ₹${h.baseRackRate - h.groupDiscountRate}/night)`);
        }
        // 10. Seed Phase 3 Group Trips
        console.log('\n🎒 Step 10: Seeding Group Trips & Pooling Milestones...');
        for (const gt of seedGroupTrips) {
            await db
                .insert(groupTrips)
                .values({
                id: gt.id,
                creatorId: gt.creatorId,
                destinationRegionId: gt.destinationRegionId,
                title: gt.title,
                description: gt.description,
                targetMonth: new Date(gt.targetMonth),
                targetGroupSize: gt.targetGroupSize,
                minQuorum: gt.minQuorum,
                currentMemberCount: gt.currentMemberCount,
                status: gt.status,
                selectedHotelId: gt.selectedHotelId,
            })
                .onConflictDoUpdate({
                target: groupTrips.id,
                set: {
                    creatorId: gt.creatorId,
                    destinationRegionId: gt.destinationRegionId,
                    title: gt.title,
                    description: gt.description,
                    targetMonth: new Date(gt.targetMonth),
                    targetGroupSize: gt.targetGroupSize,
                    minQuorum: gt.minQuorum,
                    currentMemberCount: gt.currentMemberCount,
                    status: gt.status,
                    selectedHotelId: gt.selectedHotelId,
                    updatedAt: sql `NOW()`,
                },
            });
            console.log(`  ✓ Group Trip: "${gt.title}" [${gt.status}] Progress: ${gt.currentMemberCount}/${gt.minQuorum} (Target: ${gt.targetGroupSize})`);
        }
        // 11. Seed Group Memberships
        console.log('\n🎟️ Step 11: Seeding Group Memberships & Commitments...');
        for (const gm of seedGroupMemberships) {
            await db
                .insert(groupMemberships)
                .values({
                id: gm.id,
                groupTripId: gm.groupTripId,
                userId: gm.userId,
                commitmentStatus: gm.commitmentStatus,
                depositAmountInr: gm.depositAmountInr,
                joinedAt: new Date(gm.joinedAt),
            })
                .onConflictDoUpdate({
                target: groupMemberships.id,
                set: {
                    commitmentStatus: gm.commitmentStatus,
                    depositAmountInr: gm.depositAmountInr,
                },
            });
            console.log(`  ✓ Membership: User ${gm.userId} in Trip ${gm.groupTripId} [${gm.commitmentStatus}] Deposit: ₹${gm.depositAmountInr}`);
        }
        console.log('\n===============================================================');
        console.log('🎉 PostGIS Database Seeding Complete (Phase 1, 2 & 3)!');
        console.log(`📊 Summary Statistics:`);
        console.log(`   - Regions Seeded:              ${allRegions.length}`);
        console.log(`   - Authentic Recommendations:   ${allRecommendations.length}`);
        console.log(`   - Cultural Micro-Phrases:      ${allPhrases.length}`);
        console.log(`   - Emergency Safety Contacts:   ${allEmergencyContacts.length}`);
        console.log(`   - Phase 2 Users:               ${seedUsers.length}`);
        console.log(`   - Pre-Visit Trip Plans:        ${seedTripPlans.length}`);
        console.log(`   - Live Presence Records:       ${seedLivePresences.length}`);
        console.log(`   - Mutual Buddy Matches:        ${seedBuddyMatches.length}`);
        console.log(`   - Phase 3 Partner Hotels:      ${seedPartnerHotels.length}`);
        console.log(`   - Phase 3 Group Trips:         ${seedGroupTrips.length}`);
        console.log(`   - Phase 3 Group Memberships:   ${seedGroupMemberships.length}`);
        console.log('===============================================================');
    }
    catch (err) {
        console.error('❌ Seeding failed with error:', err);
        process.exit(1);
    }
    finally {
        await sqlClient.end();
    }
}
// Allow direct CLI execution via `npm run db:seed` or `tsx src/seeds/seed.ts`
if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
    seedDatabase();
}
//# sourceMappingURL=seed.js.map