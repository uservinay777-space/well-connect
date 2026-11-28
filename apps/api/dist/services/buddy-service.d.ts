import { seedUsers } from '@local-connect/database';
import type { BuddyMatch, LetsConnectToggleInput, LivePresence, MatchActionInput, OnSiteNearbyCard, PreVisitMatchCard, PublicBuddyProfile, TripPlan, TripPlanInput, User } from '@local-connect/types';
/**
 * Strips private PII (phone, email, ID tokens) from a user profile
 */
export declare function maskPublicProfile(user: User | typeof seedUsers[0]): PublicBuddyProfile;
export declare class BuddyService {
    /**
     * 1. Register or update a user's pre-visit trip plan
     */
    static registerTripPlan(input: TripPlanInput): Promise<TripPlan>;
    /**
     * 2. Query pre-visit matches with overlapping windows (±1 month)
     * Strictly masks contact information (zero PII)
     */
    static getPreVisitMatches(regionId: string, monthStr: string, excludeUserId?: string): Promise<PreVisitMatchCard[]>;
    /**
     * 3. Toggle "Let's Connect" On-Site Discoverability
     */
    static toggleLetsConnect(input: LetsConnectToggleInput): Promise<LivePresence>;
    /**
     * 4. Query on-site nearby buddies (within 5000m radius, active TTL)
     * Strictly masks contact info
     */
    static getNearbyBuddies(regionId: string, latitude: number, longitude: number, excludeUserId?: string, radiusMeters?: number): Promise<OnSiteNearbyCard[]>;
    /**
     * 5. Handle mutual opt-in connection logic
     */
    static handleMatchAction(input: MatchActionInput): Promise<BuddyMatch>;
}
//# sourceMappingURL=buddy-service.d.ts.map