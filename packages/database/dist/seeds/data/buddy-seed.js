import { NORTH_GOA_REGION_ID } from './north-goa.js';
import { MANALI_REGION_ID } from './manali.js';
export const seedUsers = [
    {
        id: 'u1000000-0000-0000-0000-000000000001',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@example.com',
        phone: '+91-9820011223',
        bio: 'Landscape photographer & trekker looking for travel companions.',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
        verificationLevel: 'SELFIE_VERIFIED',
        selfieVerificationStatus: 'APPROVED',
        isIdVerified: true,
        idVerificationToken: 'tok_verified_aarav_998127',
    },
    {
        id: 'u1000000-0000-0000-0000-000000000002',
        name: 'Ananya Deshmukh',
        email: 'ananya.deshmukh@example.com',
        phone: '+91-9820099887',
        bio: 'Remote software engineer exploring local Goan cuisine & heritage trails.',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9',
        verificationLevel: 'GOVT_ID_VERIFIED',
        selfieVerificationStatus: 'APPROVED',
        isIdVerified: true,
        idVerificationToken: 'tok_verified_ananya_334211',
    },
    {
        id: 'u1000000-0000-0000-0000-000000000003',
        name: 'Rohan Mehta',
        email: 'rohan.mehta@example.com',
        phone: '+91-9876543210',
        bio: 'Snow lover planning winter photography in Old Manali.',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
        verificationLevel: 'SELFIE_VERIFIED',
        selfieVerificationStatus: 'APPROVED',
        isIdVerified: true,
        idVerificationToken: 'tok_verified_rohan_445566',
    },
    {
        id: 'u1000000-0000-0000-0000-000000000004',
        name: 'Priya Nair',
        email: 'priya.nair@example.com',
        phone: '+91-9811122233',
        bio: 'Himalayan hiker & organic cafe enthusiast.',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330',
        verificationLevel: 'GOVT_ID_VERIFIED',
        selfieVerificationStatus: 'APPROVED',
        isIdVerified: true,
        idVerificationToken: 'tok_verified_priya_778899',
    },
    {
        id: 'u1000000-0000-0000-0000-000000000005',
        name: 'Vikram Rathore',
        email: 'vikram.rathore@example.com',
        phone: '+91-9922334455',
        bio: 'Currently around Assagao exploring local fish thalis and pottery guilds!',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',
        verificationLevel: 'GOVT_ID_VERIFIED',
        selfieVerificationStatus: 'APPROVED',
        isIdVerified: true,
        idVerificationToken: 'tok_verified_vikram_112233',
    },
    {
        id: 'u1000000-0000-0000-0000-000000000006',
        name: 'Shreya Sen',
        email: 'shreya.sen@example.com',
        phone: '+91-9988776655',
        bio: 'At Reis Magos fort enjoying the river sunset without commercial crowds.',
        avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80',
        verificationLevel: 'SELFIE_VERIFIED',
        selfieVerificationStatus: 'APPROVED',
        isIdVerified: true,
        idVerificationToken: 'tok_verified_shreya_443322',
    },
    {
        id: 'u1000000-0000-0000-0000-000000000007',
        name: 'Kabir Joshi',
        email: 'kabir.joshi@example.com',
        phone: '+91-9123456789',
        bio: 'Near Vashisht temple enjoying hot siddu with desi ghee.',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
        verificationLevel: 'GOVT_ID_VERIFIED',
        selfieVerificationStatus: 'APPROVED',
        isIdVerified: true,
        idVerificationToken: 'tok_verified_kabir_556677',
    },
];
export const seedTripPlans = [
    {
        id: 'tp100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000001', // Aarav
        destinationRegionId: NORTH_GOA_REGION_ID,
        travelStartMonth: '2026-12-01T00:00:00.000Z',
        travelEndMonth: '2026-12-31T23:59:59.000Z',
        travelStyle: 'BACKPACKER',
        status: 'PLANNING',
    },
    {
        id: 'tp100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000002', // Ananya
        destinationRegionId: NORTH_GOA_REGION_ID,
        travelStartMonth: '2026-12-15T00:00:00.000Z',
        travelEndMonth: '2027-01-10T23:59:59.000Z',
        travelStyle: 'WORKATION',
        status: 'CONFIRMED',
    },
    {
        id: 'tp100001-0000-0000-0000-000000000003',
        userId: 'u1000000-0000-0000-0000-000000000003', // Rohan
        destinationRegionId: MANALI_REGION_ID,
        travelStartMonth: '2027-01-05T00:00:00.000Z',
        travelEndMonth: '2027-01-25T23:59:59.000Z',
        travelStyle: 'LEISURE',
        status: 'PLANNING',
    },
    {
        id: 'tp100001-0000-0000-0000-000000000004',
        userId: 'u1000000-0000-0000-0000-000000000004', // Priya
        destinationRegionId: MANALI_REGION_ID,
        travelStartMonth: '2027-01-10T00:00:00.000Z',
        travelEndMonth: '2027-01-30T23:59:59.000Z',
        travelStyle: 'BUDGET',
        status: 'CONFIRMED',
    },
];
export const seedLivePresences = [
    {
        id: 'lp100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000005', // Vikram (Assagao)
        regionId: NORTH_GOA_REGION_ID,
        coordinates: [73.7745, 15.5921], // [lng, lat]
        isDiscoverable: true,
        lastPingAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
    },
    {
        id: 'lp100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000006', // Shreya (Reis Magos)
        regionId: NORTH_GOA_REGION_ID,
        coordinates: [73.8078, 15.4981], // ~11km away, in same region
        isDiscoverable: true,
        lastPingAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
    },
    {
        id: 'lp100001-0000-0000-0000-000000000003',
        userId: 'u1000000-0000-0000-0000-000000000007', // Kabir (Vashisht, Manali)
        regionId: MANALI_REGION_ID,
        coordinates: [77.1904, 32.2612],
        isDiscoverable: true,
        lastPingAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
    },
];
export const seedBuddyMatches = [
    {
        id: 'bm100001-0000-0000-0000-000000000001',
        userAId: 'u1000000-0000-0000-0000-000000000001',
        userBId: 'u1000000-0000-0000-0000-000000000002',
        matchType: 'PRE_VISIT',
        status: 'MUTUAL_OPT_IN',
    },
];
//# sourceMappingURL=buddy-seed.js.map