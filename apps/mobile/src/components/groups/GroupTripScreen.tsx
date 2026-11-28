import React from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useGroupTrips } from '../../hooks/useGroupTrips';
import { GroupTripCard } from './GroupTripCard';
import { GroupTripDetailModal } from './GroupTripDetailModal';
import { CreateGroupTripModal } from './CreateGroupTripModal';

interface GroupTripScreenProps {
  regionId: string;
  regionName: string;
}

export const GroupTripScreen: React.FC<GroupTripScreenProps> = ({
  regionId,
  regionName,
}) => {
  const {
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
  } = useGroupTrips({ regionId });

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Banner */}
      <View style={styles.headerCard}>
        <View style={styles.headerTextCol}>
          <Text style={styles.eyebrow}>BULK NEGOTIATED DISCOUNTS</Text>
          <Text style={styles.title}>Group Trips for {regionName}</Text>
          <Text style={styles.subtitle}>
            Pool with 8-10 domestic travelers to unlock 25-30% bulk savings at boutique
            partner stays.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.proposeBtn}
          onPress={() => setIsCreateModalOpen(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.proposeBtnText}>+ Start Trip</Text>
        </TouchableOpacity>
      </View>

      {/* Quorum Explainer Box */}
      <View style={styles.explainerBox}>
        <Text style={styles.explainerIcon}>💡</Text>
        <Text style={styles.explainerText}>
          <Text style={styles.explainerBold}>How Quorum Works:</Text> Once 8 travelers
          join an open proposal, the group rate is instantly locked and rooms are held
          at wholesale prices. Zero deposit required to join!
        </Text>
      </View>

      {/* Section Header */}
      <View style={styles.listHeaderRow}>
        <Text style={styles.listSectionTitle}>
          Active Group Pools ({trips.length})
        </Text>
        <TouchableOpacity onPress={refreshTrips}>
          <Text style={styles.refreshLink}>🔄 Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* Error banner */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}

      {/* Trips List */}
      {isLoading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>Loading group trips & hotel deals...</Text>
        </View>
      ) : trips.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🎒</Text>
          <Text style={styles.emptyTitle}>No active group trips yet</Text>
          <Text style={styles.emptySub}>
            Be the pioneer! Propose the first group trip for {regionName} and invite
            travelers to unlock group discounts.
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setIsCreateModalOpen(true)}
          >
            <Text style={styles.emptyButtonText}>Start First Group Trip</Text>
          </TouchableOpacity>
        </View>
      ) : (
        trips.map((trip) => (
          <GroupTripCard
            key={trip.id}
            trip={trip}
            onPress={() => openTripDetail(trip)}
            onJoin={() => joinTrip(trip.id)}
          />
        ))
      )}

      {/* Group Detail Modal */}
      <GroupTripDetailModal
        visible={isDetailModalOpen}
        trip={selectedTrip}
        onClose={closeTripDetail}
        onJoin={joinTrip}
      />

      {/* Create Proposal Modal */}
      <CreateGroupTripModal
        visible={isCreateModalOpen}
        regionName={regionName}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={createTrip}
      />

      {/* Milestone Quorum Unlocked Celebration Modal */}
      <Modal
        visible={unlockedCelebrationTrip !== null}
        animationType="fade"
        transparent={true}
        onRequestClose={dismissCelebration}
      >
        <View style={styles.celebrationBackdrop}>
          <View style={styles.celebrationCard}>
            <Text style={styles.celebrationIcon}>🎉</Text>
            <Text style={styles.celebrationTitle}>
              Milestone Quorum Reached!
            </Text>
            <Text style={styles.celebrationSub}>
              Your commitment just pushed "{unlockedCelebrationTrip?.title}" over the
              threshold!
            </Text>

            <View style={styles.celebrationHighlightBox}>
              <Text style={styles.celebrationDealEyebrow}>UNLOCKED SAVINGS</Text>
              <Text style={styles.celebrationDealHotel}>
                {unlockedCelebrationTrip?.selectedHotel?.name ||
                  'Boutique Heritage Hotel'}
              </Text>
              <Text style={styles.celebrationDealRate}>
                Save ₹
                {unlockedCelebrationTrip?.selectedHotel?.savingsPerNightInr || 1800}
                /night per room (
                {unlockedCelebrationTrip?.selectedHotel?.discountPercentage || 30}%
                off rack rate)
              </Text>
            </View>

            <TouchableOpacity
              style={styles.celebrationGotItBtn}
              onPress={dismissCelebration}
            >
              <Text style={styles.celebrationGotItText}>Awesome! View My Trip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 48,
  },
  headerCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTextCol: {
    flex: 1,
    marginRight: 12,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
  },
  proposeBtn: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  proposeBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  explainerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  explainerIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  explainerText: {
    fontSize: 11,
    color: '#92400E',
    flex: 1,
    lineHeight: 15,
  },
  explainerBold: {
    fontWeight: '700',
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  refreshLink: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12,
    color: '#B91C1C',
  },
  centerLoading: {
    paddingVertical: 36,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 13,
    color: '#64748B',
  },
  emptyCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 16,
  },
  emptyButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  celebrationBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  celebrationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  celebrationIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  celebrationTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#065F46',
    marginBottom: 6,
    textAlign: 'center',
  },
  celebrationSub: {
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 16,
  },
  celebrationHighlightBox: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 18,
  },
  celebrationDealEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#047857',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  celebrationDealHotel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#065F46',
    marginBottom: 2,
  },
  celebrationDealRate: {
    fontSize: 12,
    fontWeight: '600',
    color: '#047857',
  },
  celebrationGotItBtn: {
    backgroundColor: '#059669',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  celebrationGotItText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

