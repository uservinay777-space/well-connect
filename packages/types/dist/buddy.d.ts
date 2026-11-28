/**
 * Phase 2: Travel Buddy Matching Types & DTOs
 * Privacy-by-design standards:
 * - Phone and email are never exposed to public buddy cards.
 * - Raw government ID numbers are never stored (only verified tokens).
 * - Mutual opt-in required for direct travel connections.
 */
export type VerificationLevel = 'UNVERIFIED' | 'SELFIE_VERIFIED' | 'GOVT_ID_VERIFIED';
export type SelfieVerificationStatus = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type TravelStyle = 'BACKPACKER' | 'BUDGET' | 'LEISURE' | 'WORKATION';
export type TripPlanStatus = 'PLANNING' | 'CONFIRMED' | 'CANCELLED';
export type MatchType = 'PRE_VISIT' | 'ON_SITE';
export type MatchStatus = 'INITIATED_BY_A' | 'INITIATED_BY_B' | 'MUTUAL_OPT_IN' | 'DECLINED' | 'BLOCKED';
export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    bio?: string | null;
    avatarUrl?: string | null;
    verificationLevel: VerificationLevel;
    selfieVerificationStatus: SelfieVerificationStatus;
    isIdVerified: boolean;
    idVerificationToken?: string | null;
    createdAt: string | Date;
    updatedAt: string | Date;
}
/**
 * Masked public profile safe for discovery feeds (zero PII exposure)
 */
export interface PublicBuddyProfile {
    id: string;
    name: string;
    avatarUrl?: string | null;
    bio?: string | null;
    verificationLevel: VerificationLevel;
    isIdVerified: boolean;
}
export interface TripPlan {
    id: string;
    userId: string;
    destinationRegionId: string;
    travelStartMonth: string | Date;
    travelEndMonth: string | Date;
    travelStyle: TravelStyle;
    status: TripPlanStatus;
    createdAt: string | Date;
    updatedAt: string | Date;
}
export interface PreVisitMatchCard extends PublicBuddyProfile {
    tripPlanId: string;
    destinationRegionId: string;
    travelStartMonth: string;
    travelEndMonth: string;
    travelStyle: TravelStyle;
    matchScore?: number;
}
export interface LivePresence {
    id: string;
    userId: string;
    regionId: string;
    coordinates: [longitude: number, latitude: number];
    isDiscoverable: boolean;
    lastPingAt: string | Date;
    expiresAt: string | Date;
}
export interface OnSiteNearbyCard extends PublicBuddyProfile {
    presenceId: string;
    regionId: string;
    distanceMeters: number;
    lastActiveMinutesAgo: number;
    coordinates: [longitude: number, latitude: number];
}
export interface BuddyMatch {
    id: string;
    userAId: string;
    userBId: string;
    matchType: MatchType;
    status: MatchStatus;
    createdAt: string | Date;
    updatedAt: string | Date;
}
export interface TripPlanInput {
    userId: string;
    destinationRegionId: string;
    travelStartMonth: string;
    travelEndMonth: string;
    travelStyle: TravelStyle;
    status?: TripPlanStatus;
}
export interface LetsConnectToggleInput {
    userId: string;
    regionId: string;
    coordinates: [longitude: number, latitude: number];
    isDiscoverable: boolean;
    ttlHours?: number;
}
export interface MatchActionInput {
    fromUserId: string;
    toUserId: string;
    matchType: MatchType;
    action: 'REQUEST' | 'ACCEPT' | 'DECLINE' | 'BLOCK';
}
//# sourceMappingURL=buddy.d.ts.map