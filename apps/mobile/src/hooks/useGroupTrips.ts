import { useState, useEffect, useCallback } from 'react';
import type {
  CreateGroupTripInput,
  GroupHotelOfferDTO,
  GroupTripCardDTO,
} from '@local-connect/types';
import {
  GroupTripService,
} from '../services/groupTripService';
import { DEFAULT_CURRENT_USER_ID } from '../services/buddyService';

interface UseGroupTripsOptions {
  regionId: string;
  userId?: string;
}

export function useGroupTrips({
  regionId,
  userId = DEFAULT_CURRENT_USER_ID,
}: UseGroupTripsOptions) {
  const [trips, setTrips] = useState<GroupTripCardDTO[]>([]);
  const [hotelOffers, setHotelOffers] = useState<GroupHotelOfferDTO[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<GroupTripCardDTO | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Celebration state when user join trips the quorum threshold!
  const [unlockedCelebrationTrip, setUnlockedCelebrationTrip] =
    useState<GroupTripCardDTO | null>(null);

  const refreshTrips = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [fetchedTrips, fetchedOffers] = await Promise.all([
        GroupTripService.listGroupTrips(regionId, userId),
        GroupTripService.getGroupHotelOffers(regionId),
      ]);
      setTrips(fetchedTrips);
      setHotelOffers(fetchedOffers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch group trips');
    } finally {
      setIsLoading(false);
    }
  }, [regionId, userId]);

  useEffect(() => {
    refreshTrips();
  }, [refreshTrips]);

  const createTrip = useCallback(
    async (
      title: string,
      description: string,
      targetMonth: string,
      targetGroupSize: number = 10,
      minQuorum: number = 8
    ) => {
      setIsLoading(true);
      setError(null);
      try {
        await GroupTripService.createGroupTrip({
          creatorId: userId,
          destinationRegionId: regionId,
          title,
          description,
          targetMonth,
          targetGroupSize,
          minQuorum,
        });
        setIsCreateModalOpen(false);
        await refreshTrips();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create group trip');
      } finally {
        setIsLoading(false);
      }
    },
    [refreshTrips, regionId, userId]
  );

  const joinTrip = useCallback(
    async (tripId: string, depositAmountInr: number = 0) => {
      // Optimistic update
      setTrips((prev) =>
        prev.map((t) => {
          if (t.id === tripId) {
            const newCount = t.currentMemberCount + 1;
            const quorumReached = newCount >= t.minQuorum;
            return {
              ...t,
              currentMemberCount: newCount,
              status: quorumReached ? 'QUORUM_REACHED' : t.status,
              quorumProgressPercentage: Math.min(
                100,
                Math.round((newCount / t.minQuorum) * 100)
              ),
              remainingForQuorum: Math.max(0, t.minQuorum - newCount),
              isUserMember: true,
              userCommitmentStatus: 'JOINED',
            };
          }
          return t;
        })
      );

      try {
        const result = await GroupTripService.joinGroupTrip(tripId, {
          userId,
          depositAmountInr,
        });

        if (result.quorumReachedJustNow) {
          const updatedCard = trips.find((t) => t.id === tripId);
          if (updatedCard) {
            setUnlockedCelebrationTrip({
              ...updatedCard,
              currentMemberCount: result.trip.currentMemberCount,
              status: 'QUORUM_REACHED',
            });
          }
        }
      } catch (err) {
        // Revert on failure
        setError(err instanceof Error ? err.message : 'Failed to join group trip');
        await refreshTrips();
      }
    },
    [refreshTrips, trips, userId]
  );

  const dismissCelebration = useCallback(() => {
    setUnlockedCelebrationTrip(null);
  }, []);

  const openTripDetail = useCallback((trip: GroupTripCardDTO) => {
    setSelectedTrip(trip);
    setIsDetailModalOpen(true);
  }, []);

  const closeTripDetail = useCallback(() => {
    setSelectedTrip(null);
    setIsDetailModalOpen(false);
  }, []);

  return {
    trips,
    hotelOffers,
    selectedTrip,
    isCreateModalOpen,
    isDetailModalOpen,
    isLoading,
    error,
    unlockedCelebrationTrip,
    setIsCreateModalOpen,
    openTripDetail,
    closeTripDetail,
    refreshTrips,
    createTrip,
    joinTrip,
    dismissCelebration,
  };
}

