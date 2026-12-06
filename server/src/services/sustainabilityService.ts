import type { NormalizedEnvironmentalReport } from "../schemas/environmentalSchemas.js";
import { getEnvironmentalReport } from "./environmentalService.js";
import { findOptionalProfileByClientId } from "./profileService.js";

export interface SustainableAlternative {
  id: string;
  category: "commute" | "energy" | "waste";
  title: string;
  accessibilityNote: string;
  description: string;
  aqiGuardrail?: string;
  recommendedActionType: string;
  priority: "High" | "Medium";
}

export async function getLocalizedSustainabilityAlternatives(params: {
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

  const aqi = report?.current.aqi ?? null;
  const highSmog = aqi !== null && aqi > 150;
  const noMetro = Boolean(profile?.constraints.includes("no_metro_access"));
  const commuteMode = profile?.commute.mode ?? "bus";
  const commuteKm = profile?.commute.oneWayKm ?? 8;

  const alternatives: SustainableAlternative[] = [
    {
      id: "transit-swap",
      category: "commute",
      title: noMetro
        ? `Shift ${commuteKm} km Solo Trips to Public Bus`
        : `Shift ${commuteKm} km Trips to Electric Metro / Rail or Bus`,
      accessibilityNote: noMetro
        ? "Tailored: your profile notes limited metro access—prioritizing bus corridors."
        : "High urban impact • Enclosed transit also lowers roadside PM2.5 exposure.",
      description:
        commuteMode === "car_petrol" || commuteMode === "car_diesel"
          ? `Replacing your ${commuteKm} km car commute with public transit cuts per-passenger CO₂e and tailpipe PM2.5 significantly.`
          : `Using shared public transit instead of solo rides keeps corridor emissions low.`,
      recommendedActionType: noMetro ? "car_to_bus" : "car_to_metro",
      priority: "High",
    },
    {
      id: "carpool-active",
      category: "commute",
      title: highSmog
        ? "Carpooling Over Unmasked Cycling During Severe Smog"
        : "Carpooling & Clean-Window Walking or Cycling",
      accessibilityNote: highSmog
        ? `Live AQI (${aqi}) guardrail active: prioritize enclosed carpooling over cycling.`
        : "Reserve cycling/walking for Good or Moderate AQI windows away from heavy arterial roads.",
      description:
        "Sharing rides with 2–3 commuters cuts per-rider vehicle emissions by ~60%, while active travel eliminates tailpipe output when air quality permits.",
      aqiGuardrail: highSmog
        ? `Live AQI is ${aqi}. Avoid high-exertion outdoor cycling without a fitted N95/FFP2 respirator.`
        : undefined,
      recommendedActionType: highSmog ? "car_to_carpool" : "car_to_cycle_walk",
      priority: highSmog ? "High" : "Medium",
    },
    {
      id: "clean-energy-cooking",
      category: "energy",
      title:
        profile?.lifestyle.cookingFuel === "biomass_solid"
          ? "Transition Away from Solid-Fuel / Biomass Heating & Cooking"
          : "Adopt Energy-Efficient Appliances & Induction Cooking",
      accessibilityNote: "Lowers both household indoor NO₂/PM2.5 and neighborhood combustion.",
      description:
        "Switching high-heat cooking toward electric induction and reducing unnecessary standby/diesel-generator loads prevents indoor and local emissions.",
      recommendedActionType: "hepa_session",
      priority: profile?.lifestyle.cookingFuel === "biomass_solid" ? "High" : "Medium",
    },
    {
      id: "zero-open-burning",
      category: "waste",
      title: "Zero Open Leaf, Trash & Biomass Burning",
      accessibilityNote: "Zero cost • High local winter-smog impact.",
      description:
        "Open burning of dry leaves, garden waste, or trash emits ~8 g PM2.5/kg directly at breathing height during calm winter evenings. Use composting or municipal collection.",
      recommendedActionType: "avoided_open_burning",
      priority: "High",
    },
  ];

  return {
    context: {
      locationName: report?.location.name ?? profile?.location.name ?? null,
      aqi,
      highSmogGuardrailActive: highSmog,
      noMetroConstraint: noMetro,
      commuteMode,
      commuteKm,
    },
    alternatives,
  };
}
