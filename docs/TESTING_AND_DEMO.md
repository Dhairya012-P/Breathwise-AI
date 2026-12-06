# BreatheWise AI — Testing Report & Demo Walkthrough

## 1. Automated & Browser Verification Summary

| Check | Scope | Result |
| :--- | :--- | :--- |
| **`npm test`** (`vitest run`) | 7 unit tests (`unit.test.ts`) + 5 `MongoMemoryServer` integration tests (`integration.test.ts`) | **12 / 12 passed** (`2/2` files) |
| **`npm run typecheck`** | `tsc --noEmit` across `server` & `client` | **Passed** (`exit 0`) |
| **`npm run build`** | `tsc` + `vite build` with `React.lazy` route splitting | **Passed** (`exit 0`, entry chunk `210.72 kB`, zero chunk warnings) |
| **Client Secret Scan** | Regex scan across `client/src/**` and `client/dist/assets/*.js` | **0 secrets found** |
| **Responsive Edge CDP Sweep** | All 11 routes × 3 widths (`375x812`, `768x1024`, `1280x800`) | **33 / 33 passed**, `0px` horizontal overflow, **0 console errors** |
| **Interactive E2E Edge CDP Flows** | Onboarding wizard, Live Open-Meteo + Recharts, MongoDB profile sync/reload/delete, AI Advisor persona differentiation, Impact log + chart + reload, Community join + log + reload | **6 / 6 passed** |

---

## 2. Live 3-Minute Demo Walkthrough (Google Prompt Wars)

1. **Start the App:** Run `npm run dev` and open `http://localhost:5173/`.
2. **Landing & Scrolltide UX (`/`):** Scroll down to showcase the Scrolltide wave divider & cascading 3D module cards, and toggle the *College Commuter* vs. *Indoor Senior* preview card.
3. **Live Air Quality Intelligence (`/air-quality`):** Search `"New Delhi"` (or click **Load New Delhi** / **Use My Location**). Show live Open-Meteo US AQI, PM2.5, PM10, temperature, humidity, winter stagnation risk, freshness timestamp, and the 24-hour Recharts particulate curve.
4. **Persona Personalization Contrast (`/onboarding` → `/advisor`):**
   - Switch to **Aarav (Student)** (`12 km motorcycle commute`, `no HEPA`) → click **Generate Daily Plan** on `/advisor` → receives commute protection & indoor exercise swap.
   - Switch to **Mrs. Verma (Senior)** (`4 members`, `children + elderly`, `1 HEPA purifier`) under the *exact same live city AQI* → receives early-morning walk cancellation, bedroom HEPA guidance, and kitchen exhaust instructions.
5. **Dynamic Routine & Evidence-Graded Indoor AQ (`/routine`, `/indoor`):**
   - Show computed `Safest Daytime Window` vs. `Peak Pollution Window` on `/routine`.
   - Show `Strong Evidence` vs. `Conditional` vs. `Limited Effectiveness` (including the **Houseplants Myth** rebuttal) on `/indoor`.
6. **Transparent 3-Way Impact & Community (`/sustainability`, `/impact`, `/community`):**
   - Click **Log This Action** from `/sustainability`, log `12 km car_to_metro` + a **Measured Indoor PM2.5** reduction (`110 → 45 µg/m³`), and highlight the **3 separated cards** + expandable **Emission Factors** table + city-AQI honesty guardrail.
   - Join a challenge on `/community`, click `+1 Log`, and show the anonymous aggregate totals.
   - Open `/settings` to show live MongoDB diagnostics, JSON data export, and full deletion.
