import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useBuddyMatching } from '../../hooks/useBuddyMatching';
import { PreVisitPlanningView } from './PreVisitPlanningView';
import { OnSiteLetsConnectView } from './OnSiteLetsConnectView';

interface TravelBuddyScreenProps {
  regionId: string;
  regionName: string;
  coordinates: { lat: number; lng: number };
}

export const TravelBuddyScreen: React.FC<TravelBuddyScreenProps> = ({
  regionId,
  regionName,
  coordinates,
}) => {
  const {
    activeTab,
    setActiveTab,
    isDiscoverable,
    discoverabilityExpiresAt,
    nearbyBuddies,
    preVisitMatches,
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
    registerTripPlan,
    sendBuddyRequest,
    dismissMutualMatch,
  } = useBuddyMatching({
    regionId,
    coordinates,
  });

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Mode Switcher Segmented Bar */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[
            styles.segmentButton,
            activeTab === 'PRE_VISIT' && styles.segmentButtonActive,
          ]}
          onPress={() => setActiveTab('PRE_VISIT')}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.segmentText,
              activeTab === 'PRE_VISIT' && styles.segmentTextActive,
            ]}
          >
            📅 Pre-Visit Planning
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentButton,
            activeTab === 'ON_SITE' && styles.segmentButtonActive,
          ]}
          onPress={() => setActiveTab('ON_SITE')}
          activeOpacity={0.8}
        >
          <View style={styles.radarTabLabelRow}>
            {isDiscoverable && <View style={styles.activeTabPulseDot} />}
            <Text
              style={[
                styles.segmentText,
                activeTab === 'ON_SITE' && styles.segmentTextActive,
              ]}
            >
              📡 On-Site Radar
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Error banner if any */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}

      {/* Active Tab View */}
      {activeTab === 'PRE_VISIT' ? (
        <PreVisitPlanningView
          regionName={regionName}
          matches={preVisitMatches}
          selectedMonth={selectedMonth}
          onSelectMonth={setSelectedMonth}
          selectedTravelStyle={selectedTravelStyle}
          onSelectTravelStyle={setSelectedTravelStyle}
          onConnect={(buddy) => sendBuddyRequest(buddy, 'PRE_VISIT')}
          onRegisterPlan={registerTripPlan}
          sentRequestUserIds={sentRequestUserIds}
          isLoading={isLoading}
        />
      ) : (
        <OnSiteLetsConnectView
          regionName={regionName}
          isDiscoverable={isDiscoverable}
          discoverabilityExpiresAt={discoverabilityExpiresAt}
          onToggleDiscoverable={(enabled) =>
            toggleDiscoverability(enabled)
          }
          nearbyBuddies={nearbyBuddies}
          onSendWave={(buddy) => sendBuddyRequest(buddy, 'ON_SITE')}
          sentRequestUserIds={sentRequestUserIds}
          mutualMatchedUser={mutualMatchedUser}
          onDismissMutualMatch={dismissMutualMatch}
          isLoading={isLoading}
          onRefreshNearby={() => refreshNearby()}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: 40,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  segmentButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  segmentTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  radarTabLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeTabPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 10,
  },
  errorText: {
    fontSize: 12,
    color: '#B91C1C',
  },
});

