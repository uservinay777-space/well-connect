# Local Connect - Phase 1 Foundation

Production-ready TypeScript monorepo for **Local Connect**, a travel application tailored for Indian domestic travelers.

## 🎯 Phase 1 MVP Core Features

1. **Location-Triggered Authentic Recommendations (5-8 cards)**
   - PostGIS geofencing boundary detection (`ST_Contains`, `ST_Distance`).
   - Filtered against commercial tourist traps (`is_tourist_trap: false`).
   - Categorized: `FOOD`, `CRAFT`, `HISTORY`, `DISCOUNT`, `NGO`.
   - Rich metadata: opening hours, pricing tier (₹ to ₹₹₹₹), authentic insider tips, dietary tags.

2. **Contextual Micro-Language Daily Pop-ups (3-5 phrases)**
   - Tailored to regional dialect (e.g. Goan Konkani, Kulluvi Pahari/Hindi).
   - Dual script: English translation, native Devanagari/regional script, and phonetic guide.
   - Text-To-Speech (TTS) ready with audio URL placeholders.
   - Categories: `GREETING`, `GRATITUDE`, `COMMERCE`, `ASSISTANCE`.

3. **Auto-Saved Emergency Contacts**
   - Stored and cached locally for rapid access.
   - Covers: `POLICE`, `HOSPITAL`, `AMBULANCE`, `TOURIST_HELPLINE`, `WOMEN_SAFETY`.
   - Verified emergency hotlines (112, 1091, 108, 1364) and regional medical centers.

---

## 🏗️ Monorepo Directory Layout

```
.
├── docker-compose.yml              # PostgreSQL 16 + PostGIS 3.4 container
├── package.json                    # Monorepo npm workspaces configuration
├── tsconfig.base.json              # Shared strict TypeScript configuration
├── tsconfig.json                   # Root TypeScript project references
├── .env.example                    # Environment variables template
│
├── packages/
│   ├── types/                      # Shared TypeScript data contracts & GeoJSON types
│   │   ├── src/
│   │   │   ├── geo.ts              # GeoPoint, GeoPolygon, BoundingBox
│   │   │   ├── models.ts           # Region, Recommendation, LanguagePhrase, EmergencyContact
│   │   │   ├── api.ts              # DTOs, Feed responses, API envelopes
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   └── database/                   # Database schemas, migrations, helpers, seeds
│       ├── migrations/
│       │   └── 0000_init_postgis_schema.sql  # PostGIS schema DDL with GiST spatial indices
│       ├── prisma/
│       │   └── schema.prisma       # Complete Prisma PostGIS equivalent schema
│       ├── src/
│       │   ├── schema.ts           # Drizzle ORM schema with PostGIS spatial types
│       │   ├── custom-types.ts     # PostGIS Point & Polygon GeoJSON customType binders
│       │   ├── geo-helpers.ts      # Spatial SQL helpers (ST_Contains, ST_Distance, etc.)
│       │   ├── client.ts           # PostgreSQL client with connection pooling
│       │   ├── migrate.ts          # Programmatic migration runner
│       │   ├── seeds/
│       │   │   ├── data/
│       │   │   │   ├── north-goa.ts # Authentic North Goa dataset (Konkani)
│       │   │   │   └── manali.ts    # Authentic Manali dataset (Pahari/Hindi)
│       │   │   └── seed.ts         # Deterministic & idempotent seed runner
│       │   └── index.ts
│       ├── drizzle.config.ts
│       └── package.json
│
└── apps/
    ├── api/                        # Express + TypeScript REST API
    │   ├── src/
    │   │   ├── routes/
    │   │   │   ├── feed.ts         # Location-triggered feed with PostGIS ST_Contains
    │   │   │   ├── regions.ts      # Region listing & entity lookups
    │   │   │   └── health.ts       # Database & PostGIS version checks
    │   │   ├── app.ts              # Express application factory with CORS & middleware
    │   │   └── server.ts           # HTTP server entrypoint
    │   └── package.json
    │
    └── mobile/                     # React Native Expo scaffolding placeholder
        ├── App.tsx                 # Interactive preview of 3 MVP feature cards
        ├── app.json                # Expo config with location permissions
        └── package.json
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js >= 20.x
- Docker & Docker Compose (for PostgreSQL + PostGIS)

### 2. Environment Setup
```bash
cp .env.example .env
```

### 3. Start PostgreSQL + PostGIS
```bash
npm run docker:up
# or: docker compose up -d
```

### 4. Install Dependencies & Build
```bash
npm install
npm run build
```

### 5. Run Migrations & Deterministic Seed
```bash
# Execute PostGIS DDL migration
npm run db:migrate

# Seed authentic North Goa & Manali regions, recommendations, phrases, and contacts
npm run db:seed
```

### 6. Start the API Server
```bash
npm run dev:api
```

Test endpoints:
- Health check: `curl http://localhost:4000/health`
- North Goa location feed: `curl "http://localhost:4000/api/v1/feed?lat=15.5921&lng=73.7745"`
- Manali location feed: `curl "http://localhost:4000/api/v1/feed?lat=32.2396&lng=77.1887"`

