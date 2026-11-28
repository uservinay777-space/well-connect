import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  CreateGroupTripInput,
  GroupHotelOfferDTO,
  GroupMembership,
  GroupTrip,
  GroupTripCardDTO,
  JoinGroupTripInput,
} from '@local-connect/types';
import { LocationService } from './location';
import { DEFAULT_CURRENT_USER_ID } from './buddyService';

const GROUP_STORAGE_KEYS = {
  USER_JOINED_TRIPS: '@local_connect/group_joined_trips',
} as const;

const MOCK_GROUP_TRIPS: GroupTripCardDTO[] = [
  {
    id: 'gt100001-0000-0000-0000-000000000001',
    creatorId: DEFAULT_CURRENT_USER_ID,
    creatorName: 'Aarav Sharma',
    creatorAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    destinationRegionId: 'r1000000-0000-0000-0000-000000000001',
    destinationRegionName: 'North Goa',
    title: 'Goa Heritage Trail & Thali Crawl',
    description:
      'Pool together to explore non-commercial heritage spots, Portuguese spice villas, and authentic local fish thalis. 1 more traveler unlocks 30% hotel savings!',
    targetMonth: '2026-12-01T00:00:00.000Z',
    targetGroupSize: 10,
    minQuorum: 8,
    currentMemberCount: 7, // 7 of 8: 1 more to reach quorum!
    status: 'PROPOSING',
    quorumProgressPercentage: 88,
    remainingForQuorum: 1,
    potentialOffersCount: 2,
    maxSavingsPerNightInr: 2400,
    selectedHotel: {
      hotelId: 'h1000000-0000-0000-0000-000000000001',
      regionId: 'r1000000-0000-0000-0000-000000000001',
      name: 'Assagao Heritage Villa & Spa',
      tier: 'HERITAGE',
      address: 'Badem Junction, Assagao, Goa 403507',
      baseRackRate: 6500,
      groupDiscountRate: 4550,
      discountPercentage: 30,
      savingsPerNightInr: 1950,
      minGroupSize: 8,
      images: [
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600',
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
      ],
      coordinates: [73.778, 15.594],
    },
    isUserMember: true,
    userCommitmentStatus: 'JOINED',
  },
  {
    id: 'gt100001-0000-0000-0000-000000000002',
    creatorId: 'u1000000-0000-0000-0000-000000000003',
    creatorName: 'Rohan Mehta',
    creatorAvatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    destinationRegionId: 'r1000000-0000-0000-0000-000000000002',
    destinationRegionName: 'Manali',
    title: 'Winter Snow Trek & Cafe Workation',
    description:
      'Quorum reached! We unlocked 25% negotiated discount at Old Manali Cedar Retreat with fireplace lounge and high-speed fiber.',
    targetMonth: '2026-12-01T00:00:00.000Z',
    targetGroupSize: 10,
    minQuorum: 8,
    currentMemberCount: 8, // Quorum reached!
    status: 'QUORUM_REACHED',
    quorumProgressPercentage: 100,
    remainingForQuorum: 0,
    potentialOffersCount: 2,
    maxSavingsPerNightInr: 1300,
    selectedHotel: {
      hotelId: 'h1000000-0000-0000-0000-000000000003',
      regionId: 'r1000000-0000-0000-0000-000000000002',
      name: 'Old Manali Cedar Wood Retreat',
      tier: 'BOUTIQUE',
      address: 'Club House Road, Old Manali, HP 175131',
      baseRackRate: 5200,
      groupDiscountRate: 3900,
      discountPercentage: 25,
      savingsPerNightInr: 1300,
      minGroupSize: 8,
      images: [
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600',
      ],
      coordinates: [77.182, 32.253],
    },
    isUserMember: false,
    userCommitmentStatus: null,
  },
];

const MOCK_HOTEL_OFFERS: GroupHotelOfferDTO[] = [
  {
    hotelId: 'h1000000-0000-0000-0000-000000000001',
    regionId: 'r1000000-0000-0000-0000-000000000001',
    name: 'Assagao Heritage Villa & Spa',
    tier: 'HERITAGE',
    address: 'Badem Junction, Assagao, Goa 403507',
    baseRackRate: 6500,
    groupDiscountRate: 4550,
    discountPercentage: 30,
    savingsPerNightInr: 1950,
    minGroupSize: 8,
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
    ],
    coordinates: [73.778, 15.594],
  },
  {
    hotelId: 'h1000000-0000-0000-0000-000000000002',
    regionId: 'r1000000-0000-0000-0000-000000000001',
    name: 'Reis Magos Riverside Boutique Resort',
    tier: 'BOUTIQUE',
    address: 'Verem, Reis Magos, Goa 403114',
    baseRackRate: 8000,
    groupDiscountRate: 5600,
    discountPercentage: 30,
    savingsPerNightInr: 2400,
    minGroupSize: 8,
    images: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600',
    ],
    coordinates: [73.805, 15.498],
  },
  {
    hotelId: 'h1000000-0000-0000-0000-000000000003',
    regionId: 'r1000000-0000-0000-0000-000000000002',
    name: 'Old Manali Cedar Wood Retreat',
    tier: 'BOUTIQUE',
    address: 'Club House Road, Old Manali, HP 175131',
    baseRackRate: 5200,
    groupDiscountRate: 3900,
    discountPercentage: 25,
    savingsPerNightInr: 1300,
    minGroupSize: 8,
    images: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600',
    ],
    coordinates: [77.182, 32.253],
  },
  {
    hotelId: 'h1000000-0000-0000-0000-000000000004',
    regionId: 'r1000000-0000-0000-0000-000000000002',
    name: 'Vashisht Apple Orchard Homestay',
    tier: 'HOMESTAY',
    address: 'Upper Vashisht Springs, Manali, HP 175103',
    baseRackRate: 3800,
    groupDiscountRate: 2660,
    discountPercentage: 30,
    savingsPerNightInr: 1140,
    minGroupSize: 8,
    images: [
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=600',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600',
    ],
    coordinates: [77.198, 32.263],
  },
];

export class GroupTripService {
  /**
   * Fetch active group trips with computed quorum progress
   */
  public static async listGroupTrips(
    regionId?: string,
    userId: string = DEFAULT_CURRENT_USER_ID
  ): Promise<GroupTripCardDTO[]> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const url = `${baseUrl}/api/v1/groups?${
        regionId ? `region_id=${encodeURIComponent(regionId)}&` : ''
      }user_id=${encodeURIComponent(userId)}`;

      const response = await fetch(url, { signal: AbortSignal.timeout(3500) });
      if (response.ok) {
        const json = await response.json();
        if (json.success && Array.isArray(json.data)) {
          return json.data;
        }
      }
    } catch {
      // Offline fallback
    }

    const joinedTrips = await this.getStoredJoinedTrips();

    return MOCK_GROUP_TRIPS.filter(
      (t) => !regionId || t.destinationRegionId === regionId
    ).map((t) => {
      const isJoined = joinedTrips.includes(t.id);
      return {
        ...t,
        isUserMember: isJoined || t.isUserMember,
        userCommitmentStatus: isJoined
          ? 'JOINED'
          : t.userCommitmentStatus,
      };
    });
  }

  /**
   * Propose a new group trip
   */
  public static async createGroupTrip(
    input: CreateGroupTripInput
  ): Promise<GroupTrip> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/v1/groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(3500),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          await this.saveJoinedTrip(json.data.id);
          return json.data;
        }
      }
    } catch {
      // Offline fallback
    }

    const newTrip: GroupTrip = {
      id: `gt-mock-${Date.now()}`,
      creatorId: input.creatorId,
      destinationRegionId: input.destinationRegionId || null,
      title: input.title,
      description: input.description,
      targetMonth: input.targetMonth,
      targetGroupSize: input.targetGroupSize || 10,
      minQuorum: input.minQuorum || 8,
      currentMemberCount: 1,
      status: 'PROPOSING',
      selectedHotelId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.saveJoinedTrip(newTrip.id);
    return newTrip;
  }

  /**
   * Join an open group trip
   */
  public static async joinGroupTrip(
    tripId: string,
    input: JoinGroupTripInput
  ): Promise<{
    trip: GroupTrip;
    membership: GroupMembership;
    quorumReachedJustNow: boolean;
  }> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/v1/groups/${tripId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(3500),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          await this.saveJoinedTrip(tripId);
          return json.data;
        }
      }
    } catch {
      // Offline fallback
    }

    await this.saveJoinedTrip(tripId);

    return {
      trip: {
        id: tripId,
        creatorId: DEFAULT_CURRENT_USER_ID,
        title: 'Group Trip',
        targetMonth: '2026-12-01',
        targetGroupSize: 10,
        minQuorum: 8,
        currentMemberCount: 8,
        status: 'QUORUM_REACHED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      membership: {
        id: `gm-mock-${Date.now()}`,
        groupTripId: tripId,
        userId: input.userId,
        commitmentStatus: 'JOINED',
        depositAmountInr: input.depositAmountInr || 0,
        joinedAt: new Date().toISOString(),
      },
      quorumReachedJustNow: true,
    };
  }

  /**
   * Fetch partner hotel group offers
   */
  public static async getGroupHotelOffers(
    regionId: string,
    groupSize: number = 8
  ): Promise<GroupHotelOfferDTO[]> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const url = `${baseUrl}/api/v1/hotels/group-offers?region_id=${encodeURIComponent(
        regionId
      )}&group_size=${groupSize}`;

      const response = await fetch(url, { signal: AbortSignal.timeout(3500) });
      if (response.ok) {
        const json = await response.json();
        if (json.success && Array.isArray(json.data)) {
          return json.data;
        }
      }
    } catch {
      // Offline fallback
    }

    return MOCK_HOTEL_OFFERS.filter((h) => h.regionId === regionId);
  }

  // Storage helpers
  public static async getStoredJoinedTrips(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(GROUP_STORAGE_KEYS.USER_JOINED_TRIPS);
      return data ? (JSON.parse(data) as string[]) : [];
    } catch {
      return [];
    }
  }

  public static async saveJoinedTrip(tripId: string): Promise<void> {
    try {
      const current = await this.getStoredJoinedTrips();
      if (!current.includes(tripId)) {
        current.push(tripId);
        await AsyncStorage.setItem(
          GROUP_STORAGE_KEYS.USER_JOINED_TRIPS,
          JSON.stringify(current)
        );
      }
    } catch {
      // ignore
    }
  }
}

