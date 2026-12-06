import { AppError } from "../middleware/errorHandler.js";
import type { NormalizedEnvironmentalReport } from "../schemas/environmentalSchemas.js";
import { getEnvironmentalReport } from "./environmentalService.js";
import { findOptionalProfileByClientId } from "./profileService.js";

export type RoutineCategory = "outdoor" | "commute" | "ventilation" | "family";

export interface RoutineBlock {
  id: string;
  windowLabel: string;
  category: RoutineCategory;
  priority: "High" | "Medium" | "Low";
  title: string;
  action: string;
  reason: string;
}

export interface DynamicRoutineResponse {
  locationName: string;
  current: {
    aqi: number | null;
    pm25: number | null;
    severity: NormalizedEnvironmentalReport["current"]["severity"];
    stagnationRisk: NormalizedEnvironmentalReport["weather"]["stagnationRisk"];
  };
  windows: {
    safestDaytimeWindow: string;
    peakPollutionWindow: string;
  };
  blocks: RoutineBlock[];
  provenance: NormalizedEnvironmentalReport["provenance"];
}

type ProfileContext = Awaited<ReturnType<typeof findOptionalProfileByClientId>>;

function analyzeHourlyWindows(report: NormalizedEnvironmentalReport) {
  const valid = report.hourlyTrend.filter((pt) => typeof pt.pm25 === "number");
  if (valid.length === 0) {
    return {
      safestDaytimeWindow: "13:00–16:00 (estimated midday mixing)",
      peakPollutionWindow: "06:00–09:00 & 20:00–23:00 (typical winter inversion)",
    };
  }

  const daytime = valid.filter((pt) => {
    const hr = Number(pt.time.slice(11, 13));
    return hr >= 10 && hr <= 17;
  });
  const poolForSafe = daytime.length > 0 ? daytime : valid;
  const safest = poolForSafe.reduce((min, cur) =>
    (cur.pm25 ?? Infinity) < (min.pm25 ?? Infinity) ? cur : min
  );
  const peak = valid.reduce((max, cur) =>
    (cur.pm25 ?? -Infinity) > (max.pm25 ?? -Infinity) ? cur : max
  );

  return {
    safestDaytimeWindow: `${safest.time.slice(11, 16)} (~${safest.pm25?.toFixed(1)} µg/m³ PM2.5)`,
    peakPollutionWindow: `${peak.time.slice(11, 16)} (~${peak.pm25?.toFixed(1)} µg/m³ PM2.5)`,
  };
}

/**
 * Builds a dynamic daily schedule adapting to live hourly PM2.5 curves and user profile.
 */
export function buildDynamicRoutine(
  report: NormalizedEnvironmentalReport,
  profile: ProfileContext
): DynamicRoutineResponse {
  const aqi = report.current.aqi;
  const pm25 = report.current.pm25;
  const windows = analyzeHourlyWindows(report);
  const isVeryHigh = aqi !== null && aqi > 200;
  const isUnhealthy = aqi !== null && aqi > 150;
  const isSensitiveOrAbove = aqi !== null && aqi > 100;

  const hasVulnerable =
    Boolean(profile?.household.hasChildrenUnder12) ||
    Boolean(profile?.household.hasElderlyOver60) ||
    Boolean(profile?.household.hasRespiratorySensitivity);

  const blocks: RoutineBlock[] = [];

  // 1. Outdoor & Exercise Block
  blocks.push({
    id: "outdoor-exercise",
    windowLabel: isUnhealthy
      ? `Avoid peak around ${windows.peakPollutionWindow}`
      : `Best window: ${windows.safestDaytimeWindow}`,
    category: "outdoor",
    priority: isUnhealthy ? "High" : isSensitiveOrAbove ? "Medium" : "Low",
    title: isVeryHigh
      ? "Move Exercise Indoors & Cancel Early-Morning Walks"
      : isUnhealthy
        ? "Swap Vigorous Outdoor Exercise for Indoor Movement"
        : isSensitiveOrAbove
          ? "Limit Prolonged Outdoor Effort to Midday Trough"
          : "Safe Outdoor Window for Walks & Exercise",
    action: isUnhealthy
      ? `Skip outdoor jogging or brisk walks during your ${profile?.lifestyle.preferredOutdoorTime.replace("_", " ") ?? "usual"} slot. Do indoor stretching, yoga, or home circuits instead.`
      : isSensitiveOrAbove
        ? `Keep outdoor activity light and schedule errands near ${windows.safestDaytimeWindow}.`
        : `Enjoy outdoor walks or moderate exercise near ${windows.safestDaytimeWindow}.`,
    reason: `Live AQI in ${report.location.name} is ${aqi ?? "unavailable"} (PM2.5: ${pm25 !== null ? pm25.toFixed(1) : "N/A"} µg/m³). ${report.weather.stagnationNote}`,
  });

  // 2. Commute Block
  const commuteMode = profile?.commute.mode ?? "bus";
  const commuteKm = profile?.commute.oneWayKm ?? 0;
  const noMetro = Boolean(profile?.constraints.includes("no_metro_access"));
  const exposedCommute = commuteMode === "motorcycle" || commuteMode === "cycle_walk";

  blocks.push({
    id: "commute-plan",
    windowLabel: "Morning & Evening Transit",
    category: "commute",
    priority: isUnhealthy && exposedCommute ? "High" : "Medium",
    title:
      commuteMode === "none"
        ? "No Daily Commute — Minimize Roadside Errands"
        : isSensitiveOrAbove && exposedCommute
          ? `High-Exposure ${commuteMode.replace("_", " ")} Commute (${commuteKm} km): Switch or Mask`
          : `Lower-Emission Commute Strategy (${commuteKm} km)`,
    action:
      commuteMode === "none"
        ? "Bundle any essential local errands into the midday dispersion window rather than peak rush hours."
        : isSensitiveOrAbove
          ? noMetro
            ? "Use enclosed public bus or carpool instead of open two-wheelers/solo driving; wear a well-fitted N95/FFP2 mask when walking to stops."
            : "Prefer enclosed metro/electric rail or carpool over solo cars/motorcycles; wear an N95 mask on platforms and busy roads."
          : "Favor metro, bus, carpooling, or walking/cycling away from heavy arterial traffic.",
    reason: isSensitiveOrAbove
      ? "Open-road transit exposes riders directly to tailpipe PM2.5 plumes while enclosed transit or carpooling cuts per-trip emissions."
      : "Choosing shared or electric transit lowers corridor tailpipe emissions.",
  });

  // 3. Ventilation & Cooking Block
  blocks.push({
    id: "ventilation-timing",
    windowLabel: isUnhealthy ? "Keep Sealed • Vent Only Midday If Needed" : `Air Out Near ${windows.safestDaytimeWindow}`,
    category: "ventilation",
    priority: isUnhealthy ? "High" : "Medium",
    title: isVeryHigh
      ? "Seal Outdoor Drafts & Run Mechanical Exhaust Only"
      : isUnhealthy
        ? "Delay Window Airing Until Midday Dispersion Trough"
        : "Cross-Ventilate Rooms During Cleaner Hours",
    action: isVeryHigh
      ? `Keep exterior windows closed. ${
          profile?.equipment.hasHepaPurifier
            ? `Run your ${profile.equipment.purifierCount} HEPA purifier(s) continuously.`
            : "Keep interior doors shut in sleeping areas and seal visible window gaps."
        } ${
          profile?.equipment.hasKitchenExhaust
            ? "Always run your kitchen exhaust fan while cooking."
            : "Use pot lids and avoid high-smoke frying without exhaust."
        }`
      : `Open opposing windows for 15–20 minutes around ${windows.safestDaytimeWindow} and run kitchen exhaust during cooking.`,
    reason: `Peak particulate buildup occurs near ${windows.peakPollutionWindow}; ventilating at the wrong hour pulls outdoor smog indoors.`,
  });

  // 4. Family & Vulnerable Members Block
  blocks.push({
    id: "family-care",
    windowLabel: "All-Day Household Care",
    category: "family",
    priority: hasVulnerable && isSensitiveOrAbove ? "High" : "Medium",
    title: hasVulnerable
      ? "Protective Plan for Children, Seniors & Sensitive Airways"
      : "General Household & Indoor Air Hygiene",
    action: hasVulnerable
      ? `${
          profile?.household.hasChildrenUnder12
            ? "Move children's outdoor play indoors when AQI > 150. "
            : ""
        }${
          profile?.household.hasElderlyOver60
            ? "Encourage older adults to skip early-morning outdoor walks and stay in filtered rooms. "
            : ""
        }${
          profile?.household.hasRespiratorySensitivity
            ? "Keep prescribed rescue inhalers/medications accessible and monitor symptoms."
            : ""
        }`.trim()
      : "Wet-mop hard floors to prevent dust resuspension, avoid burning incense/candles, and keep N95 masks near the door for severe smog days.",
    reason: hasVulnerable
      ? "Developing lungs in children and older/sensitive respiratory systems experience stronger inflammation from PM2.5."
      : "Reducing indoor resuspension and combustion keeps baseline indoor PM2.5 lower.",
  });

  return {
    locationName: report.location.name,
    current: {
      aqi: report.current.aqi,
      pm25: report.current.pm25,
      severity: report.current.severity,
      stagnationRisk: report.weather.stagnationRisk,
    },
    windows,
    blocks,
    provenance: report.provenance,
  };
}

export async function generateDynamicRoutineForClient(params: {
  clientId: string;
  locationOverride?: { name: string; country?: string; latitude: number; longitude: number };
}) {
  const profile = await findOptionalProfileByClientId(params.clientId);
  const lat = params.locationOverride?.latitude ?? profile?.location.latitude;
  const lon = params.locationOverride?.longitude ?? profile?.location.longitude;
  const name = params.locationOverride?.name ?? profile?.location.name;
  const country = params.locationOverride?.country ?? profile?.location.country;

  if (typeof lat !== "number" || typeof lon !== "number") {
    throw new AppError(
      "Select a city first so your daily routine adapts to live hourly PM2.5 windows.",
      400,
      "LOCATION_REQUIRED"
    );
  }

  const report = await getEnvironmentalReport({ lat, lon, name, country });
  return buildDynamicRoutine(report, profile);
}
