import { z } from "zod";

export const clientIdParamSchema = z.object({
  clientId: z
    .string()
    .trim()
    .min(8, "clientId must be at least 8 characters.")
    .max(80, "clientId must be at most 80 characters.")
    .regex(/^[a-zA-Z0-9_-]+$/, "clientId may only contain alphanumeric, dash, or underscore characters."),
});

export const personaPresetSchema = z.enum(["custom", "student", "senior", "family"]);

export const upsertProfileSchema = z.object({
  displayName: z.string().trim().max(80).optional().default(""),
  personaPreset: personaPresetSchema.optional().default("custom"),
  location: z.object({
    name: z.string().trim().min(2, "Location name must be at least 2 characters.").max(120),
    country: z.string().trim().max(80).optional().default(""),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    timezone: z.string().trim().max(80).optional(),
    permissionPreference: z.enum(["manual", "geolocation"]).optional().default("manual"),
  }),
  occupationType: z.enum([
    "student",
    "office_commuter",
    "remote_worker",
    "outdoor_worker",
    "homemaker",
    "retired",
  ]),
  commute: z.object({
    mode: z.enum([
      "car_petrol",
      "car_diesel",
      "motorcycle",
      "bus",
      "metro_train",
      "carpool",
      "cycle_walk",
      "none",
    ]),
    oneWayKm: z.number().min(0).max(200),
    daysPerWeek: z.number().int().min(0).max(7).optional().default(5),
  }),
  household: z.object({
    totalMembers: z.number().int().min(1).max(20),
    hasChildrenUnder12: z.boolean(),
    hasElderlyOver60: z.boolean(),
    hasRespiratorySensitivity: z.boolean(),
  }),
  lifestyle: z.object({
    outdoorExerciseFrequency: z.enum(["daily", "weekly", "rarely"]).optional().default("weekly"),
    preferredOutdoorTime: z.enum(["early_morning", "midday", "evening"]),
    cookingFuel: z.enum(["lpg_gas", "piped_gas", "electric_induction", "biomass_solid"]),
  }),
  equipment: z.object({
    hasHepaPurifier: z.boolean(),
    purifierCount: z.number().int().min(0).max(20),
    hasKitchenExhaust: z.boolean(),
    hasN95Masks: z.boolean(),
    hasIndoorPmMonitor: z.boolean(),
  }),
  constraints: z.array(z.string().trim().max(60)).max(20).optional().default([]),
  onboardingCompleted: z.boolean().optional().default(true),
});

export const applyPresetBodySchema = z.object({
  preset: z.enum(["student", "senior", "family"]),
});

export type UserProfileInput = z.infer<typeof upsertProfileSchema>;

export const SERVER_PERSONA_PRESETS: Record<"student" | "senior" | "family", UserProfileInput> = {
  student: {
    displayName: "Aarav (College Student)",
    personaPreset: "student",
    location: {
      name: "New Delhi",
      country: "India",
      latitude: 28.61,
      longitude: 77.21,
      timezone: "Asia/Kolkata",
      permissionPreference: "manual",
    },
    occupationType: "student",
    commute: { mode: "motorcycle", oneWayKm: 12, daysPerWeek: 5 },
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
    constraints: ["budget_conscious", "shared_apartment"],
    onboardingCompleted: true,
  },
  senior: {
    displayName: "Mrs. Verma (Senior Resident)",
    personaPreset: "senior",
    location: {
      name: "New Delhi",
      country: "India",
      latitude: 28.61,
      longitude: 77.21,
      timezone: "Asia/Kolkata",
      permissionPreference: "manual",
    },
    occupationType: "retired",
    commute: { mode: "none", oneWayKm: 0, daysPerWeek: 0 },
    household: {
      totalMembers: 4,
      hasChildrenUnder12: true,
      hasElderlyOver60: true,
      hasRespiratorySensitivity: true,
    },
    lifestyle: {
      outdoorExerciseFrequency: "daily",
      preferredOutdoorTime: "early_morning",
      cookingFuel: "piped_gas",
    },
    equipment: {
      hasHepaPurifier: true,
      purifierCount: 1,
      hasKitchenExhaust: true,
      hasN95Masks: true,
      hasIndoorPmMonitor: false,
    },
    constraints: ["sensitive_lungs", "ground_floor_dust"],
    onboardingCompleted: true,
  },
  family: {
    displayName: "Sharma Household",
    personaPreset: "family",
    location: {
      name: "Lahore",
      country: "Pakistan",
      latitude: 31.52,
      longitude: 74.36,
      timezone: "Asia/Karachi",
      permissionPreference: "manual",
    },
    occupationType: "office_commuter",
    commute: { mode: "car_petrol", oneWayKm: 14, daysPerWeek: 5 },
    household: {
      totalMembers: 5,
      hasChildrenUnder12: true,
      hasElderlyOver60: true,
      hasRespiratorySensitivity: false,
    },
    lifestyle: {
      outdoorExerciseFrequency: "weekly",
      preferredOutdoorTime: "midday",
      cookingFuel: "piped_gas",
    },
    equipment: {
      hasHepaPurifier: true,
      purifierCount: 2,
      hasKitchenExhaust: true,
      hasN95Masks: true,
      hasIndoorPmMonitor: true,
    },
    constraints: ["school_run_morning"],
    onboardingCompleted: true,
  },
};
