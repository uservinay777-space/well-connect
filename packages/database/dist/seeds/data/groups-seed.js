import { NORTH_GOA_REGION_ID } from './north-goa.js';
import { MANALI_REGION_ID } from './manali.js';
export const seedPartnerHotels = [
    {
        id: 'h1000000-0000-0000-0000-000000000001',
        regionId: NORTH_GOA_REGION_ID,
        name: 'Assagao Heritage Villa & Spa',
        description: 'Restored 18th-century Portuguese estate featuring lush gardens, courtyard dining, and organic spice infusions.',
        address: 'Badem Junction, Assagao, Goa 403507',
        tier: 'HERITAGE',
        baseRackRate: 6500, // ₹6,500/night standard
        groupDiscountRate: 4550, // ₹4,550/night for 8+ members (30% off!)
        commissionPercentage: 10.0,
        contactEmail: 'bookings@assagaoheritage.example.com',
        images: [
            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600',
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
        ],
        coordinates: [73.778, 15.594],
    },
    {
        id: 'h1000000-0000-0000-0000-000000000002',
        regionId: NORTH_GOA_REGION_ID,
        name: 'Reis Magos Riverside Boutique Resort',
        description: 'Quiet riverside boutique retreat with unhindered views of Mandovi river sunset, away from crowded tourist belts.',
        address: 'Verem, Reis Magos, Goa 403114',
        tier: 'BOUTIQUE',
        baseRackRate: 8000,
        groupDiscountRate: 5600, // 30% off
        commissionPercentage: 12.0,
        contactEmail: 'stay@reismagosboutique.example.com',
        images: [
            'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600',
        ],
        coordinates: [73.805, 15.498],
    },
    {
        id: 'h1000000-0000-0000-0000-000000000003',
        regionId: MANALI_REGION_ID,
        name: 'Old Manali Cedar Wood Retreat',
        description: 'Handcrafted deodar wood chalet offering panoramic snow-capped Dhauladhar views, fireplace lounge, and apple orchards.',
        address: 'Club House Road, Old Manali, HP 175131',
        tier: 'BOUTIQUE',
        baseRackRate: 5200,
        groupDiscountRate: 3900, // 25% off for groups
        commissionPercentage: 10.0,
        contactEmail: 'manager@cedarwoodmanali.example.com',
        images: [
            'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
            'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600',
        ],
        coordinates: [77.182, 32.253],
    },
    {
        id: 'h1000000-0000-0000-0000-000000000004',
        regionId: MANALI_REGION_ID,
        name: 'Vashisht Apple Orchard Homestay',
        description: 'Family-run stone-and-timber Himachali homestay with traditional earthen kitchen, hot sulfur bath access, and orchard walks.',
        address: 'Upper Vashisht Springs, Manali, HP 175103',
        tier: 'HOMESTAY',
        baseRackRate: 3800,
        groupDiscountRate: 2660, // 30% off
        commissionPercentage: 8.0,
        contactEmail: 'orchard@vashisht.example.com',
        images: [
            'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=600',
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600',
        ],
        coordinates: [77.198, 32.263],
    },
];
export const seedGroupTrips = [
    {
        id: 'gt100001-0000-0000-0000-000000000001',
        creatorId: 'u1000000-0000-0000-0000-000000000001', // Aarav Sharma
        destinationRegionId: NORTH_GOA_REGION_ID,
        title: 'Goa Heritage Trail & Thali Crawl',
        description: 'Pool together to explore non-commercial heritage spots, Portuguese spice villas, and authentic local fish thalis. 1 more traveler unlocks 30% hotel savings!',
        targetMonth: '2026-12-01T00:00:00.000Z',
        targetGroupSize: 10,
        minQuorum: 8,
        currentMemberCount: 7, // 7 of 8: 1 more to reach quorum!
        status: 'PROPOSING',
        selectedHotelId: null,
    },
    {
        id: 'gt100001-0000-0000-0000-000000000002',
        creatorId: 'u1000000-0000-0000-0000-000000000003', // Rohan Mehta
        destinationRegionId: MANALI_REGION_ID,
        title: 'Winter Snow Trek & Cafe Workation',
        description: 'Quorum reached! We unlocked 25% negotiated discount at Old Manali Cedar Retreat with fireplace lounge and high-speed fiber.',
        targetMonth: '2026-12-01T00:00:00.000Z',
        targetGroupSize: 10,
        minQuorum: 8,
        currentMemberCount: 8, // Quorum reached!
        status: 'QUORUM_REACHED',
        selectedHotelId: 'h1000000-0000-0000-0000-000000000003',
    },
];
export const seedGroupMemberships = [
    // Trip 1 (Goa, 7 members)
    {
        id: 'gm100001-0000-0000-0000-000000000001',
        groupTripId: 'gt100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000001', // Aarav (creator)
        commitmentStatus: 'JOINED',
        depositAmountInr: 1000,
        joinedAt: '2026-11-01T10:00:00.000Z',
    },
    {
        id: 'gm100001-0000-0000-0000-000000000002',
        groupTripId: 'gt100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000002', // Ananya
        commitmentStatus: 'JOINED',
        depositAmountInr: 1000,
        joinedAt: '2026-11-02T11:00:00.000Z',
    },
    {
        id: 'gm100001-0000-0000-0000-000000000003',
        groupTripId: 'gt100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000005', // Vikram
        commitmentStatus: 'JOINED',
        depositAmountInr: 1000,
        joinedAt: '2026-11-03T12:00:00.000Z',
    },
    {
        id: 'gm100001-0000-0000-0000-000000000004',
        groupTripId: 'gt100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000006', // Shreya
        commitmentStatus: 'JOINED',
        depositAmountInr: 1000,
        joinedAt: '2026-11-04T13:00:00.000Z',
    },
    // Additional mock traveler memberships to reach 7
    {
        id: 'gm100001-0000-0000-0000-000000000005',
        groupTripId: 'gt100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000004', // Priya
        commitmentStatus: 'JOINED',
        depositAmountInr: 1000,
        joinedAt: '2026-11-05T14:00:00.000Z',
    },
    {
        id: 'gm100001-0000-0000-0000-000000000006',
        groupTripId: 'gt100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000007', // Kabir
        commitmentStatus: 'JOINED',
        depositAmountInr: 1000,
        joinedAt: '2026-11-06T15:00:00.000Z',
    },
    {
        id: 'gm100001-0000-0000-0000-000000000007',
        groupTripId: 'gt100001-0000-0000-0000-000000000001',
        userId: 'u1000000-0000-0000-0000-000000000003', // Rohan
        commitmentStatus: 'JOINED',
        depositAmountInr: 1000,
        joinedAt: '2026-11-07T16:00:00.000Z',
    },
    // Trip 2 (Manali, 8 members, QUORUM_REACHED)
    {
        id: 'gm100002-0000-0000-0000-000000000001',
        groupTripId: 'gt100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000003', // Rohan (creator)
        commitmentStatus: 'DEPOSIT_COMMITTED',
        depositAmountInr: 2500,
        joinedAt: '2026-11-01T09:00:00.000Z',
    },
    {
        id: 'gm100002-0000-0000-0000-000000000002',
        groupTripId: 'gt100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000004', // Priya
        commitmentStatus: 'DEPOSIT_COMMITTED',
        depositAmountInr: 2500,
        joinedAt: '2026-11-02T10:00:00.000Z',
    },
    {
        id: 'gm100002-0000-0000-0000-000000000003',
        groupTripId: 'gt100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000007', // Kabir
        commitmentStatus: 'DEPOSIT_COMMITTED',
        depositAmountInr: 2500,
        joinedAt: '2026-11-03T11:00:00.000Z',
    },
    {
        id: 'gm100002-0000-0000-0000-000000000004',
        groupTripId: 'gt100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000002', // Ananya
        commitmentStatus: 'DEPOSIT_COMMITTED',
        depositAmountInr: 2500,
        joinedAt: '2026-11-04T12:00:00.000Z',
    },
    {
        id: 'gm100002-0000-0000-0000-000000000005',
        groupTripId: 'gt100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000005', // Vikram
        commitmentStatus: 'DEPOSIT_COMMITTED',
        depositAmountInr: 2500,
        joinedAt: '2026-11-05T13:00:00.000Z',
    },
    {
        id: 'gm100002-0000-0000-0000-000000000006',
        groupTripId: 'gt100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000006', // Shreya
        commitmentStatus: 'DEPOSIT_COMMITTED',
        depositAmountInr: 2500,
        joinedAt: '2026-11-06T14:00:00.000Z',
    },
    {
        id: 'gm100002-0000-0000-0000-000000000007',
        groupTripId: 'gt100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000001', // Aarav
        commitmentStatus: 'DEPOSIT_COMMITTED',
        depositAmountInr: 2500,
        joinedAt: '2026-11-07T15:00:00.000Z',
    },
    {
        id: 'gm100002-0000-0000-0000-000000000008',
        groupTripId: 'gt100001-0000-0000-0000-000000000002',
        userId: 'u1000000-0000-0000-0000-000000000008', // 8th traveler
        commitmentStatus: 'DEPOSIT_COMMITTED',
        depositAmountInr: 2500,
        joinedAt: '2026-11-08T16:00:00.000Z',
    },
];
//# sourceMappingURL=groups-seed.js.map