import type { AqiSeverity, EnvironmentalReport, StagnationRisk } from "./environment";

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
    severity: AqiSeverity;
    stagnationRisk: StagnationRisk;
  };
  windows: {
    safestDaytimeWindow: string;
    peakPollutionWindow: string;
  };
  blocks: RoutineBlock[];
  provenance: EnvironmentalReport["provenance"];
}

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

export interface IndoorGuidanceResponse {
  aqiContext: {
    aqi: number | null;
    severity: string;
    locationName: string | null;
  };
  equipmentSummary: {
    hasHepaPurifier: boolean;
    purifierCount: number;
    hasKitchenExhaust: boolean;
    hasN95Masks: boolean;
    hasIndoorPmMonitor: boolean;
    cookingFuel: string;
  };
  items: IndoorGuidanceItem[];
}
