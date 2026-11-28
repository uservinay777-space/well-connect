import { db } from '@local-connect/database';
import { groupMemberships, groupTrips, partnerHotels, regions, users, } from '@local-connect/database';
import { eq, sql, and, desc } from 'drizzle-orm';
import { seedGroupMemberships, seedGroupTrips, seedPartnerHotels, seedUsers, northGoaRegion, manaliRegion, } from '@local-connect/database';
export class GroupTripService {
    // In-memory mutable cache for offline / test resilience
    static inMemoryTrips = seedGroupTrips.map((t) => ({
        ...t,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    }));
    static inMemoryMemberships = [...seedGroupMemberships];
    static inMemoryHotels = seedPartnerHotels.map((h) => ({
        ...h,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    }));
    /**
     * Helper to format hotel offer DTO
     */
    static mapHotelToOffer(hotel) {
        const savings = hotel.baseRackRate - hotel.groupDiscountRate;
        const discountPct = Math.round((savings / hotel.baseRackRate) * 100);
        return {
            hotelId: hotel.id,
            regionId: hotel.regionId,
            name: hotel.name,
            tier: hotel.tier,
            address: hotel.address,
            baseRackRate: hotel.baseRackRate,
            groupDiscountRate: hotel.groupDiscountRate,
            discountPercentage: discountPct,
            savingsPerNightInr: savings,
            minGroupSize: 8,
            images: hotel.images,
            coordinates: hotel.coordinates,
        };
    }
    /**
     * List group trips for a region with computed progress and unlocked hotel discounts
     */
    static async listGroupTrips(regionId, userId) {
        try {
            const condition = regionId
                ? eq(groupTrips.destinationRegionId, regionId)
                : undefined;
            const rows = await db
                .select({
                trip: groupTrips,
                creator: users,
                region: regions,
                hotel: partnerHotels,
            })
                .from(groupTrips)
                .leftJoin(users, eq(groupTrips.creatorId, users.id))
                .leftJoin(regions, eq(groupTrips.destinationRegionId, regions.id))
                .leftJoin(partnerHotels, eq(groupTrips.selectedHotelId, partnerHotels.id))
                .where(condition)
                .orderBy(desc(groupTrips.createdAt));
            if (rows && rows.length > 0) {
                // Query user's memberships if userId provided
                const userMemberships = userId
                    ? await db
                        .select()
                        .from(groupMemberships)
                        .where(eq(groupMemberships.userId, userId))
                    : [];
                const userMembershipMap = new Map(userMemberships.map((m) => [m.groupTripId, m]));
                // Fetch hotels for potential discount counts
                const allHotels = await db.select().from(partnerHotels);
                return rows.map((r) => {
                    const trip = r.trip;
                    const regHotels = allHotels.filter((h) => h.regionId === trip.destinationRegionId);
                    const maxSavings = regHotels.reduce((max, h) => Math.max(max, h.baseRackRate - h.groupDiscountRate), 0);
                    const userMem = userMembershipMap.get(trip.id);
                    return {
                        id: trip.id,
                        creatorId: trip.creatorId,
                        creatorName: r.creator?.name || 'Local Traveler',
                        creatorAvatarUrl: r.creator?.avatarUrl || null,
                        destinationRegionId: trip.destinationRegionId,
                        destinationRegionName: r.region?.name || 'Open Destination',
                        title: trip.title,
                        description: trip.description,
                        targetMonth: new Date(trip.targetMonth).toISOString(),
                        targetGroupSize: trip.targetGroupSize,
                        minQuorum: trip.minQuorum,
                        currentMemberCount: trip.currentMemberCount,
                        status: trip.status,
                        quorumProgressPercentage: Math.min(100, Math.round((trip.currentMemberCount / trip.minQuorum) * 100)),
                        remainingForQuorum: Math.max(0, trip.minQuorum - trip.currentMemberCount),
                        selectedHotel: r.hotel
                            ? this.mapHotelToOffer({
                                ...r.hotel,
                                commissionPercentage: Number(r.hotel.commissionPercentage),
                                coordinates: [
                                    r.hotel.coordinates.coordinates[0],
                                    r.hotel.coordinates.coordinates[1],
                                ],
                            })
                            : null,
                        potentialOffersCount: regHotels.length,
                        maxSavingsPerNightInr: maxSavings,
                        isUserMember: Boolean(userMem),
                        userCommitmentStatus: userMem ? userMem.commitmentStatus : null,
                    };
                });
            }
        }
        catch {
            // In-memory fallback
        }
        // Serve from in-memory engine
        const filteredTrips = this.inMemoryTrips.filter((t) => !regionId || t.destinationRegionId === regionId);
        return filteredTrips.map((trip) => {
            const creator = seedUsers.find((u) => u.id === trip.creatorId);
            const region = [northGoaRegion, manaliRegion].find((reg) => reg.id === trip.destinationRegionId);
            const regHotels = this.inMemoryHotels.filter((h) => h.regionId === trip.destinationRegionId);
            const selectedHotel = trip.selectedHotelId
                ? this.inMemoryHotels.find((h) => h.id === trip.selectedHotelId)
                : regHotels[0] || null;
            const maxSavings = regHotels.reduce((max, h) => Math.max(max, h.baseRackRate - h.groupDiscountRate), 0);
            const userMem = userId
                ? this.inMemoryMemberships.find((m) => m.groupTripId === trip.id && m.userId === userId)
                : undefined;
            return {
                id: trip.id,
                creatorId: trip.creatorId,
                creatorName: creator?.name || 'Local Traveler',
                creatorAvatarUrl: creator?.avatarUrl || null,
                destinationRegionId: trip.destinationRegionId,
                destinationRegionName: region?.name || 'Open Destination',
                title: trip.title,
                description: trip.description,
                targetMonth: new Date(trip.targetMonth).toISOString(),
                targetGroupSize: trip.targetGroupSize,
                minQuorum: trip.minQuorum,
                currentMemberCount: trip.currentMemberCount,
                status: trip.status,
                quorumProgressPercentage: Math.min(100, Math.round((trip.currentMemberCount / trip.minQuorum) * 100)),
                remainingForQuorum: Math.max(0, trip.minQuorum - trip.currentMemberCount),
                selectedHotel: selectedHotel ? this.mapHotelToOffer(selectedHotel) : null,
                potentialOffersCount: regHotels.length,
                maxSavingsPerNightInr: maxSavings,
                isUserMember: Boolean(userMem),
                userCommitmentStatus: userMem ? userMem.commitmentStatus : null,
            };
        });
    }
    /**
     * Create a new group trip proposal
     */
    static async createGroupTrip(input) {
        const minQuorum = input.minQuorum || 8;
        const targetGroupSize = input.targetGroupSize || 10;
        try {
            const [inserted] = await db
                .insert(groupTrips)
                .values({
                creatorId: input.creatorId,
                destinationRegionId: input.destinationRegionId || null,
                title: input.title,
                description: input.description,
                targetMonth: new Date(input.targetMonth),
                targetGroupSize,
                minQuorum,
                currentMemberCount: 1,
                status: 'PROPOSING',
            })
                .returning();
            if (inserted) {
                // Automatically add creator as first member
                await db.insert(groupMemberships).values({
                    groupTripId: inserted.id,
                    userId: input.creatorId,
                    commitmentStatus: 'JOINED',
                    depositAmountInr: 0,
                });
                return {
                    id: inserted.id,
                    creatorId: inserted.creatorId,
                    destinationRegionId: inserted.destinationRegionId,
                    title: inserted.title,
                    description: inserted.description,
                    targetMonth: inserted.targetMonth.toISOString(),
                    targetGroupSize: inserted.targetGroupSize,
                    minQuorum: inserted.minQuorum,
                    currentMemberCount: inserted.currentMemberCount,
                    status: inserted.status,
                    selectedHotelId: inserted.selectedHotelId,
                    createdAt: inserted.createdAt.toISOString(),
                    updatedAt: inserted.updatedAt.toISOString(),
                };
            }
        }
        catch {
            // In-memory fallback
        }
        const newTrip = {
            id: `gt-mock-${Date.now()}`,
            creatorId: input.creatorId,
            destinationRegionId: input.destinationRegionId || null,
            title: input.title,
            description: input.description,
            targetMonth: new Date(input.targetMonth).toISOString(),
            targetGroupSize,
            minQuorum,
            currentMemberCount: 1,
            status: 'PROPOSING',
            selectedHotelId: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        this.inMemoryTrips.unshift(newTrip);
        this.inMemoryMemberships.push({
            id: `gm-mock-${Date.now()}`,
            groupTripId: newTrip.id,
            userId: input.creatorId,
            commitmentStatus: 'JOINED',
            depositAmountInr: 0,
            joinedAt: new Date().toISOString(),
        });
        return newTrip;
    }
    /**
     * Join an open group trip. When currentMemberCount >= minQuorum,
     * automatically transitions status to QUORUM_REACHED and triggers partner hotel discount.
     */
    static async joinGroupTrip(tripId, input) {
        try {
            // Check existing membership
            const existing = await db
                .select()
                .from(groupMemberships)
                .where(and(eq(groupMemberships.groupTripId, tripId), eq(groupMemberships.userId, input.userId)));
            if (existing.length > 0) {
                throw new Error('User is already a member of this group trip.');
            }
            // Fetch current trip
            const [trip] = await db
                .select()
                .from(groupTrips)
                .where(eq(groupTrips.id, tripId));
            if (!trip) {
                throw new Error('Group trip not found.');
            }
            const updatedCount = trip.currentMemberCount + 1;
            const willReachQuorum = updatedCount >= trip.minQuorum && trip.status === 'PROPOSING';
            const newStatus = willReachQuorum ? 'QUORUM_REACHED' : trip.status;
            // Select hotel deal if quorum reached and none selected
            let selectedHotelId = trip.selectedHotelId;
            if (willReachQuorum && !selectedHotelId && trip.destinationRegionId) {
                const hotels = await db
                    .select()
                    .from(partnerHotels)
                    .where(eq(partnerHotels.regionId, trip.destinationRegionId));
                if (hotels.length > 0) {
                    selectedHotelId = hotels[0].id;
                }
            }
            // Update trip
            const [updatedTrip] = await db
                .update(groupTrips)
                .set({
                currentMemberCount: updatedCount,
                status: newStatus,
                selectedHotelId,
                updatedAt: sql `NOW()`,
            })
                .where(eq(groupTrips.id, tripId))
                .returning();
            // Insert membership
            const [newMembership] = await db
                .insert(groupMemberships)
                .values({
                groupTripId: tripId,
                userId: input.userId,
                commitmentStatus: 'JOINED',
                depositAmountInr: input.depositAmountInr || 0,
            })
                .returning();
            return {
                trip: {
                    id: updatedTrip.id,
                    creatorId: updatedTrip.creatorId,
                    destinationRegionId: updatedTrip.destinationRegionId,
                    title: updatedTrip.title,
                    description: updatedTrip.description,
                    targetMonth: updatedTrip.targetMonth.toISOString(),
                    targetGroupSize: updatedTrip.targetGroupSize,
                    minQuorum: updatedTrip.minQuorum,
                    currentMemberCount: updatedTrip.currentMemberCount,
                    status: updatedTrip.status,
                    selectedHotelId: updatedTrip.selectedHotelId,
                    createdAt: updatedTrip.createdAt.toISOString(),
                    updatedAt: updatedTrip.updatedAt.toISOString(),
                },
                membership: {
                    id: newMembership.id,
                    groupTripId: newMembership.groupTripId,
                    userId: newMembership.userId,
                    commitmentStatus: newMembership.commitmentStatus,
                    depositAmountInr: newMembership.depositAmountInr,
                    joinedAt: newMembership.joinedAt.toISOString(),
                },
                quorumReachedJustNow: willReachQuorum,
            };
        }
        catch (dbErr) {
            if (dbErr instanceof Error && dbErr.message.includes('already a member')) {
                throw dbErr;
            }
            // In-memory fallback
        }
        // In-memory operation
        const trip = this.inMemoryTrips.find((t) => t.id === tripId);
        if (!trip) {
            throw new Error(`Group trip ${tripId} not found.`);
        }
        const alreadyMember = this.inMemoryMemberships.some((m) => m.groupTripId === tripId && m.userId === input.userId);
        if (alreadyMember) {
            throw new Error('User is already a member of this group trip.');
        }
        trip.currentMemberCount += 1;
        const willReachQuorum = trip.currentMemberCount >= trip.minQuorum && trip.status === 'PROPOSING';
        if (willReachQuorum) {
            trip.status = 'QUORUM_REACHED';
            if (!trip.selectedHotelId && trip.destinationRegionId) {
                const hotel = this.inMemoryHotels.find((h) => h.regionId === trip.destinationRegionId);
                if (hotel)
                    trip.selectedHotelId = hotel.id;
            }
        }
        const membership = {
            id: `gm-mock-${Date.now()}`,
            groupTripId: tripId,
            userId: input.userId,
            commitmentStatus: 'JOINED',
            depositAmountInr: input.depositAmountInr || 0,
            joinedAt: new Date().toISOString(),
        };
        this.inMemoryMemberships.push(membership);
        return {
            trip: { ...trip },
            membership,
            quorumReachedJustNow: willReachQuorum,
        };
    }
    /**
     * Get partner hotel offers with computed group rates and savings
     */
    static async getGroupHotelOffers(regionId, groupSize = 8) {
        try {
            const rows = await db
                .select()
                .from(partnerHotels)
                .where(eq(partnerHotels.regionId, regionId));
            if (rows && rows.length > 0) {
                return rows.map((h) => this.mapHotelToOffer({
                    ...h,
                    commissionPercentage: Number(h.commissionPercentage),
                    coordinates: [
                        h.coordinates.coordinates[0],
                        h.coordinates.coordinates[1],
                    ],
                }));
            }
        }
        catch {
            // In-memory fallback
        }
        const hotels = this.inMemoryHotels.filter((h) => h.regionId === regionId);
        return hotels.map((h) => this.mapHotelToOffer(h));
    }
}
//# sourceMappingURL=group-service.js.map