import { describe, expect, it } from "vitest";
import { advisorResponseSchema } from "../src/schemas/advisorSchemas.js";
import type { NormalizedEnvironmentalReport } from "../src/schemas/environmentalSchemas.js";
import { classifyUsAqi, computeStagnationRisk } from "../src/services/environmentalService.js";
import { calculateActionImpact } from "../src/services/impactService.js";
import { buildIndoorGuidance } from "../src/services/indoorService.js";
import { buildDynamicRoutine } from "../src/services/routineService.js";

function makeReport(aqi: number, pm25: number): NormalizedEnvironmentalReport {
  return {
    location: {
      name: "Test City",
      country: "India",
      latitude: 28.61,
      longitude: 77.21,
      timezone: "Asia/Kolkata",
    },
    current: {
      aqi,
      europeanAqi: 75,
      pm25,
      pm10: pm25 * 1.2,
      no2: 20,
      ozone: 45,
      severity: classifyUsAqi(aqi),
      dominantPollutant: "PM2.5",
    },
    weather: {
      temperatureC: 14,
      humidityPct: 78,
      windSpeedKmh: 5,
      windDirectionDeg: 300,
      stagnationRisk: "High",
      stagnationNote: "Calm winds trap surface particulates.",
    },
    hourlyTrend: [
      { time: "2026-12-07T06:00", pm25: pm25 * 1.3, pm10: pm25 * 1.5, usAqi: aqi + 20 },
      { time: "2026-12-07T15:00", pm25: Math.max(8, pm25 * 0.4), pm10: pm25 * 0.6, usAqi: Math.max(30, aqi - 80) },
    ],
    provenance: {
      provider: "Open-Meteo Air Quality & Weather",
      attribution: "Air quality & weather data by Open-Meteo.com",
      fetchedAt: new Date().toISOString(),
      observationTime: "2026-12-07T06:00",
      isCached: false,
    },
  };
}

describe("Environmental Classification Unit Tests", () => {
  it("classifies all US EPA AQI bands accurately", () => {
    expect(classifyUsAqi(25)).toBe("Good");
    expect(classifyUsAqi(75)).toBe("Moderate");
    expect(classifyUsAqi(125)).toBe("Sensitive");
    expect(classifyUsAqi(175)).toBe("Unhealthy");
    expect(classifyUsAqi(250)).toBe("VeryUnhealthy");
    expect(classifyUsAqi(350)).toBe("Hazardous");
    expect(classifyUsAqi(null)).toBe("Unavailable");
  });

  it("computes high winter stagnation risk for calm humid mornings and low risk for breezy air", () => {
    const calm = computeStagnationRisk(4.2, 80, "2026-12-07T06:00");
    expect(calm.risk).toBe("High");
    const breezy = computeStagnationRisk(20.5, 45, "2026-12-07T14:00");
    expect(breezy.risk).toBe("Low");
  });
});

describe("Dynamic Routine & Indoor Guidance Unit Tests", () => {
  it("adapts routine blocks dynamically between Good AQI and VeryUnhealthy AQI", () => {
    const goodRoutine = buildDynamicRoutine(makeReport(35, 9), null);
    const badRoutine = buildDynamicRoutine(makeReport(245, 95), null);

    expect(goodRoutine.blocks[0].priority).toBe("Low");
    expect(goodRoutine.blocks[0].title).toContain("Safe Outdoor Window");
    expect(badRoutine.blocks[0].priority).toBe("High");
    expect(badRoutine.blocks[0].title).toContain("Move Exercise Indoors");
  });

  it("grades houseplants as Limited Effectiveness and tailors HEPA advice to equipment", () => {
    const noHepa = buildIndoorGuidance(
      {
        clientId: "c1",
        displayName: "No HEPA",
        personaPreset: "custom",
        location: { name: "Delhi", country: "IN", permissionPreference: "manual" },
        occupationType: "student",
        commute: { mode: "bus", oneWayKm: 8, daysPerWeek: 5 },
        household: {
          totalMembers: 2,
          hasChildrenUnder12: false,
          hasElderlyOver60: false,
          hasRespiratorySensitivity: false,
        },
        lifestyle: {
          outdoorExerciseFrequency: "daily",
          preferredOutdoorTime: "evening",
          cookingFuel: "lpg_gas",
        },
        equipment: {
          hasHepaPurifier: false,
          purifierCount: 0,
          hasKitchenExhaust: true,
          hasN95Masks: true,
          hasIndoorPmMonitor: false,
        },
        constraints: [],
        onboardingCompleted: true,
        updatedAt: new Date(),
      },
      makeReport(220, 85)
    );

    const plantItem = noHepa.items.find((i) => i.id === "houseplants-myth");
    expect(plantItem?.grade).toBe("Limited Effectiveness");
    const hepaItem = noHepa.items.find((i) => i.id === "hepa-filtration");
    expect(hepaItem?.matchedToHome).toBe(false);
    expect(hepaItem?.personalizedNote).toContain("not logged a HEPA purifier");
  });
});

describe("Impact Calculator Unit Tests", () => {
  it("separates emissions avoided, modeled/measured indoor AQ, and personal exposure", () => {
    const metro = calculateActionImpact({
      clientId: "c1",
      actionType: "car_to_metro",
      quantity: 10,
    });
    expect(metro.emissionsAvoided.co2eKg).toBe(1.36);
    expect(metro.indoorAqImprovement.estimatedPctReduction).toBeNull();
    expect(metro.personalExposureReduction.avoidedInhaledPm25Ug).toBe(0);

    const hepa = calculateActionImpact({
      clientId: "c1",
      actionType: "hepa_session",
      quantity: 4,
      outdoorPm25UgM3: 80,
    });
    expect(hepa.emissionsAvoided.co2eKg).toBe(0);
    expect(hepa.indoorAqImprovement.isMeasured).toBe(false);
    expect(hepa.indoorAqImprovement.estimatedPctReduction).toBe(50);
    expect(hepa.personalExposureReduction.avoidedInhaledPm25Ug).toBe(86.4);

    const measured = calculateActionImpact({
      clientId: "c1",
      actionType: "measured_indoor_sensor",
      quantity: 3,
      measuredIndoorPmBefore: 100,
      measuredIndoorPmAfter: 40,
    });
    expect(measured.indoorAqImprovement.isMeasured).toBe(true);
    expect(measured.indoorAqImprovement.estimatedPctReduction).toBe(60);
    expect(measured.personalExposureReduction.avoidedInhaledPm25Ug).toBe(97.2);
  });

  it("rejects measured_indoor_sensor when before/after sensor readings are omitted", () => {
    expect(() =>
      calculateActionImpact({
        clientId: "c1",
        actionType: "measured_indoor_sensor",
        quantity: 2,
      })
    ).toThrow();
  });
});

describe("Advisor Zod Schema Unit Tests", () => {
  it("rejects malformed AI responses missing sources or valid riskLevel", () => {
    const invalid = advisorResponseSchema.safeParse({
      summary: "Short summary text here.",
      riskLevel: "Extreme",
      recommendations: [],
      uncertaintyNotes: [],
      followUpSuggestions: [],
      disclaimer: "Medical disclaimer text here.",
    });
    expect(invalid.success).toBe(false);
  });
});
