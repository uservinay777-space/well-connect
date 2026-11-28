import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import * as Speech from 'expo-speech';
import type {
  EmergencyContact,
  LanguagePhrase,
  Recommendation,
  Region,
} from '@local-connect/types';
import { StorageService } from '../services/storage';
import { LocationService, MOCK_LOCATIONS } from '../services/location';

export interface LocalConnectContextValue {
  currentRegion: Region | null;
  recommendations: Recommendation[];
  phrases: LanguagePhrase[];
  emergencyContacts: EmergencyContact[];
  currentCoordinates: { lat: number; lng: number };
  isOffline: boolean;
  isLoading: boolean;
  triggerLanguageModal: boolean;
  dismissLanguageModal: () => void;
  playPhraseTTS: (text: string, languageCode?: string) => Promise<void>;
  refreshLocation: () => Promise<void>;
  setMockCoordinates: (coords: { lat: number; lng: number }) => Promise<void>;
}

const LocalConnectContext = createContext<LocalConnectContextValue | undefined>(
  undefined
);

export const LocalConnectProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentRegion, setCurrentRegion] = useState<Region | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [phrases, setPhrases] = useState<LanguagePhrase[]>([]);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [currentCoordinates, setCurrentCoordinates] = useState<{
    lat: number;
    lng: number;
  }>({
    lat: MOCK_LOCATIONS.NORTH_GOA.lat,
    lng: MOCK_LOCATIONS.NORTH_GOA.lng,
  });
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [triggerLanguageModal, setTriggerLanguageModal] = useState<boolean>(false);

  /**
   * Loads cached data from local persistent storage on startup (offline-first)
   */
  const loadFromCache = useCallback(async () => {
    const cachedRegion = await StorageService.getActiveRegion();
    const cachedRecs = await StorageService.getCachedRecommendations();
    const cachedPhrases = await StorageService.getCachedLanguagePhrases();
    const cachedContacts = await StorageService.getCachedEmergencyContacts();

    if (cachedRegion) {
      setCurrentRegion(cachedRegion);
      setRecommendations(cachedRecs);
      setPhrases(cachedPhrases);
      setEmergencyContacts(cachedContacts);
    }
  }, []);

  /**
   * Synchronizes location feed and triggers language pop-up on new region entry
   */
  const syncWithCoordinates = useCallback(
    async (coords: { lat: number; lng: number }, force = false) => {
      setIsLoading(true);
      try {
        const { feed, isNewRegion, isOffline: offlineResult } =
          await LocationService.syncLocation(coords, force);

        setIsOffline(offlineResult);

        if (feed) {
          setCurrentRegion(feed.region);
          setRecommendations(feed.recommendations);
          setPhrases(feed.microPhrases);
          setEmergencyContacts(feed.emergencyContacts);

          // If traveler crossed into a distinct new region, trigger the micro-language modal
          if (isNewRegion) {
            setTriggerLanguageModal(true);
          }
        }
      } catch (err) {
        console.warn('[LocalConnectProvider] Sync error:', err);
        setIsOffline(true);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Initial Boot Lifecycle
  useEffect(() => {
    let isMounted = true;

    async function initialize() {
      // 1. Immediately hydrate from cache for zero-latency offline start
      await loadFromCache();

      // 2. Query device GPS or fallback to North Goa mock coordinates
      const deviceLocation = await LocationService.getCurrentDeviceLocation();
      const initialCoords = deviceLocation || {
        lat: MOCK_LOCATIONS.NORTH_GOA.lat,
        lng: MOCK_LOCATIONS.NORTH_GOA.lng,
      };

      if (isMounted) {
        setCurrentCoordinates(initialCoords);
        await syncWithCoordinates(initialCoords, true);
      }
    }

    initialize();

    return () => {
      isMounted = false;
      Speech.stop();
    };
  }, [loadFromCache, syncWithCoordinates]);

  const dismissLanguageModal = useCallback(() => {
    setTriggerLanguageModal(false);
  }, []);

  /**
   * Text-to-Speech using expo-speech with regional language code mapping
   */
  const playPhraseTTS = useCallback(
    async (text: string, languageCode: string = 'hi') => {
      try {
        let voiceLang = 'hi-IN';
        if (languageCode === 'kok') {
          // Marathi voice on Android/iOS has closest phonetic affinity to Goan Konkani
          voiceLang = 'mr-IN';
        } else if (languageCode === 'hi' || languageCode === 'kfx') {
          voiceLang = 'hi-IN';
        }

        await Speech.stop();
        Speech.speak(text, {
          language: voiceLang,
          pitch: 1.0,
          rate: 0.85, // Slower rate for clear domestic traveler learning
        });
      } catch (error) {
        console.warn('[LocalConnectProvider] TTS playback failed:', error);
      }
    },
    []
  );

  const refreshLocation = useCallback(async () => {
    await syncWithCoordinates(currentCoordinates, true);
  }, [currentCoordinates, syncWithCoordinates]);

  const setMockCoordinates = useCallback(
    async (coords: { lat: number; lng: number }) => {
      setCurrentCoordinates(coords);
      await syncWithCoordinates(coords, true);
    },
    [syncWithCoordinates]
  );

  const value: LocalConnectContextValue = {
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
  };

  return (
    <LocalConnectContext.Provider value={value}>
      {children}
    </LocalConnectContext.Provider>
  );
};

export function useLocalConnect(): LocalConnectContextValue {
  const context = useContext(LocalConnectContext);
  if (!context) {
    throw new Error(
      'useLocalConnect must be used within a LocalConnectProvider hierarchy'
    );
  }
  return context;
}
