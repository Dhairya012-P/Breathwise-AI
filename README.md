# BreatheWise AI

> **Understand Your Air. Protect Your Family. Change Your Impact.**

BreatheWise AI is a full-stack, GenAI-powered environmental decision-support platform built to help families, students, commuters, and communities navigate **severe winter smog** and urban air pollution.

Unlike generic AQI dashboards that display raw numbers without guidance, BreatheWise AI combines **live validated Open-Meteo air-quality & weather telemetry**, **MongoDB household profiles**, **schema-enforced Gemini AI reasoning**, **evidence-graded indoor protection**, **adaptive daily routines**, **a transparent 3-way Impact Calculator**, and **privacy-safe community initiatives**.

---

## Core Modules & Screens

| Screen | Route | What It Does |
| :--- | :--- | :--- |
| **Landing & Onboarding** | `/`, `/onboarding` | 3D atmospheric UI with Scrolltide motion, 4-step household setup, and quick demo personas (*College Student*, *Senior Citizen*, *Family*). |
| **Main Dashboard** | `/dashboard` | Unified live US AQI, PM2.5, PM10, wind/inversion risk, active profile context, and module shortcuts. |
| **Air Quality Intelligence** | `/air-quality` | City search, browser geolocation with permission-denial fallback, 24-hour Recharts PM2.5/PM10 trend chart, US EPA scale, and freshness timestamps. Never fabricates telemetry. |
| **Personalized GenAI Advisor** | `/advisor` | Server-side `@google/genai` engine grounded in live telemetry + MongoDB profile, outputting Zod-validated *What / Why / When / Benefit / Limitations / Sources* cards and multi-turn Q&A. |
| **Smart Daily Routine Planner** | `/routine` | Computes `Safest Daytime Window` and `Peak Pollution Window` from hourly PM2.5 curves; adapts outdoor exercise, commute, ventilation, and child/elderly care. |
| **Indoor Air Quality Guide** | `/indoor` | Equipment-aware guidance graded strictly as **Strong Evidence**, **Conditional**, or **Limited Effectiveness** (explicitly debunking houseplants replacing filtration). |
| **Sustainable Alternatives** | `/sustainability` | Localized commute, energy, and zero-burning swaps respecting transit constraints and high-AQI cycling guardrails. |
| **Impact Calculator** | `/impact` | MongoDB-backed action logger & Recharts breakdown separating **1. Emissions Avoided**, **2. Measured vs. Modeled Indoor AQ**, and **3. Personal Exposure Reduction**, with open DEFRA/EPA/IPCC factors. |
| **Community Engagement** | `/community` | Local clean-air challenges, anonymous `$group` collective totals (zero PII exposed), and cited winter-smog literacy cards. |
| **Settings & Privacy** | `/settings` | Live `/api/health` & MongoDB diagnostics, one-click JSON profile export, and full cascade profile deletion. |

---

## How It Works (Screenshots)

### 1. Landing & Persona Contrast
![BreatheWise AI Landing Page](docs/screenshots/01-landing.png)

### 2. Live Air Quality & Winter Smog Intelligence
![Live Air Quality Intelligence](docs/screenshots/02-air-quality-live.png)

### 3. Adaptive Daily Routine Planner
![Smart Daily Routine Planner](docs/screenshots/03-routine-planner.png)

### 4. Evidence-Graded Indoor Protection Guide
![Evidence-Graded Indoor Air Quality Guide](docs/screenshots/04-indoor-guide.png)

### 5. Transparent 3-Way Impact Calculator
![Impact Calculator Breakdown](docs/screenshots/05-impact-calculator.png)

---
## Technology Stack

- **Frontend:** React 18, TypeScript, Vite (`React.lazy` code-splitting), Tailwind CSS, Recharts, Lucide Icons, React Router.
- **Backend:** Node.js (`v20+`), Express, TypeScript, Zod validation, Helmet, CORS, `express-rate-limit`.
- **Database:** MongoDB via Mongoose ODM (`MONGODB_URI` for Atlas/local MongoDB + automatic non-production `mongodb-memory-server` fallback).
- **GenAI:** `@google/genai` (`gemini-2.5-flash` with `responseMimeType: "application/json"` & `responseSchema`, strictly server-side, plus transparent `deterministic-fallback` when `GEMINI_API_KEY` is blank).
- **Environmental Data:** Open-Meteo Air Quality, Weather, and Geocoding APIs (plus optional OpenAQ v3 ground-station enrichment via `OPENAQ_API_KEY`).
- **Testing:** Vitest, Supertest, `mongodb-memory-server`, headless Microsoft Edge CDP E2E suite.

---

## Project Structure

```text
breathewise-ai/
â”œâ”€â”€ client/                  # React + TypeScript + Vite + Tailwind frontend
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ api/             # Typed REST client (/api/*)
â”‚       â”œâ”€â”€ components/      # AppLayout, Card, ScrollReveal, ErrorBanner, StatusBadge
â”‚       â”œâ”€â”€ context/         # AppDraftContext (anonymous clientId, DB sync, live telemetry)
â”‚       â”œâ”€â”€ hooks/           # useScrollTide scroll-progress & reveal hooks
â”‚       â””â”€â”€ pages/           # All 11 responsive application screens
â”œâ”€â”€ server/                  # Express + TypeScript + Mongoose backend
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ config/          # Zod-validated environment loader (env.ts)
â”‚   â”‚   â”œâ”€â”€ db/              # MongoDB connection + dev fallback (connect.ts)
â”‚   â”‚   â”œâ”€â”€ middleware/      # Centralized errorHandler (Zod, AppError, Invalid JSON)
â”‚   â”‚   â”œâ”€â”€ models/          # UserProfile, EnvironmentalSnapshot, AdvisorSession, ActionLog, CommunityChallenge
â”‚   â”‚   â”œâ”€â”€ routes/          # /api/{health,environment,profiles,advisor,routine,indoor,impact,sustainability,community}
â”‚   â”‚   â”œâ”€â”€ schemas/         # Zod request & LLM response schemas
â”‚   â”‚   â””â”€â”€ services/        # Ingestion, AI grounding, routine, indoor, impact math, community aggregation
â”‚   â””â”€â”€ tests/               # Vitest unit & MongoMemoryServer Supertest integration tests
â””â”€â”€ docs/                    # PRD, Architecture, API Reference, Testing & Demo, Traceability, Checklist
```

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
- **macOS / Linux / Git Bash:** `cp .env.example .env`
- **Windows PowerShell:** `Copy-Item .env.example .env`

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
npm test          # Vitest unit + MongoMemoryServer integration suite (12/12 passing)
npm run typecheck # TypeScript checks across server and client
npm run build     # Compiles server dist/ and code-split client dist/
```

---

## Verified Quality Summary

- **Automated Backend Suite (`npm test`):** `12/12` unit and integration tests passing (`MongoMemoryServer` + `supertest`).
- **Responsive & E2E Browser Audit:** `33/33` route Ã— viewport checks across all 11 screens (`375px`, `768px`, `1280px`) with `0px` horizontal overflow, `6/6` interactive E2E flows passing, and `0` console errors.
- **Security & Secret Hygiene:** `0` client-bundle secret leaks, `helmet` headers, `cors` allowlist, Zod request/LLM schema validation, and rate limiting.

---

## Known Limitations
- **Ephemeral Dev Database Without `MONGODB_URI`:** When `MONGODB_URI` is left blank in `.env`, the backend boots `mongodb-memory-server` (`memory-dev-fallback`), meaning data resets when the server restarts. Set `MONGODB_URI` to MongoDB Atlas for permanent persistence.
- **Keyless GenAI Fallback:** Without `GEMINI_API_KEY`, `/api/advisor/recommend` runs `deterministic-fallback` (still grounded in live Open-Meteo data and profile rules, without free-form LLM synthesis).
- **Regional Model Resolution:** Open-Meteo provides atmospheric model telemetry (~11 km grid); localized street/burning plumes may exceed grid averages unless verified with a local sensor.
- **Anonymous Session Identity:** Profiles use an anonymous browser `clientId` UUID for zero-friction privacy rather than multi-device OAuth accounts.

---

## Documentation Index
- [Product Requirements Document](docs/PRD.md)
- [System Architecture & Schemas](docs/ARCHITECTURE.md)
- [API Reference & AI Workflow](docs/API_REFERENCE.md)
- [Testing Report & Demo Walkthrough](docs/TESTING_AND_DEMO.md)
- [Requirements Traceability Matrix](docs/TRACEABILITY.md)
- [Development Checklist](docs/DEVELOPMENT_CHECKLIST.md)
