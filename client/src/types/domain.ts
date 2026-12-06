export type PersonaPreset = "custom" | "student" | "senior" | "family";

export type OccupationType =
  | "student"
  | "office_commuter"
  | "remote_worker"
  | "outdoor_worker"
  | "homemaker"
  | "retired";

export type CommuteMode =
  | "car_petrol"
  | "car_diesel"
  | "motorcycle"
  | "bus"
  | "metro_train"
  | "carpool"
  | "cycle_walk"
  | "none";

export type CookingFuel =
  | "lpg_gas"
  | "piped_gas"
  | "electric_induction"
  | "biomass_solid";

export interface UserProfileDraft {
  displayName: string;
  personaPreset: PersonaPreset;
  location: {
    name: string;
    country: string;
    latitude?: number;
    longitude?: number;
    timezone?: string;
    permissionPreference: "manual" | "geolocation";
  };
  occupationType: OccupationType;
  commute: {
    mode: CommuteMode;
    oneWayKm: number;
    daysPerWeek: number;
  };
  household: {
    totalMembers: number;
    hasChildrenUnder12: boolean;
    hasElderlyOver60: boolean;
    hasRespiratorySensitivity: boolean;
  };
  lifestyle: {
    outdoorExerciseFrequency: "daily" | "weekly" | "rarely";
    preferredOutdoorTime: "early_morning" | "midday" | "evening";
    cookingFuel: CookingFuel;
  };
  equipment: {
    hasHepaPurifier: boolean;
    purifierCount: number;
    hasKitchenExhaust: boolean;
    hasN95Masks: boolean;
    hasIndoorPmMonitor: boolean;
  };
  constraints: string[];
  onboardingCompleted: boolean;
}
