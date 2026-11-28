import type {
  EmergencyContact,
  GeoBoundingBox,
  GeoPolygon,
  LanguagePhrase,
  Recommendation,
  Region,
} from '@local-connect/types';

export const NORTH_GOA_REGION_ID = '3fa85f64-5717-4562-b3fc-2c963f66afa6';

export const northGoaBoundary: GeoPolygon = {
  type: 'Polygon',
  coordinates: [
    [
      [73.68, 15.42],
      [73.98, 15.42],
      [74.12, 15.65],
      [73.85, 15.82],
      [73.69, 15.75],
      [73.68, 15.42],
    ],
  ],
};

export const northGoaBoundingBox: GeoBoundingBox = [73.68, 15.42, 74.12, 15.82];

export const northGoaRegion: Omit<Region, 'createdAt' | 'updatedAt'> = {
  id: NORTH_GOA_REGION_ID,
  name: 'North Goa',
  state: 'Goa',
  primaryLanguageCode: 'kok',
  boundary: northGoaBoundary,
  boundingBox: northGoaBoundingBox,
};

export const northGoaRecommendations: Omit<
  Recommendation,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'a1010001-0000-0000-0000-000000000001',
    regionId: NORTH_GOA_REGION_ID,
    title: 'Vinayak Family Restaurant',
    category: 'FOOD',
    description:
      'Revered local institution overlooking green paddy fields in Assagao. Renowned for its daily fresh catch Goan fish thali, rawa-fried modso (lemon fish), and home-style crab xacuti without commercial tourist markup.',
    coordinates: {
      type: 'Point',
      coordinates: [73.7745, 15.5921],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'House No 252, Main Road, Assagao, Bardez, Goa 403507',
    metadata: {
      openingHours: {
        open: '12:30 PM',
        close: '10:30 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      pricing: { range: '₹₹', averagePerPerson: 350, currency: 'INR' },
      tips: [
        'Arrive by 12:45 PM for lunch to get the freshest Surmai and Kingfish cuts.',
        'Pair your thali with an authentic local glass of Sol Kadi.',
      ],
      bestTimeToVisit: 'Lunch (1:00 PM - 3:00 PM)',
      dietaryTags: ['Non-Veg', 'Seafood', 'Authentic Goan Saraswat'],
      authenticHighlights: [
        'Daily catch directly sourced from Chapora jetty',
        'Family-run Goan recipe since 1995',
      ],
    },
  },
  {
    id: 'a1010001-0000-0000-0000-000000000002',
    regionId: NORTH_GOA_REGION_ID,
    title: 'Savoi 200-Year-Old Organic Spice Heritage',
    category: 'CRAFT',
    description:
      'A 200-year-old inter-cropped organic spice plantation spread over 40 hectares. Experience cinnamon, peri-peri chili, vanilla, and nutmeg farming followed by a traditional Saraswat Hindu Goan lunch served on banana leaves in clay ware.',
    coordinates: {
      type: 'Point',
      coordinates: [74.0289, 15.4746],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Savoi-Verem, Ponda Taluka (North Goa Foothills), Goa 403401',
    metadata: {
      openingHours: {
        open: '09:00 AM',
        close: '05:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      pricing: { range: '₹₹', averagePerPerson: 600, currency: 'INR' },
      tips: [
        'Book the guided botanical walk led by senior resident naturalists.',
        'Taste the wild urrak/feni distillation showcase during harvest season.',
      ],
      bestTimeToVisit: 'Morning 10:00 AM',
      dietaryTags: ['Vegetarian Friendly', 'Organic Farm Lunch'],
      authenticHighlights: [
        'Preserved organic heritage species',
        'Saraswat wood-fire cuisine',
      ],
    },
  },
  {
    id: 'a1010001-0000-0000-0000-000000000003',
    regionId: NORTH_GOA_REGION_ID,
    title: 'Divar Island & Church of Our Lady of Compassion',
    category: 'HISTORY',
    description:
      'Serene riverine island accessed only by traditional Mandovi river roll-on roll-off ferries. Stroll past centuries-old Portuguese villas, pristine wetlands, and the hilltop Church of Our Lady of Compassion with panoramic view of Old Goa.',
    coordinates: {
      type: 'Point',
      coordinates: [73.9056, 15.5183],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Piedade, Divar Island, Tiswadi, Goa 403403',
    metadata: {
      openingHours: {
        open: '06:00 AM',
        close: '07:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      pricing: { range: '₹', averagePerPerson: 50, currency: 'INR' },
      tips: [
        'Take the free government ferry from Ribandar or Viceroy Arch jetty.',
        'Cycle through Piedade and Malar villages for zero commercial tourist traffic.',
      ],
      bestTimeToVisit: 'Late afternoon (4:00 PM - 6:30 PM)',
      dietaryTags: ['Scenic', 'Cultural Walk'],
      authenticHighlights: [
        'Only accessible via river ferry',
        'Untouched 18th-century Goan-Portuguese village',
      ],
    },
  },
  {
    id: 'a1010001-0000-0000-0000-000000000004',
    regionId: NORTH_GOA_REGION_ID,
    title: 'Aparanta Potters Guild of Bicholim',
    category: 'CRAFT',
    description:
      'Generational rural pottery cluster molding Goa red river clay into traditional cooking vessels (kundlos), earthen water coolers, and handcrafted festive lamps without industrial glazing.',
    coordinates: {
      type: 'Point',
      coordinates: [73.9575, 15.5925],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Gaonkarwada, Bicholim, North Goa 403504',
    metadata: {
      openingHours: {
        open: '09:30 AM',
        close: '06:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
      pricing: { range: '₹', averagePerPerson: 250, currency: 'INR' },
      tips: [
        'Support village women artisans directly by purchasing unglazed clay culinary pots.',
        'Observe traditional manual wheel throwing during morning hours.',
      ],
      bestTimeToVisit: '10:00 AM - 1:00 PM',
      dietaryTags: ['Handicrafts', 'Fair Trade'],
      authenticHighlights: [
        'Direct artisan community pricing without middlemen',
        'Pure eco-friendly clay crafts',
      ],
    },
  },
  {
    id: 'a1010001-0000-0000-0000-000000000005',
    regionId: NORTH_GOA_REGION_ID,
    title: 'Reis Magos Cultural Fort & Mario Miranda Archives',
    category: 'HISTORY',
    description:
      'Built in 1551 on the northern bank of Mandovi river, this restored laterite fort stands peaceful, clean, and uncrowded compared to commercial Aguada. Houses permanent archives of renowned Goan cartoonist Mario de Miranda.',
    coordinates: {
      type: 'Point',
      coordinates: [73.8078, 15.4981],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Verem, Reis Magos, Bardez, Goa 403114',
    metadata: {
      openingHours: {
        open: '09:30 AM',
        close: '05:30 PM',
        days: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      pricing: { range: '₹', averagePerPerson: 50, currency: 'INR' },
      tips: [
        'Closed on Mondays.',
        'Breathtaking 270-degree sunset view of the river mouth without touts or beach clubs.',
      ],
      bestTimeToVisit: '4:00 PM - 5:30 PM',
      dietaryTags: ['Heritage', 'Museum'],
      authenticHighlights: [
        'Restored under INTACH & Helen Hamlyn Trust',
        'Permanent Mario Miranda gallery',
      ],
    },
  },
  {
    id: 'a1010001-0000-0000-0000-000000000006',
    regionId: NORTH_GOA_REGION_ID,
    title: 'Goenkar Kokum & Cashew Indigenous Cooperative',
    category: 'NGO',
    description:
      'Community empowerment initiative supporting rural cashew and kokum collectors in foothills of the Western Ghats. Offers raw wild kokum rinds, cold-pressed kokum butter, and unprocessed cashew nectar.',
    coordinates: {
      type: 'Point',
      coordinates: [73.9189, 15.5684],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Sanquelim-Valpoi Road, North Goa 403505',
    metadata: {
      openingHours: {
        open: '10:00 AM',
        close: '06:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
      pricing: { range: '₹₹', averagePerPerson: 300, currency: 'INR' },
      tips: [
        'Get culinary kokum sol (unadulterated dark extract) for making authentic Goan fish curries at home.',
      ],
      bestTimeToVisit: '11:00 AM - 4:00 PM',
      dietaryTags: ['Fair Trade NGO', 'Wild Foraged'],
      authenticHighlights: [
        '100% of proceeds go to tribal women collectors',
        'GI-tagged local cultivars',
      ],
    },
  },
];

export const northGoaPhrases: Omit<
  LanguagePhrase,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'b1010001-0000-0000-0000-000000000001',
    regionId: NORTH_GOA_REGION_ID,
    languageName: 'Konkani',
    phraseEnglish: 'Thank you / God bless you',
    phraseLocalScript: 'देव बरें करूं',
    phoneticTranscription: 'Dev bo-rem ko-rum',
    category: 'GRATITUDE',
    audioUrl: 'https://cdn.localconnect.in/audio/konkani/dev-borem-korum.mp3',
  },
  {
    id: 'b1010001-0000-0000-0000-000000000002',
    regionId: NORTH_GOA_REGION_ID,
    languageName: 'Konkani',
    phraseEnglish: 'How are you? / Everything good?',
    phraseLocalScript: 'कशे आसा? / सगळें बरें आसा?',
    phoneticTranscription: 'Ka-she aa-sa? / Sog-lem bo-rem aa-sa?',
    category: 'GREETING',
    audioUrl: 'https://cdn.localconnect.in/audio/konkani/kashe-aasa.mp3',
  },
  {
    id: 'b1010001-0000-0000-0000-000000000003',
    regionId: NORTH_GOA_REGION_ID,
    languageName: 'Konkani',
    phraseEnglish: 'How much does this cost?',
    phraseLocalScript: 'हाचे मोल कितलें?',
    phoneticTranscription: 'Haa-che mol kit-lem?',
    category: 'COMMERCE',
    audioUrl: 'https://cdn.localconnect.in/audio/konkani/hache-mol-kitlem.mp3',
  },
  {
    id: 'b1010001-0000-0000-0000-000000000004',
    regionId: NORTH_GOA_REGION_ID,
    languageName: 'Konkani',
    phraseEnglish: 'I would like one authentic Goan fish thali',
    phraseLocalScript: 'म्हाका एक अस्सल गोवन थाळी जाय',
    phoneticTranscription: 'Mhaa-ka ek os-sol Go-an thaa-li zai',
    category: 'COMMERCE',
    audioUrl: 'https://cdn.localconnect.in/audio/konkani/goan-thali-zai.mp3',
  },
  {
    id: 'b1010001-0000-0000-0000-000000000005',
    regionId: NORTH_GOA_REGION_ID,
    languageName: 'Konkani',
    phraseEnglish: 'Please help me / Where is the hospital?',
    phraseLocalScript: 'म्हाका उपकार करून मदत करात / हॉस्पीटल खंय आसा?',
    phoneticTranscription:
      'Mhaa-ka up-kaar ko-run mo-dot ko-raat / Hos-pi-tal khoy aa-sa?',
    category: 'ASSISTANCE',
    audioUrl: 'https://cdn.localconnect.in/audio/konkani/mhaka-modot-zai.mp3',
  },
];

export const northGoaEmergencyContacts: Omit<
  EmergencyContact,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'c1010001-0000-0000-0000-000000000001',
    regionId: NORTH_GOA_REGION_ID,
    entityName: 'Goa Tourist Police Assistance Centre',
    category: 'TOURIST_HELPLINE',
    phoneNumber: '+91-832-2428970',
    alternateNumber: '1364',
    address: 'Police Station & Tourist Assistance Desk, North Goa Headquarters, Panaji',
    coordinates: {
      type: 'Point',
      coordinates: [73.8278, 15.4989],
    },
    isTollFree: false,
  },
  {
    id: 'c1010001-0000-0000-0000-000000000002',
    regionId: NORTH_GOA_REGION_ID,
    entityName: 'North Goa District Hospital Mapusa',
    category: 'HOSPITAL',
    phoneNumber: '+91-832-2257211',
    alternateNumber: '+91-832-2257212',
    address: 'Peddem Sports Complex Road, Mapusa, North Goa 403507',
    coordinates: {
      type: 'Point',
      coordinates: [73.8189, 15.6023],
    },
    isTollFree: false,
  },
  {
    id: 'c1010001-0000-0000-0000-000000000003',
    regionId: NORTH_GOA_REGION_ID,
    entityName: 'Goa Integrated Police Emergency Response',
    category: 'POLICE',
    phoneNumber: '112',
    alternateNumber: '100',
    address: 'Police Control Room, Altinho, Panaji, Goa 403001',
    coordinates: {
      type: 'Point',
      coordinates: [73.8267, 15.4912],
    },
    isTollFree: true,
  },
  {
    id: 'c1010001-0000-0000-0000-000000000004',
    regionId: NORTH_GOA_REGION_ID,
    entityName: 'Goa Women Safety Helpline',
    category: 'WOMEN_SAFETY',
    phoneNumber: '1091',
    alternateNumber: '+91-7875756177',
    address: 'Women Police Station, Ribandar, Tiswadi, Goa 403006',
    coordinates: {
      type: 'Point',
      coordinates: [73.8612, 15.5024],
    },
    isTollFree: true,
  },
  {
    id: 'c1010001-0000-0000-0000-000000000005',
    regionId: NORTH_GOA_REGION_ID,
    entityName: 'Goa Emergency Ambulance Service (GVK EMRI)',
    category: 'AMBULANCE',
    phoneNumber: '108',
    alternateNumber: null,
    address: 'Central Emergency Dispatch Unit, Bambolim, North Goa 403202',
    coordinates: {
      type: 'Point',
      coordinates: [73.855, 15.461],
    },
    isTollFree: true,
  },
];

