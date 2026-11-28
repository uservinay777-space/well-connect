import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  AuthenticityFeedResponse,
  EmergencyContact,
  LanguagePhrase,
  Recommendation,
  Region,
} from '@local-connect/types';

export interface LastSyncedLocation {
  lat: number;
  lng: number;
  timestamp: number;
}

const STORAGE_KEYS = {
  ACTIVE_REGION: '@local_connect/active_region',
  EMERGENCY_CONTACTS: '@local_connect/emergency_contacts',
  LANGUAGE_PHRASES: '@local_connect/language_phrases',
  RECOMMENDATIONS: '@local_connect/recommendations',
  LAST_SYNCED_LOCATION: '@local_connect/last_synced_location',
} as const;

export class StorageService {
  /**
   * Retrieves the currently cached active region
   */
  public static async getActiveRegion(): Promise<Region | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_REGION);
      return data ? (JSON.parse(data) as Region) : null;
    } catch (error) {
      console.error('[StorageService] Error getting activeRegion:', error);
      return null;
    }
  }

  /**
   * Persists active region
   */
  public static async setActiveRegion(region: Region | null): Promise<void> {
    try {
      if (!region) {
        await AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_REGION);
      } else {
        await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_REGION, JSON.stringify(region));
      }
    } catch (error) {
      console.error('[StorageService] Error setting activeRegion:', error);
    }
  }

  /**
   * Retrieves auto-saved emergency contacts (vital for offline / airplane mode)
   */
  public static async getCachedEmergencyContacts(): Promise<EmergencyContact[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.EMERGENCY_CONTACTS);
      return data ? (JSON.parse(data) as EmergencyContact[]) : [];
    } catch (error) {
      console.error('[StorageService] Error getting emergencyContacts:', error);
      return [];
    }
  }

  /**
   * Persists emergency contacts
   */
  public static async setCachedEmergencyContacts(
    contacts: EmergencyContact[]
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.EMERGENCY_CONTACTS,
        JSON.stringify(contacts)
      );
    } catch (error) {
      console.error('[StorageService] Error setting emergencyContacts:', error);
    }
  }

  /**
   * Retrieves cached contextual micro-language phrases
   */
  public static async getCachedLanguagePhrases(): Promise<LanguagePhrase[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE_PHRASES);
      return data ? (JSON.parse(data) as LanguagePhrase[]) : [];
    } catch (error) {
      console.error('[StorageService] Error getting languagePhrases:', error);
      return [];
    }
  }

  /**
   * Persists micro-language phrases
   */
  public static async setCachedLanguagePhrases(
    phrases: LanguagePhrase[]
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.LANGUAGE_PHRASES,
        JSON.stringify(phrases)
      );
    } catch (error) {
      console.error('[StorageService] Error setting languagePhrases:', error);
    }
  }

  /**
   * Retrieves cached authentic recommendations
   */
  public static async getCachedRecommendations(): Promise<Recommendation[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.RECOMMENDATIONS);
      return data ? (JSON.parse(data) as Recommendation[]) : [];
    } catch (error) {
      console.error('[StorageService] Error getting recommendations:', error);
      return [];
    }
  }

  /**
   * Persists authentic recommendations
   */
  public static async setCachedRecommendations(
    recs: Recommendation[]
  ): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.RECOMMENDATIONS,
        JSON.stringify(recs)
      );
    } catch (error) {
      console.error('[StorageService] Error setting recommendations:', error);
    }
  }

  /**
   * Retrieves last synchronized GPS coordinates
   */
  public static async getLastSyncedLocation(): Promise<LastSyncedLocation | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNCED_LOCATION);
      return data ? (JSON.parse(data) as LastSyncedLocation) : null;
    } catch (error) {
      console.error('[StorageService] Error getting lastSyncedLocation:', error);
      return null;
    }
  }

  /**
   * Persists last synchronized GPS coordinates
   */
  public static async setLastSyncedLocation(
    loc: LastSyncedLocation | null
  ): Promise<void> {
    try {
      if (!loc) {
        await AsyncStorage.removeItem(STORAGE_KEYS.LAST_SYNCED_LOCATION);
      } else {
        await AsyncStorage.setItem(
          STORAGE_KEYS.LAST_SYNCED_LOCATION,
          JSON.stringify(loc)
        );
      }
    } catch (error) {
      console.error('[StorageService] Error setting lastSyncedLocation:', error);
    }
  }

  /**
   * Atomically evicts previous regional data and stores new incoming feed payload.
   * Returns true if a region change occurred (crossing geofence boundary).
   */
  public static async saveFeedData(
    feed: AuthenticityFeedResponse
  ): Promise<{ isNewRegion: boolean }> {
    try {
      const currentActive = await StorageService.getActiveRegion();
      const isNewRegion = !currentActive || currentActive.id !== feed.region.id;

      const entries: Record<string, string> = {
        [STORAGE_KEYS.ACTIVE_REGION]: JSON.stringify(feed.region),
        [STORAGE_KEYS.RECOMMENDATIONS]: JSON.stringify(feed.recommendations),
        [STORAGE_KEYS.LANGUAGE_PHRASES]: JSON.stringify(feed.microPhrases),
        [STORAGE_KEYS.EMERGENCY_CONTACTS]: JSON.stringify(feed.emergencyContacts),
        [STORAGE_KEYS.LAST_SYNCED_LOCATION]: JSON.stringify({
          lat: feed.matchedLocation.latitude,
          lng: feed.matchedLocation.longitude,
          timestamp: Date.now(),
        }),
      };

      if ('setMany' in AsyncStorage && typeof AsyncStorage.setMany === 'function') {
        await AsyncStorage.setMany(entries);
      } else {
        await Promise.all(
          Object.entries(entries).map(([key, val]) =>
            AsyncStorage.setItem(key, val)
          )
        );
      }

      return { isNewRegion };
    } catch (error) {
      console.error('[StorageService] Error atomically saving feed data:', error);
      return { isNewRegion: false };
    }
  }

  /**
   * Clears all cached Local Connect travel data
   */
  public static async clearCache(): Promise<void> {
    try {
      const keys = [
        STORAGE_KEYS.ACTIVE_REGION,
        STORAGE_KEYS.RECOMMENDATIONS,
        STORAGE_KEYS.LANGUAGE_PHRASES,
        STORAGE_KEYS.EMERGENCY_CONTACTS,
        STORAGE_KEYS.LAST_SYNCED_LOCATION,
      ];

      if ('removeMany' in AsyncStorage && typeof AsyncStorage.removeMany === 'function') {
        await AsyncStorage.removeMany(keys);
      } else {
        await Promise.all(keys.map((k) => AsyncStorage.removeItem(k)));
      }
    } catch (error) {
      console.error('[StorageService] Error clearing cache:', error);
    }
  }
}
