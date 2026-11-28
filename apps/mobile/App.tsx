import React, { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  LocalConnectProvider,
  useLocalConnect,
} from './src/hooks/useLocalConnect';
import { MOCK_LOCATIONS } from './src/services/location';
import { RecommendationFeed } from './src/components/RecommendationFeed';
import { MicroLanguageModal } from './src/components/MicroLanguageModal';
import { EmergencyDrawer } from './src/components/EmergencyDrawer';
import { TravelBuddyScreen } from './src/components/buddy/TravelBuddyScreen';
import { GroupTripScreen } from './src/components/groups/GroupTripScreen';

type AppTab = 'GUIDE' | 'BUDDIES' | 'GROUPS';

function MainAppScreen() {
  const {
    currentRegion,
    recommendations,
    phrases,
    emergencyContacts,
    currentCoordinates,
    isOffline,
    isLoading,
    triggerLanguageModal,
    dismissLanguageModal,
    playPhraseTTS,
    refreshLocation,
    setMockCoordinates,
  } = useLocalConnect();

  const [activeAppTab, setActiveAppTab] = useState<AppTab>('GUIDE');
  const [isEmergencyDrawerOpen, setIsEmergencyDrawerOpen] = useState(false);
  const [isDevToolsVisible, setIsDevToolsVisible] = useState(true);

  const isGoaActive =
    currentCoordinates.lat === MOCK_LOCATIONS.NORTH_GOA.lat &&
    currentCoordinates.lng === MOCK_LOCATIONS.NORTH_GOA.lng;

  const isManaliActive =
    currentCoordinates.lat === MOCK_LOCATIONS.MANALI.lat &&
    currentCoordinates.lng === MOCK_LOCATIONS.MANALI.lng;

  const fallbackRegionId = isManaliActive
    ? 'r1000000-0000-0000-0000-000000000002'
    : 'r1000000-0000-0000-0000-000000000001';

  const currentRegionName =
    currentRegion?.name || (isManaliActive ? 'Manali' : 'North Goa');

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Primary App Bar */}
      <View style={styles.topAppBar}>
        <View style={styles.appTitleCol}>
          <Text style={styles.brandTitle}>Local Connect</Text>
          <Text style={styles.brandTagline}>Indian Domestic Travel Companion</Text>
        </View>

        {/* Online / Offline Connectivity Pill */}
        <View
          style={[
            styles.networkPill,
            isOffline ? styles.networkPillOffline : styles.networkPillOnline,
          ]}
        >
          <Text
            style={[
              styles.networkPillText,
              isOffline
                ? styles.networkPillTextOffline
                : styles.networkPillTextOnline,
            ]}
          >
            {isOffline ? '⚡ Offline Cache' : '🟢 Live GPS'}
          </Text>
        </View>
      </View>

      {/* Location & Language Banner */}
      <View style={styles.geofenceBanner}>
        <View style={styles.geofenceInfoCol}>
          <View style={styles.geofenceTagRow}>
            <Text style={styles.geofenceLabel}>GEOFENCE ZONE</Text>
            {isLoading && <ActivityIndicator size="small" color="#2B6CB0" />}
          </View>
          <Text style={styles.activeRegionTitle}>
            {currentRegion
              ? `${currentRegion.name}, ${currentRegion.state}`
              : isManaliActive
              ? 'Manali, Himachal Pradesh'
              : 'North Goa, Goa'}
          </Text>
          <Text style={styles.activeDialectSubtitle}>
            🗣️ Local Language:{' '}
            <Text style={styles.activeDialectHighlight}>
              {phrases[0]?.languageName ||
                currentRegion?.primaryLanguageCode.toUpperCase() ||
                (isManaliActive ? 'Hindi / Pahari' : 'Konkani')}
            </Text>
          </Text>
        </View>

        {/* Emergency Floating Header Button */}
        <TouchableOpacity
          style={styles.emergencyTriggerButton}
          onPress={() => setIsEmergencyDrawerOpen(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.emergencyTriggerIcon}>🚨</Text>
          <View>
            <Text style={styles.emergencyTriggerText}>Local Emergency</Text>
            <Text style={styles.emergencyTriggerSub}>
              {emergencyContacts.length || 5} Offline Hotlines
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Primary Tab Switcher (Guide vs Buddies vs Group Trips) */}
      <View style={styles.primaryTabBar}>
        <TouchableOpacity
          style={[
            styles.primaryTabButton,
            activeAppTab === 'GUIDE' && styles.primaryTabButtonActive,
          ]}
          onPress={() => setActiveAppTab('GUIDE')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryTabIcon}>🧭</Text>
          <Text
            style={[
              styles.primaryTabText,
              activeAppTab === 'GUIDE' && styles.primaryTabTextActive,
            ]}
          >
            Guide
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.primaryTabButton,
            activeAppTab === 'BUDDIES' && styles.primaryTabButtonActive,
          ]}
          onPress={() => setActiveAppTab('BUDDIES')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryTabIcon}>🤝</Text>
          <Text
            style={[
              styles.primaryTabText,
              activeAppTab === 'BUDDIES' && styles.primaryTabTextActive,
            ]}
          >
            Buddies
          </Text>
          <View style={styles.phaseBadge}>
            <Text style={styles.phaseBadgeText}>Phase 2</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.primaryTabButton,
            activeAppTab === 'GROUPS' && styles.primaryTabButtonActive,
          ]}
          onPress={() => setActiveAppTab('GROUPS')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryTabIcon}>🎒</Text>
          <Text
            style={[
              styles.primaryTabText,
              activeAppTab === 'GROUPS' && styles.primaryTabTextActive,
            ]}
          >
            Group Trips
          </Text>
          <View style={styles.phase3Badge}>
            <Text style={styles.phase3BadgeText}>Phase 3</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Main Content Area */}
      {activeAppTab === 'GUIDE' ? (
        <ScrollView
          contentContainerStyle={styles.mainFeedScroll}
          showsVerticalScrollIndicator={false}
        >
          <RecommendationFeed
            recommendations={recommendations}
            isLoading={isLoading}
          />
        </ScrollView>
      ) : activeAppTab === 'BUDDIES' ? (
        <TravelBuddyScreen
          regionId={currentRegion?.id || fallbackRegionId}
          regionName={currentRegionName}
          coordinates={currentCoordinates}
        />
      ) : (
        <GroupTripScreen
          regionId={currentRegion?.id || fallbackRegionId}
          regionName={currentRegionName}
        />
      )}

      {/* Compact Floating Developer Simulator Drawer at the Bottom */}
      <View style={styles.devBarContainer}>
        <View style={styles.devBarHeader}>
          <Text style={styles.devBarTitle}>🧪 Live Geofence Simulator</Text>
          <TouchableOpacity
            onPress={() => setIsDevToolsVisible(!isDevToolsVisible)}
          >
            <Text style={styles.devBarToggleText}>
              {isDevToolsVisible ? 'Hide ▲' : 'Show Simulator ▼'}
            </Text>
          </TouchableOpacity>
        </View>

        {isDevToolsVisible && (
          <View style={styles.devBarContent}>
            <TouchableOpacity
              style={[styles.simButton, isGoaActive && styles.simButtonActive]}
              onPress={() =>
                setMockCoordinates({
                  lat: MOCK_LOCATIONS.NORTH_GOA.lat,
                  lng: MOCK_LOCATIONS.NORTH_GOA.lng,
                })
              }
            >
              <Text
                style={[
                  styles.simButtonText,
                  isGoaActive && styles.simButtonTextActive,
                ]}
              >
                🌴 North Goa (Assagao)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.simButton,
                isManaliActive && styles.simButtonActive,
              ]}
              onPress={() =>
                setMockCoordinates({
                  lat: MOCK_LOCATIONS.MANALI.lat,
                  lng: MOCK_LOCATIONS.MANALI.lng,
                })
              }
            >
              <Text
                style={[
                  styles.simButtonText,
                  isManaliActive && styles.simButtonTextActive,
                ]}
              >
                🏔️ Manali (Upper Kullu)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.simRefreshBtn}
              onPress={refreshLocation}
            >
              <Text style={styles.simRefreshText}>🔄</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Context-Triggered Micro-Language Modal Overlay */}
      <MicroLanguageModal
        visible={triggerLanguageModal}
        region={currentRegion}
        phrases={phrases}
        onDismiss={dismissLanguageModal}
        onPlayTTS={playPhraseTTS}
      />

      {/* Emergency Drawer Bottom Sheet */}
      <EmergencyDrawer
        visible={isEmergencyDrawerOpen}
        onClose={() => setIsEmergencyDrawerOpen(false)}
        emergencyContacts={emergencyContacts}
        regionName={currentRegionName}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <LocalConnectProvider>
      <MainAppScreen />
    </LocalConnectProvider>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  topAppBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  appTitleCol: {
    flex: 1,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A365D',
    letterSpacing: -0.5,
  },
  brandTagline: {
    fontSize: 11,
    color: '#718096',
    marginTop: 1,
  },
  networkPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  networkPillOnline: {
    backgroundColor: '#C6F6D5',
  },
  networkPillOffline: {
    backgroundColor: '#FEEBC8',
  },
  networkPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  networkPillTextOnline: {
    color: '#22543D',
  },
  networkPillTextOffline: {
    color: '#7B341E',
  },
  geofenceBanner: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  geofenceInfoCol: {
    flex: 1,
    marginRight: 10,
  },
  geofenceTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  geofenceLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#718096',
    letterSpacing: 0.8,
  },
  activeRegionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2B6CB0',
  },
  activeDialectSubtitle: {
    fontSize: 12,
    color: '#4A5568',
    marginTop: 2,
  },
  activeDialectHighlight: {
    fontWeight: '700',
    color: '#DD6B20',
  },
  emergencyTriggerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FED7D7',
  },
  emergencyTriggerIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  emergencyTriggerText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#C53030',
  },
  emergencyTriggerSub: {
    fontSize: 9,
    color: '#E53E3E',
    fontWeight: '600',
  },
  primaryTabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 2,
    gap: 4,
  },
  primaryTabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    gap: 4,
  },
  primaryTabButtonActive: {
    borderBottomColor: '#2B6CB0',
  },
  primaryTabIcon: {
    fontSize: 14,
  },
  primaryTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#718096',
  },
  primaryTabTextActive: {
    color: '#2B6CB0',
    fontWeight: '800',
  },
  phaseBadge: {
    backgroundColor: '#E0F2FE',
    borderRadius: 5,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  phaseBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#0369A1',
  },
  phase3Badge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 5,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  phase3BadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#92400E',
  },
  mainFeedScroll: {
    padding: 16,
    paddingBottom: 140,
  },
  devBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 6,
  },
  devBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  devBarTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#718096',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  devBarToggleText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#3182CE',
  },
  devBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  simButton: {
    flex: 1,
    backgroundColor: '#EDF2F7',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  simButtonActive: {
    backgroundColor: '#2B6CB0',
    borderColor: '#2B6CB0',
  },
  simButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4A5568',
  },
  simButtonTextActive: {
    color: '#FFFFFF',
  },
  simRefreshBtn: {
    backgroundColor: '#EDF2F7',
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  simRefreshText: {
    fontSize: 14,
  },
});
