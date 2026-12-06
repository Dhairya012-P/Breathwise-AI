export type ActionType =
  | "car_to_metro"
  | "car_to_bus"
  | "motorcycle_to_bus"
  | "car_to_carpool"
  | "car_to_cycle_walk"
  | "avoided_open_burning"
  | "hepa_session"
  | "indoor_workout_or_n95"
  | "measured_indoor_sensor";

export interface EmissionFactorRow {
  id: string;
  label: string;
  co2eKgPerUnit: number;
  pm25GramsPerUnit: number;
  noxGramsPerUnit: number;
  unit: string;
  source: string;
}

export interface ActionLogRecord {
  _id: string;
  clientId: string;
  category: "commute_swap" | "waste_avoidance" | "indoor_protection" | "exposure_protection";
  actionType: ActionType;
  label: string;
  quantity: number;
  unit: "km" | "kg" | "hours";
  notes?: string;
  createdAt: string;
  calculatedImpact: {
    emissionsAvoided: {
      co2eKg: number;
      pm25Grams: number;
      noxGrams: number;
    };
    indoorAqImprovement: {
      estimatedPctReduction: number | null;
      isMeasured: boolean;
      notes: string;
    };
    personalExposureReduction: {
      avoidedInhaledPm25Ug: number;
      exposureHoursProtected: number;
    };
    assumptionsUsed: string[];
    assumptionsVersion: string;
  };
}

export interface ImpactSummaryResponse {
  summary: {
    totalActions: number;
    emissionsAvoided: {
      co2eKg: number;
      pm25Grams: number;
      noxGrams: number;
    };
    indoorAqImprovement: {
      avgMeasuredPct: number | null;
      measuredCount: number;
      avgModeledPct: number | null;
      modeledCount: number;
    };
    personalExposureReduction: {
      avoidedInhaledPm25Ug: number;
      exposureHoursProtected: number;
    };
  };
  honestyGuardrail: string;
  logs: ActionLogRecord[];
}

export interface SustainableAlternative {
  id: string;
  category: "commute" | "energy" | "waste";
  title: string;
  accessibilityNote: string;
  description: string;
  aqiGuardrail?: string;
  recommendedActionType: ActionType;
  priority: "High" | "Medium";
}

export interface SustainabilityAlternativesResponse {
  context: {
    locationName: string | null;
    aqi: number | null;
    highSmogGuardrailActive: boolean;
    noMetroConstraint: boolean;
    commuteMode: string;
    commuteKm: number;
  };
  alternatives: SustainableAlternative[];
}
