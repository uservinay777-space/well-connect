import type {
  EmergencyContact,
  GeoBoundingBox,
  GeoPolygon,
  LanguagePhrase,
  Recommendation,
  Region,
} from '@local-connect/types';

export const MANALI_REGION_ID = 'b61d4b68-0775-478a-a43f-9ebbebf6b621';

export const manaliBoundary: GeoPolygon = {
  type: 'Polygon',
  coordinates: [
    [
      [77.1, 32.18],
      [77.26, 32.18],
      [77.26, 32.35],
      [77.1, 32.35],
      [77.1, 32.18],
    ],
  ],
};

export const manaliBoundingBox: GeoBoundingBox = [77.1, 32.18, 77.26, 32.35];

export const manaliRegion: Omit<Region, 'createdAt' | 'updatedAt'> = {
  id: MANALI_REGION_ID,
  name: 'Manali',
  state: 'Himachal Pradesh',
  primaryLanguageCode: 'hi',
  boundary: manaliBoundary,
  boundingBox: manaliBoundingBox,
};

export const manaliRecommendations: Omit<
  Recommendation,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'a2020002-0000-0000-0000-000000000001',
    regionId: MANALI_REGION_ID,
    title: 'Old Manali Kath-Kuni Architectural Trail',
    category: 'HISTORY',
    description:
      'Wander through ancient apple orchards and vernacular multi-story homes built using Kath-Kuni (interlocking cedar deodar timber and un-mortared stone), designed centuries ago to withstand Himalayan seismic tremors.',
    coordinates: {
      type: 'Point',
      coordinates: [77.1723, 32.2568],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Old Manali Village, Above Manalsu River, Manali, HP 175131',
    metadata: {
      openingHours: {
        open: '07:00 AM',
        close: '07:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      pricing: { range: '₹', averagePerPerson: 0, currency: 'INR' },
      tips: [
        'Please do not touch sacred timber carvings on village temples (devta protocol).',
        'Morning walk before 9:00 AM is tranquil and offers crisp snow peak views.',
      ],
      bestTimeToVisit: 'Early morning (7:30 AM - 10:00 AM)',
      dietaryTags: ['Scenic', 'Vernacular Architecture'],
      authenticHighlights: [
        'Centuries-old earthquake-resilient Kath-Kuni woodwork',
        'Panoramic views of the Manalsu gorge',
      ],
    },
  },
  {
    id: 'a2020002-0000-0000-0000-000000000002',
    regionId: MANALI_REGION_ID,
    title: 'Village Siddu & Traditional Pahari Chha-Gosht Kitchen',
    category: 'FOOD',
    description:
      'Rustic hillside village kitchen serving steaming hot authentic Siddu (fermented wheat bread stuffed with roasted poppy seeds, walnuts, and local herbs) dipped in desi ghee, plus wood-smoked Rajma Madra.',
    coordinates: {
      type: 'Point',
      coordinates: [77.1904, 32.2612],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Near Vashisht Temple Steps, Vashisht Village, Manali, HP 175103',
    metadata: {
      openingHours: {
        open: '10:00 AM',
        close: '09:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      pricing: { range: '₹', averagePerPerson: 180, currency: 'INR' },
      tips: [
        'Ask for the walnut-poppy seed (akhrot-bhangjeera) stuffing.',
        'Pair it with local herbal wild mint chutney.',
      ],
      bestTimeToVisit: 'Lunch (12:00 PM - 3:00 PM)',
      dietaryTags: ['Vegetarian', 'Pahari Culinary Heritage'],
      authenticHighlights: [
        '100% slow wood-fired steaming',
        'Locally harvested walnuts and organic herbs',
      ],
    },
  },
  {
    id: 'a2020002-0000-0000-0000-000000000003',
    regionId: MANALI_REGION_ID,
    title: 'Bhutti Weavers Handloom Artisan Centre',
    category: 'CRAFT',
    description:
      'Pioneering handloom cooperative established in 1944. Certified GI-tagged authentic Kullu shawls, pattus, and stoles woven on traditional pit-looms by master mountain weavers, protecting travelers from synthetic machine-made imitations.',
    coordinates: {
      type: 'Point',
      coordinates: [77.1865, 32.2392],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Siyal, Near Circuit House Road, Manali, HP 175131',
    metadata: {
      openingHours: {
        open: '09:30 AM',
        close: '07:30 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
      pricing: { range: '₹₹₹', averagePerPerson: 1200, currency: 'INR' },
      tips: [
        'Check the certified Woolmark and Handloom Mark attached to every genuine woven piece.',
        'Avoid touts near Mall Road claiming to sell pure pashmina for 500 rupees.',
      ],
      bestTimeToVisit: 'Afternoon 2:00 PM',
      dietaryTags: ['Handicrafts', 'GI Protected'],
      authenticHighlights: [
        'Preserves indigenous geometric Kullu borders',
        'Fair wages to over 1000 mountain artisans',
      ],
    },
  },
  {
    id: 'a2020002-0000-0000-0000-000000000004',
    regionId: MANALI_REGION_ID,
    title: 'Gauri Shankar Temple of Dashal',
    category: 'HISTORY',
    description:
      '12th-century stone shikhara temple dedicated to Lord Shiva, nestled quietly in Dashal village off the highway. Intricate stone carvings depicting celestial musicians and nagas, entirely bypassed by tourist buses.',
    coordinates: {
      type: 'Point',
      coordinates: [77.1645, 32.1895],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Dashal Village, P.O. Haripur, Left Bank, Manali, HP 175136',
    metadata: {
      openingHours: {
        open: '06:00 AM',
        close: '06:30 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      pricing: { range: '₹', averagePerPerson: 0, currency: 'INR' },
      tips: [
        'Quiet village atmosphere; maintain silence and photography decorum inside.',
        'Talk to the village elder about local oral folklore.',
      ],
      bestTimeToVisit: 'Morning sunlight (8:00 AM - 11:00 AM)',
      dietaryTags: ['Archeological Monument', 'Peaceful'],
      authenticHighlights: [
        'Archaeological Survey of India protected monument',
        'Exquisite 800-year-old stone architecture',
      ],
    },
  },
  {
    id: 'a2020002-0000-0000-0000-000000000005',
    regionId: MANALI_REGION_ID,
    title: 'Jogini Waterfall Sacred Grove Community Trail',
    category: 'NGO',
    description:
      'Sacred waterfall cascade revered by local Jogini devis. Maintained through a community forest pact prohibiting single-use plastics and loud commercial music to protect the sensitive mountain riparian biome.',
    coordinates: {
      type: 'Point',
      coordinates: [77.1982, 32.2741],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Bahang-Vashisht Trail, Upper Manali, HP 175103',
    metadata: {
      openingHours: {
        open: '06:00 AM',
        close: '05:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
      pricing: { range: '₹', averagePerPerson: 0, currency: 'INR' },
      tips: [
        'Carry your water in a reusable flask; please carry back all trash.',
        'Wear sturdy walking shoes with good grip on wet granite steps.',
      ],
      bestTimeToVisit: 'Early morning (8:00 AM - 11:30 AM)',
      dietaryTags: ['Trek', 'Eco-tourism'],
      authenticHighlights: [
        'Community-protected cedar deodar forest',
        'Pure glacial cascade',
      ],
    },
  },
  {
    id: 'a2020002-0000-0000-0000-000000000006',
    regionId: MANALI_REGION_ID,
    title: 'Chanderkhani Wild Flora Honey & Trout Hatchery',
    category: 'FOOD',
    description:
      'Fresh, cold mountain water raceway cooperative producing organic rainbow trout paired with raw, unprocessed high-altitude honey harvested from white clover and wild Plectranthus blossoms.',
    coordinates: {
      type: 'Point',
      coordinates: [77.1789, 32.2285],
    },
    isTouristTrap: false,
    verificationStatus: 'VERIFIED',
    address: 'Patlikuhl-Naggar Bridge Road, Near Manali, HP 175129',
    metadata: {
      openingHours: {
        open: '10:00 AM',
        close: '06:00 PM',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
      pricing: { range: '₹₹', averagePerPerson: 400, currency: 'INR' },
      tips: [
        'Fresh pan-fried trout with lemon and mountain thyme is cooked to order.',
        'Raw autumn honey jars are unheated, pollen-rich, and crystallize naturally.',
      ],
      bestTimeToVisit: 'Lunch (1:00 PM - 3:00 PM)',
      dietaryTags: ['Fresh Trout', 'Raw Wild Honey'],
      authenticHighlights: [
        'Glacial stream fed hatcheries',
        'Direct tribal beekeeper cooperative',
      ],
    },
  },
];

export const manaliPhrases: Omit<
  LanguagePhrase,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'b2020002-0000-0000-0000-000000000001',
    regionId: MANALI_REGION_ID,
    languageName: 'Hindi / Kulluvi Pahari',
    phraseEnglish: 'Greetings / Namaste',
    phraseLocalScript: 'नमस्ते जी / राम राम जी',
    phoneticTranscription: 'Na-mas-te ji / Ram Ram ji',
    category: 'GREETING',
    audioUrl: 'https://cdn.localconnect.in/audio/manali/namaste-ji.mp3',
  },
  {
    id: 'b2020002-0000-0000-0000-000000000002',
    regionId: MANALI_REGION_ID,
    languageName: 'Hindi / Western Pahari',
    phraseEnglish: 'Where can I get authentic fresh Siddu?',
    phraseLocalScript: 'ताज़ा और असली सिड्डू कहाँ मिलेगा?',
    phoneticTranscription: 'Taa-za aur as-li sid-doo ka-haan mi-le-ga?',
    category: 'COMMERCE',
    audioUrl: 'https://cdn.localconnect.in/audio/manali/asli-siddu-kahan.mp3',
  },
  {
    id: 'b2020002-0000-0000-0000-000000000003',
    regionId: MANALI_REGION_ID,
    languageName: 'Hindi / Western Pahari',
    phraseEnglish: 'Brother, how much does this cost?',
    phraseLocalScript: 'भाईजी, इसके कितने पैसे हुए?',
    phoneticTranscription: 'Bhai-ji, is-ke kit-ne pai-se hu-e?',
    category: 'COMMERCE',
    audioUrl: 'https://cdn.localconnect.in/audio/manali/bhaiji-kitne-paise.mp3',
  },
  {
    id: 'b2020002-0000-0000-0000-000000000004',
    regionId: MANALI_REGION_ID,
    languageName: 'Hindi / Western Pahari',
    phraseEnglish: 'Thank you very much / May you stay blessed',
    phraseLocalScript: 'बहुत बहुत धन्यवाद / आपका भला हो',
    phoneticTranscription: 'Bo-hut bo-hut dhan-ya-vaad / Aap-ka bha-la ho',
    category: 'GRATITUDE',
    audioUrl: 'https://cdn.localconnect.in/audio/manali/dhanyavaad.mp3',
  },
  {
    id: 'b2020002-0000-0000-0000-000000000005',
    regionId: MANALI_REGION_ID,
    languageName: 'Hindi / Western Pahari',
    phraseEnglish: 'I need emergency help / I feel dizzy from altitude',
    phraseLocalScript: 'मुझे मदद चाहिए / चक्कर और सांस लेने में दिक्कत है',
    phoneticTranscription:
      'Mujhe ma-dad chaa-hi-ye / Chak-kar aur saans le-ne mein dik-kat hai',
    category: 'ASSISTANCE',
    audioUrl: 'https://cdn.localconnect.in/audio/manali/madad-chahiye.mp3',
  },
];

export const manaliEmergencyContacts: Omit<
  EmergencyContact,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'c2020002-0000-0000-0000-000000000001',
    regionId: MANALI_REGION_ID,
    entityName: 'Manali Tourist Police & Assistance Desk',
    category: 'TOURIST_HELPLINE',
    phoneNumber: '+91-1902-252320',
    alternateNumber: '+91-1902-252114',
    address: 'Mall Road, Near Bus Stand, Manali, HP 175131',
    coordinates: {
      type: 'Point',
      coordinates: [77.1887, 32.2396],
    },
    isTollFree: false,
  },
  {
    id: 'c2020002-0000-0000-0000-000000000002',
    regionId: MANALI_REGION_ID,
    entityName: 'Civil Hospital Manali (24x7 Emergency & Trauma)',
    category: 'HOSPITAL',
    phoneNumber: '+91-1902-253385',
    alternateNumber: '+91-1902-252233',
    address: 'Mission Compound, Left Bank Road, Manali, HP 175131',
    coordinates: {
      type: 'Point',
      coordinates: [77.1852, 32.2421],
    },
    isTollFree: false,
  },
  {
    id: 'c2020002-0000-0000-0000-000000000003',
    regionId: MANALI_REGION_ID,
    entityName: 'Himachal Pradesh Disaster & Police Emergency Services',
    category: 'POLICE',
    phoneNumber: '112',
    alternateNumber: '100',
    address: 'District Police Control Room, Kullu-Manali Highway, HP',
    coordinates: {
      type: 'Point',
      coordinates: [77.1891, 32.241],
    },
    isTollFree: true,
  },
  {
    id: 'c2020002-0000-0000-0000-000000000004',
    regionId: MANALI_REGION_ID,
    entityName: 'Himachal Women Safety Helpline',
    category: 'WOMEN_SAFETY',
    phoneNumber: '1091',
    alternateNumber: '+91-177-2621111',
    address: 'Women Police Assistance Cell, Manali Circle, HP',
    coordinates: {
      type: 'Point',
      coordinates: [77.1882, 32.2389],
    },
    isTollFree: true,
  },
  {
    id: 'c2020002-0000-0000-0000-000000000005',
    regionId: MANALI_REGION_ID,
    entityName: 'Atal Bihari Vajpayee Mountaineering Institute Rescue Center',
    category: 'TOURIST_HELPLINE',
    phoneNumber: '+91-1902-250337',
    alternateNumber: '+91-1902-252342',
    address: 'Aleo, Left Bank, Manali, Himachal Pradesh 175131',
    coordinates: {
      type: 'Point',
      coordinates: [77.1873, 32.2312],
    },
    isTollFree: false,
  },
];

