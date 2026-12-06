# BreatheWise AI — System Architecture & Technical Design

**Version:** 1.0 (Phase 0 Baseline)  
**Project Root:** `C:\Users\Asus\Downloads\breathewise-ai`

---

## 1. Architectural Principles

1. **Strict Layer Separation:** Environmental ingestion, data validation/normalization, profile storage, deterministic impact math, GenAI reasoning, and React UI live in separate modules with explicit TypeScript contracts.
2. **Server-Side Authority for Secrets & Grounding:** All external API calls requiring keys or caching run on the Express backend. The LLM **never** fetches live data itself and **never** invents pollutant numbers; it receives server-verified telemetry as read-only JSON context.
3. **Zero Fake Data:** If an upstream environmental provider is unavailable or omits PM10/PM2.5, the normalization layer returns `null` / `unavailable` status with an error/degraded flag—never synthetic numbers.
4. **Scientific Honesty:** Impact formulas separate emissions avoided, indoor filtration estimates, and personal exposure reduction, and expose all emission factors openly.

---

## 2. High-Level System Architecture & Data Flow

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React + TS + Vite)                     │
│  Pages: Landing │ Onboarding │ Dashboard │ AQI Details │ AI Advisor     │
│         Routine │ Indoor Guide │ Sustainability │ Impact │ Community    │
│  State: React Context / TanStack-style fetch hooks │ Recharts │ Tailwind│
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ HTTPS / JSON (REST API)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   BACKEND API GATEWAY (Node + Express + TS)             │
│  Middleware: Helmet │ CORS │ Rate Limiter │ Zod Validation │ ErrorHandler│
├───────────────────┬───────────────────┬────────────────┬────────────────┤
│ 1. Environmental  │ 2. Profile &      │ 3. GenAI       │ 4. Impact &    │
│    Service        │    Routine Engine │    Advisor     │    Community   │
│ - Geocoding       │ - Minimal Profile │ - Context      │ - Deterministic│
│ - Open-Meteo AQI  │   CRUD & Privacy  │   Builder      │   Emission/Exp │
│ - Open-Meteo Wx   │ - Rule-Augmented  │ - Gemini SDK   │   Math Engine  │
│ - Optional OpenAQ │   Routine Windows │   Structured   │ - Privacy-Safe │
│ - Zod Normalize   │                   │   JSON + Zod   │   Aggregations │
│ - TTL Cache       │                   │ - Guardrails   │                │
└─────────┬─────────┴─────────┬─────────┴───────┬────────┴────────┬───────┘
          │                   │                 │                 │
          ▼                   ▼                 ▼                 ▼
   [Open-Meteo API]      [MongoDB]       [Google Gemini]     [MongoDB]
   [OpenAQ v3 Opt.]   (Mongoose ODM)         API         (ActionLogs &
                                                          Challenges)
```

### Request Lifecycle Example (Personalized AI Recommendation)
1. Frontend sends `POST /api/advisor/recommend` with `{ profileId, lat, lon, locationName, question? }`.
2. Backend validates input via Zod.
3. **Environmental Service** checks `EnvironmentalSnapshot` TTL cache (`10 min`); on miss, fetches Open-Meteo Air Quality + Weather APIs, validates via Zod, classifies US EPA AQI band, computes dispersion/inversion risk, and saves snapshot.
4. **Profile Service** loads the minimal `UserProfile` from MongoDB (`commute`, `household`, `equipment`, `constraints`).
5. **GenAI Advisor** builds a grounded prompt containing *only* the verified environmental snapshot, user profile, and curated evidence guidelines, then calls Gemini (`@google/genai`) with `responseMimeType: "application/json"` and `responseSchema`.
6. Response is parsed and re-validated via Zod, enriched with metadata (`dataSource`, `dataTimestamp`, `disclaimer`), persisted to `AdvisorSession`, and returned to the UI.

---

## 3. Technology Stack & Justification

| Layer | Choice | Justification |
| :--- | :--- | :--- |
| **Frontend** | React 18 + TypeScript + Vite | Fast local dev/HMR, strict compile-time contracts matching backend DTOs, strong ecosystem. |
| **Styling & Charts** | Tailwind CSS + Lucide Icons + Recharts | Utility-first responsive layout (mobile/tablet/desktop) without bloated UI kit lock-in; accessible React/SVG charts for hourly PM2.5 trends & impact breakdowns. |
| **Backend** | Node.js (`v24.19.0`) + Express + TypeScript | Unified TypeScript across client/server, clean REST endpoints, lightweight middleware for security & rate limiting. |
| **Validation** | Zod | Single source of truth for runtime validation of external API responses, Express request bodies, and Gemini JSON outputs. |
| **Database** | MongoDB + Mongoose ODM | Document model fits nested household profiles, time-series environmental snapshots, flexible action logs, and community challenges. |
| **Test DB** | `mongodb-memory-server` + Vitest / Supertest | Runs full integration tests reliably offline without requiring a local `mongod` binary or polluting production Atlas data. |
| **GenAI** | `@google/genai` (Gemini 2.5 Flash) | Native TypeScript SDK supporting strict `responseSchema` JSON mode, low latency, and strong reasoning over structured telemetry. |

---

## 4. Environmental, Weather & Geocoding API Integration Plan

### Evaluated Providers Comparison
| Provider | Data Available | Rate Limits (Free Tier) | Auth & Licensing | Decision |
| :--- | :--- | :--- | :--- | :--- |
| **Open-Meteo Air Quality API** (`air-quality-api.open-meteo.com/v1/air-quality`) | Hourly & current `pm2_5`, `pm10`, `us_aqi`, `european_aqi`, `nitrogen_dioxide`, `ozone`, 48h forecast | ~600 req/min free fair-use ceiling | **No API key required**; free for non-commercial use with attribution | **Selected Primary AQI Provider** |
| **Open-Meteo Weather & Geocoding** (`api.open-meteo.com/v1/forecast`, `geocoding-api.open-meteo.com/v1/search`) | Temperature, relative humidity, wind speed/direction, city/locality search with lat/lon/timezone | Shared fair-use ceiling | **No API key required**; non-commercial attribution | **Selected Primary Weather & Geocoding** |
| **OpenAQ v3** (`api.openaq.org/v3/locations`) | Ground monitoring station `pm25`, `pm10`, sensor last-updated timestamps | 60 req/min, 2,000 req/hr | Free `X-API-Key` required | **Optional Enrichment** (nearest ground station badge if `OPENAQ_API_KEY` set) |
| **WAQI / AQICN** | Station AQI & `iaqi` sub-indices | 1,000 req/min | Token required; non-commercial; **prohibits caching/archiving** | **Rejected as Primary** due to anti-caching license restriction |

### Normalized Environmental DTO (Server-Side)
Every provider response is normalized into one strict TypeScript/Zod contract:
```typescript
{
  location: { name: string; country?: string; latitude: number; longitude: number; timezone: string };
  current: {
    aqi: number | null;              // US EPA AQI
    europeanAqi: number | null;
    pm25: number | null;             // µg/m³
    pm10: number | null;             // µg/m³
    severity: "Good" | "Moderate" | "Sensitive" | "Unhealthy" | "VeryUnhealthy" | "Hazardous" | "Unavailable";
    dominantPollutant: "PM2.5" | "PM10" | "O3" | "NO2" | "Unknown";
  };
  weather: {
    temperatureC: number | null;
    humidityPct: number | null;
    windSpeedKmh: number | null;
    stagnationRisk: "Low" | "Moderate" | "High"; // Derived from wind < 8 km/h + high humidity/night inversion window
  };
  hourlyTrend: Array<{ time: string; pm25: number | null; pm10: number | null; usAqi: number | null }>; // 24-48h
  provenance: {
    provider: string;                // e.g. "Open-Meteo Air Quality & Weather"
    attribution: string;
    fetchedAt: string;               // ISO timestamp
    observationTime: string | null;  // Provider observation timestamp
    isCached: boolean;
    groundStationNote?: string;      // Optional OpenAQ ground reading
  };
}
```

### Resilience, Caching & Error Handling
- **TTL Cache:** In-memory + MongoDB `EnvironmentalSnapshot` cache keyed by rounded coordinates (`0.05°`, ~5 km grid) with `10 min` TTL.
- **Timeouts & Retries:** `8s` HTTP timeout with 1 bounded retry on transient 5xx/network errors.
- **Graceful Failure:** If Open-Meteo is unreachable and no fresh cache exists (`< 60 min` stale limit), return HTTP `503` with explicit unavailable message—never substitute fake AQI values.

---

## 5. MongoDB Database Schema Design

### Privacy-First Design
We use an anonymous client-generated `clientId` (UUID stored in `localStorage`) or user-created profile ID without requiring email, phone, or exact street address. Coordinates are stored rounded to city/neighborhood precision (`2 decimal places`, ~1.1 km) in saved profiles.

### Collections
1. **`UserProfile`** (`user_profiles`)
   - `_id`, `clientId` (indexed, unique), `displayName` (optional nickname), `personaPreset` (`custom | student | senior | family`),
   - `location`: `{ name, country, latitude, longitude, timezone }`,
   - `occupationType` (`student | office_commuter | remote_worker | outdoor_worker | homemaker | retired`),
   - `commute`: `{ mode: "car_petrol" | "car_diesel" | "motorcycle" | "bus" | "metro_train" | "carpool" | "cycle_walk" | "none", oneWayKm: number, daysPerWeek: number }`,
   - `household`: `{ totalMembers: number, hasChildrenUnder12: boolean, hasElderlyOver60: boolean, hasRespiratorySensitivity: boolean }`,
   - `lifestyle`: `{ outdoorExerciseFrequency: "daily" | "weekly" | "rarely", preferredOutdoorTime: "early_morning" | "midday" | "evening", cookingFuel: "lpg_gas" | "piped_gas" | "electric_induction" | "biomass_solid" }`,
   - `equipment`: `{ hasHepaPurifier: boolean, purifierCount: number, hasKitchenExhaust: boolean, hasN95Masks: boolean, hasIndoorPmMonitor: boolean }`,
   - `constraints`: `string[]` (e.g., `["no_metro_access", "budget_conscious", "ground_floor_dust"]`),
   - `timestamps: true`.
2. **`EnvironmentalSnapshot`** (`environmental_snapshots`)
   - `locationKey` (indexed, e.g., `"28.61_77.21"`), `payload` (Normalized Environmental DTO), `expiresAt` (MongoDB TTL index, e.g., 3600s).
3. **`AdvisorSession`** (`advisor_sessions`)
   - `profileId` (indexed), `locationName`, `snapshotSummary` (`{ aqi, pm25, pm10, severity, fetchedAt }`),
   - `messages`: `[{ role: "user" | "assistant", content: string, structuredRecommendation?: AdvisorResponseDTO, createdAt: Date }]`,
   - `timestamps: true`.
4. **`ActionLog`** (`action_logs`)
   - `profileId` (indexed), `actionDate` (Date), `category` (`commute_swap | indoor_protection | waste_avoidance | energy_saving`),
   - `actionType` (e.g., `"car_to_metro"`, `"hepa_runtime_hours"`, `"avoided_open_burning"`),
   - `inputs` (`{ distanceKm?, hours?, quantityKg?, baselineMode?, measuredIndoorPmBefore?, measuredIndoorPmAfter? }`),
   - `calculatedImpact`:
     - `emissionsAvoided`: `{ co2eKg: number; pm25Grams: number; noxGrams: number }`,
     - `indoorAqImprovement`: `{ estimatedPctReduction: number | null; isMeasured: boolean; notes: string }`,
     - `personalExposureReduction`: `{ avoidedInhaledPm25Ug: number; exposureHoursProtected: number }`,
     - `assumptionsVersion: string`,
   - `timestamps: true`.
5. **`CommunityChallenge`** (`community_challenges`) & **`ChallengeParticipation`** (`challenge_participations`)
   - `CommunityChallenge`: `slug`, `title`, `description`, `category`, `targetUnit`, `cityScope`, `startDate`, `endDate`, `evidenceNote`.
   - `ChallengeParticipation`: `challengeId` + `profileId` (compound unique index), `joinedAt`, `contributedUnits` (aggregated anonymously across participants via MongoDB `$group`).

---

## 6. Impact Calculator Mathematical Model (Transparent & Separated)

Every calculation logs and displays the exact factor and formula (`assumptionsVersion: "v1.0"`):

1. **Estimated Emissions Reduction (Environmental Impact):**
   - *Commute Swap:* $\text{CO}_2\text{e}_{\text{avoided}} = d_{\text{km}} \times (EF_{\text{baseline}} - EF_{\text{chosen}})$
     - Indicative conservative factors (documented in UI with source citations: DEFRA / IPCC / EPA averages):
       - Solo petrol car: `0.171 kg CO₂e/km`, `0.025 g PM2.5/km` (tailpipe + brake/tire)
       - Motorcycle/scooter: `0.103 kg CO₂e/km`, `0.018 g PM2.5/km`
       - Public bus: `0.089 kg CO₂e/km`, `0.009 g PM2.5/km`
       - Electric Metro/Rail: `0.035 kg CO₂e/km`, `0.002 g PM2.5/km`
       - Carpool (2–3 riders): baseline divided by occupancy (`÷ 2.5`)
       - Walking / Cycling: `0 kg CO₂e/km`, `0 g PM2.5/km`
   - *Avoiding Open Waste/Leaf Burning:* Avoided `~8 g PM2.5 / kg dry biomass` and `~1.4 kg CO₂e / kg` (based on EPA AP-42 / IPCC open-burning emission ranges, labeled as an estimate range).
2. **Measured / Estimated Indoor Air-Quality Improvement:**
   - **Measured mode:** If user enters pre/post indoor PM2.5 sensor readings, computes exact $\frac{C_{\text{before}} - C_{\text{after}}}{C_{\text{before}}} \times 100\%$ and labels **"User-Measured"**.
   - **Modeled mode:** If using a HEPA purifier (typical 40–60% steady-state PM2.5 reduction in a closed room sized to CADR) or kitchen exhaust hood during cooking (25–50% peak reduction), clearly labels **"Literature-Modeled Estimate (Assumes closed doors/windows & matched room size)"**.
3. **Estimated Personal Exposure Reduction (Health-Proxy Impact):**
   - $\Delta \text{Inhaled PM}_{2.5} (\mu g) = (C_{\text{baseline}} - C_{\text{protected}}) \times V_{\text{breath}} \times t_{\text{hours}}$
   - Uses standard adult resting/light-activity minute ventilation ($V_{\text{breath}} \approx 0.54\text{ m}^3/\text{hr}$ resting, $1.2\text{ m}^3/\text{hr}$ light transit/walking), and N95/FFP2 protection factor (modeled conservatively at 70–85% real-world fit vs. 95% lab rating) or moving exercise indoors during severe outdoor smog.
   - **Hard Guardrail:** UI explicitly displays: *"These figures estimate your avoided emissions and personal exposure. Individual household actions do not measurably alter city-wide AQI on their own; collective adoption drives regional change."*

---

## 7. Indoor Air Quality Evidence Grading Framework

| Grade | Criteria | Examples in BreatheWise AI |
| :--- | :--- | :--- |
| **Strong Evidence** | Supported by WHO, US EPA, or ASHRAE controlled studies | True HEPA air purifier sized to room CADR; N95/FFP2 well-fitted mask outdoors in high PM2.5; running vented kitchen range hood while cooking; avoiding indoor tobacco/incense/solid-fuel smoke. |
| **Conditional** | Effective *only* under specific outdoor/building conditions | Opening windows for cross-ventilation (beneficial only when outdoor PM2.5 < indoor PM2.5); wet-mopping dust (reduces resuspension of PM10, does not remove airborne PM2.5); DIY Corsi-Rosenthal box fans (effective if MERV-13 filters sealed properly). |
| **Limited Effectiveness** | Minimal/negligible impact on PM2.5 in real homes | Ordinary indoor houseplants (cannot achieve meaningful clean-air delivery rates for PM2.5/VOCs in real rooms); essential-oil diffusers (can *worsen* indoor PM/VOCs); ultrasonic humidifiers with tap water (can emit mineral particulate matter). |

---

## 8. GenAI Safety & Structured Output Contract

- **Prompt Grounding:** System prompt enforces: *"Use ONLY numbers provided in `environmentalContext`. If a pollutant value is `null`, state it is unavailable. Never invent readings. Never offer medical diagnoses; recommend consulting a physician for acute symptoms."*
- **Structured Zod Output Schema (`AdvisorResponseDTO`):**
  - `summary`: plain-language assessment of current risk for this user/household
  - `riskLevel`: `"Low" | "Moderate" | "High" | "Severe"`
  - `recommendations`: array of `{ id, category, title, whatToDo, whyItMatters, whenToDoIt, expectedBenefit, assumptionsAndLimitations, priority, evidenceGrade?, sources: string[] }`
  - `uncertaintyNotes`: `string[]`
  - `disclaimer`: non-medical safety notice.

---

## 9. Security & Privacy Controls
- `.env` ignored by `.gitignore`; `.env.example` documents required keys without secrets.
- `helmet` security headers, strict `cors` origin allowlist, `express-rate-limit` on `/api/advisor/*` and `/api/*`.
- One-click **Export My Data (JSON)** and **Delete My Profile & Logs** in Settings (`DELETE /api/profile/:clientId`).
