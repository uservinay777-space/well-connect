import * as Location from 'expo-location';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { AuthenticityFeedResponse, CoordinatesInput } from '@local-connect/types';
import { StorageService } from './storage';

export const MOCK_LOCATIONS = {
  NORTH_GOA: {
    lat: 15.5921,
    lng: 73.7745,
    name: 'North Goa (Assagao)',
    primaryLanguage: 'Konkani',
  },
  MANALI: {
    lat: 32.2432,
    lng: 77.1892,
    name: 'Manali (Upper Kullu)',
    primaryLanguage: 'Hindi / Pahari',
  },
} as const;

/**
 * Resolves API Base URL dynamically:
 * - On physical devices running Expo Go, reads Metro host IP from Constants.expoConfig?.hostUri
 *   and points to port 3000 (e.g. "http://192.168.2.112:3000").
 * - On Android emulators, falls back to "http://10.0.2.2:3000".
 * - On web / iOS simulator / defaults, falls back to "http://localhost:3000".
 */
export function resolveApiBaseUrl(): string {
  try {
    const hostUri =
      Constants.expoConfig?.hostUri ??
      (Constants as any).manifest?.debuggerHost ??
      (Constants as any).manifest2?.extra?.expoClient?.hostUri;

    if (hostUri) {
      const hostIp = hostUri.split(':')[0];
      if (hostIp && hostIp !== 'localhost' && hostIp !== '127.0.0.1') {
        return `http://${hostIp}:3000`;
      }
    }
  } catch (error) {
    console.warn('[LocationService] Failed to resolve Metro host URI:', error);
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }
  return 'http://localhost:3000';
}

// Default API host resolved dynamically
const DEFAULT_API_HOST = resolveApiBaseUrl();

const DISTANCE_THRESHOLD_METERS = 2000; // 2 km threshold to trigger fresh sync

/**
 * Great-circle distance between two coordinates in meters
 */
export function calculateHaversineDistance(
  coord1: { lat: number; lng: number },
  coord2: { lat: number; lng: number }
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (coord1.lat * Math.PI) / 180;
  const φ2 = (coord2.lat * Math.PI) / 180;
  const Δφ = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const Δλ = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Checks if coordinate [lat, lng] is inside standard [minLng, minLat, maxLng, maxLat] bounding box
 */
export function isInsideBoundingBox(
  coords: { lat: number; lng: number },
  bbox: [number, number, number, number]
): boolean {
  const [minLng, minLat, maxLng, maxLat] = bbox;
  return (
    coords.lng >= minLng &&
    coords.lng <= maxLng &&
    coords.lat >= minLat &&
    coords.lat <= maxLat
  );
}

export class LocationService {
  private static apiBaseUrl: string = DEFAULT_API_HOST;

  public static setApiBaseUrl(url: string): void {
    this.apiBaseUrl = url;
  }

  public static getApiBaseUrl(): string {
    return this.apiBaseUrl;
  }

  /**
   * Requests device foreground location permissions
   */
  public static async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.warn('[LocationService] Permission request failed:', error);
      return false;
    }
  }

  /**
   * Retrieves actual current GPS location from device
   */
  public static async getCurrentDeviceLocation(): Promise<{
    lat: number;
    lng: number;
  } | null> {
    try {
      const granted = await this.requestPermissions();
      if (!granted) {
        console.warn('[LocationService] Location permission denied, using fallback.');
        return null;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
    } catch (error) {
      console.error('[LocationService] Error fetching current position:', error);
      return null;
    }
  }

  /**
   * Checks whether the user has moved > 2km or exited the current region bounding box
   */
  public static async shouldTriggerSync(coords: {
    lat: number;
    lng: number;
  }): Promise<boolean> {
    const lastSynced = await StorageService.getLastSyncedLocation();
    if (!lastSynced) return true;

    // 1. Distance delta check (> 2km)
    const distanceMeters = calculateHaversineDistance(coords, {
      lat: lastSynced.lat,
      lng: lastSynced.lng,
    });

    if (distanceMeters >= DISTANCE_THRESHOLD_METERS) {
      return true;
    }

    // 2. Bounding box transition check
    const activeRegion = await StorageService.getActiveRegion();
    if (activeRegion && Array.isArray(activeRegion.boundingBox)) {
      const bbox = activeRegion.boundingBox as [number, number, number, number];
      if (!isInsideBoundingBox(coords, bbox)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Fetches the location-triggered feed from Local Connect backend API
   */
  public static async fetchFeedFromApi(
    coords: CoordinatesInput
  ): Promise<AuthenticityFeedResponse> {
    const url = `${this.apiBaseUrl}/api/v1/feed?lat=${coords.latitude}&lng=${coords.longitude}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API responded with HTTP status ${response.status}`);
      }

      const json = await response.json();
      if (!json.success || !json.data) {
        throw new Error(json.error?.message || 'Invalid feed response structure');
      }

      return json.data as AuthenticityFeedResponse;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * Synchronizes location feed with server, updating offline storage.
   * Forces sync if force=true (e.g. manual refresh or mock coordinate change).
   */
  public static async syncLocation(
    coords: { lat: number; lng: number },
    force: boolean = false
  ): Promise<{
    feed: AuthenticityFeedResponse | null;
    isNewRegion: boolean;
    isOffline: boolean;
  }> {
    const needsSync = force || (await this.shouldTriggerSync(coords));

    if (!needsSync) {
      const activeRegion = await StorageService.getActiveRegion();
      const recs = await StorageService.getCachedRecommendations();
      const phrases = await StorageService.getCachedLanguagePhrases();
      const contacts = await StorageService.getCachedEmergencyContacts();

      if (activeRegion) {
        return {
          feed: {
            region: activeRegion,
            recommendations: recs,
            microPhrases: phrases,
            emergencyContacts: contacts,
            matchedLocation: { latitude: coords.lat, longitude: coords.lng },
          },
          isNewRegion: false,
          isOffline: false,
        };
      }
    }

    try {
      const feed = await this.fetchFeedFromApi({
        latitude: coords.lat,
        longitude: coords.lng,
      });

      const { isNewRegion } = await StorageService.saveFeedData(feed);
      return { feed, isNewRegion, isOffline: false };
    } catch (apiError) {
      console.warn(
        '[LocationService] Remote sync failed, falling back to cached offline data:',
        apiError
      );

      // Offline fallback: load from persistent storage
      const activeRegion = await StorageService.getActiveRegion();
      const recs = await StorageService.getCachedRecommendations();
      const phrases = await StorageService.getCachedLanguagePhrases();
      const contacts = await StorageService.getCachedEmergencyContacts();

      if (activeRegion) {
        return {
          feed: {
            region: activeRegion,
            recommendations: recs,
            microPhrases: phrases,
            emergencyContacts: contacts,
            matchedLocation: { latitude: coords.lat, longitude: coords.lng },
          },
          isNewRegion: false,
          isOffline: true,
        };
      }

      return { feed: null, isNewRegion: false, isOffline: true };
    }
  }
}
