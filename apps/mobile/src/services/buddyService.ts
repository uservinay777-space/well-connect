import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  BuddyMatch,
  LetsConnectToggleInput,
  LivePresence,
  MatchActionInput,
  OnSiteNearbyCard,
  PreVisitMatchCard,
  TripPlan,
  TripPlanInput,
  TravelStyle,
} from '@local-connect/types';
import { LocationService } from './location';

const BUDDY_STORAGE_KEYS = {
  DISCOVERABILITY: '@local_connect/buddy_discoverability',
  PENDING_REQUESTS: '@local_connect/buddy_pending_requests',
  MUTUAL_MATCHES: '@local_connect/buddy_mutual_matches',
} as const;

export const DEFAULT_CURRENT_USER_ID = 'u1000000-0000-0000-0000-000000000001'; // Aarav Sharma (Test Traveler)

// Fallback seed data for offline / emulator resilience
const MOCK_PRE_VISIT_BUDDIES: PreVisitMatchCard[] = [
  {
    id: 'u1000000-0000-0000-0000-000000000002',
    name: 'Ananya Deshmukh',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    bio: 'Remote software engineer exploring local Goan cuisine & heritage trails.',
    verificationLevel: 'GOVT_ID_VERIFIED',
    isIdVerified: true,
    tripPlanId: 'tp100001-0000-0000-0000-000000000002',
    destinationRegionId: 'r1000000-0000-0000-0000-000000000001',
    travelStartMonth: '2026-11-01T00:00:00.000Z',
    travelEndMonth: '2026-12-15T00:00:00.000Z',
    travelStyle: 'WORKATION',
    matchScore: 92,
  },
  {
    id: 'u1000000-0000-0000-0000-000000000006',
    name: 'Shreya Sen',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    bio: 'Architecture buff visiting Reis Magos & heritage churches for sunset sketches.',
    verificationLevel: 'SELFIE_VERIFIED',
    isIdVerified: true,
    tripPlanId: 'tp100001-0000-0000-0000-000000000006',
    destinationRegionId: 'r1000000-0000-0000-0000-000000000001',
    travelStartMonth: '2026-12-01T00:00:00.000Z',
    travelEndMonth: '2026-12-31T00:00:00.000Z',
    travelStyle: 'LEISURE',
    matchScore: 84,
  },
  {
    id: 'u1000000-0000-0000-0000-000000000004',
    name: 'Priya Nair',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    bio: 'Himalayan hiker & organic cafe enthusiast in Old Manali.',
    verificationLevel: 'GOVT_ID_VERIFIED',
    isIdVerified: true,
    tripPlanId: 'tp100001-0000-0000-0000-000000000004',
    destinationRegionId: 'r1000000-0000-0000-0000-000000000002',
    travelStartMonth: '2026-12-01T00:00:00.000Z',
    travelEndMonth: '2027-01-15T00:00:00.000Z',
    travelStyle: 'BACKPACKER',
    matchScore: 90,
  },
  {
    id: 'u1000000-0000-0000-0000-000000000007',
    name: 'Kabir Joshi',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    bio: 'Winter snow trekker heading to Solang & Rohtang pass.',
    verificationLevel: 'GOVT_ID_VERIFIED',
    isIdVerified: true,
    tripPlanId: 'tp100001-0000-0000-0000-000000000007',
    destinationRegionId: 'r1000000-0000-0000-0000-000000000002',
    travelStartMonth: '2026-12-01T00:00:00.000Z',
    travelEndMonth: '2026-12-25T00:00:00.000Z',
    travelStyle: 'BUDGET',
    matchScore: 78,
  },
];

const MOCK_NEARBY_BUDDIES: OnSiteNearbyCard[] = [
  {
    id: 'u1000000-0000-0000-0000-000000000005',
    name: 'Vikram Rathore',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bio: 'Currently around Assagao exploring local fish thalis and pottery guilds!',
    verificationLevel: 'GOVT_ID_VERIFIED',
    isIdVerified: true,
    presenceId: 'lp100001-0000-0000-0000-000000000005',
    regionId: 'r1000000-0000-0000-0000-000000000001',
    distanceMeters: 650,
    lastActiveMinutesAgo: 14,
    coordinates: [73.7745, 15.5921],
  },
  {
    id: 'u1000000-0000-0000-0000-000000000002',
    name: 'Ananya Deshmukh',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    bio: 'Working from a quiet cafe in Anjuna. Up for local sunset chai.',
    verificationLevel: 'GOVT_ID_VERIFIED',
    isIdVerified: true,
    presenceId: 'lp100001-0000-0000-0000-000000000002',
    regionId: 'r1000000-0000-0000-0000-000000000001',
    distanceMeters: 1450,
    lastActiveMinutesAgo: 32,
    coordinates: [73.744, 15.582],
  },
  {
    id: 'u1000000-0000-0000-0000-000000000007',
    name: 'Kabir Joshi',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    bio: 'Near Vashisht temple enjoying hot siddu with desi ghee.',
    verificationLevel: 'GOVT_ID_VERIFIED',
    isIdVerified: true,
    presenceId: 'lp100001-0000-0000-0000-000000000007',
    regionId: 'r1000000-0000-0000-0000-000000000002',
    distanceMeters: 850,
    lastActiveMinutesAgo: 8,
    coordinates: [77.199, 32.261],
  },
];

export class BuddyService {
  /**
   * Fetch pre-visit traveler matches for a region and month
   */
  public static async getPreVisitMatches(
    regionId: string,
    month: string,
    userId: string = DEFAULT_CURRENT_USER_ID
  ): Promise<PreVisitMatchCard[]> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const url = `${baseUrl}/api/v1/buddy/pre-visit-matches?region_id=${encodeURIComponent(
        regionId
      )}&month=${encodeURIComponent(month)}&user_id=${encodeURIComponent(userId)}`;

      const response = await fetch(url, { signal: AbortSignal.timeout(3500) });
      if (response.ok) {
        const json = await response.json();
        if (json.success && Array.isArray(json.data)) {
          return json.data;
        }
      }
    } catch {
      // Graceful offline fallback
    }

    // Filter deterministic mock data by region (or include all if generic)
    return MOCK_PRE_VISIT_BUDDIES.filter(
      (b) => b.id !== userId && (b.destinationRegionId === regionId || !regionId)
    );
  }

  /**
   * Register or update user's own pre-visit trip plan
   */
  public static async registerTripPlan(input: TripPlanInput): Promise<TripPlan> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/v1/buddy/plans`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(3500),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          return json.data;
        }
      }
    } catch {
      // Offline fallback
    }

    return {
      id: `tp-mock-${Date.now()}`,
      userId: input.userId,
      destinationRegionId: input.destinationRegionId,
      travelStartMonth: input.travelStartMonth,
      travelEndMonth: input.travelEndMonth,
      travelStyle: input.travelStyle,
      status: input.status || 'PLANNING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Toggle on-site "Let's Connect" discoverability with 4h TTL
   */
  public static async toggleLetsConnect(
    input: LetsConnectToggleInput
  ): Promise<{ isDiscoverable: boolean; expiresAt: string | null }> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/v1/buddy/lets-connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(3500),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          const presence = json.data as LivePresence;
          await this.saveDiscoverabilityState(
            presence.isDiscoverable,
            presence.expiresAt ? new Date(presence.expiresAt).toISOString() : null
          );
          return {
            isDiscoverable: presence.isDiscoverable,
            expiresAt: presence.expiresAt ? String(presence.expiresAt) : null,
          };
        }
      }
    } catch {
      // Offline fallback
    }

    const expiresAt = input.isDiscoverable
      ? new Date(Date.now() + (input.ttlHours || 4) * 60 * 60 * 1000).toISOString()
      : null;

    await this.saveDiscoverabilityState(input.isDiscoverable, expiresAt);
    return {
      isDiscoverable: input.isDiscoverable,
      expiresAt,
    };
  }

  /**
   * Query discoverable travelers nearby (< 5km)
   */
  public static async getNearbyBuddies(
    regionId: string,
    lat: number,
    lng: number,
    userId: string = DEFAULT_CURRENT_USER_ID
  ): Promise<OnSiteNearbyCard[]> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const url = `${baseUrl}/api/v1/buddy/nearby?region_id=${encodeURIComponent(
        regionId
      )}&lat=${lat}&lng=${lng}&user_id=${encodeURIComponent(userId)}`;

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

    return MOCK_NEARBY_BUDDIES.filter(
      (b) => b.id !== userId && (b.regionId === regionId || !regionId)
    );
  }

  /**
   * Process connection request (A -> B transitions to INITIATED_BY_A, reciprocal to MUTUAL_OPT_IN)
   */
  public static async sendBuddyRequest(
    fromUserId: string,
    toUserId: string,
    matchType: 'PRE_VISIT' | 'ON_SITE',
    action: 'REQUEST' | 'ACCEPT' | 'DECLINE' | 'BLOCK' = 'REQUEST'
  ): Promise<BuddyMatch> {
    try {
      const baseUrl = LocationService.getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/v1/buddy/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromUserId,
          toUserId,
          matchType,
          action,
        } satisfies MatchActionInput),
        signal: AbortSignal.timeout(3500),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          return json.data as BuddyMatch;
        }
      }
    } catch {
      // Offline fallback
    }

    // Check if target user already requested this user in offline cache
    const existingRequests = await this.getStoredPendingRequests();
    const isReciprocal = existingRequests.includes(toUserId);

    const match: BuddyMatch = {
      id: `match-mock-${Date.now()}`,
      userAId: fromUserId,
      userBId: toUserId,
      matchType,
      status: isReciprocal ? 'MUTUAL_OPT_IN' : 'INITIATED_BY_A',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (match.status === 'MUTUAL_OPT_IN') {
      await this.saveMutualMatch(toUserId);
    } else {
      await this.savePendingRequest(toUserId);
    }

    return match;
  }

  // --- Offline Persistence Helpers ---

  public static async saveDiscoverabilityState(
    isDiscoverable: boolean,
    expiresAt: string | null
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(
        BUDDY_STORAGE_KEYS.DISCOVERABILITY,
        JSON.stringify({ isDiscoverable, expiresAt })
      );
    } catch (error) {
      console.warn('[BuddyService] Failed to cache discoverability:', error);
    }
  }

  public static async getStoredDiscoverability(): Promise<{
    isDiscoverable: boolean;
    expiresAt: Date | null;
  }> {
    try {
      const data = await AsyncStorage.getItem(BUDDY_STORAGE_KEYS.DISCOVERABILITY);
      if (data) {
        const parsed = JSON.parse(data);
        const expiresAt = parsed.expiresAt ? new Date(parsed.expiresAt) : null;
        const isExpired = expiresAt ? expiresAt.getTime() <= Date.now() : true;
        return {
          isDiscoverable: !isExpired && Boolean(parsed.isDiscoverable),
          expiresAt: isExpired ? null : expiresAt,
        };
      }
    } catch {
      // return default
    }
    return { isDiscoverable: false, expiresAt: null };
  }

  public static async getStoredPendingRequests(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(BUDDY_STORAGE_KEYS.PENDING_REQUESTS);
      return data ? (JSON.parse(data) as string[]) : [];
    } catch {
      return [];
    }
  }

  public static async savePendingRequest(targetUserId: string): Promise<void> {
    try {
      const current = await this.getStoredPendingRequests();
      if (!current.includes(targetUserId)) {
        current.push(targetUserId);
        await AsyncStorage.setItem(
          BUDDY_STORAGE_KEYS.PENDING_REQUESTS,
          JSON.stringify(current)
        );
      }
    } catch {
      // ignore
    }
  }

  public static async getStoredMutualMatches(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(BUDDY_STORAGE_KEYS.MUTUAL_MATCHES);
      return data ? (JSON.parse(data) as string[]) : [];
    } catch {
      return [];
    }
  }

  public static async saveMutualMatch(targetUserId: string): Promise<void> {
    try {
      const current = await this.getStoredMutualMatches();
      if (!current.includes(targetUserId)) {
        current.push(targetUserId);
        await AsyncStorage.setItem(
          BUDDY_STORAGE_KEYS.MUTUAL_MATCHES,
          JSON.stringify(current)
        );
      }
    } catch {
      // ignore
    }
  }
}

