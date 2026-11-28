import type { AuthenticityFeedResponse, CoordinatesInput } from '@local-connect/types';
export declare class FeedService {
    /**
     * Fetches the location-triggered feed using PostGIS when DB is connected,
     * with automatic seamless fallback to in-memory spatial datasets.
     */
    static getFeedForCoordinates(coords: CoordinatesInput): Promise<AuthenticityFeedResponse>;
    /**
     * Deterministic in-memory spatial resolution (Ray-casting + Haversine distance)
     */
    static getInMemoryFeed(coords: CoordinatesInput): AuthenticityFeedResponse;
}
//# sourceMappingURL=feed-service.d.ts.map