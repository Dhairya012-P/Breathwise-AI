import { AppError } from "../middleware/errorHandler.js";
import { ActionLogModel, type ActionLogDoc, type CalculatedImpact } from "../models/ActionLog.js";
import type { ActionType, CreateActionLogInput } from "../schemas/impactSchemas.js";

export const ASSUMPTIONS_VERSION = "v1.0";

export const EMISSION_FACTORS_V1 = [
  {
    id: "car_petrol",
    label: "Solo Petrol Car (Baseline)",
    co2eKgPerUnit: 0.171,
    pm25GramsPerUnit: 0.025,
    noxGramsPerUnit: 0.18,
    unit: "km",
    source: "DEFRA / US EPA passenger vehicle averages",
  },
  {
    id: "motorcycle",
    label: "Motorcycle / Scooter (Baseline)",
    co2eKgPerUnit: 0.103,
    pm25GramsPerUnit: 0.018,
    noxGramsPerUnit: 0.14,
    unit: "km",
    source: "DEFRA / ICCT two-wheeler averages",
  },
  {
    id: "bus",
    label: "Public Bus (Per Passenger)",
    co2eKgPerUnit: 0.089,
    pm25GramsPerUnit: 0.009,
    noxGramsPerUnit: 0.09,
    unit: "km",
    source: "DEFRA public transit average occupancy",
  },
  {
    id: "metro_train",
    label: "Electric Metro / Urban Rail",
    co2eKgPerUnit: 0.035,
    pm25GramsPerUnit: 0.002,
    noxGramsPerUnit: 0.01,
    unit: "km",
    source: "Grid-weighted urban rail estimate",
  },
  {
    id: "open_burning",
    label: "Open Dry Leaf / Waste Burning Avoided",
    co2eKgPerUnit: 1.4,
    pm25GramsPerUnit: 8.0,
    noxGramsPerUnit: 2.5,
    unit: "kg",
    source: "US EPA AP-42 / IPCC open biomass burning ranges",
  },
  {
    id: "hepa_model",
    label: "HEPA Purifier (Literature Modeled)",
    co2eKgPerUnit: 0,
    pm25GramsPerUnit: 0,
    noxGramsPerUnit: 0,
    unit: "hours (50% midpoint of 40–60% steady-state PM2.5 drop)",
    source: "US EPA Indoor Air Filtration Guide (assumes closed room & matched CADR)",
  },
  {
    id: "exposure_proxy",
    label: "Personal Inhaled PM2.5 Proxy",
    co2eKgPerUnit: 0,
    pm25GramsPerUnit: 0,
    noxGramsPerUnit: 0,
    unit: "µg = ΔC (µg/m³) × Ventilation (0.54–1.0 m³/h) × hours",
    source: "US EPA Exposure Factors Handbook (70% real-world N95/indoor protection factor)",
  },
];

const ACTION_LABELS: Record<ActionType, { label: string; category: ActionLogDoc["category"]; unit: ActionLogDoc["unit"] }> = {
  car_to_metro: { label: "Commute Swap: Solo Car → Metro / Rail", category: "commute_swap", unit: "km" },
  car_to_bus: { label: "Commute Swap: Solo Car → Public Bus", category: "commute_swap", unit: "km" },
  motorcycle_to_bus: { label: "Commute Swap: Motorcycle → Public Bus", category: "commute_swap", unit: "km" },
  car_to_carpool: { label: "Commute Swap: Solo Car → Carpool (2.5 riders)", category: "commute_swap", unit: "km" },
  car_to_cycle_walk: { label: "Commute Swap: Solo Car → Cycle / Walk", category: "commute_swap", unit: "km" },
  avoided_open_burning: { label: "Avoided Open Leaf / Waste Burning", category: "waste_avoidance", unit: "kg" },
  hepa_session: { label: "Indoor HEPA Air Purifier Runtime", category: "indoor_protection", unit: "hours" },
  indoor_workout_or_n95: { label: "Indoor Exercise Swap or Fitted N95 Travel", category: "exposure_protection", unit: "hours" },
  measured_indoor_sensor: { label: "Measured Indoor PM2.5 Improvement (Sensor)", category: "indoor_protection", unit: "hours" },
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Pure deterministic calculator separating emissions avoided, indoor AQ change, and personal exposure.
 */
export function calculateActionImpact(input: CreateActionLogInput): CalculatedImpact {
  const pm25Baseline = input.outdoorPm25UgM3 ?? 50;
  const pm25SourceNote =
    input.outdoorPm25UgM3 !== undefined
      ? `Used outdoor PM2.5 = ${input.outdoorPm25UgM3.toFixed(1)} µg/m³.`
      : "No outdoor PM2.5 supplied; used conservative winter urban baseline = 50 µg/m³.";

  switch (input.actionType) {
    case "car_to_metro": {
      const km = input.quantity;
      return {
        emissionsAvoided: {
          co2eKg: round2((0.171 - 0.035) * km),
          pm25Grams: round2((0.025 - 0.002) * km),
          noxGrams: round2((0.18 - 0.01) * km),
        },
        indoorAqImprovement: {
          estimatedPctReduction: null,
          isMeasured: false,
          notes: "Commute action does not alter indoor home air quality.",
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: 0,
          exposureHoursProtected: 0,
        },
        assumptionsUsed: [
          `Replaced ${km} km solo petrol car (0.171 kg CO₂e/km) with electric metro (0.035 kg CO₂e/km).`,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }

    case "car_to_bus": {
      const km = input.quantity;
      return {
        emissionsAvoided: {
          co2eKg: round2((0.171 - 0.089) * km),
          pm25Grams: round2((0.025 - 0.009) * km),
          noxGrams: round2((0.18 - 0.09) * km),
        },
        indoorAqImprovement: {
          estimatedPctReduction: null,
          isMeasured: false,
          notes: "Commute action does not alter indoor home air quality.",
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: 0,
          exposureHoursProtected: 0,
        },
        assumptionsUsed: [
          `Replaced ${km} km solo petrol car with public bus (0.089 kg CO₂e/km per passenger).`,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }

    case "motorcycle_to_bus": {
      const km = input.quantity;
      const transitHours = km / 20;
      const avoidedUg = pm25Baseline * 0.45 * 0.85 * transitHours;
      return {
        emissionsAvoided: {
          co2eKg: round2((0.103 - 0.089) * km),
          pm25Grams: round2((0.018 - 0.009) * km),
          noxGrams: round2((0.14 - 0.09) * km),
        },
        indoorAqImprovement: {
          estimatedPctReduction: null,
          isMeasured: false,
          notes: "Commute action does not alter indoor home air quality.",
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: round2(avoidedUg),
          exposureHoursProtected: round2(transitHours),
        },
        assumptionsUsed: [
          `Replaced ${km} km open-road motorcycle (0.103 kg CO₂e/km) with enclosed bus (0.089 kg CO₂e/km).`,
          `Assumed 20 km/h urban speed and ~45% lower enclosed-cabin PM2.5 inhalation vs. open road. ${pm25SourceNote}`,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }

    case "car_to_carpool": {
      const km = input.quantity;
      const shareFactor = 1 - 1 / 2.5;
      return {
        emissionsAvoided: {
          co2eKg: round2(0.171 * shareFactor * km),
          pm25Grams: round2(0.025 * shareFactor * km),
          noxGrams: round2(0.18 * shareFactor * km),
        },
        indoorAqImprovement: {
          estimatedPctReduction: null,
          isMeasured: false,
          notes: "Commute action does not alter indoor home air quality.",
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: 0,
          exposureHoursProtected: 0,
        },
        assumptionsUsed: [
          `Shared ${km} km car trip assuming 2.5 average occupants (60% per-rider emission reduction).`,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }

    case "car_to_cycle_walk": {
      const km = input.quantity;
      return {
        emissionsAvoided: {
          co2eKg: round2(0.171 * km),
          pm25Grams: round2(0.025 * km),
          noxGrams: round2(0.18 * km),
        },
        indoorAqImprovement: {
          estimatedPctReduction: null,
          isMeasured: false,
          notes: "Active travel does not alter indoor home air quality.",
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: 0,
          exposureHoursProtected: 0,
        },
        assumptionsUsed: [
          `Replaced ${km} km solo petrol car with zero-tailpipe walking/cycling.`,
          pm25Baseline > 55
            ? `Caution: Outdoor PM2.5 (${pm25Baseline.toFixed(1)} µg/m³) is elevated; active outdoor travel increases breathing rate.`
            : pm25SourceNote,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }

    case "avoided_open_burning": {
      const kg = input.quantity;
      return {
        emissionsAvoided: {
          co2eKg: round2(1.4 * kg),
          pm25Grams: round2(8.0 * kg),
          noxGrams: round2(2.5 * kg),
        },
        indoorAqImprovement: {
          estimatedPctReduction: null,
          isMeasured: false,
          notes: "Prevents local outdoor smoke plumes; indoor infiltration reduction not directly measured.",
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: 0,
          exposureHoursProtected: 0,
        },
        assumptionsUsed: [
          `Avoided burning ${kg} kg dry leaves/biomass using EPA AP-42 midpoint (~8 g PM2.5/kg, ~1.4 kg CO₂e/kg).`,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }

    case "hepa_session": {
      const hours = input.quantity;
      const avoidedUg = pm25Baseline * 0.5 * 0.54 * hours;
      return {
        emissionsAvoided: { co2eKg: 0, pm25Grams: 0, noxGrams: 0 },
        indoorAqImprovement: {
          estimatedPctReduction: 50,
          isMeasured: false,
          notes:
            "Literature-Modeled Estimate (40–60% steady-state PM2.5 drop; assumes closed room & matched CADR).",
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: round2(avoidedUg),
          exposureHoursProtected: round2(hours),
        },
        assumptionsUsed: [
          `Modeled ${hours}h HEPA operation at 50% midpoint PM2.5 reduction and 0.54 m³/h resting breathing rate.`,
          pm25SourceNote,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }

    case "indoor_workout_or_n95": {
      const hours = input.quantity;
      const avoidedUg = pm25Baseline * 0.7 * 1.0 * hours;
      return {
        emissionsAvoided: { co2eKg: 0, pm25Grams: 0, noxGrams: 0 },
        indoorAqImprovement: {
          estimatedPctReduction: null,
          isMeasured: false,
          notes: "Personal respiratory protection does not change room air concentration.",
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: round2(avoidedUg),
          exposureHoursProtected: round2(hours),
        },
        assumptionsUsed: [
          `Applied conservative 70% real-world protection factor across ${hours}h at 1.0 m³/h light-moderate ventilation.`,
          pm25SourceNote,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }

    case "measured_indoor_sensor": {
      const before = input.measuredIndoorPmBefore;
      const after = input.measuredIndoorPmAfter;
      if (typeof before !== "number" || before <= 0 || typeof after !== "number") {
        throw new AppError(
          "Measured indoor sensor logs require both positive 'measuredIndoorPmBefore' and 'measuredIndoorPmAfter'.",
          400,
          "MEASURED_INPUT_REQUIRED"
        );
      }
      const hours = input.quantity;
      const pct = ((before - after) / before) * 100;
      const deltaC = Math.max(0, before - after);
      return {
        emissionsAvoided: { co2eKg: 0, pm25Grams: 0, noxGrams: 0 },
        indoorAqImprovement: {
          estimatedPctReduction: round2(pct),
          isMeasured: true,
          notes: `User-Measured via indoor sensor (${before} → ${after} µg/m³).`,
        },
        personalExposureReduction: {
          avoidedInhaledPm25Ug: round2(deltaC * 0.54 * hours),
          exposureHoursProtected: round2(hours),
        },
        assumptionsUsed: [
          `Direct user sensor readings (${before} to ${after} µg/m³) over ${hours}h at 0.54 m³/h resting breathing rate.`,
        ],
        assumptionsVersion: ASSUMPTIONS_VERSION,
      };
    }
  }
}

export async function logUserAction(input: CreateActionLogInput) {
  const meta = ACTION_LABELS[input.actionType];
  const calculatedImpact = calculateActionImpact(input);

  const created = await ActionLogModel.create({
    clientId: input.clientId,
    category: meta.category,
    actionType: input.actionType,
    label: meta.label,
    quantity: input.quantity,
    unit: meta.unit,
    notes: input.notes,
    calculatedImpact,
  });

  return created.toObject();
}

export async function getImpactSummary(clientId: string) {
  const logs = await ActionLogModel.find({ clientId }).sort({ createdAt: -1 }).limit(50).lean();

  let totalCo2eKg = 0;
  let totalPm25Grams = 0;
  let totalNoxGrams = 0;
  let totalAvoidedInhaledUg = 0;
  let totalProtectedHours = 0;
  const measuredPctValues: number[] = [];
  const modeledPctValues: number[] = [];

  for (const log of logs) {
    const imp = log.calculatedImpact;
    totalCo2eKg += imp.emissionsAvoided.co2eKg;
    totalPm25Grams += imp.emissionsAvoided.pm25Grams;
    totalNoxGrams += imp.emissionsAvoided.noxGrams;
    totalAvoidedInhaledUg += imp.personalExposureReduction.avoidedInhaledPm25Ug;
    totalProtectedHours += imp.personalExposureReduction.exposureHoursProtected;
    if (imp.indoorAqImprovement.estimatedPctReduction !== null) {
      if (imp.indoorAqImprovement.isMeasured) {
        measuredPctValues.push(imp.indoorAqImprovement.estimatedPctReduction);
      } else {
        modeledPctValues.push(imp.indoorAqImprovement.estimatedPctReduction);
      }
    }
  }

  const avg = (arr: number[]) =>
    arr.length > 0 ? round2(arr.reduce((a, b) => a + b, 0) / arr.length) : null;

  return {
    summary: {
      totalActions: logs.length,
      emissionsAvoided: {
        co2eKg: round2(totalCo2eKg),
        pm25Grams: round2(totalPm25Grams),
        noxGrams: round2(totalNoxGrams),
      },
      indoorAqImprovement: {
        avgMeasuredPct: avg(measuredPctValues),
        measuredCount: measuredPctValues.length,
        avgModeledPct: avg(modeledPctValues),
        modeledCount: modeledPctValues.length,
      },
      personalExposureReduction: {
        avoidedInhaledPm25Ug: round2(totalAvoidedInhaledUg),
        exposureHoursProtected: round2(totalProtectedHours),
      },
    },
    honestyGuardrail:
      "Individual household actions reduce direct emissions and personal exposure—they do NOT measurably lower city-wide AQI on their own without collective adoption.",
    logs,
  };
}

export async function deleteUserActionLog(logId: string, clientId: string) {
  const deleted = await ActionLogModel.findOneAndDelete({ _id: logId, clientId }).lean();
  if (!deleted) {
    throw new AppError("Action log entry not found.", 404, "ACTION_LOG_NOT_FOUND");
  }
  return { deleted: true, logId };
}
