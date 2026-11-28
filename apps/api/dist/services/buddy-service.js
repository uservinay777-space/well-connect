import { db, users, tripPlans, livePresence, isWithinRadius, distanceInMeters, seedUsers, seedTripPlans, seedLivePresences, seedBuddyMatches, } from '@local-connect/database';
import { and, eq, gte, lte, ne } from 'drizzle-orm';
function haversineMeters(c1, c2) {
    const [lon1, lat1] = c1;
    const [lon2, lat2] = c2;
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
/**
 * Strips private PII (phone, email, ID tokens) from a user profile
 */
export function maskPublicProfile(user) {
    return {
        id: user.id,
        name: user.name,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        verificationLevel: user.verificationLevel,
        isIdVerified: user.isIdVerified,
    };
}
// In-Memory store for offline/fallback mode
const inMemoryUsers = seedUsers.map((u) => ({
    ...u,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
}));
const inMemoryTripPlans = seedTripPlans.map((tp) => ({
    ...tp,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
}));
const inMemoryLivePresence = [...seedLivePresences];
const inMemoryMatches = seedBuddyMatches.map((bm) => ({
    ...bm,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
}));
export class BuddyService {
    /**
     * 1. Register or update a user's pre-visit trip plan
     */
    static async registerTripPlan(input) {
        const start = new Date(input.travelStartMonth);
        const end = new Date(input.travelEndMonth);
        try {
            const [inserted] = await db
                .insert(tripPlans)
                .values({
                userId: input.userId,
                destinationRegionId: input.destinationRegionId,
                travelStartMonth: start,
                travelEndMonth: end,
                travelStyle: input.travelStyle,
                status: input.status || 'PLANNING',
            })
                .returning();
            if (inserted) {
                return {
                    id: inserted.id,
                    userId: inserted.userId,
                    destinationRegionId: inserted.destinationRegionId,
                    travelStartMonth: inserted.travelStartMonth.toISOString(),
                    travelEndMonth: inserted.travelEndMonth.toISOString(),
                    travelStyle: inserted.travelStyle,
                    status: inserted.status,
                    createdAt: inserted.createdAt.toISOString(),
                    updatedAt: inserted.updatedAt.toISOString(),
                };
            }
        }
        catch {
            // Fallback
        }
        // In-memory fallback
        const newPlan = {
            id: `tp-mem-${Date.now()}`,
            userId: input.userId,
            destinationRegionId: input.destinationRegionId,
            travelStartMonth: start.toISOString(),
            travelEndMonth: end.toISOString(),
            travelStyle: input.travelStyle,
            status: input.status || 'PLANNING',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        inMemoryTripPlans.push(newPlan);
        return newPlan;
    }
    /**
     * 2. Query pre-visit matches with overlapping windows (±1 month)
     * Strictly masks contact information (zero PII)
     */
    static async getPreVisitMatches(regionId, monthStr, excludeUserId) {
        // Parse target date e.g. "2026-12" or "2026-12-01"
        const parsedYearMonth = monthStr.length === 7 ? `${monthStr}-01` : monthStr;
        const targetDate = new Date(parsedYearMonth);
        // Calculate ±1 month window
        const lowerBound = new Date(targetDate);
        lowerBound.setMonth(lowerBound.getMonth() - 1);
        lowerBound.setDate(1);
        const upperBound = new Date(targetDate);
        upperBound.setMonth(upperBound.getMonth() + 2);
        upperBound.setDate(0); // Last day of month + 1
        try {
            const rows = await db
                .select({
                plan: tripPlans,
                user: users,
            })
                .from(tripPlans)
                .innerJoin(users, eq(tripPlans.userId, users.id))
                .where(and(eq(tripPlans.destinationRegionId, regionId), gte(tripPlans.travelEndMonth, lowerBound), lte(tripPlans.travelStartMonth, upperBound), excludeUserId ? ne(tripPlans.userId, excludeUserId) : undefined));
            if (rows && rows.length > 0) {
                return rows.map(({ plan, user }) => ({
                    ...maskPublicProfile(user),
                    tripPlanId: plan.id,
                    destinationRegionId: plan.destinationRegionId,
                    travelStartMonth: plan.travelStartMonth.toISOString(),
                    travelEndMonth: plan.travelEndMonth.toISOString(),
                    travelStyle: plan.travelStyle,
                    matchScore: 92,
                }));
            }
        }
        catch {
            // Fall through to in-memory fallback
        }
        // In-memory fallback
        return inMemoryTripPlans
            .filter((plan) => {
            if (plan.destinationRegionId !== regionId)
                return false;
            if (excludeUserId && plan.userId === excludeUserId)
                return false;
            const pStart = new Date(plan.travelStartMonth);
            const pEnd = new Date(plan.travelEndMonth);
            return pEnd >= lowerBound && pStart <= upperBound;
        })
            .map((plan) => {
            const user = inMemoryUsers.find((u) => u.id === plan.userId) || inMemoryUsers[0];
            return {
                ...maskPublicProfile(user),
                tripPlanId: plan.id,
                destinationRegionId: plan.destinationRegionId,
                travelStartMonth: typeof plan.travelStartMonth === 'string' ? plan.travelStartMonth : plan.travelStartMonth.toISOString(),
                travelEndMonth: typeof plan.travelEndMonth === 'string' ? plan.travelEndMonth : plan.travelEndMonth.toISOString(),
                travelStyle: plan.travelStyle,
                matchScore: 95,
            };
        });
    }
    /**
     * 3. Toggle "Let's Connect" On-Site Discoverability
     */
    static async toggleLetsConnect(input) {
        const ttlHours = input.ttlHours || 4;
        const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000);
        const lastPingAt = new Date();
        try {
            const [upserted] = await db
                .insert(livePresence)
                .values({
                userId: input.userId,
                regionId: input.regionId,
                coordinates: { type: 'Point', coordinates: input.coordinates },
                isDiscoverable: input.isDiscoverable,
                lastPingAt,
                expiresAt,
            })
                .onConflictDoUpdate({
                target: livePresence.userId,
                set: {
                    regionId: input.regionId,
                    coordinates: { type: 'Point', coordinates: input.coordinates },
                    isDiscoverable: input.isDiscoverable,
                    lastPingAt,
                    expiresAt,
                },
            })
                .returning();
            if (upserted) {
                return {
                    id: upserted.id,
                    userId: upserted.userId,
                    regionId: upserted.regionId,
                    coordinates: upserted.coordinates.coordinates || input.coordinates,
                    isDiscoverable: upserted.isDiscoverable,
                    lastPingAt: upserted.lastPingAt.toISOString(),
                    expiresAt: upserted.expiresAt.toISOString(),
                };
            }
        }
        catch {
            // Fallback
        }
        // In-memory fallback
        const existingIdx = inMemoryLivePresence.findIndex((lp) => lp.userId === input.userId);
        const entry = {
            id: existingIdx >= 0 ? inMemoryLivePresence[existingIdx].id : `lp-mem-${Date.now()}`,
            userId: input.userId,
            regionId: input.regionId,
            coordinates: input.coordinates,
            isDiscoverable: input.isDiscoverable,
            lastPingAt: lastPingAt.toISOString(),
            expiresAt: expiresAt.toISOString(),
        };
        if (existingIdx >= 0) {
            inMemoryLivePresence[existingIdx] = entry;
        }
        else {
            inMemoryLivePresence.push(entry);
        }
        return entry;
    }
    /**
     * 4. Query on-site nearby buddies (within 5000m radius, active TTL)
     * Strictly masks contact info
     */
    static async getNearbyBuddies(regionId, latitude, longitude, excludeUserId, radiusMeters = 5000) {
        const now = new Date();
        try {
            const rows = await db
                .select({
                presence: livePresence,
                user: users,
                distanceMeters: distanceInMeters(livePresence.coordinates, longitude, latitude),
            })
                .from(livePresence)
                .innerJoin(users, eq(livePresence.userId, users.id))
                .where(and(eq(livePresence.regionId, regionId), eq(livePresence.isDiscoverable, true), gte(livePresence.expiresAt, now), isWithinRadius(livePresence.coordinates, longitude, latitude, radiusMeters), excludeUserId ? ne(livePresence.userId, excludeUserId) : undefined));
            if (rows && rows.length > 0) {
                return rows.map(({ presence, user, distanceMeters }) => {
                    const pingTime = presence.lastPingAt ? presence.lastPingAt.getTime() : Date.now();
                    const lastActiveMinutesAgo = Math.max(1, Math.round((Date.now() - pingTime) / 60000));
                    const coords = presence.coordinates.coordinates || [longitude, latitude];
                    return {
                        ...maskPublicProfile(user),
                        presenceId: presence.id,
                        regionId: presence.regionId,
                        distanceMeters: Math.round(distanceMeters),
                        lastActiveMinutesAgo,
                        coordinates: coords,
                    };
                });
            }
        }
        catch {
            // Fallback
        }
        // In-memory fallback
        const userPoint = [longitude, latitude];
        const nowTs = Date.now();
        return inMemoryLivePresence
            .filter((lp) => {
            if (!lp.isDiscoverable)
                return false;
            if (lp.regionId !== regionId)
                return false;
            if (excludeUserId && lp.userId === excludeUserId)
                return false;
            const expiry = new Date(lp.expiresAt).getTime();
            if (expiry <= nowTs)
                return false;
            const dist = haversineMeters(userPoint, lp.coordinates);
            return dist <= radiusMeters;
        })
            .map((lp) => {
            const user = inMemoryUsers.find((u) => u.id === lp.userId) || inMemoryUsers[0];
            const dist = haversineMeters(userPoint, lp.coordinates);
            const pingTime = new Date(lp.lastPingAt).getTime();
            const lastActiveMinutesAgo = Math.max(1, Math.round((nowTs - pingTime) / 60000));
            return {
                ...maskPublicProfile(user),
                presenceId: lp.id,
                regionId: lp.regionId,
                distanceMeters: dist,
                lastActiveMinutesAgo,
                coordinates: lp.coordinates,
            };
        });
    }
    /**
     * 5. Handle mutual opt-in connection logic
     */
    static async handleMatchAction(input) {
        const { fromUserId, toUserId, matchType, action } = input;
        // Check existing match between A and B in either direction
        let existing = inMemoryMatches.find((m) => (m.userAId === fromUserId && m.userBId === toUserId) ||
            (m.userAId === toUserId && m.userBId === fromUserId));
        if (action === 'BLOCK') {
            if (existing) {
                existing.status = 'BLOCKED';
                existing.updatedAt = new Date().toISOString();
                return existing;
            }
            const newBlocked = {
                id: `bm-${Date.now()}`,
                userAId: fromUserId,
                userBId: toUserId,
                matchType,
                status: 'BLOCKED',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            inMemoryMatches.push(newBlocked);
            return newBlocked;
        }
        if (action === 'DECLINE') {
            if (existing) {
                existing.status = 'DECLINED';
                existing.updatedAt = new Date().toISOString();
                return existing;
            }
        }
        if (action === 'ACCEPT') {
            if (existing) {
                existing.status = 'MUTUAL_OPT_IN';
                existing.updatedAt = new Date().toISOString();
                return existing;
            }
        }
        // action === 'REQUEST'
        if (existing) {
            // If the other party already initiated, this reciprocal request completes mutual opt-in!
            if ((existing.userAId === toUserId && existing.status === 'INITIATED_BY_A') ||
                (existing.userBId === toUserId && existing.status === 'INITIATED_BY_B')) {
                existing.status = 'MUTUAL_OPT_IN';
                existing.updatedAt = new Date().toISOString();
                return existing;
            }
            return existing;
        }
        // New initiation
        const newMatch = {
            id: `bm-${Date.now()}`,
            userAId: fromUserId,
            userBId: toUserId,
            matchType,
            status: 'INITIATED_BY_A',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        inMemoryMatches.push(newMatch);
        return newMatch;
    }
}
//# sourceMappingURL=buddy-service.js.map