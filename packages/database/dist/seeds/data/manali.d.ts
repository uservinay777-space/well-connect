import type { EmergencyContact, GeoBoundingBox, GeoPolygon, LanguagePhrase, Recommendation, Region } from '@local-connect/types';
export declare const MANALI_REGION_ID = "b61d4b68-0775-478a-a43f-9ebbebf6b621";
export declare const manaliBoundary: GeoPolygon;
export declare const manaliBoundingBox: GeoBoundingBox;
export declare const manaliRegion: Omit<Region, 'createdAt' | 'updatedAt'>;
export declare const manaliRecommendations: Omit<Recommendation, 'createdAt' | 'updatedAt'>[];
export declare const manaliPhrases: Omit<LanguagePhrase, 'createdAt' | 'updatedAt'>[];
export declare const manaliEmergencyContacts: Omit<EmergencyContact, 'createdAt' | 'updatedAt'>[];
//# sourceMappingURL=manali.d.ts.map