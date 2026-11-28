/**
 * Phase 3: Group Trip Formation & Negotiated Hotel Discounts
 * Data contracts and DTOs for group pooling, milestone quorums,
 * and bulk discount allocations for Indian domestic travelers.
 */

export type HotelTier = 'BOUTIQUE' | 'HERITAGE' | 'HOMESTAY' | 'RESORT';

export type GroupTripStatus =
  | 'PROPOSING'
  | 'QUORUM_REACHED'
  | 'NEGOTIATION_LOCKED'
  | 'CONFIRMED'
  | 'CANCELLED';

export type CommitmentStatus = 'JOINED' | 'DEPOSIT_COMMITTED' | 'DROPPED';

export interface PartnerHotel {
  id: string;
  regionId: string;
  name: string;
  description?: string | null;
  address: string;
  tier: HotelTier;
  baseRackRate: number; // INR rack rate per room per night
  groupDiscountRate: number; // Negotiated group rate in INR (e.g. 25-30% off for 8+ members)
  commissionPercentage: number;
  contactEmail?: string | null;
  images: string[];
  coordinates: [longitude: number, latitude: number];
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface GroupTrip {
  id: string;
  creatorId: string;
  destinationRegionId?: string | null; // Nullable for undecided destination pooling
  title: string;
  description?: string | null;
  targetMonth: string | Date;
  targetGroupSize: number; // e.g. 10
  minQuorum: number; // e.g. 8 members to unlock discount
  currentMemberCount: number;
  status: GroupTripStatus;
  selectedHotelId?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface GroupMembership {
  id: string;
  groupTripId: string;
  userId: string;
  commitmentStatus: CommitmentStatus;
  depositAmountInr: number;
  joinedAt: string | Date;
}

export interface GroupDestinationVote {
  id: string;
  groupTripId: string;
  suggestedRegionId: string;
  voteCount: number;
}

export interface CreateGroupTripInput {
  creatorId: string;
  destinationRegionId?: string | null;
  title: string;
  description?: string | null;
  targetMonth: string; // ISO format e.g. "2026-12-01"
  targetGroupSize?: number;
  minQuorum?: number;
}

export interface JoinGroupTripInput {
  userId: string;
  depositAmountInr?: number;
}

export interface GroupHotelOfferDTO {
  hotelId: string;
  regionId: string;
  name: string;
  tier: HotelTier;
  address: string;
  baseRackRate: number;
  groupDiscountRate: number;
  discountPercentage: number;
  savingsPerNightInr: number;
  minGroupSize: number;
  images: string[];
  coordinates: [longitude: number, latitude: number];
}

export interface GroupTripCardDTO {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatarUrl?: string | null;
  destinationRegionId?: string | null;
  destinationRegionName?: string | null;
  title: string;
  description?: string | null;
  targetMonth: string;
  targetGroupSize: number;
  minQuorum: number;
  currentMemberCount: number;
  status: GroupTripStatus;
  quorumProgressPercentage: number;
  remainingForQuorum: number;
  selectedHotel?: GroupHotelOfferDTO | null;
  potentialOffersCount: number;
  maxSavingsPerNightInr: number;
  isUserMember?: boolean;
  userCommitmentStatus?: CommitmentStatus | null;
}

