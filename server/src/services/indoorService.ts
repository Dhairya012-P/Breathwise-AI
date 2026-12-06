import type { NormalizedEnvironmentalReport } from "../schemas/environmentalSchemas.js";
import { getEnvironmentalReport } from "./environmentalService.js";
import { findOptionalProfileByClientId } from "./profileService.js";

export type EvidenceGrade = "Strong Evidence" | "Conditional" | "Limited Effectiveness";

export interface IndoorGuidanceItem {
  id: string;
  title: string;
  grade: EvidenceGrade;
  priority: "High" | "Medium" | "Low";
  matchedToHome: boolean;
  personalizedNote: string;
  summary: string;
  limitations: string;
  source: string;
}

type ProfileContext = Awaited<ReturnType<typeof findOptionalProfileByClientId>>;

/**
 * Evaluates household equipment and live outdoor AQI to produce evidence-graded indoor AQ guidance.
 */
export function buildIndoorGuidance(
  profile: ProfileContext,
  report: NormalizedEnvironmentalReport | null
): {
  aqiContext: { aqi: number | null; severity: string; locationName: string | null };
  equipmentSummary: {
    hasHepaPurifier: boolean;
    purifierCount: number;
    hasKitchenExhaust: boolean;
    hasN95Masks: boolean;
    hasIndoorPmMonitor: boolean;
    cookingFuel: string;
  };
  items: IndoorGuidanceItem[];
} {
  const aqi = report?.current.aqi ?? null;
  const isPolluted = aqi !== null && aqi > 100;
  const isSevere = aqi !== null && aqi > 200;

  const hasHepa = Boolean(profile?.equipment.hasHepaPurifier);
  const purifierCount = profile?.equipment.purifierCount ?? 0;
  const hasExhaust = Boolean(profile?.equipment.hasKitchenExhaust);
  const hasMasks = Boolean(profile?.equipment.hasN95Masks);
  const hasMonitor = Boolean(profile?.equipment.hasIndoorPmMonitor);
  const cookingFuel = profile?.lifestyle.cookingFuel ?? "lpg_gas";
  const isSolidOrGas = cookingFuel !== "electric_induction";

  const items: IndoorGuidanceItem[] = [
    {
      id: "hepa-filtration",
      title: "Mechanical HEPA Air Purification Sized to Room CADR",
      grade: "Strong Evidence",
      priority: isPolluted ? "High" : "Medium",
      matchedToHome: hasHepa,
      personalizedNote: hasHepa
        ? `You logged ${purifierCount || 1} HEPA unit(s). ${
            isSevere
              ? "Run continuously on medium/high in occupied bedrooms with doors closed."
              : "Run in your main sleeping room overnight during winter inversions."
          }`
        : "You have not logged a HEPA purifier yet—if feasible, prioritize one sized to the bedroom CADR where your family sleeps.",
      summary:
        "True HEPA filters physically capture >99% of airborne PM2.5 in a single pass, making them the most reliable indoor particulate reduction tool.",
      limitations:
        "Effectiveness drops sharply if windows remain open or if the unit's Clean Air Delivery Rate (CADR) is too small for the room.",
      source: "US EPA Guide to Air Cleaners in the Home / ASHRAE",
    },
    {
      id: "cooking-exhaust",
      title: "Vented Kitchen Exhaust & Low-Smoke Cooking Habits",
      grade: "Strong Evidence",
      priority: isSolidOrGas ? "High" : "Medium",
      matchedToHome: hasExhaust,
      personalizedNote: hasExhaust
        ? `Run your kitchen exhaust fan before, during, and 10 minutes after cooking with ${cookingFuel.replace("_", " ")}.`
        : `No vented exhaust is configured for your ${cookingFuel.replace("_", " ")} stove—use pan lids, lower sear heat, and close bedroom doors while cooking.`,
      summary:
        "Cooking oils and gas/biomass combustion generate sharp indoor PM2.5 and NO₂ spikes that can exceed outdoor smog levels for hours.",
      limitations:
        "Unvented recirculating range hoods capture grease only and do not exhaust combustion gases or fine particles outside.",
      source: "WHO Indoor Air Quality Guidelines / US EPA",
    },
    {
      id: "indoor-source-elimination",
      title: "Eliminate Indoor Smoke, Incense, Candles & Solid-Fuel Smoldering",
      grade: "Strong Evidence",
      priority: "High",
      matchedToHome: true,
      personalizedNote:
        cookingFuel === "biomass_solid"
          ? "Because biomass/solid fuel is logged, transitioning toward clean electric/LPG cooking and sealing stove smoke is your single highest-impact indoor change."
          : "Avoid burning incense sticks, scented candles, mosquito coils, or tobacco indoors—especially when outdoor AQI prevents airing rooms out.",
      summary:
        "Source control avoids introducing concentrated fine particles indoors at zero ongoing cost.",
      limitations: "Controls indoor emissions only; outdoor smog infiltration still requires sealing.",
      source: "WHO 2021 Global Air Quality Guidelines",
    },
    {
      id: "n95-masks",
      title: "Well-Fitted N95 / FFP2 Respirators for Unavoidable Outdoor Exposure",
      grade: "Strong Evidence",
      priority: isSevere ? "High" : "Medium",
      matchedToHome: hasMasks,
      personalizedNote: hasMasks
        ? "N95 masks are marked ready—check nose-clip seal before stepping into heavy traffic or smog."
        : "Keep a few certified N95/FFP2 masks at home for commuting or errands on Very Unhealthy/Hazardous smog days.",
      summary:
        "Electrostatic melt-blown filter media blocks fine PM2.5 far better than cloth or loose surgical masks.",
      limitations:
        "Protection depends heavily on facial seal; loose masks leak unfiltered air around the nose and cheeks.",
      source: "CDC NIOSH / US EPA Respirator Guidance",
    },
    {
      id: "timed-ventilation",
      title: "Conditional Window Cross-Ventilation",
      grade: "Conditional",
      priority: isPolluted ? "High" : "Medium",
      matchedToHome: hasMonitor,
      personalizedNote: isPolluted
        ? `Outdoor AQI is elevated (${aqi}). Keep windows shut now and air rooms briefly only during midday PM2.5 troughs.`
        : "Outdoor conditions permit short cross-ventilation windows to flush indoor CO₂ and cooking moisture.",
      summary:
        "Opening windows dilutes indoor CO₂ and VOCs—but helps PM2.5 ONLY when outdoor air is cleaner than indoor air.",
      limitations:
        hasMonitor
          ? "Compare your indoor PM2.5 monitor reading with outdoor PM2.5 before opening windows."
          : "Opening windows during morning/night winter inversions rapidly fills rooms with outdoor smog.",
      source: "ASHRAE Residential Ventilation Standard 62.2",
    },
    {
      id: "diy-cr-box",
      title: "DIY Corsi-Rosenthal Box Fan (MERV-13 Filters)",
      grade: "Conditional",
      priority: !hasHepa && isPolluted ? "High" : "Low",
      matchedToHome: !hasHepa,
      personalizedNote: !hasHepa
        ? "Since you do not have a commercial HEPA purifier, a properly taped MERV-13 box-fan cube is a validated low-cost alternative."
        : "Optional backup for large shared living areas alongside your commercial HEPA purifier.",
      summary:
        "High-airflow box fans sealed to MERV-13 pleated furnace filters deliver high PM2.5 CADR at lower hardware cost.",
      limitations:
        "Requires airtight tape seals (unsealed gaps let air bypass the filter) and produces noticeable fan noise.",
      source: "US EPA / UC Davis Aerosol Research Studies",
    },
    {
      id: "damp-dust-sealing",
      title: "Damp Mopping & Window/Door Draft Sealing",
      grade: "Conditional",
      priority: profile?.constraints.includes("ground_floor_dust") ? "High" : "Medium",
      matchedToHome: true,
      personalizedNote: profile?.constraints.includes("ground_floor_dust")
        ? "Particularly helpful for your ground-floor dust exposure—use damp microfiber cloths instead of dry brooms."
        : "Use damp mopping instead of dry sweeping and add weather-stripping/door sweeps on leaky frames.",
      summary:
        "Prevents settled coarse PM10 road dust from re-entering breathing height and slows smog infiltration.",
      limitations: "Does not filter suspended airborne PM2.5 out of room air.",
      source: "US EPA Particulate Matter Control",
    },
    {
      id: "houseplants-myth",
      title: "Houseplants as an Indoor Air Purifier Replacement (Myth)",
      grade: "Limited Effectiveness",
      priority: "Low",
      matchedToHome: false,
      personalizedNote:
        "Enjoy indoor plants for wellbeing, but NEVER rely on potted plants to protect your family from winter PM2.5 smog.",
      summary:
        "Controlled chamber studies show ordinary houseplants have negligible Clean Air Delivery Rate (CADR) for particulate matter or smog in real ventilated rooms.",
      limitations:
        "Achieving meaningful air cleaning from plants alone would require hundreds of plants per square meter; use HEPA filtration and source control instead.",
      source: "Journal of Exposure Science & Environmental Epidemiology (2019) / US EPA",
    },
    {
      id: "diffusers-humidifiers",
      title: "Essential-Oil Diffusers & Tap-Water Ultrasonic Humidifiers",
      grade: "Limited Effectiveness",
      priority: "Low",
      matchedToHome: false,
      personalizedNote:
        "Avoid ultrasonic humidifiers filled with tap water or scented oil diffusers during high-smog days—they can spike indoor PM2.5 sensors.",
      summary:
        "Ultrasonic misting aerosolizes dissolved tap-water minerals into breathable fine particulates, while fragrance terpenes react indoors to form secondary aerosols.",
      limitations: "If humidification is needed for dry winter air, use distilled water or an evaporative wick humidifier.",
      source: "US EPA Indoor Particulate Matter Studies",
    },
  ];

  return {
    aqiContext: {
      aqi,
      severity: report?.current.severity ?? "Unavailable",
      locationName: report?.location.name ?? null,
    },
    equipmentSummary: {
      hasHepaPurifier: hasHepa,
      purifierCount,
      hasKitchenExhaust: hasExhaust,
      hasN95Masks: hasMasks,
      hasIndoorPmMonitor: hasMonitor,
      cookingFuel,
    },
    items,
  };
}

export async function getIndoorGuidanceForClient(params: {
  clientId: string;
  locationOverride?: { name: string; country?: string; latitude: number; longitude: number };
}) {
  const profile = await findOptionalProfileByClientId(params.clientId);
  const lat = params.locationOverride?.latitude ?? profile?.location.latitude;
  const lon = params.locationOverride?.longitude ?? profile?.location.longitude;
  const name = params.locationOverride?.name ?? profile?.location.name;
  const country = params.locationOverride?.country ?? profile?.location.country;

  let report: NormalizedEnvironmentalReport | null = null;
  if (typeof lat === "number" && typeof lon === "number") {
    try {
      report = await getEnvironmentalReport({ lat, lon, name, country });
    } catch {
      report = null;
    }
  }

  return buildIndoorGuidance(profile, report);
}
