# BreatheWise AI — API Reference & AI Workflow

Base URL (local dev): `http://localhost:5000/api` (proxied automatically via Vite at `/api`).  
Rate limits: `300 req/min` across `/api/*` (excluding `/api/health`); `30 req/min` on `POST /api/advisor/recommend`.

---

## 1. System Health
- **`GET /api/health`**
  - Returns `{ status: "ok" | "degraded", service, environment, db: { connected, readyState, mode, name }, timestamp }`.

## 2. Live Environmental Data (`/api/environment`)
- **`GET /api/environment/search?q=<city>`**
  - Queries Open-Meteo Geocoding (`min 2 chars`, `60 min` cache). Returns `{ results: [{ id, name, admin1, country, latitude, longitude, timezone }] }`.
- **`GET /api/environment/current?lat=<num>&lon=<num>&name=<str>&country=<str>`**
  - Checks `EnvironmentalSnapshot` TTL cache (`10 min`, `0.05°` grid). On miss, fetches Open-Meteo Air Quality + Weather (+ optional OpenAQ v3).
  - Returns `NormalizedEnvironmentalReport` (`location`, `current`, `weather`, `hourlyTrend` 24 points, `provenance`).
  - Returns `503 ENVIRONMENTAL_UPSTREAM_UNAVAILABLE` if upstream fails—never synthetic numbers.

## 3. User Profiles & Privacy (`/api/profiles`)
- **`GET /api/profiles/:clientId`** → `{ profile: PersistedProfile | null }` (`200` even if not yet created).
- **`PUT /api/profiles/:clientId`** → Upserts Zod-validated profile; rounds `latitude`/`longitude` to 2 decimal places (~1.1 km precision).
- **`POST /api/profiles/:clientId/preset`** (`{ preset: "student" | "senior" | "family" }`) → Applies contrasting demo persona.
- **`GET /api/profiles/:clientId/export`** → Downloads profile JSON with privacy notice.
- **`DELETE /api/profiles/:clientId`** → Cascade-deletes `UserProfile`, `AdvisorSession`, `ActionLog`, and `ChallengeParticipation`.

## 4. GenAI Intelligence Engine (`/api/advisor`)
- **`POST /api/advisor/recommend`** (`{ clientId, question?, sessionId?, locationOverride? }`)
  - Grounding workflow: loads `UserProfile` + live `getEnvironmentalReport()` → calls `@google/genai` (`responseMimeType: "application/json"`, `responseSchema`) if `GEMINI_API_KEY` is set (`engineMode: "gemini-live"`), or `deterministic-fallback` → validates via `advisorResponseSchema` → saves turn in `AdvisorSessionModel`.
  - Returns `{ sessionId, engineMode, telemetryContext, response, messages }`.
- **`GET /api/advisor/sessions/:clientId`** / **`DELETE /api/advisor/sessions/:clientId`**

## 5. Dynamic Daily Routine & Indoor AQ (`/api/routine`, `/api/indoor`)
- **`POST /api/routine/generate`** (`{ clientId, locationOverride? }`) → Computes `safestDaytimeWindow`, `peakPollutionWindow`, and adaptive `outdoor`, `commute`, `ventilation`, and `family` blocks.
- **`POST /api/indoor/guidance`** (`{ clientId, locationOverride? }`) → Returns equipment-matched indoor interventions graded `Strong Evidence`, `Conditional`, or `Limited Effectiveness`.

## 6. Sustainability & Impact Calculator (`/api/sustainability`, `/api/impact`)
- **`POST /api/sustainability/alternatives`** (`{ clientId, locationOverride? }`) → Returns profile- & AQI-aware alternatives with high-AQI cycling guardrails.
- **`GET /api/impact/factors`** → Returns `EMISSION_FACTORS_V1` with units and DEFRA/EPA/IPCC citations.
- **`POST /api/impact/logs`** → Logs action (`car_to_metro`, `car_to_bus`, `motorcycle_to_bus`, `car_to_carpool`, `car_to_cycle_walk`, `avoided_open_burning`, `hepa_session`, `indoor_workout_or_n95`, `measured_indoor_sensor`) and stores 3 separated impact buckets.
- **`GET /api/impact/summary/:clientId`** → Aggregates `emissionsAvoided`, `indoorAqImprovement` (`avgMeasuredPct` vs `avgModeledPct`), and `personalExposureReduction` + `honestyGuardrail`.
- **`DELETE /api/impact/logs/:clientId/:logId`**

## 7. Community Engagement (`/api/community`)
- **`GET /api/community/overview?clientId=<optional>`** → Seeds 4 challenges and returns `$group` anonymous aggregates (`activeParticipants`, `totalChallengeUnits`, `communityCo2eAvoidedKg`, `communityPm25AvoidedGrams`) with zero PII/clientId leakage.
- **`POST /api/community/challenges/:slug/toggle`** (`{ clientId }`)
- **`POST /api/community/challenges/:slug/contribute`** (`{ clientId, units }`)

## Standard Error Codes
- `400 VALIDATION_ERROR` (Zod field errors) / `400 INVALID_JSON` (malformed body) / `400 LOCATION_REQUIRED` / `400 MEASURED_INPUT_REQUIRED`
- `404 ROUTE_NOT_FOUND` / `404 PROFILE_NOT_FOUND` / `404 ACTION_LOG_NOT_FOUND` / `404 CHALLENGE_NOT_FOUND`
- `503 ENVIRONMENTAL_UPSTREAM_UNAVAILABLE`
