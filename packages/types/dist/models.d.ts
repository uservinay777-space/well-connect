import { GeoBoundingBox, GeoMultiPolygon, GeoPoint, GeoPolygon } from './geo.js';
export type RecommendationCategory = 'FOOD' | 'CRAFT' | 'HISTORY' | 'DISCOUNT' | 'NGO';
export type VerificationStatus = 'VERIFIED' | 'COMMUNITY';
export type PhraseCategory = 'GREETING' | 'GRATITUDE' | 'COMMERCE' | 'ASSISTANCE';
export type EmergencyContactCategory = 'POLICE' | 'HOSPITAL' | 'AMBULANCE' | 'TOURIST_HELPLINE' | 'WOMEN_SAFETY';
export interface RecommendationMetadata {
    openingHours?: {
        open: string;
        close: string;
        days: string[];
    };
    pricing?: {
        range: '₹' | '₹₹' | '₹₹₹' | '₹₹₹₹';
        averagePerPerson?: number;
        currency?: string;
    };
    tips?: string[];
    bestTimeToVisit?: string;
    dietaryTags?: string[];
    authenticHighlights?: string[];
    customNotes?: string;
}
export interface Region {
    id: string;
    name: string;
    state: string;
    primaryLanguageCode: string;
    boundary: GeoPolygon | GeoMultiPolygon;
    boundingBox: GeoPolygon | GeoBoundingBox;
    createdAt: string | Date;
    updatedAt: string | Date;
}
export interface Recommendation {
    id: string;
    regionId: string;
    title: string;
    category: RecommendationCategory;
    description: string;
    coordinates: GeoPoint;
    isTouristTrap: boolean;
    verificationStatus: VerificationStatus;
    address: string;
    metadata: RecommendationMetadata;
    createdAt: string | Date;
    updatedAt: string | Date;
}
export interface LanguagePhrase {
    id: string;
    regionId: string;
    languageName: string;
    phraseEnglish: string;
    phraseLocalScript: string;
    phoneticTranscription: string;
    category: PhraseCategory;
    audioUrl?: string | null;
    createdAt: string | Date;
    updatedAt: string | Date;
}
export interface EmergencyContact {
    id: string;
    regionId: string;
    entityName: string;
    category: EmergencyContactCategory;
    phoneNumber: string;
    alternateNumber?: string | null;
    address: string;
    coordinates: GeoPoint;
    isTollFree: boolean;
    createdAt: string | Date;
    updatedAt: string | Date;
}
//# sourceMappingURL=models.d.ts.map