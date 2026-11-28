import { CoordinatesInput } from './geo.js';
import { EmergencyContact, LanguagePhrase, Recommendation, Region } from './models.js';
export interface LocationTriggerQuery extends CoordinatesInput {
    radiusMeters?: number;
}
export interface AuthenticityFeedResponse {
    region: Region;
    recommendations: Recommendation[];
    microPhrases: LanguagePhrase[];
    emergencyContacts: EmergencyContact[];
    matchedLocation: CoordinatesInput;
}
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: unknown;
    };
    timestamp: string;
}
//# sourceMappingURL=api.d.ts.map