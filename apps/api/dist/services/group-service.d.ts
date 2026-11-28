import type { CreateGroupTripInput, GroupHotelOfferDTO, GroupMembership, GroupTrip, GroupTripCardDTO, JoinGroupTripInput, PartnerHotel } from '@local-connect/types';
export declare class GroupTripService {
    private static inMemoryTrips;
    private static inMemoryMemberships;
    private static inMemoryHotels;
    /**
     * Helper to format hotel offer DTO
     */
    static mapHotelToOffer(hotel: PartnerHotel): GroupHotelOfferDTO;
    /**
     * List group trips for a region with computed progress and unlocked hotel discounts
     */
    static listGroupTrips(regionId?: string, userId?: string): Promise<GroupTripCardDTO[]>;
    /**
     * Create a new group trip proposal
     */
    static createGroupTrip(input: CreateGroupTripInput): Promise<GroupTrip>;
    /**
     * Join an open group trip. When currentMemberCount >= minQuorum,
     * automatically transitions status to QUORUM_REACHED and triggers partner hotel discount.
     */
    static joinGroupTrip(tripId: string, input: JoinGroupTripInput): Promise<{
        trip: GroupTrip;
        membership: GroupMembership;
        quorumReachedJustNow: boolean;
    }>;
    /**
     * Get partner hotel offers with computed group rates and savings
     */
    static getGroupHotelOffers(regionId: string, groupSize?: number): Promise<GroupHotelOfferDTO[]>;
}
//# sourceMappingURL=group-service.d.ts.map