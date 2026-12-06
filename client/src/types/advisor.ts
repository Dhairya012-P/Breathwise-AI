import type { EnvironmentalReport } from "./environment";

export type AdvisorEngineMode = "gemini-live" | "deterministic-fallback";

export interface RecommendationItem {
  id: string;
  category: "routine" | "indoor" | "commute" | "health_precaution" | "sustainability";
  title: string;
  whatToDo: string;
  whyItMatters: string;
  whenToDoIt: string;
  expectedBenefit: string;
  assumptionsAndLimitations: string;
  priority: "High" | "Medium" | "Low";
  evidenceGrade: "Strong Evidence" | "Conditional" | "Limited Effectiveness";
  sources: string[];
}

export interface AdvisorResponse {
  summary: string;
  riskLevel: "Low" | "Moderate" | "High" | "Severe";
  recommendations: RecommendationItem[];
  uncertaintyNotes: string[];
  followUpSuggestions: string[];
  disclaimer: string;
}

export interface AdvisorTurnMessage {
  role: "user" | "assistant";
  content: string;
  engineMode?: AdvisorEngineMode;
  structuredResponse?: AdvisorResponse;
  createdAt: string;
}

export interface AdvisorRecommendResult {
  sessionId: string;
  engineMode: AdvisorEngineMode;
  telemetryContext: {
    location: EnvironmentalReport["location"];
    current: EnvironmentalReport["current"];
    weather: EnvironmentalReport["weather"];
    provenance: EnvironmentalReport["provenance"];
  };
  response: AdvisorResponse;
  messages: AdvisorTurnMessage[];
}

export interface AdvisorSessionRecord {
  _id: string;
  clientId: string;
  locationName: string;
  messages: AdvisorTurnMessage[];
  updatedAt: string;
}
