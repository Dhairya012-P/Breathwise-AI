# BreatheWise AI — Product Requirements Document (PRD)

**Tagline:** Understand Your Air. Protect Your Family. Change Your Impact.  
**Version:** 1.0 (Phase 0 Baseline)  
**Project Root:** `C:\Users\Asus\Downloads\breathewise-ai`

---

## 1. Problem Statement & Domain Context

> *"Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. The application should suggest low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices."*

### Why Existing Tools Fall Short
1. **Raw numbers without context:** Standard weather apps show an AQI number (e.g., `285`) without explaining what PM2.5 vs. PM10 means for a toddler, an elderly parent, or a daily commuter.
2. **Static generic checklists:** Static blog tips ("plant indoor plants", "go for a morning walk") fail during **winter smog**, where morning temperature inversions trap pollutants near ground level and afternoon dispersion may actually be safer than 6:00 AM.
3. **Disconnected choices and impact:** Users rarely see how switching a commute trip, adjusting cooking ventilation, or avoiding waste burning changes either their **personal PM2.5 exposure** or **direct CO₂e / PM emissions**, or they see misleading claims that one household's bike ride lowers city-wide AQI.

### Winter Smog Domain Mechanics Built Into BreatheWise AI
- **Temperature Inversion Awareness:** Cold calm mornings/nights trap surface PM2.5; wind speed, boundary-layer dispersion, and hourly trends determine safer ventilation and outdoor windows.
- **Multi-Source Urban Pollution:** Accounts for vehicular exhaust, biomass/solid-fuel heating, construction dust (PM10), cooking emissions indoors, and open waste burning.
- **Evidence-Graded Health Communication:** Distinguishes strong-evidence interventions (HEPA filtration with matched CADR, N95/FFP2 masking, exhaust ventilation when outdoor AQI is lower) from conditional or low-evidence myths (ordinary houseplants do not meaningfully clean indoor air at household densities).

---

## 2. Target Users, Personas & Core User Journeys

### Target User Groups
1. **Urban & Semi-Urban Families** (parents protecting children and elderly relatives).
2. **Daily Commuters & College Students** (traveling through peak traffic/smog corridors).
3. **Health-Sensitive & Indoor-Focused Residents** (seniors, asthma/respiratory sensitivity).
4. **Neighborhood & Community Coordinators** (running local low-emission initiatives).

### Contrasting Personas (Used to Verify Personalization)
| Persona | Location & Context | Household & Equipment | Lifestyle & Commute | Expected Personalization Difference |
| :--- | :--- | :--- | :--- | :--- |
| **Aarav (College Student)** | Urban metro corridor, AQI 260 (Very Unhealthy) | Shared apartment, no HEPA purifier, exhaust fan in kitchen, N95 mask available | 12 km daily commute (motorcycle or metro), evening outdoor gym/run | Prioritizes switching motorcycle → metro/carpool, shifting workout indoors, wearing fitted N95 during peak transit, and tracking avoided commute emissions. |
| **Mrs. Verma (Senior Citizen)** | Same city, AQI 260 (Very Unhealthy) | Family home of 4 (2 adults, 1 child, 1 senior), 1 portable HEPA purifier in bedroom, gas stove | Spends ~90% indoors, light morning walk habit | Strongly advises *canceling* 6 AM walk during morning inversion, keeping HEPA running on continuous medium/high in living/bedroom, sealing window drafts, running kitchen exhaust while cooking, and postponing window airing until lowest hourly PM2.5 window. |

### Core User Journeys
1. **First-Time Onboarding & Immediate Clarity:** User opens app → selects location (browser geolocation or manual city/district search if denied) → completes lightweight 60-second lifestyle/household profile → lands on Dashboard showing live validated AQI, PM2.5/PM10, weather context, freshness badge, and immediate prioritized action summary.
2. **Morning Smog Check & Daily Routine Adjustment:** User opens Smart Daily Routine Planner → views today's hourly PM2.5 curve + safer time windows for outdoor errands, ventilation, commute mode swaps, and child/elderly precautions.
3. **Personalized GenAI Consultation:** User asks a specific question (e.g., *"Can my 7-year-old play outside at 4 PM today?"*) → GenAI Advisor injects live verified telemetry + user profile + safety/evidence rules → returns structured reasoning (what, why, when, benefit, limitations/uncertainty, source links).
4. **Indoor Protection Audit:** User inspects Indoor Air Quality Assistant matched to their household equipment (e.g., has/lacks HEPA purifier, gas vs. induction cooking) → sees Strong / Conditional / Limited evidence guidance.
5. **Sustainable Action & Transparent Impact Tracking:** User selects a low-emission alternative (e.g., Metro instead of solo car for 10 km; skipping open leaf burning) → logs action in Impact Calculator → views **three strictly separated metrics**: Estimated Emissions Reduction (`kg CO₂e`, `g PM2.5`), Measured/Estimated Indoor AQ Improvement (`% PM2.5 reduction` if purifier/ventilation logged), and Estimated Personal Exposure Reduction (`µg/m³` inhaled dose proxy) with visible formulas.
6. **Community Participation:** User joins a local challenge (e.g., *"Winter Carpool Week"* or *"Zero Waste Burning Pledge"*) → contributes anonymized progress to neighborhood aggregate stats.

---

## 3. Functional Requirements (FR)

### Module 1 — Air Quality Intelligence
- **FR-01 Location Discovery & Permission Fallback:** Support browser geolocation AND manual city/area search via geocoding API; work seamlessly when geolocation permission is denied.
- **FR-02 Live Pollutant & Index Retrieval:** Retrieve and display real-time/latest hourly AQI (US EPA scale + EU AQI where available), PM2.5 ($\mu g/m^3$), and PM10 ($\mu g/m^3$) from a validated environmental provider.
- **FR-03 Pollution Severity Classification:** Classify current air quality into clear, color-and-icon-coded US EPA severity bands (Good, Moderate, Unhealthy for Sensitive Groups, Unhealthy, Very Unhealthy, Hazardous) without relying on color alone.
- **FR-04 Weather & Dispersion Context:** Display temperature, relative humidity, wind speed/direction, and a derived winter-inversion / stagnation indicator.
- **FR-05 Pollution Trend Visualization:** Render a 24-hour / 48-hour hourly PM2.5 & PM10 trend chart highlighting lower-pollution windows.
- **FR-06 Plain-Language Explanations & Provenance:** Explain what AQI, PM2.5, and PM10 mean in accessible language, and always show the data provider name, coordinates/locality, and last-updated timestamp.
- **FR-07 Zero-Fabrication Error Handling:** Never fabricate AQI readings when the upstream API fails or returns incomplete fields; display clear degraded/unavailable states with retry controls.

### Module 2 — Personalized GenAI Advisor
- **FR-08 Profile-Grounded Context Injection:** Pass validated environmental telemetry + user profile (location, occupation, daily commute, household size, vulnerable members, outdoor habits, indoor equipment, constraints) to the GenAI engine.
- **FR-09 Structured Actionable Output:** Every recommendation must explicitly include: `whatToDo`, `whyItMatters`, `whenToDoIt`, `expectedBenefit`, `assumptionsAndLimitations`, `priority` (High/Medium/Low), and `evidenceReferences`.
- **FR-10 Follow-Up Q&A & Uncertainty Admission:** Support multi-turn contextual follow-up questions; admit uncertainty when data is missing or outside scope; never claim to diagnose or replace medical advice.
- **FR-11 Meaningful Persona Differentiation:** Distinct profiles (e.g., commuting college student vs. indoor senior citizen) must produce measurably different recommendations under identical AQI readings.

### Module 3 — Smart Daily Routine Planner
- **FR-12 Dynamic Time-Windowed Schedule:** Generate daily routine blocks (Morning, Midday, Evening, Night) covering outdoor activity windows, indoor exercise swaps, lower-emission commute choices, and ventilation timing.
- **FR-13 Household Vulnerability Adaptation:** Automatically include tailored guidance for children, elderly members, or respiratory-sensitive occupants when present in the profile.
- **FR-14 Live Re-Adaptation:** Recompute routine guidance whenever location, live pollution severity, or user profile changes.

### Module 4 — Indoor Air Quality Assistant
- **FR-15 Equipment-Aware Indoor Guidance:** Tailor indoor recommendations based on user's actual equipment (HEPA air purifier, exhaust fan, HVAC/AC, masks, cooking fuel).
- **FR-16 Evidence Grading System:** Tag every indoor intervention clearly as **Strong Evidence**, **Conditional**, or **Limited Effectiveness** with plain-language scientific rationale and credible sources (WHO, US EPA, ASHRAE).
- **FR-17 Indoor Myth Debunking:** Explicitly state that ordinary indoor houseplants cannot replace mechanical HEPA filtration or proper source control.
- **FR-18 Source & Infiltration Control:** Cover cooking emissions (PM2.5 spikes from frying/gas), dust management, avoiding incense/candles/indoor smoke, and sealing infiltration gaps during smog episodes.

### Module 5 — Sustainability & Low-Emission Alternatives
- **FR-19 Localized Sustainable Swaps:** Recommend practical alternatives (public transit, carpooling, walking/cycling only when AQI permits, reduced unnecessary trips, energy-efficient habits, responsible waste disposal, avoiding open waste/biomass burning).
- **FR-20 Accessibility & Health Guardrails:** Never recommend outdoor cycling/walking as a "healthy commute" during Very Unhealthy/Hazardous AQI without protective context; adapt to user's commute distance and options.

### Module 6 — Impact Calculator
- **FR-21 Action Logging:** Allow users to log low-emission commute trips, avoided vehicle/waste-burning events, and indoor protection actions.
- **FR-22 Three-Way Metric Separation:** Strictly separate and display in distinct cards/charts:
  1. **Estimated Emissions Reduction** (`kg CO₂e`, `g PM2.5` avoided).
  2. **Measured / Estimated Indoor Air-Quality Improvement** (`% PM2.5 reduction` or CADR-based estimate, clearly labeled as measured if user enters sensor data or modeled estimate otherwise).
  3. **Estimated Personal Exposure Reduction** (`µg/m³` or inhaled PM2.5 dose reduction estimate).
- **FR-23 Transparent Assumptions & Honesty Guardrail:** Display exact emission factors, formulas, units, and assumptions in an expandable drawer/modal; NEVER claim an individual's actions measurably lowered the city's AQI.

### Module 7 — Community Engagement
- **FR-24 Local Initiatives & Challenges:** Provide curated local clean-air initiatives and shared low-emission challenges (e.g., Carpool Challenge, No-Burn Pledge, Clean-Air School Commute).
- **FR-25 Privacy-Safe Aggregate Progress:** Track participation counts and aggregate community emissions avoided without exposing individual PII, home addresses, or building a social-media feed.
- **FR-26 Educational Hub:** Present concise, cited winter-smog and urban-pollution educational cards.

### Platform, Settings & Privacy
- **FR-27 Profile Management & Privacy Controls:** Users can view, edit, export, or delete their stored profile and action logs at any time.
- **FR-28 Responsive Multi-Screen Navigation:** Provide clean navigation across Landing, Onboarding, Dashboard, Air Quality Details, AI Advisor, Routine Planner, Indoor Guide, Sustainability, Impact Calculator, Community, and Settings.

---

## 4. Non-Functional Requirements (NFR)
- **NFR-01 Security & Secret Isolation:** Zero API keys (`GEMINI_API_KEY`, `OPENAQ_API_KEY`, `MONGODB_URI`) in frontend bundles; all external APIs invoked server-side.
- **NFR-02 Input & Output Validation:** Strict Zod runtime validation on all API request bodies, external API payloads, and GenAI JSON responses.
- **NFR-03 Data Minimization & Privacy:** Collect only lifestyle/household attributes needed for recommendations (no exact street address, no government ID, no unnecessary PII).
- **NFR-04 Responsive Design:** Fully usable at mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) viewports without horizontal overflow.
- **NFR-05 Accessibility:** Semantic landmarks, keyboard navigation, WCAG AA contrast, ARIA labels on charts/severity badges, and non-color-only status indicators.
- **NFR-06 Performance & Caching:** Server-side TTL caching (`10 min` for AQI/weather, `60 min` for geocoding) to prevent rate-limit exhaustion and keep dashboard loads responsive (`< 2s` cached).
- **NFR-07 Reliability & UI States:** Explicit loading skeletons, empty states, and actionable error banners across every data-driven screen.
- **NFR-08 Scientific & Medical Safety:** Persistent non-medical-advice disclaimer; evidence citations (WHO 2021 AQG, US EPA, ASHRAE) on guidance.

---

## 5. Scope Definition: MVP vs. Supporting vs. Optional Future

| Tier | Features Included | Priority |
| :--- | :--- | :--- |
| **Core MVP (Must Ship & Verify)** | Open-Meteo live AQI/PM2.5/PM10/weather + trend chart + manual search + geolocation fallback; Minimalist User Profile persistence; Server-side Gemini AI Advisor with structured JSON + follow-up Q&A; Dynamic Daily Routine Planner; Evidence-graded Indoor AQ Guide; Localized Sustainable Alternatives; Transparent 3-part Impact Calculator with action logs; Privacy-safe Community Challenges & Educational Hub; Settings/Delete data. | **P0 — Mandatory** |
| **Supporting Polish (Included in Core Build)** | Persona quick-switcher demo presets (e.g., *College Student* vs. *Senior Citizen*) for testing & demonstration; OpenAQ v3 optional station overlay when key present; Responsive print/export summary of daily routine. | **P1 — High Value** |
| **Optional Future Enhancements (Post-MVP Only)** | Real-time push/email smog alerts; Bluetooth/IoT indoor PM2.5 monitor ingestion (e.g., AirGradient/PurpleAir webhook); Multi-language i18n (Hindi/Urdu/Punjabi); User authentication with OAuth/JWT for multi-device cloud sync. | **P2 — Deferred (Do Not Build Before MVP Complete)** |

---

## 6. Phase 0 Acceptance Criteria
- [x] Problem statement analyzed into winter-smog and urban-pollution mechanics.
- [x] Target users, contrasting personas, and end-to-end journeys documented.
- [x] Complete Functional (`FR-01`–`FR-28`) and Non-Functional (`NFR-01`–`NFR-08`) requirements defined.
- [x] Strict MVP vs. Supporting vs. Optional scope separation documented.
