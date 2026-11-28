import { useState, useEffect, useCallback, useMemo } from 'react';
import type {
  BuddyMatch,
  OnSiteNearbyCard,
  PreVisitMatchCard,
  PublicBuddyProfile,
  TravelStyle,
} from '@local-connect/types';
import {
  BuddyService,
  DEFAULT_CURRENT_USER_ID,
} from '../services/buddyService';

export interface UseBuddyMatchingOptions {
  regionId: string;
  coordinates: { lat: number; lng: number };
  userId?: string;
}

export function useBuddyMatching({
  regionId,
  coordinates,
  userId = DEFAULT_CURRENT_USER_ID,
}: UseBuddyMatchingOptions) {
  const [activeTab, setActiveTab] = useState<'PRE_VISIT' | 'ON_SITE'>('PRE_VISIT');
  const [isDiscoverable, setIsDiscoverable] = useState<boolean>(false);
  const [discoverabilityExpiresAt, setDiscoverabilityExpiresAt] = useState<Date | null>(null);
  const [nearbyBuddies, setNearbyBuddies] = useState<OnSiteNearbyCard[]>([]);
  const [preVisitMatches, setPreVisitMatches] = useState<PreVisitMatchCard[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
  const [selectedTravelStyle, setSelectedTravelStyle] = useState<TravelStyle | 'ALL'>('ALL');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Optimistic tracking for sent connection requests
  const [sentRequestUserIds, setSentRequestUserIds] = useState<string[]>([]);
  const [mutualMatchedUser, setMutualMatchedUser] = useState<PublicBuddyProfile | null>(null);

  // Initialize stored discoverability and pending requests
  useEffect(() => {
    let isMounted = true;
    (async () => {
      const stored = await BuddyService.getStoredDiscoverability();
      if (isMounted) {
        setIsDiscoverable(stored.isDiscoverable);
        setDiscoverabilityExpiresAt(stored.expiresAt);
      }
      const storedRequests = await BuddyService.getStoredPendingRequests();
      if (isMounted) {
        setSentRequestUserIds(storedRequests);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch pre-visit matches when regionId or selectedMonth changes
  const refreshPreVisitMatches = useCallback(
    async (monthOverride?: string) => {
      const monthToQuery = monthOverride || selectedMonth;
      setIsLoading(true);
      setError(null);
      try {
        const matches = await BuddyService.getPreVisitMatches(
          regionId,
          monthToQuery,
          userId
        );
        setPreVisitMatches(matches);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load pre-visit matches');
      } finally {
        setIsLoading(false);
      }
    },
    [regionId, selectedMonth, userId]
  );

  // Fetch nearby on-site buddies
  const refreshNearby = useCallback(
    async (coordsOverride?: { lat: number; lng: number }) => {
      const coords = coordsOverride || coordinates;
      setIsLoading(true);
      setError(null);
      try {
        const nearby = await BuddyService.getNearbyBuddies(
          regionId,
          coords.lat,
          coords.lng,
          userId
        );
        setNearbyBuddies(nearby);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load nearby buddies');
      } finally {
        setIsLoading(false);
      }
    },
    [coordinates, regionId, userId]
  );

  // Initial load depending on active tab
  useEffect(() => {
    if (activeTab === 'PRE_VISIT') {
      refreshPreVisitMatches();
    } else {
      refreshNearby();
    }
  }, [activeTab, refreshPreVisitMatches, refreshNearby]);

  // Toggle on-site discoverability
  const toggleDiscoverability = useCallback(
    async (enabled: boolean, ttlHours: number = 4) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await BuddyService.toggleLetsConnect({
          userId,
          regionId,
          coordinates: [coordinates.lng, coordinates.lat],
          isDiscoverable: enabled,
          ttlHours,
        });

        setIsDiscoverable(result.isDiscoverable);
        setDiscoverabilityExpiresAt(
          result.expiresAt ? new Date(result.expiresAt) : null
        );

        if (enabled) {
          // Refresh nearby list immediately upon enabling
          await refreshNearby();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to toggle discoverability');
      } finally {
        setIsLoading(false);
      }
    },
    [coordinates.lat, coordinates.lng, refreshNearby, regionId, userId]
  );

  // Register user's trip plan
  const registerTripPlan = useCallback(
    async (
      startMonth: string,
      endMonth: string,
      travelStyle: TravelStyle
    ) => {
      setIsLoading(true);
      setError(null);
      try {
        await BuddyService.registerTripPlan({
          userId,
          destinationRegionId: regionId,
          travelStartMonth: startMonth,
          travelEndMonth: endMonth,
          travelStyle,
          status: 'PLANNING',
        });
        await refreshPreVisitMatches();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to register trip plan');
      } finally {
        setIsLoading(false);
      }
    },
    [refreshPreVisitMatches, regionId, userId]
  );

  // Send connection request
  const sendBuddyRequest = useCallback(
    async (
      targetBuddy: PublicBuddyProfile,
      matchType: 'PRE_VISIT' | 'ON_SITE'
    ) => {
      // Optimistic update
      setSentRequestUserIds((prev) => [...prev, targetBuddy.id]);

      try {
        const match = await BuddyService.sendBuddyRequest(
          userId,
          targetBuddy.id,
          matchType,
          'REQUEST'
        );

        if (match.status === 'MUTUAL_OPT_IN') {
          // Trigger mutual match modal
          setMutualMatchedUser(targetBuddy);
        }
        return match;
      } catch (err) {
        // Revert optimistic update on failure
        setSentRequestUserIds((prev) => prev.filter((id) => id !== targetBuddy.id));
        setError(err instanceof Error ? err.message : 'Failed to send buddy request');
        return null;
      }
    },
    [userId]
  );

  const dismissMutualMatch = useCallback(() => {
    setMutualMatchedUser(null);
  }, []);

  // Filter pre-visit matches by travel style if specified
  const filteredPreVisitMatches = useMemo(() => {
    if (selectedTravelStyle === 'ALL') {
      return preVisitMatches;
    }
    return preVisitMatches.filter((m) => m.travelStyle === selectedTravelStyle);
  }, [preVisitMatches, selectedTravelStyle]);

  return {
    activeTab,
    setActiveTab,
    isDiscoverable,
    discoverabilityExpiresAt,
    nearbyBuddies,
    preVisitMatches: filteredPreVisitMatches,
    rawPreVisitMatchesCount: preVisitMatches.length,
    selectedMonth,
    setSelectedMonth,
    selectedTravelStyle,
    setSelectedTravelStyle,
    isLoading,
    error,
    sentRequestUserIds,
    mutualMatchedUser,
    toggleDiscoverability,
    refreshNearby,
    refreshPreVisitMatches,
    registerTripPlan,
    sendBuddyRequest,
    dismissMutualMatch,
  };
}

