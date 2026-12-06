# BreatheWise AI

> **Understand Your Air. Protect Your Family. Change Your Impact.**

BreatheWise AI is a full-stack, GenAI-powered environmental decision-support platform designed to help families, students, commuters, and communities navigate **severe winter smog** and chronic urban air pollution.

Unlike generic AQI dashboards that display raw numbers without guidance, BreatheWise AI combines **live validated Open-Meteo air-quality & weather telemetry**, **MongoDB household profiles**, **schema-enforced Gemini AI reasoning**, **evidence-graded indoor protection**, **adaptive daily routines**, **a transparent 3-way Impact Calculator**, and **privacy-safe community initiatives**.

---

## Core Modules

1. **Air Quality Intelligence (`/air-quality`):** Live US EPA AQI, EU AQI, PM2.5, PM10, temperature, humidity, wind speed, derived winter stagnation/inversion risk, 24-hour Recharts particulate trend chart, provider attribution & freshness timestamps, manual city search, and browser geolocation with graceful permission-denial fallback. Never fabricates telemetry on upstream errors.
2. **Personalized GenAI Advisor (`/advisor`):** Server-side `@google/genai` engine grounded in live telemetry + MongoDB household profiles, outputting Zod-validated structured recommendations (*What / Why / When / Expected Benefit / Assumptions & Limitations / Evidence Grade / Sources*) with multi-turn follow-up Q&A and transparent keyless fallback (`deterministic-fallback`) when `GEMINI_API_KEY` is unconfigured.
3. **Smart Daily Routine Planner (`/routine`):** Dynamically computes the safest daytime dispersion window and peak pollution window from hourly PM2.5 curves, adapting outdoor exercise swaps, commute plans, ventilation timing, and child/elderly care.
4. **Indoor Air Quality Assistant (`/indoor`):** Equipment-aware guidance tailored to HEPA purifiers, kitchen exhaust, cooking fuel, N95 masks, and indoor monitors—graded strictly as **Strong Evidence**, **Conditional**, or **Limited Effectiveness** (explicitly debunking houseplants replacing filtration).
5. **Sustainability & Low-Emission Alternatives (`/sustainability`):** Localized transit, energy, and zero-burning swaps respecting transit constraints and high-AQI cycling guardrails.
6. **Transparent Impact Calculator (`/impact`):** Logs actions in MongoDB and strictly separates **1. Estimated Emissions Reduction** (`kg CO₂e`, `g PM2.5`, `g NOₓ`), **2. Measured vs. Modeled Indoor AQ Improvement**, and **3. Estimated Personal Exposure Reduction** (`µg PM2.5` avoided), with an expandable DEFRA/EPA/IPCC emission-factors table and explicit city-AQI honesty guardrail.
7. **Community Engagement (`/community`):** Privacy-conscious local clean-air challenges, anonymous `$group` aggregate impact totals (zero PII exposed), and cited winter-smog literacy cards.

---

## Technology Stack

- **Frontend:** React 18, TypeScript, Vite (`React.lazy` code-splitting), Tailwind CSS (3D Atmospheric Sky/Cobalt/Emerald theme + Scrolltide motion), Recharts, Lucide Icons, React Router.
- **Backend:** Node.js, Express, TypeScript, Zod validation, Helmet, CORS, `express-rate-limit`.
- **Database:** MongoDB via Mongoose ODM (supports `MONGODB_URI` for Atlas/local MongoDB + automatic non-production `mongodb-memory-server` fallback).
- **GenAI:** `@google/genai` (`gemini-2.5-flash` with `responseMimeType: "application/json"` & `responseSchema`, strictly server-side).
- **Environmental Data:** Open-Meteo Air Quality, Weather, and Geocoding APIs (plus optional OpenAQ v3 ground-station enrichment via `OPENAQ_API_KEY`).
- **Testing:** Vitest, Supertest, `mongodb-memory-server`, headless Microsoft Edge CDP E2E suite.

---

## Quick Start & Installation

### Prerequisites
- **Node.js** `v20+` (verified on `v24.19.0`) & **npm** `v10+`
- Optional: MongoDB Atlas URI (`MONGODB_URI`) and Google Gemini API key (`GEMINI_API_KEY`)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Dhairya012-P/Breathwise-AI.git
cd Breathwise-AI
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the repository root:
```bash
cp .env.example .env
```

| Variable | Required? | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Express API port |
| `NODE_ENV` | No | `development` | `development \| test \| production` |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Allowed CORS frontend origin |
| `MONGODB_URI` | Prod only | `""` | MongoDB Atlas or local URI. If blank in dev, uses in-memory `mongodb-memory-server` (`memory-dev-fallback`). |
| `GEMINI_API_KEY` | Optional | `""` | Google Gemini API key (server-side only). If blank, AI Advisor uses `deterministic-fallback` grounded in live telemetry. |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model ID |
| `OPENAQ_API_KEY` | Optional | `""` | Optional OpenAQ v3 key for nearest ground-station note |

### 3. Run Locally (Frontend + Backend)
```bash
npm run dev
```
- **Web App:** `http://localhost:5173`
- **API Health:** `http://localhost:5000/api/health`

### 4. Run Tests, Typecheck & Production Build
```bash
npm test          # Runs Vitest unit + MongoMemoryServer integration tests
npm run typecheck # Runs tsc --noEmit on server and client
npm run build     # Builds server (dist/) and client (dist/ with lazy chunks)
```

---

## Architecture & AI Grounding Workflow

1. **Server-Side Telemetry Ingestion:** `/api/environment/current` fetches Open-Meteo Air Quality + Weather concurrently, validates via Zod, classifies US EPA AQI & stagnation risk, and caches normalized snapshots in MongoDB (`EnvironmentalSnapshot` TTL index, `10 min`).
2. **Profile Minimization:** `/api/profiles/:clientId` uses an anonymous UUID (`clientId`), rounds coordinates to `2` decimal places (`~1.1 km`), and supports one-click JSON export and cascade deletion (`UserProfile`, `AdvisorSession`, `ActionLog`, `ChallengeParticipation`).
3. **AI Context Grounding:** `advisorService.ts` injects *only* server-verified Open-Meteo metrics + MongoDB profile attributes into Gemini with `responseSchema` + post-parse Zod validation, ensuring the LLM never fabricates pollutant readings or medical diagnoses.

---

## Known Limitations
- **Ephemeral Dev Database Without `MONGODB_URI`:** When `MONGODB_URI` is left blank in `.env`, the backend transparently boots `mongodb-memory-server` (`memory-dev-fallback`), meaning data resets when the server restarts. Set `MONGODB_URI` to a MongoDB Atlas cluster for permanent persistence.
- **Keyless GenAI Fallback:** Without `GEMINI_API_KEY`, `/api/advisor/recommend` transparently executes `deterministic-fallback` (still grounded in live Open-Meteo data and profile rules, without free-form LLM synthesis).
- **Regional Model Resolution:** Open-Meteo provides global atmospheric model telemetry (~11 km grid); street-level micro-plumes (e.g., busy intersections or localized waste fires) may exceed grid averages unless verified with an indoor/local sensor.
- **No User Accounts / OAuth:** Profiles use anonymous browser `clientId` keys for zero-friction privacy rather than multi-device login.

---

## Documentation Index
- [Product Requirements Document](docs/PRD.md)
- [System Architecture & Schemas](docs/ARCHITECTURE.md)
- [API Reference & AI Workflow](docs/API_REFERENCE.md)
- [Testing Report & Demo Walkthrough](docs/TESTING_AND_DEMO.md)
- [Requirements Traceability Matrix](docs/TRACEABILITY.md)
- [Development Checklist](docs/DEVELOPMENT_CHECKLIST.md)
