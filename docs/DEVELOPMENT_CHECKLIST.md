# BreatheWise AI — Development Checklist & Roadmap

**Project Root:** `C:\Users\Asus\Downloads\breathewise-ai`  
**Workflow Rule:** Every phase and chunk follows *Plan → Approve → Implement → Test → Walkthrough → STOP*.

---

## Phase 0 — Requirements and Project Planning *(Current)*
- [x] Inspect workspace and environment (Windows, Node v24.19.0, npm 11.17.0, Git 2.55.0, MongoDB status)
- [x] Evaluate environmental, weather, geocoding, and GenAI APIs (Open-Meteo, OpenAQ v3, WAQI, `@google/genai`)
- [x] Create `/docs/PRD.md`
- [x] Create `/docs/ARCHITECTURE.md`
- [x] Create `/docs/DEVELOPMENT_CHECKLIST.md`
- [x] Create `/docs/TRACEABILITY.md`

## Phase 1 — Project Foundation
- [x] **Chunk 1.1:** Initialize Git, `.gitignore`, `.env.example`, root `package.json` scripts, and workspace structure (`client/` + `server/`)
- [x] **Chunk 1.2:** Backend foundation (Express + TypeScript + Zod env config + Mongoose DB connection + `/api/health` + centralized error middleware)
- [x] **Chunk 1.3:** Frontend foundation (Vite + React + TypeScript + Tailwind CSS + router + shared UI primitives + verified API client calling `/api/health`)

## Phase 2 — UI/UX and Core Dashboard
- [x] **Chunk 2.1:** Design system, responsive shell (mobile drawer + desktop sidebar/top bar), Landing page, and Onboarding flow
- [x] **Chunk 2.2:** Main Dashboard + Air Quality Details + AI Advisor + Routine Planner + Indoor Guide views (clean empty/loading states, no fake live data)
- [x] **Chunk 2.3:** Sustainability + Impact Calculator + Community + Settings views + Browser responsive verification (`375px`, `768px`, `1280px`)

## Phase 3 — Live Environmental Data
- [x] **Chunk 3.1:** Server-side Open-Meteo Geocoding, Air Quality & Weather ingestion + Zod normalization + TTL cache + optional OpenAQ enrichment
- [x] **Chunk 3.2:** Frontend location search, geolocation with permission-denial fallback, live AQI/PM2.5/PM10/weather cards, Recharts hourly trend, freshness & error states

## Phase 4 — User Profiles and Personalization
- [x] **Chunk 4.1:** Backend `UserProfile` CRUD endpoints + validation + data export/deletion + demo persona presets
- [ ] **Chunk 4.2:** Frontend Onboarding & Settings profile persistence, persona switcher, and privacy controls

## Phase 5 — GenAI Intelligence Engine
- [ ] **Chunk 5.1:** Server-side Gemini integration (`@google/genai`) with context builder, Zod `responseSchema` validation, uncertainty handling & evidence references
- [ ] **Chunk 5.2:** Frontend AI Advisor UI (structured recommendation cards, follow-up Q&A chat, persona differentiation verification)

## Phase 6 — Daily Routines and Indoor Protection
- [ ] **Chunk 6.1:** Dynamic Smart Daily Routine Planner backend + UI (adapts to hourly PM2.5 windows, commute, children/elderly)
- [ ] **Chunk 6.2:** Equipment-aware Indoor Air Quality Assistant (Strong/Conditional/Limited evidence badges, plant-myth rebuttal, source citations)

## Phase 7 — Sustainability and Impact Calculator
- [ ] **Chunk 7.1:** Deterministic Impact Calculator engine + `ActionLog` persistence + documented emission/exposure factors
- [ ] **Chunk 7.2:** Sustainability alternatives UI + Action Logger + 3-way Impact Dashboard (emissions vs. indoor AQ vs. personal exposure) + formula drawer

## Phase 8 — Community Features
- [ ] **Chunk 8.1:** Community Challenges & Educational Hub backend + privacy-safe MongoDB aggregate metrics
- [ ] **Chunk 8.2:** Frontend Community initiatives, challenge join/progress UI, and winter-smog education cards

## Phase 9 — Testing, Security and Optimization
- [ ] **Chunk 9.1:** Automated backend unit & integration suite (`mongodb-memory-server`, Zod schema tests, mocked AI/API failure tests, persona differentiation tests)
- [ ] **Chunk 9.2:** Security audit (headers, rate limiting, secret scan), accessibility & responsive browser sweep, build/performance check

## Phase 10 — Final Documentation and Demonstration
- [ ] **Chunk 10.1:** Complete root `README.md`, API reference, schema & AI workflow docs, testing report, known limitations
- [ ] **Chunk 10.2:** Full demo walkthrough + final `/docs/TRACEABILITY.md` audit with verified test evidence
